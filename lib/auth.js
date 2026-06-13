import GoogleProvider from "next-auth/providers/google";
import CredentialsProvider from "next-auth/providers/credentials";
import { prisma } from "@/lib/prisma";

const providers = [];

// Google solo si están las credenciales configuradas
if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
  providers.push(
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    })
  );
}

// Login simple por apodo (siempre disponible, ideal para desarrollo / hinchas sin Google)
providers.push(
  CredentialsProvider({
    name: "Apodo",
    credentials: { nickname: { label: "Apodo", type: "text" } },
    async authorize(credentials) {
      const raw = (credentials?.nickname || "").trim().toLowerCase();
      if (!raw || raw.length < 2) return null;
      const nickname = raw.replace(/[^a-z0-9_]/g, "").slice(0, 20);
      if (!nickname) return null;

      const user = await prisma.user.upsert({
        where: { nickname },
        update: {},
        create: {
          nickname,
          name: nickname,
          isAdmin: nickname === "admin",
        },
      });
      return { id: user.id, name: user.nickname, nickname: user.nickname };
    },
  })
);

export const authOptions = {
  providers,
  secret: process.env.NEXTAUTH_SECRET,
  session: { strategy: "jwt" },
  callbacks: {
    async signIn({ user, account }) {
      // Para Google: crear/sincronizar el usuario en nuestra DB
      if (account?.provider === "google") {
        const email = user.email;
        const base = (user.name || email?.split("@")[0] || "hincha")
          .toLowerCase()
          .replace(/[^a-z0-9_]/g, "")
          .slice(0, 16) || "hincha";
        let nickname = base;
        let i = 1;
        while (
          await prisma.user.findFirst({
            where: { nickname, NOT: { email } },
          })
        ) {
          nickname = `${base}${i++}`;
        }
        await prisma.user.upsert({
          where: { email },
          update: { name: user.name, image: user.image },
          create: {
            email,
            name: user.name,
            image: user.image,
            nickname,
            isAdmin: email === process.env.ADMIN_EMAIL,
          },
        });
      }
      return true;
    },
    async jwt({ token }) {
      const where = token.email
        ? { email: token.email }
        : { nickname: token.name };
      const dbUser = await prisma.user.findFirst({ where });
      if (dbUser) {
        token.uid = dbUser.id;
        token.nickname = dbUser.nickname;
        token.isAdmin = dbUser.isAdmin;
      }
      return token;
    },
    async session({ session, token }) {
      session.user.id = token.uid;
      session.user.nickname = token.nickname;
      session.user.isAdmin = token.isAdmin || false;
      return session;
    },
  },
  pages: { signIn: "/login" },
};
