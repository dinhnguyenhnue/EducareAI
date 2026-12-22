/**
 * Chuyển nội dung từ dự án cũ tinhoc_thayNguyen (Supabase) sang mô hình EducareAI.
 * Chỉ gồm hàm thuần (không đụng DB) để kiểm thử được; script ghi DB ở scripts/import-tinhoc-legacy.ts.
 */

export interface LegacyOption {
  content: string;
  is_correct: boolean;
}

export interface LegacyQuestion {
  id: number;
  lesson_id: number | null;
  topic_id: number | null;
  grade_id: number;
  type: string;
  difficulty?: string | null;
  content: string;
  explanation: string | null;
  points: string | number | null;
  textbook_reference: string | null;
  textbook_page: string | null;
  options: LegacyOption[];
}

export interface LegacyBlock {
  type: string;
  text?: string;
  items?: string[];
  src?: string;
  alt?: string;
  caption?: string;
  variant?: string;
}

export interface LegacyLesson {
  id: number;
  topic_id: number;
  title: string;
  code: string | null;
  description: string | null;
  objectives: string[] | null;
  key_concepts: string[] | null;
  textbook_reference: string | null;
  sort_order: number | null;
}

export interface LegacySection {
  lesson_id: number;
  type: string;
  title: string | null;
  sort_order: number | null;
  content: { blocks?: LegacyBlock[] } | null;
}

export interface LegacyContent {
  grades: { id: number; name: string; level: number }[];
  gradeSubjects: { id: number; grade_id: number }[];
  topics: { id: number; grade_subject_id: number; name: string; code: string | null; sort_order: number | null }[];
  lessons: LegacyLesson[];
  sections: LegacySection[];
  objectives: { lesson_id: number; description: string; bloom_level: string | null; sort_order: number | null }[];
  questions: LegacyQuestion[];
}

export type EducareBlock = { type: string; [key: string]: unknown };

export const LEGACY_SUBJECT_NAME = "Tin học";
const LETTERS = ["A", "B", "C", "D", "E", "F"];

export function legacyQuestionCode(id: number): string {
  // Đệm 4 chữ số để danh sách sắp theo mã đúng thứ tự (Q0001, Q0002, …).
  return `LEGACY-TH-Q${String(id).padStart(4, "0")}`;
}

export function subjectCodeForGrade(level: number): string {
  return `TIN${level}`;
}

export function mapCognitiveLevel(difficulty: string | null | undefined): string {
  switch (difficulty) {
    case "easy":
      return "REMEMBER";
    case "hard":
      return "APPLY";
    case "expert":
      return "HIGH_APPLY";
    default:
      return "UNDERSTAND";
  }
}

export interface LegacyContext {
  gradeLevelById: Map<number, number>;
  topicById: Map<number, { name: string; gradeLevel: number; sortOrder: number }>;
  lessonById: Map<number, LegacyLesson>;
  objectiveByLesson: Map<number, string[]>;
}

function buildContext(data: LegacyContent): LegacyContext {
  const gradeLevelById = new Map(data.grades.map((g) => [g.id, g.level]));
  const gradeByGradeSubject = new Map(data.gradeSubjects.map((gs) => [gs.id, gs.grade_id]));
  const topicById = new Map(
    data.topics.map((t) => {
      const gradeId = gradeByGradeSubject.get(t.grade_subject_id);
      const gradeLevel = (gradeId != null ? gradeLevelById.get(gradeId) : undefined) ?? 0;
      return [t.id, { name: t.name.trim(), gradeLevel, sortOrder: t.sort_order ?? 0 }];
    })
  );
  const lessonById = new Map(data.lessons.map((l) => [l.id, l]));
  const objectiveByLesson = new Map<number, string[]>();
  for (const o of [...data.objectives].sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0))) {
    const list = objectiveByLesson.get(o.lesson_id) ?? [];
    list.push(o.description.trim());
    objectiveByLesson.set(o.lesson_id, list);
  }
  return { gradeLevelById, topicById, lessonById, objectiveByLesson };
}

function lessonObjectives(lesson: LegacyLesson, objectiveByLesson: Map<number, string[]>): string[] {
  const fromTable = objectiveByLesson.get(lesson.id) ?? [];
  if (fromTable.length) return fromTable;
  return (lesson.objectives ?? []).map((s) => s.trim()).filter(Boolean);
}

/** Trả null khi câu hỏi không có đúng một đáp án đúng (không đoán đáp án). */
export function mapLegacyQuestion(q: LegacyQuestion, ctx: LegacyContext) {
  const correct = q.options.filter((o) => o.is_correct);
  if (correct.length !== 1 || q.options.length < 2 || q.options.length > LETTERS.length) return null;
  const correctIndex = q.options.findIndex((o) => o.is_correct);

  const gradeLevel = ctx.gradeLevelById.get(q.grade_id) ?? q.grade_id;
  const topic = q.topic_id != null ? ctx.topicById.get(q.topic_id) : undefined;
  const lesson = q.lesson_id != null ? ctx.lessonById.get(q.lesson_id) : undefined;
  const topicName = topic?.name ?? `Tin học ${gradeLevel}`;
  const objectives = lesson ? lessonObjectives(lesson, ctx.objectiveByLesson) : [];
  const points = Number(q.points ?? 1);

  return {
    code: legacyQuestionCode(q.id),
    subjectCode: subjectCodeForGrade(gradeLevel),
    subjectName: LEGACY_SUBJECT_NAME,
    gradeLevel,
    topicName,
    lessonTitle: lesson?.title.trim() ?? topicName,
    learningObjective: objectives[0] ?? "",
    cognitiveLevel: mapCognitiveLevel(q.difficulty),
    sourceBook: q.textbook_reference ?? lesson?.textbook_reference ?? null,
    sourcePage: q.textbook_page ?? null,
    questionText: q.content.trim(),
    questionType: q.type === "true_false" ? "TRUE_FALSE" : "MULTIPLE_CHOICE",
    optionsJson: JSON.stringify(q.options.map((o, i) => ({ id: LETTERS[i], text: o.content.trim() }))),
    correctAnswer: LETTERS[correctIndex],
    explanation: (q.explanation ?? "").trim(),
    points: Number.isFinite(points) && points > 0 ? points : 1,
  };
}

function mapBlock(b: LegacyBlock): EducareBlock | null {
  switch (b.type) {
    case "paragraph":
      return b.text?.trim() ? { type: "paragraph", content: b.text.trim() } : null;
    case "callout":
      return b.text?.trim() ? { type: "callout", content: b.text.trim() } : null;
    case "list": {
      const items = (b.items ?? []).map((s) => s.trim()).filter(Boolean);
      return items.length ? { type: "list", items } : null;
    }
    case "image":
      return b.src ? { type: "image", src: b.src, alt: b.alt ?? "", caption: b.caption ?? null } : null;
    default:
      return null;
  }
}

export function buildLessonBlocks(
  lesson: LegacyLesson,
  sections: LegacySection[],
  objectives: LegacyContent["objectives"]
): EducareBlock[] {
  const objectiveByLesson = new Map<number, string[]>();
  for (const o of [...objectives].sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0))) {
    objectiveByLesson.set(o.lesson_id, [...(objectiveByLesson.get(o.lesson_id) ?? []), o.description.trim()]);
  }
  const blocks: EducareBlock[] = [];
  const goals = lessonObjectives(lesson, objectiveByLesson);
  if (goals.length) blocks.push({ type: "objective", content: goals.join("; ") });
  if (lesson.description?.trim()) blocks.push({ type: "paragraph", content: lesson.description.trim() });
  const concepts = (lesson.key_concepts ?? []).map((s) => s.trim()).filter(Boolean);
  if (concepts.length) blocks.push({ type: "paragraph", content: `Từ khoá chính: ${concepts.join(", ")}.` });

  const own = sections
    .filter((s) => s.lesson_id === lesson.id)
    .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));
  for (const s of own) {
    const mapped = (s.content?.blocks ?? []).map(mapBlock).filter((b): b is EducareBlock => b !== null);
    if (!mapped.length) continue;
    if (s.title?.trim()) blocks.push({ type: "heading", content: s.title.trim() });
    blocks.push(...mapped);
  }
  return blocks;
}

export function planLegacyImport(data: LegacyContent) {
  const context = buildContext(data);

  const levels = [...new Set([...context.topicById.values()].map((t) => t.gradeLevel).filter((n) => n > 0))].sort(
    (a, b) => a - b
  );
  const subjects = levels.map((gradeLevel) => ({
    code: subjectCodeForGrade(gradeLevel),
    name: LEGACY_SUBJECT_NAME,
    gradeLevel,
  }));

  // Chỉ nhập chủ đề có bài học, tránh hàng loạt chủ đề rỗng trong danh mục.
  const usedTopicIds = new Set(data.lessons.map((l) => l.topic_id));
  const topics = data.topics.filter((t) => usedTopicIds.has(t.id)).map((t) => {
    const info = context.topicById.get(t.id)!;
    return { legacyId: t.id, subjectCode: subjectCodeForGrade(info.gradeLevel), name: info.name, orderIndex: info.sortOrder };
  });

  const lessons = [...data.lessons]
    .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0))
    .map((l) => ({
      legacyId: l.id,
      legacyTopicId: l.topic_id,
      title: l.title.trim(),
      contentBlocks: buildLessonBlocks(l, data.sections, data.objectives),
    }));

  const questions: NonNullable<ReturnType<typeof mapLegacyQuestion>>[] = [];
  const skippedQuestions: number[] = [];
  for (const q of data.questions) {
    const mapped = mapLegacyQuestion(q, context);
    if (mapped) questions.push(mapped);
    else skippedQuestions.push(q.id);
  }

  return { context, subjects, topics, lessons, questions, skippedQuestions };
}
