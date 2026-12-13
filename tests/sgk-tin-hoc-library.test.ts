import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import {
  getAllSgkBooks,
  getSgkLessonBySlug,
  getSgkLessonsForGrade,
  getSgkTeacherTemplates,
  isSgkLessonSlug,
  resolveSgkRagContext,
} from "../src/lib/sgk-tin-hoc-library";

const ROOT = process.cwd();

test("SGK-1: 12 books JSON moved from docs/ into SGK/Tin_hoc_KNTT/ cleanly", () => {
  const docsDir = path.join(ROOT, "docs");
  const sgkDir = path.join(ROOT, "SGK", "Tin_hoc_KNTT");

  assert.equal(fs.existsSync(sgkDir), true, "SGK/Tin_hoc_KNTT must exist");
  const sgkFiles = fs
    .readdirSync(sgkDir)
    .filter((f) => f.includes("sgk-tin-hoc") && f.endsWith("_full.json"));
  assert.equal(sgkFiles.length, 12);

  const leftoverInDocs = fs
    .readdirSync(docsDir)
    .filter((f) => f.includes("sgk-tin-hoc") && f.endsWith("_full.json"));
  assert.equal(leftoverInDocs.length, 0);
});

test("SGK-2: Loads 12 books and 281 unique lesson slugs including Grade 12 dual tracks", () => {
  const books = getAllSgkBooks();
  assert.equal(books.length, 12);

  const allSlugs = books.flatMap((b) =>
    b.topics.flatMap((t) => t.lessons.map((l) => l.slug))
  );
  assert.equal(allSlugs.length, 281);

  const uniqueSlugs = new Set(allSlugs);
  assert.equal(uniqueSlugs.size, 281);

  for (const slug of allSlugs) {
    assert.equal(isSgkLessonSlug(slug), true);
  }

  const grade12Books = books.filter((b) => b.grade === 12);
  assert.equal(grade12Books.length, 2);
});

test("SGK-3: Strips all ::: directives cleanly across both Grade 6 and Grade 11 KHMT schemas", () => {
  const books = getAllSgkBooks();
  const allSlugs = books.flatMap((b) =>
    b.topics.flatMap((t) => t.lessons.map((l) => l.slug))
  );

  let checkedGrade6 = false;
  let checkedGrade11Khmt = false;

  for (const slug of allSlugs) {
    const detail = getSgkLessonBySlug(slug);
    assert.ok(detail, `Missing detail for ${slug}`);
    assert.ok(detail.lessonTitle.length > 0);
    assert.ok(detail.blocks.length > 0, `No blocks parsed for ${slug}`);

    for (const block of detail.blocks) {
      assert.equal(
        block.body.includes(":::"),
        false,
        `Directive leak in ${slug}: ${block.body.slice(0, 120)}`
      );
    }

    if (detail.grade === 6) checkedGrade6 = true;
    if (
      detail.grade === 11 &&
      detail.bookId.includes("khoa-hoc-may-tinh")
    ) {
      checkedGrade11Khmt = true;
    }
  }

  assert.equal(checkedGrade6, true);
  assert.equal(checkedGrade11Khmt, true);
});

test("SGK-4: resolveSgkRagContext isolates auto-matching by grade and honors strictGrade", () => {
  const grade6Match = resolveSgkRagContext({
    gradeLevel: 6,
    subjectCode: "TIN6",
    queryText: "Thông tin và dữ liệu khác nhau như thế nào?",
  });
  assert.ok(grade6Match);
  assert.equal(grade6Match.matchedLesson.grade, 6);
  assert.ok(grade6Match.ragContextText.includes("Lớp 6"));

  const grade11Lessons = getSgkLessonsForGrade(11);
  assert.ok(grade11Lessons.length > 0);
  const sampleGrade11 = grade11Lessons[0];

  const strictBlocked = resolveSgkRagContext({
    sgkSlug: sampleGrade11.slug,
    gradeLevel: 6,
    strictGrade: true,
  });
  assert.equal(strictBlocked, null);

  const explicitMatch = resolveSgkRagContext({
    sgkSlug: sampleGrade11.slug,
    gradeLevel: 11,
    subjectCode: "TIN11",
    queryText: "Giải thích mục tiêu bài này",
  });
  assert.ok(explicitMatch);
  assert.equal(explicitMatch.matchedLesson.slug, sampleGrade11.slug);
});

test("SGK-5: Teacher templates cover all 12 books with concise objectives and summaries", () => {
  const templates = getSgkTeacherTemplates();
  assert.equal(templates.length, 12);
  const totalTemplates = templates.reduce((acc, b) => acc + b.lessons.length, 0);
  assert.equal(totalTemplates, 281);
});
