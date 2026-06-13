import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();
const number = parseInt(process.argv[2]);
await prisma.userSticker.deleteMany({ where: { sticker: { number } } });
await prisma.sticker.deleteMany({ where: { number } });
console.log(`Figurita #${number} eliminada.`);
await prisma.$disconnect();
