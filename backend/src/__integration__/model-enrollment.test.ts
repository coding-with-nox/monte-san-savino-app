// fixtures must be imported first: it loads testApp, which sets the env (PG_DB=tenant_db_test, JWT_SECRET).
import { createCategory, createEvent, createLevel, createUser, request, resetDb } from "./fixtures";
import { getTestDb } from "./testDb";
import { describe, it, expect, beforeEach } from "bun:test";
import { eq, sql } from "drizzle-orm";
import { eventsTable, modelsTable, registrationsTable } from "../contest/infra/persistence/schema";
import { backfillModelRegistrations } from "../tenancy/infra/persistence/ensureTenantSchema";

type TestUser = Awaited<ReturnType<typeof createUser>>;

const registrationsOf = (modelId: string) =>
  getTestDb().select().from(registrationsTable).where(eq(registrationsTable.modelId, modelId));

describe("integration a model is its enrollment", () => {
  let admin: TestUser;
  let manager: TestUser;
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
    manager = await createUser("manager");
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
    // Participants have no manual enrollment step: the endpoint is refused for them.
    expect((await request("POST", `/events/${eventId}/enroll`, user.token, { modelId })).json.code).toBe("PERMISSION_DENIED");
    // Staff enrolling the same model again is refused, no duplicate.
    expect((await request("POST", `/events/${eventId}/enroll`, manager.token, { modelId })).status).toBe(400);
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

  it("refuses a model in a closed category or a closed event, with the enrollment codes, and creates nothing", async () => {
    const closedCategoryId = await createCategory(eventId, "Sealed", "closed");
    const res = await request("POST", "/models", user.token, { name: "Late", categoryId: closedCategoryId, levelId });
    expect(res.status).toBe(409);
    expect(res.json.code).toBe("CATEGORY_CLOSED");
    // Closed categories are refused for managers too: only the registration window is bypassed.
    expect((await request("POST", "/models", manager.token, { name: "Late", categoryId: closedCategoryId, levelId })).json.code).toBe("CATEGORY_CLOSED");

    await getTestDb().update(eventsTable).set({ status: "closed" }).where(eq(eventsTable.id, otherEventId));
    const closedEvent = await request("POST", "/models", manager.token, { name: "Late", categoryId: otherEventCategoryId, levelId });
    expect(closedEvent.status).toBe(409);
    expect(closedEvent.json.code).toBe("EVENT_CLOSED");

    expect(await getTestDb().select().from(modelsTable).where(eq(modelsTable.name, "Late"))).toHaveLength(0);
  });

  it("a manager creating a model on behalf of a participant enrolls that participant", async () => {
    const res = await request("POST", "/models", manager.token, { name: "Gift", categoryId, levelId, userId: user.id });
    expect(res.status).toBe(200);
    expect(await registrationsOf(res.json.id)).toMatchObject([{ userId: user.id, eventId, categoryId, status: "accepted" }]);
  });

  it("a legacy model without registration gets one when edited", async () => {
    const legacyId = crypto.randomUUID();
    await getTestDb().insert(modelsTable).values({ id: legacyId, userId: user.id, categoryId, levelId, name: "Old" });
    expect(await registrationsOf(legacyId)).toHaveLength(0);

    expect((await request("PUT", `/models/${legacyId}`, user.token, { name: "Old, renamed" })).status).toBe(200);
    expect(await registrationsOf(legacyId)).toMatchObject([{ userId: user.id, eventId, categoryId }]);
  });

  it("backfill creates the missing registrations once, and only for models without one", async () => {
    const withReg = await createModel("Has one");
    const legacyId = crypto.randomUUID();
    await getTestDb().insert(modelsTable).values({ id: legacyId, userId: user.id, categoryId: otherCategoryId, levelId, name: "Legacy" });

    const pool = {
      query: async (text: string) => {
        const result: any = await getTestDb().execute(sql.raw(text));
        return { rows: result.rows, rowCount: result.rowCount };
      }
    };
    expect(await backfillModelRegistrations(pool)).toBe(1);
    // The owner is already checked in at the desk for this event (see the test above): the backfilled row inherits it.
    expect(await registrationsOf(legacyId)).toMatchObject([{ userId: user.id, eventId, categoryId: otherCategoryId, status: "accepted", checkedIn: true }]);
    expect(await registrationsOf(withReg)).toHaveLength(1);

    // Idempotent: a second run finds nothing to do.
    expect(await backfillModelRegistrations(pool)).toBe(0);
    expect(await registrationsOf(legacyId)).toHaveLength(1);
  });
});
