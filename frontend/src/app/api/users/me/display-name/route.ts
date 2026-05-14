import { NextRequest, NextResponse } from "next/server";
import { BACKEND_BASE_URL } from "@/config/index";
import { createClient } from "@/lib/supabase/server";

export async function PUT(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data } = await supabase.auth.getSession();
    const accessToken = data.session?.access_token;
    if (!accessToken) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const body = await request.json();
    const response = await fetch(
      `${BACKEND_BASE_URL}/api/users/me/display-name`,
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
    return NextResponse.json(dataB, { status: response.status });
  } catch (error) {
    console.error("Error updating display name:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
