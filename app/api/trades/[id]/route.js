import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// Mueve 1 unidad de la figurita `number` de fromUser a toUser. Devuelve false si no alcanza.
async function moveSticker(fromUserId, toUserId, number) {
  const sticker = await prisma.sticker.findUnique({ where: { number } });
  if (!sticker) return false;

  const from = await prisma.userSticker.findUnique({
    where: { userId_stickerId: { userId: fromUserId, stickerId: sticker.id } },
  });
  if (!from || from.count < 1) return false;

  if (from.count === 1) {
    await prisma.userSticker.delete({ where: { id: from.id } });
  } else {
    await prisma.userSticker.update({
      where: { id: from.id },
      data: { count: { decrement: 1 } },
    });
  }

  await prisma.userSticker.upsert({
    where: { userId_stickerId: { userId: toUserId, stickerId: sticker.id } },
    update: { count: { increment: 1 } },
    create: { userId: toUserId, stickerId: sticker.id, count: 1 },
  });
  return true;
}

// PATCH: { action: "accept" | "reject" | "cancel" }
export async function PATCH(req, { params }) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return Response.json({ error: "No autenticado" }, { status: 401 });
  }
  const me = session.user.id;
  const { action } = await req.json();

  const trade = await prisma.trade.findUnique({ where: { id: params.id } });
  if (!trade || trade.status !== "pending") {
    return Response.json({ error: "Intercambio no disponible" }, { status: 404 });
  }

  if (action === "reject" || action === "cancel") {
    await prisma.trade.update({
      where: { id: trade.id },
      data: { status: action === "cancel" ? "cancelled" : "rejected" },
    });
    return Response.json({ ok: true });
  }

  if (action === "accept") {
    if (trade.receiverId !== me) {
      return Response.json({ error: "Solo quien recibe puede aceptar" }, { status: 403 });
    }
    // sender entrega offerNumber, receiver entrega wantNumber
    const okOffer = await moveSticker(trade.senderId, trade.receiverId, trade.offerNumber);
    if (!okOffer) {
      return Response.json({ error: "El oferente ya no tiene esa figurita repetida" }, { status: 409 });
    }
    const okWant = await moveSticker(trade.receiverId, trade.senderId, trade.wantNumber);
    if (!okWant) {
      // revertir
      await moveSticker(trade.receiverId, trade.senderId, trade.offerNumber);
      return Response.json({ error: "No tenés esa figurita repetida para dar" }, { status: 409 });
    }
    await prisma.trade.update({ where: { id: trade.id }, data: { status: "accepted" } });
    return Response.json({ ok: true });
  }

  return Response.json({ error: "Acción inválida" }, { status: 400 });
}
