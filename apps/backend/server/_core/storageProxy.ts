import type { Express } from "express";
import { ENV } from "./env";

export function registerStorageProxy(app: Express) {
  app.get("/manus-storage/*", async (req, res) => {
    const key = (req.params as Record<string, string>)[0];
    console.log(`[StorageProxy] Download request for key: ${key}`);
    
    if (!key) {
      console.error(`[StorageProxy] Missing storage key`);
      res.status(400).send("Missing storage key");
      return;
    }

    if (!ENV.forgeApiUrl || !ENV.forgeApiKey) {
      console.error(`[StorageProxy] Storage not configured`);
      res.status(500).send("Storage proxy not configured");
      return;
    }

    try {
      // Get a presigned GET URL from Forge API
      const presignUrl = new URL(
        "v1/storage/presign/get",
        ENV.forgeApiUrl.replace(/\/+$/, "") + "/",
      );
      presignUrl.searchParams.set("path", key);
      console.log(`[StorageProxy] Requesting presigned GET URL for key: ${key}`);

      const presignResp = await fetch(presignUrl, {
        headers: { Authorization: `Bearer ${ENV.forgeApiKey}` },
      });

      if (!presignResp.ok) {
        const body = await presignResp.text().catch(() => "");
        console.error(`[StorageProxy] Presign GET failed: ${presignResp.status} ${body}`);
        res.status(presignResp.status).send(`Storage backend error: ${presignResp.status}`);
        return;
      }

      const { url: s3Url } = (await presignResp.json()) as { url: string };
      if (!s3Url) {
        console.error(`[StorageProxy] Presign returned empty URL`);
        res.status(502).send("Storage proxy error");
        return;
      }

      console.log(`[StorageProxy] Got presigned URL for key: ${key}`);
      console.log(`[StorageProxy] Presigned URL: ${s3Url}`);
      // Redirect to the presigned S3 URL with cache-busting headers
      res.set("Cache-Control", "no-cache, no-store, must-revalidate, max-age=0, private");
      res.set("Pragma", "no-cache");
      res.set("Expires", "0");
      res.redirect(307, s3Url);
    } catch (err) {
      console.error("[StorageProxy] Exception:", err);
      res.status(502).send("Storage proxy error");
    }
  });
}
