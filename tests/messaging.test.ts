import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import {
  HIDDEN_MESSAGE_PLACEHOLDER,
  MESSAGE_MAX_LENGTH,
  canChangeStatus,
  canModerateMessages,
  canPostMessage,
  canStartConversation,
  canViewConversation,
  conversationKindFor,
  getMessagingContacts,
  newConversationInputError,
  presentMessageBody,
  sanitizeMessageBody,
  toMessagingRole,
} from "../src/lib/messaging";

const ROOT = process.cwd();

test("Messaging — new conversation errors name the field that is wrong", () => {
  assert.equal(newConversationInputError("Hỏi bài", "Nội dung"), null);
  assert.match(newConversationInputError("", "Nội dung") ?? "", /tiêu đề/i);
  assert.match(newConversationInputError("a".repeat(161), "Nội dung") ?? "", /tiêu đề.*160/i);
  const tooLong = newConversationInputError("Hỏi bài", "a".repeat(MESSAGE_MAX_LENGTH + 1)) ?? "";
  assert.match(tooLong, /nội dung.*4000/i);
  assert.doesNotMatch(tooLong, /tiêu đề/i);
  assert.match(newConversationInputError("Hỏi bài", "   ") ?? "", /nội dung/i);
});

test("Messaging — system roles map to messaging roles; super admin always ADMIN", () => {
  assert.equal(toMessagingRole("STUDENT"), "STUDENT");
  assert.equal(toMessagingRole("PARENT"), "PARENT");
  assert.equal(toMessagingRole("TEACHER"), "TEACHER");
  assert.equal(toMessagingRole("SCHOOL_ADMIN"), "ADMIN");
  assert.equal(toMessagingRole("SUPER_ADMIN"), "ADMIN");
  assert.equal(toMessagingRole("TEACHER", true), "ADMIN");
  assert.equal(toMessagingRole("COMMUNITY_USER"), null);
  assert.equal(toMessagingRole(undefined), null);
});

test("Messaging — only teacher-centred pairs may start a conversation", () => {
  assert.ok(canStartConversation("STUDENT", "TEACHER"));
  assert.ok(canStartConversation("PARENT", "TEACHER"));
  assert.ok(canStartConversation("TEACHER", "STUDENT"));
  assert.ok(canStartConversation("TEACHER", "PARENT"));
  assert.ok(!canStartConversation("STUDENT", "STUDENT"));
  assert.ok(!canStartConversation("STUDENT", "PARENT"));
  assert.ok(!canStartConversation("PARENT", "PARENT"));
  assert.ok(!canStartConversation("TEACHER", "TEACHER"));
  assert.ok(!canStartConversation("ADMIN", "TEACHER"));
  assert.ok(!canStartConversation(null, "TEACHER"));
  assert.equal(conversationKindFor("PARENT", "TEACHER"), "PARENT_TEACHER");
  assert.equal(conversationKindFor("TEACHER", "STUDENT"), "STUDENT_TEACHER");
});

test("Messaging — body sanitiser trims, strips control chars and enforces length", () => {
  assert.equal(sanitizeMessageBody("  Chào thầy\r\nạ  "), "Chào thầy\nạ");
  assert.equal(sanitizeMessageBody("a\u0000b\u0007c"), "abc");
  assert.equal(sanitizeMessageBody("   "), null);
  assert.equal(sanitizeMessageBody(42), null);
  assert.equal(sanitizeMessageBody("x".repeat(MESSAGE_MAX_LENGTH)), "x".repeat(MESSAGE_MAX_LENGTH));
  assert.equal(sanitizeMessageBody("x".repeat(MESSAGE_MAX_LENGTH + 1)), null);
});

test("Messaging — view/post/status/moderation rules", () => {
  assert.ok(canViewConversation("ADMIN", false));
  assert.ok(canViewConversation("PARENT", true));
  assert.ok(!canViewConversation("PARENT", false));
  assert.ok(!canViewConversation("TEACHER", false));

  assert.ok(canPostMessage("STUDENT", true, "OPEN"));
  assert.ok(canPostMessage("STUDENT", true, "RESOLVED"));
  assert.ok(!canPostMessage("STUDENT", true, "LOCKED"));
  assert.ok(!canPostMessage("TEACHER", false, "OPEN"));
  assert.ok(canPostMessage("ADMIN", false, "LOCKED"));

  assert.ok(canChangeStatus("TEACHER", true, "OPEN", "RESOLVED"));
  assert.ok(canChangeStatus("STUDENT", true, "RESOLVED", "OPEN"));
  assert.ok(!canChangeStatus("TEACHER", true, "OPEN", "LOCKED"));
  assert.ok(!canChangeStatus("TEACHER", true, "LOCKED", "OPEN"));
  assert.ok(!canChangeStatus("PARENT", false, "OPEN", "RESOLVED"));
  assert.ok(!canChangeStatus("ADMIN", false, "OPEN", "DELETED"));
  assert.ok(canChangeStatus("ADMIN", false, "LOCKED", "OPEN"));

  assert.ok(canModerateMessages("ADMIN"));
  assert.ok(!canModerateMessages("TEACHER"));

  const hidden = { body: "nội dung xấu", status: "HIDDEN" };
  assert.equal(presentMessageBody("STUDENT", hidden), HIDDEN_MESSAGE_PLACEHOLDER);
  assert.equal(presentMessageBody("ADMIN", hidden), "nội dung xấu");
});

// ─── Danh bạ với DB giả lập ─────────────────────────────────────────────────

function fakeDb() {
  const u = (id: string, fullName: string, isActive = true) => ({ id, fullName, isActive });
  const teacherA = { id: "tp-a", user: u("u-ta", "Cô An") }; // GVCN 6A1
  const teacherB = { id: "tp-b", user: u("u-tb", "Thầy Bình") }; // giao bài 6A1
  const teacherC = { id: "tp-c", user: u("u-tc", "Thầy Cường", false) }; // đã khoá
  const teacherD = { id: "tp-d", user: u("u-td", "Thầy Dũng") }; // được phân công dạy 6A1, chưa giao bài
  const classes: Record<string, any> = {
    "c-6a1": {
      name: "6A1",
      homeroomTeacher: teacherA,
      assignments: [
        { id: "as-1", title: "Thực hành Scratch", teacher: teacherB },
        { id: "as-2", title: "Ôn tập chương 1", teacher: teacherC },
      ],
      teachingAssignments: [{ subjectLabel: "Tin học", teacher: teacherD }],
    },
  };
  return {
    schoolClass: { findUnique: async ({ where }: any) => classes[where.id] ?? null },
    studentProfile: {
      findUnique: async ({ where }: any) =>
        where.userId === "u-s1" ? { id: "sp-1", classId: "c-6a1", user: { fullName: "Nguyễn An" } } : null,
      findMany: async ({ where }: any) =>
        where.classId.in.includes("c-6a1")
          ? [
              {
                id: "sp-1",
                classId: "c-6a1",
                user: { id: "u-s1", fullName: "Nguyễn An" },
                schoolClass: { name: "6A1" },
                parents: [{ parent: { user: { id: "u-p1", fullName: "Bố An" } } }],
              },
            ]
          : [],
    },
    parentStudent: {
      findMany: async ({ where }: any) =>
        where.parent.userId === "u-p1" && where.isVerified
          ? [{ student: { id: "sp-1", classId: "c-6a1", user: { fullName: "Nguyễn An" } } }]
          : [],
    },
    teacherProfile: {
      findUnique: async ({ where }: any) =>
        where.userId === "u-tb"
          ? {
              id: "tp-b",
              homeroomClasses: [],
              teachingAssignments: [],
              assignments: [{ id: "as-1", title: "Thực hành Scratch", classId: "c-6a1" }],
            }
          : where.userId === "u-td"
            ? { id: "tp-d", homeroomClasses: [], teachingAssignments: [{ classId: "c-6a1" }], assignments: [] }
            : null,
    },
    user: {},
    assignment: {},
  } as any;
}

test("Messaging contacts — student sees homeroom + assigning teachers, not inactive ones", async () => {
  const contacts = await getMessagingContacts(fakeDb(), { userId: "u-s1", role: "STUDENT" });
  const ids = contacts.map((c) => c.userId).sort();
  assert.deepEqual(ids, ["u-ta", "u-tb", "u-td"]);
  assert.ok(contacts.find((c) => c.userId === "u-td")!.relation.includes("bộ môn"));
  const b = contacts.find((c) => c.userId === "u-tb")!;
  assert.deepEqual(b.assignments.map((a) => a.id), ["as-1"]);
  assert.equal(b.studentId, "sp-1");
  assert.ok(contacts.find((c) => c.userId === "u-ta")!.relation.includes("GVCN"));
});

test("Messaging contacts — parent reaches the child's teachers only through verified links", async () => {
  const contacts = await getMessagingContacts(fakeDb(), { userId: "u-p1", role: "PARENT" });
  assert.deepEqual(contacts.map((c) => c.userId).sort(), ["u-ta", "u-tb", "u-td"]);
  assert.ok(contacts.every((c) => c.studentId === "sp-1"));
  const stranger = await getMessagingContacts(fakeDb(), { userId: "u-p2", role: "PARENT" });
  assert.equal(stranger.length, 0);
});

test("Messaging contacts — teacher reaches students and parents of classes they teach; admin starts none", async () => {
  const contacts = await getMessagingContacts(fakeDb(), { userId: "u-tb", role: "TEACHER" });
  assert.deepEqual(contacts.map((c) => `${c.role}:${c.userId}`).sort(), ["PARENT:u-p1", "STUDENT:u-s1"]);
  // Giáo viên được phân công dạy lớp (chưa giao bài) vẫn nhắn được học sinh và phụ huynh lớp đó
  const assigned = await getMessagingContacts(fakeDb(), { userId: "u-td", role: "TEACHER" });
  assert.deepEqual(assigned.map((c) => `${c.role}:${c.userId}`).sort(), ["PARENT:u-p1", "STUDENT:u-s1"]);
  assert.deepEqual(await getMessagingContacts(fakeDb(), { userId: "u-x", role: "TEACHER" }), []);
  assert.deepEqual(await getMessagingContacts(fakeDb(), { userId: "u-admin", role: "ADMIN" }), []);
});

test("Messaging — API routes enforce session + server-side recipient check; UI renders plain text", () => {
  const list = fs.readFileSync(path.join(ROOT, "src/app/api/messages/conversations/route.ts"), "utf8");
  assert.ok(list.includes("getMessagingContacts(prisma"), "create must recompute contacts server-side");
  assert.ok(list.includes("UNAUTHENTICATED"));
  const one = fs.readFileSync(path.join(ROOT, "src/app/api/messages/conversations/[id]/route.ts"), "utf8");
  assert.ok(one.includes("canViewConversation"));
  assert.ok(one.includes("auditLog.create"));
  const ui = fs.readFileSync(path.join(ROOT, "src/components/messaging/MessagingCenter.tsx"), "utf8");
  assert.ok(!ui.includes("dangerouslySetInnerHTML"));
  assert.ok(ui.includes("visibilityState"), "polling must pause when the tab is hidden");
});

test("Messaging — Q&A page exists in all 4 portals and is linked from the sidebar", () => {
  const sidebar = fs.readFileSync(path.join(ROOT, "src/components/layout/AppSidebar.tsx"), "utf8");
  for (const [dir, portal] of [
    ["hoc-sinh", "student"],
    ["giao-vien", "teacher"],
    ["phu-huynh", "parent"],
    ["quan-tri", "admin"],
  ]) {
    const page = fs.readFileSync(path.join(ROOT, `src/app/${dir}/hoi-dap/page.tsx`), "utf8");
    assert.ok(page.includes(`portal="${portal}"`), `${dir}/hoi-dap must render portal=${portal}`);
    assert.ok(sidebar.includes(`href: "/${dir}/hoi-dap"`), `sidebar must link /${dir}/hoi-dap`);
  }
});
