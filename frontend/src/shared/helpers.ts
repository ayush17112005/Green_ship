import { FUELEU_TARGET_2025 } from './constants';

/**
 * Shared Helper Functions
 */

/**
 * Calculate percentage difference between two values
 * Formula: ((comparison / baseline) - 1) × 100
 */
export function calculatePercentDiff(baseline: number, comparison: number): number {
  if (baseline === 0) return 0;
  return ((comparison / baseline) - 1) * 100;
}

/**
 * Check if a route is compliant based on GHG intensity
 */
export function isCompliant(ghgIntensity: number, target: number = FUELEU_TARGET_2025): boolean {
  return ghgIntensity <= target;
}

/**
 * Format number to fixed decimal places
 */
export function formatNumber(num: number, decimals: number = 2): string {
  return num.toFixed(decimals);
}

/**
 * Convert gCO2e to tonnes
 */
export function gCO2eToTonnes(gco2e: number): number {
  return gco2e / 1_000_000;
}

/**
 * Convert tonnes to gCO2e
 */
export function tonnesToGCO2e(tonnes: number): number {
  return tonnes * 1_000_000;
}

/**
 * Validate pool creation
 * - Sum of adjusted CB must be >= 0
 * - Deficit ships cannot exit worse
 * - Surplus ships cannot exit negative
 */
export interface PoolValidationResult {
  isValid: boolean;
  errors: string[];
  totalCB: number;
}

export function validatePool(members: Array<{
  shipId: string;
  adjustedCB: number;
}>): PoolValidationResult {
  const errors: string[] = [];
  
  // Calculate total
  const totalCB = members. reduce((sum, m) => sum + m.adjustedCB, 0);
  
  // Rule 1: Total must be >= 0
  if (totalCB < 0) {
    errors.push('Pool total CB must be non-negative (currently: ' + formatNumber(totalCB) + ')');
  }
  
  // Rule 2 & 3: Individual member validation would happen after greedy allocation
  // (This is simplified - full validation happens on backend)
  
  return {
    isValid: errors.length === 0,
    errors,
    totalCB,
  };
}