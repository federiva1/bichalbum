"use client";
import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";

export default function TradesPage() {
  const { status } = useSession();
  const router = useRouter();
  const [data, setData] = useState(null);
  const [form, setForm] = useState({ receiverNick: "", offerNumber: "", wantNumber: "" });
  const [msg, setMsg] = useState("");

  useEffect(() => {
    if (status === "unauthenticated") router.push("/login");
  }, [status, router]);

  async function load() {
    const res = await fetch("/api/trades");
    if (res.ok) setData(await res.json());
  }
  useEffect(() => {
    if (status === "authenticated") load();
  }, [status]);

  async function createTrade(e) {
    e.preventDefault();
    setMsg("");
    const res = await fetch("/api/trades", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const json = await res.json();
    if (res.ok) {
      setMsg("¡Oferta enviada!");
      setForm({ receiverNick: "", offerNumber: "", wantNumber: "" });
      load();
    } else {
      setMsg(json.error || "Error");
    }
  }

  async function respond(id, action) {
    const res = await fetch(`/api/trades/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action }),
    });
    const json = await res.json();
    if (!res.ok) setMsg(json.error || "Error");
    load();
  }

  if (status !== "authenticated" || !data) {
    return <div className="text-center py-20 text-white/60">Cargando…</div>;
  }

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-black">Zona de Intercambio</h1>

      {/* Crear oferta */}
      <section className="bg-white/5 border border-white/10 rounded-2xl p-5">
        <h2 className="font-bold mb-3">Proponer un cambio</h2>
        <form onSubmit={createTrade} className="grid sm:grid-cols-4 gap-3 items-end">
          <div>
            <label className="text-xs text-white/60">Apodo del otro hincha</label>
            <input
              value={form.receiverNick}
              onChange={(e) => setForm({ ...form, receiverNick: e.target.value })}
              className="w-full rounded-lg px-3 py-2 text-gray-900"
              placeholder="ej: bicho92"
            />
          </div>
          <div>
            <label className="text-xs text-white/60">Doy (repetida)</label>
            <select
              value={form.offerNumber}
              onChange={(e) => setForm({ ...form, offerNumber: e.target.value })}
              className="w-full rounded-lg px-3 py-2 text-gray-900"
            >
              <option value="">—</option>
              {data.myDupes.map((d) => (
                <option key={d.number} value={d.number}>
                  #{d.number} {d.name} (x{d.count})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-xs text-white/60">Quiero (me falta)</label>
            <select
              value={form.wantNumber}
              onChange={(e) => setForm({ ...form, wantNumber: e.target.value })}
              className="w-full rounded-lg px-3 py-2 text-gray-900"
            >
              <option value="">—</option>
              {data.missing.map((m) => (
                <option key={m.number} value={m.number}>
                  #{m.number} {m.name}
                </option>
              ))}
            </select>
          </div>
          <button className="bg-aaaj-red hover:brightness-110 transition rounded-lg py-2 font-bold">
            Enviar
          </button>
        </form>
        {msg && <p className="text-amber-300 text-sm mt-3">{msg}</p>}
      </section>

      {/* Intercambios pendientes */}
      <section>
        <h2 className="font-bold mb-3">Cambios pendientes</h2>
        {data.trades.length === 0 ? (
          <p className="text-white/50 text-sm">No tenés cambios pendientes.</p>
        ) : (
          <ul className="space-y-2">
            {data.trades.map((t) => (
              <li
                key={t.id}
                className="bg-white/5 border border-white/10 rounded-xl p-4 flex items-center justify-between flex-wrap gap-3"
              >
                <span className="text-sm">
                  {t.incoming ? (
                    <>
                      <b>{t.otherNick}</b> te ofrece la <b>#{t.offerNumber}</b> y quiere tu{" "}
                      <b>#{t.wantNumber}</b>
                    </>
                  ) : (
                    <>
                      Le ofreciste a <b>{t.otherNick}</b> la <b>#{t.offerNumber}</b> por su{" "}
                      <b>#{t.wantNumber}</b>
                    </>
                  )}
                </span>
                <div className="flex gap-2">
                  {t.incoming ? (
                    <>
                      <button
                        onClick={() => respond(t.id, "accept")}
                        className="bg-emerald-500 hover:brightness-110 rounded-lg px-3 py-1.5 text-sm font-bold"
                      >
                        Aceptar
                      </button>
                      <button
                        onClick={() => respond(t.id, "reject")}
                        className="bg-white/10 hover:bg-white/20 rounded-lg px-3 py-1.5 text-sm"
                      >
                        Rechazar
                      </button>
                    </>
                  ) : (
                    <button
                      onClick={() => respond(t.id, "cancel")}
                      className="bg-white/10 hover:bg-white/20 rounded-lg px-3 py-1.5 text-sm"
                    >
                      Cancelar
                    </button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
