import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { computePacks, COOLDOWN_HOURS, MAX_PACKS } from "@/lib/packs";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return Response.json({ error: "No autenticado" }, { status: 401 });
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
  });
  const catalog = await prisma.sticker.findMany({ orderBy: { number: "asc" } });
  const owned = await prisma.userSticker.findMany({
    where: { userId: user.id },
  });

  const ownedMap = {};
  for (const o of owned) ownedMap[o.stickerId] = o.count;

  const collection = catalog.map((s) => ({
    ...s,
    owned: !!ownedMap[s.id],
    count: ownedMap[s.id] || 0,
  }));

  const { packs, nextPackInMs } = computePacks(user);
  const completed = collection.filter((s) => s.owned).length;

  return Response.json({
    user: {
      id: user.id,
      nickname: user.nickname,
      name: user.name,
      isAdmin: user.isAdmin,
    },
    packs,
    nextPackInMs,
    cooldownHours: COOLDOWN_HOURS,
    maxPacks: MAX_PACKS,
    collection,
    progress: { completed, total: catalog.length },
  });
}
