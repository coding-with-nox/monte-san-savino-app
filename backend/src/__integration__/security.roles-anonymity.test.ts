import { describe, it, expect, beforeEach, afterAll } from "bun:test";
import { createCategory, createEvent, createLevel, createUser, request, resetDb } from "./fixtures";
import { getTestDb } from "./testDb";
import { categoriesTable, judgeAssignmentsTable, modelsTable, registrationsTable } from "../contest/infra/persistence/schema";
import { userProfilesTable } from "../identity/infra/persistence/schema";

// SEC-02: the desk shows participant identities, so judges must not inherit the staff guard.
// SEC-03: judging is anonymous, so no judge API returns the owner of a model.
describe("integration security: desk roles and anonymous judging", () => {
  let eventId: string;
  let categoryId: string;
  let levelId: string;
  let ownerId: string;
  let modelId: string;
  let registrationId: string;

  beforeEach(async () => {
    await resetDb();
    ownerId = (await createUser()).id;
    eventId = await createEvent();
    categoryId = await createCategory(eventId, "Classe");
    levelId = await createLevel();
    modelId = crypto.randomUUID();
    await getTestDb().insert(modelsTable).values({ id: modelId, userId: ownerId, categoryId, levelId, name: "Tiger", code: 1, displayNumber: 1 });
    registrationId = crypto.randomUUID();
    await getTestDb().insert(registrationsTable).values({
      id: registrationId, userId: ownerId, eventId, modelId, categoryId, status: "registered", checkedIn: false, absent: true
    });
  });
  afterAll(resetDb);

  const deskCalls = (): [string, string, unknown?][] => [
    ["GET", `/staff/events/${eventId}/participants/1`],
    ["POST", `/staff/events/${eventId}/participants/1/presence`, { present: true }],
    ["GET", `/staff/events/${eventId}/attendance`],
    ["POST", `/staff/checkin/${registrationId}`]
  ];

  it("judges and the jury president get 403 on every desk route", async () => {
    for (const role of ["judge", "jury_president", "user"] as const) {
      const other = await createUser(role);
      for (const [method, path, body] of deskCalls()) {
        const res = await request(method, path, other.token, body);
        expect({ role, method, path, status: res.status }).toEqual({ role, method, path, status: 403 });
      }
    }
    const [row] = await getTestDb().select().from(registrationsTable);
    expect(row.checkedIn).toBe(false);
  });

  it("staff, manager and admin still reach the desk", async () => {
    for (const role of ["staff", "manager", "admin"] as const) {
      const desk = await createUser(role);
      const res = await request("GET", `/staff/events/${eventId}/attendance`, desk.token);
      expect({ role, status: res.status }).toEqual({ role, status: 200 });
    }
  });

  it("the jury president supervises and never votes: no judge API, no assignment", async () => {
    const president = await createUser("jury_president");
    for (const path of ["/judge/events", `/judge/models?eventId=${eventId}`, `/judge/displays?eventId=${eventId}`]) {
      const res = await request("GET", path, president.token);
      expect({ path, status: res.status }).toEqual({ path, status: 403 });
    }
    const vote = await request("POST", "/judge/displays/vote", president.token, { eventId, displayNumber: 1, rank: 3 });
    expect(vote.status).toBe(403);
    const manager = await createUser("manager");
    for (const judgeId of [president.id, ownerId]) {
      const res = await request("POST", "/admin/judges/assignments", manager.token, { eventId, judgeId });
      expect({ judgeId, status: res.status, code: res.json.code }).toEqual({ judgeId, status: 422, code: "NOT_A_JUDGE" });
    }
    const judge = await createUser("judge");
    expect((await request("POST", "/admin/judges/assignments", manager.token, { eventId, judgeId: judge.id })).status).toBe(200);
  });

  it("statistics give the jury president no e-mail addresses (managers keep them)", async () => {
    await createUser(); // an exhibitor without models: listed in zeroModelUsers
    const president = await createUser("jury_president");
    const res = await request("GET", `/admin/stats/overview?eventId=${eventId}`, president.token);
    expect(res.status).toBe(200);
    expect(JSON.stringify(res.json)).not.toContain("@example.com");
    const manager = await createUser("manager");
    const own = await request("GET", `/admin/stats/overview?eventId=${eventId}`, manager.token);
    expect(JSON.stringify(own.json)).toContain("@example.com");
  });

  it("judge APIs never return the owner of a model", async () => {
    const judge = await createUser("judge");
    await getTestDb().insert(judgeAssignmentsTable).values({ id: crypto.randomUUID(), eventId, judgeId: judge.id, categoryId: null });

    const list = await request("GET", `/judge/models?eventId=${eventId}`, judge.token);
    expect(list.status).toBe(200);
    expect(list.json.length).toBe(1);
    expect(list.json[0]).not.toHaveProperty("userId");

    const detail = await request("GET", `/judge/models/${modelId}`, judge.token);
    expect(detail.status).toBe(200);
    expect(detail.json.model).not.toHaveProperty("userId");

    const displays = await request("GET", `/judge/displays?eventId=${eventId}`, judge.token);
    expect(displays.status).toBe(200);
    expect(JSON.stringify(displays.json)).not.toContain(ownerId);

    // The old participant lookup (name and surname of the exhibitor) no longer exists.
    const participant = await request("GET", `/judge/participants/${ownerId}`, judge.token);
    expect(participant.status).toBe(404);
  });
});

// The jury president supervises: monitoring, judge reminders and reopening only. No voting, no category
// edits, no exhibitor reminders, and no exhibitor names in the statistics.
describe("integration jury president: supervision without voting or exhibitor identity", () => {
  let eventId: string;
  let closedCategoryId: string;
  let ownerId: string;
  let judgeId: string;

  beforeEach(async () => {
    await resetDb();
    ownerId = (await createUser()).id;
    await getTestDb().insert(userProfilesTable).values({ userId: ownerId, firstName: "Mario", lastName: "Rossi" });
    eventId = await createEvent();
    closedCategoryId = await createCategory(eventId, "Classe", "closed");
    const levelId = await createLevel();
    await getTestDb().insert(modelsTable).values({ id: crypto.randomUUID(), userId: ownerId, categoryId: closedCategoryId, levelId, name: "Tiger", code: 1, displayNumber: 1 });
    judgeId = (await createUser("judge")).id;
    await getTestDb().insert(judgeAssignmentsTable).values({ id: crypto.randomUUID(), eventId, judgeId, categoryId: null });
  });
  afterAll(resetDb);

  it("the jury president reads the vote monitoring without exhibitor identity", async () => {
    const president = await createUser("jury_president");
    const res = await request("GET", `/awards/monitoring/${eventId}`, president.token);
    expect(res.status).toBe(200);
    expect(res.json[0]).toMatchObject({ categoryId: closedCategoryId, status: "closed", totalJudges: 1, completedJudges: 0 });
    expect(JSON.stringify(res.json)).not.toContain("Mario");
    expect(JSON.stringify(res.json)).not.toContain(ownerId);
  });

  it("the jury president reminds only the judges with pending classes, never exhibitors", async () => {
    const president = await createUser("jury_president");
    const res = await request("POST", "/admin/reminders/judges", president.token, { eventId });
    expect(res.status).toBe(200);
    expect(res.json.total).toBe(1);
    expect(res.json.sent + res.json.skipped).toBe(1);

    const exhibitorReminder = await request("POST", "/admin/reminders/incomplete-registrations", president.token, { campaignId: eventId });
    expect(exhibitorReminder.status).toBe(403);
    const plainUser = await createUser("user");
    expect((await request("POST", "/admin/reminders/judges", plainUser.token, { eventId })).status).toBe(403);
    const manager = await createUser("manager");
    expect((await request("POST", "/admin/reminders/judges", manager.token, { eventId })).status).toBe(200);
  });

  it("the jury president reopens a closed category but cannot close it or edit categories", async () => {
    const president = await createUser("jury_president");
    const reopen = await request("PATCH", `/categories/${closedCategoryId}/status`, president.token, { status: "open" });
    expect(reopen.status).toBe(200);
    const [opened] = await getTestDb().select().from(categoriesTable);
    expect(opened.status).toBe("open");

    await getTestDb().update(categoriesTable).set({ status: "closed" });
    const close = await request("PATCH", `/categories/${closedCategoryId}/status`, president.token, { status: "closed" });
    expect(close.status).toBe(403);
    const [stillClosed] = await getTestDb().select().from(categoriesTable);
    expect(stillClosed.status).toBe("closed");

    expect((await request("POST", "/categories", president.token, { eventId, name: "Nuova" })).status).toBe(403);
    expect((await request("PUT", `/categories/${closedCategoryId}`, president.token, { name: "Altro" })).status).toBe(403);
    expect((await request("DELETE", `/categories/${closedCategoryId}`, president.token)).status).toBe(403);
    expect((await getTestDb().select().from(categoriesTable)).length).toBe(1);
  });

  it("statistics for the jury president keep the counts and drop every exhibitor name", async () => {
    const extra = await createUser();
    await getTestDb().insert(userProfilesTable).values({ userId: extra.id, firstName: "Luigi", lastName: "Verdi" });
    const president = await createUser("jury_president");
    const res = await request("GET", `/admin/stats/overview?eventId=${eventId}`, president.token);
    expect(res.status).toBe(200);
    expect(res.json.zeroModelUsers).toEqual({ count: 1, list: [] });
    expect(res.json.modelsPerUser).toEqual([]);
    expect(JSON.stringify(res.json)).not.toContain("Luigi");
    expect(JSON.stringify(res.json)).not.toContain("Mario");

    const manager = await createUser("manager");
    const own = await request("GET", `/admin/stats/overview?eventId=${eventId}`, manager.token);
    expect(JSON.stringify(own.json)).toContain("Luigi");
  });
});
