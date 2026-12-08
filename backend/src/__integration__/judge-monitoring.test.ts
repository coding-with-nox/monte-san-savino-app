import { describe, it, expect, beforeEach, afterAll } from "bun:test";
import { eq } from "drizzle-orm";
import { createCategory, createEvent, createLevel, createUser, request, resetDb } from "./fixtures";
import { getTestDb } from "./testDb";
import { categoriesTable, judgeCompletionsTable, modelsTable } from "../contest/infra/persistence/schema";
import { userProfilesTable } from "../identity/infra/persistence/schema";

describe("integration judge monitoring: which judges have voted", () => {
  let manager: Awaited<ReturnType<typeof createUser>>;
  let president: Awaited<ReturnType<typeof createUser>>;
  let owner: Awaited<ReturnType<typeof createUser>>;
  let j1: Awaited<ReturnType<typeof createUser>>;
  let j2: Awaited<ReturnType<typeof createUser>>;
  let j3: Awaited<ReturnType<typeof createUser>>;
  let eventId: string;
  let categoryId: string;
  let levelId: string;
  let m1: string;
  let m2: string;
  let code: number;

  beforeEach(async () => {
    await resetDb();
    const db = getTestDb();
    manager = await createUser("manager");
    president = await createUser("jury_president");
    owner = await createUser();
    eventId = await createEvent("Monitoraggio giuria");
    categoryId = await createCategory(eventId, "Ritratto");
    levelId = await createLevel("Master");
    await db.update(categoriesTable).set({ levelId }).where(eq(categoriesTable.id, categoryId));
    j1 = await createUser("judge");
    j2 = await createUser("judge");
    j3 = await createUser("judge");
    await db.insert(userProfilesTable).values({ userId: j1.id, firstName: "Anna", lastName: "Bianchi" });
    for (const j of [j1, j2, j3]) {
      expect((await request("POST", "/admin/judges/assignments", manager.token, { eventId, judgeId: j.id, categoryId })).status).toBe(200);
    }
    code = 0;
    m1 = await model(owner.id, 1);
    m2 = await model(owner.id, 2);
  });
  afterAll(resetDb);

  async function model(ownerId: string, displayNumber: number) {
    const id = crypto.randomUUID();
    code += 1;
    await getTestDb().insert(modelsTable).values({ id, userId: ownerId, categoryId, levelId, name: `Modello ${code}`, code, displayNumber });
    return id;
  }

  const vote = (judge: { token: string }, modelId: string) => request("POST", "/judge/vote", judge.token, { modelId, rank: 3 });
  const monitoring = () => request("GET", `/awards/monitoring/${eventId}`, president.token);
  const rowOf = (json: any[]) => json.find((r) => r.categoryId === categoryId);
  const judgeOf = (row: any, judgeId: string) => row.judges.find((j: any) => j.judgeId === judgeId);

  it("the jury president sees which judges are still missing votes, without emails", async () => {
    expect((await vote(j1, m1)).status).toBe(200);
    expect((await vote(j1, m2)).status).toBe(200);
    expect((await vote(j2, m1)).status).toBe(200);

    const res = await monitoring();
    expect(res.status).toBe(200);
    const row = rowOf(res.json);
    expect(row).toMatchObject({ categoryName: "Ritratto", levelName: "Master", status: "open", totalJudges: 3, completedJudges: 1 });
    expect(judgeOf(row, j1.id)).toEqual({ judgeId: j1.id, name: "Anna Bianchi", votedModels: 2, totalModels: 2, completed: true });
    expect(judgeOf(row, j2.id)).toEqual({ judgeId: j2.id, name: `Giudice ${j2.seqId}`, votedModels: 1, totalModels: 2, completed: false });
    expect(judgeOf(row, j3.id)).toEqual({ judgeId: j3.id, name: `Giudice ${j3.seqId}`, votedModels: 0, totalModels: 2, completed: false });

    const text = JSON.stringify(res.json);
    expect(text).not.toContain(j1.email);
    expect(text).not.toContain(j2.email);
    expect(text).not.toContain(j3.email);
    expect(text).not.toContain(owner.email);
    expect(text).not.toContain("@");
  });

  it("a judge who voted every model counts as done without an explicit completion, also in a closed class", async () => {
    for (const judge of [j1, j2, j3]) {
      expect((await vote(judge, m1)).status).toBe(200);
      expect((await vote(judge, m2)).status).toBe(200);
    }
    const closed = await request("PATCH", `/categories/${categoryId}/status`, manager.token, { status: "closed" });
    expect(closed.status).toBe(200);
    expect(await getTestDb().select().from(judgeCompletionsTable)).toHaveLength(0);

    const row = rowOf((await monitoring()).json);
    expect(row).toMatchObject({ status: "closed", totalJudges: 3, completedJudges: 3 });
    for (const judge of [j1, j2, j3]) {
      expect(judgeOf(row, judge.id)).toMatchObject({ votedModels: 2, totalModels: 2, completed: true });
    }
  });
});
