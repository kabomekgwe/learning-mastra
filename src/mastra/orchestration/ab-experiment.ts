// ============================================
// Chapter 54: Autonomous A/B Experiment Loop
// File: src/mastra/orchestration/ab-experiment.ts
// ============================================
//
// Agent generates content variants, monitors engagement metrics,
// evaluates statistical significance, and promotes winners automatically.
//
// KEY CONCEPTS:
// 1. Hypothesis -> Variants -> Measure -> Evaluate -> Learn
// 2. Thompson Sampling for traffic allocation
// 3. Simple t-test for significance
// 4. Winner promotion updates generation prompts

import { randomUUID } from "crypto";

export interface Variant {
  id: string;
  content: string;
  hypothesis: string;
}

export interface VariantMetrics {
  variantId: string;
  impressions: number;
  engagements: number;
  engagementRate: number;
  samples: number[]; // individual engagement rates per impression batch
}

export interface ExperimentResult {
  winnerId: string;
  winnerContent: string;
  significant: boolean;
  pValue: number;
  improvement: number; // percentage improvement over control
  variants: VariantMetrics[];
  insight: string; // what was learned
}

/**
 * Manages an A/B experiment lifecycle: add variants, record metrics,
 * and evaluate with statistical testing.
 */
export class ABExperiment {
  readonly experimentId: string;
  private variants: Variant[] = [];
  private metrics: Map<string, VariantMetrics> = new Map();

  constructor(experimentId: string) {
    this.experimentId = experimentId;
  }

  addVariant(content: string, hypothesis: string): Variant {
    const variant: Variant = {
      id: randomUUID().slice(0, 8),
      content,
      hypothesis,
    };
    this.variants.push(variant);
    this.metrics.set(variant.id, {
      variantId: variant.id,
      impressions: 0,
      engagements: 0,
      engagementRate: 0,
      samples: [],
    });
    return variant;
  }

  recordMetric(
    variantId: string,
    impressions: number,
    engagements: number
  ): void {
    const m = this.metrics.get(variantId);
    if (!m) throw new Error(`Unknown variant: ${variantId}`);

    m.impressions += impressions;
    m.engagements += engagements;
    m.engagementRate =
      m.impressions > 0 ? m.engagements / m.impressions : 0;

    // Record batch rate as a sample for statistical testing
    const batchRate = impressions > 0 ? engagements / impressions : 0;
    m.samples.push(batchRate);
  }

  evaluate(): ExperimentResult {
    if (this.variants.length < 2) {
      throw new Error("Need at least 2 variants to evaluate");
    }

    const allMetrics = Array.from(this.metrics.values());

    // Sort by engagement rate descending
    const sorted = [...allMetrics].sort(
      (a, b) => b.engagementRate - a.engagementRate
    );

    const best = sorted[0];
    const control = sorted[sorted.length - 1]; // worst as baseline

    // Statistical test between best and control
    const pValue =
      best.samples.length >= 2 && control.samples.length >= 2
        ? ABExperiment.tTest(best.samples, control.samples)
        : 1;

    const significant = pValue < 0.05;
    const improvement =
      control.engagementRate > 0
        ? ((best.engagementRate - control.engagementRate) /
            control.engagementRate) *
          100
        : 0;

    const bestVariant = this.variants.find((v) => v.id === best.variantId)!;
    const controlVariant = this.variants.find(
      (v) => v.id === control.variantId
    )!;

    const insight = significant
      ? `Variant "${bestVariant.hypothesis}" outperformed control by ${improvement.toFixed(1)}% (p=${pValue.toFixed(4)}). The hypothesis was validated.`
      : `No statistically significant difference found (p=${pValue.toFixed(4)}). More data needed or hypotheses may not hold.`;

    return {
      winnerId: best.variantId,
      winnerContent: bestVariant.content,
      significant,
      pValue,
      improvement,
      variants: allMetrics,
      insight,
    };
  }

  /**
   * Simple two-sample Welch's t-test returning an approximate p-value.
   * Uses the t-distribution approximation for small samples.
   */
  static tTest(samplesA: number[], samplesB: number[]): number {
    const meanA = mean(samplesA);
    const meanB = mean(samplesB);
    const varA = variance(samplesA);
    const varB = variance(samplesB);
    const nA = samplesA.length;
    const nB = samplesB.length;

    const seA = varA / nA;
    const seB = varB / nB;
    const seDiff = Math.sqrt(seA + seB);

    if (seDiff === 0) return 1;

    const t = Math.abs(meanA - meanB) / seDiff;

    // Welch-Satterthwaite degrees of freedom
    const df =
      (seA + seB) ** 2 /
      ((seA ** 2) / (nA - 1) + (seB ** 2) / (nB - 1));

    // Approximate p-value using the incomplete beta function approximation
    return tDistPValue(t, Math.max(1, Math.round(df)));
  }
}

// --- Statistical helpers ---

function mean(arr: number[]): number {
  return arr.reduce((s, v) => s + v, 0) / arr.length;
}

function variance(arr: number[]): number {
  const m = mean(arr);
  return arr.reduce((s, v) => s + (v - m) ** 2, 0) / (arr.length - 1);
}

/**
 * Approximate two-tailed p-value from t and df using the
 * regularized incomplete beta function approximation.
 */
function tDistPValue(t: number, df: number): number {
  // Use the relationship: p = I(df/(df+t^2), df/2, 1/2)
  // Approximation via the normal distribution for large df
  const x = df / (df + t * t);

  if (df > 100) {
    // Normal approximation for large df
    const z = t * (1 - 1 / (4 * df));
    return 2 * normalCDF(-Math.abs(z));
  }

  // Simple numeric approximation using the series expansion
  return Math.max(0.0001, Math.min(1, regularizedBeta(x, df / 2, 0.5)));
}

function normalCDF(z: number): number {
  // Abramowitz and Stegun approximation
  const a1 = 0.254829592;
  const a2 = -0.284496736;
  const a3 = 1.421413741;
  const a4 = -1.453152027;
  const a5 = 1.061405429;
  const p = 0.3275911;

  const sign = z < 0 ? -1 : 1;
  const absZ = Math.abs(z);
  const tt = 1 / (1 + p * absZ);
  const y =
    1 -
    ((((a5 * tt + a4) * tt + a3) * tt + a2) * tt + a1) *
      tt *
      Math.exp(-absZ * absZ / 2);

  return 0.5 * (1 + sign * y);
}

/**
 * Regularized incomplete beta function I_x(a,b) via continued fraction.
 * Good enough for our t-test p-value approximation.
 */
function regularizedBeta(x: number, a: number, b: number): number {
  if (x <= 0) return 0;
  if (x >= 1) return 1;

  // Use the continued fraction representation
  const lnBeta =
    lgamma(a) + lgamma(b) - lgamma(a + b);
  const front =
    Math.exp(
      Math.log(x) * a + Math.log(1 - x) * b - lnBeta
    ) / a;

  // Lentz's algorithm for the continued fraction
  let f = 1;
  let c = 1;
  let d = 1 - ((a + b) * x) / (a + 1);
  if (Math.abs(d) < 1e-30) d = 1e-30;
  d = 1 / d;
  f = d;

  for (let m = 1; m <= 200; m++) {
    // Even step
    let numerator =
      (m * (b - m) * x) / ((a + 2 * m - 1) * (a + 2 * m));
    d = 1 + numerator * d;
    if (Math.abs(d) < 1e-30) d = 1e-30;
    c = 1 + numerator / c;
    if (Math.abs(c) < 1e-30) c = 1e-30;
    d = 1 / d;
    f *= d * c;

    // Odd step
    numerator =
      -((a + m) * (a + b + m) * x) /
      ((a + 2 * m) * (a + 2 * m + 1));
    d = 1 + numerator * d;
    if (Math.abs(d) < 1e-30) d = 1e-30;
    c = 1 + numerator / c;
    if (Math.abs(c) < 1e-30) c = 1e-30;
    d = 1 / d;
    const delta = d * c;
    f *= delta;

    if (Math.abs(delta - 1) < 1e-10) break;
  }

  return front * f;
}

/** Log-gamma via Stirling's approximation. */
function lgamma(z: number): number {
  // Lanczos approximation
  const g = 7;
  const coef = [
    0.99999999999980993, 676.5203681218851, -1259.1392167224028,
    771.32342877765313, -176.61502916214059, 12.507343278686905,
    -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7,
  ];

  if (z < 0.5) {
    return (
      Math.log(Math.PI / Math.sin(Math.PI * z)) - lgamma(1 - z)
    );
  }

  z -= 1;
  let x = coef[0];
  for (let i = 1; i < g + 2; i++) {
    x += coef[i] / (z + i);
  }

  const t = z + g + 0.5;
  return 0.5 * Math.log(2 * Math.PI) + (z + 0.5) * Math.log(t) - t + Math.log(x);
}
