import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

/**
 * POST /api/mab/track
 *
 * Records a button click (conversion) for a specific variant.
 * Increments the click count for the variant.
 *
 * Request body:
 * {
 *   "variant": "variant_a" | "variant_b" | "variant_c"
 * }
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { variant } = body;

    if (!variant || typeof variant !== 'string') {
      return NextResponse.json(
        { error: 'Variant name is required' },
        { status: 400 }
      );
    }

    const supabase = await createClient();

    // Find the variant by name
    const { data: variantData, error: fetchError } = await supabase
      .from('mab_test_variants')
      .select('*')
      .eq('variant_name', variant)
      .single();

    if (fetchError || !variantData) {
      console.error('Error fetching variant:', fetchError);
      return NextResponse.json(
        { error: 'Variant not found' },
        { status: 404 }
      );
    }

    // Increment the click count
    const { error: updateError } = await supabase
      .from('mab_test_variants')
      .update({ clicks: variantData.clicks + 1 })
      .eq('id', variantData.id);

    if (updateError) {
      console.error('Error updating clicks:', updateError);
      return NextResponse.json(
        { error: 'Failed to record click' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      variant,
      clicks: variantData.clicks + 1
    });

  } catch (error) {
    console.error('Unexpected error tracking click:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
