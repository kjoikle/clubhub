/**
 * Multi-Armed Bandit (MAB) - Epsilon-Greedy Algorithm
 *
 * This implements a simple epsilon-greedy strategy for A/B testing:
 * - With probability epsilon (ε), we explore by showing a random variant
 * - With probability (1-ε), we exploit by showing the best-performing variant
 */

export interface Variant {
  id: number;
  variant_name: string;
  impressions: number;
  clicks: number;
  created_at: string;
}

export interface VariantStats {
  variant_name: string;
  ctr: number; // Click-through rate
  impressions: number;
  clicks: number;
}

/**
 * Calculate click-through rate (CTR) for a variant
 */
export function calculateCTR(clicks: number, impressions: number): number {
  if (impressions === 0) return 0;
  return clicks / impressions;
}

/**
 * Epsilon-Greedy Algorithm
 *
 * @param variants - Array of variant statistics
 * @param epsilon - Exploration rate (0-1). Default is 0.1 (10% exploration)
 * @returns The selected variant name
 */
export function selectVariant(variants: Variant[], epsilon: number = 0.1): string {
  if (variants.length === 0) {
    throw new Error('No variants available');
  }

  // If only one variant exists, return it
  if (variants.length === 1) {
    return variants[0].variant_name;
  }

  // Calculate CTR for each variant
  const variantStats: VariantStats[] = variants.map(v => ({
    variant_name: v.variant_name,
    ctr: calculateCTR(v.clicks, v.impressions),
    impressions: v.impressions,
    clicks: v.clicks
  }));

  // Exploration: with probability epsilon, choose a random variant
  if (Math.random() < epsilon) {
    const randomIndex = Math.floor(Math.random() * variants.length);
    return variants[randomIndex].variant_name;
  }

  // Exploitation: choose the variant with the highest CTR
  // If there's a tie (or all have 0 impressions), choose randomly among the best
  const maxCTR = Math.max(...variantStats.map(v => v.ctr));
  const bestVariants = variantStats.filter(v => v.ctr === maxCTR);

  // If all variants have 0 impressions (cold start), choose randomly
  if (maxCTR === 0) {
    const randomIndex = Math.floor(Math.random() * bestVariants.length);
    return bestVariants[randomIndex].variant_name;
  }

  // If multiple variants have the same max CTR, choose randomly among them
  const randomIndex = Math.floor(Math.random() * bestVariants.length);
  return bestVariants[randomIndex].variant_name;
}

/**
 * Get statistics for all variants (useful for analytics)
 */
export function getVariantStatistics(variants: Variant[]): VariantStats[] {
  return variants.map(v => ({
    variant_name: v.variant_name,
    ctr: calculateCTR(v.clicks, v.impressions),
    impressions: v.impressions,
    clicks: v.clicks
  }));
}
