"use client";

const FLAGS = {
  ARG: "🇦🇷",
  CHI: "🇨🇱",
  URU: "🇺🇾",
  PAR: "🇵🇾",
  BRA: "🇧🇷",
  COL: "🇨🇴",
};

const RARITY_RING = {
  common: "ring-gray-300",
  rare: "ring-amber-400",
  legendary: "ring-fuchsia-500",
};

// Tarjeta de figurita que replica el estilo del diseño oficial del club.
// `owned`=false la muestra en silueta (hueco del álbum por completar).
export default function StickerCard({ sticker, owned = true, count = 1, size = "md" }) {
  const dims =
    size === "sm" ? "w-full" : size === "lg" ? "w-64" : "w-full";
  const isEscudo = sticker.position === "ESCUDO";

  // Figuritas con imagen original del club: mostrar la imagen completa como card
  if (owned && sticker.imageUrl && sticker.isSpecial) {
    return (
      <div className={`relative ${dims} aspect-[205/282] select-none`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={sticker.imageUrl}
          alt={sticker.name}
          className={`h-full w-full rounded-md object-cover shadow-md ring-2 ${
            RARITY_RING[sticker.rarity] || "ring-gray-300"
          }`}
        />
        {owned && count > 1 && (
          <span className="absolute -top-2 -right-2 bg-emerald-500 text-white text-xs font-bold h-6 min-w-6 px-1 rounded-full flex items-center justify-center shadow">
            x{count}
          </span>
        )}
      </div>
    );
  }

  // Figuritas sin foto original: diseño CSS con silueta / foto FotMob
  return (
    <div className={`relative ${dims} aspect-[3/4] select-none`}>
      <div
        className={`h-full w-full rounded-md overflow-hidden bg-white ring-2 ${
          RARITY_RING[sticker.rarity] || "ring-gray-300"
        } shadow-md flex flex-col ${owned ? "" : "grayscale opacity-40"}`}
      >
        {/* Cabecera: bandera + posición */}
        <div className="flex items-center justify-between px-1.5 pt-1 text-[10px] font-bold text-gray-700">
          <span>{FLAGS[sticker.nationality] || ""}</span>
          <span className="tracking-wide">{isEscudo ? "" : sticker.position}</span>
        </div>

        {/* Foto / silueta */}
        <div className="flex-1 relative bg-gradient-to-b from-gray-100 to-gray-300">
          {owned && sticker.imageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={sticker.imageUrl}
              alt={sticker.name}
              className="absolute inset-0 h-full w-full object-cover"
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center">
              {isEscudo ? (
                <span className="text-5xl">🛡️</span>
              ) : owned ? (
                <span className="text-4xl opacity-60">👤</span>
              ) : (
                <span className="text-3xl font-black text-gray-400">
                  #{sticker.number}
                </span>
              )}
            </div>
          )}

          {sticker.isCaptain && (
            <span className="absolute top-1 left-1 bg-aaaj-red text-white text-[9px] font-bold px-1 rounded">
              © CAP
            </span>
          )}
          {sticker.rarity === "legendary" && (
            <span className="absolute top-1 right-1 text-xs">⭐</span>
          )}
        </div>

        {/* Datos */}
        <div className="bg-aaaj-red text-white text-center text-[8px] leading-tight py-0.5 px-1">
          {sticker.birthDate && sticker.birthPlace
            ? `${sticker.birthDate}  ${sticker.birthPlace}`
            : isEscudo
            ? "1976"
            : "—"}
        </div>
        <div className="bg-white text-center font-extrabold text-gray-900 text-[11px] py-1 tracking-wide">
          {isEscudo ? sticker.name : `${sticker.number}. ${sticker.name}`}
        </div>
      </div>

      {/* Badge de repetidas */}
      {owned && count > 1 && (
        <span className="absolute -top-2 -right-2 bg-emerald-500 text-white text-xs font-bold h-6 min-w-6 px-1 rounded-full flex items-center justify-center shadow">
          x{count}
        </span>
      )}
    </div>
  );
}
