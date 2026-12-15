"use client";

import { useState } from "react";
import { Unlock } from "lucide-react";

export function UnlockQuotaButton({ userId }: { userId: string }) {
  const [done, setDone] = useState(false);

  const handleUnlock = async () => {
    await fetch("/api/admin/calibration", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "UNLOCK_USER_QUOTA", userId }),
    });
    setDone(true);
  };

  return (
    <button
      type="button"
      onClick={handleUnlock}
      disabled={done}
      className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl border border-white/15 text-xs text-dluxo-stone hover:text-dluxo-bronzeLight transition disabled:opacity-50"
    >
      <Unlock className="w-3.5 h-3.5" />
      {done ? "Cota Liberada!" : "Destravar Cota Extra"}
    </button>
  );
}
