import React from "react";
import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderWithProviders } from "../../test/renderWithProviders";

const apiMock = vi.fn();
vi.mock("../../lib/api", () => ({ ApiError: class extends Error {}, api: (...a: unknown[]) => apiMock(...a) }));

import CoursesTab, { registrationsToCsv } from "../admin/CoursesTab";

const events = [{ id: "e1", name: "MSS 2026", status: "active" }];
const data = { events, eventName: (id: string) => events.find((e) => e.id === id)?.name ?? id } as any;

const course = {
  id: "c1", name: "Academy 1", description: null, startDate: "2027-03-01", endDate: "2027-03-02", location: "Monte San Savino",
  maxSeats: 12, seatsLeft: 11, seatsTaken: 1, active: true, eventId: "e1", eventName: "MSS 2026"
};

function setup() {
  apiMock.mockImplementation(async (path: string, init?: RequestInit) => {
    if (path === "/admin/academy/courses" && !init) return [course];
    if (path === "/admin/academy/courses" && init?.method === "POST") return { id: "c2" };
    if (path === "/admin/academy/courses/c1/registrations") {
      return [{ id: "r1", userId: "u1", phone: "+39 333 1", createdAt: "2026-12-01", email: "anna@example.com", firstName: "Anna", lastName: "Bianchi" }];
    }
    return [];
  });
}

describe("CoursesTab (admin)", () => {
  beforeEach(() => apiMock.mockReset());

  it("lists courses with seats taken and the linked contest", async () => {
    setup();
    renderWithProviders(<CoursesTab language="en" data={data} />);
    expect(await screen.findByText(/Seats taken: 1\/12/)).toBeInTheDocument();
    expect(screen.getByText(/Linked contest: MSS 2026/)).toBeInTheDocument();
  });

  it("creates a course with the typed fields", async () => {
    setup();
    const user = userEvent.setup();
    renderWithProviders(<CoursesTab language="en" data={data} />);
    await screen.findByText("Academy 1");
    const create = screen.getByRole("button", { name: "Create course" });
    expect(create).toBeDisabled();
    await user.type(screen.getByLabelText("Course name"), "Academy 2");
    await user.clear(screen.getByLabelText("Max seats"));
    await user.type(screen.getByLabelText("Max seats"), "8");
    await user.click(create);
    await waitFor(() => expect(apiMock.mock.calls.some((c) => c[1]?.method === "POST")).toBe(true));
    const body = JSON.parse(apiMock.mock.calls.find((c) => c[1]?.method === "POST")![1].body);
    expect(body).toMatchObject({ name: "Academy 2", maxSeats: 8, active: true, eventId: null });
  });

  it("shows the registrations of a course and can export them", async () => {
    setup();
    const user = userEvent.setup();
    renderWithProviders(<CoursesTab language="en" data={data} />);
    await user.click(await screen.findByRole("button", { name: "Registrations Academy 1" }));
    const panel = await screen.findByTestId("course-registrations");
    expect(within(panel).getByText("Anna Bianchi")).toBeInTheDocument();
    expect(within(panel).getByText(/anna@example.com/)).toBeInTheDocument();
    expect(within(panel).getByRole("button", { name: "Export CSV" })).toBeEnabled();
  });
});

describe("registrationsToCsv", () => {
  it("quotes every cell and escapes embedded quotes", () => {
    const csv = registrationsToCsv([{ id: "r", userId: "u", phone: null, createdAt: "2026", email: "a@b.it", firstName: 'Say "hi"', lastName: "X" }]);
    expect(csv.split("\r\n")).toEqual([
      '"email";"firstName";"lastName";"phone";"createdAt"',
      '"a@b.it";"Say ""hi""";"X";"";"2026"'
    ]);
  });
});
