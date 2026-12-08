import { eq, inArray } from "drizzle-orm";
import { usersTable, userProfilesTable } from "../identity/infra/persistence/schema";
import {
  awardBracketsTable, categoriesTable, eventCampaignsTable, honorAssignmentsTable, honorsTable, judgeAssignmentsTable,
  memberRolesTable, modelTeamMembersTable, modelsTable, modificationRequestsTable, paymentsTable, previousResultsTable,
  academyCoursesTable, academyParticipantsTable, courseRegistrationsTable,
  registrationsTable, specialMentionsTable, sponsorsTable, votesTable
} from "../contest/infra/persistence/schema";
import { closeCategory } from "../contest/infra/persistence/categoryClosure";
import { planHonorPreset } from "../contest/domain/honors";

/**
 * Demo scenario for a complete test of the app (SEED_DEMO only, never in production):
 *  - a judged event ready for the awards ceremony: check-in done, votes of three judges, classes closed
 *    with frozen medals (one with discordant votes for the award review), special awards assigned,
 *    special mentions, one class still open to try judging and the live statistics;
 *  - an event with enrollment open, to try the enrollment, the fees and the desk;
 *  - one user per role, previous results for the level-up warning, sponsors, payments,
 *    a coauthored model, a model marked missing and a pending modification request.
 */

export const DEMO_PASSWORD = "Demo123!";

type Hasher = { hash(value: string): Promise<string> };

type Person = {
  key: string; email: string; role: string; firstName: string; lastName: string; city: string; country: string;
  username?: string; instagram?: string; website?: string; publicProfile?: boolean;
};

const PEOPLE: Person[] = [
  { key: "manager", email: "manager@contest.it", role: "manager", firstName: "Marta", lastName: "Gestori", city: "Arezzo", country: "IT", username: "marta.manager" },
  { key: "staff", email: "staff@contest.it", role: "staff", firstName: "Sara", lastName: "Accoglienza", city: "Monte San Savino", country: "IT" },
  { key: "president", email: "president@contest.it", role: "jury_president", firstName: "Piero", lastName: "Presidente", city: "Siena", country: "IT" },
  { key: "judge2", email: "judge2@contest.it", role: "judge", firstName: "Anna", lastName: "Giudici", city: "Bologna", country: "IT" },
  { key: "judge3", email: "judge3@contest.it", role: "judge", firstName: "Klaus", lastName: "Richter", city: "München", country: "DE" },
  { key: "judge4", email: "judge4@contest.it", role: "judge", firstName: "Elena", lastName: "Sostituti", city: "Perugia", country: "IT" },
  { key: "user3", email: "user3@contest.it", role: "user", firstName: "Giorgio", lastName: "Verdi", city: "Napoli", country: "IT", username: "giorgio.paints", instagram: "giorgio.paints", publicProfile: true },
  { key: "user4", email: "user4@contest.it", role: "user", firstName: "Chloé", lastName: "Martin", city: "Lyon", country: "FR", instagram: "chloe.minis", website: "https://example.com/chloe", publicProfile: true },
  { key: "user5", email: "user5@contest.it", role: "user", firstName: "Javier", lastName: "López", city: "Valencia", country: "ES" },
  { key: "user6", email: "user6@contest.it", role: "user", firstName: "Tom", lastName: "Baker", city: "Leeds", country: "GB", instagram: "tombaker.minis", publicProfile: true },
  { key: "user7", email: "user7@contest.it", role: "user", firstName: "Francesca", lastName: "Neri", city: "Genova", country: "IT" },
  { key: "user8", email: "user8@contest.it", role: "user", firstName: "Hans", lastName: "Weber", city: "Wien", country: "AT" },
  { key: "user9", email: "user9@contest.it", role: "user", firstName: "Giulia", lastName: "Piccoli", city: "Arezzo", country: "IT" },
  { key: "user10", email: "user10@contest.it", role: "user", firstName: "Leo", lastName: "Junior", city: "Firenze", country: "IT" },
  // Academy students: accounts created by the course registration, no models.
  { key: "academy1", email: "academy1@contest.it", role: "user", firstName: "Lucia", lastName: "Bianchi", city: "Arezzo", country: "IT" },
  { key: "academy2", email: "academy2@contest.it", role: "user", firstName: "Matteo", lastName: "Galli", city: "Siena", country: "IT" },
  { key: "academy3", email: "academy3@contest.it", role: "user", firstName: "Sofia", lastName: "Conti", city: "Cortona", country: "IT" },
  { key: "academy4", email: "academy4@contest.it", role: "user", firstName: "Emma", lastName: "Schulz", city: "Graz", country: "AT" },
  { key: "academy5", email: "academy5@contest.it", role: "user", firstName: "Davide", lastName: "Fontana", city: "Lucca", country: "IT" },
  { key: "academy6", email: "academy6@contest.it", role: "user", firstName: "Inès", lastName: "Moreau", city: "Nice", country: "FR" }
];

/** Ranks of the three judges (0-4). Sum: 11-12 Gold, 9-10 Silver, 7-8 Bronze, 4-6 Highly Commended. */
type DemoModel = {
  owner: string; classId: number; name: string; ranks?: [number, number, number] | [number, number];
  missing?: boolean; team?: boolean; checkedIn?: boolean; notes?: string;
};

/** Judged event. Class 9 (Storytelling Standard) stays open with two votes out of three. */
const JUDGED_MODELS: DemoModel[] = [
  { owner: "user9", classId: 0, name: "Il mio primo cavaliere", ranks: [3, 3, 2] },
  { owner: "user9", classId: 0, name: "Scudiero con stendardo", ranks: [2, 3, 3] },
  { owner: "user10", classId: 0, name: "Goblin con lanterna", ranks: [2, 2, 1] },
  { owner: "user1", classId: 1, name: "Legionario romano", ranks: [4, 4, 3] },
  { owner: "user3", classId: 1, name: "Cavaliere templare", ranks: [3, 3, 3] },
  { owner: "user4", classId: 1, name: "Samurai Sengoku", ranks: [3, 2, 2] },
  { owner: "user5", classId: 1, name: "Ussaro napoleonico", missing: true },
  { owner: "user6", classId: 2, name: "Ufficiale prussiano", ranks: [4, 4, 4] },
  { owner: "user6", classId: 2, name: "Corazziere francese", ranks: [4, 4, 4] },
  { owner: "user7", classId: 2, name: "Vichingo a Lindisfarne", ranks: [4, 2, 3], notes: "Base scolpita a mano." },
  { owner: "user8", classId: 2, name: "Granatiere della Guardia", ranks: [2, 2, 2] },
  { owner: "user2", classId: 3, name: "Drago rosso", ranks: [4, 3, 3] },
  { owner: "user3", classId: 3, name: "Elfo ranger", ranks: [2, 3, 2] },
  { owner: "user1", classId: 3, name: "Orco guerriero", ranks: [1, 1, 2] },
  { owner: "user6", classId: 4, name: "Re dei non morti", ranks: [4, 4, 3] },
  { owner: "user7", classId: 4, name: "Paladino della luce", ranks: [3, 3, 3] },
  { owner: "user8", classId: 4, name: "Demone degli abissi", ranks: [3, 4, 3], team: true },
  { owner: "user1", classId: 5, name: "Carro di Boudicca", ranks: [3, 3, 3] },
  { owner: "user7", classId: 5, name: "Cavaliere normanno", ranks: [2, 2, 3] },
  { owner: "user8", classId: 5, name: "Fante sannita", ranks: [1, 2, 1] },
  { owner: "user3", classId: 7, name: "Sciamano orchesco", ranks: [4, 3, 4] },
  { owner: "user4", classId: 7, name: "Fata dei boschi", ranks: [2, 1, 2] },
  { owner: "user2", classId: 11, name: "Busto di Garibaldi", ranks: [3, 4, 3] },
  { owner: "user6", classId: 25, name: "Mucca chianina", ranks: [4, 4, 4] },
  { owner: "user2", classId: 9, name: "La ritirata di Russia", ranks: [3, 3] },
  { owner: "user4", classId: 9, name: "Imboscata nella foresta", ranks: [4, 3] },
  { owner: "user5", classId: 9, name: "L'ultimo bastione", checkedIn: false },
  { owner: "user8", classId: 26, name: "Busto fuori concorso" }
];

/** Event with enrollment open: nothing judged yet, nobody checked in. */
const OPEN_MODELS: DemoModel[] = [
  { owner: "user1", classId: 1, name: "Bersagliere 1866" },
  { owner: "user2", classId: 3, name: "Strega della palude" },
  { owner: "user3", classId: 3, name: "Golem di pietra" }
];

/** Classes the manager closes; Storytelling (9) stays open and Out Of Competition (26) is never judged. */
const CLOSED_CLASSES = [0, 1, 2, 3, 4, 5, 7, 11, 25];

/** Special awards assigned for the ceremony: [honor code, model, whole display]. Best Of Show is presented last. */
const HONOR_ASSIGNMENTS: [string, string, boolean][] = [
  ["bos", "Ufficiale prussiano", false],
  ["bop", "Re dei non morti", true],
  ["boss", "Legionario romano", false],
  ["bs", "Busto di Garibaldi", false],
  ["bof", "Sciamano orchesco", false],
  ["boh", "Carro di Boudicca", false]
];

/** Academy registrations: [course index, person]. All of them are pre-enrolled in the open event (base fee waived). */
const ACADEMY_REGISTRATIONS: [number, string][] = [
  [0, "user2"], [0, "academy1"], [0, "academy2"], [0, "academy3"], [0, "academy4"],
  [1, "user3"], [1, "academy5"], [1, "academy6"]
];

const BRACKETS = [
  { medalLabel: "None", medalRank: 0, lowLimit: 0, highLimit: 3 },
  { medalLabel: "Highly Commended", medalRank: 1, lowLimit: 4, highLimit: 6 },
  { medalLabel: "Bronze", medalRank: 2, lowLimit: 7, highLimit: 8 },
  { medalLabel: "Silver", medalRank: 3, lowLimit: 9, highLimit: 10 },
  { medalLabel: "Gold", medalRank: 4, lowLimit: 11, highLimit: 12 }
];

const isoDay = (offsetDays: number) => new Date(Date.now() + offsetDays * 86_400_000).toISOString().slice(0, 10);

export type DemoScenarioInput = {
  db: any;
  hasher: Hasher;
  adminId: string;
  judgeId: string;
  user1Id: string;
  user2Id: string;
  judgedEventId: string;
  openEventId: string;
  /** classNumber -> category id, per event. */
  classIds: { judged: Map<number, string>; open: Map<number, string> };
  /** level id of each class, per event. */
  classLevels: Map<string, string>;
};

export async function seedDemoScenario(input: DemoScenarioInput): Promise<void> {
  const { db, hasher, adminId } = input;

  // --- People (one per role) ---
  const passwordHash = await hasher.hash(DEMO_PASSWORD);
  const ids = new Map<string, string>([["admin", adminId], ["judge", input.judgeId], ["user1", input.user1Id], ["user2", input.user2Id]]);
  for (const p of PEOPLE) ids.set(p.key, crypto.randomUUID());
  await db.insert(usersTable).values(PEOPLE.map((p) => ({
    id: ids.get(p.key)!, email: p.email, role: p.role, passwordHash, isActive: true, username: p.username ?? null
  })));
  await db.insert(userProfilesTable).values(PEOPLE.map((p) => ({
    userId: ids.get(p.key)!, firstName: p.firstName, lastName: p.lastName, city: p.city, country: p.country,
    instagram: p.instagram ?? null, website: p.website ?? null, publicProfile: p.publicProfile ?? false
  })));
  const id = (key: string) => ids.get(key)!;
  const seqRows = await db.select({ id: usersTable.id, seqId: usersTable.seqId }).from(usersTable);
  const seqOf = new Map<string, number>(seqRows.map((r: any) => [r.id, r.seqId]));

  // --- Event windows: the judged event's enrollment closed yesterday, the other one is open ---
  await db.insert(eventCampaignsTable).values([
    { id: crypto.randomUUID(), eventId: input.judgedEventId, name: "Iscrizioni", enrollmentOpenDate: isoDay(-90), enrollmentCloseDate: isoDay(-1) },
    { id: crypto.randomUUID(), eventId: input.openEventId, name: "Iscrizioni", enrollmentOpenDate: isoDay(-7), enrollmentCloseDate: isoDay(60) }
  ]);

  // --- Models and their registrations ---
  let code = 0;
  const displayByEvent = new Map<string, Map<string, number>>();
  const displayNumber = (eventId: string, owner: string, categoryId: string) => {
    const map = displayByEvent.get(eventId) ?? new Map<string, number>();
    displayByEvent.set(eventId, map);
    const key = `${owner}|${categoryId}`;
    if (!map.has(key)) map.set(key, map.size + 1);
    return map.get(key)!;
  };
  const roleRows = await db.select({ id: memberRolesTable.id, name: memberRolesTable.name }).from(memberRolesTable);
  const created: { spec: DemoModel; modelId: string; categoryId: string; displayNumber: number; eventId: string }[] = [];

  const addModels = async (eventId: string, classIds: Map<number, string>, specs: DemoModel[], checkedInDefault: boolean) => {
    for (const spec of specs) {
      const categoryId = classIds.get(spec.classId)!;
      const modelId = crypto.randomUUID();
      const owner = id(spec.owner);
      const dn = displayNumber(eventId, owner, categoryId);
      await db.insert(modelsTable).values({
        id: modelId, userId: owner, categoryId, levelId: input.classLevels.get(categoryId)!, name: spec.name,
        code: ++code, displayNumber: dn, missing: spec.missing ?? false, notes: spec.notes ?? null,
        isTeam: spec.team ?? false, teamCode: spec.team ? `${seqOf.get(owner)}T1` : null
      });
      if (spec.team && roleRows.length) {
        await db.insert(modelTeamMembersTable).values([
          { id: crypto.randomUUID(), modelId, name: "Karin", surname: "Weber", role: roleRows[0].name, roleId: roleRows[0].id },
          { id: crypto.randomUUID(), modelId, name: "Paul", surname: "Steiner", role: roleRows[roleRows.length - 1].name, roleId: roleRows[roleRows.length - 1].id }
        ]);
      }
      await db.insert(registrationsTable).values({
        id: crypto.randomUUID(), userId: owner, eventId, modelId, categoryId, status: "accepted",
        checkedIn: spec.checkedIn ?? checkedInDefault
      });
      created.push({ spec, modelId, categoryId, displayNumber: dn, eventId });
    }
  };
  await addModels(input.judgedEventId, input.classIds.judged, JUDGED_MODELS, true);
  await addModels(input.openEventId, input.classIds.open, OPEN_MODELS, false);

  // The desk checks in per participant: user5 did not come for the open class, so none of user5's rows is checked in.
  await db.update(registrationsTable).set({ checkedIn: false })
    .where(inArray(registrationsTable.userId, [id("user5")]));

  // --- Payments: two participants paid at the desk ---
  const paidRegs = await db.select({ id: registrationsTable.id, userId: registrationsTable.userId }).from(registrationsTable)
    .where(eq(registrationsTable.eventId, input.judgedEventId as any));
  for (const reg of paidRegs.filter((r: any) => r.userId === id("user1") || r.userId === id("user6"))) {
    await db.insert(paymentsTable).values({ id: crypto.randomUUID(), registrationId: reg.id, amount: 1500, status: "paid", providerRef: "desk-cash" });
    await db.update(registrationsTable).set({ status: "paid" }).where(eq(registrationsTable.id, reg.id));
  }

  // --- Jury: three judges on the whole event, one stand-in on Historical Masters ---
  const judges = [id("judge"), id("judge2"), id("judge3")];
  await db.insert(judgeAssignmentsTable).values([
    ...judges.map((judgeId) => ({ id: crypto.randomUUID(), eventId: input.judgedEventId, judgeId, categoryId: null, standingIn: false })),
    { id: crypto.randomUUID(), eventId: input.judgedEventId, judgeId: id("judge4"), categoryId: input.classIds.judged.get(2)!, standingIn: true }
  ]);
  await db.insert(awardBracketsTable).values([
    ...BRACKETS.map((b) => ({ id: crypto.randomUUID(), eventId: input.judgedEventId, ...b })),
    ...BRACKETS.map((b) => ({ id: crypto.randomUUID(), eventId: input.openEventId, ...b }))
  ]);

  // --- Votes, then the manager closes every judged class but the open one (medals frozen) ---
  const votes = created.filter((c) => c.spec.ranks).flatMap((c) => c.spec.ranks!.map((rank, i) => ({
    id: crypto.randomUUID(), judgeId: judges[i], modelId: c.modelId, rank
  })));
  if (votes.length) await db.insert(votesTable).values(votes);
  for (const classId of CLOSED_CLASSES) await closeCategory(db, input.classIds.judged.get(classId)!);

  // --- Special awards: MSS catalogue, three assigned (one to a single model of the display) ---
  const honors = planHonorPreset([]).map((h) => ({ id: crypto.randomUUID(), eventId: input.judgedEventId, ...h }));
  await db.insert(honorsTable).values(honors);
  const honorId = (codeKey: string) => honors.find((h) => h.code === codeKey)?.id;
  const modelOf = (name: string) => created.find((c) => c.spec.name === name)!;
  const assign = async (codeKey: string, modelName: string, withModel: boolean) => {
    const honor = honorId(codeKey);
    if (!honor) return;
    const m = modelOf(modelName);
    await db.insert(honorAssignmentsTable).values({
      id: crypto.randomUUID(), honorId: honor, categoryId: m.categoryId, displayNumber: m.displayNumber,
      modelId: withModel ? m.modelId : null, assignedBy: adminId
    });
  };
  for (const [codeKey, modelName, wholeDisplay] of HONOR_ASSIGNMENTS) await assign(codeKey, modelName, !wholeDisplay);

  await db.insert(specialMentionsTable).values([
    { id: crypto.randomUUID(), eventId: input.judgedEventId, modelId: modelOf("Il mio primo cavaliere").modelId, title: "Giovane promessa", description: "Menzione della giuria per il miglior esordiente.", awardedBy: adminId },
    { id: crypto.randomUUID(), eventId: input.judgedEventId, modelId: modelOf("Vichingo a Lindisfarne").modelId, title: "Premio del pubblico", awardedBy: adminId }
  ]);

  // --- A judge asks to move a model to another class (pending, for the admin review) ---
  await db.insert(modificationRequestsTable).values({
    id: crypto.randomUUID(), modelId: modelOf("Elfo ranger").modelId, judgeId: id("judge2"),
    reason: "Conversione importante: andrebbe in Open Fantasy.", suggestedCategoryId: input.classIds.judged.get(7) ?? null
  });

  // --- Sponsors of both events ---
  await db.insert(sponsorsTable).values([
    { id: crypto.randomUUID(), eventId: input.judgedEventId, name: "Pennelli Toscani", tier: "gold", websiteUrl: "https://example.com/pennelli" },
    { id: crypto.randomUUID(), eventId: input.judgedEventId, name: "Basette & Co.", tier: "bronze" },
    { id: crypto.randomUUID(), eventId: input.openEventId, name: "Colori Arezzo", tier: "silver" }
  ]);

  // --- Academy courses linked to the open event, with their students (pre-enrolled, base fee waived) ---
  const courseIds = [crypto.randomUUID(), crypto.randomUUID()];
  await db.insert(academyCoursesTable).values([
    { id: courseIds[0], name: "Academy 1", description: "Corso di pittura base", startDate: isoDay(20), endDate: isoDay(21),
      location: "Monte San Savino", maxSeats: 12, eventId: input.openEventId, active: true },
    { id: courseIds[1], name: "Academy 2", description: "Corso di pittura avanzata", startDate: isoDay(45), endDate: isoDay(46),
      location: "Monte San Savino", maxSeats: 8, eventId: input.openEventId, active: true }
  ]);
  await db.insert(courseRegistrationsTable).values(ACADEMY_REGISTRATIONS.map(([course, key], i) => ({
    id: crypto.randomUUID(), courseId: courseIds[course], userId: id(key), phone: `+39 333 000000${i}`
  })));
  await db.insert(registrationsTable).values(ACADEMY_REGISTRATIONS.map(([, key]) => ({
    id: crypto.randomUUID(), userId: id(key), eventId: input.openEventId, modelId: null, categoryId: null,
    status: "accepted", checkedIn: false
  })));
  await db.insert(academyParticipantsTable).values(ACADEMY_REGISTRATIONS.map(([course, key]) => ({
    userId: id(key), eventId: input.openEventId, courseId: courseIds[course]
  })));

  // --- Previous results: user1 won Gold at Standard last year (level-up warning when choosing Standard) ---
  const lastYear = new Date().getFullYear() - 1;
  await db.insert(previousResultsTable).values([
    { id: crypto.randomUUID(), email: "user1@contest.it", firstName: "Mario", lastName: "Rossi", levelName: "Standard", medalRank: 4, year: lastYear },
    { id: crypto.randomUUID(), email: "user3@contest.it", firstName: "Giorgio", lastName: "Verdi", levelName: "Standard", medalRank: 3, year: lastYear }
  ]);
}

/** Printed by the seed after the logins. */
export const DEMO_SUMMARY = [
  `Every demo account above, plus: manager@, staff@, president@, judge2@, judge3@, judge4@, user3@ ... user10@, academy1@ ... academy6@contest.it / ${DEMO_PASSWORD}`,
  "Judged event: 9 classes closed with medals, 6 special awards and 2 mentions (awards ceremony ready); Storytelling still open (judge3 has to vote).",
  "Academy: Academy 1 (5/12) and Academy 2 (3/8) linked to the open event.",
  "Open event: enrollment open, three models enrolled, nobody checked in."
];

export const DEMO_CATEGORIES_OF = (rows: { id: string; eventId: string; classNumber: string | null }[], eventId: string) =>
  new Map<number, string>(rows.filter((r) => r.eventId === eventId).map((r) => [Number(r.classNumber), r.id]));
