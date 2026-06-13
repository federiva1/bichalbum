"use client";
import { useEffect, useState } from "react";

export default function Countdown({ ms, onDone }) {
  const [remaining, setRemaining] = useState(ms);

  useEffect(() => setRemaining(ms), [ms]);

  useEffect(() => {
    if (remaining <= 0) return;
    const t = setInterval(() => {
      setRemaining((r) => {
        if (r <= 1000) {
          clearInterval(t);
          onDone?.();
          return 0;
        }
        return r - 1000;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [remaining > 0]); // eslint-disable-line

  const totalSec = Math.max(0, Math.floor(remaining / 1000));
  const h = String(Math.floor(totalSec / 3600)).padStart(2, "0");
  const m = String(Math.floor((totalSec % 3600) / 60)).padStart(2, "0");
  const s = String(totalSec % 60).padStart(2, "0");

  return (
    <span className="font-mono tabular-nums">
      {h}:{m}:{s}
    </span>
  );
}
