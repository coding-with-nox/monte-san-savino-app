import { Elysia, t } from "elysia";
import { and, eq, sql } from "drizzle-orm";
import { applyPage, withPagination } from "../../../shared/infra/http/pagination";
import { requireRole } from "../../../identity/infra/http/role.middleware";
import { tenantMiddleware } from "../../../tenancy/infra/http/tenant.middleware";
import { categoriesTable } from "../persistence/schema";
import { closeCategory, reopenCategory } from "../persistence/categoryClosure";
import { domainErrorHandler } from "../../../shared/infra/http/domainErrorHandler";
import { requireVisibleSection } from "../../../identity/infra/http/section.middleware";
import { roleAtLeast, type Role } from "../../../identity/domain/Role";

export const categoryRoutes = new Elysia({ prefix: "/categories" })
  .use(tenantMiddleware)
  .use(requireRole("manager"))
  .use(domainErrorHandler)
  .get("/", async ({ tenantDb, query, set }) => {
    const eventId = query?.eventId ? String(query.eventId) : null;
    const where = eventId ? eq(categoriesTable.eventId, eventId as any) : undefined;
    return await withPagination(
      { query: query as any, set: set as any },
      async () => Number((await tenantDb.select({ n: sql<number>`count(*)::int` }).from(categoriesTable).where(where))[0]?.n ?? 0),
      (page) => applyPage(tenantDb.select().from(categoriesTable).where(where).$dynamic(), categoriesTable.id, page)
    );
  }, {
    detail: {
      summary: "Lista categorie",
      tags: ["Categories"],
      security: [{ bearerAuth: [] }]
    }
  })
  .post("/", async ({ tenantDb, body, set }) => {
    const existing = await tenantDb.select().from(categoriesTable)
      .where(and(eq(categoriesTable.eventId, body.eventId as any), eq(categoriesTable.name, body.name as any)));
    if (existing.length > 0) {
      set.status = 409;
      return { error: "A category with this name already exists for this event" };
    }
    const id = crypto.randomUUID();
    await tenantDb.insert(categoriesTable).values({ id, eventId: body.eventId, name: body.name, status: "open", freeToEnter: body.freeToEnter ?? false });
    return { id };
  }, {
    body: t.Object({ eventId: t.String(), name: t.String(), freeToEnter: t.Optional(t.Boolean()) }),
    detail: {
      summary: "Crea categoria",
      tags: ["Categories"],
      security: [{ bearerAuth: [] }]
    }
  })
  .put("/:categoryId", async ({ tenantDb, params, body }) => {
    await tenantDb.update(categoriesTable).set(body).where(eq(categoriesTable.id, params.categoryId as any));
    return { updated: true };
  }, {
    params: t.Object({ categoryId: t.String() }),
    body: t.Object({ name: t.Optional(t.String()), freeToEnter: t.Optional(t.Boolean()) }),
    detail: {
      summary: "Aggiorna categoria",
      tags: ["Categories"],
      security: [{ bearerAuth: [] }]
    }
  })
  .delete("/:categoryId", async ({ tenantDb, params }) => {
    await tenantDb.delete(categoriesTable).where(eq(categoriesTable.id, params.categoryId as any));
    return { deleted: true };
  }, {
    params: t.Object({ categoryId: t.String() }),
    detail: {
      summary: "Elimina categoria",
      tags: ["Categories"],
      security: [{ bearerAuth: [] }]
    }
  });

/**
 * Open/close of a category. The jury president may only reopen (so judges can revise votes): closing
 * computes the awards and stays manager-only. Kept apart from categoryRoutes, whose guard is manager.
 */
export const categoryStatusRoutes = new Elysia({ prefix: "/categories" })
  .use(tenantMiddleware)
  .use(requireRole("jury_president"))
  .use(domainErrorHandler)
  .patch("/:categoryId/status", async ({ tenantDb, params, body, set, user }) => {
    if (body.status === "closed") {
      if (!roleAtLeast(user!.role as Role, "manager")) {
        set.status = 403;
        return { error: "Forbidden" };
      }
      // Same function as the judge completion path: validates, computes awards and closes atomically.
      await closeCategory(tenantDb as any, params.categoryId);
    } else {
      // Reopening invalidates awards and judge completions of the category.
      await reopenCategory(tenantDb as any, params.categoryId);
    }
    return { updated: true, status: body.status };
  }, {
    params: t.Object({ categoryId: t.String({ format: "uuid" }) }),
    body: t.Object({ status: t.Union([t.Literal("open"), t.Literal("closed")]) }),
    beforeHandle: requireVisibleSection("jury"),
    detail: {
      summary: "Apri/chiudi categoria (riapertura anche per il presidente di giuria)",
      description: "Chiusura: richiede almeno un giudice assegnato (409 NO_JUDGES); punteggio = media dei voti × voti per esposizione, modelli non votati = Nothing, voti mancanti o discordanti segnalati in `issues`; premi calcolati nella stessa transazione. Riapertura: elimina premi e completamenti della categoria. Chiusura: solo manager (403 per il presidente di giuria).",
      tags: ["Categories"],
      security: [{ bearerAuth: [] }]
    }
  });
