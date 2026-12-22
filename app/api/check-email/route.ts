import { NextRequest, NextResponse } from "next/server";
import { isEmailTaken } from "@/lib/db";

// Mirrors the legacy "CheckAvliblity" button: tell the applicant up front
// whether their email is already registered, before they fill in the rest
// of the form.
export async function GET(req: NextRequest) {
  const email = req.nextUrl.searchParams.get("email")?.trim() || "";
  if (!email) {
    return NextResponse.json({ error: "email is required" }, { status: 400 });
  }
  const taken = isEmailTaken(email);
  return NextResponse.json({
    taken,
    // Same behavior as the legacy "CheckAvliblity" button; the original's
    // messages had typos ("Alreday", "Avliable") that are fixed here.
    message: taken
      ? "This email is already registered. Please use a different one."
      : "This email is available.",
  });
}
