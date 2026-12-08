import { describe, it, expect, beforeAll, afterAll } from "bun:test";
import { eq } from "drizzle-orm";
import { createUser, request, resetDb } from "./fixtures";
import { getTestDb } from "./testDb";
import { usersTable, userProfilesTable } from "../identity/infra/persistence/schema";

describe("GET /admin/users search", () => {
  let manager: Awaited<ReturnType<typeof createUser>>;
  let target: Awaited<ReturnType<typeof createUser>>;
  let other: Awaited<ReturnType<typeof createUser>>;

  beforeAll(async () => {
    await resetDb();
    manager = await createUser("manager");
    target = await createUser("user");
    other = await createUser("user");
    const db = getTestDb();
    await db.insert(userProfilesTable).values({ userId: target.id as any, firstName: "Giacomo", lastName: "Verdistrada" });
    await db.update(usersTable).set({ username: "zeta.painter" }).where(eq(usersTable.id, target.id as any));
    await db.insert(userProfilesTable).values({ userId: other.id as any, firstName: "Anna", lastName: "Bianchi" });
  });
  afterAll(resetDb);

  async function search(q: string) {
    const res = await request("GET", `/admin/users?q=${encodeURIComponent(q)}`, manager.token);
    expect(res.status).toBe(200);
    return (res.json as { id: string }[]).map((u) => u.id);
  }

  it("matches the first name, case-insensitively", async () => {
    expect(await search("GIACOMO")).toEqual([target.id]);
  });

  it("matches the last name", async () => {
    expect(await search("verdistr")).toEqual([target.id]);
  });

  it("matches the participant ID, with or without leading zeros", async () => {
    expect(await search(String(target.seqId))).toContain(target.id);
    expect(await search(String(target.seqId).padStart(4, "0"))).toContain(target.id);
  });

  it("matches the username and the email", async () => {
    expect(await search("Zeta.Painter")).toEqual([target.id]);
    expect(await search(target.email.toUpperCase())).toEqual([target.id]);
  });

  it("treats LIKE wildcards as literal characters", async () => {
    expect(await search("%")).toEqual([]);
    expect(await search("_")).toEqual([]);
  });

  it("paginates the filtered list with X-Total-Count", async () => {
    const res = await request("GET", `/admin/users?q=${encodeURIComponent("example.com")}&limit=1&offset=0`, manager.token);
    expect(res.status).toBe(200);
    expect(res.json).toHaveLength(1);
    expect(res.headers.get("x-total-count")).toBe(String(await countAll()));
  });

  it("without a term returns the whole list", async () => {
    const res = await request("GET", "/admin/users", manager.token);
    expect((res.json as unknown[]).length).toBe(await countAll());
  });

  async function countAll() {
    return (await getTestDb().select().from(usersTable)).length;
  }
});
