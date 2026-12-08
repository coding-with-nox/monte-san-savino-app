import { Elysia, t } from "elysia";
import { and, desc, eq, inArray } from "drizzle-orm";
import { requireRole } from "../../../identity/infra/http/role.middleware";
import { tenantMiddleware } from "../../../tenancy/infra/http/tenant.middleware";
import { requireVisibleSection } from "../../../identity/infra/http/section.middleware";
import { userProfilesTable, usersTable } from "../../../identity/infra/persistence/schema";
import {
  awardBracketsTable,
  awardsTable,
  categoriesTable,
  judgeCompletionsTable,
  levelsTable,
  modelsTable,
  votesTable
} from "../persistence/schema";
import { isOverrideMedalAllowed, latestVotePerJudgeModel, parseAwardIssues, type Bracket } from "../../domain/categoryClosure";
import { assignedJudgeIds, expectedVoterIds, type JudgeAssignmentRow } from "../../domain/expectedVoters";
import { DrizzleClosureStore, loadLiveJudgingInput } from "../persistence/categoryClosure";
import { buildLiveJudging } from "../../domain/liveJudging";
import { formatModelCode, loadModelCodeFormatSettings } from "./model-code";
import { isUuid } from "./class-print.routes";

/** Progress of one assigned judge in a category. `completed`: explicit completion OR every expected model voted. */
export type MonitoringJudge = { judgeId: string; name: string; votedModels: number; totalModels: number; completed: boolean };

export type MonitoringInput = {
  /** Every model of the categories (missing ones are filtered out here). */
  models: { id: string; categoryId: string; ownerId: string; missing: boolean }[];
  assignments: JudgeAssignmentRow[];
  /** Owners present in the event (absence register on); null = no filtering. */
  presentOwnerIds: ReadonlySet<string> | null;
  /** Distinct (judge, model) votes of the categories. */
  votes: { judgeId: string; modelId: string }[];
  completions: { categoryId: string; judgeId: string }[];
  /** judgeId -> display name (never the email). */
  judgeNames: ReadonlyMap<string, string>;
};

/**
 * Pure assembly of the monitoring response. Expected models of a judge follow the closing rules
 * (expectedVoterIds: own models and missing/absent owners out, stand-ins included).
 */
export function buildMonitoringRows(
  cats: { id: string; eventId: string; name: string; status: string; levelName: string | null }[],
  input: MonitoringInput
) {
  const votedKeys = new Set(input.votes.map((v) => `${v.judgeId}|${v.modelId}`));
  const votersByModel = new Map<string, string[]>();
  for (const v of input.votes) votersByModel.set(v.modelId, [...(votersByModel.get(v.modelId) ?? []), v.judgeId]);
  const explicitKeys = new Set(input.completions.map((c) => `${c.categoryId}|${c.judgeId}`));

  return cats.map((cat) => {
    const ref = { id: cat.id, eventId: cat.eventId };
    const catModels = input.models.filter((m) => m.categoryId === cat.id && !m.missing);
    const assigned = assignedJudgeIds(input.assignments, ref);
    const assignedSet = new Set(assigned);
    const totalModels = catModels.length;
    const scoredModels = catModels.filter((m) => (votersByModel.get(m.id) ?? []).some((j) => assignedSet.has(j))).length;

    // Expected models per judge, under the closing rules.
    const expectedByJudge = new Map<string, string[]>();
    for (const m of catModels) {
      if (input.presentOwnerIds !== null && !input.presentOwnerIds.has(m.ownerId)) continue;
      for (const judgeId of expectedVoterIds(input.assignments, ref, m.ownerId)) {
        expectedByJudge.set(judgeId, [...(expectedByJudge.get(judgeId) ?? []), m.id]);
      }
    }

    const judges: MonitoringJudge[] = assigned
      .map((judgeId) => {
        const expected = expectedByJudge.get(judgeId) ?? [];
        const votedModels = expected.filter((modelId) => votedKeys.has(`${judgeId}|${modelId}`)).length;
        return {
          judgeId,
          name: input.judgeNames.get(judgeId) ?? "Giudice",
          votedModels,
          totalModels: expected.length,
          completed: explicitKeys.has(`${cat.id}|${judgeId}`) || votedModels >= expected.length
        };
      })
      .sort((a, b) => a.name.localeCompare(b.name));

    return {
      categoryId: cat.id,
      categoryName: cat.name,
      levelName: cat.levelName,
      status: cat.status,
      totalModels,
      scoredModels,
      percentComplete: totalModels > 0 ? Math.round((scoredModels / totalModels) * 100) : 0,
      totalJudges: judges.length,
      completedJudges: judges.filter((j) => j.completed).length,
      judges
    };
  });
}

/** One row of the ranking: frozen awards (aggregate/override) or the live preview of an open category. */
type AwardListRow = {
  id: string | null;
  modelId: string;
  modelName: string | null;
  code: string | null;
  displayNumber: number | null;
  categoryId: string;
  categoryName: string | null;
  totalScore: number | null;
  medalLabel: string | null;
  medalRank: number | null;
  votes: number;
  source: "aggregate" | "override" | "live";
  averageRank: number | null;
  issues: string[];
  overrideNote: string | null;
};

/** Display name of a judge: profile name, else "Giudice <seq>". Never the email. */
function judgeDisplayName(u: { seqId: number | null; firstName: string | null; lastName: string | null }) {
  const name = [u.firstName, u.lastName].map((s) => (s ?? "").trim()).filter(Boolean).join(" ");
  return name || `Giudice ${u.seqId ?? ""}`.trim();
}

const managerAwardRoutes = new Elysia({ prefix: "/awards" })
  .use(tenantMiddleware)
  .use(requireRole("manager"))
  .get("/events/:eventId", async ({ tenantDb, params, set }) => {
    if (!isUuid(params.eventId)) {
      set.status = 422;
      return { error: "eventId must be a valid uuid" };
    }
    // Load all categories for this event
    const cats = await tenantDb
      .select()
      .from(categoriesTable)
      .where(eq(categoriesTable.eventId, params.eventId as any));

    const closedCatIds = cats.filter(c => c.status === "closed").map(c => c.id);
    const openCatIds = cats.filter(c => c.status !== "closed").map(c => c.id);
    const codeFormat = await loadModelCodeFormatSettings(tenantDb);
    const rows: AwardListRow[] = [];

    // --- Frozen awards from closed categories: source "aggregate", or "override" when the head judge changed them ---
    if (closedCatIds.length > 0) {
      const frozen = await tenantDb
        .select({
          id: awardsTable.id,
          modelId: awardsTable.modelId,
          categoryId: awardsTable.categoryId,
          categoryName: categoriesTable.name,
          categorySeqId: categoriesTable.seqId,
          totalScore: awardsTable.totalScore,
          medalLabel: awardsTable.medalLabel,
          medalRank: awardsTable.medalRank,
          source: awardsTable.source,
          issues: awardsTable.issues,
          overrideNote: awardsTable.overrideNote,
          modelName: modelsTable.name,
          code: modelsTable.code,
          displayNumber: modelsTable.displayNumber,
          teamCode: modelsTable.teamCode
        })
        .from(awardsTable)
        .leftJoin(modelsTable, eq(modelsTable.id, awardsTable.modelId))
        .innerJoin(categoriesTable, eq(categoriesTable.id, awardsTable.categoryId))
        .where(inArray(awardsTable.categoryId, closedCatIds as any));

      for (const row of frozen as any[]) {
        rows.push({
          id: row.id,
          modelId: row.modelId,
          modelName: row.modelName ?? null,
          code: formatModelCode(row.code, row.categorySeqId, row.displayNumber, codeFormat, row.teamCode) || null,
          displayNumber: row.displayNumber ?? null,
          categoryId: row.categoryId,
          categoryName: row.categoryName ?? null,
          totalScore: row.totalScore,
          medalLabel: row.medalLabel,
          medalRank: row.medalRank,
          votes: 0,
          source: row.source === "override" ? "override" : "aggregate",
          averageRank: null,
          issues: parseAwardIssues(row.issues),
          overrideNote: row.overrideNote ?? null
        });
      }
    }

    // --- Live preview for open categories (missing models are not judged, so they are left out) ---
    if (openCatIds.length > 0) {
      const models = await tenantDb
        .select({
          modelId: modelsTable.id,
          modelName: modelsTable.name,
          categoryId: modelsTable.categoryId,
          categoryName: categoriesTable.name,
          categorySeqId: categoriesTable.seqId,
          code: modelsTable.code,
          displayNumber: modelsTable.displayNumber,
          teamCode: modelsTable.teamCode
        })
        .from(modelsTable)
        .innerJoin(categoriesTable, eq(categoriesTable.id, modelsTable.categoryId))
        .where(and(inArray(categoriesTable.id, openCatIds as any), eq(modelsTable.missing, false)));

      if (models.length > 0) {
        const modelIds = models.map((model: any) => model.modelId);
        const votes = await tenantDb
          .select({
            id: votesTable.id,
            modelId: votesTable.modelId,
            judgeId: votesTable.judgeId,
            rank: votesTable.rank,
            createdAt: votesTable.createdAt
          })
          .from(votesTable)
          .where(inArray(votesTable.modelId, modelIds as any))
          .orderBy(desc(votesTable.createdAt), desc(votesTable.seq));

        const latestRankByModel = new Map<string, Map<string, number>>();
        for (const vote of votes) {
          const perModel = latestRankByModel.get(vote.modelId) ?? new Map<string, number>();
          if (!perModel.has(vote.judgeId)) {
            perModel.set(vote.judgeId, vote.rank);
          }
          latestRankByModel.set(vote.modelId, perModel);
        }

        for (const model of models as any[]) {
          const ranks = Array.from(latestRankByModel.get(model.modelId)?.values() ?? []);
          const totalVotes = ranks.length;
          const averageRank = totalVotes > 0
            ? ranks.reduce((sum: number, rank: number) => sum + Number(rank), 0) / totalVotes
            : null;
          rows.push({
            id: null,
            modelId: model.modelId,
            modelName: model.modelName ?? null,
            code: formatModelCode(model.code, model.categorySeqId, model.displayNumber, codeFormat, model.teamCode) || null,
            displayNumber: model.displayNumber ?? null,
            categoryId: model.categoryId,
            categoryName: model.categoryName ?? null,
            totalScore: null,
            medalLabel: null,
            medalRank: null,
            votes: totalVotes,
            source: "live",
            averageRank,
            issues: [], // issues are computed when the category is closed
            overrideNote: null
          });
        }
      }
    }

    return rows.sort((a, b) => (b.averageRank ?? 0) - (a.averageRank ?? 0));
  }, {
    params: t.Object({ eventId: t.String() }),
    detail: {
      summary: "Classifica premi (frozen per categorie chiuse, live per aperte)",
      description: "source: aggregate | override (categorie chiuse) | live (anteprima categorie aperte, id null). Missing esclusi.",
      tags: ["Awards"],
      security: [{ bearerAuth: [] }]
    }
  });

/** Head judge (jury_president and above): override of an award and review of a closed category. */
const headJudgeAwardRoutes = new Elysia({ prefix: "/awards" })
  .use(tenantMiddleware)
  .use(requireRole("jury_president"))
  .patch("/:awardId", async ({ tenantDb, params, body, set, user }) => {
    if (!isUuid(params.awardId)) {
      set.status = 422;
      return { error: "awardId must be a valid uuid" };
    }
    const [award] = await tenantDb
      .select()
      .from(awardsTable)
      .where(eq(awardsTable.id, params.awardId as any));

    if (!award) {
      set.status = 404;
      return { error: "Award not found" };
    }

    const [cat] = await tenantDb
      .select({ eventId: categoriesTable.eventId, status: categoriesTable.status })
      .from(categoriesTable)
      .where(eq(categoriesTable.id, award.categoryId as any));
    if (!cat) {
      set.status = 404;
      return { error: "Category not found" };
    }

    const brackets = await tenantDb
      .select()
      .from(awardBracketsTable)
      .where(eq(awardBracketsTable.eventId, cat.eventId as any));
    if (!isOverrideMedalAllowed(brackets, body)) {
      set.status = 422;
      return { error: "Medal must be None (rank 0) or a bracket of the event with the same label and rank", code: "INVALID_MEDAL" };
    }

    if (cat.status !== "closed") {
      set.status = 409;
      return { error: "Can only override awards of closed categories", code: "CATEGORY_NOT_CLOSED" };
    }

    // The overridden medal is no longer derived from the votes: issues are cleared.
    await tenantDb
      .update(awardsTable)
      .set({
        medalLabel: body.medalLabel,
        medalRank: body.medalRank,
        source: "override",
        issues: null,
        overrideNote: body.note?.trim() || null,
        overriddenBy: user!.id
      })
      .where(eq(awardsTable.id, params.awardId as any));

    return { updated: true };
  }, {
    params: t.Object({ awardId: t.String() }),
    body: t.Object({
      medalLabel: t.String({ minLength: 1, maxLength: 40 }),
      medalRank: t.Integer({ minimum: 0, maximum: 10 }),
      note: t.Optional(t.String({ maxLength: 200 }))
    }),
    detail: {
      summary: "Override manuale premio (head judge)",
      description: "medalLabel/medalRank: 'None'/0 oppure una fascia del evento (stessa label e rank), altrimenti 422 INVALID_MEDAL. Categoria aperta: 409 CATEGORY_NOT_CLOSED. Azzera le issues, source = override.",
      tags: ["Awards"],
      security: [{ bearerAuth: [] }]
    }
  })
  .get("/categories/:categoryId/review", async ({ tenantDb, params, set }) => {
    if (!isUuid(params.categoryId)) {
      set.status = 422;
      return { error: "categoryId must be a valid uuid" };
    }
    const [cat] = await tenantDb
      .select({ id: categoriesTable.id, eventId: categoriesTable.eventId, name: categoriesTable.name, status: categoriesTable.status, seqId: categoriesTable.seqId })
      .from(categoriesTable)
      .where(eq(categoriesTable.id, params.categoryId as any));
    if (!cat) {
      set.status = 404;
      return { error: "Category not found" };
    }
    if (cat.status !== "closed") {
      set.status = 409;
      return { error: "Category is not closed", code: "CATEGORY_NOT_CLOSED" };
    }

    const store = new DrizzleClosureStore(tenantDb);
    const brackets = await store.listBrackets(cat.eventId);
    const awards = await tenantDb.select().from(awardsTable).where(eq(awardsTable.categoryId, cat.id as any));
    const awardByModel = new Map(awards.map((a: any) => [a.modelId as string, a]));
    const models = await tenantDb
      .select({ id: modelsTable.id, name: modelsTable.name, code: modelsTable.code, displayNumber: modelsTable.displayNumber, teamCode: modelsTable.teamCode })
      .from(modelsTable)
      .where(and(eq(modelsTable.categoryId, cat.id as any), eq(modelsTable.missing, false)));
    const modelIds = models.map((m: any) => m.id as string);

    // Latest vote per (judge, model), newest first in the query.
    const votes = modelIds.length
      ? latestVotePerJudgeModel(await tenantDb
        .select({ judgeId: votesTable.judgeId, modelId: votesTable.modelId, rank: votesTable.rank })
        .from(votesTable)
        .where(inArray(votesTable.modelId, modelIds as any))
        .orderBy(desc(votesTable.createdAt), desc(votesTable.seq)))
      : [];

    const judgeIds = [...new Set(votes.map((v) => v.judgeId))];
    const judges = judgeIds.length
      ? await tenantDb
        .select({ id: usersTable.id, seqId: usersTable.seqId, firstName: userProfilesTable.firstName, lastName: userProfilesTable.lastName })
        .from(usersTable)
        .leftJoin(userProfilesTable, eq(userProfilesTable.userId, usersTable.id))
        .where(inArray(usersTable.id, judgeIds as any))
      : [];
    const judgeNameById = new Map((judges as any[]).map((j) => [j.id as string, judgeDisplayName(j)]));
    const codeFormat = await loadModelCodeFormatSettings(tenantDb);

    const rows = models
      .map((m: any) => {
        const award = awardByModel.get(m.id) as any;
        return {
          modelId: m.id as string,
          name: m.name as string,
          code: formatModelCode(m.code, cat.seqId, m.displayNumber, codeFormat, m.teamCode) || null,
          displayNumber: (m.displayNumber ?? null) as number | null,
          totalScore: (award?.totalScore ?? null) as number | null,
          issues: parseAwardIssues(award?.issues),
          source: award ? (award.source === "override" ? "override" : "aggregate") : null,
          overrideNote: (award?.overrideNote ?? null) as string | null,
          award: award ? { id: award.id as string, medalLabel: award.medalLabel as string, medalRank: award.medalRank as number } : null,
          votes: votes
            .filter((v) => v.modelId === m.id)
            .map((v) => ({ judgeName: judgeNameById.get(v.judgeId) ?? "Giudice", rank: v.rank }))
            .sort((a, b) => a.judgeName.localeCompare(b.judgeName))
        };
      })
      .sort((a, b) => (a.displayNumber ?? Number.MAX_SAFE_INTEGER) - (b.displayNumber ?? Number.MAX_SAFE_INTEGER));

    return {
      categoryId: cat.id,
      categoryName: cat.name,
      eventId: cat.eventId,
      brackets: brackets
        .map((b: Bracket) => ({ medalLabel: b.medalLabel, medalRank: b.medalRank, lowLimit: b.lowLimit, highLimit: b.highLimit }))
        .sort((a: Bracket, b: Bracket) => a.medalRank - b.medalRank),
      rows
    };
  }, {
    params: t.Object({ categoryId: t.String() }),
    detail: {
      summary: "Revisione premi di una categoria chiusa (head judge)",
      description: "{ categoryId, categoryName, eventId, brackets (fasce dell'evento), rows: [{ modelId, name, code, displayNumber, totalScore, issues, source, overrideNote, award: {id, medalLabel, medalRank} | null, votes: [{ judgeName, rank }] }] }. Missing esclusi. 409 CATEGORY_NOT_CLOSED se la categoria è aperta.",
      tags: ["Awards"],
      security: [{ bearerAuth: [] }]
    }
  });

const monitoringRoutes = new Elysia({ prefix: "/awards" })
  .use(tenantMiddleware)
  .use(requireRole("jury_president"))
  .get("/monitoring/:eventId", async ({ tenantDb, params, set }) => {
    if (!isUuid(params.eventId)) {
      set.status = 422;
      return { error: "eventId must be a valid uuid" };
    }
    const cats = await tenantDb
      .select({
        id: categoriesTable.id,
        eventId: categoriesTable.eventId,
        name: categoriesTable.name,
        status: categoriesTable.status,
        levelName: levelsTable.name
      })
      .from(categoriesTable)
      .leftJoin(levelsTable, eq(levelsTable.id, categoriesTable.levelId))
      .where(eq(categoriesTable.eventId, params.eventId as any));

    if (cats.length === 0) return [];
    const catIds = cats.map((c) => c.id);
    const eventId = params.eventId;
    const store = new DrizzleClosureStore(tenantDb);

    // Aggregate reads for the whole event: no query per category or per judge.
    const [models, votes, completions, assignments, presentOwnerIds] = await Promise.all([
      tenantDb
        .select({ id: modelsTable.id, categoryId: modelsTable.categoryId, ownerId: modelsTable.userId, missing: modelsTable.missing })
        .from(modelsTable)
        .where(inArray(modelsTable.categoryId, catIds as any)),
      // Distinct (judge, model) votes on the non-missing models of the event.
      tenantDb
        .selectDistinct({ judgeId: votesTable.judgeId, modelId: votesTable.modelId })
        .from(votesTable)
        .innerJoin(modelsTable, eq(modelsTable.id, votesTable.modelId))
        .where(and(inArray(modelsTable.categoryId, catIds as any), eq(modelsTable.missing, false))),
      tenantDb
        .select({ categoryId: judgeCompletionsTable.categoryId, judgeId: judgeCompletionsTable.judgeId })
        .from(judgeCompletionsTable)
        .where(inArray(judgeCompletionsTable.categoryId, catIds as any)),
      store.listEventAssignments(eventId),
      store.loadPresentOwnerIds(eventId)
    ]);

    const judgeIds = [...new Set(assignments.map((a) => a.judgeId))];
    const judgeUsers = judgeIds.length
      ? await tenantDb
        .select({ id: usersTable.id, seqId: usersTable.seqId, firstName: userProfilesTable.firstName, lastName: userProfilesTable.lastName })
        .from(usersTable)
        .leftJoin(userProfilesTable, eq(userProfilesTable.userId, usersTable.id))
        .where(inArray(usersTable.id, judgeIds as any))
      : [];
    const judgeNames = new Map((judgeUsers as any[]).map((j) => [j.id as string, judgeDisplayName(j)]));

    return buildMonitoringRows(cats, {
      models: models as any[],
      assignments,
      presentOwnerIds,
      votes: votes as any[],
      completions: completions as any[],
      judgeNames
    });
  }, {
    params: t.Object({ eventId: t.String() }),
    beforeHandle: requireVisibleSection("dashboard"),
    detail: {
      summary: "Monitoraggio live giudici per categoria",
      tags: ["Awards"],
      security: [{ bearerAuth: [] }]
    }
  })
  .get("/events/:eventId/live", async ({ tenantDb, params, set }) => {
    if (!isUuid(params.eventId)) {
      set.status = 422;
      return { error: "eventId must be a valid uuid" };
    }
    const input = await loadLiveJudgingInput(tenantDb, params.eventId);
    return buildLiveJudging({ updatedAt: new Date().toISOString(), ...input });
  }, {
    params: t.Object({ eventId: t.String() }),
    beforeHandle: requireVisibleSection("dashboard"),
    detail: {
      summary: "Andamento live giudizi dell'evento (voti, fase, medaglie proiettate o frozen)",
      description: "{ updatedAt, totals: { classes, closed, models, votesCast, votesExpected, percent, medals }, classes: [{ categoryId, name, classNumber, presentationOrder, phase (judging|reconciliation|closed), models, votesCast, votesExpected, percent (0-100), judgesTotal, judgesCompleted, discordant, medals }] }. Classi aperte: medaglie proiettate dai voti correnti (come in chiusura, missing/assenti esclusi). Classi chiuse: medaglie frozen (con override). Ordine: presentationOrder, classNumber, name.",
      tags: ["Awards"],
      security: [{ bearerAuth: [] }]
    }
  });

export const awardRoutes = new Elysia()
  .use(managerAwardRoutes)
  .use(headJudgeAwardRoutes)
  .use(monitoringRoutes);
