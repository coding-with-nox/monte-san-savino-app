import React from "react";
import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderWithProviders } from "../../test/renderWithProviders";

const apiMock = vi.fn();
vi.mock("../../lib/api", () => ({
  ApiError: class extends Error { code?: string; constructor(status: number, message: string, code?: string) { super(message); this.code = code; } },
  api: (...a: unknown[]) => apiMock(...a),
  errorCode: (err: any) => err?.code
}));

import PublicCourses from "../PublicCourses";
import { validateCourseForm } from "../PublicCourses";

const course = {
  id: "c1", name: "Academy 1", description: "Corso base", startDate: "2027-03-01", endDate: "2027-03-02",
  location: "Monte San Savino", maxSeats: 12, seatsLeft: 3
};

function setup(courses = [course]) {
  apiMock.mockImplementation(async (path: string) => {
    if (path === "/academy/courses") return courses;
    if (path === "/public/registration") return { status: "open", turnstileSiteKey: null };
    return {};
  });
}

const postCalls = () => apiMock.mock.calls.filter((c) => c[1]?.method === "POST");

describe("PublicCourses", () => {
  beforeEach(() => apiMock.mockReset());

  it("lists the active courses with the free seats", async () => {
    setup();
    renderWithProviders(<PublicCourses language="en" />);
    expect(await screen.findByText("Academy 1")).toBeInTheDocument();
    expect(screen.getByText("Seats: 3/12")).toBeInTheDocument();
    expect(screen.getByText(/Monte San Savino/)).toBeInTheDocument();
  });

  it("a full course has no register button", async () => {
    setup([{ ...course, seatsLeft: 0 }]);
    renderWithProviders(<PublicCourses language="en" />);
    await screen.findByText("Academy 1");
    expect(screen.getByText("Course full")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Register" })).not.toBeInTheDocument();
  });

  it("empty submit shows the required fields and sends nothing", async () => {
    setup();
    const user = userEvent.setup();
    renderWithProviders(<PublicCourses language="en" />);
    await user.click(await screen.findByRole("button", { name: "Register" }));
    const form = screen.getByTestId("course-form");
    await user.click(within(form).getByRole("button", { name: "Confirm registration" }));
    expect(await screen.findAllByText("Required field")).toHaveLength(4);
    expect(screen.getByText("To sign up you must confirm you have read the privacy notice.")).toBeInTheDocument();
    expect(postCalls()).toHaveLength(0);
  });

  it("rejects a malformed email", async () => {
    setup();
    const user = userEvent.setup();
    renderWithProviders(<PublicCourses language="en" />);
    await user.click(await screen.findByRole("button", { name: "Register" }));
    await user.type(screen.getByLabelText(/^Email/), "not-an-email");
    await user.click(within(screen.getByTestId("course-form")).getByRole("button", { name: "Confirm registration" }));
    expect(await screen.findByText("Invalid email format")).toBeInTheDocument();
    expect(postCalls()).toHaveLength(0);
  });

  it("sends the registration with the privacy version and language", async () => {
    setup();
    const user = userEvent.setup();
    renderWithProviders(<PublicCourses language="en" />);
    await user.click(await screen.findByRole("button", { name: "Register" }));
    await user.type(screen.getByLabelText(/^First name/), "Anna");
    await user.type(screen.getByLabelText(/^Last name/), "Bianchi");
    await user.type(screen.getByLabelText(/^Email/), "anna@example.com");
    await user.type(screen.getByLabelText(/Phone/), "3331234567");
    await user.click(screen.getByRole("checkbox"));
    await user.click(within(screen.getByTestId("course-form")).getByRole("button", { name: "Confirm registration" }));
    await waitFor(() => expect(postCalls()).toHaveLength(1));
    const [path, init] = postCalls()[0];
    expect(path).toBe("/academy/courses/c1/register");
    const body = JSON.parse(init.body);
    expect(body).toMatchObject({ firstName: "Anna", lastName: "Bianchi", email: "anna@example.com", privacyAccepted: true, lang: "en" });
    expect(body.privacyVersion).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(await screen.findByText(/Registration received/)).toBeInTheDocument();
  });

  it("a full course at submit time shows the full message", async () => {
    apiMock.mockImplementation(async (path: string, init?: RequestInit) => {
      if (path === "/academy/courses") return [course];
      if (path === "/public/registration") return { status: "open", turnstileSiteKey: null };
      if (init?.method === "POST") throw Object.assign(new Error("Course is full"), { code: "COURSE_FULL" });
      return {};
    });
    const user = userEvent.setup();
    renderWithProviders(<PublicCourses language="en" />);
    await user.click(await screen.findByRole("button", { name: "Register" }));
    await user.type(screen.getByLabelText(/^First name/), "Anna");
    await user.type(screen.getByLabelText(/^Last name/), "Bianchi");
    await user.type(screen.getByLabelText(/^Email/), "anna@example.com");
    await user.type(screen.getByLabelText(/Phone/), "3331234567");
    await user.click(screen.getByRole("checkbox"));
    await user.click(within(screen.getByTestId("course-form")).getByRole("button", { name: "Confirm registration" }));
    expect(await screen.findByText("The course is full.")).toBeInTheDocument();
  });
});

describe("validateCourseForm", () => {
  const empty = { firstName: "", lastName: "", email: "", phone: "", privacy: false };
  it("flags every missing field in English", () => {
    expect(Object.keys(validateCourseForm(empty, "en")).sort()).toEqual(["email", "firstName", "lastName", "phone", "privacy"]);
  });
  it("accepts a complete form", () => {
    expect(validateCourseForm({ ...empty, firstName: "A", lastName: "B", email: "a@b.it", phone: "+39 333 1234567", privacy: true }, "it")).toEqual({});
  });
});
