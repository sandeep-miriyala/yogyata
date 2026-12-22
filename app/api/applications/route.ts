import { NextRequest, NextResponse } from "next/server";
import { createApplication, listApplications } from "@/lib/db";

export async function GET() {
  return NextResponse.json(listApplications());
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { firstName, lastName, email, password, roleId, pendingFileIds } = body ?? {};

  if (!firstName?.trim() || !lastName?.trim() || !email?.trim() || !password?.trim() || !roleId) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }
  if (String(password).length < 6) {
    return NextResponse.json({ error: "Password must be at least 6 characters" }, { status: 400 });
  }

  try {
    const result = createApplication({
      firstName,
      lastName,
      email,
      password,
      roleId: Number(roleId),
      pendingFileIds: Array.isArray(pendingFileIds) ? pendingFileIds.map(Number) : [],
    });
    return NextResponse.json({ id: result.id, message: "Your application has been submitted successfully." });
  } catch (err) {
    if (err instanceof Error && err.message === "EMAIL_TAKEN") {
      return NextResponse.json({ error: "This email is already registered." }, { status: 409 });
    }
    console.error(err);
    return NextResponse.json({ error: "Could not save your application." }, { status: 500 });
  }
}
