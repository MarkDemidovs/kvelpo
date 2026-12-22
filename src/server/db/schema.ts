import {
  index,
  pgTableCreator,
  primaryKey,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";

export const createTable = pgTableCreator(
  (name) => `kvelpo_${name}`,
);

/* -------------------------
   TABLES
------------------------- */

export const profiles = createTable("profile", (d) => ({
  id: d.integer().primaryKey().generatedByDefaultAsIdentity(),
  clerkUserId: d.varchar({ length: 256 }).notNull().unique(),
  fullName: d.varchar({ length: 256 }),
  bio: d.text(),
  avatarUrl: d.varchar({ length: 512 }),
  isPublic: d.boolean().notNull().default(true),
  link1: d.varchar({ length: 512 }),
  link2: d.varchar({ length: 512 }),
  link3: d.varchar({ length: 512 }),
  membership: d.varchar({ length: 16 }).notNull().default("free"),
  stripeCustomerId: d.varchar({ length: 256 }),
  stripeSubscriptionId: d.varchar({ length: 256 }),
  subscriptionStartDate: d.timestamp({ withTimezone: true }),
  subscriptionEndDate: d.timestamp({ withTimezone: true }),
  // Set when an admin bans the user: their projects and profile are hidden
  // from everyone but admins, and Clerk blocks them from signing in.
  bannedAt: d.timestamp({ withTimezone: true }),
  bannedReason: d.text(),
  skills: d.jsonb().notNull().default([]),
  // When true, project owners see "Someone with <skill> skills" instead of this
  // person's name in their project's viewer list.
  browsePrivately: d.boolean().notNull().default(false),
  createdAt: d
    .timestamp({ withTimezone: true })
    .$defaultFn(() => new Date())
    .notNull(),
  updatedAt: d
    .timestamp({ withTimezone: true })
    .$onUpdate(() => new Date()),
}), (t) => [
  index("profile_clerk_user_id_idx").on(t.clerkUserId),
  index("is_public_idx").on(t.isPublic),
]);

// One entry in a user's LinkedIn-style experience timeline. Dates are stored
// as the first day of the month (month precision); a null endDate means the
// position is current.
export const experiences = createTable("experience", (d) => ({
  id: d.integer().primaryKey().generatedByDefaultAsIdentity(),
  clerkUserId: d.varchar({ length: 256 }).notNull(),
  title: d.varchar({ length: 256 }).notNull(),
  organization: d.varchar({ length: 256 }).notNull(),
  location: d.varchar({ length: 256 }),
  startDate: d.date({ mode: "string" }).notNull(),
  endDate: d.date({ mode: "string" }),
  description: d.text(),
  createdAt: d
    .timestamp({ withTimezone: true })
    .$defaultFn(() => new Date())
    .notNull(),
  updatedAt: d
    .timestamp({ withTimezone: true })
    .$onUpdate(() => new Date()),
}), (t) => [
  index("experiences_clerk_user_id_idx").on(t.clerkUserId),
]);

// A user's report of a project or profile, reviewed on /admin/reports.
// targetId is the project ID (as text) or the reported user's Clerk ID.
export const reports = createTable("report", (d) => ({
  id: d.integer().primaryKey().generatedByDefaultAsIdentity(),
  // Null for a report from someone who isn't signed in.
  reporterClerkUserId: d.varchar({ length: 256 }),
  // Optional, from signed-out reporters only: to confirm receipt and tell the outcome. Deleted once resolved.
  reporterEmail: d.varchar({ length: 320 }),
  // Salted hash of the signed-out reporter's IP, only to rate-limit spam.
  ipHash: d.varchar({ length: 64 }),
  targetType: d.varchar({ length: 16 }).notNull(),
  targetId: d.varchar({ length: 256 }).notNull(),
  reason: d.varchar({ length: 32 }).notNull(),
  details: d.text(),
  status: d.varchar({ length: 16 }).notNull().default("open"),
  createdAt: d
    .timestamp({ withTimezone: true })
    .$defaultFn(() => new Date())
    .notNull(),
  resolvedAt: d.timestamp({ withTimezone: true }),
  resolvedBy: d.varchar({ length: 256 }),
}), (t) => [
  index("reports_status_idx").on(t.status),
  index("reports_reporter_idx").on(t.reporterClerkUserId),
  index("reports_ip_idx").on(t.ipHash),
  index("reports_target_idx").on(t.targetType, t.targetId),
]);

// A message sent through the /support contact form, read on /admin/support.
// Signed-out visitors can write in too (clerkUserId null); ipHash is a salted
// hash used only for rate limiting, never the raw IP.
export const supportMessages = createTable("support_message", (d) => ({
  id: d.integer().primaryKey().generatedByDefaultAsIdentity(),
  clerkUserId: d.varchar({ length: 256 }),
  name: d.varchar({ length: 256 }),
  email: d.varchar({ length: 320 }).notNull(),
  topic: d.varchar({ length: 32 }).notNull(),
  message: d.text().notNull(),
  ipHash: d.varchar({ length: 64 }),
  status: d.varchar({ length: 16 }).notNull().default("open"),
  createdAt: d
    .timestamp({ withTimezone: true })
    .$defaultFn(() => new Date())
    .notNull(),
  resolvedAt: d.timestamp({ withTimezone: true }),
  resolvedBy: d.varchar({ length: 256 }),
}), (t) => [
  index("support_messages_status_idx").on(t.status),
  index("support_messages_user_idx").on(t.clerkUserId),
  index("support_messages_ip_idx").on(t.ipHash),
]);

// Audit log of admin actions (edit/delete/warn/ban/unban), shown on /admin.
// projectName is copied in because deleted projects can't be looked up later.
export const moderationActions = createTable("moderation_action", (d) => ({
  id: d.integer().primaryKey().generatedByDefaultAsIdentity(),
  adminClerkUserId: d.varchar({ length: 256 }).notNull(),
  action: d.varchar({ length: 16 }).notNull(),
  targetClerkUserId: d.varchar({ length: 256 }),
  projectId: d.integer(),
  projectName: d.varchar({ length: 256 }),
  reason: d.text(),
  createdAt: d
    .timestamp({ withTimezone: true })
    .$defaultFn(() => new Date())
    .notNull(),
}), (t) => [
  index("moderation_actions_created_at_idx").on(t.createdAt),
  index("moderation_actions_target_idx").on(t.targetClerkUserId),
]);

export const userConsent = createTable("user_consent", (d) => ({
  userId: d.varchar({ length: 256 }).primaryKey(),
  termsVersion: d.integer().notNull().default(1),
  privacyVersion: d.integer().notNull().default(1),
  acceptedAt: d
    .timestamp({ withTimezone: true })
    .$defaultFn(() => new Date())
    .notNull(),
  // When they confirmed they are 16 or older, and whether they said they are 18 or older.
  ageConfirmedAt: d.timestamp({ withTimezone: true }),
  isAdult: d.boolean().notNull().default(false),
}));

export const projects = createTable("project", (d) => ({
  id: d.integer().primaryKey().generatedByDefaultAsIdentity(),
  clerkUserId: d.varchar({ length: 256 }).notNull(),
  name: d.varchar({ length: 256 }).notNull(),
  description: d.text(),
  isPublic: d.boolean().notNull().default(true),
  tags: d.jsonb().notNull().default([]),
  // One of PROJECT_CATEGORIES (src/lib/categories.ts); null for projects posted before categories existed.
  category: d.varchar({ length: 32 }),
  // Saved but not posted yet: hidden from everyone except the owner.
  isDraft: d.boolean().notNull().default(false),
  // Pushed to the top of Explore (with a "Featured" label) until this time.
  boostedUntil: d.timestamp({ withTimezone: true }),
  // The cover's stripes (src/lib/cover.ts); null means a look worked out from the id.
  coverShape: d.varchar({ length: 16 }),
  coverBackground: d.varchar({ length: 16 }),
  createdAt: d
    .timestamp({ withTimezone: true })
    .$defaultFn(() => new Date())
    .notNull(),
  updatedAt: d
    .timestamp({ withTimezone: true })
    .$onUpdate(() => new Date()),
}), (t) => [
  index("projects_clerk_user_id_idx").on(t.clerkUserId),
  index("name_idx").on(t.name),
  index("projects_is_public_idx").on(t.isPublic),
  index("projects_boosted_until_idx").on(t.boostedUntil),
  index("projects_category_idx").on(t.category),
]);

export const projectRolesNeeded = createTable("project_role_needed", (d) => ({
  id: d.integer().primaryKey().generatedByDefaultAsIdentity(),
  projectId: d.integer().notNull().references(() => projects.id, { onDelete: "cascade" }),
  title: d.varchar({ length: 256 }).notNull(),
  description: d.text(),
  slotsNeeded: d.integer().notNull().default(1),
  createdAt: d
    .timestamp({ withTimezone: true })
    .$defaultFn(() => new Date())
    .notNull(),
}), (t) => [
  index("project_roles_needed_project_id_idx").on(t.projectId),
]);

export const applications = createTable("application", (d) => ({
  id: d.integer().primaryKey().generatedByDefaultAsIdentity(),
  clerkUserId: d.varchar({ length: 256 }).notNull(),
  projectRoleNeededId: d.integer().notNull()
    .references(() => projectRolesNeeded.id, { onDelete: "cascade" }),
  status: d.varchar({ length: 50 }).notNull().default("pending"),
  message: d.text(),
  createdAt: d
    .timestamp({ withTimezone: true })
    .$defaultFn(() => new Date())
    .notNull(),
  updatedAt: d
    .timestamp({ withTimezone: true })
    .$onUpdate(() => new Date()),
}), (t) => [
  index("applications_clerk_user_id_idx").on(t.clerkUserId),
  index("project_role_needed_id_idx").on(t.projectRoleNeededId),
  index("status_idx").on(t.status),
]);

export const projectMembers = createTable("project_member", (d) => ({
  id: d.integer().primaryKey().generatedByDefaultAsIdentity(),
  projectId: d.integer().notNull()
    .references(() => projects.id, { onDelete: "cascade" }),
  clerkUserId: d.varchar({ length: 256 }).notNull(),
  role: d.varchar({ length: 50 }).notNull().default("member"),
  joinedAt: d
    .timestamp({ withTimezone: true })
    .$defaultFn(() => new Date())
    .notNull(),
  // How they got in: "application" | "invite" | "link" (null for rows from before this existed).
  joinedVia: d.varchar({ length: 16 }),
  // Set when they are no longer in the team chat. removalKind says why:
  // "left" (their choice), "chat" (removed from chat only) or "project" (removed from both).
  removedAt: d.timestamp({ withTimezone: true }),
  removalKind: d.varchar({ length: 8 }),
}), (t) => [
  index("project_members_project_id_idx").on(t.projectId),
  index("project_members_clerk_user_id_idx").on(t.clerkUserId),
]);

export const notifications = createTable("notification", (d) => ({
  id: d.integer().primaryKey().generatedByDefaultAsIdentity(),
  clerkUserId: d.varchar({ length: 256 }).notNull(),
  projectId: d.integer().references(() => projects.id, { onDelete: "cascade" }),
  type: d.varchar({ length: 100 }).notNull(),
  message: d.text().notNull(),
  // Set for application notifications so the inbox can offer Review / Decline inline.
  applicationId: d.integer(),
  // Who the notification is about (e.g. the applicant); not shown when they browse privately.
  actorClerkUserId: d.varchar({ length: 256 }),
  isRead: d.boolean().notNull().default(false),
  createdAt: d
    .timestamp({ withTimezone: true })
    .$defaultFn(() => new Date())
    .notNull(),
}), (t) => [
  index("notifications_clerk_user_id_idx").on(t.clerkUserId),
  index("is_read_idx").on(t.isRead),
]);

export const messages = createTable("message", (d) => ({
  id: d.integer().primaryKey().generatedByDefaultAsIdentity(),
  projectId: d.integer().notNull()
    .references(() => projects.id, { onDelete: "cascade" }),
  clerkUserId: d.varchar({ length: 256 }).notNull(),
  message: d.text().notNull(),
  createdAt: d
    .timestamp({ withTimezone: true })
    .$defaultFn(() => new Date())
    .notNull(),
}), (t) => [
  index("messages_project_id_idx").on(t.projectId),
  index("messages_clerk_user_id_idx").on(t.clerkUserId),
  index("messages_created_at_idx").on(t.createdAt),
]);

/** One row per signed-in viewer per project per day. Owners' own views are not recorded. */
export const projectViews = createTable("project_view", (d) => ({
  id: d.integer().primaryKey().generatedByDefaultAsIdentity(),
  projectId: d.integer().notNull()
    .references(() => projects.id, { onDelete: "cascade" }),
  viewerClerkUserId: d.varchar({ length: 256 }).notNull(),
  viewedOn: d.date().notNull(),
  // Viewer had "browse privately" on: the owner only sees viewerSkill, not who it was.
  isPrivate: d.boolean().notNull().default(false),
  viewerSkill: d.varchar({ length: 128 }),
  createdAt: d
    .timestamp({ withTimezone: true })
    .$defaultFn(() => new Date())
    .notNull(),
}), (t) => [
  uniqueIndex("project_view_unique_idx").on(t.projectId, t.viewerClerkUserId, t.viewedOn),
  index("project_view_project_idx").on(t.projectId, t.viewedOn),
  index("project_view_viewer_idx").on(t.viewerClerkUserId),
]);

/** Anonymous page-view counters for the admin analytics page. No user id, IP or cookie is stored. */
export const pageviewDaily = createTable("pageview_daily", (d) => ({
  id: d.integer().primaryKey().generatedByDefaultAsIdentity(),
  day: d.date().notNull(),
  path: d.varchar({ length: 256 }).notNull(),
  // Host of the referring site; empty for direct visits and links within kvelpo.
  referrer: d.varchar({ length: 128 }).notNull().default(""),
  views: d.integer().notNull().default(0),
}), (t) => [
  uniqueIndex("pageview_daily_unique_idx").on(t.day, t.path, t.referrer),
  index("pageview_daily_day_idx").on(t.day),
]);

/** One row per paid Boost Checkout session: makes the webhook idempotent and keeps a purchase history. */
export const boostPurchases = createTable("boost_purchase", (d) => ({
  id: d.integer().primaryKey().generatedByDefaultAsIdentity(),
  stripeSessionId: d.varchar({ length: 256 }).notNull(),
  // No FK on purpose: the record outlives the project it was bought for.
  projectId: d.integer().notNull(),
  clerkUserId: d.varchar({ length: 256 }).notNull(),
  amountTotal: d.integer(),
  currency: d.varchar({ length: 8 }),
  boostedUntil: d.timestamp({ withTimezone: true }).notNull(),
  createdAt: d
    .timestamp({ withTimezone: true })
    .$defaultFn(() => new Date())
    .notNull(),
}), (t) => [
  uniqueIndex("boost_purchase_session_idx").on(t.stripeSessionId),
  index("boost_purchase_user_idx").on(t.clerkUserId),
]);

/**
 * A Pro subscription the buyer withdrew from within the 14-day period (the
 * "Withdraw from contract" button). Kept as an accounting record: when the
 * account is deleted it is disconnected from the person, not removed.
 */
export const withdrawals = createTable("withdrawal", (d) => ({
  id: d.integer().primaryKey().generatedByDefaultAsIdentity(),
  clerkUserId: d.varchar({ length: 256 }).notNull(),
  stripeSubscriptionId: d.varchar({ length: 256 }).notNull(),
  // Null when nothing was left to refund, or while the refund is still being issued.
  stripeRefundId: d.varchar({ length: 256 }),
  amountPaid: d.integer().notNull(),
  amountRefunded: d.integer().notNull().default(0),
  currency: d.varchar({ length: 8 }).notNull(),
  // "completed" once the subscription is ended and the refund issued; "refund_failed" needs a manual refund.
  status: d.varchar({ length: 32 }).notNull().default("pending"),
  createdAt: d
    .timestamp({ withTimezone: true })
    .$defaultFn(() => new Date())
    .notNull(),
}), (t) => [
  uniqueIndex("withdrawal_subscription_idx").on(t.stripeSubscriptionId),
  index("withdrawal_user_idx").on(t.clerkUserId),
]);

/** A direct-message conversation between two people. userA is always the smaller Clerk id. */
export const dmThreads = createTable("dm_thread", (d) => ({
  id: d.integer().primaryKey().generatedByDefaultAsIdentity(),
  userA: d.varchar({ length: 256 }).notNull(),
  userB: d.varchar({ length: 256 }).notNull(),
  lastMessageAt: d.timestamp({ withTimezone: true }),
  userALastReadAt: d.timestamp({ withTimezone: true }),
  userBLastReadAt: d.timestamp({ withTimezone: true }),
  createdAt: d
    .timestamp({ withTimezone: true })
    .$defaultFn(() => new Date())
    .notNull(),
}), (t) => [
  uniqueIndex("dm_thread_pair_idx").on(t.userA, t.userB),
  index("dm_thread_user_a_idx").on(t.userA),
  index("dm_thread_user_b_idx").on(t.userB),
]);

export const dmMessages = createTable("dm_message", (d) => ({
  id: d.integer().primaryKey().generatedByDefaultAsIdentity(),
  threadId: d.integer().notNull()
    .references(() => dmThreads.id, { onDelete: "cascade" }),
  senderClerkUserId: d.varchar({ length: 256 }).notNull(),
  message: d.text().notNull(),
  createdAt: d
    .timestamp({ withTimezone: true })
    .$defaultFn(() => new Date())
    .notNull(),
}), (t) => [
  index("dm_message_thread_idx").on(t.threadId, t.createdAt),
]);

/** Team-chat settings of a project. No row means the defaults (chat named after the project). */
export const chatSettings = createTable("chat_settings", (d) => ({
  projectId: d.integer().primaryKey()
    .references(() => projects.id, { onDelete: "cascade" }),
  chatName: d.varchar({ length: 60 }),
  description: d.text(),
  inviteCode: d.varchar({ length: 64 }),
  inviteApproval: d.boolean().notNull().default(true),
}), (t) => [
  uniqueIndex("chat_settings_invite_code_idx").on(t.inviteCode),
]);

/** One person's own settings for one team chat. */
export const chatPreferences = createTable("chat_preference", (d) => ({
  projectId: d.integer().notNull()
    .references(() => projects.id, { onDelete: "cascade" }),
  clerkUserId: d.varchar({ length: 256 }).notNull(),
  muted: d.boolean().notNull().default(false),
  // "all" | "mentions" | "none"
  notifyFor: d.varchar({ length: 8 }).notNull().default("all"),
  lastReadAt: d.timestamp({ withTimezone: true }),
}), (t) => [
  primaryKey({ columns: [t.projectId, t.clerkUserId] }),
  index("chat_preference_user_idx").on(t.clerkUserId),
]);

/**
 * A pending way into a project team: an "invite" from an owner or admin, or a
 * "request" from someone who opened the invite link. Answering it deletes the row.
 */
export const chatInvites = createTable("chat_invite", (d) => ({
  id: d.integer().primaryKey().generatedByDefaultAsIdentity(),
  projectId: d.integer().notNull()
    .references(() => projects.id, { onDelete: "cascade" }),
  // The person who would join.
  clerkUserId: d.varchar({ length: 256 }).notNull(),
  invitedByClerkUserId: d.varchar({ length: 256 }),
  kind: d.varchar({ length: 8 }).notNull(),
  // The open role an invite fills when accepted, if one was chosen.
  roleId: d.integer().references(() => projectRolesNeeded.id, { onDelete: "set null" }),
  createdAt: d
    .timestamp({ withTimezone: true })
    .$defaultFn(() => new Date())
    .notNull(),
  sentAt: d
    .timestamp({ withTimezone: true })
    .$defaultFn(() => new Date())
    .notNull(),
}), (t) => [
  uniqueIndex("chat_invite_unique_idx").on(t.projectId, t.clerkUserId),
  index("chat_invite_user_idx").on(t.clerkUserId),
]);

/** When someone last had Messages open, for the online dot. */
export const presence = createTable("presence", (d) => ({
  clerkUserId: d.varchar({ length: 256 }).primaryKey(),
  lastSeenAt: d.timestamp({ withTimezone: true }).notNull(),
}));

/* -------------------------
   RELATIONS
------------------------- */

export const profilesRelations = relations(profiles, ({ many }) => ({
  projects: many(projects),
}));

export const projectsRelations = relations(projects, ({ one, many }) => ({
  profile: one(profiles, {
    fields: [projects.clerkUserId],
    references: [profiles.clerkUserId],
  }),
  rolesNeeded: many(projectRolesNeeded),
  members: many(projectMembers),
  messages: many(messages),
  notifications: many(notifications),
}));

export const projectRolesNeededRelations = relations(
  projectRolesNeeded,
  ({ one }) => ({
    project: one(projects, {
      fields: [projectRolesNeeded.projectId],
      references: [projects.id],
    }),
  }),
);

export const applicationsRelations = relations(applications, ({ one }) => ({
  role: one(projectRolesNeeded, {
    fields: [applications.projectRoleNeededId],
    references: [projectRolesNeeded.id],
  }),
}));

export const projectMembersRelations = relations(
  projectMembers,
  ({ one }) => ({
    project: one(projects, {
      fields: [projectMembers.projectId],
      references: [projects.id],
    }),
  }),
);

export const notificationsRelations = relations(
  notifications,
  ({ one }) => ({
    project: one(projects, {
      fields: [notifications.projectId],
      references: [projects.id],
    }),
  }),
);

export const messagesRelations = relations(messages, ({ one }) => ({
  project: one(projects, {
    fields: [messages.projectId],
    references: [projects.id],
  }),
}));