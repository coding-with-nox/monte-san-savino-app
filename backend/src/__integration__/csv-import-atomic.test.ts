// fixtures must be imported first: it loads testApp, which sets the env (PG_DB=tenant_db_test, JWT_SECRET).
import { createEvent, createLevel, createUser, resetDb } from "./fixtures";
import { buildTestApp } from "./testApp";
import { getTestDb } from "./testDb";
import { describe, it, expect, beforeEach } from "bun:test";
import { eq, sql } from "drizzle-orm";
import { categoriesTable, judgeAssignmentsTable, levelsTable, modelsTable, votesTable } from "../contest/infra/persistence/schema";

type TestUser = Awaited<ReturnType<typeof createUser>>;

const app = buildTestApp();
const LONG = 20_000;

async function importCsv(path: string, csv: string, token: string, eventId?: string) {
  const res = await app.handle(new Request(`http://localhost${path}${eventId ? `?eventId=${eventId}` : ""}`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "text/csv" },
    body: csv
  }));
  return { status: res.status, json: (await res.json()) as any };
}

const levelNames = async () => (await getTestDb().select({ name: levelsTable.name }).from(levelsTable)).map((l) => l.name).sort();
const classNames = async (eventId: string) =>
  (await getTestDb().select({ name: categoriesTable.name }).from(categoriesTable).where(eq(categoriesTable.eventId, eventId))).map((c) => c.name).sort();

// NEW-09 / NEW-10 (security review part 2).
describe("integration CSV imports are atomic", () => {
  let manager: TestUser;
  let judge: TestUser;
  let owner: TestUser;

  let setup: Promise<void> | undefined;
  beforeEach(() => (setup ??= (async () => {
    await resetDb();
    manager = await createUser("manager");
    judge = await createUser("judge");
    owner = await createUser("user");
  })()));

  it("levels: one invalid row refuses the whole file (422, nothing written); a valid file is idempotent", async () => {
    const before = await levelNames();
    const bad = await importCsv("/admin/import/levels", "Level Name,Free To Enter(1/0)\nAlpha,0\nBeta,maybe\n", manager.token);
    expect(bad.status).toBe(422);
    expect(bad.json.created).toBe(0);
    expect(bad.json.errors.map((e: any) => e.line)).toEqual([3]);
    expect(await levelNames()).toEqual(before);

    const ok = await importCsv("/admin/import/levels", "Level Name,Free To Enter(1/0)\nAlpha,0\nBeta,1\n", manager.token);
    expect(ok).toMatchObject({ status: 200, json: { created: 2, errors: [] } });
    const again = await importCsv("/admin/import/levels", "Level Name,Free To Enter(1/0)\nalpha,0\nGamma,0\n", manager.token);
    expect(again).toMatchObject({ status: 200, json: { created: 1, errors: [] } });
    expect(await levelNames()).toEqual([...before, "Alpha", "Beta", "Gamma"].sort());
  }, LONG);

  it("classes: an unknown level refuses the whole file (422, no class created)", async () => {
    await createLevel("Standard");
    const eventId = await createEvent("Atomic classes");
    const header = "Class Number,Level Name,Class Name,Category,Presentation Order Number,Out Of Competition(1/0)\n";
    const bad = await importCsv("/admin/import/classes", `${header}1,Standard,Ok class,,1,0\n2,Nope,Bad class,,2,0\n`, manager.token, eventId);
    expect(bad.status).toBe(422);
    expect(bad.json).toEqual({ created: 0, errors: [{ line: 3, message: 'Unknown level "Nope"' }] });
    expect(await classNames(eventId)).toEqual([]);

    const ok = await importCsv("/admin/import/classes", `${header}1,Standard,Ok class,,1,0\n`, manager.token, eventId);
    expect(ok).toMatchObject({ status: 200, json: { created: 1, errors: [] } });
    expect(await classNames(eventId)).toEqual(["Ok class"]);
  }, LONG);

  it("jury: a vote in flight during the import is seen, so a judge who voted keeps the assignment", async () => {
    const eventId = await createEvent("Race");
    const categoryId = crypto.randomUUID();
    await getTestDb().insert(categoriesTable).values({ id: categoryId, eventId, name: "Race class", status: "open", classNumber: "1" });
    const levelId = await createLevel("Race level");
    const modelId = crypto.randomUUID();
    await getTestDb().insert(modelsTable).values({ id: modelId, userId: owner.id, categoryId, levelId, name: "Raced", code: 9001, displayNumber: 1 });
    await getTestDb().insert(judgeAssignmentsTable).values({ id: crypto.randomUUID(), eventId, judgeId: judge.id, categoryId, standingIn: false });

    let pending: Promise<{ status: number; json: any }> | undefined;
    // The vote transaction share-locks the category (as VoteModel does), the import starts meanwhile and drops the judge.
    await getTestDb().transaction(async (tx: any) => {
      await tx.execute(sql`SELECT id FROM categories WHERE id = ${categoryId} FOR SHARE`);
      // The file keeps only the manager (who may judge): without the lock the judge's assignment would be dropped.
      pending = importCsv("/admin/import/jury", `Judge Email,Class Number,Stand-in\n${manager.email},1,0\n`, manager.token, eventId);
      await new Promise((r) => setTimeout(r, 300));
      await tx.insert(votesTable).values({ id: crypto.randomUUID(), judgeId: judge.id, modelId, rank: 2 });
    });
    const res = await pending!;
    expect(res.status).toBe(422);
    expect(res.json.errors[0].message).toContain("has already voted");
    const rows = await getTestDb().select().from(judgeAssignmentsTable).where(eq(judgeAssignmentsTable.eventId, eventId));
    expect(rows.map((r) => r.judgeId)).toEqual([judge.id]);
  }, LONG);
});
