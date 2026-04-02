// ============================================
// Chapter 74: Platform API Adapter
// File: src/mastra/tools/platform-adapter.ts
// ============================================
//
// Unified abstraction over social media platform APIs.
// Agents call one interface; the adapter handles platform-specific
// details (auth, rate limits, pagination, format differences).
//
// KEY CONCEPTS:
// 1. Unified interface — same method signature for all platforms
// 2. Platform adapters — per-platform implementation
// 3. Rate limit pooling — shared limits across clients
// 4. Format normalization — standardize responses

import { createTool } from "@mastra/core/tools";
import { z } from "zod";

export type Platform = "instagram" | "twitter" | "linkedin" | "tiktok";

export interface PostRequest {
  platform: Platform;
  content: string;
  mediaUrls?: string[];
  scheduledAt?: string;
  hashtags?: string[];
}

export interface PostResult {
  platform: Platform;
  postId: string;
  url: string;
  publishedAt: string;
  status: "published" | "scheduled" | "failed";
}

export interface PlatformMetrics {
  platform: Platform;
  postId: string;
  impressions: number;
  engagements: number;
  engagementRate: number;
  likes: number;
  comments: number;
  shares: number;
}

export interface PlatformAdapter {
  platform: Platform;
  post(request: PostRequest): Promise<PostResult>;
  getMetrics(postId: string): Promise<PlatformMetrics>;
  deletePost(postId: string): Promise<boolean>;
}

/**
 * Manages multiple platform adapters with unified interface
 * and shared rate limit tracking.
 */
export class PlatformAPIManager {
  private adapters: Map<Platform, PlatformAdapter> = new Map();
  private rateLimits: Map<Platform, { remaining: number; resetAt: number }> =
    new Map();

  /**
   * Register an adapter for a platform.
   */
  registerAdapter(adapter: PlatformAdapter): void {
    this.adapters.set(adapter.platform, adapter);
    this.rateLimits.set(adapter.platform, {
      remaining: 100,
      resetAt: Date.now() + 3600_000,
    });
  }

  /**
   * Post content to a platform, checking rate limits first.
   */
  async post(request: PostRequest): Promise<PostResult> {
    this.enforceRateLimit(request.platform);
    const adapter = this.getAdapter(request.platform);
    const result = await adapter.post(request);
    this.decrementRateLimit(request.platform);
    return result;
  }

  /**
   * Get metrics for a post on a given platform.
   */
  async getMetrics(
    platform: Platform,
    postId: string
  ): Promise<PlatformMetrics> {
    const adapter = this.getAdapter(platform);
    return adapter.getMetrics(postId);
  }

  /**
   * Delete a post on a given platform.
   */
  async deletePost(platform: Platform, postId: string): Promise<boolean> {
    this.enforceRateLimit(platform);
    const adapter = this.getAdapter(platform);
    const result = await adapter.deletePost(postId);
    this.decrementRateLimit(platform);
    return result;
  }

  /**
   * Get rate limit status for all registered platforms.
   */
  getRateLimitStatus(): Map<Platform, { remaining: number; resetAt: number }> {
    return new Map(this.rateLimits);
  }

  private getAdapter(platform: Platform): PlatformAdapter {
    const adapter = this.adapters.get(platform);
    if (!adapter) throw new Error(`No adapter registered for ${platform}`);
    return adapter;
  }

  private enforceRateLimit(platform: Platform): void {
    const limit = this.rateLimits.get(platform);
    if (!limit) return;

    // Reset if window expired
    if (Date.now() > limit.resetAt) {
      limit.remaining = 100;
      limit.resetAt = Date.now() + 3600_000;
    }

    if (limit.remaining <= 0) {
      throw new Error(
        `Rate limit exceeded for ${platform}. Resets at ${new Date(limit.resetAt).toISOString()}`
      );
    }
  }

  private decrementRateLimit(platform: Platform): void {
    const limit = this.rateLimits.get(platform);
    if (limit) limit.remaining--;
  }
}

/**
 * Simulated adapter for demos — returns fake but realistic data.
 */
export class SimulatedAdapter implements PlatformAdapter {
  platform: Platform;

  constructor(platform: Platform) {
    this.platform = platform;
  }

  async post(request: PostRequest): Promise<PostResult> {
    const postId = `${this.platform}-${Date.now().toString(36)}`;
    const urls: Record<Platform, string> = {
      instagram: `https://instagram.com/p/${postId}`,
      twitter: `https://x.com/status/${postId}`,
      linkedin: `https://linkedin.com/posts/${postId}`,
      tiktok: `https://tiktok.com/@brand/video/${postId}`,
    };

    return {
      platform: this.platform,
      postId,
      url: urls[this.platform],
      publishedAt: request.scheduledAt ?? new Date().toISOString(),
      status: request.scheduledAt ? "scheduled" : "published",
    };
  }

  async getMetrics(postId: string): Promise<PlatformMetrics> {
    const impressions = Math.floor(Math.random() * 50000) + 1000;
    const likes = Math.floor(impressions * (Math.random() * 0.08 + 0.02));
    const comments = Math.floor(likes * (Math.random() * 0.3 + 0.05));
    const shares = Math.floor(likes * (Math.random() * 0.2 + 0.02));
    const engagements = likes + comments + shares;

    return {
      platform: this.platform,
      postId,
      impressions,
      engagements,
      engagementRate: engagements / impressions,
      likes,
      comments,
      shares,
    };
  }

  async deletePost(_postId: string): Promise<boolean> {
    return true;
  }
}

/**
 * Mastra tool: Post content to a social media platform.
 */
export function createPlatformPostTool(manager: PlatformAPIManager) {
  return createTool({
    id: "platform-post",
    description:
      "Post content to a social media platform (Instagram, Twitter, LinkedIn, TikTok). " +
      "Handles platform-specific formatting, rate limits, and authentication.",
    inputSchema: z.object({
      platform: z.enum(["instagram", "twitter", "linkedin", "tiktok"]),
      content: z.string().describe("The post content/caption"),
      mediaUrls: z.array(z.string()).optional().describe("Media attachment URLs"),
      scheduledAt: z.string().optional().describe("ISO date for scheduling"),
      hashtags: z.array(z.string()).optional().describe("Hashtags to include"),
    }),
    outputSchema: z.object({
      platform: z.string(),
      postId: z.string(),
      url: z.string(),
      publishedAt: z.string(),
      status: z.enum(["published", "scheduled", "failed"]),
    }),
    execute: async (input) => {
      return manager.post(input as PostRequest);
    },
  });
}

/**
 * Mastra tool: Get engagement metrics for a post.
 */
export function createPlatformMetricsTool(manager: PlatformAPIManager) {
  return createTool({
    id: "platform-metrics",
    description:
      "Get engagement metrics (impressions, likes, comments, shares) for a specific post on a platform.",
    inputSchema: z.object({
      platform: z.enum(["instagram", "twitter", "linkedin", "tiktok"]),
      postId: z.string().describe("The post ID to get metrics for"),
    }),
    outputSchema: z.object({
      platform: z.string(),
      postId: z.string(),
      impressions: z.number(),
      engagements: z.number(),
      engagementRate: z.number(),
      likes: z.number(),
      comments: z.number(),
      shares: z.number(),
    }),
    execute: async (input) => {
      return manager.getMetrics(
        input.platform as Platform,
        input.postId
      );
    },
  });
}
