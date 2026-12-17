/**
 * Kênh hỏi đáp Học sinh – Phụ huynh – Giáo viên – Quản lý.
 * Kế hoạch & các giả định: docs/MESSAGING_PLAN.md
 *
 * Phần đầu file là luật thuần (không chạm DB) để kiểm thử bằng node:test.
 * Phần sau nhận một PrismaClient để tính danh bạ được phép nhắn.
 */
import type { PrismaClient } from "@prisma/client";

export type MessagingRole = "STUDENT" | "PARENT" | "TEACHER" | "ADMIN";
export type ConversationKind = "STUDENT_TEACHER" | "PARENT_TEACHER";
export type ConversationStatus = "OPEN" | "RESOLVED" | "LOCKED";

export const MESSAGE_MAX_LENGTH = 4000;
export const SUBJECT_MAX_LENGTH = 160;
export const HIDDEN_MESSAGE_PLACEHOLDER = "Tin nhắn này đã được quản lý ẩn.";
export const CONVERSATION_STATUSES: ConversationStatus[] = ["OPEN", "RESOLVED", "LOCKED"];

/** Ánh xạ vai trò hệ thống sang vai trò trong kênh hỏi đáp. */
export function toMessagingRole(
  systemRole: string | null | undefined,
  isSuperAdmin = false
): MessagingRole | null {
  if (isSuperAdmin) return "ADMIN";
  switch (systemRole) {
    case "STUDENT":
      return "STUDENT";
    case "PARENT":
      return "PARENT";
    case "TEACHER":
      return "TEACHER";
    case "SCHOOL_ADMIN":
    case "SUPER_ADMIN":
    case "ADMIN":
      return "ADMIN";
    default:
      return null;
  }
}

/**
 * Cặp vai trò được phép bắt đầu cuộc trao đổi.
 * [ĐOÁN] Không có HS↔HS, PH↔PH, HS↔PH; mọi cuộc trao đổi đều có giáo viên.
 */
export function canStartConversation(
  sender: MessagingRole | null,
  recipient: MessagingRole | null
): boolean {
  if (!sender || !recipient) return false;
  if (sender === "STUDENT" || sender === "PARENT") return recipient === "TEACHER";
  if (sender === "TEACHER") return recipient === "STUDENT" || recipient === "PARENT";
  return false;
}

export function conversationKindFor(
  a: MessagingRole,
  b: MessagingRole
): ConversationKind {
  return a === "PARENT" || b === "PARENT" ? "PARENT_TEACHER" : "STUDENT_TEACHER";
}

/** Chuẩn hoá nội dung: bỏ ký tự điều khiển, cắt khoảng trắng; trả null nếu rỗng/quá dài. */
export function sanitizeMessageBody(
  raw: unknown,
  maxLength = MESSAGE_MAX_LENGTH
): string | null {
  if (typeof raw !== "string") return null;
  // Giữ \n và \t, bỏ các ký tự điều khiển khác.
  const cleaned = raw
    .replace(/\r\n?/g, "\n")
    // eslint-disable-next-line no-control-regex
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .trim();
  if (!cleaned || cleaned.length > maxLength) return null;
  return cleaned;
}

/** Lỗi khi tạo cuộc trao đổi mới: nói rõ trường nào sai (tiêu đề hay nội dung); null nếu hợp lệ. */
export function newConversationInputError(rawSubject: unknown, rawMessage: unknown): string | null {
  if (!sanitizeMessageBody(rawSubject, SUBJECT_MAX_LENGTH)) {
    return `Cần có tiêu đề (tối đa ${SUBJECT_MAX_LENGTH} ký tự).`;
  }
  if (!sanitizeMessageBody(rawMessage)) {
    return `Nội dung trống hoặc quá dài (tối đa ${MESSAGE_MAX_LENGTH} ký tự).`;
  }
  return null;
}

export function canViewConversation(viewer: MessagingRole | null, isParticipant: boolean): boolean {
  if (!viewer) return false;
  return viewer === "ADMIN" || isParticipant;
}

export function canPostMessage(
  viewer: MessagingRole | null,
  isParticipant: boolean,
  status: string
): boolean {
  if (!viewer) return false;
  if (viewer === "ADMIN") return true;
  return isParticipant && status !== "LOCKED";
}

/**
 * Đổi trạng thái: chỉ quản lý được khoá/mở khoá.
 * [ĐOÁN] Thành viên (HS/PH/GV) được đánh dấu "Đã giải quyết" hoặc mở lại khi chưa bị khoá.
 */
export function canChangeStatus(
  viewer: MessagingRole | null,
  isParticipant: boolean,
  currentStatus: string,
  nextStatus: string
): boolean {
  if (!viewer) return false;
  if (!CONVERSATION_STATUSES.includes(nextStatus as ConversationStatus)) return false;
  if (viewer === "ADMIN") return true;
  if (!isParticipant) return false;
  if (currentStatus === "LOCKED" || nextStatus === "LOCKED") return false;
  return true;
}

export function canModerateMessages(viewer: MessagingRole | null): boolean {
  return viewer === "ADMIN";
}

/** Nội dung hiển thị cho người xem: người không phải quản lý không thấy tin đã ẩn. */
export function presentMessageBody(
  viewer: MessagingRole | null,
  message: { body: string; status: string }
): string {
  if (message.status === "HIDDEN" && viewer !== "ADMIN") return HIDDEN_MESSAGE_PLACEHOLDER;
  return message.body;
}

// ─── Danh bạ được phép nhắn (cần DB) ─────────────────────────────────────────

export interface MessagingContact {
  /** Khoá duy nhất cho UI: userId + studentId */
  key: string;
  userId: string;
  fullName: string;
  role: MessagingRole;
  /** Mô tả quan hệ, ví dụ "GVCN lớp 6A1", "Phụ huynh của Nguyễn An" */
  relation: string;
  studentId: string;
  studentName: string;
  classId: string | null;
  className: string | null;
  assignments: { id: string; title: string }[];
}

export interface MessagingViewer {
  userId: string;
  role: MessagingRole;
}

type Db = Pick<
  PrismaClient,
  "user" | "studentProfile" | "teacherProfile" | "parentStudent" | "schoolClass" | "assignment"
>;

interface ClassTeacherInfo {
  userId: string;
  fullName: string;
  teacherProfileId: string;
  isHomeroom: boolean;
  assignments: { id: string; title: string }[];
}

/** Giáo viên phụ trách một lớp: GVCN + giáo viên được phân công dạy lớp + giáo viên đã giao bài cho lớp. */
async function getTeachersForClass(db: Db, classId: string): Promise<{
  className: string;
  teachers: ClassTeacherInfo[];
}> {
  const schoolClass = await db.schoolClass.findUnique({
    where: { id: classId },
    select: {
      name: true,
      homeroomTeacher: { select: { id: true, user: { select: { id: true, fullName: true, isActive: true } } } },
      assignments: {
        where: { status: { not: "DRAFT" } },
        orderBy: { assignedAt: "desc" },
        take: 50,
        select: {
          id: true,
          title: true,
          teacher: { select: { id: true, user: { select: { id: true, fullName: true, isActive: true } } } },
        },
      },
      teachingAssignments: {
        select: {
          teacher: { select: { id: true, user: { select: { id: true, fullName: true, isActive: true } } } },
        },
      },
    },
  });
  if (!schoolClass) return { className: "", teachers: [] };

  const byUser = new Map<string, ClassTeacherInfo>();
  const hr = schoolClass.homeroomTeacher;
  if (hr && hr.user.isActive) {
    byUser.set(hr.user.id, {
      userId: hr.user.id,
      fullName: hr.user.fullName,
      teacherProfileId: hr.id,
      isHomeroom: true,
      assignments: [],
    });
  }
  for (const ta of schoolClass.teachingAssignments ?? []) {
    if (!ta.teacher.user.isActive || byUser.has(ta.teacher.user.id)) continue;
    byUser.set(ta.teacher.user.id, {
      userId: ta.teacher.user.id,
      fullName: ta.teacher.user.fullName,
      teacherProfileId: ta.teacher.id,
      isHomeroom: false,
      assignments: [],
    });
  }
  for (const a of schoolClass.assignments) {
    if (!a.teacher.user.isActive) continue;
    const existing = byUser.get(a.teacher.user.id) ?? {
      userId: a.teacher.user.id,
      fullName: a.teacher.user.fullName,
      teacherProfileId: a.teacher.id,
      isHomeroom: false,
      assignments: [],
    };
    existing.assignments.push({ id: a.id, title: a.title });
    byUser.set(existing.userId, existing);
  }
  return { className: schoolClass.name, teachers: [...byUser.values()] };
}

function teacherRelation(t: ClassTeacherInfo, className: string): string {
  if (t.isHomeroom && t.assignments.length > 0) return `GVCN & giáo viên bộ môn lớp ${className}`;
  if (t.isHomeroom) return `GVCN lớp ${className}`;
  return `Giáo viên bộ môn lớp ${className}`;
}

export async function getMessagingContacts(
  db: Db,
  viewer: MessagingViewer
): Promise<MessagingContact[]> {
  if (viewer.role === "STUDENT" || viewer.role === "PARENT") {
    let students: { id: string; fullName: string; classId: string | null }[] = [];
    if (viewer.role === "STUDENT") {
      const sp = await db.studentProfile.findUnique({
        where: { userId: viewer.userId },
        select: { id: true, classId: true, user: { select: { fullName: true } } },
      });
      if (sp) students = [{ id: sp.id, fullName: sp.user.fullName, classId: sp.classId }];
    } else {
      const links = await db.parentStudent.findMany({
        where: { isVerified: true, parent: { userId: viewer.userId } },
        select: {
          student: { select: { id: true, classId: true, user: { select: { fullName: true } } } },
        },
      });
      students = links.map((l) => ({
        id: l.student.id,
        fullName: l.student.user.fullName,
        classId: l.student.classId,
      }));
    }

    const contacts: MessagingContact[] = [];
    for (const s of students) {
      if (!s.classId) continue;
      const { className, teachers } = await getTeachersForClass(db, s.classId);
      for (const t of teachers) {
        if (t.userId === viewer.userId) continue;
        contacts.push({
          key: `${t.userId}:${s.id}`,
          userId: t.userId,
          fullName: t.fullName,
          role: "TEACHER",
          relation: teacherRelation(t, className),
          studentId: s.id,
          studentName: s.fullName,
          classId: s.classId,
          className,
          assignments: t.assignments,
        });
      }
    }
    return contacts;
  }

  if (viewer.role === "TEACHER") {
    const tp = await db.teacherProfile.findUnique({
      where: { userId: viewer.userId },
      select: {
        id: true,
        homeroomClasses: { select: { id: true } },
        teachingAssignments: { select: { classId: true } },
        assignments: {
          where: { status: { not: "DRAFT" } },
          orderBy: { assignedAt: "desc" },
          select: { id: true, title: true, classId: true },
        },
      },
    });
    if (!tp) return [];

    const classIds = new Set<string>([
      ...tp.homeroomClasses.map((c) => c.id),
      ...(tp.teachingAssignments ?? []).map((t) => t.classId),
      ...tp.assignments.map((a) => a.classId),
    ]);
    if (classIds.size === 0) return [];
    const homeroomIds = new Set(tp.homeroomClasses.map((c) => c.id));

    const students = await db.studentProfile.findMany({
      where: { classId: { in: [...classIds] }, user: { isActive: true } },
      orderBy: { user: { fullName: "asc" } },
      select: {
        id: true,
        classId: true,
        user: { select: { id: true, fullName: true } },
        schoolClass: { select: { name: true } },
        parents: {
          where: { isVerified: true, parent: { user: { isActive: true } } },
          select: { parent: { select: { user: { select: { id: true, fullName: true } } } } },
        },
      },
    });

    const contacts: MessagingContact[] = [];
    for (const s of students) {
      const className = s.schoolClass?.name ?? null;
      const assignments = tp.assignments
        .filter((a) => a.classId === s.classId)
        .slice(0, 50)
        .map(({ id, title }) => ({ id, title }));
      const isHomeroom = !!s.classId && homeroomIds.has(s.classId);
      contacts.push({
        key: `${s.user.id}:${s.id}`,
        userId: s.user.id,
        fullName: s.user.fullName,
        role: "STUDENT",
        relation: `Học sinh lớp ${className ?? "--"}${isHomeroom ? " (lớp chủ nhiệm)" : ""}`,
        studentId: s.id,
        studentName: s.user.fullName,
        classId: s.classId,
        className,
        assignments,
      });
      for (const p of s.parents) {
        contacts.push({
          key: `${p.parent.user.id}:${s.id}`,
          userId: p.parent.user.id,
          fullName: p.parent.user.fullName,
          role: "PARENT",
          relation: `Phụ huynh của ${s.user.fullName} (${className ?? "--"})`,
          studentId: s.id,
          studentName: s.user.fullName,
          classId: s.classId,
          className,
          assignments,
        });
      }
    }
    return contacts;
  }

  // [ĐOÁN] Quản lý giám sát và trả lời trong cuộc trao đổi sẵn có, chưa tự mở cuộc mới.
  return [];
}
