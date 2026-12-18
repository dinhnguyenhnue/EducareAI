import { NextResponse } from "next/server";
import { getServerSession } from "@/lib/auth";
import { changeTeachingAssignment } from "@/lib/teaching-assignments";

export async function POST(req: Request) {
  try {
    const session = await getServerSession();
    if (!session) {
      return NextResponse.json({ error: "UNAUTHENTICATED" }, { status: 401 });
    }
    const body = await req.json().catch(() => ({}));
    const result = await changeTeachingAssignment({
      actor: { id: session.user.id, email: session.user.email, role: session.role },
      action: body?.action,
      teacherProfileId: body?.teacherProfileId,
      classId: body?.classId,
      subjectLabel: body?.subjectLabel,
    });
    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: result.status });
    }
    return NextResponse.json(result, { status: result.status });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || "Lỗi máy chủ." }, { status: 500 });
  }
}
