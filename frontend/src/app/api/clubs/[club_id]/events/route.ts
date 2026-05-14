import { NextResponse, NextRequest } from "next/server";
import { BACKEND_BASE_URL } from "@/config/index";
import { createClient } from "@/lib/supabase/server";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ club_id: string }> }
) {
  try {
    const supabase = await createClient();
    const { data } = await supabase.auth.getSession();
    const accessToken = data.session?.access_token;

    const { club_id } = await params;
    const response = await fetch(
      `${BACKEND_BASE_URL}/api/clubs/${club_id}/events/`,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      }
    );
    const eventsData = await response.json();

    return NextResponse.json(eventsData);
  } catch (error) {
    console.error("Error fetching from Flask backend:", error);
    return NextResponse.json(
      { error: "Failed to fetch events from backend" },
      { status: 500 }
    );
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ club_id: string }> }
) {
  try {
    const supabase = await createClient();
    const { data } = await supabase.auth.getSession();
    const accessToken = data.session?.access_token;

    const body = await request.json();
    const { club_id } = await params;

    const response = await fetch(
      `${BACKEND_BASE_URL}/api/clubs/${club_id}/events/`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
      }
    );
    const eventData = await response.json();

    return NextResponse.json(eventData);
  } catch (error) {
    console.error("Error accessing Flask backend:", error);
    return NextResponse.json(
      { error: "Failed to create event from backend" },
      { status: 500 }
    );
  }
}
