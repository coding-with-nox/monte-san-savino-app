import { describe, it, expect, beforeAll, afterAll } from "bun:test";
import { createCategory, createEvent, createLevel, createUser, request, resetDb } from "./fixtures";
import { getTestDb } from "./testDb";
import { modelsTable } from "../contest/infra/persistence/schema";

describe("integration model card print", () => {
  let user: Awaited<ReturnType<typeof createUser>>;

  beforeAll(async () => {
    await resetDb();
    user = await createUser();
    const categoryId = await createCategory(await createEvent("Scheda"), "Città Classe");
    await getTestDb().insert(modelsTable).values({
      id: crypto.randomUUID(), userId: user.id, categoryId, levelId: await createLevel(),
      name: "Modello", code: 1, displayNumber: 1, notes: "Nota del modello"
    });
  });
  afterAll(resetDb);

  it("shows the model notes in a Note column, the category name in plain ASCII, and no city", async () => {
    const res = await request("GET", "/exports/model-card/pdf", user.token);
    expect(res.status).toBe(200);
    expect(res.text).toContain("<th>Note</th>");
    expect(res.text).toContain("<td>Nota del modello</td>");
    expect(res.text).toContain("<td>Citta Classe</td>");
    expect(res.text).not.toContain("Città");
    expect(res.text).not.toContain("Paese:");
  });
});
