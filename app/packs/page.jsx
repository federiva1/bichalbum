"use client";
import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import StickerCard from "@/components/StickerCard";
import Countdown from "@/components/Countdown";

export default function PacksPage() {
  const { status } = useSession();
  const router = useRouter();
  const [me, setMe] = useState(null);
  const [opening, setOpening] = useState(false);
  const [drawn, setDrawn] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (status === "unauthenticated") router.push("/login");
  }, [status, router]);

  async function load() {
    const res = await fetch("/api/me");
    if (res.ok) setMe(await res.json());
  }
  useEffect(() => {
    if (status === "authenticated") load();
  }, [status]);

  async function open() {
    setError("");
    setOpening(true);
    setDrawn(null);
    const res = await fetch("/api/packs/open", { method: "POST" });
    const json = await res.json();
    // pequeña pausa para el suspenso del sobre
    setTimeout(() => {
      setOpening(false);
      if (!res.ok) {
        setError(json.error || "Error al abrir el sobre");
      } else {
        setDrawn(json.drawn);
        load();
      }
    }, 900);
  }

  if (status !== "authenticated" || !me) {
    return <div className="text-center py-20 text-white/60">Cargando…</div>;
  }

  const canOpen = me.packs > 0 && !opening;

  return (
    <div className="flex flex-col items-center">
      <h1 className="text-3xl font-black mb-1">Abrir Sobre</h1>
      <p className="text-white/60 mb-6">
        Tenés <b className="text-white">{me.packs}</b> sobre{me.packs === 1 ? "" : "s"} ·{" "}
        {me.packs < me.maxPacks && me.nextPackInMs > 0 ? (
          <>próximo en <Countdown ms={me.nextPackInMs} onDone={load} /></>
        ) : (
          "tope alcanzado"
        )}
      </p>

      {/* El sobre */}
      <AnimatePresence mode="wait">
        {!drawn && (
          <motion.button
            key="pack"
            onClick={canOpen ? open : undefined}
            disabled={!canOpen}
            initial={{ scale: 0.9, opacity: 0 }}
            animate={
              opening
                ? { scale: [1, 1.15, 0.2], rotate: [0, -3, 3, 0], opacity: [1, 1, 0] }
                : { scale: 1, opacity: 1 }
            }
            transition={{ duration: opening ? 0.9 : 0.3 }}
            className="relative disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <div className="w-52 h-72 rounded-xl bg-gradient-to-br from-aaaj-red via-red-600 to-aaaj-dark shadow-2xl flex flex-col items-center justify-center border-4 border-white/20 relative overflow-hidden">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_30%,rgba(255,255,255,0.4),transparent_60%)]" />
              <div className="text-7xl drop-shadow-lg">🔴⚪</div>
              <div className="mt-4 font-black text-xl tracking-wide">AAAJ</div>
              <div className="text-xs text-white/70">SOBRE OFICIAL</div>
            </div>
            {canOpen && (
              <div className="absolute -inset-3 rounded-2xl ring-2 ring-amber-300/50 animate-pulse" />
            )}
          </motion.button>
        )}
      </AnimatePresence>

      {canOpen && !drawn && !opening && (
        <p className="text-amber-300 mt-4 font-semibold animate-pulse">
          ¡Tocá el sobre para abrirlo!
        </p>
      )}

      {error && <p className="text-red-300 mt-4">{error}</p>}

      {/* Revelado de figuritas */}
      {drawn && (
        <div className="w-full">
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mt-2">
            {drawn.map((s, i) => (
              <motion.div
                key={i}
                initial={{ rotateY: 90, opacity: 0, y: 30 }}
                animate={{ rotateY: 0, opacity: 1, y: 0 }}
                transition={{ delay: i * 0.25, type: "spring", stiffness: 120 }}
                className="relative"
              >
                <StickerCard sticker={s} owned count={1} size="sm" />
                {s.isNew ? (
                  <span className="absolute -top-2 left-1/2 -translate-x-1/2 bg-emerald-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow">
                    ¡NUEVA!
                  </span>
                ) : (
                  <span className="absolute -top-2 left-1/2 -translate-x-1/2 bg-gray-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow">
                    repetida
                  </span>
                )}
              </motion.div>
            ))}
          </div>

          <div className="flex justify-center gap-3 mt-8">
            <button
              onClick={() => setDrawn(null)}
              className="bg-white/10 hover:bg-white/20 transition rounded-xl px-5 py-3 font-semibold"
            >
              Listo
            </button>
            {me.packs > 0 && (
              <button
                onClick={open}
                className="bg-aaaj-red hover:brightness-110 transition rounded-xl px-5 py-3 font-bold"
              >
                Abrir otro ({me.packs})
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
