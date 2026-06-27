import { describe, expect, it, beforeAll } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

function createPublicContext(): TrpcContext {
  return {
    user: null,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: () => {},
    } as TrpcContext["res"],
  };
}

describe("admin.login", () => {
  let adminPassword: string;

  beforeAll(() => {
    adminPassword = process.env.ADMIN_PASSWORD || "";
    if (!adminPassword) {
      throw new Error("ADMIN_PASSWORD environment variable is not set");
    }
  });

  it("should successfully login with correct admin password", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.admin.authenticate({ password: adminPassword });

    expect(result).toEqual({ success: true });
  });

  it("should reject login with incorrect password", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    try {
      await caller.admin.authenticate({ password: "wrong_password" });
      expect.fail("Should have thrown an error");
    } catch (error: any) {
      expect(error.code).toBe("UNAUTHORIZED");
      expect(error.message).toContain("Invalid admin password");
    }
  });

  it("should reject login with empty password", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    try {
      await caller.admin.authenticate({ password: "" });
      expect.fail("Should have thrown an error");
    } catch (error: any) {
      expect(error.code).toBe("UNAUTHORIZED");
    }
  });
});
