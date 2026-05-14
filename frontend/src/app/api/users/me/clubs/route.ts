import { NextResponse } from "next/server";
import { BACKEND_BASE_URL } from "@/config/index";
import { createClient } from "@/lib/supabase/server";

export async function GET() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getSession();
  const accessToken = data.session?.access_token;

  try {
    const response = await fetch(`${BACKEND_BASE_URL}/api/users/me/clubs`, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });
    const data = await response.json();
    return NextResponse.json(data);
  } catch (error) {
    console.error("Error fetching from Flask backend:", error);
    return NextResponse.json(
      { error: "Failed to fetch clubs from backend" },
      { status: 500 }
    );
  }
}
