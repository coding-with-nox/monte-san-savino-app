import { Elysia, t } from "elysia";
import { and, eq, sql } from "drizzle-orm";
import crypto from "node:crypto";
import { requireRole } from "../../../identity/infra/http/role.middleware";
import { tenantMiddleware } from "../../../tenancy/infra/http/tenant.middleware";
import { getTenantDbFromEnv } from "../../../tenancy/infra/tenantDbFactory";
import { authRateLimit, remoteIpOf } from "../../../identity/infra/http/identity.routes";
import { turnstileSecretFromEnv, verifyTurnstile } from "../../../identity/infra/captcha/turnstile";
import { UserRepositoryDrizzle } from "../../../identity/infra/persistence/userRepository.drizzle";
import { BcryptHasher } from "../../../identity/infra/crypto/bcryptHasher";
import { RegisterUser } from "../../../identity/application/RegisterUser";
import { Email } from "../../../identity/domain/Email";
import { generateResetToken, hashResetToken, resetTokenExpiresAt } from "../../../identity/domain/passwordReset";
import { passwordResetsTable, userProfilesTable, usersTable } from "../../../identity/infra/persistence/schema";
import { EmailService } from "../../../shared/infra/email/emailService";
import { logger } from "../../../shared/infra/logger/logger";
import { publicAppUrl } from "./class-print.routes";
import {
  academyCoursesTable, academyParticipantsTable, courseRegistrationsTable, eventsTable, registrationsTable
} from "../persistence/schema";

const uuid = () => t.String({ format: "uuid" });
const LANGS = t.Optional(t.Union([t.Literal("it"), t.Literal("en"), t.Literal("es"), t.Literal("fr"), t.Literal("de")]));

/** Seats taken per course (registrations already stored). */
async function seatsTakenByCourse(db: any, courseIds?: string[]): Promise<Map<string, number>> {
  const rows: { courseId: string; n: number }[] = await db
    .select({ courseId: courseRegistrationsTable.courseId, n: sql<number>`count(*)::int` })
    .from(courseRegistrationsTable)
    .groupBy(courseRegistrationsTable.courseId);
  const wanted = courseIds ? new Set(courseIds) : null;
  return new Map(rows.filter((r) => !wanted || wanted.has(r.courseId)).map((r) => [r.courseId, Number(r.n)]));
}

function publicCourse(course: any, taken: number) {
  return {
    id: course.id,
    name: course.name,
    description: course.description ?? null,
    startDate: course.startDate ?? null,
    endDate: course.endDate ?? null,
    location: course.location ?? null,
    maxSeats: course.maxSeats,
    seatsLeft: Math.max(0, course.maxSeats - taken)
  };
}

export const publicAcademyRoutes = new Elysia({ prefix: "/academy" })
  .use(tenantMiddleware)
  .get("/courses", async ({ tenantDb }) => {
    const db = tenantDb ?? getTenantDbFromEnv();
    const courses = await db.select().from(academyCoursesTable).where(eq(academyCoursesTable.active, true));
    const taken = await seatsTakenByCourse(db);
    return courses.map((c: any) => publicCourse(c, taken.get(c.id) ?? 0));
  }, {
    detail: { summary: "Corsi Academy attivi (pubblico)", tags: ["Academy"] }
  })
  .post("/courses/:courseId/register", async ({ tenantDb, params, body, set, request, server }) => {
    const db = tenantDb ?? getTenantDbFromEnv();
    if (body.privacyAccepted !== true) {
      set.status = 400;
      return { error: "The privacy notice must be accepted" };
    }
    const turnstileSecret = turnstileSecretFromEnv();
    if (turnstileSecret) {
      const verified = body.turnstileToken
        ? await verifyTurnstile({ secret: turnstileSecret, token: body.turnstileToken, remoteIp: remoteIpOf(request, server) })
        : false;
      if (!verified) {
        set.status = 400;
        return { error: "Captcha verification failed", code: "CAPTCHA_FAILED" };
      }
    }
    let address: Email;
    try {
      address = Email.create(body.email);
    } catch {
      set.status = 400;
      return { error: "Invalid email" };
    }
    const firstName = body.firstName.trim();
    const lastName = body.lastName.trim();
    const phone = body.phone.trim();
    if (!firstName || !lastName || !phone) {
      set.status = 400;
      return { error: "First name, last name and phone are required" };
    }
    const [course] = await db.select().from(academyCoursesTable).where(eq(academyCoursesTable.id, params.courseId as any)).limit(1);
    if (!course || !course.active) {
      set.status = 404;
      return { error: "Course not found" };
    }
    // Account for a new user: random unusable password; the set-password link below is the way in.
    const passwordHash = await new BcryptHasher().hash(generateResetToken());
    const now = Date.now();
    const resetToken = generateResetToken();
    const outcome = await db.transaction(async (tx: any) => {
      await tx.execute(sql`SELECT pg_advisory_xact_lock(hashtextextended(${`academy:${params.courseId}`}, 0))`);
      const [{ n }] = await tx.select({ n: sql<number>`count(*)::int` }).from(courseRegistrationsTable)
        .where(eq(courseRegistrationsTable.courseId, course.id));
      if (Number(n) >= course.maxSeats) return { status: "full" as const };

      const existing = await new UserRepositoryDrizzle(tx).findByEmail(address);
      let userId: string;
      let created = false;
      if (existing) {
        userId = existing.id;
        const [already] = await tx.select({ id: courseRegistrationsTable.id }).from(courseRegistrationsTable)
          .where(and(eq(courseRegistrationsTable.courseId, course.id), eq(courseRegistrationsTable.userId, userId as any))).limit(1);
        if (already) return { status: "duplicate" as const };
      } else {
        userId = crypto.randomUUID();
        created = true;
        await tx.insert(usersTable).values({
          id: userId as any, email: address.value, role: "user", passwordHash, isActive: true,
          privacyAcceptedAt: new Date(now), privacyPolicyVersion: body.privacyVersion.slice(0, 32)
        });
        await tx.insert(userProfilesTable).values({ userId: userId as any, firstName, lastName, phone }).onConflictDoNothing();
        await tx.insert(passwordResetsTable).values({
          id: crypto.randomUUID(), userId: userId as any, tokenHash: hashResetToken(resetToken), expiresAt: resetTokenExpiresAt(now)
        });
      }
      await tx.insert(courseRegistrationsTable).values({
        id: crypto.randomUUID(), courseId: course.id, userId: userId as any, phone
      });
      if (course.eventId) {
        // Pre-enrollment in the linked contest with an empty card (no models), like a plain event enrollment.
        await tx.insert(registrationsTable).values({
          id: crypto.randomUUID(), userId: userId as any, eventId: course.eventId, modelId: null, categoryId: null,
          status: "accepted", checkedIn: false
        }).onConflictDoNothing();
        await tx.insert(academyParticipantsTable).values({
          userId: userId as any, eventId: course.eventId, courseId: course.id
        }).onConflictDoNothing();
      }
      const [event] = course.eventId
        ? await tx.select({ name: eventsTable.name }).from(eventsTable).where(eq(eventsTable.id, course.eventId)).limit(1)
        : [undefined];
      return { status: "ok" as const, created, eventName: event?.name ?? null };
    });

    if (outcome.status === "full") {
      set.status = 409;
      return { error: "Course is full", code: "COURSE_FULL" };
    }
    if (outcome.status === "duplicate") {
      set.status = 409;
      return { error: "Already registered to this course", code: "ALREADY_REGISTERED" };
    }
    const link = outcome.created ? `${publicAppUrl()}/reset-password?token=${encodeURIComponent(resetToken)}` : null;
    const dates = [course.startDate, course.endDate].filter(Boolean).join(" - ");
    // Sent in the background: the answer does not depend on the mail provider.
    void new EmailService().sendAcademyRegistrationConfirmation({
      to: address.value,
      lang: body.lang ?? "it",
      courseName: course.name,
      dates,
      location: course.location ?? null,
      eventName: outcome.eventName,
      link
    }).catch((err) => logger.error({ err }, "Academy confirmation email failed"));
    return { registered: true };
  }, {
    beforeHandle: authRateLimit,
    params: t.Object({ courseId: uuid() }),
    body: t.Object({
      firstName: t.String({ minLength: 1, maxLength: 100 }),
      lastName: t.String({ minLength: 1, maxLength: 100 }),
      email: t.String({ maxLength: 254 }),
      phone: t.String({ minLength: 1, maxLength: 40 }),
      privacyAccepted: t.Boolean(),
      privacyVersion: t.String({ minLength: 1, maxLength: 32 }),
      turnstileToken: t.Optional(t.String({ maxLength: 2048 })),
      lang: LANGS
    }),
    detail: {
      summary: "Iscrizione pubblica a un corso Academy",
      description: "Crea l'account (ruolo user, password casuale + link per impostarla) se l'email non esiste, altrimenti lo collega. Registra il corso e pre-iscrive l'utente al contest collegato (quota base gratuita).",
      tags: ["Academy"]
    }
  });

const courseBody = {
  name: t.String({ minLength: 1, maxLength: 200 }),
  description: t.Optional(t.Nullable(t.String({ maxLength: 4000 }))),
  startDate: t.Optional(t.Nullable(t.String({ maxLength: 32 }))),
  endDate: t.Optional(t.Nullable(t.String({ maxLength: 32 }))),
  location: t.Optional(t.Nullable(t.String({ maxLength: 200 }))),
  maxSeats: t.Integer({ minimum: 1, maximum: 100000 }),
  eventId: t.Optional(t.Nullable(uuid())),
  active: t.Optional(t.Boolean())
};

export const adminAcademyRoutes = new Elysia({ prefix: "/admin/academy/courses" })
  .use(tenantMiddleware)
  .use(requireRole("manager"))
  .get("/", async ({ tenantDb }) => {
    const courses = await tenantDb.select().from(academyCoursesTable);
    const taken = await seatsTakenByCourse(tenantDb);
    const events = await tenantDb.select({ id: eventsTable.id, name: eventsTable.name }).from(eventsTable);
    const eventName = new Map(events.map((e: any) => [e.id, e.name]));
    return courses.map((c: any) => ({
      ...publicCourse(c, taken.get(c.id) ?? 0),
      active: c.active,
      eventId: c.eventId ?? null,
      eventName: c.eventId ? eventName.get(c.eventId) ?? null : null,
      seatsTaken: taken.get(c.id) ?? 0
    }));
  }, {
    detail: { summary: "Lista corsi Academy (admin)", tags: ["Academy"], security: [{ bearerAuth: [] }] }
  })
  .post("/", async ({ tenantDb, body }) => {
    const id = crypto.randomUUID();
    await tenantDb.insert(academyCoursesTable).values({
      id,
      name: body.name.trim(),
      description: body.description ?? null,
      startDate: body.startDate ?? null,
      endDate: body.endDate ?? null,
      location: body.location ?? null,
      maxSeats: body.maxSeats,
      eventId: body.eventId ?? null,
      active: body.active ?? true
    });
    return { id };
  }, {
    body: t.Object(courseBody),
    detail: { summary: "Crea corso Academy", tags: ["Academy"], security: [{ bearerAuth: [] }] }
  })
  .put("/:courseId", async ({ tenantDb, params, body, set }) => {
    const [course] = await tenantDb.select().from(academyCoursesTable).where(eq(academyCoursesTable.id, params.courseId as any)).limit(1);
    if (!course) {
      set.status = 404;
      return { error: "Course not found" };
    }
    const taken = (await seatsTakenByCourse(tenantDb, [course.id])).get(course.id) ?? 0;
    if (body.maxSeats !== undefined && body.maxSeats < taken) {
      set.status = 409;
      return { error: "Max seats below registrations", code: "SEATS_BELOW_REGISTRATIONS" };
    }
    const patch: Record<string, unknown> = {};
    for (const key of ["name", "description", "startDate", "endDate", "location", "maxSeats", "eventId", "active"] as const) {
      if (body[key] !== undefined) patch[key] = key === "name" ? body.name?.trim() : body[key];
    }
    if (Object.keys(patch).length) await tenantDb.update(academyCoursesTable).set(patch).where(eq(academyCoursesTable.id, course.id));
    return { updated: true };
  }, {
    params: t.Object({ courseId: uuid() }),
    body: t.Partial(t.Object(courseBody)),
    detail: { summary: "Aggiorna corso Academy", tags: ["Academy"], security: [{ bearerAuth: [] }] }
  })
  .delete("/:courseId", async ({ tenantDb, params }) => {
    await tenantDb.transaction(async (tx: any) => {
      await tx.delete(academyParticipantsTable).where(eq(academyParticipantsTable.courseId, params.courseId as any));
      await tx.delete(courseRegistrationsTable).where(eq(courseRegistrationsTable.courseId, params.courseId as any));
      await tx.delete(academyCoursesTable).where(eq(academyCoursesTable.id, params.courseId as any));
    });
    return { deleted: true };
  }, {
    params: t.Object({ courseId: uuid() }),
    detail: { summary: "Elimina corso Academy e le sue iscrizioni", tags: ["Academy"], security: [{ bearerAuth: [] }] }
  })
  .get("/:courseId/registrations", async ({ tenantDb, params }) => {
    const rows = await tenantDb
      .select({
        id: courseRegistrationsTable.id,
        userId: courseRegistrationsTable.userId,
        phone: courseRegistrationsTable.phone,
        createdAt: courseRegistrationsTable.createdAt,
        email: usersTable.email,
        firstName: userProfilesTable.firstName,
        lastName: userProfilesTable.lastName
      })
      .from(courseRegistrationsTable)
      .innerJoin(usersTable, eq(usersTable.id, courseRegistrationsTable.userId))
      .leftJoin(userProfilesTable, eq(userProfilesTable.userId, courseRegistrationsTable.userId))
      .where(eq(courseRegistrationsTable.courseId, params.courseId as any))
      .orderBy(courseRegistrationsTable.createdAt);
    return rows;
  }, {
    params: t.Object({ courseId: uuid() }),
    detail: { summary: "Iscritti a un corso Academy (admin)", tags: ["Academy"], security: [{ bearerAuth: [] }] }
  });
