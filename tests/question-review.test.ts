import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import {
  formatQuestionSource,
  normalizeApproveIds,
  parseQuestionOptions,
  questionStatusLabel,
} from "../src/lib/question-review";

test("normalizeApproveIds bỏ trùng, bỏ rỗng, giữ thứ tự", () => {
  assert.deepEqual(normalizeApproveIds(["a", " b ", "a", "", 3, null]), { ids: ["a", "b"] });
});

test("normalizeApproveIds từ chối dữ liệu sai, danh sách rỗng và vượt giới hạn", () => {
  assert.ok("error" in normalizeApproveIds("a"));
  assert.ok("error" in normalizeApproveIds([]));
  assert.ok("error" in normalizeApproveIds(["a", "b", "c"], 2));
  assert.deepEqual(normalizeApproveIds(["a", "b"], 2), { ids: ["a", "b"] });
});

test("parseQuestionOptions đọc phương án và chịu được JSON hỏng", () => {
  assert.deepEqual(parseQuestionOptions('[{"id":"A","text":"Chuột"},{"id":"B","text":null}]'), [
    { id: "A", text: "Chuột" },
    { id: "B", text: "" },
  ]);
  assert.deepEqual(parseQuestionOptions("không phải json"), []);
  assert.deepEqual(parseQuestionOptions('{"id":"A"}'), []);
  assert.deepEqual(parseQuestionOptions(null), []);
});

test("formatQuestionSource không in cặp ngoặc rỗng", () => {
  assert.equal(formatQuestionSource("SGK Tin học 7", "Trang 76"), "SGK Tin học 7 (Trang 76)");
  assert.equal(formatQuestionSource("SGK Tin học 3", ""), "SGK Tin học 3");
  assert.equal(formatQuestionSource(null, null), "Chưa ghi nguồn");
});

test("questionStatusLabel chỉ gọi là bản nháp AI khi câu do AI tạo", () => {
  assert.equal(questionStatusLabel("APPROVED", true), "ĐÃ DUYỆT");
  assert.equal(questionStatusLabel("PENDING_REVIEW", true), "BẢN NHÁP AI CHỜ DUYỆT");
  assert.equal(questionStatusLabel("PENDING_REVIEW", false), "CHỜ DUYỆT");
});

test("API duyệt nhiều câu có kiểm quyền và dùng normalizeApproveIds", () => {
  const src = fs.readFileSync(
    path.join(process.cwd(), "src/app/api/tin-hoc/questions/route.ts"),
    "utf8"
  );
  const block = src.slice(src.indexOf('action === "APPROVE_MANY"'));
  assert.ok(block.length > 30, "thiếu action APPROVE_MANY");
  assert.match(block, /normalizeApproveIds/);
  assert.match(block, /status: \{ not: "APPROVED" \}/);
  // Kiểm quyền nằm trước mọi action trong POST
  const post = src.slice(src.indexOf("export async function POST"));
  assert.ok(post.indexOf("isTeacherOrAdmin") < post.indexOf('action === "APPROVE_MANY"'));
});
