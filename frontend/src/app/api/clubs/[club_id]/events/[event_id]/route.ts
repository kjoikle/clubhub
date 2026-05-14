import { NextResponse, NextRequest } from "next/server";
import { BACKEND_BASE_URL } from "@/config/index";
import { createClient } from "@/lib/supabase/server";

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ club_id: string; event_id: string }> }
) {
  try {
    const supabase = await createClient();
    const { data } = await supabase.auth.getSession();
    const accessToken = data.session?.access_token;

    const { club_id, event_id } = await params;
    const body = await request.json();

    const response = await fetch(
      `${BACKEND_BASE_URL}/api/clubs/${club_id}/events/${event_id}`,
      {
        method: "PUT",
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
      { error: "Failed to update event from backend" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ club_id: string; event_id: string }> }
) {
  try {
    const supabase = await createClient();
    const { data } = await supabase.auth.getSession();
    const accessToken = data.session?.access_token;

    const { club_id, event_id } = await params;
    const response = await fetch(
      `${BACKEND_BASE_URL}/api/clubs/${club_id}/events/${event_id}`,
      {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
      }
    );
    const dataB = await response.json();
    return NextResponse.json(dataB);
  } catch (error) {
    console.error("Error accessing Flask backend:", error);
    return NextResponse.json(
      { error: "Failed to delete event from backend" },
      { status: 500 }
    );
  }
}
