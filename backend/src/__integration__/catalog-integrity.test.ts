// fixtures must be imported first: it loads testApp, which sets the env (PG_DB=tenant_db_test, JWT_SECRET).
import { createCategory, createEvent, createLevel, createMemberRole, createUser, member, request, resetDb } from "./fixtures";
import { getTestDb } from "./testDb";
import { describe, it, expect, beforeEach } from "bun:test";
import { categoriesTable } from "../contest/infra/persistence/schema";

type TestUser = Awaited<ReturnType<typeof createUser>>;

// NEW-03 / NEW-07 (security review part 2): referenced catalog entries cannot be deleted; names are validated.
describe("integration levels and coauthor roles integrity", () => {
  let manager: TestUser;
  let user: TestUser;
  let categoryId: string;

  let setup: Promise<void> | undefined;
  beforeEach(() => (setup ??= (async () => {
    await resetDb();
    manager = await createUser("manager");
    user = await createUser("user");
    categoryId = await createCategory(await createEvent());
  })()));

  it("a level used by a model or a class cannot be deleted (409 IN_USE); an unused one can", async () => {
    const used = await createLevel("Masters");
    expect((await request("POST", "/models", user.token, { name: "M", categoryId, levelId: used })).status).toBe(200);
    const res = await request("DELETE", `/admin/levels/${used}`, manager.token);
    expect(res.status).toBe(409);
    expect(res.json).toMatchObject({ code: "IN_USE", count: 1 });

    const onClass = await createLevel("Open");
    await getTestDb().insert(categoriesTable).values({ id: crypto.randomUUID(), eventId: await createEvent("Other"), name: "Open class", levelId: onClass });
    expect((await request("DELETE", `/admin/levels/${onClass}`, manager.token)).status).toBe(409);

    const free = await createLevel("Unused");
    expect((await request("DELETE", `/admin/levels/${free}`, manager.token)).status).toBe(200);
  });

  it("a coauthor role in use cannot be deleted (409 IN_USE)", async () => {
    const roleId = await createMemberRole("Sculptor", 1000);
    const levelId = await createLevel("Team level");
    const created = await request("POST", "/models", user.token, {
      name: "Team", categoryId, levelId, isTeam: true, teamMembers: [member(roleId)]
    });
    expect(created.status).toBe(200);
    const res = await request("DELETE", `/admin/member-roles/${roleId}`, manager.token);
    expect(res.status).toBe(409);
    expect(res.json.code).toBe("IN_USE");

    const spare = await createMemberRole("Spare", 0);
    expect((await request("DELETE", `/admin/member-roles/${spare}`, manager.token)).status).toBe(200);
  });

  it("level names are required, trimmed and unique; sortOrder is an integer", async () => {
    const ok = await request("POST", "/admin/levels", manager.token, { name: "  Expert  ", sortOrder: 3 });
    expect(ok.status).toBe(200);
    const dup = await request("POST", "/admin/levels", manager.token, { name: "expert" });
    expect(dup.status).toBe(409);
    expect(dup.json.code).toBe("NAME_TAKEN");
    expect((await request("POST", "/admin/levels", manager.token, { name: "   " })).status).toBe(422);
    expect((await request("POST", "/admin/levels", manager.token, { name: "" })).status).toBe(422);
    expect((await request("POST", "/admin/levels", manager.token, { name: "Half", sortOrder: 1.5 })).status).toBe(422);
    expect((await request("POST", "/admin/levels", manager.token, { name: "x".repeat(101) })).status).toBe(422);

    const other = await request("POST", "/admin/levels", manager.token, { name: "Novice" });
    expect((await request("PUT", `/admin/levels/${other.json.id}`, manager.token, { name: "EXPERT" })).status).toBe(409);
    expect((await request("PUT", `/admin/levels/${other.json.id}`, manager.token, { name: " " })).status).toBe(422);
    expect((await request("PUT", `/admin/levels/${other.json.id}`, manager.token, { name: "Novice", sortOrder: 2 })).status).toBe(200);
  });

  it("coauthor role names cannot be blank", async () => {
    expect((await request("POST", "/admin/member-roles", manager.token, { name: "  " })).status).toBe(422);
    const role = await request("POST", "/admin/member-roles", manager.token, { name: "Painter2" });
    expect(role.status).toBe(200);
    expect((await request("PUT", `/admin/member-roles/${role.json.id}`, manager.token, { name: " " })).status).toBe(422);
    expect((await request("POST", "/admin/member-roles", manager.token, { name: "painter2" })).json.code).toBe("NAME_TAKEN");
  });

  it("non-uuid ids are refused with 422, not a database error", async () => {
    expect((await request("PUT", "/admin/levels/abc", manager.token, { name: "X" })).status).toBe(422);
    expect((await request("DELETE", "/admin/levels/abc", manager.token)).status).toBe(422);
    expect((await request("PUT", "/admin/member-roles/abc", manager.token, { name: "X" })).status).toBe(422);
    expect((await request("DELETE", "/admin/member-roles/abc", manager.token)).status).toBe(422);
  });
});
