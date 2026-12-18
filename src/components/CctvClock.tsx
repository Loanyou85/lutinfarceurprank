"use client";

import { useEffect, useState } from "react";
import { formatClock } from "@/lib/prompt";

/** Heure nocturne qui défile, façon caméra de surveillance. */
export function CctvClock({ start = 3 * 3600 + 12 * 60 + 7 }: { start?: number }) {
  const [t, setT] = useState(start);
  useEffect(() => {
    const id = setInterval(() => setT((v) => (v >= start + 600 ? start : v + 1)), 1000);
    return () => clearInterval(id);
  }, [start]);
  return <span suppressHydrationWarning>{formatClock(t)}</span>;
}
