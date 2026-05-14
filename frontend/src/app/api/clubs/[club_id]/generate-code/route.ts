import { NextRequest, NextResponse } from "next/server";
import { BACKEND_BASE_URL } from "@/config/index";
import { createClient } from "@/lib/supabase/server";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ club_id: string }> }
) {
  try {
    const supabase = await createClient();
    const { data: sessionData } = await supabase.auth.getSession();
    const accessToken = sessionData.session?.access_token;

    const { club_id } = await params;

    const response = await fetch(
      `${BACKEND_BASE_URL}/api/clubs/${club_id}/generate-code`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      }
    );

    const data = await response.json();

    if (!response.ok) {
      return NextResponse.json(data, { status: response.status });
    }

    return NextResponse.json(data);
  } catch (error) {
    console.error("Error generating join code:", error);
    return NextResponse.json(
      { error: "Failed to generate join code" },
      { status: 500 }
    );
  }
}
