import test from "node:test";
import assert from "node:assert/strict";
import {
  DEFAULT_DUE_DAYS,
  isSafeSubmissionUrl,
  parseDueAt,
  pickTinHocSubjectId,
  validateSubmissionPayload,
} from "../src/lib/assignment-input";
import { GENERIC_SERVER_ERROR, safeErrorMessage } from "../src/lib/api-error";

const now = new Date("2026-12-23T12:00:00Z");

test("Hạn nộp: để trống thì mặc định, ngày sai hoặc đã qua thì từ chối", () => {
  const def = parseDueAt("", now);
  assert.ok(def.ok);
  assert.equal(def.dueAt.getTime() - now.getTime(), DEFAULT_DUE_DAYS * 86400000);
  assert.equal(parseDueAt("abc", now).ok, false);
  assert.equal(parseDueAt("2026-12-20T00:00:00Z", now).ok, false);
  assert.equal(parseDueAt("2026-12-30T00:00:00Z", now).ok, true);
});

test("Bài nộp: chặn bài trống và liên kết nguy hiểm", () => {
  assert.ok(validateSubmissionPayload({ content: "  " }));
  assert.ok(validateSubmissionPayload({ content: "x", driveUrl: "javascript:alert(1)" }));
  assert.equal(validateSubmissionPayload({ content: "Bài làm" }), null);
  assert.equal(validateSubmissionPayload({ assetIds: ["a1"], driveUrl: "/api/assets/a1" }), null);
  assert.equal(isSafeSubmissionUrl("https://docs.google.com/document/d/1"), true);
  assert.equal(isSafeSubmissionUrl("/api/assets/../users"), false);
  assert.equal(isSafeSubmissionUrl("data:text/html,x"), false);
});

test("Lỗi API: giữ thông báo nghiệp vụ, che lỗi nội bộ của CSDL", () => {
  assert.equal(safeErrorMessage(new Error("Không tìm thấy bài tập.")), "Không tìm thấy bài tập.");
  const original = console.error;
  console.error = () => {};
  try {
    assert.equal(
      safeErrorMessage(new Error("\nInvalid `prisma.assignment.create()` invocation")),
      GENERIC_SERVER_ERROR
    );
    assert.equal(
      safeErrorMessage(Object.assign(new Error("Foreign key"), { code: "P2003" })),
      GENERIC_SERVER_ERROR
    );
    assert.equal(safeErrorMessage(undefined), GENERIC_SERVER_ERROR);
  } finally {
    console.error = original;
  }
});

test("Nạp mẫu SGK: chọn môn Tin học đúng khối, không rơi vào môn khác", () => {
  const subjects = [
    { id: "van7", name: "Ngữ văn", gradeLevel: 7 },
    { id: "tin7", name: "Tin học & Công nghệ số", gradeLevel: 7 },
    { id: "tin8", name: "Tin học", gradeLevel: 8 },
  ];
  assert.equal(pickTinHocSubjectId(subjects, 8), "tin8");
  assert.equal(pickTinHocSubjectId(subjects, 3), "tin7");
  assert.equal(pickTinHocSubjectId(subjects.slice(0, 1)), "van7");
  assert.equal(pickTinHocSubjectId([]), "");
});
