"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function DeleteApplicationButton({ id }: { id: number }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function handleDelete() {
    if (!confirm("Are you sure you want to delete this application?")) return;
    setBusy(true);
    await fetch(`/api/applications/${id}`, { method: "DELETE" });
    router.refresh();
  }

  return (
    <button
      onClick={handleDelete}
      disabled={busy}
      className="text-red-600 hover:underline text-xs disabled:opacity-50"
    >
      Delete
    </button>
  );
}
