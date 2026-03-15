import {
  pgTable,
  text,
  timestamp,
  boolean,
  integer,
  serial,
  varchar,
} from "drizzle-orm/pg-core";

// ─── Users ─────────────────────────────────────────────────────
export const users = pgTable("users", {
  id: text("id").primaryKey(), // UUID like UM-XXXXXX
  displayName: varchar("display_name", { length: 50 }).notNull(),
  email: varchar("email", { length: 255 }),
  passwordHash: text("password_hash"),
  bio: text("bio"),
  isAnonymous: boolean("is_anonymous").default(false),
  isBanned: boolean("is_banned").default(false),
  isAdmin: boolean("is_admin").default(false),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// ─── Posts ──────────────────────────────────────────────────────
export const posts = pgTable("posts", {
  id: serial("id").primaryKey(),
  userId: text("user_id")
    .references(() => users.id, { onDelete: "cascade" })
    .notNull(),
  title: varchar("title", { length: 200 }).notNull(),
  content: text("content").notNull(),
  moodTag: varchar("mood_tag", { length: 30 }).notNull(),
  supportCount: integer("support_count").default(0),
  commentCount: integer("comment_count").default(0),
  isKindness: boolean("is_kindness").default(false),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// ─── Reactions ──────────────────────────────────────────────────
export const reactions = pgTable("reactions", {
  id: serial("id").primaryKey(),
  postId: integer("post_id")
    .references(() => posts.id, { onDelete: "cascade" })
    .notNull(),
  userId: text("user_id")
    .references(() => users.id, { onDelete: "cascade" })
    .notNull(),
  type: varchar("type", { length: 30 }).notNull(), // 'heart', 'support', 'hope'
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// ─── Comments ───────────────────────────────────────────────────
export const comments = pgTable("comments", {
  id: serial("id").primaryKey(),
  postId: integer("post_id")
    .references(() => posts.id, { onDelete: "cascade" })
    .notNull(),
  userId: text("user_id")
    .references(() => users.id, { onDelete: "cascade" })
    .notNull(),
  content: text("content").notNull(),
  parentId: integer("parent_id"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// ─── Direct Messages ───────────────────────────────────────────
export const directMessages = pgTable("direct_messages", {
  id: serial("id").primaryKey(),
  senderId: text("sender_id")
    .references(() => users.id, { onDelete: "cascade" })
    .notNull(),
  receiverId: text("receiver_id")
    .references(() => users.id, { onDelete: "cascade" })
    .notNull(),
  message: text("message").notNull(),
  isRead: boolean("is_read").default(false),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// ─── Message Requests ──────────────────────────────────────────
export const messageRequests = pgTable("message_requests", {
  id: serial("id").primaryKey(),
  senderId: text("sender_id")
    .references(() => users.id, { onDelete: "cascade" })
    .notNull(),
  receiverId: text("receiver_id")
    .references(() => users.id, { onDelete: "cascade" })
    .notNull(),
  status: varchar("status", { length: 20 }).default("pending").notNull(), // pending, accepted, rejected
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// ─── Reports ────────────────────────────────────────────────────
export const reports = pgTable("reports", {
  id: serial("id").primaryKey(),
  reporterId: text("reporter_id")
    .references(() => users.id, { onDelete: "cascade" })
    .notNull(),
  targetId: text("target_id").notNull(), // user ID or post/comment ID as string
  targetType: varchar("target_type", { length: 20 }).notNull(), // 'post', 'comment', 'user', 'message'
  reason: text("reason").notNull(),
  status: varchar("status", { length: 20 }).default("pending").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// ─── Moderation Logs ────────────────────────────────────────────
export const moderationLogs = pgTable("moderation_logs", {
  id: serial("id").primaryKey(),
  adminId: text("admin_id")
    .references(() => users.id, { onDelete: "cascade" })
    .notNull(),
  action: varchar("action", { length: 50 }).notNull(),
  targetId: text("target_id").notNull(),
  targetType: varchar("target_type", { length: 20 }).notNull(),
  reason: text("reason"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// ─── Encouragements ────────────────────────────────────────────
export const encouragements = pgTable("encouragements", {
  id: serial("id").primaryKey(),
  quote: text("quote").notNull(),
  author: varchar("author", { length: 100 }),
});

// ─── Type Exports ───────────────────────────────────────────────
export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
export type Post = typeof posts.$inferSelect;
export type NewPost = typeof posts.$inferInsert;
export type Comment = typeof comments.$inferSelect;
export type DirectMessage = typeof directMessages.$inferSelect;
export type Report = typeof reports.$inferSelect;
