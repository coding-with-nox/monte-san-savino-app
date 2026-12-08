import React from "react";
import { render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import PriceSummary from "../PriceSummary";

const base = {
  eventId: "e1", eventName: "MSS 2026", baseFeeCents: 2500, coauthorsTotalCents: 0, totalCents: 2500,
  modelCount: 1, paidModelCount: 1, coauthorLines: [], freeModels: []
};

describe("PriceSummary academy participants", () => {
  it("shows the academy free base fee instead of the base fee", () => {
    render(<PriceSummary language="en" pricing={{ ...base, academy: true, baseFeeCents: 0, totalCents: 0 }} />);
    expect(screen.getByText("Academy: free base fee")).toBeInTheDocument();
    expect(screen.queryByText(/Base fee/)).not.toBeInTheDocument();
  });

  it("keeps the base fee line for everybody else", () => {
    render(<PriceSummary language="en" pricing={{ ...base, academy: false }} />);
    expect(screen.queryByText("Academy: free base fee")).not.toBeInTheDocument();
    expect(screen.getByText(/Base fee/)).toBeInTheDocument();
  });
});
