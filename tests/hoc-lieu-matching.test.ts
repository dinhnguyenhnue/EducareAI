import test from "node:test";
import assert from "node:assert/strict";
import {
  canvaEmbedUrl,
  matchLesson,
  normalizeVi,
  parseLessonRef,
  youtubeIdFromUrl,
  type MatchableLesson,
} from "../src/lib/hoc-lieu/matching";

const LESSONS: MatchableLesson[] = [
  { slug: "g9-1", grade: 9, lessonNumber: 1, lessonTitle: "Thế giới kĩ thuật số" },
  { slug: "g9-11", grade: 9, lessonNumber: 11, lessonTitle: "Sử dụng hàm COUNTIF" },
  { slug: "g9-20", grade: 9, lessonNumber: 20, lessonTitle: "Bài toán tin học" },
  { slug: "g6-2", grade: 6, lessonNumber: 2, lessonTitle: "Xử lí thông tin" },
  { slug: "g3-2", grade: 3, lessonNumber: 2, lessonTitle: "Xử lí thông tin" },
  { slug: "g3-4", grade: 3, lessonNumber: 4, lessonTitle: "Làm việc với máy tính" },
  { slug: "g11cs-1", grade: 11, lessonNumber: 1, lessonTitle: "Hệ điều hành" },
  { slug: "g11ud-1", grade: 11, lessonNumber: 1, lessonTitle: "Hệ điều hành" },
];

test("HL-1: normalizeVi bỏ dấu, đ→d, gộp khoảng trắng", () => {
  assert.equal(normalizeVi("  Xử lí   Thông tin – Đạo đức "), "xu li thong tin dao duc");
});

test("HL-2: parseLessonRef đọc khối, số bài, nhãn a/b và phần tiêu đề", () => {
  const r = parseLessonRef("Tin học 9 · Bài 10a · Sử dụng hàm COUNTIF | Mẫu Bài 9");
  assert.equal(r.grade, 9);
  assert.equal(r.lessonNumber, 10);
  assert.equal(r.lessonLabel, "10a");
  assert.equal(r.topic, "su dung ham countif");

  const r2 = parseLessonRef("Bài 16 Tin học 3");
  assert.equal(r2.grade, 3);
  assert.equal(r2.lessonNumber, 16);
  assert.equal(r2.topic, "");

  const r3 = parseLessonRef("Xử lí thông tin lớp 3");
  assert.equal(r3.grade, 3);
  assert.equal(r3.lessonNumber, null);
  assert.equal(r3.topic, "xu li thong tin");
});

test("HL-3: ưu tiên khớp theo tiêu đề, kể cả khi số bài SGK lệch (lớp 9 có bài a/b)", () => {
  const m = matchLesson(parseLessonRef("Tin học 9 · Bài 15 · Bài toán tin học | Mẫu Bài 9"), LESSONS);
  assert.equal(m?.slugs[0], "g9-20");
  assert.equal(m?.by, "tieu-de");
});

test("HL-4: không có tiêu đề thì khớp theo số bài trong đúng khối", () => {
  const m = matchLesson(parseLessonRef("Tin học 3 Bài 4"), LESSONS);
  assert.equal(m?.slugs[0], "g3-4");
  assert.equal(m?.by, "so-bai");
});

test("HL-5: tiêu đề trùng ở nhiều khối mà không biết khối thì không đoán", () => {
  assert.equal(matchLesson(parseLessonRef("Xử lí thông tin"), LESSONS), null);
  assert.equal(matchLesson(parseLessonRef("Xử lí thông tin lớp 3"), LESSONS)?.slugs[0], "g3-2");
});

test("HL-6: tiêu đề duy nhất toàn bộ thì khớp được dù thiếu khối", () => {
  assert.equal(matchLesson(parseLessonRef("Thế giới kĩ thuật số"), LESSONS)?.slugs[0], "g9-1");
});

test("HL-7: link nhúng Canva và mã YouTube", () => {
  assert.equal(canvaEmbedUrl("DAHb2x_P3mM"), "https://www.canva.com/design/DAHb2x_P3mM/view?embed");
  assert.equal(youtubeIdFromUrl("https://www.youtube.com/shorts/hKijd79xVUE"), "hKijd79xVUE");
  assert.equal(youtubeIdFromUrl("https://youtu.be/hKijd79xVUE?t=3"), "hKijd79xVUE");
  assert.equal(youtubeIdFromUrl("https://example.com/x"), null);
});

test("HL-8: bài cùng tên ở hai sách định hướng lớp 11 được gắn cả hai", () => {
  const m = matchLesson(parseLessonRef("Tin học 11 · Bài 1: Hệ điều hành"), LESSONS);
  assert.deepEqual(m?.slugs.sort(), ["g11cs-1", "g11ud-1"]);
});
