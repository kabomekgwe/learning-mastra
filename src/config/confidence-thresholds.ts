// ============================================
// Chapter 46: Confidence Calibration - Meta-Cognition
// File: src/config/confidence-thresholds.ts
// ============================================
//
// Defines confidence thresholds for different action types.
// Higher-risk actions (publish, reply) require higher confidence.
// Lower-risk actions (draft, analyze) can proceed with less certainty.
//
// KEY CONCEPTS:
// 1. Action-based thresholds — different actions tolerate different risk levels
// 2. Three-tier recommendation — proceed / review / abort
// 3. Review buffer zone — actions within 0.15 below threshold get human review

/**
 * Action types that agents can perform in the Social Media AI Agency.
 */
export type ActionType =
  | "publish"
  | "draft"
  | "reply"
  | "schedule"
  | "analyze"
  | "recommend";

/**
 * Minimum confidence required for each action type.
 * Higher values = more caution for high-risk actions.
 */
export const CONFIDENCE_THRESHOLDS: Record<ActionType, number> = {
  publish: 0.85, // Public-facing content — highest bar
  reply: 0.75, // Direct interaction with users
  schedule: 0.8, // Committed future action
  draft: 0.5, // Internal, can be edited later
  analyze: 0.6, // Informational, low direct risk
  recommend: 0.65, // Advisory, human decides
};

/**
 * Check whether the confidence meets the threshold for the given action.
 */
export function shouldProceed(
  confidence: number,
  actionType: ActionType
): boolean {
  return confidence >= CONFIDENCE_THRESHOLDS[actionType];
}

/**
 * Get a three-tier recommendation based on confidence vs. threshold.
 *
 * - "proceed" — confidence meets or exceeds the threshold
 * - "review"  — confidence is within 0.15 below the threshold (close enough for human review)
 * - "abort"   — confidence is too far below the threshold
 */
export function getRecommendation(
  confidence: number,
  actionType: ActionType
): "proceed" | "review" | "abort" {
  const threshold = CONFIDENCE_THRESHOLDS[actionType];

  if (confidence >= threshold) {
    return "proceed";
  }

  if (confidence >= threshold - 0.15) {
    return "review";
  }

  return "abort";
}
