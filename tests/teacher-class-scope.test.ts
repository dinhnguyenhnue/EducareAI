/**
 * Giới hạn giáo viên theo lớp phân công.
 * - Phạm vi lớp = lớp chủ nhiệm + lớp được phân công (TeachingAssignment) + lớp đã giao bài.
 * - Quản trị viên không bị giới hạn; vai trò khác có phạm vi rỗng.
 * - Các trang/API giáo viên phải lọc theo phạm vi thay vì đọc toàn trường.
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import {
  getTeacherClassScope,
  isClassInScope,
  classIdFilter,
  classKeyFilter,
} from "../src/lib/teacher-scope";
import { verifyTeacherClassScope } from "../src/lib/submission-guard";
import { changeTeachingAssignment } from "../src/lib/teaching-assignments";

const root = path.resolve(__dirname, "..");
const read = (rel: string) => readFileSync(path.join(root, rel), "utf8");

function scopeDb(opts: {
  profile?: any;
  taught?: { classId: string; schoolClass: { name: string } | null }[];
  taughtThrows?: boolean;
}) {
  return {
    teacherProfile: {
      findUnique: async () => opts.profile ?? null,
    },
    teachingAssignment: {
      findMany: async () => {
        if (opts.taughtThrows) throw new Error('relation "TeachingAssignment" does not exist');
        return opts.taught ?? [];
      },
    },
  } as any;
}

const tinHocTeacher = {
  id: "tp-tin",
  homeroomClasses: [{ id: "cls-6a1", name: "6A1" }],
  assignments: [{ classId: "cls-7a1", schoolClass: { name: "7A1" } }],
};

describe("getTeacherClassScope", () => {
  it("gộp lớp chủ nhiệm, lớp được phân công và lớp đã giao bài", async () => {
    const scope = await getTeacherClassScope(
      "u-tin",
      "TEACHER",
      scopeDb({ profile: tinHocTeacher, taught: [{ classId: "cls-8a2", schoolClass: { name: "8A2" } }] })
    );
    assert.equal(scope.unrestricted, false);
    if (scope.unrestricted) return;
    assert.deepEqual([...scope.classIds].sort(), ["cls-6a1", "cls-7a1", "cls-8a2"]);
    assert.deepEqual([...scope.classNames].sort(), ["6A1", "7A1", "8A2"]);
    assert.ok(isClassInScope(scope, "cls-8a2"));
    assert.ok(isClassInScope(scope, "8A2"), "so khớp được cả tên lớp cho các bảng cũ");
    assert.ok(!isClassInScope(scope, "cls-9a1"));
    assert.ok(!isClassInScope(scope, null));
    assert.deepEqual(classIdFilter(scope)?.in.sort(), ["cls-6a1", "cls-7a1", "cls-8a2"]);
    assert.equal(classKeyFilter(scope)?.in.length, 6);
  });

  it("quản trị viên không bị giới hạn", async () => {
    for (const role of ["SUPER_ADMIN", "SCHOOL_ADMIN", "ADMIN"]) {
      const scope = await getTeacherClassScope("u-admin", role, scopeDb({}));
      assert.equal(scope.unrestricted, true, role);
      assert.equal(classIdFilter(scope), undefined);
      assert.ok(isClassInScope(scope, "bat-ky-lop"));
    }
  });

  it("học sinh, phụ huynh và giáo viên không có hồ sơ có phạm vi rỗng", async () => {
    for (const role of ["STUDENT", "PARENT", "COMMUNITY_USER"]) {
      const scope = await getTeacherClassScope("u", role, scopeDb({ profile: tinHocTeacher }));
      assert.equal(scope.unrestricted, false);
      assert.deepEqual(classIdFilter(scope), { in: [] }, role);
    }
    const noProfile = await getTeacherClassScope("u", "TEACHER", scopeDb({}));
    assert.deepEqual(classIdFilter(noProfile), { in: [] });
  });

  it("bảng phân công chưa được tạo trên CSDL thì không mở rộng quyền", async () => {
    const scope = await getTeacherClassScope(
      "u-tin",
      "TEACHER",
      scopeDb({ profile: tinHocTeacher, taughtThrows: true })
    );
    assert.deepEqual(classIdFilter(scope)?.in.sort(), ["cls-6a1", "cls-7a1"]);
  });

  it("verifyTeacherClassScope cho phép lớp được phân công và chặn lớp khác", async () => {
    const db = scopeDb({ profile: tinHocTeacher, taught: [{ classId: "cls-8a2", schoolClass: { name: "8A2" } }] });
    assert.equal((await verifyTeacherClassScope("u-tin", "TEACHER", "cls-8a2", db)).allowed, true);
    const denied = await verifyTeacherClassScope("u-tin", "TEACHER", "cls-9a1", db);
    assert.equal(denied.allowed, false);
    assert.equal(denied.code, "FORBIDDEN_CLASS_SCOPE");
    assert.equal(denied.status, 403);
    const noProfile = await verifyTeacherClassScope("u-x", "TEACHER", "cls-6a1", scopeDb({}));
    assert.equal(noProfile.code, "TEACHER_PROFILE_NOT_FOUND");
    const parent = await verifyTeacherClassScope("u-p", "PARENT", "cls-6a1", db);
    assert.equal(parent.code, "FORBIDDEN_ROLE");
  });
});

describe("changeTeachingAssignment (quản trị viên phân công)", () => {
  function adminDb() {
    const rows = new Map<string, any>();
    const audit: any[] = [];
    return {
      rows,
      audit,
      teacherProfile: {
        findUnique: async ({ where }: any) =>
          where.id === "tp-tin" ? { id: "tp-tin", user: { fullName: "Thầy Nguyên" } } : null,
      },
      schoolClass: {
        findUnique: async ({ where }: any) => (where.id === "cls-8a2" ? { id: "cls-8a2", name: "8A2" } : null),
      },
      teachingAssignment: {
        upsert: async ({ where, create, update }: any) => {
          const key = `${where.teacherId_classId.teacherId}:${where.teacherId_classId.classId}`;
          const row = rows.has(key) ? { ...rows.get(key), ...update } : { id: `ta-${rows.size + 1}`, ...create };
          rows.set(key, row);
          return row;
        },
        deleteMany: async ({ where }: any) => {
          rows.delete(`${where.teacherId}:${where.classId}`);
          return { count: 1 };
        },
      },
      auditLog: { create: async ({ data }: any) => audit.push(data) },
    } as any;
  }
  const admin = { id: "u-admin", email: "admin@truong.vn", role: "SCHOOL_ADMIN" };

  it("chỉ quản trị viên được phân công", async () => {
    const db = adminDb();
    const res = await changeTeachingAssignment(
      { actor: { ...admin, role: "TEACHER" }, action: "ASSIGN", teacherProfileId: "tp-tin", classId: "cls-8a2" },
      db
    );
    assert.equal(res.ok, false);
    assert.equal(res.status, 403);
    assert.equal(db.rows.size, 0);
  });

  it("phân công rồi gỡ phân công, có ghi nhật ký", async () => {
    const db = adminDb();
    const assigned = await changeTeachingAssignment(
      { actor: admin, action: "ASSIGN", teacherProfileId: "tp-tin", classId: "cls-8a2", subjectLabel: " Tin học " },
      db
    );
    assert.equal(assigned.ok, true);
    assert.equal(assigned.status, 201);
    assert.equal(db.rows.get("tp-tin:cls-8a2").subjectLabel, "Tin học");

    // Phân công lại không tạo bản ghi trùng
    await changeTeachingAssignment({ actor: admin, action: "ASSIGN", teacherProfileId: "tp-tin", classId: "cls-8a2" }, db);
    assert.equal(db.rows.size, 1);
    // Để trống "Môn dạy" khi phân công lại thì giữ nhãn môn cũ
    assert.equal(db.rows.get("tp-tin:cls-8a2").subjectLabel, "Tin học");

    const removed = await changeTeachingAssignment(
      { actor: admin, action: "UNASSIGN", teacherProfileId: "tp-tin", classId: "cls-8a2" },
      db
    );
    assert.equal(removed.ok, true);
    assert.equal(db.rows.size, 0);
    assert.deepEqual(
      db.audit.map((a: any) => a.action),
      ["TEACHING_ASSIGNMENT_CREATED", "TEACHING_ASSIGNMENT_CREATED", "TEACHING_ASSIGNMENT_REMOVED"]
    );
  });

  it("báo lỗi rõ khi thiếu dữ liệu hoặc không tìm thấy", async () => {
    const db = adminDb();
    assert.equal((await changeTeachingAssignment({ actor: admin, action: "ASSIGN" }, db)).status, 400);
    assert.equal((await changeTeachingAssignment({ actor: admin, action: "XOA", teacherProfileId: "tp-tin", classId: "cls-8a2" }, db)).status, 400);
    assert.equal((await changeTeachingAssignment({ actor: admin, action: "ASSIGN", teacherProfileId: "tp-x", classId: "cls-8a2" }, db)).status, 404);
    assert.equal((await changeTeachingAssignment({ actor: admin, action: "ASSIGN", teacherProfileId: "tp-tin", classId: "cls-x" }, db)).status, 404);
  });
});

describe("Trang và API giáo viên đọc dữ liệu theo phạm vi lớp", () => {
  const scopedSources: Record<string, RegExp> = {
    "src/app/giao-vien/cham-bai/page.tsx": /getCurrentTeacherScope\(\)/,
    "src/app/giao-vien/bai-tap/page.tsx": /getCurrentTeacherScope\(\)/,
    "src/app/giao-vien/lop-hoc/page.tsx": /getCurrentTeacherScope\(\)/,
    "src/app/giao-vien/phan-tich/page.tsx": /getCurrentTeacherScope\(\)/,
    "src/app/giao-vien/tong-quan/page.tsx": /getTeacherClassScope\(/,
    "src/app/api/tin-hoc/projects/route.ts": /getTeacherClassScope\(/,
    "src/app/api/tin-hoc/game-plays/route.ts": /getTeacherClassScope\(/,
    "src/app/api/tin-hoc/assessments/route.ts": /getTeacherClassScope\(/,
    "src/app/api/google/workspace/route.ts": /getTeacherClassScope\(/,
    "src/app/api/teacher/assignments/route.ts": /verifyTeacherClassScope\(/,
  };

  for (const [file, pattern] of Object.entries(scopedSources)) {
    it(`${file} dùng phạm vi lớp`, () => {
      assert.match(read(file), pattern);
    });
  }

  it("trang chấm bài không còn đọc toàn bộ bài nộp không điều kiện", () => {
    assert.doesNotMatch(read("src/app/giao-vien/cham-bai/page.tsx"), /submission\.findMany\(\{\s*include/);
  });

  it("phân tích học tập không còn đếm/đọc toàn trường không điều kiện", () => {
    const src = read("src/app/giao-vien/phan-tich/page.tsx");
    assert.doesNotMatch(src, /grade\.findMany\(\)/);
    assert.doesNotMatch(src, /studentProfile\.count\(\)/);
  });

  it("API kết quả nhập từ Sheets chặn phụ huynh xem con người khác và bắt giáo viên chọn lớp", () => {
    const src = read("src/app/api/sheets/import/route.ts");
    assert.match(src, /session\.role === "PARENT"/);
    assert.match(src, /parentStudent\.findMany/);
    assert.match(src, /Vui lòng chọn lớp \(classId\) hoặc học sinh/);
  });

  it("đồng bộ Sheets toàn trường chỉ dành cho quản trị viên", () => {
    const src = read("src/app/api/google/workspace/route.ts");
    const syncAll = src.slice(src.indexOf('case "SYNC_SHEETS"'), src.indexOf('case "SYNC_CLASS_TRACKING_SHEET"'));
    assert.match(syncAll, /UNRESTRICTED_STAFF_ROLES\.has\(session\.role\)/);
  });
});
