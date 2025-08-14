import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, timestamp, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  email: text("email").notNull().unique(),
  profileImageUrl: text("profile_image_url"),
  level: integer("level").default(1),
  totalMinutes: integer("total_minutes").default(0),
  currentStreak: integer("current_streak").default(0),
  maxStreak: integer("max_streak").default(0),
});

export const friendships = pgTable("friendships", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  requesterId: varchar("requester_id").notNull().references(() => users.id),
  addresseeId: varchar("addressee_id").notNull().references(() => users.id),
  status: text("status").notNull(), // 'pending', 'accepted', 'declined'
  createdAt: timestamp("created_at").defaultNow(),
});

export const studySessions = pgTable("study_sessions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  timerType: text("timer_type").notNull(), // 'stopwatch', 'countdown', 'pomodoro'
  durationMinutes: integer("duration_minutes").notNull(),
  subject: text("subject"),
  notes: text("notes"),
  tags: text("tags").array(),
  photoProofUrl: text("photo_proof_url"),
  isActive: boolean("is_active").default(false),
  isPaused: boolean("is_paused").default(false),
  pausedAt: timestamp("paused_at"),
  totalPausedTime: integer("total_paused_time").default(0), // in seconds
  startedAt: timestamp("started_at").defaultNow(),
  completedAt: timestamp("completed_at"),
});

export const weeklyLeaderboards = pgTable("weekly_leaderboards", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  weekStart: timestamp("week_start").notNull(),
  weeklyMinutes: integer("weekly_minutes").default(0),
  rank: integer("rank"),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  email: true,
  profileImageUrl: true,
});

export const insertFriendshipSchema = createInsertSchema(friendships).pick({
  addresseeId: true,
});

export const insertStudySessionSchema = createInsertSchema(studySessions).pick({
  timerType: true,
  durationMinutes: true,
  subject: true,
  notes: true,
  tags: true,
  photoProofUrl: true,
});

export const updateStudySessionSchema = createInsertSchema(studySessions).pick({
  subject: true,
  notes: true,
  tags: true,
  photoProofUrl: true,
}).partial();

export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type Friendship = typeof friendships.$inferSelect;
export type InsertFriendship = z.infer<typeof insertFriendshipSchema>;
export type StudySession = typeof studySessions.$inferSelect;
export type InsertStudySession = z.infer<typeof insertStudySessionSchema>;
export type UpdateStudySession = z.infer<typeof updateStudySessionSchema>;
export type WeeklyLeaderboard = typeof weeklyLeaderboards.$inferSelect;
