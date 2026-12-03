import React from "react";
import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderWithProviders } from "../../test/renderWithProviders";

const apiMock = vi.fn();
let roleValue: string | null = "admin";

vi.mock("../../lib/api", () => ({ ApiError: class extends Error {}, api: (...a: unknown[]) => apiMock(...a) }));
vi.mock("../../lib/auth", () => ({ getRole: () => roleValue }));

import FeesTab from "../admin/FeesTab";
import SettingsTab from "../admin/SettingsTab";

const data = {
  categories: [
    { id: "c1", eventId: "e1", name: "Juniors", status: "open", freeToEnter: true },
    { id: "c2", eventId: "e1", name: "Masters", status: "open", freeToEnter: false }
  ],
  eventName: () => "MSS 2026"
} as any;

const bodyOf = (path: string) => JSON.parse(apiMock.mock.calls.find((c) => c[0] === path && c[1]?.method === "PUT")![1].body);

describe("Admin fees tab", () => {
  beforeEach(() => {
    roleValue = "admin";
    apiMock.mockReset().mockImplementation(async (path: string, init?: RequestInit) => {
      if (init?.method === "PUT") return { updated: true };
      if (path === "/settings") return { baseFeeCents: "2500" };
      if (path === "/admin/member-roles") return [{ id: "r1", name: "Painter", price: 1500 }];
      return {};
    });
  });

  it("admin sees the base fee, the team role prices and the free categories in one tab", async () => {
    renderWithProviders(<FeesTab language="en" data={data} />);
    await waitFor(() => expect(screen.getByLabelText("Base fee in euros")).toHaveValue("25"));
    expect(await screen.findByLabelText("Team member price: Painter")).toHaveValue("15");
    expect(screen.getByText("Juniors (MSS 2026)")).toBeInTheDocument();
    expect(screen.queryByText("Masters (MSS 2026)")).not.toBeInTheDocument();
  });

  it("admin saves the base fee and a team role price", async () => {
    const user = userEvent.setup();
    renderWithProviders(<FeesTab language="en" data={data} />);
    await waitFor(() => expect(screen.getByLabelText("Base fee in euros")).toHaveValue("25"));
    const price = await screen.findByLabelText("Team member price: Painter");
    await user.clear(price);
    await user.type(price, "20");
    const saves = screen.getAllByRole("button", { name: "Save" });
    await user.click(saves[0]);
    expect(bodyOf("/admin/settings")).toEqual({ baseFeeCents: "2500" });
    await user.click(saves[1]);
    expect(bodyOf("/admin/member-roles/r1")).toEqual({ price: 2000 });
  });

  it("managers see the team role prices and the free categories, never the base fee", async () => {
    roleValue = "manager";
    renderWithProviders(<FeesTab language="en" data={data} />);
    expect(await screen.findByLabelText("Team member price: Painter")).toHaveValue("15");
    expect(screen.getByText("Juniors (MSS 2026)")).toBeInTheDocument();
    expect(screen.queryByLabelText("Base fee in euros")).not.toBeInTheDocument();
    expect(apiMock.mock.calls.some((c) => c[0] === "/settings")).toBe(false);
  });
});

describe("Admin settings tab", () => {
  it("holds the former settings sections (general, theme, export, teams)", async () => {
    roleValue = "admin";
    apiMock.mockReset().mockImplementation(async () => ({ app_name: "Miniatures Contest" }));
    renderWithProviders(<SettingsTab language="en" />);
    expect(await screen.findAllByText("General")).not.toHaveLength(0);
    expect(screen.getAllByText("Theme").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Export").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Teams").length).toBeGreaterThan(0);
    expect(screen.queryByRole("tablist")).not.toBeInTheDocument();
  });
});
