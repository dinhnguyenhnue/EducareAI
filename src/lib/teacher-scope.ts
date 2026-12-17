import { prisma } from "./prisma";

/**
 * Phạm vi lớp của giáo viên (Teacher class scope).
 *
 * Một giáo viên chỉ được xem và chấm dữ liệu của:
 *   1. Lớp mình chủ nhiệm (SchoolClass.homeroomTeacherId),
 *   2. Lớp được quản trị viên phân công giảng dạy (TeachingAssignment),
 *   3. Lớp mình đã từng giao bài (Assignment.teacherId) — giữ tương thích dữ liệu cũ.
 *
 * Quản trị viên (SUPER_ADMIN, SCHOOL_ADMIN, ADMIN) không bị giới hạn.
 * Mọi vai trò khác có phạm vi rỗng.
 */

export const UNRESTRICTED_STAFF_ROLES = new Set(["SUPER_ADMIN", "SCHOOL_ADMIN", "ADMIN"]);

export type TeacherClassScope =
  | { unrestricted: true }
  | {
      unrestricted: false;
      teacherProfileId: string | null;
      /** SchoolClass.id của các lớp được phép */
      classIds: string[];
      /** Tên lớp ("7A1"): một số bảng cũ (Project, ClassTrackingSheet) lưu tên lớp thay cho id */
      classNames: string[];
      /** id + tên lớp, dùng để so khớp cột classId lưu lẫn cả hai kiểu */
      classKeys: string[];
    };

type ScopeDb = {
  teacherProfile: Pick<typeof prisma.teacherProfile, "findUnique">;
  /** Tùy chọn để các mock DB cũ trong test vẫn dùng được */
  teachingAssignment?: Pick<typeof prisma.teachingAssignment, "findMany">;
};

export function emptyTeacherScope(): TeacherClassScope {
  return { unrestricted: false, teacherProfileId: null, classIds: [], classNames: [], classKeys: [] };
}

export async function getTeacherClassScope(
  userId: string,
  role: string,
  db: ScopeDb = prisma
): Promise<TeacherClassScope> {
  if (UNRESTRICTED_STAFF_ROLES.has(role)) {
    return { unrestricted: true };
  }
  if (role !== "TEACHER") {
    return emptyTeacherScope();
  }

  const teacherProfile = await db.teacherProfile.findUnique({
    where: { userId },
    select: {
      id: true,
      homeroomClasses: { select: { id: true, name: true } },
      assignments: { select: { classId: true, schoolClass: { select: { name: true } } } },
    },
  });
  if (!teacherProfile) {
    return emptyTeacherScope();
  }

  let taught: { classId: string; schoolClass: { name: string } | null }[] = [];
  try {
    taught = await (db.teachingAssignment ? db.teachingAssignment.findMany({
      where: { teacherId: teacherProfile.id },
      select: { classId: true, schoolClass: { select: { name: true } } },
    }) : Promise.resolve([]));
  } catch (err) {
    // Bảng TeachingAssignment chưa được tạo trên CSDL (chưa chạy `prisma db push`).
    // Không mở rộng quyền: chỉ dùng lớp chủ nhiệm + lớp đã giao bài.
    console.warn("[teacher-scope] Không đọc được TeachingAssignment:", (err as Error)?.message);
  }

  const ids = new Set<string>();
  const names = new Set<string>();
  for (const c of teacherProfile.homeroomClasses) {
    ids.add(c.id);
    names.add(c.name);
  }
  for (const t of taught) {
    ids.add(t.classId);
    if (t.schoolClass?.name) names.add(t.schoolClass.name);
  }
  for (const a of teacherProfile.assignments) {
    ids.add(a.classId);
    if (a.schoolClass?.name) names.add(a.schoolClass.name);
  }

  const classIds = Array.from(ids);
  const classNames = Array.from(names);
  return {
    unrestricted: false,
    teacherProfileId: teacherProfile.id,
    classIds,
    classNames,
    classKeys: Array.from(new Set([...classIds, ...classNames])),
  };
}

/** Lớp có nằm trong phạm vi không (so khớp cả id lẫn tên lớp). */
export function isClassInScope(scope: TeacherClassScope, classKey: string | null | undefined): boolean {
  if (scope.unrestricted) return true;
  if (!classKey) return false;
  return scope.classKeys.includes(classKey);
}

/**
 * Bộ lọc Prisma cho cột chứa SchoolClass.id. Trả về `undefined` khi không giới hạn,
 * để có thể rải thẳng vào `where`: `{ classId: classIdFilter(scope) }`.
 */
export function classIdFilter(scope: TeacherClassScope): { in: string[] } | undefined {
  return scope.unrestricted ? undefined : { in: scope.classIds };
}

/** Bộ lọc cho cột lưu lẫn id hoặc tên lớp (Project.classId, Attempt.classId, Assessment.classId...). */
export function classKeyFilter(scope: TeacherClassScope): { in: string[] } | undefined {
  return scope.unrestricted ? undefined : { in: scope.classKeys };
}
