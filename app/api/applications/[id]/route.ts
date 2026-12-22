import { NextRequest, NextResponse } from "next/server";
import { deleteApplication, listFilesForApplication } from "@/lib/db";

// Mirrors the legacy DeleteRecord.aspx admin page.
export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  deleteApplication(Number(id));
  return NextResponse.json({ ok: true });
}

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return NextResponse.json(listFilesForApplication(Number(id)));
}
