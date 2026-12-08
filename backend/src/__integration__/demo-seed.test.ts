// fixtures must be imported first: it loads testApp, which sets the env (PG_DB=tenant_db_test, JWT_SECRET).
import { request, resetDb } from "./fixtures";
import { getTestDb } from "./testDb";
import { describe, it, expect, afterAll } from "bun:test";
import { eq } from "drizzle-orm";
import { JwtTokenService } from "../identity/infra/tokens/jwtTokenService";
import { usersTable } from "../identity/infra/persistence/schema";
import {
  academyParticipantsTable, awardBracketsTable, awardsTable, categoriesTable, courseRegistrationsTable, eventsTable, honorAssignmentsTable, honorsTable, modificationRequestsTable,
  paymentsTable, specialMentionsTable, sponsorsTable
} from "../contest/infra/persistence/schema";
import { seedDatabase } from "../bootstrap/seed";

/** Tables written by the demo scenario that resetDb does not wipe. */
const EXTRA_TABLES = [
  awardsTable, awardBracketsTable, honorAssignmentsTable, honorsTable, specialMentionsTable, sponsorsTable, paymentsTable,
  modificationRequestsTable
];
const wipe = async () => {
  for (const table of EXTRA_TABLES) await getTestDb().delete(table);
  await resetDb();
};

describe("integration demo seed (SEED_DEMO)", () => {
  afterAll(wipe);

  it("seeds every role, a judged event ready for the awards ceremony and an open event", async () => {
    await wipe();
    await seedDatabase();
    const db = getTestDb();

    const roles = new Set((await db.select({ role: usersTable.role }).from(usersTable)).map((u) => u.role));
    expect([...roles].sort()).toEqual(["admin", "judge", "jury_president", "manager", "staff", "user"]);

    const events = await db.select().from(eventsTable);
    expect(events).toHaveLength(2);
    const judged = events.find((e) => e.name.startsWith("Concorso Miniature"))!;

    const closed = await db.select().from(categoriesTable).where(eq(categoriesTable.status, "closed"));
    expect(closed).toHaveLength(9);
    const medals = new Set((await db.select({ m: awardsTable.medalLabel }).from(awardsTable)).map((a) => a.m));
    for (const m of ["Gold", "Silver", "Bronze", "Highly Commended"]) expect(medals.has(m)).toBe(true);
    // One closed class has discordant votes, for the award review.
    const issues = (await db.select({ i: awardsTable.issues }).from(awardsTable)).map((a) => a.i ?? "");
    expect(issues.some((i) => i.includes("DISCORDANT_VOTES"))).toBe(true);
    expect(await db.select().from(honorAssignmentsTable)).toHaveLength(6);
    // Academy: students of both courses, pre-enrolled in the open event.
    expect(await db.select().from(courseRegistrationsTable)).toHaveLength(8);
    expect(await db.select().from(academyParticipantsTable)).toHaveLength(8);

    const [admin] = await db.select().from(usersTable).where(eq(usersTable.email, "admin@contest.it"));
    const { token } = await new JwtTokenService().signAccess({ sub: admin.id, email: admin.email, role: "admin" });
    const ceremony = await request("GET", `/awards/events/${judged.id}/ceremony`, token);
    expect(ceremony.status).toBe(200);
    expect(ceremony.json.classes.length).toBe(9);
    // Two whole displays (same medal on every model of the display): Juniors Bronze and Historical Masters Gold.
    const wholeDisplays = ceremony.json.classes.flatMap((c: any) => c.prizes).filter((p: any) => p.wholeDisplay);
    expect(wholeDisplays.map((p: any) => p.medalLabel).sort()).toEqual(["Bronze", "Gold"]);
    expect(ceremony.json.honors.map((h: any) => h.code).sort()).toEqual(["bof", "boh", "bop", "bos", "boss", "bs"]);
  }, 60_000);
});
