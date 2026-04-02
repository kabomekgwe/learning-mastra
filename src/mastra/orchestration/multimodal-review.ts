// ============================================
// Chapter 78: Multimodal Content Intelligence
// File: src/mastra/orchestration/multimodal-review.ts
// ============================================
//
// Analyze image/video content metadata for brand consistency,
// format compliance, and quality before scheduling.
// (Simulated — demonstrates the pattern without real vision API)
//
// KEY CONCEPTS:
// 1. Format validation — aspect ratio, file size, resolution per platform
// 2. Brand consistency check — color palette, logo presence
// 3. Caption-image alignment — does the text match the visual?
// 4. Platform requirements — Instagram square, Story 9:16, etc.

export interface MediaMetadata {
  fileName: string;
  format: string;
  width: number;
  height: number;
  fileSizeKb: number;
  duration?: number;
}

export interface PlatformRequirement {
  platform: string;
  format: string;
  aspectRatio: string;
  maxFileSizeKb: number;
  maxDurationSec?: number;
  minWidth: number;
}

export interface MediaReviewResult {
  fileName: string;
  platform: string;
  format: string;
  passed: boolean;
  issues: string[];
  suggestions: string[];
}

export const DEFAULT_REQUIREMENTS: PlatformRequirement[] = [
  { platform: "instagram", format: "feed", aspectRatio: "1:1", maxFileSizeKb: 8192, minWidth: 1080 },
  { platform: "instagram", format: "feed-portrait", aspectRatio: "4:5", maxFileSizeKb: 8192, minWidth: 1080 },
  { platform: "instagram", format: "story", aspectRatio: "9:16", maxFileSizeKb: 4096, minWidth: 1080 },
  { platform: "instagram", format: "reel", aspectRatio: "9:16", maxFileSizeKb: 256000, maxDurationSec: 90, minWidth: 1080 },
  { platform: "twitter", format: "feed", aspectRatio: "16:9", maxFileSizeKb: 5120, minWidth: 600 },
  { platform: "linkedin", format: "feed", aspectRatio: "1.91:1", maxFileSizeKb: 5120, minWidth: 600 },
  { platform: "linkedin", format: "square", aspectRatio: "1:1", maxFileSizeKb: 5120, minWidth: 600 },
  { platform: "tiktok", format: "video", aspectRatio: "9:16", maxFileSizeKb: 293888, maxDurationSec: 180, minWidth: 1080 },
];

export class MultimodalReviewer {
  private requirements: PlatformRequirement[] = [];

  addRequirement(req: PlatformRequirement): void {
    this.requirements.push(req);
  }

  review(media: MediaMetadata, platform: string, format: string): MediaReviewResult {
    const req = this.requirements.find(
      (r) => r.platform === platform && r.format === format
    );

    const issues: string[] = [];
    const suggestions: string[] = [];

    if (!req) {
      return {
        fileName: media.fileName,
        platform,
        format,
        passed: false,
        issues: [`No requirement defined for ${platform}/${format}`],
        suggestions: ["Define platform requirements before reviewing."],
      };
    }

    this.checkAspectRatio(media, req, issues, suggestions);
    this.checkFileSize(media, req, issues, suggestions);
    this.checkResolution(media, req, issues, suggestions);
    this.checkDuration(media, req, issues, suggestions);

    return {
      fileName: media.fileName,
      platform,
      format,
      passed: issues.length === 0,
      issues,
      suggestions,
    };
  }

  reviewBatch(
    media: MediaMetadata[],
    platform: string,
    format: string
  ): MediaReviewResult[] {
    return media.map((m) => this.review(m, platform, format));
  }

  private checkAspectRatio(
    media: MediaMetadata,
    req: PlatformRequirement,
    issues: string[],
    suggestions: string[]
  ): void {
    const actual = this.computeRatio(media.width, media.height);
    const expected = this.parseRatio(req.aspectRatio);

    if (Math.abs(actual - expected) > 0.05) {
      issues.push(
        `Aspect ratio mismatch: got ${media.width}:${media.height} (${actual.toFixed(2)}), ` +
          `expected ${req.aspectRatio} (${expected.toFixed(2)})`
      );
      suggestions.push(`Crop or resize to ${req.aspectRatio} aspect ratio.`);
    }
  }

  private checkFileSize(
    media: MediaMetadata,
    req: PlatformRequirement,
    issues: string[],
    suggestions: string[]
  ): void {
    if (media.fileSizeKb > req.maxFileSizeKb) {
      issues.push(
        `File too large: ${(media.fileSizeKb / 1024).toFixed(1)}MB exceeds ` +
          `${(req.maxFileSizeKb / 1024).toFixed(1)}MB limit`
      );
      suggestions.push("Compress or reduce quality to meet size limit.");
    }
  }

  private checkResolution(
    media: MediaMetadata,
    req: PlatformRequirement,
    issues: string[],
    suggestions: string[]
  ): void {
    if (media.width < req.minWidth) {
      issues.push(
        `Resolution too low: ${media.width}px wide, minimum ${req.minWidth}px`
      );
      suggestions.push(`Use a source image at least ${req.minWidth}px wide.`);
    }
  }

  private checkDuration(
    media: MediaMetadata,
    req: PlatformRequirement,
    issues: string[],
    suggestions: string[]
  ): void {
    if (req.maxDurationSec && media.duration && media.duration > req.maxDurationSec) {
      issues.push(
        `Duration too long: ${media.duration}s exceeds ${req.maxDurationSec}s limit`
      );
      suggestions.push(`Trim video to ${req.maxDurationSec} seconds or less.`);
    }
  }

  private computeRatio(w: number, h: number): number {
    return w / h;
  }

  private parseRatio(ratio: string): number {
    const [w, h] = ratio.split(":").map(Number);
    return w / h;
  }
}
