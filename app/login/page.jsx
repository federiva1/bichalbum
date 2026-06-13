"use client";
import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const [nickname, setNickname] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const googleEnabled = process.env.NEXT_PUBLIC_GOOGLE_ENABLED === "1";

  async function loginNick(e) {
    e.preventDefault();
    if (nickname.trim().length < 2) return;
    setLoading(true);
    const res = await signIn("credentials", {
      nickname,
      redirect: false,
    });
    setLoading(false);
    if (res?.ok) router.push("/");
  }

  return (
    <div className="min-h-[80vh] flex flex-col items-center justify-center">
      <div className="text-center mb-8">
        <div className="text-6xl mb-3">🔴⚪</div>
        <h1 className="text-3xl font-black tracking-tight">Álbum del Bicho</h1>
        <p className="text-white/60 mt-1">
          Coleccioná, abrí sobres y completá el álbum de Argentinos Juniors.
        </p>
      </div>

      <div className="w-full max-w-sm bg-white/5 border border-white/10 rounded-2xl p-6 backdrop-blur">
        <form onSubmit={loginNick} className="space-y-3">
          <label className="block text-sm text-white/70">Elegí tu apodo</label>
          <input
            value={nickname}
            onChange={(e) => setNickname(e.target.value)}
            placeholder="ej: bichocolorado92"
            className="w-full rounded-lg px-4 py-3 text-gray-900 font-semibold outline-none"
            maxLength={20}
          />
          <button
            disabled={loading}
            className="w-full bg-aaaj-red hover:brightness-110 transition rounded-lg py-3 font-bold disabled:opacity-50"
          >
            {loading ? "Entrando..." : "Entrar"}
          </button>
        </form>

        {googleEnabled && (
          <>
            <div className="my-4 flex items-center gap-2 text-white/40 text-xs">
              <div className="h-px bg-white/20 flex-1" /> o <div className="h-px bg-white/20 flex-1" />
            </div>
            <button
              onClick={() => signIn("google", { callbackUrl: "/" })}
              className="w-full bg-white text-gray-800 rounded-lg py-3 font-bold hover:bg-gray-100 transition"
            >
              Entrar con Google
            </button>
          </>
        )}
      </div>
    </div>
  );
}
