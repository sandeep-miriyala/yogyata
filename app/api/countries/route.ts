import { NextResponse } from "next/server";
import { listCountries } from "@/lib/db";

export async function GET() {
  return NextResponse.json(listCountries());
}
