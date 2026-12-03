import React from "react";
import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderWithProviders } from "../../test/renderWithProviders";
import { t } from "../../lib/i18n";

const apiMock = vi.fn();
vi.mock("../../lib/api", () => ({ ApiError: class extends Error {}, api: (...a: unknown[]) => apiMock(...a) }));

import Jury from "../Jury";

const events = [{ id: "e1", name: "MSS 2026" }];
// Monitoring rows carry no exhibitor identity: only class names and counts.
const monitoring = [
  { categoryId: "c1", categoryName: "Historical", status: "closed", totalModels: 4, scoredModels: 4, percentComplete: 100, totalJudges: 2, completedJudges: 2 },
  { categoryId: "c2", categoryName: "Sci-Fi", status: "open", totalModels: 5, scoredModels: 2, percentComplete: 40, totalJudges: 3, completedJudges: 1 },
];
const live = {
  updatedAt: "2026-12-01T10:00:00Z",
  totals: { classes: 1, closed: 1, models: 9, votesCast: 6, votesExpected: 9, percent: 67, medals: {} },
  classes: [{
    categoryId: "c2", name: "Sci-Fi", classNumber: 2, presentationOrder: 2, phase: "judging", models: 5,
    votesCast: 2, votesExpected: 15, percent: 40, judgesTotal: 3, judgesCompleted: 1, discordant: 2, medals: {}
  }]
};

const confirmLabel = t("en", "confirmDialogConfirm");
const calls = (path: string, method?: string) =>
  apiMock.mock.calls.filter((c) => c[0] === path && (method === undefined || c[1]?.method === method));

let reminder: { total: number; sent: number };

beforeEach(() => {
  apiMock.mockReset();
  reminder = { total: 2, sent: 2 };
  apiMock.mockImplementation(async (path: string, init?: RequestInit) => {
    if (path === "/events") return events;
    if (path === "/awards/monitoring/e1") return monitoring;
    if (path === "/awards/events/e1/live") return live;
    if (path === "/admin/reminders/judges" && init?.method === "POST") return reminder;
    if (path.startsWith("/categories/") && init?.method === "PATCH") return { updated: true };
    return [];
  });
});

async function pickEvent(user: ReturnType<typeof userEvent.setup>) {
  await user.click(screen.getByRole("combobox"));
  await user.click(await screen.findByRole("option", { name: "MSS 2026" }));
}

describe("Jury page (jury president)", () => {
  it("shows judge progress per class and the discordant votes, without exhibitor names", async () => {
    const user = userEvent.setup();
    const { container } = renderWithProviders(<Jury language="en" />);
    expect(calls("/awards/monitoring/e1")).toHaveLength(0);
    await pickEvent(user);

    expect(await screen.findByText("Historical")).toBeInTheDocument();
    // "Sci-Fi" is also the title of the live card: the first match is the monitoring row (rendered first)
    expect(screen.getAllByText("Sci-Fi")[0]).toBeInTheDocument();
    expect(screen.getByText("judges completed: 1/3")).toBeInTheDocument();
    expect(await screen.findByTestId("live-class-c2")).toHaveTextContent(/2/);
    expect(container.textContent).not.toMatch(/@|Rossi|Mario/);
  });

  it("reminds only the judges with pending classes, after a confirmation", async () => {
    const user = userEvent.setup();
    renderWithProviders(<Jury language="en" />);
    const remind = screen.getByRole("button", { name: "Remind judges" });
    expect(remind).toBeDisabled();
    await pickEvent(user);

    await user.click(screen.getByRole("button", { name: "Remind judges" }));
    await user.click(await screen.findByRole("button", { name: confirmLabel }));
    await waitFor(() => expect(calls("/admin/reminders/judges", "POST")).toHaveLength(1));
    expect(JSON.parse(calls("/admin/reminders/judges", "POST")[0][1].body)).toEqual({ eventId: "e1" });
    expect(await screen.findByText("Reminders sent: 2 of 2.")).toBeInTheDocument();
  });

  it("does not send the reminder when the confirmation is cancelled", async () => {
    const user = userEvent.setup();
    renderWithProviders(<Jury language="en" />);
    await pickEvent(user);
    await user.click(screen.getByRole("button", { name: "Remind judges" }));
    await user.click(await screen.findByRole("button", { name: "Cancel" }));
    expect(calls("/admin/reminders/judges", "POST")).toHaveLength(0);
  });

  it("reopens only a closed class, after a confirmation, and never offers to close one", async () => {
    const user = userEvent.setup();
    renderWithProviders(<Jury language="en" />);
    await pickEvent(user);
    const historical = (await screen.findByText("Historical")).closest("div.MuiBox-root") as HTMLElement;
    expect(within(historical).getByRole("button", { name: "Reopen" })).toBeInTheDocument();
    const sciFi = screen.getAllByText("Sci-Fi")[0].closest("div.MuiBox-root") as HTMLElement;
    expect(within(sciFi).queryByRole("button", { name: "Reopen" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /close/i })).not.toBeInTheDocument();

    await user.click(within(historical).getByRole("button", { name: "Reopen" }));
    await user.click(await screen.findByRole("button", { name: confirmLabel }));
    await waitFor(() => expect(calls("/categories/c1/status", "PATCH")).toHaveLength(1));
    expect(JSON.parse(calls("/categories/c1/status", "PATCH")[0][1].body)).toEqual({ status: "open" });
  });
});
