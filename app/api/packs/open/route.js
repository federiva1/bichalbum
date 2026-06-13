import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { openPack } from "@/lib/packs";

export async function POST() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return Response.json({ error: "No autenticado" }, { status: 401 });
  }

  try {
    const drawn = await openPack(session.user.id);
    return Response.json({ drawn });
  } catch (e) {
    const status = e.code === "NO_PACKS" ? 429 : 400;
    return Response.json({ error: e.message }, { status });
  }
}
