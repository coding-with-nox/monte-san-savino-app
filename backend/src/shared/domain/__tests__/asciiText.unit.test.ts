import { describe, it, expect } from "bun:test";
import { toAsciiText } from "../asciiText";

describe("toAsciiText", () => {
  it("drops accents and diacritics", () => {
    expect(toAsciiText("Città")).toBe("Citta");
    expect(toAsciiText("Élégance é è ô")).toBe("Elegance e e o");
    expect(toAsciiText("Lübeck Zürich Ç")).toBe("Lubeck Zurich C");
    expect(toAsciiText("Chloé")).toBe("Chloe");
  });

  it("spells out letters that do not decompose", () => {
    expect(toAsciiText("Straße")).toBe("Strasse");
    expect(toAsciiText("Øresund")).toBe("Oresund");
    expect(toAsciiText("æther Œuvre")).toBe("aether OEuvre");
    expect(toAsciiText("Łódź Đà Nẵng")).toBe("Lodz Da Nang");
  });

  it("leaves plain ASCII untouched and tolerates empty input", () => {
    expect(toAsciiText("Concorso Miniature 2026")).toBe("Concorso Miniature 2026");
    expect(toAsciiText(null)).toBe("");
    expect(toAsciiText(undefined)).toBe("");
    expect(toAsciiText("")).toBe("");
  });
});
