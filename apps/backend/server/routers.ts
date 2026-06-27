import { z } from 'zod';
import { TRPCError } from '@trpc/server';
import * as db from './db';
import { storagePut } from './storage';
import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { adminPasswordLimiter, fileUploadLimiter, testResultLimiter } from './rateLimiter';

export const appRouter = router({
    // if you need to use socket.io, read and register route in server/_core/index.ts, all api should start with '/api/' so that the gateway can route correctly
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  lab: router({
    // Authenticate lab with token
    authenticate: publicProcedure
      .input(z.object({ token: z.string().min(1) }))
      .mutation(async ({ input }) => {
        const lab = await db.getLaboratoryByToken(input.token);
        if (!lab) {
          throw new TRPCError({ code: 'UNAUTHORIZED', message: 'Invalid access token' });
        }
        return { lab };
      }),

    // Get lab info by ID
    getInfo: publicProcedure
      .input(z.object({ labId: z.number() }))
      .query(async ({ input }) => {
        const lab = await db.getLaboratoryById(input.labId);
        if (!lab) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'Laboratory not found' });
        }
        return lab;
      }),

    // Get test results for a lab
    getTestResults: publicProcedure
      .input(z.object({ labId: z.number(), testType: z.enum(['Tuberculosis - Auramine O stain', 'Tuberculosis - Ziehl Neelsen stain', 'Hemagglutination Test', 'Hemagglutination Inhibition Test', 'Bacteria Identification', 'Brucellosis Test']).optional() }))
      .query(async ({ input }) => {
        return await db.getTestResultsByLab(input.labId, input.testType);
      }),

    // Get reports for a lab by year
    getReports: publicProcedure
      .input(z.object({ labId: z.number(), year: z.number().optional() }))
      .query(async ({ input }) => {
        return await db.getReportsByLab(input.labId, input.year);
      }),

    // Get available years for a lab
    getYears: publicProcedure
      .input(z.object({ labId: z.number() }))
      .query(async ({ input }) => {
        return await db.getYearsByLab(input.labId);
      }),

    // Get download URL for a report
    downloadReport: publicProcedure
      .input(z.object({ labId: z.number(), fileKey: z.string() }))
      .query(async ({ input }) => {
        // Verify the report belongs to the lab
        const reports = await db.getReportsByLab(input.labId);
        const report = reports.find(r => r.fileKey === input.fileKey);
        
        if (!report) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'Report not found' });
        }

        // Return /api/download/ URL with cache-busting query parameter
        // The timestamp forces CloudFlare to fetch a fresh presigned URL each time
        const timestamp = Date.now();
        const downloadUrl = `/api/download/${input.fileKey}?t=${timestamp}`;
        
        return { signedUrl: downloadUrl, fileName: report.fileName };
      }),
  }),

  admin: router({
    // Authenticate admin with password
    authenticate: publicProcedure
      .input(z.object({ password: z.string() }))
      .mutation(async ({ input }) => {
        // Rate limit password attempts
        const rateLimitKey = 'admin:password';
        if (!adminPasswordLimiter.isAllowed(rateLimitKey)) {
          throw new TRPCError({ code: 'TOO_MANY_REQUESTS', message: 'Too many login attempts. Please try again later.' });
        }

        const adminPassword = process.env.ADMIN_PASSWORD;
        if (!adminPassword || input.password !== adminPassword) {
          throw new TRPCError({ code: 'UNAUTHORIZED', message: 'Invalid admin password' });
        }
        return { success: true };
      }),

    // Get all laboratories
    getAllLabs: publicProcedure.query(async () => {
      return await db.getAllLaboratories();
    }),

    // Get lab by ID
    getLabById: publicProcedure
      .input(z.object({ labId: z.number() }))
      .query(async ({ input }) => {
        return await db.getLaboratoryById(input.labId);
      }),

    // Get test results for a specific lab
    getLabTestResults: publicProcedure
      .input(z.object({ labId: z.number() }))
      .query(async ({ input }) => {
        return await db.getTestResultsByLab(input.labId);
      }),

    // Get statistics for all labs
    getStatistics: publicProcedure.query(async () => {
      const labs = await db.getAllLaboratories();
      const stats = [];

      for (const lab of labs) {
        const results = await db.getTestResultsByLab(lab.id);
        const testTypes = new Set(results.map(r => r.testType));

        for (const testType of Array.from(testTypes)) {
          const testResults = results.filter(r => r.testType === testType);
          const totalMarks = testResults.reduce((sum, r) => sum + r.marksAwarded, 0);
          const possibleMarks = testResults.reduce((sum, r) => sum + r.marksPossible, 0);
          const percentage = possibleMarks > 0 ? Math.round((totalMarks / possibleMarks) * 100) : 0;

          stats.push({
            labName: lab.name,
            testType,
            submissions: testResults.length,
            percentage,
          });
        }
      }

      return stats;
    }),

    // Get reports for a lab
    getLabReports: publicProcedure
      .input(z.object({ labId: z.number() }))
      .query(async ({ input }) => {
        return await db.getReportsByLab(input.labId);
      }),

    // Upload a report
    uploadReport: publicProcedure
      .input(z.object({
        labId: z.number().min(1),
        testType: z.enum(['Tuberculosis - Auramine O stain', 'Tuberculosis - Ziehl Neelsen stain', 'Hemagglutination Test', 'Hemagglutination Inhibition Test', 'Bacteria Identification', 'Brucellosis Test']),
        year: z.number().min(2000).max(2100),
        fileName: z.string().min(1).max(255),
        fileContent: z.string().min(1),
      }))
      .mutation(async ({ input }) => {
        // Rate limit file uploads
        const rateLimitKey = `lab:${input.labId}:upload`;
        if (!fileUploadLimiter.isAllowed(rateLimitKey)) {
          throw new TRPCError({ code: 'TOO_MANY_REQUESTS', message: 'Too many upload requests. Please try again later.' });
        }

        // Validate lab exists
        const lab = await db.getLaboratoryById(input.labId);
        if (!lab) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'Laboratory not found' });
        }

        // Upload file to S3
        const buffer = Buffer.from(input.fileContent, 'base64');
        let key: string, url: string;
        try {
          // Remove spaces from test type to avoid S3 access issues
          const sanitizedTestType = input.testType.replace(/\s+/g, '_');
          const result = await storagePut(
            `reports/${input.labId}/${sanitizedTestType}/${input.fileName}`,
            buffer,
            'application/pdf'
          );
          key = result.key;
          url = result.url;
        } catch (err) {
          throw err;
        }

        // Create report record in database (file is already in S3, only store metadata)
        const result = await db.createReport(input.labId, input.testType, input.year, key, url, input.fileName, 1);
        return result;
      }),

    // Get all years
    getAllYears: publicProcedure.query(async () => {
      return await db.getAllYears();
    }),

    // Create a test result
    createTestResult: publicProcedure
      .input(z.object({
        laboratoryId: z.number().min(1),
        testType: z.enum(['Tuberculosis - Auramine O stain', 'Tuberculosis - Ziehl Neelsen stain', 'Hemagglutination Test', 'Hemagglutination Inhibition Test', 'Bacteria Identification', 'Brucellosis Test']),
        sampleId: z.string().min(1).max(64),
        labResult: z.string().min(1).max(255),
        expectedValue: z.string().min(1).max(255),
        marksAwarded: z.number().min(0).max(1000),
        marksPossible: z.number().min(0.01).max(1000),
        percentageScore: z.number().min(0).max(100),
        interpretation: z.string().min(1).max(64),
      }))
      .mutation(async ({ input }) => {
        // Rate limit test result entries
        const rateLimitKey = `lab:${input.laboratoryId}:testresult`;
        if (!testResultLimiter.isAllowed(rateLimitKey)) {
          throw new TRPCError({ code: 'TOO_MANY_REQUESTS', message: 'Too many test result entries. Please try again later.' });
        }

        // Validate lab exists
        const lab = await db.getLaboratoryById(input.laboratoryId);
        if (!lab) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'Laboratory not found' });
        }

        // Server-side validation
        if (input.marksAwarded > input.marksPossible) {
          throw new TRPCError({ code: 'BAD_REQUEST', message: 'Marks awarded cannot exceed marks possible' });
        }

        if (input.marksAwarded < 0 || input.marksPossible <= 0) {
          throw new TRPCError({ code: 'BAD_REQUEST', message: 'Marks must be positive numbers' });
        }

        return await db.createTestResult(
          input.laboratoryId,
          input.testType,
          input.sampleId,
          input.labResult,
          input.expectedValue,
          input.marksAwarded,
          input.marksPossible,
          input.percentageScore,
          input.interpretation
        );
      }),

    // Get all reports
    getAllReports: publicProcedure.query(async () => {
      return await db.getAllReports();
    }),

    // Delete a report
    deleteReport: publicProcedure
      .input(z.object({ reportId: z.number().min(1) }))
      .mutation(async ({ input }) => {
        // Rate limit deletions
        const rateLimitKey = 'admin:delete';
        if (!fileUploadLimiter.isAllowed(rateLimitKey)) {
          throw new TRPCError({ code: 'TOO_MANY_REQUESTS', message: 'Too many delete requests. Please try again later.' });
        }

        return await db.deleteReport(input.reportId);
      }),
  }),
});

export type AppRouter = typeof appRouter;
