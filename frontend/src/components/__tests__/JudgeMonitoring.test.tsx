import React from "react";
import { screen, within, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderWithProviders } from "../../test/renderWithProviders";
import { t } from "../../lib/i18n";

const apiMock = vi.fn();
vi.mock("../../lib/api", () => ({ api: (...a: unknown[]) => apiMock(...a) }));

import JudgeMonitoring from "../JudgeMonitoring";

const events = [{ id: "e1", name: "MSS 2026" }];
// Two classes share the name "Historical Painting": only the level tells them apart.
// Judges carry names only (never emails).
const rows = [
  {
    categoryId: "c1", categoryName: "Historical Painting", levelName: "Standard", status: "closed",
    totalModels: 2, scoredModels: 2, percentComplete: 100, totalJudges: 2, completedJudges: 2,
    judges: [
      { judgeId: "j1", name: "Anna Bianchi", votedModels: 2, totalModels: 2, completed: true },
      { judgeId: "j2", name: "Giudice 2", votedModels: 2, totalModels: 2, completed: true }
    ]
  },
  {
    categoryId: "c2", categoryName: "Historical Painting", levelName: "Masters", status: "open",
    totalModels: 4, scoredModels: 2, percentComplete: 50, totalJudges: 3, completedJudges: 1,
    judges: [
      { judgeId: "j3", name: "Anna Bianchi", votedModels: 4, totalModels: 4, completed: true },
      { judgeId: "j4", name: "Giudice 3", votedModels: 1, totalModels: 3, completed: false },
      { judgeId: "j5", name: "Giudice 4", votedModels: 0, totalModels: 3, completed: false }
    ]
  }
];

const en = (key: Parameters<typeof t>[1]) => t("en", key);

beforeEach(() => {
  apiMock.mockReset();
  apiMock.mockImplementation(async (path: string) => {
    if (path === "/awards/monitoring/e1") return rows;
    return [];
  });
});

function renderMonitoring() {
  return renderWithProviders(
    <JudgeMonitoring language="en" events={events} eventId="e1" onEventChange={vi.fn()} />
  );
}

describe("JudgeMonitoring", () => {
  it("marks fully voted classes green and lists the judges still missing, with their progress", async () => {
    renderMonitoring();
    expect(apiMock).toHaveBeenCalledWith("/awards/monitoring/e1");

    const complete = await screen.findByText(en("judgeAllVoted"));
    expect(complete).toBeInTheDocument();

    const incomplete = screen.getByText("Masters").closest(".MuiBox-root") as HTMLElement;
    expect(within(incomplete).getByText("Giudice 3: 1/3")).toBeInTheDocument();
    expect(within(incomplete).getByText("Giudice 4: 0/3")).toBeInTheDocument();
    expect(within(incomplete).queryByText("Anna Bianchi: 4/4")).not.toBeInTheDocument();
  });

  it("shows the level next to each class so duplicate names are distinguishable", async () => {
    renderMonitoring();
    expect(await screen.findByText("Standard")).toBeInTheDocument();
    expect(screen.getByText("Masters")).toBeInTheDocument();
    expect(screen.getAllByText("Historical Painting")).toHaveLength(2);
  });

  it("the 'only incomplete' toggle hides the classes where every judge has voted", async () => {
    renderMonitoring();
    await screen.findByText("Standard");

    const toggle = screen.getByRole("button", { name: en("judgeOnlyIncomplete") });
    expect(toggle).toHaveAttribute("aria-pressed", "false");
    await userEvent.click(toggle);

    expect(toggle).toHaveAttribute("aria-pressed", "true");
    expect(screen.queryByText("Standard")).not.toBeInTheDocument();
    expect(screen.getByText("Masters")).toBeInTheDocument();
    expect(screen.queryByText(en("judgeAllVoted"))).not.toBeInTheDocument();

    await userEvent.click(toggle);
    await waitFor(() => expect(screen.getByText("Standard")).toBeInTheDocument());
  });

  it("explains when the filter leaves no class", async () => {
    apiMock.mockImplementation(async () => [rows[0]]);
    renderMonitoring();
    await screen.findByText("Standard");

    await userEvent.click(screen.getByRole("button", { name: en("judgeOnlyIncomplete") }));
    expect(screen.getByText(en("judgeNoIncompleteClasses"))).toBeInTheDocument();
  });
});
