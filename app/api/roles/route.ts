import { NextResponse } from "next/server";
import { listRoles } from "@/lib/db";

export async function GET() {
  return NextResponse.json(listRoles());
}
