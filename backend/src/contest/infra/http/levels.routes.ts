import { Elysia, t } from "elysia";
import { eq, sql } from "drizzle-orm";
import { requireRole } from "../../../identity/infra/http/role.middleware";
import { tenantMiddleware } from "../../../tenancy/infra/http/tenant.middleware";
import { categoriesTable, levelsTable, modelsTable } from "../persistence/schema";
import { nameSchema, nameTakenError, inUseError } from "./catalogValidation";

/** Level names are unique case/space-insensitively: imports and level-up match levels by name. */
async function levelNameTaken(db: any, name: string, exceptId?: string): Promise<boolean> {
  const key = name.trim().toLowerCase();
  const rows: { id: string; name: string }[] = await db.select({ id: levelsTable.id, name: levelsTable.name }).from(levelsTable);
  return rows.some((r) => r.id !== exceptId && r.name.trim().toLowerCase() === key);
}

/** Models and classes that point at the level (no FK in the tenant schema). */
async function levelUsage(db: any, id: string): Promise<number> {
  const [m] = await db.select({ n: sql<number>`count(*)::int` }).from(modelsTable).where(eq(modelsTable.levelId, id as any));
  const [c] = await db.select({ n: sql<number>`count(*)::int` }).from(categoriesTable).where(eq(categoriesTable.levelId, id as any));
  return Number(m?.n ?? 0) + Number(c?.n ?? 0);
}

const levelParams = () => t.Object({ id: t.String({ format: "uuid" }) });
const sortOrderSchema = () => t.Integer({ minimum: -1_000_000, maximum: 1_000_000 });

export const adminLevelsRoutes = new Elysia({ prefix: "/admin/levels" })
  .use(tenantMiddleware)
  .use(requireRole("manager"))
  .get("/", async ({ tenantDb }) => {
    return tenantDb
      .select()
      .from(levelsTable)
      .orderBy(levelsTable.sortOrder, levelsTable.name);
  }, {
    detail: { summary: "Lista livelli", tags: ["Admin"], security: [{ bearerAuth: [] }] }
  })
  .post("/", async ({ tenantDb, body, set }) => {
    const name = body.name.trim();
    if (!name) { set.status = 422; return { error: "Name is required", code: "NAME_REQUIRED" }; }
    if (await levelNameTaken(tenantDb, name)) { set.status = 409; return nameTakenError; }
    const id = crypto.randomUUID();
    await tenantDb.insert(levelsTable).values({ id, name, sortOrder: body.sortOrder ?? null, freeToEnter: body.freeToEnter ?? false });
    return { id };
  }, {
    body: t.Object({ name: nameSchema(), sortOrder: t.Optional(sortOrderSchema()), freeToEnter: t.Optional(t.Boolean()) }),
    detail: { summary: "Crea livello", tags: ["Admin"], security: [{ bearerAuth: [] }] }
  })
  .put("/:id", async ({ tenantDb, params, body, set }) => {
    const rows = await tenantDb.select().from(levelsTable).where(eq(levelsTable.id, params.id as any));
    if (!rows.length) { set.status = 404; return { error: "Not found" }; }
    const update: Record<string, unknown> = { ...body };
    if (body.name !== undefined) {
      const name = body.name.trim();
      if (!name) { set.status = 422; return { error: "Name is required", code: "NAME_REQUIRED" }; }
      if (await levelNameTaken(tenantDb, name, params.id)) { set.status = 409; return nameTakenError; }
      update.name = name;
    }
    await tenantDb.update(levelsTable).set(update).where(eq(levelsTable.id, params.id as any));
    return { updated: true };
  }, {
    params: levelParams(),
    body: t.Object({ name: t.Optional(nameSchema()), sortOrder: t.Optional(sortOrderSchema()), freeToEnter: t.Optional(t.Boolean()) }),
    detail: { summary: "Aggiorna livello", tags: ["Admin"], security: [{ bearerAuth: [] }] }
  })
  .delete("/:id", async ({ tenantDb, params, set }) => {
    const rows = await tenantDb.select().from(levelsTable).where(eq(levelsTable.id, params.id as any));
    if (!rows.length) { set.status = 404; return { error: "Not found" }; }
    // A deleted level would leave models and classes orphaned (level-up report, level lock).
    const usage = await levelUsage(tenantDb, params.id);
    if (usage > 0) { set.status = 409; return inUseError(usage); }
    await tenantDb.delete(levelsTable).where(eq(levelsTable.id, params.id as any));
    return { deleted: true };
  }, {
    params: levelParams(),
    detail: { summary: "Elimina livello", tags: ["Admin"], security: [{ bearerAuth: [] }] }
  });

export const publicLevelsRoutes = new Elysia({ prefix: "/public/levels" })
  .use(tenantMiddleware)
  .use(requireRole("user"))
  .get("/", async ({ tenantDb }) => {
    return tenantDb
      .select()
      .from(levelsTable)
      .orderBy(levelsTable.sortOrder, levelsTable.name);
  }, {
    detail: { summary: "Lista livelli (pubblico)", tags: ["Public"], security: [{ bearerAuth: [] }] }
  });
