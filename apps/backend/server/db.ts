import { eq, and, count } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, laboratories, testResults, reports } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

export async function getLaboratoryByToken(token: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(laboratories).where(eq(laboratories.accessToken, token)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getLaboratoryById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(laboratories).where(eq(laboratories.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getAllLaboratories() {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(laboratories).orderBy(laboratories.name);
}

export async function createLaboratory(name: string, token: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(laboratories).values({ name, accessToken: token });
  return result;
}

export async function getTestResultsByLab(labId: number, testType?: string) {
  const db = await getDb();
  if (!db) return [];
  let query = db.select().from(testResults).where(eq(testResults.laboratoryId, labId));
  if (testType) {
    query = db.select().from(testResults).where(
      and(eq(testResults.laboratoryId, labId), eq(testResults.testType, testType as any))
    );
  }
  return await query.orderBy(testResults.sampleId);
}

export async function getReportsByLab(labId: number, year?: number) {
  const db = await getDb();
  if (!db) return [];
  if (year) {
    return await db.select().from(reports).where(
      and(eq(reports.laboratoryId, labId), eq(reports.year, year))
    ).orderBy(reports.testType);
  }
  return await db.select().from(reports).where(eq(reports.laboratoryId, labId)).orderBy(reports.year, reports.testType);
}

export async function getYearsByLab(labId: number) {
  const db = await getDb();
  if (!db) return [];
  const result = await db.selectDistinct({ year: reports.year }).from(reports)
    .where(eq(reports.laboratoryId, labId))
    .orderBy(reports.year);
  return result.map(r => r.year).sort((a, b) => b - a);
}

export async function createReport(labId: number, testType: string, year: number, fileKey: string, fileUrl: string, fileName: string, uploadedBy: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.insert(reports).values({
    laboratoryId: labId,
    testType: testType as any,
    year,
    fileKey,
    fileUrl,
    fileName,
    uploadedBy,
  });
}

export async function getAllReports(year?: number) {
  const db = await getDb();
  if (!db) return [];
  if (year) {
    return await db.select().from(reports).where(eq(reports.year, year)).orderBy(reports.uploadedAt);
  }
  return await db.select().from(reports).orderBy(reports.uploadedAt);
}

export async function getAllYears() {
  const db = await getDb();
  if (!db) return [];
  const result = await db.selectDistinct({ year: reports.year }).from(reports).orderBy(reports.year);
  return result.map(r => r.year).sort((a, b) => b - a);
}

export async function getTestStatistics() {
  const db = await getDb();
  if (!db) return { TB: 0, Brucellosis: 0, HA: 0 };
  const results = await db.select({
    testType: testResults.testType,
    count: count(),
  }).from(testResults).groupBy(testResults.testType);
  
  const stats = { TB: 0, Brucellosis: 0, HA: 0 };
  results.forEach((r: any) => {
    if (r.testType in stats) {
      stats[r.testType as keyof typeof stats] = r.count;
    }
  });
  return stats;
}

// TODO: add feature queries here as your schema grows.


export async function createTestResult(
  laboratoryId: number,
  testType: string,
  sampleId: string,
  labResult: string,
  expectedValue: string,
  marksAwarded: number,
  marksPossible: number,
  percentageScore: number,
  interpretation: string
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.insert(testResults).values({
    laboratoryId,
    testType: testType as any,
    sampleId,
    labResult,
    expectedValue,
    marksAwarded,
    marksPossible,
    interpretation,
  });
}


export async function deleteReport(reportId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.delete(reports).where(eq(reports.id, reportId));
}


