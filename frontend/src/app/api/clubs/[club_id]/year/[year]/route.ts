import { NextRequest, NextResponse } from "next/server";
import { BACKEND_BASE_URL } from "@/config/index";
import { createClient } from "@/lib/supabase/server";

// get a record for a specific year for a specific club by id or by current year
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ club_id: string; year: string }> }
) {
  try {
    const supabase = await createClient();
    const { data } = await supabase.auth.getSession();
    const accessToken = data.session?.access_token;

    const { club_id, year } = await params;
    const response = await fetch(
      `${BACKEND_BASE_URL}/api/clubs/${club_id}/year/${year}`,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      }
    );
    const dataB = await response.json();
    return NextResponse.json(dataB);
  } catch (error) {
    console.error("Error fetching from Flask backend:", error);
    return NextResponse.json(
      { error: "Failed to fetch club year data from backend" },
      { status: 500 }
    );
  }
}

// update or create a record for a specific year for a specific club (upsert)
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ club_id: string; year: string }> }
) {
  try {
    const supabase = await createClient();
    const { data } = await supabase.auth.getSession();
    const accessToken = data.session?.access_token;

    const body = await request.json();

    const { club_id, year } = await params;
    const response = await fetch(
      `${BACKEND_BASE_URL}/api/clubs/${club_id}/year/${year}`,
      {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
      }
    );
    const dataB = await response.json();
    return NextResponse.json(dataB);
  } catch (error) {
    console.error("Error fetching from Flask backend:", error);
    return NextResponse.json(
      { error: "Failed to update club year data from backend" },
      { status: 500 }
    );
  }
}
