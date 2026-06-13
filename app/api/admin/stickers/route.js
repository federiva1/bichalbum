import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

async function requireAdmin() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.isAdmin) return null;
  return session;
}

export async function GET() {
  if (!(await requireAdmin())) return Response.json({ error: "No autorizado" }, { status: 403 });
  const stickers = await prisma.sticker.findMany({ orderBy: { number: "asc" } });
  const userCount = await prisma.user.count();
  const stickerCount = stickers.length;
  return Response.json({ stickers, stats: { userCount, stickerCount } });
}

// Crear o actualizar figurita (upsert por number)
export async function POST(req) {
  if (!(await requireAdmin())) return Response.json({ error: "No autorizado" }, { status: 403 });
  const b = await req.json();
  const number = Number(b.number);
  if (Number.isNaN(number)) return Response.json({ error: "Número inválido" }, { status: 400 });

  const data = {
    number,
    name: b.name?.trim() || `Jugador ${number}`,
    position: b.position || null,
    birthDate: b.birthDate || null,
    birthPlace: b.birthPlace || null,
    nationality: b.nationality || "ARG",
    rarity: b.rarity || "common",
    isCaptain: !!b.isCaptain,
    isSpecial: !!b.isSpecial,
    imageUrl: b.imageUrl || null,
  };

  const sticker = await prisma.sticker.upsert({
    where: { number },
    update: data,
    create: data,
  });
  return Response.json({ sticker });
}

export async function DELETE(req) {
  if (!(await requireAdmin())) return Response.json({ error: "No autorizado" }, { status: 403 });
  const { number } = await req.json();
  await prisma.sticker.delete({ where: { number: Number(number) } });
  return Response.json({ ok: true });
}
