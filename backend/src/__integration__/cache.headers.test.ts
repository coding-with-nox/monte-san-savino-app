import { describe, it, expect } from "bun:test";
import { app } from "./fixtures";

describe("API cache headers", () => {
  it("every API response is marked no-store, including errors", async () => {
    const ok = await app.handle(new Request("http://localhost/health"));
    expect(ok.status).toBe(200);
    expect(ok.headers.get("cache-control")).toBe("no-store");

    const missing = await app.handle(new Request("http://localhost/users/profile"));
    expect(missing.status).toBe(401);
    expect(missing.headers.get("cache-control")).toBe("no-store");
  });

  it("keeps the security headers next to it", async () => {
    const res = await app.handle(new Request("http://localhost/health"));
    expect(res.headers.get("x-content-type-options")).toBe("nosniff");
    expect(res.headers.get("cache-control")).toBe("no-store");
  });
});
