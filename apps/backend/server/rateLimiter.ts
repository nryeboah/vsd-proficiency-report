/**
 * Simple in-memory rate limiter for admin operations
 * Tracks requests by operation and identifier (IP, lab ID, etc.)
 */

interface RateLimitEntry {
  count: number;
  resetTime: number;
}

interface RateLimitConfig {
  maxRequests: number;
  windowMs: number; // milliseconds
}

class RateLimiter {
  private limits: Map<string, RateLimitEntry> = new Map();
  private config: RateLimitConfig;

  constructor(maxRequests: number = 10, windowMs: number = 60000) {
    this.config = { maxRequests, windowMs };
  }

  /**
   * Check if a request is allowed
   * @param key Unique identifier for the request (e.g., "admin:password", "lab:1:upload")
   * @returns true if allowed, false if rate limited
   */
  isAllowed(key: string): boolean {
    const now = Date.now();
    const entry = this.limits.get(key);

    if (!entry || now > entry.resetTime) {
      // Create new entry or reset expired one
      this.limits.set(key, {
        count: 1,
        resetTime: now + this.config.windowMs,
      });
      return true;
    }

    // Check if limit exceeded
    if (entry.count >= this.config.maxRequests) {
      return false;
    }

    // Increment counter
    entry.count++;
    return true;
  }

  /**
   * Get remaining requests for a key
   */
  getRemaining(key: string): number {
    const now = Date.now();
    const entry = this.limits.get(key);

    if (!entry || now > entry.resetTime) {
      return this.config.maxRequests;
    }

    return Math.max(0, this.config.maxRequests - entry.count);
  }

  /**
   * Get reset time for a key
   */
  getResetTime(key: string): number {
    const entry = this.limits.get(key);
    if (!entry) {
      return Date.now();
    }
    return entry.resetTime;
  }

  /**
   * Clear all entries (useful for testing)
   */
  clear(): void {
    this.limits.clear();
  }
}

// Create rate limiters for different operations
export const adminPasswordLimiter = new RateLimiter(5, 60000); // 5 attempts per minute
export const fileUploadLimiter = new RateLimiter(10, 60000); // 10 uploads per minute
export const testResultLimiter = new RateLimiter(20, 60000); // 20 entries per minute
