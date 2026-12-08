import { sql } from "drizzle-orm";
import { pgTable, uuid, text, integer, timestamp, boolean, uniqueIndex, index, serial, bigserial } from "drizzle-orm/pg-core";

export const levelsTable = pgTable("levels", {
  id: uuid("id").primaryKey(),
  name: text("name").notNull(),
  sortOrder: integer("sort_order"),
  freeToEnter: boolean("free_to_enter").default(false).notNull()
});

export const memberRolesTable = pgTable("member_roles", {
  id: uuid("id").primaryKey(),
  name: text("name").notNull(),
  price: integer("price").default(1500).notNull() // cents, per coauthor
}, (t) => ({
  // Mirrors ensureTenantSchema (dedupeMemberRoles): one role per name, case/space-insensitive.
  uniqName: uniqueIndex("ux_member_roles_name").on(sql`lower(btrim(${t.name}))`)
}));

export const eventsTable = pgTable("events", {
  id: uuid("id").primaryKey(),
  name: text("name").notNull(),
  status: text("status").default("accepted").notNull(),
  startDate: text("start_date"),
  endDate: text("end_date")
});

export const categoriesTable = pgTable("categories", {
  id: uuid("id").primaryKey(),
  eventId: uuid("event_id").notNull(),
  name: text("name").notNull(),
  status: text("status").default("open").notNull(),
  seqId: serial("seq_id").notNull(),
  classNumber: text("class_number"),
  levelId: uuid("level_id"),
  classGroup: text("class_group"),
  presentationOrder: integer("presentation_order"),
  outOfCompetition: boolean("out_of_competition").default(false).notNull(),
  /** Models enrolled in a free category cost nothing (coauthors included). */
  freeToEnter: boolean("free_to_enter").default(false).notNull()
}, (t) => ({
  byEvent: index("ix_categories_event_id").on(t.eventId)
}));

export const eventCampaignsTable = pgTable("event_campaigns", {
  id: uuid("id").primaryKey(),
  eventId: uuid("event_id").notNull(),
  name: text("name").notNull(),
  enrollmentOpenDate: text("enrollment_open_date"),
  enrollmentCloseDate: text("enrollment_close_date")
});

export const registrationsTable = pgTable("registrations", {
  id: uuid("id").primaryKey(),
  userId: uuid("user_id").notNull(),
  eventId: uuid("event_id").notNull(),
  modelId: uuid("model_id"),
  categoryId: uuid("category_id"),
  status: text("status").notNull(),
  checkedIn: boolean("checked_in").default(false).notNull(),
  absent: boolean("absent").default(false).notNull()
}, (t) => ({
  byUser: index("ix_registrations_user_id").on(t.userId),
  byEvent: index("ix_registrations_event_id").on(t.eventId),
  byModel: index("ix_registrations_model_id").on(t.modelId)
}));

export const modelsTable = pgTable("models", {
  id: uuid("id").primaryKey(),
  userId: uuid("user_id").notNull(),
  categoryId: uuid("category_id").notNull(),
  levelId: uuid("level_id").notNull(),
  name: text("name").notNull(),
  description: text("description"),
  code: integer("code"),
  imageUrl: text("image_url"),
  isTeam: boolean("is_team").default(false).notNull(),
  displayNumber: integer("display_number"),
  teamId: uuid("team_id"),
  teamCode: text("team_code"), // <participant number>T<n>, team models only
  notes: text("notes"),
  internalNotes: text("internal_notes"),
  /** Manager flag: the model is absent from the judging. Hidden from judges, not expected to be voted, no award row. */
  missing: boolean("missing").default(false).notNull()
}, (t) => ({
  uniqCode: uniqueIndex("ux_models_code").on(t.code),
  uniqTeamCode: uniqueIndex("ux_models_team_code").on(t.teamCode),
  byCategory: index("ix_models_category_id").on(t.categoryId),
  byUser: index("ix_models_user_id").on(t.userId)
}));

export const modelTeamMembersTable = pgTable("model_team_members", {
  id: uuid("id").primaryKey(),
  modelId: uuid("model_id").notNull(),
  name: text("name").notNull(),
  surname: text("surname").notNull(),
  role: text("role").notNull(),
  roleId: uuid("role_id"),
  email: text("email")
}, (t) => ({
  byModel: index("ix_model_team_members_model_id").on(t.modelId)
}));

export const modelImagesTable = pgTable("model_images", {
  id: uuid("id").primaryKey(),
  modelId: uuid("model_id").notNull(),
  url: text("url").notNull()
}, (t) => ({
  byModel: index("ix_model_images_model_id").on(t.modelId)
}));

export const votesTable = pgTable("votes", {
  id: uuid("id").primaryKey(),
  judgeId: uuid("judge_id").notNull(),
  modelId: uuid("model_id").notNull(),
  rank: integer("rank").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  // Monotonic tiebreaker: "latest vote" = ORDER BY created_at DESC, seq DESC (votes are append-only)
  seq: bigserial("seq", { mode: "number" }).notNull()
}, (t) => ({
  byJudgeModel: index("ix_votes_judge_model").on(t.judgeId, t.modelId),
  byModelCreatedAt: index("ix_votes_model_created_at").on(t.modelId, t.createdAt)
}));

export const judgeAssignmentsTable = pgTable("judge_assignments", {
  id: uuid("id").primaryKey(),
  eventId: uuid("event_id").notNull(),
  judgeId: uuid("judge_id").notNull(),
  // null = the whole event; otherwise one row per (judge, category)
  categoryId: uuid("category_id"),
  // stand-in judge of categoryId (only meaningful with a category)
  standingIn: boolean("standing_in").notNull().default(false)
}, (t) => ({
  uniq: uniqueIndex("ux_judge_assignment").on(
    t.eventId, t.judgeId, sql`coalesce(${t.categoryId}, '00000000-0000-0000-0000-000000000000'::uuid)`
  )
}));

export const paymentsTable = pgTable("payments", {
  id: uuid("id").primaryKey(),
  registrationId: uuid("registration_id").notNull(),
  amount: integer("amount").notNull(),
  status: text("status").notNull(),
  providerRef: text("provider_ref"),
  createdAt: timestamp("created_at").defaultNow()
}, (t) => ({
  byRegistration: index("ix_payments_registration_id").on(t.registrationId)
}));

export const sponsorsTable = pgTable("sponsors", {
  id: uuid("id").primaryKey(),
  eventId: uuid("event_id").notNull(),
  name: text("name").notNull(),
  logoUrl: text("logo_url"),
  websiteUrl: text("website_url"),
  description: text("description"),
  tier: text("tier").default("bronze").notNull()
});

export const specialMentionsTable = pgTable("special_mentions", {
  id: uuid("id").primaryKey(),
  eventId: uuid("event_id").notNull(),
  modelId: uuid("model_id").notNull(),
  title: text("title").notNull(),
  description: text("description"),
  awardedBy: uuid("awarded_by").notNull(),
  createdAt: timestamp("created_at").defaultNow()
}, (t) => ({
  byEvent: index("ix_special_mentions_event_id").on(t.eventId)
}));

export const modificationRequestsTable = pgTable("modification_requests", {
  id: uuid("id").primaryKey(),
  modelId: uuid("model_id").notNull(),
  judgeId: uuid("judge_id").notNull(),
  reason: text("reason").notNull(),
  suggestedCategoryId: uuid("suggested_category_id"),
  status: text("status").default("pending").notNull(),
  createdAt: timestamp("created_at").defaultNow()
});

export const settingsTable = pgTable("settings", {
  key: text("key").primaryKey(),
  value: text("value").notNull(),
  updatedAt: timestamp("updated_at").defaultNow()
});

export const teamsTable = pgTable(
  "teams",
  {
    id: uuid("id").primaryKey(),
    userId: uuid("user_id").notNull(),
    name: text("name").notNull(),
    displayNumber: text("display_number").notNull(),
    categoryId: uuid("category_id").notNull(),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (t) => ({
    uniqDisplayNumber: uniqueIndex("ux_teams_display_number").on(t.displayNumber),
  })
);

export const teamMatesTable = pgTable("team_mates", {
  id: uuid("id").primaryKey(),
  teamId: uuid("team_id").notNull(),
  name: text("name").notNull(),
  surname: text("surname").notNull(),
  role: text("role").notNull(),
  email: text("email"),
}, (t) => ({
  byTeam: index("ix_team_mates_team_id").on(t.teamId)
}));

export const awardBracketsTable = pgTable("award_brackets", {
  id: uuid("id").primaryKey(),
  eventId: uuid("event_id").notNull(),
  medalLabel: text("medal_label").notNull(),   // "None", "Highly Commended", "Bronze", "Silver", "Gold"
  medalRank: integer("medal_rank").notNull(),  // 0,1,2,3,4 (for ordering)
  lowLimit: integer("low_limit").notNull(),
  highLimit: integer("high_limit").notNull(),
  createdAt: timestamp("created_at").defaultNow()
});

export const judgeCompletionsTable = pgTable("judge_completions", {
  id: uuid("id").primaryKey(),
  judgeId: uuid("judge_id").notNull(),
  categoryId: uuid("category_id").notNull(),
  completedAt: timestamp("completed_at").defaultNow()
}, (table) => ({
  uxJudgeCategory: uniqueIndex("ux_judge_completions").on(table.judgeId, table.categoryId)
}));

export const awardsTable = pgTable("awards", {
  id: uuid("id").primaryKey(),
  categoryId: uuid("category_id").notNull(),
  modelId: uuid("model_id").notNull(),
  totalScore: integer("total_score").notNull(),
  medalLabel: text("medal_label").notNull(),
  medalRank: integer("medal_rank").notNull(),
  source: text("source").notNull().default("aggregate"),  // 'aggregate' | 'override'
  issues: text("issues"),  // JSON array of issue codes (PARTIAL_VOTES, DISCORDANT_VOTES); null when none
  overrideNote: text("override_note"), // head judge note of an override (max 200 chars)
  overriddenBy: uuid("overridden_by"), // user id of the head judge who overrode the award
  frozenAt: timestamp("frozen_at").defaultNow()
}, (table) => ({
  uxCategoryModel: uniqueIndex("ux_awards_category_model").on(table.categoryId, table.modelId)
}));

/** Special awards catalogue of an event (e.g. "Best Of Show"). */
export const honorsTable = pgTable("honors", {
  id: uuid("id").primaryKey(),
  eventId: uuid("event_id").notNull(),
  code: text("code").notNull(),   // max 20 chars, validated by the API
  name: text("name").notNull(),   // max 120 chars, validated by the API
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow()
}, (table) => ({
  uxEventCode: uniqueIndex("ux_honors_event_code").on(table.eventId, sql`lower(${table.code})`)
}));

/** One assignment per honor (honorId unique). modelId null = the whole display. */
export const honorAssignmentsTable = pgTable("honor_assignments", {
  id: uuid("id").primaryKey(),
  honorId: uuid("honor_id").notNull(),
  categoryId: uuid("category_id").notNull(),
  displayNumber: integer("display_number").notNull(),
  modelId: uuid("model_id"),
  assignedBy: uuid("assigned_by").notNull(),
  createdAt: timestamp("created_at").defaultNow()
}, (table) => ({
  uxHonor: uniqueIndex("ux_honor_assignments_honor").on(table.honorId)
}));

/** Previous contest results, imported from CSV (replaced as a whole). Used for the level-up rules. */
export const previousResultsTable = pgTable("previous_results", {
  id: uuid("id").primaryKey(),
  email: text("email"),
  firstName: text("first_name"),
  lastName: text("last_name"),
  levelName: text("level_name").notNull(),
  medalRank: integer("medal_rank").notNull(),
  year: integer("year"),
  importedAt: timestamp("imported_at").defaultNow().notNull()
});

/** Academy painting courses (public registration, no login). */
export const academyCoursesTable = pgTable("academy_courses", {
  id: uuid("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description"),
  startDate: text("start_date"),
  endDate: text("end_date"),
  location: text("location"),
  maxSeats: integer("max_seats").notNull(),
  /** Contest event the course grants free access to (base fee waived). */
  eventId: uuid("event_id"),
  active: boolean("active").default(true).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull()
});

export const courseRegistrationsTable = pgTable("course_registrations", {
  id: uuid("id").primaryKey(),
  courseId: uuid("course_id").notNull(),
  userId: uuid("user_id").notNull(),
  phone: text("phone"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull()
}, (t) => ({
  uxCourseUser: uniqueIndex("ux_course_registrations_course_user").on(t.courseId, t.userId),
  byCourse: index("ix_course_registrations_course_id").on(t.courseId)
}));

/** Users pre-enrolled in a contest through an academy course: their base fee is waived there. */
export const academyParticipantsTable = pgTable("academy_participants", {
  userId: uuid("user_id").notNull(),
  eventId: uuid("event_id").notNull(),
  courseId: uuid("course_id").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull()
}, (t) => ({
  uxUserEvent: uniqueIndex("ux_academy_participants_user_event").on(t.userId, t.eventId)
}));
