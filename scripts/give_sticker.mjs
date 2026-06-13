import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

const number = parseInt(process.argv[2]);
const user = await prisma.user.findFirst({ where: { nickname: "federico" } });
const sticker = await prisma.sticker.findFirst({ where: { number } });
if (!sticker) { console.log("Sticker no encontrado:", number); process.exit(1); }
await prisma.userSticker.upsert({
  where: { userId_stickerId: { userId: user.id, stickerId: sticker.id } },
  update: { count: 1 },
  create: { userId: user.id, stickerId: sticker.id, count: 1 },
});
console.log(`Figurita #${number} (${sticker.name}) asignada a ${user.nickname}`);
await prisma.$disconnect();
