import express from "express";
import { createServer } from "http";
import net from "net";
import { createExpressMiddleware } from "@trpc/server/adapters/express";
import { registerOAuthRoutes } from "./oauth";
import { registerStorageProxy } from "./storageProxy";
import { appRouter } from "../routers";
import { createContext } from "./context";
import { serveStatic, setupVite } from "./vite";

function isPortAvailable(port: number): Promise<boolean> {
  return new Promise(resolve => {
    const server = net.createServer();
    server.listen(port, () => {
      server.close(() => resolve(true));
    });
    server.on("error", () => resolve(false));
  });
}

async function findAvailablePort(startPort: number = 3000): Promise<number> {
  for (let port = startPort; port < startPort + 20; port++) {
    if (await isPortAvailable(port)) {
      return port;
    }
  }
  throw new Error(`No available port found starting from ${startPort}`);
}

async function startServer() {
  const app = express();
  const server = createServer(app);
  // Configure body parser with larger size limit for file uploads
  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ limit: "50mb", extended: true }));
  registerStorageProxy(app);
  registerOAuthRoutes(app);

  // File upload endpoint for proficiency reports
  app.post('/api/upload-report', async (req, res) => {
    try {
      console.log('[UPLOAD] Starting file upload...');
      const { fileName, fileContent, labId, testType, year } = req.body;
      console.log('[UPLOAD] Received fields:', { fileName: !!fileName, fileContent: !!fileContent, labId, testType, year });

      if (!fileName || !fileContent || !labId || !testType || !year) {
        console.log('[UPLOAD] Missing required fields');
        return res.status(400).json({ error: 'Missing required fields' });
      }

      // Import storage functions
      console.log('[UPLOAD] Importing storage functions...');
      const { storagePut } = await import('../storage');

      // Convert base64 to buffer
      console.log('[UPLOAD] Converting base64 to buffer...');
      const buffer = Buffer.from(fileContent, 'base64');
      console.log('[UPLOAD] Buffer size:', buffer.length, 'bytes');

      // Upload to S3
      console.log('[UPLOAD] Uploading to S3...');
      const { key, url } = await storagePut(
        `reports/${labId}/${testType}/${fileName}`,
        buffer,
        'application/pdf'
      );
      console.log('[UPLOAD] S3 upload successful. Key:', key, 'URL:', url);

      // Store metadata in database (file is already in S3)
      console.log('[UPLOAD] Creating database report record...');
      const { createReport } = await import('../db');
      console.log('[UPLOAD] Calling createReport with:', { labId, testType, year, key, fileName, uploadedBy: 1 });
      await createReport(labId, testType, year, key, url, fileName, 1);
      console.log('[UPLOAD] Database record created successfully');

      res.json({ fileUrl: url, fileKey: key });
    } catch (error) {
      console.error('[UPLOAD] Error occurred:', error);
      if (error instanceof Error) {
        console.error('[UPLOAD] Error message:', error.message);
        console.error('[UPLOAD] Error stack:', error.stack);
      }
      res.status(500).json({ error: 'File upload failed', details: error instanceof Error ? error.message : String(error) });
    }
  });

  // File download endpoint - redirect to /manus-storage/ proxy
  app.get('/api/download/:fileKey(*)', async (req, res) => {
    try {
      const fileKey = req.params.fileKey;
      console.log(`[Download] Requested file key: ${fileKey}`);
      if (!fileKey) {
        console.error(`[Download] Missing file key`);
        return res.status(400).json({ error: 'Missing file key' });
      }

      // Redirect to /manus-storage/ proxy which handles authentication properly
      const storageUrl = `/manus-storage/${fileKey}`;
      console.log(`[Download] Redirecting to storage proxy: ${storageUrl}`);
      
      // Prevent CloudFlare from caching the redirect
      res.set('Cache-Control', 'no-cache, no-store, must-revalidate, max-age=0, private');
      res.set('Pragma', 'no-cache');
      res.set('Expires', '0');
      
      return res.redirect(storageUrl);
    } catch (error) {
      console.error('File download error:', error);
      res.status(500).json({ error: 'Failed to download file' });
    }
  });

  // tRPC API
  app.use(
    "/api/trpc",
    createExpressMiddleware({
      router: appRouter,
      createContext,
    })
  );
  // development mode uses Vite, production mode uses static files
  if (process.env.NODE_ENV === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }

  const preferredPort = parseInt(process.env.PORT || "3000");
  const port = await findAvailablePort(preferredPort);

  if (port !== preferredPort) {
    console.log(`Port ${preferredPort} is busy, using port ${port} instead`);
  }

  server.listen(port, () => {
    console.log(`Server running on http://localhost:${port}/`);
  });
}

startServer().catch(console.error);
