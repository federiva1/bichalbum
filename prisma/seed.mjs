import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

// Plantel basado en el diseño oficial del club (Fecha 15 - Torneo Apertura).
// isSpecial = true  -> las figuritas que ya existen del diseño original (premium).
// Las demás (banco) entran como comunes y se completan con foto luego.
const stickers = [
  // --- ESCUDO ---
  { number: 0,  name: "ESCUDO 1976", position: "ESCUDO", nationality: "ARG", isSpecial: true, rarity: "legendary", imageUrl: "/stickers/originales/Escudos/00-escudo.png" },

  // --- ARQUEROS ---
  { number: 12, name: "SIRI PAYER", position: "ARQ", birthDate: "01.02.2003", birthPlace: "BUENOS AIRES - ARG", nationality: "ARG", isSpecial: true, rarity: "rare", imageUrl: "/stickers/originales/Arqueros/12-siripayer.png" },
  { number: 25, name: "CORTÉS",     position: "ARQ", birthDate: "11.03.1995", birthPlace: "IQUIQUE - CHI",       nationality: "CHI", isSpecial: true, rarity: "rare", imageUrl: "/stickers/originales/Arqueros/25-cortes.png" },
  { number: 50, name: "RODRÍGUEZ",  position: "ARQ", birthDate: "25.06.1989", birthPlace: "MAR DEL PLATA - ARG", nationality: "ARG", isSpecial: true, rarity: "rare", imageUrl: "/stickers/originales/Arqueros/50-rodriguez.png" },

  // --- DEFENSORES ---
  { number: 4,  name: "GODOY",    position: "DEF", nationality: "ARG", isSpecial: true, rarity: "rare", imageUrl: "/stickers/originales/Defensores/04-godoy.png" },
  { number: 6,  name: "RIQUELME", position: "DEF", birthDate: "18.05.2002", birthPlace: "SANTA FE - ARG",  nationality: "ARG", isSpecial: true, rarity: "rare", imageUrl: "/stickers/originales/Defensores/06-riquelme.png" },
  { number: 14, name: "CORONEL",  position: "DEF", birthDate: "11.08.2004", birthPlace: "FORMOSA - ARG",   nationality: "ARG", isSpecial: true, rarity: "rare", imageUrl: "/stickers/originales/Defensores/14-coronel.png" },
  { number: 16, name: "ÁLVAREZ",  position: "DEF", birthDate: "26.02.2000", birthPlace: "SAN JUAN - ARG",  nationality: "ARG", isSpecial: true, rarity: "rare", imageUrl: "/stickers/originales/Defensores/16-alvarez.png" },
  { number: 17, name: "PAREDES",  position: "DEF", nationality: "ARG" },
  { number: 20, name: "PRIETO",   position: "DEF", birthDate: "09.04.1993", birthPlace: "BS.AS. - ARG",    nationality: "ARG", isSpecial: true, rarity: "rare", imageUrl: "/stickers/originales/Defensores/20-prieto.png" },
  { number: 22, name: "LOZANO",   position: "DEF", birthDate: "19.12.1998", birthPlace: "MONTEVIDEO - URU", nationality: "URU", isSpecial: true, rarity: "rare", imageUrl: "/stickers/originales/Defensores/22-lozano.png" },
  { number: 26, name: "BRAVO",    position: "DEF", nationality: "ARG", isSpecial: true, rarity: "rare", imageUrl: "/stickers/originales/Defensores/26-bravo.png" },
  { number: 33, name: "PÉREZ",    position: "DEF", nationality: "ARG", isSpecial: true, rarity: "rare", imageUrl: "/stickers/originales/Defensores/33-perez.png" },

  // --- MEDIOCAMPISTAS ---
  { number: 7,  name: "GIACCONE",  position: "MED", nationality: "ARG" },
  { number: 8,  name: "GÓMEZ",     position: "MED", nationality: "ARG" },
  { number: 10, name: "LESCANO",   position: "MED", birthDate: "11.11.2001", birthPlace: "BS.AS. - ARG",   nationality: "ARG", isSpecial: true, rarity: "legendary", isCaptain: true, imageUrl: "/stickers/originales/Mediocampistas/10-lescano.png" },
  { number: 11, name: "OROZ",      position: "MED", birthDate: "01.04.1994", birthPlace: "SAN LUIS - ARG", nationality: "ARG", isSpecial: true, rarity: "rare", imageUrl: "/stickers/originales/Mediocampistas/11-oroz.png" },
  { number: 24, name: "FATTORI",   position: "MED", birthDate: "22.07.1992", birthPlace: "BS.AS. - ARG",   nationality: "ARG", isSpecial: true, rarity: "rare", imageUrl: "/stickers/originales/Mediocampistas/24-fattori.png" },
  { number: 32, name: "INFANTINO", position: "MED", nationality: "ARG" },
  { number: 36, name: "BOUHIER",   position: "MED", nationality: "ARG" },

  // --- DELANTEROS ---
  { number: 19, name: "GIMENEZ ROJAS", position: "DEL", birthDate: "06.03.1999", birthPlace: "SAN JUAN - ARG",  nationality: "ARG", isSpecial: true, rarity: "rare", imageUrl: "/stickers/originales/Delanteros/19-gimenezrojas.png" },
  { number: 27, name: "MOLINA",        position: "DEL", birthDate: "12.04.1995", birthPlace: "BS.AS. - ARG",    nationality: "ARG", isSpecial: true, rarity: "rare", imageUrl: "/stickers/originales/Delanteros/27-molina.png" },
  { number: 30, name: "MORALES",       position: "DEL", birthDate: "29.07.1999", birthPlace: "LONGAVÍ - CHI",   nationality: "CHI", isSpecial: true, rarity: "rare", imageUrl: "/stickers/originales/Delanteros/30-morales.png" },
  { number: 34, name: "KIDA",          position: "DEL", birthDate: "15.07.2005", birthPlace: "TOKIO - JAP",     nationality: "ARG", isSpecial: true, rarity: "rare", imageUrl: "/stickers/originales/Delanteros/34-kida.png" },
  { number: 47, name: "PORCEL",        position: "DEL", nationality: "ARG" },
  { number: 48, name: "JAINIKOSKI",    position: "DEL", birthDate: "15.03.2008", birthPlace: "MISIONES - ARG",  nationality: "ARG", isSpecial: true, rarity: "rare", imageUrl: "/stickers/originales/Delanteros/48-jainikoski.png" },
];

async function main() {
  for (const s of stickers) {
    await prisma.sticker.upsert({
      where: { number: s.number },
      update: s,
      create: s,
    });
  }
  console.log(`Sembradas ${stickers.length} figuritas.`);

  // Usuario admin
  const adminEmail = process.env.ADMIN_EMAIL || "federico.rivadeneira92@gmail.com";
  await prisma.user.upsert({
    where: { nickname: "admin" },
    update: { isAdmin: true },
    create: { nickname: "admin", email: adminEmail, name: "Admin", isAdmin: true, packsAvailable: 50 },
  });
  console.log("Usuario admin listo.");
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
