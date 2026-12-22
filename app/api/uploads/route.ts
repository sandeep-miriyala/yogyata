import { randomUUID } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { savePendingUpload } from "@/lib/db";

// Mirrors the legacy "Upload" button on the registration form: a file can
// be attached before the rest of the application is submitted. It's stored
// unattached (application_id = NULL) until /api/applications attaches it.
export async function POST(req: NextRequest) {
  const form = await req.formData();
  const file = form.get("file");

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "No file provided" }, { status: 400 });
  }
  if (file.size === 0) {
    return NextResponse.json({ error: "File is empty" }, { status: 400 });
  }
  const MAX_SIZE = 10 * 1024 * 1024; // 10 MB
  if (file.size > MAX_SIZE) {
    return NextResponse.json({ error: "File exceeds 10 MB limit" }, { status: 400 });
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const ext = file.name.includes(".") ? file.name.split(".").pop()! : "";

  const id = savePendingUpload({
    guid: randomUUID(),
    filename: file.name,
    ext,
    mimeType: file.type || "application/octet-stream",
    size: file.size,
    data: buffer,
  });

  return NextResponse.json({ id, filename: file.name, size: file.size });
}
