import { NextRequest, NextResponse } from "next/server";
import { deletePendingUpload, getUpload } from "@/lib/db";

// GET: download/view a file (mirrors the legacy gridview's "View" link,
// which did Response.BinaryWrite(bytes) with the content-type and filename).
export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const upload = getUpload(Number(id));
  if (!upload) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  return new NextResponse(Buffer.from(upload.data), {
    headers: {
      "Content-Type": upload.mime_type || "application/octet-stream",
      "Content-Disposition": `inline; filename="${upload.filename}"`,
      "Content-Length": String(upload.size),
    },
  });
}

// DELETE: remove a file before the application is submitted (mirrors the
// legacy gridview's "Delete" link / gvDetails_RowDeleting).
export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  deletePendingUpload(Number(id));
  return NextResponse.json({ ok: true });
}
