import { NextRequest, NextResponse } from "next/server";
import { createFeedback, listFeedback } from "@/lib/db";

export async function GET() {
  return NextResponse.json(listFeedback());
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { firstName, email, phone, address, countryCode, comments } = body ?? {};

  if (!firstName?.trim() || !email?.trim() || !comments?.trim()) {
    return NextResponse.json({ error: "Name, email and comments are required" }, { status: 400 });
  }

  const result = createFeedback({
    firstName,
    email,
    phone: phone || "",
    address: address || "",
    countryCode: countryCode || "",
    comments,
  });
  return NextResponse.json({ id: result.id, message: "Thanks for your feedback!" });
}
