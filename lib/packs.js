import { prisma } from "@/lib/prisma";

// --- Configuración de la economía ---
export const PACK_SIZE = 5;            // figuritas por paquete
export const COOLDOWN_HOURS = 12;      // recarga 1 paquete cada 12 hs
export const MAX_PACKS = 3;            // tope acumulable

// Pesos de rareza (probabilidad relativa de salir)
const RARITY_WEIGHTS = {
  common: 100,
  rare: 30,
  legendary: 6,
};

// Calcula cuántos paquetes tiene disponible un usuario considerando la recarga por tiempo.
export function computePacks(user) {
  let packs = user.packsAvailable;
  let lastPackAt = user.lastPackAt ? new Date(user.lastPackAt) : null;

  if (packs >= MAX_PACKS) {
    return { packs: MAX_PACKS, nextPackInMs: 0 };
  }

  if (!lastPackAt) {
    return { packs, nextPackInMs: COOLDOWN_HOURS * 3600_000 };
  }

  const elapsed = Date.now() - lastPackAt.getTime();
  const cooldownMs = COOLDOWN_HOURS * 3600_000;
  const recharged = Math.floor(elapsed / cooldownMs);

  if (recharged > 0) {
    packs = Math.min(MAX_PACKS, packs + recharged);
  }

  const remainder = elapsed % cooldownMs;
  const nextPackInMs = packs >= MAX_PACKS ? 0 : cooldownMs - remainder;

  return { packs, nextPackInMs };
}

function weightedPick(stickers) {
  const total = stickers.reduce(
    (sum, s) => sum + (RARITY_WEIGHTS[s.rarity] || 1),
    0
  );
  let r = Math.random() * total;
  for (const s of stickers) {
    r -= RARITY_WEIGHTS[s.rarity] || 1;
    if (r <= 0) return s;
  }
  return stickers[stickers.length - 1];
}

// Abre un paquete: descuenta, sortea PACK_SIZE figuritas y las acredita al usuario.
export async function openPack(userId) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw new Error("Usuario no encontrado");

  const { packs } = computePacks(user);
  if (packs < 1) {
    const e = new Error("No tenés paquetes disponibles todavía.");
    e.code = "NO_PACKS";
    throw e;
  }

  const catalog = await prisma.sticker.findMany();
  if (catalog.length === 0) throw new Error("No hay figuritas en el catálogo.");

  const drawn = [];
  for (let i = 0; i < PACK_SIZE; i++) {
    drawn.push(weightedPick(catalog));
  }

  // Acreditar y detectar repetidas
  const result = [];
  for (const s of drawn) {
    const existing = await prisma.userSticker.findUnique({
      where: { userId_stickerId: { userId, stickerId: s.id } },
    });
    const isNew = !existing;
    await prisma.userSticker.upsert({
      where: { userId_stickerId: { userId, stickerId: s.id } },
      update: { count: { increment: 1 } },
      create: { userId, stickerId: s.id, count: 1 },
    });
    result.push({ ...s, isNew });
  }

  // Descontar paquete. Si estaba en el tope, ahora arranca el cooldown.
  const wasAtMax = packs >= MAX_PACKS;
  await prisma.user.update({
    where: { id: userId },
    data: {
      packsAvailable: packs - 1,
      lastPackAt: wasAtMax ? new Date() : user.lastPackAt ?? new Date(),
    },
  });

  return result;
}
