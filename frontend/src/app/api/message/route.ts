import { NextResponse } from "next/server";
import { BACKEND_BASE_URL } from "@/config/index";

export async function GET() {
  try {
    const response = await fetch(`${BACKEND_BASE_URL}/api/message`);
    const data = await response.json();
    return NextResponse.json(data);
  } catch (error) {
    console.error("Error fetching from Flask backend:", error);
    return NextResponse.json(
      { error: "Failed to fetch message from backend" },
      { status: 500 }
    );
  }
}
