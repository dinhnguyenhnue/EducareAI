import { prisma } from "./prisma";
import { UNRESTRICTED_STAFF_ROLES } from "./teacher-scope";

/**
 * Quản trị viên phân công / gỡ phân công giáo viên bộ môn dạy một lớp.
 * Tách khỏi route để kiểm thử được với DB giả lập.
 */

type Db = Pick<typeof prisma, "teacherProfile" | "schoolClass" | "teachingAssignment" | "auditLog">;

export type TeachingAssignmentResult =
  | { ok: true; status: 200 | 201; message: string; assignmentId?: string }
  | { ok: false; status: 400 | 403 | 404; error: string };

export async function changeTeachingAssignment(
  params: {
    actor: { id: string; email: string; role: string };
    action: string;
    teacherProfileId?: string;
    classId?: string;
    subjectLabel?: string | null;
  },
  db: Db = prisma
): Promise<TeachingAssignmentResult> {
  const { actor, action, teacherProfileId, classId } = params;

  if (!UNRESTRICTED_STAFF_ROLES.has(actor.role)) {
    return { ok: false, status: 403, error: "FORBIDDEN: Chỉ Quản trị viên được phân công giảng dạy." };
  }
  if (action !== "ASSIGN" && action !== "UNASSIGN") {
    return { ok: false, status: 400, error: "Hành động không hợp lệ (ASSIGN hoặc UNASSIGN)." };
  }
  if (!teacherProfileId || !classId) {
    return { ok: false, status: 400, error: "Vui lòng chọn giáo viên và lớp học." };
  }

  const [teacher, schoolClass] = await Promise.all([
    db.teacherProfile.findUnique({
      where: { id: teacherProfileId },
      select: { id: true, user: { select: { fullName: true } } },
    }),
    db.schoolClass.findUnique({ where: { id: classId }, select: { id: true, name: true } }),
  ]);
  if (!teacher) return { ok: false, status: 404, error: "Không tìm thấy giáo viên." };
  if (!schoolClass) return { ok: false, status: 404, error: "Không tìm thấy lớp học." };

  const subjectLabel = params.subjectLabel?.trim().slice(0, 60) || null;
  let message: string;
  let assignmentId: string | undefined;

  if (action === "ASSIGN") {
    const row = await db.teachingAssignment.upsert({
      where: { teacherId_classId: { teacherId: teacher.id, classId: schoolClass.id } },
      create: { teacherId: teacher.id, classId: schoolClass.id, subjectLabel, assignedById: actor.id },
      // Ô "Môn dạy" để trống khi phân công lại thì giữ nhãn môn đã lưu.
      update: subjectLabel ? { subjectLabel, assignedById: actor.id } : { assignedById: actor.id },
    });
    assignmentId = row.id;
    message = `Đã phân công ${teacher.user.fullName} dạy lớp ${schoolClass.name}.`;
  } else {
    await db.teachingAssignment.deleteMany({
      where: { teacherId: teacher.id, classId: schoolClass.id },
    });
    message = `Đã gỡ phân công ${teacher.user.fullName} khỏi lớp ${schoolClass.name}.`;
  }

  await db.auditLog.create({
    data: {
      actorId: actor.id,
      actorEmail: actor.email,
      actorRole: actor.role,
      action: action === "ASSIGN" ? "TEACHING_ASSIGNMENT_CREATED" : "TEACHING_ASSIGNMENT_REMOVED",
      resource: "SCHOOL_CLASS",
      resourceId: schoolClass.id,
      status: "SUCCESS",
      details: JSON.stringify({ teacherProfileId: teacher.id, className: schoolClass.name, subjectLabel }),
    },
  });

  return { ok: true, status: action === "ASSIGN" ? 201 : 200, message, assignmentId };
}
