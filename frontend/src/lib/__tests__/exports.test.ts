import { describe, it, expect } from "vitest";
import { buildQuery } from "../exports";
import { buildDymoLabelXml, getDymoSdkUrl } from "../dymo";

describe("exports helpers", () => {
  it("builds a query string skipping empty values", () => {
    expect(buildQuery({ eventId: "e1", categoryId: undefined, modelId: "" })).toBe("?eventId=e1&lang=it");
    expect(buildQuery({})).toBe("?lang=it");
  });

  it("sends the UI language so server prints are localized", () => {
    localStorage.setItem("language", "en");
    try {
      expect(buildQuery({ eventId: "e1" })).toBe("?eventId=e1&lang=en");
      expect(buildQuery({ lang: "it" })).toBe("?lang=it");
    } finally {
      localStorage.removeItem("language");
    }
  });
});

describe("dymo helpers", () => {
  it("builds the 11353 layout: two labels per print, code only", () => {
    const xml = buildDymoLabelXml();
    expect(xml).toContain("<PaperName>30333 1/2 in x 1 in (2 up)</PaperName>");
    expect(xml).toContain("<Name>CODICE</Name>");
    expect(xml).toContain("<Name>CODICE_1</Name>");
    expect(xml).not.toContain("UTENTE");
  });

  it("loads the self-hosted DYMO Connect framework by default", () => {
    expect(getDymoSdkUrl()).toBe("/vendor/dymo.connect.framework.js");
  });
});
