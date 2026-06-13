"use client";
import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import StickerCard from "@/components/StickerCard";

const EMPTY = {
  number: "", name: "", position: "DEF", birthDate: "", birthPlace: "",
  nationality: "ARG", rarity: "common", isCaptain: false, isSpecial: false, imageUrl: "",
};

export default function AdminPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [data, setData] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    if (status === "authenticated" && !session?.user?.isAdmin) router.push("/");
    if (status === "unauthenticated") router.push("/login");
  }, [status, session, router]);

  async function load() {
    const res = await fetch("/api/admin/stickers");
    if (res.ok) setData(await res.json());
  }
  useEffect(() => {
    if (status === "authenticated" && session?.user?.isAdmin) load();
  }, [status, session]);

  async function save(e) {
    e.preventDefault();
    setMsg("");
    const res = await fetch("/api/admin/stickers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const json = await res.json();
    if (res.ok) {
      setMsg(`Figurita #${json.sticker.number} guardada.`);
      setForm(EMPTY);
      load();
    } else setMsg(json.error || "Error");
  }

  function edit(s) {
    setForm({ ...EMPTY, ...s, birthDate: s.birthDate || "", imageUrl: s.imageUrl || "" });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  if (status !== "authenticated" || !session?.user?.isAdmin || !data) {
    return <div className="text-center py-20 text-white/60">Cargando panel…</div>;
  }

  const f = (k) => (e) =>
    setForm({ ...form, [k]: e.target.type === "checkbox" ? e.target.checked : e.target.value });

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-black">Panel Admin</h1>
        <div className="text-sm text-white/60">
          {data.stats.userCount} usuarios · {data.stats.stickerCount} figuritas
        </div>
      </div>

      {/* Formulario crear/editar */}
      <section className="bg-white/5 border border-white/10 rounded-2xl p-5">
        <h2 className="font-bold mb-4">Cargar / editar figurita</h2>
        <div className="grid md:grid-cols-[1fr_auto] gap-6">
          <form onSubmit={save} className="grid sm:grid-cols-2 gap-3">
            <Field label="Número *"><input type="number" value={form.number} onChange={f("number")} className="inp" required /></Field>
            <Field label="Nombre / Apellido *"><input value={form.name} onChange={f("name")} className="inp" required /></Field>
            <Field label="Posición">
              <select value={form.position} onChange={f("position")} className="inp">
                {["ARQ", "DEF", "MED", "DEL", "ESCUDO"].map((p) => <option key={p}>{p}</option>)}
              </select>
            </Field>
            <Field label="Nacionalidad">
              <select value={form.nationality} onChange={f("nationality")} className="inp">
                {["ARG", "CHI", "URU", "PAR", "BRA", "COL"].map((p) => <option key={p}>{p}</option>)}
              </select>
            </Field>
            <Field label="Fecha nac. (dd.mm.aaaa)"><input value={form.birthDate} onChange={f("birthDate")} className="inp" placeholder="11.03.1995" /></Field>
            <Field label="Lugar nac."><input value={form.birthPlace} onChange={f("birthPlace")} className="inp" placeholder="BS.AS. - ARG" /></Field>
            <Field label="Rareza">
              <select value={form.rarity} onChange={f("rarity")} className="inp">
                <option value="common">Común</option>
                <option value="rare">Rara</option>
                <option value="legendary">Legendaria</option>
              </select>
            </Field>
            <Field label="URL de la foto"><input value={form.imageUrl} onChange={f("imageUrl")} className="inp" placeholder="/stickers/25.png" /></Field>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.isCaptain} onChange={f("isCaptain")} /> Capitán</label>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.isSpecial} onChange={f("isSpecial")} /> Especial</label>
            <div className="sm:col-span-2 flex gap-3">
              <button className="bg-aaaj-red hover:brightness-110 rounded-lg px-5 py-2 font-bold">Guardar</button>
              <button type="button" onClick={() => setForm(EMPTY)} className="bg-white/10 rounded-lg px-5 py-2">Limpiar</button>
              {msg && <span className="text-amber-300 text-sm self-center">{msg}</span>}
            </div>
          </form>

          {/* Preview en vivo */}
          <div className="w-40">
            <div className="text-xs text-white/50 mb-2 text-center">Vista previa</div>
            <StickerCard
              sticker={{
                ...form,
                number: Number(form.number) || 0,
                name: form.name || "JUGADOR",
              }}
              owned
            />
          </div>
        </div>
      </section>

      {/* Listado */}
      <section>
        <h2 className="font-bold mb-3">Catálogo</h2>
        <div className="grid grid-cols-3 sm:grid-cols-5 md:grid-cols-7 gap-3">
          {data.stickers.map((s) => (
            <button key={s.id} onClick={() => edit(s)} className="text-left hover:scale-105 transition">
              <StickerCard sticker={s} owned size="sm" />
            </button>
          ))}
        </div>
      </section>

      <style jsx global>{`
        .inp {
          width: 100%;
          border-radius: 0.5rem;
          padding: 0.5rem 0.75rem;
          color: #111827;
        }
      `}</style>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <div>
      <label className="text-xs text-white/60 block mb-1">{label}</label>
      {children}
    </div>
  );
}
