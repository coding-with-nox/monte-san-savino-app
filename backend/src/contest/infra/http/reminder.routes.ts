import { Elysia, t } from "elysia";
import { and, eq, inArray } from "drizzle-orm";
import { requireRole } from "../../../identity/infra/http/role.middleware";
import { requireVisibleSection } from "../../../identity/infra/http/section.middleware";
import { tenantMiddleware } from "../../../tenancy/infra/http/tenant.middleware";
import { usersTable } from "../../../identity/infra/persistence/schema";
import { categoriesTable, judgeAssignmentsTable, judgeCompletionsTable } from "../persistence/schema";
import { EmailService } from "../../../shared/infra/email/emailService";
import { isUuid } from "./class-print.routes";
// TODO: import emailService when handler is implemented
// import { emailService } from "../../../shared/infra/email/emailService";

export const reminderRoutes = new Elysia({ prefix: "/admin/reminders" })
  .use(tenantMiddleware)
  .use(requireRole("manager"))
  .post(
    "/incomplete-registrations",
    async ({ body }) => {
      // TODO: query tenant DB for users enrolled in campaignId's event with no models
      // For each: call emailService.sendIncompleteRegistrationReminder(...)
      // Return count of emails sent
      return { sent: 0, message: "TODO: not yet implemented — scaffold only" };
    },
    {
      body: t.Object({
        campaignId: t.String(),
      }),
      detail: {
        summary: "Trigger manual reminder for incomplete registrations (admin)",
        tags: ["Admin"],
        security: [{ bearerAuth: [] }],
      },
    }
  );

/**
 * Judges that still have an assigned class without a completion. An assignment with no category covers
 * every class of the event. Pure: the caller loads the rows.
 */
export function judgesWithPendingClasses(
  assignments: { judgeId: string; categoryId: string | null }[],
  eventCategoryIds: string[],
  completions: { judgeId: string; categoryId: string }[]
): string[] {
  const done = new Set(completions.map((c) => `${c.judgeId}:${c.categoryId}`));
  const pending = new Set<string>();
  for (const a of assignments) {
    const classes = a.categoryId ? [a.categoryId] : eventCategoryIds;
    if (classes.some((cid) => !done.has(`${a.judgeId}:${cid}`))) pending.add(a.judgeId);
  }
  return [...pending];
}

/**
 * Reminder to the judges only (never to exhibitors): the jury president supervises the judging and can
 * push the judges who still have classes to close. Exhibitor reminders stay manager-only above.
 */
export const judgeReminderRoutes = new Elysia({ prefix: "/admin/reminders" })
  .use(tenantMiddleware)
  .use(requireRole("jury_president"))
  .post(
    "/judges",
    async ({ tenantDb, body, set }) => {
      if (!isUuid(body.eventId)) {
        set.status = 422;
        return { error: "eventId must be a valid uuid" };
      }
      const assignments = await tenantDb
        .select({ judgeId: judgeAssignmentsTable.judgeId, categoryId: judgeAssignmentsTable.categoryId })
        .from(judgeAssignmentsTable)
        .where(eq(judgeAssignmentsTable.eventId, body.eventId as any));
      const eventCategoryIds = (await tenantDb
        .select({ id: categoriesTable.id })
        .from(categoriesTable)
        .where(eq(categoriesTable.eventId, body.eventId as any))).map((c: any) => c.id as string);
      const completions = eventCategoryIds.length
        ? await tenantDb
          .select({ judgeId: judgeCompletionsTable.judgeId, categoryId: judgeCompletionsTable.categoryId })
          .from(judgeCompletionsTable)
          .where(inArray(judgeCompletionsTable.categoryId, eventCategoryIds as any))
        : [];
      const pendingIds = judgesWithPendingClasses(assignments as any, eventCategoryIds, completions as any);
      const judges = pendingIds.length
        ? await tenantDb
          .select({ email: usersTable.email })
          .from(usersTable)
          .where(and(inArray(usersTable.id, pendingIds as any), eq(usersTable.role, "judge"), eq(usersTable.isActive, true)))
        : [];

      const emailService = new EmailService();
      let sent = 0;
      for (const judge of judges as { email: string }[]) {
        if (await emailService.sendJudgeReminder({ to: judge.email })) sent++;
      }
      return { total: judges.length, sent, skipped: judges.length - sent };
    },
    {
      body: t.Object({ eventId: t.String() }),
      beforeHandle: requireVisibleSection("jury"),
      detail: {
        summary: "Sollecito ai giudici con classi non completate (presidente di giuria, manager)",
        description: "Invia un'email solo ai giudici con almeno una classe assegnata non completata. Mai agli espositori. { total, sent, skipped }.",
        tags: ["Admin"],
        security: [{ bearerAuth: [] }],
      },
    }
  );
