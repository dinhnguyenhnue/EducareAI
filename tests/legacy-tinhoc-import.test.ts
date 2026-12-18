import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import {
  buildLessonBlocks,
  legacyQuestionCode,
  mapCognitiveLevel,
  mapLegacyQuestion,
  planLegacyImport,
  type LegacyContent,
} from "../src/lib/legacy-tinhoc-import";

const sample: LegacyContent = {
  grades: [{ id: 6, name: "Lớp 6", level: 6 }],
  gradeSubjects: [{ id: 3, grade_id: 6 }],
  topics: [{ id: 26, grade_subject_id: 3, name: "Máy tính và cộng đồng", code: "L6-A", sort_order: 1 }],
  lessons: [
    {
      id: 2,
      topic_id: 26,
      title: "Bài 1. Thông tin và dữ liệu",
      code: "L6-B01",
      description: "Phân biệt thông tin và dữ liệu",
      objectives: ["Nêu được khái niệm thông tin"],
      key_concepts: ["Thông tin", "Dữ liệu"],
      textbook_reference: "Tin học 6 — Kết nối tri thức với cuộc sống",
      sort_order: 1,
    },
  ],
  sections: [
    {
      lesson_id: 2,
      type: "knowledge",
      title: "Hình thành kiến thức",
      sort_order: 3,
      content: {
        blocks: [
          { type: "paragraph", text: "Thông tin là những gì đem lại hiểu biết." },
          { type: "callout", text: "Dữ liệu được xử lí sẽ cho ta thông tin.", variant: "tip" },
          { type: "list", items: ["Mắt", "Tai"] },
          { type: "image", src: "/lesson-media/g3/b1-5-giac-quan.svg", alt: "5 giác quan", caption: "Hình 1" },
          { type: "unknown", text: "bỏ qua" },
        ],
      },
    },
  ],
  objectives: [{ lesson_id: 2, description: "Phân biệt được thông tin và dữ liệu", bloom_level: "understand", sort_order: 1 }],
  questions: [
    {
      id: 2,
      lesson_id: 2,
      topic_id: 26,
      grade_id: 6,
      type: "multiple_choice",
      difficulty: "easy",
      content: "Đâu là vật mang tin?",
      explanation: "Thẻ nhớ lưu trữ thông tin.",
      points: "1.00",
      textbook_reference: "Tin học 6 — Kết nối tri thức với cuộc sống",
      textbook_page: null,
      options: [
        { content: "Bàn phím", is_correct: false },
        { content: "Thẻ nhớ", is_correct: true },
        { content: "Loa", is_correct: false },
      ],
    },
    {
      id: 9,
      lesson_id: null,
      topic_id: 26,
      grade_id: 6,
      type: "true_false",
      difficulty: "hard",
      content: "Dữ liệu chỉ là chữ số.",
      explanation: null,
      points: "1.00",
      textbook_reference: null,
      textbook_page: null,
      options: [
        { content: "Đúng", is_correct: false },
        { content: "Sai", is_correct: true },
      ],
    },
  ],
};

test("Legacy import — question code is stable and difficulty maps to cognitive level", () => {
  assert.equal(legacyQuestionCode(42), "LEGACY-TH-Q0042");
  assert.equal(mapCognitiveLevel("easy"), "REMEMBER");
  assert.equal(mapCognitiveLevel("medium"), "UNDERSTAND");
  assert.equal(mapCognitiveLevel("hard"), "APPLY");
  assert.equal(mapCognitiveLevel("expert"), "HIGH_APPLY");
  assert.equal(mapCognitiveLevel(undefined), "UNDERSTAND");
});

test("Legacy import — multiple choice question maps to Educare Question with letter answer key", () => {
  const plan = planLegacyImport(sample);
  const q = mapLegacyQuestion(sample.questions[0], plan.context);
  assert.ok(q);
  assert.equal(q!.code, "LEGACY-TH-Q0002");
  assert.equal(q!.subjectCode, "TIN6");
  assert.equal(q!.gradeLevel, 6);
  assert.equal(q!.topicName, "Máy tính và cộng đồng");
  assert.equal(q!.lessonTitle, "Bài 1. Thông tin và dữ liệu");
  assert.equal(q!.learningObjective, "Phân biệt được thông tin và dữ liệu");
  assert.equal(q!.questionType, "MULTIPLE_CHOICE");
  assert.deepEqual(JSON.parse(q!.optionsJson), [
    { id: "A", text: "Bàn phím" },
    { id: "B", text: "Thẻ nhớ" },
    { id: "C", text: "Loa" },
  ]);
  assert.equal(q!.correctAnswer, "B");
  assert.equal(q!.points, 1);
  assert.equal(q!.sourceBook, "Tin học 6 — Kết nối tri thức với cuộc sống");
});

test("Legacy import — true/false without lesson falls back to topic name and never invents an explanation", () => {
  const plan = planLegacyImport(sample);
  const q = mapLegacyQuestion(sample.questions[1], plan.context)!;
  assert.equal(q.questionType, "TRUE_FALSE");
  assert.equal(q.correctAnswer, "B");
  assert.equal(q.lessonTitle, "Máy tính và cộng đồng");
  assert.equal(q.explanation, "");
  assert.equal(q.cognitiveLevel, "APPLY");
});

test("Legacy import — a question without exactly one correct option is skipped", () => {
  const plan = planLegacyImport(sample);
  const broken = { ...sample.questions[0], options: sample.questions[0].options.map((o) => ({ ...o, is_correct: true })) };
  assert.equal(mapLegacyQuestion(broken, plan.context), null);
});

test("Legacy import — lesson blocks use Educare block types and keep objectives first", () => {
  const blocks = buildLessonBlocks(sample.lessons[0], sample.sections, sample.objectives);
  assert.equal(blocks[0].type, "objective");
  assert.match(String(blocks[0].content), /Phân biệt được thông tin và dữ liệu/);
  const types = blocks.map((b) => b.type);
  assert.deepEqual(types, ["objective", "paragraph", "paragraph", "heading", "paragraph", "callout", "list", "image"]);
  const image = blocks.find((b) => b.type === "image")!;
  assert.equal(image.src, "/lesson-media/g3/b1-5-giac-quan.svg");
  assert.equal(image.alt, "5 giác quan");
});

test("Legacy import — plan groups subjects per grade and counts everything", () => {
  const plan = planLegacyImport(sample);
  assert.deepEqual(plan.subjects, [{ code: "TIN6", name: "Tin học", gradeLevel: 6 }]);
  assert.equal(plan.topics.length, 1);
  assert.equal(plan.topics[0].subjectCode, "TIN6");
  assert.equal(plan.lessons.length, 1);
  assert.equal(plan.questions.length, 2);
  assert.equal(plan.skippedQuestions.length, 0);
});

test("Legacy import — the committed data file is complete and every question maps", () => {
  const file = path.join(process.cwd(), "data/legacy/tinhoc-thaynguyen-content.json");
  const data = JSON.parse(fs.readFileSync(file, "utf8")) as LegacyContent;
  const plan = planLegacyImport(data);
  assert.equal(plan.subjects.length, 12);
  assert.equal(plan.topics.length, 21); // chỉ chủ đề có bài học
  assert.equal(plan.lessons.length, 55);
  assert.equal(plan.questions.length, 322);
  assert.equal(plan.skippedQuestions.length, 0);
  for (const l of plan.lessons) {
    for (const b of l.contentBlocks) {
      if (b.type === "image") {
        assert.ok(fs.existsSync(path.join(process.cwd(), "public", String(b.src))), `missing media ${b.src}`);
      }
    }
  }
});

test("Legacy import — script refuses a non-local database unless explicitly allowed", () => {
  const src = fs.readFileSync(path.join(process.cwd(), "scripts/import-tinhoc-legacy.ts"), "utf8");
  assert.match(src, /--apply/);
  assert.match(src, /--allow-remote/);
  assert.match(src, /localhost|127\.0\.0\.1/);
});
