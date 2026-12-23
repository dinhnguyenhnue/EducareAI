import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "@/lib/auth";
import { classIdFilter, getTeacherClassScope } from "@/lib/teacher-scope";

export const dynamic = "force-dynamic";

/** Các lớp mà giáo viên được giao đề/bài (quản trị viên: mọi lớp). */
export async function GET() {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: "UNAUTHENTICATED" }, { status: 401 });
  }
  if (!["TEACHER", "SCHOOL_ADMIN", "SUPER_ADMIN"].includes(session.role)) {
    return NextResponse.json({ error: "FORBIDDEN" }, { status: 403 });
  }
  const scope = await getTeacherClassScope(session.user.id, session.role);
  const classes = await prisma.schoolClass.findMany({
    where: scope.unrestricted ? undefined : { id: classIdFilter(scope) },
    select: { id: true, name: true, gradeLevel: true },
    orderBy: [{ gradeLevel: "asc" }, { name: "asc" }],
  });
  return NextResponse.json({ classes });
}
