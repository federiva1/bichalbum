"use client";
import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import StickerCard from "@/components/StickerCard";
import Countdown from "@/components/Countdown";

const GROUPS = [
  { key: "ESCUDO", label: "Escudo" },
  { key: "ARQ", label: "Arqueros" },
  { key: "DEF", label: "Defensores" },
  { key: "MED", label: "Mediocampistas" },
  { key: "DEL", label: "Delanteros" },
];

export default function AlbumPage() {
  const { status } = useSession();
  const router = useRouter();
  const [data, setData] = useState(null);

  useEffect(() => {
    if (status === "unauthenticated") router.push("/login");
  }, [status, router]);

  async function load() {
    const res = await fetch("/api/me");
    if (res.ok) setData(await res.json());
  }
  useEffect(() => {
    if (status === "authenticated") load();
  }, [status]);

  if (status !== "authenticated" || !data) {
    return <div className="text-center py-20 text-white/60">Cargando álbum…</div>;
  }

  const pct = Math.round((data.progress.completed / data.progress.total) * 100);

  return (
    <div>
      {/* Header con progreso y accesos */}
      <div className="bg-white/5 border border-white/10 rounded-2xl p-5 mb-6">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <h1 className="text-2xl font-black">Hola, {data.user.nickname} 👋</h1>
            <p className="text-white/60 text-sm">
              {data.progress.completed} de {data.progress.total} figuritas · {pct}% completo
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-center">
              <div className="text-xs text-white/50">Sobres</div>
              <div className="text-2xl font-black">{data.packs}</div>
            </div>
            <Link
              href="/packs"
              className="bg-aaaj-red hover:brightness-110 transition rounded-xl px-5 py-3 font-bold"
            >
              Abrir sobres
            </Link>
          </div>
        </div>

        {/* Barra de progreso */}
        <div className="mt-4 h-3 bg-black/30 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-amber-400 to-emerald-400 transition-all"
            style={{ width: `${pct}%` }}
          />
        </div>

        {data.packs < data.maxPacks && data.nextPackInMs > 0 && (
          <p className="text-white/50 text-xs mt-2">
            Nuevo sobre en{" "}
            <Countdown ms={data.nextPackInMs} onDone={load} />
          </p>
        )}
      </div>

      {/* Álbum por secciones */}
      {GROUPS.map((g) => {
        const items = data.collection.filter((s) => (s.position || "") === g.key);
        if (items.length === 0) return null;
        return (
          <section key={g.key} className="mb-8">
            <h2 className="text-lg font-bold mb-3 text-white/90 border-l-4 border-aaaj-red pl-2">
              {g.label}
            </h2>
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3">
              {items.map((s) => (
                <StickerCard
                  key={s.id}
                  sticker={s}
                  owned={s.owned}
                  count={s.count}
                  size="sm"
                />
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
