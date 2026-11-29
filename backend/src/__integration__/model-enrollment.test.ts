// fixtures must be imported first: it loads testApp, which sets the env (PG_DB=tenant_db_test, JWT_SECRET).
import { createCategory, createEvent, createLevel, createUser, request, resetDb } from "./fixtures";
import { getTestDb } from "./testDb";
import { describe, it, expect, beforeEach } from "bun:test";
import { eq } from "drizzle-orm";
import { registrationsTable } from "../contest/infra/persistence/schema";

type TestUser = Awaited<ReturnType<typeof createUser>>;

const registrationsOf = (modelId: string) =>
  getTestDb().select().from(registrationsTable).where(eq(registrationsTable.modelId, modelId));

describe("integration a model is its enrollment", () => {
  let admin: TestUser;
  let user: TestUser;
  let eventId: string;
  let categoryId: string;
  let otherCategoryId: string;
  let otherEventId: string;
  let otherEventCategoryId: string;
  let levelId: string;

  // Bun 1.1.x may run describe-level beforeAll hooks of later blocks first: set up lazily, once.
  let setup: Promise<void> | undefined;
  beforeEach(() => (setup ??= (async () => {
    await resetDb();
    admin = await createUser("admin");
    user = await createUser("user");
    eventId = await createEvent("Main");
    categoryId = await createCategory(eventId, "Fantasy");
    otherCategoryId = await createCategory(eventId, "Historical");
    otherEventId = await createEvent("Other");
    otherEventCategoryId = await createCategory(otherEventId, "Diorama");
    levelId = await createLevel();
  })()));

  const createModel = async (name: string, who: TestUser = user) => {
    const res = await request("POST", "/models", who.token, { name, categoryId, levelId });
    expect(res.status).toBe(200);
    return res.json.id as string;
  };

  it("creating a model enrolls it in the event of its category", async () => {
    const modelId = await createModel("Dragon");
    const rows = await registrationsOf(modelId);
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ userId: user.id, eventId, categoryId, status: "accepted", checkedIn: false, absent: false });

    const mine = await request("GET", "/enrollments", user.token);
    expect(mine.json.filter((r: any) => r.modelId === modelId)).toHaveLength(1);
    // A second manual enrollment of the same model is refused, no duplicate.
    expect((await request("POST", `/events/${eventId}/enroll`, user.token, { modelId })).status).toBe(400);
    expect(await registrationsOf(modelId)).toHaveLength(1);
  });

  it("a participant already checked in at the desk stays checked in with a new model", async () => {
    const first = await createModel("Knight");
    await getTestDb().update(registrationsTable).set({ checkedIn: true }).where(eq(registrationsTable.modelId, first));
    const second = await createModel("Squire");
    expect((await registrationsOf(second))[0].checkedIn).toBe(true);
  });

  it("moving the model moves its registration; another event resets the desk state", async () => {
    const modelId = await createModel("Tank");
    await getTestDb().update(registrationsTable).set({ checkedIn: true, absent: true }).where(eq(registrationsTable.modelId, modelId));

    expect((await request("PUT", `/models/${modelId}`, user.token, { categoryId: otherCategoryId })).status).toBe(200);
    expect((await registrationsOf(modelId))[0]).toMatchObject({ eventId, categoryId: otherCategoryId, checkedIn: true, absent: true });
    expect((await request("PUT", `/admin/models/${modelId}`, admin.token, { categoryId })).status).toBe(200);
    expect((await registrationsOf(modelId))[0]).toMatchObject({ eventId, categoryId, checkedIn: true });

    expect((await request("PUT", `/models/${modelId}`, user.token, { categoryId: otherEventCategoryId })).status).toBe(200);
    const [moved] = await registrationsOf(modelId);
    expect(moved).toMatchObject({ eventId: otherEventId, categoryId: otherEventCategoryId, checkedIn: false, absent: false });
  });

  it("deleting the model deletes its registration (owner and admin)", async () => {
    const mine = await createModel("Ship");
    expect((await request("DELETE", `/models/${mine}`, user.token)).status).toBe(200);
    expect(await registrationsOf(mine)).toHaveLength(0);

    const other = await createModel("Plane");
    expect((await request("DELETE", `/admin/models/${other}`, admin.token)).status).toBe(200);
    expect(await registrationsOf(other)).toHaveLength(0);
  });
});
