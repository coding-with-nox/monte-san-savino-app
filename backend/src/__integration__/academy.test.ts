import { describe, it, expect, beforeEach, afterAll } from "bun:test";
import { createCategory, createEvent, createLevel, createMemberRole, createUser, member, request, resetDb } from "./fixtures";
import { getTestDb } from "./testDb";
import { eq } from "drizzle-orm";
import { usersTable } from "../identity/infra/persistence/schema";
import { academyParticipantsTable, courseRegistrationsTable, registrationsTable } from "../contest/infra/persistence/schema";

describe("integration academy courses", () => {
  let manager: Awaited<ReturnType<typeof createUser>>;
  let eventId: string;
  let categoryId: string;
  let levelId: string;

  const createCourse = (extra: Record<string, unknown> = {}) =>
    request("POST", "/admin/academy/courses", manager.token, {
      name: "Academy 1", description: "Corso base", startDate: "2027-03-01", endDate: "2027-03-02",
      location: "Monte San Savino", maxSeats: 2, eventId, active: true, ...extra
    });

  const register = (email: string, extra: Record<string, unknown> = {}) =>
    request("POST", `/academy/courses/${courseId}/register`, undefined, {
      firstName: "Anna", lastName: "Bianchi", email, phone: "+39 333 1234567",
      privacyAccepted: true, privacyVersion: "2026-01", lang: "it", ...extra
    });

  let courseId: string;

  beforeEach(async () => {
    await resetDb();
    manager = await createUser("manager");
    eventId = await createEvent("Contest Academy");
    categoryId = await createCategory(eventId);
    levelId = await createLevel("Master");
    const created = await createCourse();
    courseId = created.json.id;
  }, 60_000);
  afterAll(resetDb);

  it("manager creates a course and the public list shows it with free seats", async () => {
    const list = await request("GET", "/academy/courses");
    expect(list.status).toBe(200);
    expect(list.json).toEqual([expect.objectContaining({ id: courseId, name: "Academy 1", maxSeats: 2, seatsLeft: 2 })]);
    expect(list.json[0]).not.toHaveProperty("eventId");
  }, { timeout: 30_000 });

  it("a participant cannot manage courses", async () => {
    const participant = await createUser("user");
    const res = await request("POST", "/admin/academy/courses", participant.token, {
      name: "Academy 3", maxSeats: 4
    });
    expect(res.status).toBe(403);
  }, { timeout: 30_000 });

  it("public registration creates the account, the course registration and the contest pre-enrollment", async () => {
    const res = await register("new.student@example.com");
    expect(res.status).toBe(200);
    expect(res.json).toEqual({ registered: true });

    const db = getTestDb();
    const [account] = await db.select().from(usersTable).where(eq(usersTable.email, "new.student@example.com"));
    expect(account.role).toBe("user");
    expect(account.passwordHash).not.toBe("");

    const courseRows = await db.select().from(courseRegistrationsTable).where(eq(courseRegistrationsTable.courseId, courseId as any));
    expect(courseRows).toHaveLength(1);
    expect(courseRows[0]).toMatchObject({ userId: account.id, phone: "+39 333 1234567" });

    const [participant] = await db.select().from(academyParticipantsTable).where(eq(academyParticipantsTable.userId, account.id));
    expect(participant).toMatchObject({ eventId, courseId });

    const [enrollment] = await db.select().from(registrationsTable).where(eq(registrationsTable.userId, account.id));
    expect(enrollment).toMatchObject({ eventId, modelId: null, categoryId: null });
  }, { timeout: 30_000 });

  it("an existing account is linked, not duplicated", async () => {
    const existing = await createUser("user");
    const res = await register(existing.email);
    expect(res.status).toBe(200);
    const accounts = await getTestDb().select().from(usersTable).where(eq(usersTable.email, existing.email));
    expect(accounts).toHaveLength(1);
    const links = await getTestDb().select().from(courseRegistrationsTable).where(eq(courseRegistrationsTable.userId, existing.id));
    expect(links).toHaveLength(1);
  }, { timeout: 30_000 });

  it("the seats limit is enforced with 409", async () => {
    expect((await register("one@example.com")).status).toBe(200);
    expect((await register("two@example.com")).status).toBe(200);
    const full = await register("three@example.com");
    expect(full.status).toBe(409);
    expect(full.json.code).toBe("COURSE_FULL");
    const list = await request("GET", "/academy/courses");
    expect(list.json[0].seatsLeft).toBe(0);
  }, { timeout: 30_000 });

  it("the same email cannot register twice to the same course", async () => {
    expect((await register("twice@example.com")).status).toBe(200);
    const again = await register("twice@example.com");
    expect(again.status).toBe(409);
    expect(again.json.code).toBe("ALREADY_REGISTERED");
  }, { timeout: 30_000 });

  it("requires the privacy notice and a valid email", async () => {
    expect((await register("privacy@example.com", { privacyAccepted: false })).status).toBe(400);
    expect((await register("not-an-email")).status).toBe(400);
    expect((await request("POST", `/academy/courses/${crypto.randomUUID()}/register`, undefined, {
      firstName: "A", lastName: "B", email: "x@example.com", phone: "1", privacyAccepted: true, privacyVersion: "v"
    })).status).toBe(404);
  }, { timeout: 30_000 });

  it("academy participant: base fee waived, team member prices still charged", async () => {
    const painter = await createMemberRole("Pittore", 1500);
    const participant = await createUser("user");
    expect((await register(participant.email)).status).toBe(200);
    const model = await request("POST", "/models", participant.token, {
      name: "Team academy", categoryId, levelId, isTeam: true, teamMembers: [member(painter)]
    });
    expect(model.status).toBe(200);

    const pricing = await request("GET", `/admin/pricing?userId=${participant.id}`, manager.token);
    expect(pricing.json.totalCents).toBe(1500);
    expect(pricing.json.entries[0]).toMatchObject({ baseFeeCents: 0, academy: true, coauthorsTotalCents: 1500 });
  }, { timeout: 30_000 });

  it("a non academy participant still pays the base fee", async () => {
    const plain = await createUser("user");
    await request("POST", "/models", plain.token, { name: "Solo", categoryId, levelId });
    const pricing = await request("GET", `/admin/pricing?userId=${plain.id}`, manager.token);
    expect(pricing.json.totalCents).toBe(2500);
    expect(pricing.json.entries[0]).toMatchObject({ baseFeeCents: 2500, academy: false });
  }, { timeout: 30_000 });

  it("manager updates and deletes a course; seats below registrations are refused", async () => {
    await register("a@example.com");
    await register("b@example.com");
    const below = await request("PUT", `/admin/academy/courses/${courseId}`, manager.token, { maxSeats: 1 });
    expect(below.status).toBe(409);
    const updated = await request("PUT", `/admin/academy/courses/${courseId}`, manager.token, { maxSeats: 5, active: false });
    expect(updated.json).toEqual({ updated: true });
    const hidden = await request("GET", "/academy/courses");
    expect(hidden.json).toEqual([]);
    const regs = await request("GET", `/admin/academy/courses/${courseId}/registrations`, manager.token);
    expect(regs.json).toHaveLength(2);
    expect(regs.json[0]).toMatchObject({ email: expect.any(String), phone: "+39 333 1234567" });
    const deleted = await request("DELETE", `/admin/academy/courses/${courseId}`, manager.token);
    expect(deleted.json).toEqual({ deleted: true });
    expect(await getTestDb().select().from(courseRegistrationsTable)).toEqual([]);
  }, { timeout: 30_000 });
});
