import { describe, it, expect, beforeEach, afterAll } from "bun:test";
import { createCategory, createEvent, createLevel, createMemberRole, createUser, member, request, resetDb } from "./fixtures";
import { getTestDb } from "./testDb";
import { modelsTable, registrationsTable } from "../contest/infra/persistence/schema";
import { eq } from "drizzle-orm";

describe("integration enrollment pricing", () => {
  let user: Awaited<ReturnType<typeof createUser>>;
  let manager: Awaited<ReturnType<typeof createUser>>;
  let eventId: string;
  let categoryId: string;
  let paidLevel: string;
  let freeCategory: string;

  const createModel = (extra: Record<string, unknown> = {}) =>
    request("POST", "/models", user.token, { name: "Modello", categoryId, levelId: paidLevel, ...extra });

  // Fees are operator-only: /pricing/me answers participants with 403, so the breakdown of a participant is read
  // by a manager through the admin endpoint (same entries, same amounts).
  const pricingOf = async (filterEventId?: string) => {
    const res = await request("GET", `/admin/pricing?userId=${user.id}${filterEventId ? `&eventId=${filterEventId}` : ""}`, manager.token);
    const events = res.json.entries.map(({ userId: _u, participantNumber: _p, name: _n, email: _e, ...event }: any) => event);
    return { status: res.status, json: { currency: "EUR", totalCents: res.json.totalCents, events } };
  };

  beforeEach(async () => {
    await resetDb();
    user = await createUser();
    manager = await createUser("manager");
    eventId = await createEvent("Evento prezzi");
    categoryId = await createCategory(eventId);
    paidLevel = await createLevel("Master");
    freeCategory = await createCategory(eventId, "Juniors", "open", true);
  });
  afterAll(resetDb);

  it("no models: zero total and no events", async () => {
    const res = await pricingOf();
    expect(res.json).toEqual({ currency: "EUR", totalCents: 0, events: [] });
  });

  it("charges a single 25 EUR base fee however many models", async () => {
    await createModel();
    await createModel();
    await createModel();
    const res = await pricingOf(eventId);
    expect(res.json.totalCents).toBe(2500);
    expect(res.json.events[0]).toMatchObject({ eventId, baseFeeCents: 2500, modelCount: 3, paidModelCount: 3 });
  });

  it("adds each coauthor at the price of the role", async () => {
    const painter = await createMemberRole("Pittore", 1500);
    const director = await createMemberRole("Art Director", 2000);
    await createModel({ isTeam: true, teamMembers: [member(painter), member(director, "Luca", "Bianchi")] });
    const res = await pricingOf();
    const event = res.json.events[0];
    expect(event.coauthorsTotalCents).toBe(3500);
    expect(event.totalCents).toBe(6000);
    expect(event.coauthorLines.map((l: any) => l.priceCents).sort()).toEqual([1500, 2000]);
  });

  it("free category: only free models cost nothing, coauthors included", async () => {
    const painter = await createMemberRole();
    await createModel({ categoryId: freeCategory, isTeam: true, teamMembers: [member(painter)] });
    const res = await pricingOf();
    expect(res.json.totalCents).toBe(0);
    expect(res.json.events[0]).toMatchObject({ baseFeeCents: 0, modelCount: 1, paidModelCount: 0, coauthorLines: [] });
    expect(res.json.events[0].freeModels).toHaveLength(1);
  });

  it("the category decides: a free-entry level in a paid category still pays", async () => {
    await createModel({ levelId: await createLevel("Juniors", true) });
    const res = await pricingOf();
    expect(res.json.totalCents).toBe(2500);
    expect(res.json.events[0]).toMatchObject({ paidModelCount: 1 });
  });

  it("free and paid models together: base fee once", async () => {
    await createModel({ categoryId: freeCategory });
    await createModel();
    const res = await pricingOf();
    expect(res.json.totalCents).toBe(2500);
    expect(res.json.events[0]).toMatchObject({ modelCount: 2, paidModelCount: 1 });
  });

  it("keeps events separate and sums the grand total", async () => {
    await createModel();
    const secondEvent = await createEvent("Secondo");
    await createModel({ categoryId: await createCategory(secondEvent) });
    const all = await pricingOf();
    expect(all.json.events).toHaveLength(2);
    expect(all.json.totalCents).toBe(5000);
    const one = await pricingOf(eventId);
    expect(one.json.totalCents).toBe(2500);
  });

  it("uses the baseFeeCents setting changed by an admin", async () => {
    const admin = await createUser("admin");
    expect((await request("PUT", "/admin/settings", admin.token, { baseFeeCents: "3000" })).status).toBe(200);
    expect((await request("PUT", "/admin/settings", admin.token, { baseFeeCents: "-1" })).status).toBe(422);
    await createModel();
    const res = await pricingOf();
    expect(res.json.totalCents).toBe(3000);
  });

  it("GET /admin/pricing lists participants for managers only", async () => {
    const painter = await createMemberRole();
    await createModel({ isTeam: true, teamMembers: [member(painter)] });

    const res = await request("GET", `/admin/pricing?eventId=${eventId}`, manager.token);
    expect(res.status).toBe(200);
    expect(res.json.totalCents).toBe(4000);
    expect(res.json.entries).toHaveLength(1);
    expect(res.json.entries[0]).toMatchObject({
      userId: user.id, participantNumber: user.seqId, email: user.email, totalCents: 4000
    });

    const filtered = await request("GET", `/admin/pricing?userId=${manager.id}`, manager.token);
    expect(filtered.json.entries).toEqual([]);
    expect((await request("GET", "/admin/pricing", user.token)).status).toBe(403);
    expect((await request("GET", "/admin/pricing")).status).toBe(401);
  });

  it("allows 50 models per event and rejects the 51st", async () => {
    // 49 rows inserted directly, the 50th and 51st go through the API.
    await getTestDb().insert(modelsTable).values(
      Array.from({ length: 49 }, (_, i) => ({
        id: crypto.randomUUID(), userId: user.id, categoryId, levelId: paidLevel,
        name: `M${i}`, code: i + 1, displayNumber: 1
      }))
    );
    expect((await createModel()).status).toBe(200);

    const over = await createModel();
    expect(over.status).toBe(409);
    expect(over.json).toMatchObject({ code: "MODEL_LIMIT", limit: 50 });

    // The limit is per event.
    const otherCategory = await createCategory(await createEvent("Altro"));
    expect((await createModel({ categoryId: otherCategory })).status).toBe(200);

    const pricing = await pricingOf(eventId);
    expect(pricing.json.events[0]).toMatchObject({ modelCount: 50, totalCents: 2500 });
  });

  it("participants get 403 on /pricing/me; operators get their own breakdown", async () => {
    expect((await request("GET", `/pricing/me?eventId=${eventId}`, user.token)).status).toBe(403);
    const staff = await createUser("staff");
    expect((await request("POST", "/models", staff.token, { name: "Staff", categoryId, levelId: paidLevel })).status).toBe(200);
    const own = await request("GET", `/pricing/me?eventId=${eventId}`, staff.token);
    expect(own.status).toBe(200);
    expect(own.json.events[0]).toMatchObject({ baseFeeCents: 2500, totalCents: 2500 });
  });

  it("the base fee is in GET /settings for operators only", async () => {
    const staff = await createUser("staff");
    expect((await request("GET", "/settings", user.token)).json).not.toHaveProperty("baseFeeCents");
    expect((await request("GET", "/settings", staff.token)).json.baseFeeCents).toBe("2500");
  });

  it("coauthor role prices are listed for operators only", async () => {
    await createMemberRole("Pittore", 1500);
    const staff = await createUser("staff");
    const asUser = await request("GET", "/public/member-roles", user.token);
    expect(asUser.json.find((r: any) => r.name === "Pittore")).toEqual({ id: expect.any(String), name: "Pittore" });
    const asStaff = await request("GET", "/public/member-roles", staff.token);
    expect(asStaff.json.find((r: any) => r.name === "Pittore")).toMatchObject({ name: "Pittore", price: 1500 });
  });

  it("the participant model card has no fees; the desk list prints the fee", async () => {
    const painter = await createMemberRole();
    await createModel({ name: "Drago", isTeam: true, teamMembers: [member(painter)] });

    const copy = await request("GET", `/exports/model-card/pdf?eventId=${eventId}`, user.token);
    expect(copy.status).toBe(200);
    expect(copy.text).toContain("Drago");
    expect(copy.text).not.toContain("Quota di iscrizione");
    expect(copy.text).not.toContain('class="amount"');

    const desk = await request("GET", `/exports/events/${eventId}/desk/lists`, manager.token);
    expect(desk.status).toBe(200);
    expect(desk.text).toContain("Quota di iscrizione");
    expect(desk.text).toMatch(/<th>Totale<\/th><th class="amount">€ 40,00<\/th>/);
    const en = await request("GET", `/exports/events/${eventId}/desk/lists?lang=en`, manager.token);
    expect(en.text).toContain("Registration fee");
    expect(en.text).toMatch(/<th>Total<\/th><th class="amount">€40\.00<\/th>/);
  });

  it("the check-in badge prints the fee for operators only", async () => {
    const painter = await createMemberRole();
    const created = await createModel({ isTeam: true, teamMembers: [member(painter)] });
    // Creating the model enrolls it: its registration is the one printed at check-in.
    const [registration] = await getTestDb().select().from(registrationsTable).where(eq(registrationsTable.modelId, created.json.id));
    const staff = await createUser("staff");
    const badge = await request("GET", `/staff/print/${registration.id}`, staff.token);
    expect(badge.status).toBe(200);
    expect(badge.text).toContain("Quota: € 40,00");
    expect((await request("GET", `/staff/print/${registration.id}`, user.token)).status).toBe(403);
  });
});
