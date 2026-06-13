import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

const user = await prisma.user.findFirst({ where: { nickname: "federico" } });
if (!user) { console.log("Usuario no encontrado"); process.exit(1); }
console.log("Usuario:", user.nickname);

const specials = await prisma.sticker.findMany({ where: { isSpecial: true } });
for (const s of specials) {
  await prisma.userSticker.upsert({
    where: { userId_stickerId: { userId: user.id, stickerId: s.id } },
    update: { count: 1 },
    create: { userId: user.id, stickerId: s.id, count: 1 },
  });
}
console.log(`${specials.length} figuritas especiales asignadas.`);
await prisma.$disconnect();
