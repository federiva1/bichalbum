"use client";
import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { usePathname } from "next/navigation";

export default function NavBar() {
  const { data: session } = useSession();
  const pathname = usePathname();
  if (pathname === "/login") return null;

  const link = (href, label) => (
    <Link
      href={href}
      className={`px-3 py-1.5 rounded-md text-sm font-semibold transition ${
        pathname === href
          ? "bg-white text-aaaj-dark"
          : "text-white/80 hover:bg-white/10"
      }`}
    >
      {label}
    </Link>
  );

  return (
    <nav className="sticky top-0 z-50 bg-aaaj-deep/80 backdrop-blur border-b border-white/10">
      <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between">
        <Link href="/" className="font-black tracking-tight text-lg">
          AAAJ <span className="text-white/60 font-medium">Album</span>
        </Link>
        <div className="flex items-center gap-1">
          {link("/", "Álbum")}
          {link("/packs", "Paquetes")}
          {link("/trades", "Cambios")}
          {session?.user?.isAdmin && link("/admin", "Admin")}
          {session ? (
            <button
              onClick={() => signOut({ callbackUrl: "/login" })}
              className="ml-2 text-xs text-white/50 hover:text-white"
            >
              Salir
            </button>
          ) : null}
        </div>
      </div>
    </nav>
  );
}
