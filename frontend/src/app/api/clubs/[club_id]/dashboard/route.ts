import { NextResponse, NextRequest } from "next/server";
import { BACKEND_BASE_URL } from "@/config/index";
import { createClient } from "@/lib/supabase/server";

// gets a club's dashboard stats
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ club_id: string }> }
) {
  try {
    const supabase = await createClient();
    const { data } = await supabase.auth.getSession();
    const accessToken = data.session?.access_token;

    const { club_id } = await params;
    // Relay any `year` query parameter from the incoming request to the backend
    const incomingUrl = new URL(request.url);
    const year = incomingUrl.searchParams.get("year");
    const backendUrl = `${BACKEND_BASE_URL}/api/clubs/${club_id}/dashboard${
      year ? `?year=${encodeURIComponent(year)}` : ""
    }`;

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
      { error: "Failed to fetch dashboard stats from backend" },
      { status: 500 }
    );
  }
}
