import { NextResponse, NextRequest } from "next/server";
import { BACKEND_BASE_URL } from "@/config/index";
import { createClient } from "@/lib/supabase/server";

// gets a club's analytics
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ club_id: string }> }
) {
  try {
    const supabase = await createClient();
    const { data } = await supabase.auth.getSession();
    const accessToken = data.session?.access_token;

    // get the display choice from the query params
    const { searchParams } = new URL(request.url);
    const displayChoice = searchParams.get("displayChoice") || "current-year";

    const { club_id } = await params;
    const backendUrl = `${BACKEND_BASE_URL}/api/clubs/${club_id}/analytics?displayChoice=${displayChoice}`;

    const response = await fetch(backendUrl, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });
    const dataB = await response.json();
    return NextResponse.json(dataB);
  } catch (error) {
    console.error("Error fetching from Flask backend:", error);
    return NextResponse.json(
      { error: "Failed to fetch analytics from backend" },
      { status: 500 }
    );
  }
}
