import { safeErrorMessage } from "@/lib/api-error";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "@/lib/auth";
import { parseDueAt } from "@/lib/assignment-input";
import { verifyTeacherClassScope } from "@/lib/submission-guard";
import {
  syncAssignmentToClassroom,
  syncAssignmentDeadlineToCalendar,
} from "@/lib/google-workspace";

export async function POST(req: Request) {
  try {
    const session = await getServerSession();
    if (!session) {
      return NextResponse.json({ error: "UNAUTHENTICATED" }, { status: 401 });
    }
    if (
      session.role !== "TEACHER" &&
      session.role !== "SCHOOL_ADMIN" &&
      session.role !== "SUPER_ADMIN"
    ) {
      return NextResponse.json(
        { error: "FORBIDDEN: Chỉ Giáo viên mới có quyền tạo và giao bài tập." },
        { status: 403 }
      );
    }

    const body = await req.json();
    const {
      title,
      description,
      instructions,
      classId,
      subjectId,
      dueAt,
      type,
      syncClassroom,
      syncCalendar,
    } = body;

    if (!title || !description || !classId || !subjectId) {
      return NextResponse.json(
        { error: "Vui lòng điền đầy đủ tiêu đề, mô tả, lớp và môn học." },
        { status: 400 }
      );
    }

    const due = parseDueAt(dueAt);
    if (!due.ok) {
      return NextResponse.json({ error: due.error }, { status: 400 });
    }

    // Giáo viên chỉ được giao bài cho lớp chủ nhiệm hoặc lớp được phân công giảng dạy.
    const scopeCheck = await verifyTeacherClassScope(session.user.id, session.role, classId);
    if (!scopeCheck.allowed) {
      await prisma.auditLog.create({
        data: {
          actorId: session.user.id,
          actorEmail: session.user.email,
          actorRole: session.role,
          action: "CROSS_CLASS_ASSIGNMENT_BLOCKED",
          resource: "ASSIGNMENT",
          resourceId: classId,
          status: "DENIED",
          details: JSON.stringify({ reason: scopeCheck.code }),
        },
      });
      return NextResponse.json(
        { error: scopeCheck.message || scopeCheck.reason, code: scopeCheck.code },
        { status: scopeCheck.status || 403 }
      );
    }

    const [schoolClass, subject] = await Promise.all([
      prisma.schoolClass.findUnique({ where: { id: classId } }),
      prisma.subject.findUnique({ where: { id: subjectId } }),
    ]);
    if (!schoolClass || !subject) {
      return NextResponse.json(
        { error: "Không tìm thấy lớp hoặc môn học đã chọn. Vui lòng tải lại trang rồi chọn lại." },
        { status: 400 }
      );
    }

    // Quản trị viên giao bài thay thì ghi cho GVCN của lớp; giáo viên luôn phải có hồ sơ của chính mình.
    const teacherProfileId =
      session.user.teacherProfile?.id ||
      (session.role === "TEACHER"
        ? undefined
        : schoolClass.homeroomTeacherId || (await prisma.teacherProfile.findFirst())?.id);
    if (!teacherProfileId) {
      return NextResponse.json(
        { error: "Không tìm thấy hồ sơ giáo viên trong CSDL." },
        { status: 404 }
      );
    }

    const created = await prisma.assignment.create({
      data: {
        title: title.trim(),
        description: description.trim(),
        instructions: instructions?.trim() || null,
        classId,
        subjectId,
        teacherId: teacherProfileId,
        type: type || "PROJECT",
        maxScore: 10.0,
        dueAt: due.dueAt,
        status: "ASSIGNED",
        syncStatus: syncClassroom ? "PENDING" : "NONE",
      },
      include: {
        subject: true,
        schoolClass: true,
        submissions: true,
      },
    });

    let googleSynced = true;
    if (syncClassroom) {
      const classroomRes = await syncAssignmentToClassroom(session.user.id, created.id);
      if (!classroomRes.courseworkId) googleSynced = false;
    }

    if (syncCalendar && schoolClass) {
      const calRes = await syncAssignmentDeadlineToCalendar(session.user.id, {
        title: created.title,
        dueDate: created.dueAt.toISOString(),
        className: schoolClass.name,
        reminder1Day: true,
        reminder1Hour: true,
      });
      if (!calRes.eventId) googleSynced = false;
      await prisma.assignment.update({
        where: { id: created.id },
        data: { calendarEventId: calRes.eventId },
      });
    }

    const refreshed = await prisma.assignment.findUnique({
      where: { id: created.id },
      include: {
        subject: true,
        schoolClass: true,
        submissions: true,
      },
    });

    await prisma.auditLog.create({
      data: {
        actorId: session.user.id,
        actorEmail: session.user.email,
        actorRole: session.role,
        action: "TEACHER_ASSIGNMENT_CREATED",
        resource: "ASSIGNMENT",
        resourceId: created.id,
        status: "SUCCESS",
        details: JSON.stringify({
          title: created.title,
          syncClassroom: Boolean(syncClassroom),
          syncCalendar: Boolean(syncCalendar),
        }),
      },
    });

    return NextResponse.json({ success: true, assignment: refreshed, googleSynced });
  } catch (err: any) {
    return NextResponse.json({ error: safeErrorMessage(err) }, { status: 500 });
  }
}
