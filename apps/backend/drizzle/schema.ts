import { int, mysqlEnum, mysqlTable, text, timestamp, varchar } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

// Laboratories table
export const laboratories = mysqlTable("laboratories", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 255 }).notNull().unique(),
  accessToken: varchar("accessToken", { length: 64 }).notNull().unique(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Laboratory = typeof laboratories.$inferSelect;
export type InsertLaboratory = typeof laboratories.$inferInsert;

// Test Results table with all test types
const TEST_TYPES = [
  "Tuberculosis - Auramine O stain",
  "Tuberculosis - Ziehl Neelsen stain",
  "Hemagglutination Test",
  "Hemagglutination Inhibition Test",
  "Bacteria Identification",
  "Brucellosis Test"
] as const;

export const testResults = mysqlTable("testResults", {
  id: int("id").autoincrement().primaryKey(),
  laboratoryId: int("laboratoryId").notNull().references(() => laboratories.id),
  testType: mysqlEnum("testType", TEST_TYPES).notNull(),
  sampleId: varchar("sampleId", { length: 64 }).notNull(),
  labResult: varchar("labResult", { length: 255 }),
  expectedValue: varchar("expectedValue", { length: 255 }),
  acceptableRange: varchar("acceptableRange", { length: 64 }),
  marksAwarded: int("marksAwarded").notNull().default(0),
  marksPossible: int("marksPossible").notNull().default(1),
  interpretation: varchar("interpretation", { length: 64 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type TestResult = typeof testResults.$inferSelect;
export type InsertTestResult = typeof testResults.$inferInsert;

// Reports table (uploaded PDFs)
export const reports = mysqlTable("reports", {
  id: int("id").autoincrement().primaryKey(),
  laboratoryId: int("laboratoryId").notNull().references(() => laboratories.id),
  testType: mysqlEnum("testType", TEST_TYPES).notNull(),
  year: int("year").notNull(),
  fileKey: varchar("fileKey", { length: 255 }).notNull(),
  fileUrl: varchar("fileUrl", { length: 512 }).notNull(),
  fileName: varchar("fileName", { length: 255 }).notNull(),
  // File content is NOT stored in DB - only metadata. Files are stored in S3.
  uploadedBy: int("uploadedBy").notNull().references(() => users.id),
  uploadedAt: timestamp("uploadedAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Report = typeof reports.$inferSelect;
export type InsertReport = typeof reports.$inferInsert;
