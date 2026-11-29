import { and, eq, ne, sql } from "drizzle-orm";
import { CLOSED_EVENT_STATUSES } from "../../domain/enrollment";
import { categoriesTable, eventsTable, registrationsTable } from "./schema";

/**
 * A model entered in a category IS its enrollment: the registration row (check-in, absence) is kept
 * in step with the model instead of being created by hand on a separate page.
 */

/**
 * Creates the registration of a new model in the event of its category. No-op when the event is
 * closed or the registration already exists. A participant already checked in at the desk for that
 * event stays checked in (the desk checks in per participant, not per model).
 */
export async function ensureModelRegistration(
  db: any,
  input: { ownerId: string; modelId: string; categoryId: string }
): Promise<void> {
  const [cat] = await db
    .select({ eventId: categoriesTable.eventId, eventStatus: eventsTable.status })
    .from(categoriesTable)
    .innerJoin(eventsTable, eq(eventsTable.id, categoriesTable.eventId))
    .where(eq(categoriesTable.id, input.categoryId as any))
    .limit(1);
  if (!cat || CLOSED_EVENT_STATUSES.includes(String(cat.eventStatus).toLowerCase())) return;

  await db.transaction(async (tx: any) => {
    // Same lock as POST /events/:eventId/enroll: the two paths cannot create duplicates.
    await tx.execute(sql`SELECT pg_advisory_xact_lock(hashtextextended(${`enroll:${input.ownerId}:${cat.eventId}`}, 0))`);
    const rows: { modelId: string | null; checkedIn: boolean }[] = await tx
      .select({ modelId: registrationsTable.modelId, checkedIn: registrationsTable.checkedIn })
      .from(registrationsTable)
      .where(and(eq(registrationsTable.userId, input.ownerId as any), eq(registrationsTable.eventId, cat.eventId as any)));
    if (rows.some((r) => r.modelId === input.modelId)) return;
    await tx.insert(registrationsTable).values({
      id: crypto.randomUUID(),
      userId: input.ownerId as any,
      eventId: cat.eventId,
      modelId: input.modelId,
      categoryId: input.categoryId,
      status: "accepted",
      checkedIn: rows.some((r) => r.checkedIn)
    }).onConflictDoNothing();
  });
}

/** Moves the model's registration with the model (category, and event when the category is in another one). */
export async function moveModelRegistration(tx: any, modelId: string, categoryId: string): Promise<void> {
  const [cat] = await tx
    .select({ eventId: categoriesTable.eventId })
    .from(categoriesTable)
    .where(eq(categoriesTable.id, categoryId as any))
    .limit(1);
  if (!cat) return;
  const byModel = eq(registrationsTable.modelId, modelId as any);
  await tx
    .update(registrationsTable)
    .set({ categoryId })
    .where(and(byModel, eq(registrationsTable.eventId, cat.eventId as any)));
  // Another event: the desk state of the old event does not apply there.
  await tx
    .update(registrationsTable)
    .set({ categoryId, eventId: cat.eventId, checkedIn: false, absent: false })
    .where(and(byModel, ne(registrationsTable.eventId, cat.eventId as any)));
}

/** A deleted model leaves no registration behind. */
export async function deleteModelRegistrations(db: any, modelId: string): Promise<void> {
  await db.delete(registrationsTable).where(eq(registrationsTable.modelId, modelId as any));
}
