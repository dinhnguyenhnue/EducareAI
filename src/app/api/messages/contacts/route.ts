import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "@/lib/auth";
import { getMessagingContacts, toMessagingRole } from "@/lib/messaging";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: "UNAUTHENTICATED" }, { status: 401 });
  }
  const role = toMessagingRole(session.role, session.isSuperAdmin);
  if (!role) {
    return NextResponse.json({ error: "FORBIDDEN" }, { status: 403 });
  }
  try {
    const contacts = await getMessagingContacts(prisma, { userId: session.user.id, role });
    return NextResponse.json({ role, contacts });
  } catch (err) {
    console.error("[messages/contacts] failed:", err);
    return NextResponse.json({ error: "Không tải được danh bạ." }, { status: 500 });
  }
}
