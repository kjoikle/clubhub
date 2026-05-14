import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { selectVariant, type Variant } from '@/lib/mab';

/**
 * GET /api/mab/variant
 *
 * Returns a variant name to display based on the Multi-Armed Bandit algorithm.
 * Also increments the impression count for the selected variant.
 */
export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient();

    // Fetch all variants from the database
    const { data: variants, error } = await supabase
      .from('mab_test_variants')
      .select('*')
      .order('id', { ascending: true });

    if (error) {
      console.error('Error fetching variants:', error);
      return NextResponse.json(
        { error: 'Failed to fetch variants' },
        { status: 500 }
      );
    }

    if (!variants || variants.length === 0) {
      return NextResponse.json(
        { error: 'No variants configured' },
        { status: 404 }
      );
    }

    // Select a variant using epsilon-greedy algorithm
    // Using epsilon = 0.1 (10% exploration, 90% exploitation)
    const selectedVariantName = selectVariant(variants as Variant[], 0.1);

    // Find the variant object
    const selectedVariant = variants.find(
      v => v.variant_name === selectedVariantName
    );

    if (!selectedVariant) {
      return NextResponse.json(
        { error: 'Variant selection failed' },
        { status: 500 }
      );
    }

    // Increment the impression count for this variant
    const { error: updateError } = await supabase
      .from('mab_test_variants')
      .update({ impressions: selectedVariant.impressions + 1 })
      .eq('id', selectedVariant.id);

    if (updateError) {
      console.error('Error updating impressions:', updateError);
      // Don't fail the request, just log the error
    }

    return NextResponse.json({
      variant: selectedVariantName,
      stats: {
        impressions: selectedVariant.impressions,
        clicks: selectedVariant.clicks
      }
    });

  } catch (error) {
    console.error('Unexpected error in variant selection:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
