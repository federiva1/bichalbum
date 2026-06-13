import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// GET: lista mis intercambios + figuritas repetidas mías y de otros para ofrecer/pedir
export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return Response.json({ error: "No autenticado" }, { status: 401 });
  }
  const me = session.user.id;

  const trades = await prisma.trade.findMany({
    where: {
      status: "pending",
      OR: [{ senderId: me }, { receiverId: me }],
    },
    include: {
      sender: { select: { nickname: true } },
      receiver: { select: { nickname: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  // Mis repetidas (count > 1)
  const myDupes = await prisma.userSticker.findMany({
    where: { userId: me, count: { gt: 1 } },
    include: { sticker: true },
  });

  // Figuritas que me faltan (no tengo ninguna)
  const owned = await prisma.userSticker.findMany({ where: { userId: me } });
  const ownedIds = new Set(owned.map((o) => o.stickerId));
  const allStickers = await prisma.sticker.findMany({ orderBy: { number: "asc" } });
  const missing = allStickers.filter((s) => !ownedIds.has(s.id));

  return Response.json({
    trades: trades.map((t) => ({
      id: t.id,
      incoming: t.receiverId === me,
      offerNumber: t.offerNumber,
      wantNumber: t.wantNumber,
      otherNick: t.receiverId === me ? t.sender.nickname : t.receiver.nickname,
    })),
    myDupes: myDupes.map((d) => ({ number: d.sticker.number, name: d.sticker.name, count: d.count })),
    missing: missing.map((s) => ({ number: s.number, name: s.name })),
  });
}

// POST: crear oferta { receiverNick, offerNumber, wantNumber }
export async function POST(req) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return Response.json({ error: "No autenticado" }, { status: 401 });
  }
  const me = session.user.id;
  const { receiverNick, offerNumber, wantNumber } = await req.json();

  const receiver = await prisma.user.findUnique({
    where: { nickname: (receiverNick || "").toLowerCase() },
  });
  if (!receiver) return Response.json({ error: "Usuario no encontrado" }, { status: 404 });
  if (receiver.id === me) return Response.json({ error: "No podés cambiarte con vos mismo" }, { status: 400 });

  await prisma.trade.create({
    data: {
      senderId: me,
      receiverId: receiver.id,
      offerNumber: Number(offerNumber),
      wantNumber: Number(wantNumber),
    },
  });
  return Response.json({ ok: true });
}
