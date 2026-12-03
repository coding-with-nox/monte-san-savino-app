import { Elysia, t } from "elysia";
import { and, eq, sql } from "drizzle-orm";
import { applyPage, withPagination } from "../../../shared/infra/http/pagination";
import { requireAnyRole, requireRole } from "../../../identity/infra/http/role.middleware";
import { DESK_ROLES } from "../../../identity/domain/Role";
import { tenantMiddleware } from "../../../tenancy/infra/http/tenant.middleware";
import { requireVisibleSection } from "../../../identity/infra/http/section.middleware";
import { registrationsTable } from "../persistence/schema";
import { usersTable, userProfilesTable } from "../../../identity/infra/persistence/schema";
import QRCode from "qrcode";
import { escapeHtml } from "../../../shared/domain/escapeHtml";
import { isUuid } from "../../../shared/domain/imageUpload";
import { loadPricingEntries } from "../persistence/pricingRepository";
import { formatEuro } from "../../domain/pricing";

export const BADGE_HEADERS = {
  "content-type": "text/html; charset=utf-8",
  "content-security-policy": "default-src 'none'; style-src 'unsafe-inline'; img-src data:",
  "x-content-type-options": "nosniff"
} as const;

export function renderBadgeHtml(input: { name: string; city?: string | null; enrollmentId: string; qrDataUrl: string; feeCents?: number }): string {
  return `<!DOCTYPE html>
<html><head><meta charset="utf-8"><title>Badge</title>
<style>
  @page { size: 86mm 54mm; margin: 0; }
  body { margin: 0; font-family: Arial, sans-serif; }
  .badge { width: 86mm; height: 54mm; padding: 4mm; box-sizing: border-box;
    display: flex; flex-direction: column; align-items: center; justify-content: center;
    border: 1px solid #ccc; }
  .badge h1 { font-size: 14pt; margin: 0 0 2mm; text-align: center; }
  .badge p { font-size: 9pt; margin: 0 0 1mm; color: #555; }
  .badge img { margin-top: 2mm; }
</style></head><body>
<div class="badge">
  <h1>${escapeHtml(input.name)}</h1>
  <p>${escapeHtml(input.city ?? "")}</p>
  <p>ID: ${escapeHtml(input.enrollmentId.slice(0, 8))}</p>
  ${input.feeCents === undefined ? "" : `<p>Quota: ${escapeHtml(formatEuro(input.feeCents))}</p>`}
  <img src="${escapeHtml(input.qrDataUrl)}" width="100" height="100" />
</div>
</body></html>`;
}

export const userEnrollmentRoutes = new Elysia({ prefix: "/enrollments" })
  .use(tenantMiddleware)
  .use(requireRole("user"))
  .get("/", async ({ tenantDb, user }) => {
    return await tenantDb.select().from(registrationsTable).where(eq(registrationsTable.userId, user!.id as any));
  }, {
    detail: {
      summary: "Lista iscrizioni utente",
      tags: ["Enrollments"],
      security: [{ bearerAuth: [] }]
    }
  })
  .get("/:enrollmentId", async ({ tenantDb, user, params, set }) => {
    const rows = await tenantDb
      .select()
      .from(registrationsTable)
      .where(and(eq(registrationsTable.id, params.enrollmentId as any), eq(registrationsTable.userId, user!.id as any)));
    if (!rows.length) {
      set.status = 404;
      return { error: "Not found" };
    }
    return rows[0];
  }, {
    params: t.Object({ enrollmentId: t.String() }),
    detail: {
      summary: "Dettaglio iscrizione",
      tags: ["Enrollments"],
      security: [{ bearerAuth: [] }]
    }
  });

const adminEnrollmentListRoutes = new Elysia({ prefix: "/admin/enrollments" })
  .use(tenantMiddleware)
  .use(requireRole("jury_president"))
  .get("/", async ({ tenantDb, query, set }) => {
    const eventId = query?.eventId ? String(query.eventId) : null;
    const where = eventId ? eq(registrationsTable.eventId, eventId as any) : undefined;
    return await withPagination(
      { query: query as any, set: set as any },
      async () => Number((await tenantDb.select({ n: sql<number>`count(*)::int` }).from(registrationsTable).where(where))[0]?.n ?? 0),
      (page) => applyPage(tenantDb.select().from(registrationsTable).where(where).$dynamic(), registrationsTable.id, page)
    );
  }, {
    beforeHandle: requireVisibleSection("dashboard"),
    detail: {
      summary: "Lista iscrizioni (admin), include absent",
      tags: ["Enrollments"],
      security: [{ bearerAuth: [] }]
    }
  });

const adminEnrollmentWriteRoutes = new Elysia({ prefix: "/admin/enrollments" })
  .use(tenantMiddleware)
  .use(requireRole("manager"))
  .patch("/:id/absent", async ({ tenantDb, params, body, set }) => {
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(params.id)) {
      set.status = 422;
      return { error: "id must be a valid uuid" };
    }
    const updated = await tenantDb
      .update(registrationsTable)
      .set({ absent: body.absent })
      .where(eq(registrationsTable.id, params.id as any))
      .returning({ id: registrationsTable.id });
    if (!updated.length) {
      set.status = 404;
      return { error: "Enrollment not found" };
    }
    return { id: params.id, absent: body.absent };
  }, {
    params: t.Object({ id: t.String() }),
    body: t.Object({ absent: t.Boolean() }),
    detail: {
      summary: "Segna iscrizione come assente/presente",
      tags: ["Enrollments"],
      security: [{ bearerAuth: [] }]
    }
  });

export const adminEnrollmentRoutes = new Elysia()
  .use(adminEnrollmentListRoutes)
  .use(adminEnrollmentWriteRoutes);

export const staffCheckinRoutes = new Elysia({ prefix: "/staff" })
  .use(tenantMiddleware)
  .use(requireAnyRole(DESK_ROLES))
  .post("/checkin/:enrollmentId", async ({ tenantDb, params, set }) => {
    if (!isUuid(params.enrollmentId)) {
      set.status = 422;
      return { error: "enrollmentId must be a valid uuid" };
    }
    const updated = await tenantDb
      .update(registrationsTable)
      .set({ checkedIn: true })
      .where(eq(registrationsTable.id, params.enrollmentId as any))
      .returning({ id: registrationsTable.id });
    if (!updated.length) {
      set.status = 404;
      return { error: "Enrollment not found" };
    }
    return { checkedIn: true };
  }, {
    params: t.Object({ enrollmentId: t.String() }),
    detail: {
      summary: "Check-in partecipante",
      tags: ["Staff"],
      security: [{ bearerAuth: [] }]
    }
  })
  .get("/print/:enrollmentId", async ({ tenantDb, params, set }) => {
    if (!isUuid(params.enrollmentId)) {
      set.status = 422;
      return { error: "enrollmentId must be a valid uuid" };
    }
    // Fetch enrollment + user profile for badge
    const [enrollment] = await tenantDb
      .select()
      .from(registrationsTable)
      .where(eq(registrationsTable.id, params.enrollmentId as any));

    if (!enrollment) {
      set.status = 404;
      return { error: "Enrollment not found" };
    }

    const [profile] = await tenantDb
      .select({
        email: usersTable.email,
        firstName: userProfilesTable.firstName,
        lastName: userProfilesTable.lastName,
        city: userProfilesTable.city
      })
      .from(usersTable)
      .leftJoin(userProfilesTable, eq(usersTable.id, userProfilesTable.userId))
      .where(eq(usersTable.id, enrollment.userId as any));

    const qrDataUrl = await QRCode.toDataURL(`enrollment:${enrollment.id}`, { width: 200, margin: 1 });

    const name = [profile?.firstName, profile?.lastName].filter(Boolean).join(" ") || profile?.email || "Participant";

    // Operators' badge carries the fee of this enrollment's event (the participant never prints badges).
    const [fee] = await loadPricingEntries(tenantDb, { userId: enrollment.userId, eventId: enrollment.eventId });
    const html = renderBadgeHtml({ name, city: profile?.city, enrollmentId: enrollment.id, qrDataUrl, feeCents: fee?.totalCents });

    Object.assign(set.headers, BADGE_HEADERS);
    return html;
  }, {
    params: t.Object({ enrollmentId: t.String() }),
    detail: {
      summary: "Stampa badge (HTML con QR)",
      tags: ["Staff"],
      security: [{ bearerAuth: [] }]
    }
  });
