import fs from "node:fs";
import path from "node:path";

export type SgkLevelGroup = "TIEU_HOC" | "THCS" | "THPT";

export type SgkBlockKind =
  | "heading"
  | "paragraph"
  | "list"
  | "activity"
  | "note"
  | "question"
  | "figure"
  | "example"
  | "caution"
  | "exercise"
  | "code";

export interface SgkContentBlock {
  kind: SgkBlockKind;
  title?: string;
  body: string;
  items?: string[];
  level?: number;
  language?: string;
}

export interface SgkCoreKnowledgeItem {
  concept: string;
  type: string;
  statement: string;
}

export interface SgkMisconceptionItem {
  misconception: string;
  remediation: string;
}

export interface SgkWorkedExample {
  title: string;
  code: string;
  explanation: string;
}

export interface SgkLessonSummary {
  slug: string;
  bookId: string;
  bookTitle: string;
  grade: number;
  levelGroup: SgkLevelGroup;
  trackLabel: string;
  topicTitle: string;
  strandTitle: string;
  lessonId: string;
  lessonNumber: number;
  lessonTitle: string;
  objectiveCount: number;
  firstObjective: string;
}

export interface SgkLessonDetail extends SgkLessonSummary {
  publisher: string;
  objectives: string[];
  leadInPrompt?: string;
  coreKnowledge: SgkCoreKnowledgeItem[];
  misconceptions: SgkMisconceptionItem[];
  workedExamples: SgkWorkedExample[];
  blocks: SgkContentBlock[];
  glossary: Array<{ term: string; definition: string }>;
  prevLesson: { slug: string; lessonTitle: string } | null;
  nextLesson: { slug: string; lessonTitle: string } | null;
  siblingLessons: Array<{ slug: string; lessonTitle: string; lessonNumber: number }>;
  ragSummary: string;
}

export interface SgkBookCatalog {
  bookId: string;
  fileName: string;
  title: string;
  grade: number;
  levelGroup: SgkLevelGroup;
  trackLabel: string;
  publisher: string;
  lessonCount: number;
  topics: Array<{
    topicTitle: string;
    lessons: SgkLessonSummary[];
  }>;
}

export interface SgkTeacherTemplateLesson {
  slug: string;
  lessonTitle: string;
  topicTitle: string;
  objectiveText: string;
  summaryParagraph: string;
}

export interface SgkTeacherTemplateBook {
  bookId: string;
  title: string;
  grade: number;
  trackLabel: string;
  lessons: SgkTeacherTemplateLesson[];
}

interface SgkLibraryCache {
  books: SgkBookCatalog[];
  lessonsBySlug: Map<string, SgkLessonDetail>;
  allLessons: SgkLessonDetail[];
}

let cachedLibrary: SgkLibraryCache | null = null;

export function isSgkLessonSlug(slug: string): boolean {
  return typeof slug === "string" && slug.startsWith("sgk--");
}

export function getLevelGroupForGrade(grade: number): SgkLevelGroup {
  if (grade <= 5) return "TIEU_HOC";
  if (grade <= 9) return "THCS";
  return "THPT";
}

export function getLevelLabel(group: SgkLevelGroup): string {
  switch (group) {
    case "TIEU_HOC":
      return "Tiểu học (Lớp 3–5)";
    case "THCS":
      return "THCS (Lớp 6–9)";
    case "THPT":
      return "THPT (Lớp 10–12)";
  }
}

function asString(value: unknown, fallback = ""): string {
  if (typeof value === "string") return value.trim();
  if (typeof value === "number" || typeof value === "boolean") {
    return String(value).trim();
  }
  return fallback;
}

function asStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((item) => {
      if (typeof item === "string") return item.trim();
      if (item && typeof item === "object") {
        const obj = item as Record<string, unknown>;
        return asString(obj.text ?? obj.statement ?? obj.title ?? obj.prompt ?? obj.question);
      }
      return "";
    })
    .filter(Boolean);
}

function stripAnyDirectiveMarkers(input: string): string {
  return input
    .split(/\r?\n/)
    .map((line) => line.replace(/^\s*:{3,}[a-zA-Z0-9_-]*\s*(\{[^}]*\})?\s*/, "").trimEnd())
    .join("\n")
    .replace(/:{3,}/g, "")
    .trim();
}

function defaultTitleForDirective(kind: SgkBlockKind): string {
  switch (kind) {
    case "activity":
      return "Hoạt động học tập";
    case "note":
      return "Ghi nhớ kiến thức";
    case "question":
      return "Câu hỏi thảo luận";
    case "figure":
      return "Hình minh họa SGK";
    case "example":
      return "Ví dụ minh họa";
    case "caution":
      return "Lưu ý quan trọng";
    case "exercise":
      return "Bài tập luyện tập & vận dụng";
    default:
      return "";
  }
}

const DIRECTIVE_KINDS = new Set<SgkBlockKind>([
  "activity",
  "note",
  "question",
  "figure",
  "example",
  "caution",
  "exercise",
]);

/**
 * Chuyển Markdown SGK (có thể chứa block `:::activity`, `:::note`, fenced code ```...)
 * thành danh sách block sạch để hiển thị trực tiếp, không để lộ ký tự `:::`.
 */
export function parseSgkMarkdownBlocks(rawMarkdown: string): SgkContentBlock[] {
  if (!rawMarkdown || typeof rawMarkdown !== "string") return [];

  // Bỏ block :::objectives vì mục tiêu đã hiển thị ở khung Mục tiêu riêng
  const cleanedRaw = rawMarkdown.replace(
    /^\s*:{3,}objectives[^\n]*\r?\n[\s\S]*?^\s*:{3,}\s*$/gim,
    ""
  );

  const lines = cleanedRaw.split(/\r?\n/);
  const blocks: SgkContentBlock[] = [];

  let activeDirective: { kind: SgkBlockKind; title?: string; lines: string[] } | null = null;
  let activeCode: { language?: string; lines: string[] } | null = null;
  let paragraphLines: string[] = [];
  let listItems: string[] = [];

  const flushParagraph = () => {
    const joined = stripAnyDirectiveMarkers(paragraphLines.join("\n"));
    paragraphLines = [];
    if (joined) {
      blocks.push({ kind: "paragraph", body: joined });
    }
  };

  const flushList = () => {
    if (listItems.length > 0) {
      blocks.push({
        kind: "list",
        body: listItems.join("\n"),
        items: listItems.map((item) => stripAnyDirectiveMarkers(item)).filter(Boolean),
      });
      listItems = [];
    }
  };

  const flushDirective = () => {
    if (!activeDirective) return;
    const body = stripAnyDirectiveMarkers(activeDirective.lines.join("\n"));
    const title = activeDirective.title?.trim() || defaultTitleForDirective(activeDirective.kind);
    if (body) {
      blocks.push({
        kind: activeDirective.kind,
        title,
        body,
      });
    }
    activeDirective = null;
  };

  for (const rawLine of lines) {
    const trimmed = rawLine.trim();

    // Fenced code block bên ngoài directive
    if (!activeDirective) {
      const codeFenceMatch = trimmed.match(/^```([a-zA-Z0-9_+-]*)\s*$/);
      if (codeFenceMatch) {
        if (activeCode) {
          const codeBody = activeCode.lines.join("\n").trimEnd();
          if (codeBody) {
            blocks.push({
              kind: "code",
              language: activeCode.language || "text",
              body: codeBody,
            });
          }
          activeCode = null;
        } else {
          flushParagraph();
          flushList();
          activeCode = { language: codeFenceMatch[1] || "text", lines: [] };
        }
        continue;
      }
      if (activeCode) {
        activeCode.lines.push(rawLine);
        continue;
      }
    }

    // Đóng directive `:::`
    if (activeDirective && /^:{3,}\s*$/.test(trimmed)) {
      flushDirective();
      continue;
    }

    // Mở directive `:::type ...`
    const openMatch = trimmed.match(/^:{3,}([a-zA-Z0-9_-]+)(?:\{[^}]*\})?(?:\s+(.*))?$/);
    if (openMatch) {
      flushParagraph();
      flushList();
      if (activeDirective) {
        flushDirective();
      }
      const rawType = openMatch[1].toLowerCase();
      if (rawType === "objectives") {
        activeDirective = { kind: "note", title: "Mục tiêu", lines: [] };
      } else {
        const mappedKind: SgkBlockKind = DIRECTIVE_KINDS.has(rawType as SgkBlockKind)
          ? (rawType as SgkBlockKind)
          : "note";
        const inlineTitle = openMatch[2]?.replace(/^["']|["']$/g, "").trim();
        activeDirective = {
          kind: mappedKind,
          title: inlineTitle || defaultTitleForDirective(mappedKind),
          lines: [],
        };
      }
      continue;
    }

    if (activeDirective) {
      activeDirective.lines.push(rawLine);
      continue;
    }

    // Markdown heading
    const headingMatch = trimmed.match(/^(#{1,4})\s+(.+)$/);
    if (headingMatch) {
      flushParagraph();
      flushList();
      const headingText = stripAnyDirectiveMarkers(headingMatch[2]);
      if (headingText) {
        blocks.push({
          kind: "heading",
          level: headingMatch[1].length,
          body: headingText,
        });
      }
      continue;
    }

    // Markdown list item
    const bulletMatch = trimmed.match(/^(?:[-*+]|(?:\d+[.)]))\s+(.+)$/);
    if (bulletMatch) {
      flushParagraph();
      listItems.push(bulletMatch[1]);
      continue;
    }

    // Blank line
    if (!trimmed) {
      flushParagraph();
      flushList();
      continue;
    }

    flushList();
    paragraphLines.push(trimmed);
  }

  flushParagraph();
  flushList();
  flushDirective();
  if (activeCode) {
    const codeBody = activeCode.lines.join("\n").trimEnd();
    if (codeBody) {
      blocks.push({
        kind: "code",
        language: activeCode.language || "text",
        body: codeBody,
      });
    }
  }

  return blocks;
}

function inferTrackLabel(bookId: string, rawTrack: string, title: string): string {
  const combined = `${bookId} ${rawTrack} ${title}`.toLowerCase();
  if (combined.includes("khoa học máy tính") || combined.includes("khoa-hoc-may-tinh")) {
    return "Định hướng Khoa học máy tính";
  }
  if (combined.includes("ứng dụng") || combined.includes("ung-dung")) {
    return "Định hướng Tin học ứng dụng";
  }
  return "Kết nối tri thức với cuộc sống";
}

function inferGrade(bookMeta: Record<string, unknown>, fileName: string): number {
  const explicit = Number(bookMeta.grade);
  if (Number.isFinite(explicit) && explicit >= 3 && explicit <= 12) {
    return explicit;
  }
  const match = fileName.match(/^(\d{1,2})-/);
  if (match) {
    const parsed = Number(match[1]);
    if (parsed >= 3 && parsed <= 12) return parsed;
  }
  return 6;
}

function buildBlocksFromGrade11KhmtSections(rawLesson: Record<string, unknown>): SgkContentBlock[] {
  const blocks: SgkContentBlock[] = [];
  const sections = Array.isArray(rawLesson.sections) ? rawLesson.sections : [];

  for (const sec of sections) {
    if (!sec || typeof sec !== "object") continue;
    const section = sec as Record<string, unknown>;
    const num = asString(section.section_number);
    const title = asString(section.section_title);
    const heading = [num, title].filter(Boolean).join(". ");
    if (heading) {
      blocks.push({ kind: "heading", level: 2, body: heading });
    }

    const activities = Array.isArray(section.activities) ? section.activities : [];
    for (const act of activities) {
      if (typeof act === "string" && act.trim()) {
        blocks.push({
          kind: "activity",
          title: "Hoạt động học tập",
          body: stripAnyDirectiveMarkers(act),
        });
      } else if (act && typeof act === "object") {
        const a = act as Record<string, unknown>;
        const actTitle = asString(a.title ?? a.label, "Hoạt động học tập");
        const actBody = asString(a.prompt ?? a.description ?? a.content ?? a.body);
        const prompts = asStringArray(a.prompts ?? a.questions);
        const combined = [actBody, ...prompts.map((p) => `- ${p}`)].filter(Boolean).join("\n");
        if (combined) {
          blocks.push({ kind: "activity", title: actTitle, body: stripAnyDirectiveMarkers(combined) });
        }
      }
    }

    for (const para of asStringArray(section.body_paragraphs)) {
      blocks.push({ kind: "paragraph", body: stripAnyDirectiveMarkers(para) });
    }

    const subsections = Array.isArray(section.subsections) ? section.subsections : [];
    for (const sub of subsections) {
      if (!sub || typeof sub !== "object") continue;
      const subObj = sub as Record<string, unknown>;
      const subHeading = asString(subObj.title ?? subObj.heading);
      if (subHeading) {
        blocks.push({ kind: "heading", level: 3, body: subHeading });
      }
      for (const sp of asStringArray(subObj.body_paragraphs ?? subObj.paragraphs ?? subObj.items)) {
        blocks.push({ kind: "paragraph", body: stripAnyDirectiveMarkers(sp) });
      }
    }

    const takeaways = asStringArray(section.key_takeaways);
    if (takeaways.length > 0) {
      blocks.push({
        kind: "note",
        title: "Ghi nhớ trọng tâm",
        body: takeaways.map((t) => `• ${stripAnyDirectiveMarkers(t)}`).join("\n"),
      });
    }

    const questions = asStringArray(section.quick_questions);
    if (questions.length > 0) {
      blocks.push({
        kind: "question",
        title: "Câu hỏi tự kiểm tra",
        body: questions.map((q) => `- ${stripAnyDirectiveMarkers(q)}`).join("\n"),
      });
    }
  }

  // Xử lý code_blocks (Grade 11 KHMT)
  const codeBlocks = Array.isArray(rawLesson.code_blocks) ? rawLesson.code_blocks : [];
  for (const cb of codeBlocks) {
    if (typeof cb === "string" && cb.trim()) {
      blocks.push({ kind: "code", language: "python", body: cb.trim() });
    } else if (cb && typeof cb === "object") {
      const c = cb as Record<string, unknown>;
      const codeStr = asString(c.code ?? c.content ?? c.body);
      if (codeStr) {
        blocks.push({
          kind: "code",
          title: asString(c.title ?? c.caption),
          language: asString(c.language, "python"),
          body: codeStr,
        });
      }
    }
  }

  // Xử lý exercises: có thể là object { practice: [...], application: [...] }
  const exercises = rawLesson.exercises;
  if (exercises && typeof exercises === "object" && !Array.isArray(exercises)) {
    const exObj = exercises as Record<string, unknown>;
    const practice = asStringArray(exObj.practice);
    const application = asStringArray(exObj.application);
    if (practice.length > 0) {
      blocks.push({
        kind: "exercise",
        title: "Luyện tập",
        body: practice.map((item, i) => `${i + 1}. ${stripAnyDirectiveMarkers(item)}`).join("\n"),
      });
    }
    if (application.length > 0) {
      blocks.push({
        kind: "exercise",
        title: "Vận dụng",
        body: application.map((item, i) => `${i + 1}. ${stripAnyDirectiveMarkers(item)}`).join("\n"),
      });
    }
  } else if (Array.isArray(exercises)) {
    const exList = asStringArray(exercises);
    if (exList.length > 0) {
      blocks.push({
        kind: "exercise",
        title: "Bài tập luyện tập & vận dụng",
        body: exList.map((item, i) => `${i + 1}. ${stripAnyDirectiveMarkers(item)}`).join("\n"),
      });
    }
  }

  return blocks;
}

function buildRagSummary(params: {
  bookTitle: string;
  grade: number;
  trackLabel: string;
  topicTitle: string;
  lessonTitle: string;
  objectives: string[];
  coreKnowledge: SgkCoreKnowledgeItem[];
  misconceptions: SgkMisconceptionItem[];
  blocks: SgkContentBlock[];
}): string {
  const parts: string[] = [
    `SGK: ${params.bookTitle} (Lớp ${params.grade} — ${params.trackLabel})`,
    `Chủ đề: ${params.topicTitle}`,
    `Bài học: ${params.lessonTitle}`,
  ];

  if (params.objectives.length > 0) {
    parts.push("Mục tiêu chuẩn: " + params.objectives.slice(0, 4).join("; "));
  }
  if (params.coreKnowledge.length > 0) {
    parts.push(
      "Kiến thức trọng tâm:\n" +
        params.coreKnowledge
          .slice(0, 5)
          .map((item) => `- ${item.concept}: ${item.statement}`)
          .join("\n")
    );
  }
  if (params.misconceptions.length > 0) {
    parts.push(
      "Hiểu nhầm thường gặp cần uốn nắn:\n" +
        params.misconceptions
          .slice(0, 3)
          .map((item) => `- Nhầm lẫn: ${item.misconception} -> Gợi mở đúng: ${item.remediation}`)
          .join("\n")
    );
  }
  if (params.coreKnowledge.length === 0) {
    const snippet = params.blocks
      .filter((b) => b.kind === "paragraph" || b.kind === "note" || b.kind === "heading")
      .slice(0, 6)
      .map((b) => b.body)
      .join("\n")
      .slice(0, 900);
    if (snippet) {
      parts.push("Nội dung bài học:\n" + snippet);
    }
  }

  return parts.join("\n\n").slice(0, 2400);
}

function loadSgkLibrary(): SgkLibraryCache {
  if (cachedLibrary) return cachedLibrary;

  const dir = path.join(process.cwd(), "SGK", "Tin_hoc_KNTT");
  if (!fs.existsSync(dir)) {
    cachedLibrary = { books: [], lessonsBySlug: new Map(), allLessons: [] };
    return cachedLibrary;
  }

  const files = fs
    .readdirSync(dir)
    .filter((f) => f.toLowerCase().endsWith(".json"))
    .sort((a, b) => a.localeCompare(b, "en"));

  const books: SgkBookCatalog[] = [];
  const lessonsBySlug = new Map<string, SgkLessonDetail>();
  const allLessons: SgkLessonDetail[] = [];

  for (const fileName of files) {
    const filePath = path.join(dir, fileName);
    let parsed: Record<string, unknown>;
    try {
      parsed = JSON.parse(fs.readFileSync(filePath, "utf8")) as Record<string, unknown>;
    } catch (err) {
      console.error(`[SGK] Không đọc được ${fileName}:`, err);
      continue;
    }

    const bookMeta = (parsed.book && typeof parsed.book === "object"
      ? parsed.book
      : {}) as Record<string, unknown>;

    const bookId = asString(bookMeta.book_id, fileName.replace(/_full\.json$/i, ""));
    const grade = inferGrade(bookMeta, fileName);
    const levelGroup = getLevelGroupForGrade(grade);
    const title = asString(
      bookMeta.title ?? parsed.title,
      `Tin học ${grade} (Kết nối tri thức)`
    );
    const trackLabel = inferTrackLabel(bookId, asString(bookMeta.track), title);
    const publisher = asString(bookMeta.publisher, "Nhà xuất bản Giáo dục Việt Nam");

    const rawLessons = Array.isArray(parsed.lessons) ? parsed.lessons : [];
    const bookLessons: SgkLessonDetail[] = [];

    rawLessons.forEach((rawItem, idx) => {
      if (!rawItem || typeof rawItem !== "object") return;
      const raw = rawItem as Record<string, unknown>;
      const meta = (raw.metadata && typeof raw.metadata === "object"
        ? raw.metadata
        : {}) as Record<string, unknown>;

      const lessonId = asString(
        meta.lesson_id,
        `G${grade}_BAI_${String(idx + 1).padStart(2, "0")}`
      );
      const slug = `sgk--${bookId}--${lessonId}`;
      const lessonNumber = Number(meta.lesson_number) || idx + 1;
      const lessonTitle = asString(
        meta.lesson_title ?? meta.lesson_name,
        `Bài ${lessonNumber}`
      );
      const topicTitle = asString(
        meta.topic ?? meta.unit_title ?? meta.unit,
        "Chủ đề tổng hợp"
      );
      const strandTitle = asString(meta.strand ?? meta.unit, trackLabel);

      const objectives = asStringArray(raw.learning_objectives);
      const leadInPrompt = asString(raw.lead_in_prompt) || undefined;

      const coreKnowledge: SgkCoreKnowledgeItem[] = Array.isArray(raw.core_knowledge)
        ? raw.core_knowledge
            .filter((k): k is Record<string, unknown> => Boolean(k && typeof k === "object"))
            .map((k) => ({
              concept: asString(k.concept, "Khái niệm trọng tâm"),
              type: asString(k.type, "knowledge"),
              statement: stripAnyDirectiveMarkers(asString(k.statement)),
            }))
            .filter((k) => k.statement)
        : [];

      const misconceptions: SgkMisconceptionItem[] = Array.isArray(raw.common_misconceptions)
        ? raw.common_misconceptions
            .filter((m): m is Record<string, unknown> => Boolean(m && typeof m === "object"))
            .map((m) => ({
              misconception: stripAnyDirectiveMarkers(asString(m.misconception)),
              remediation: stripAnyDirectiveMarkers(asString(m.remediation)),
            }))
            .filter((m) => m.misconception && m.remediation)
        : [];

      const workedExamples: SgkWorkedExample[] = Array.isArray(raw.worked_examples)
        ? raw.worked_examples
            .filter((w): w is Record<string, unknown> => Boolean(w && typeof w === "object"))
            .map((w) => ({
              title: asString(w.title, "Ví dụ thực hành"),
              code: asString(w.code),
              explanation: stripAnyDirectiveMarkers(asString(w.explanation)),
            }))
            .filter((w) => w.code || w.explanation)
        : [];

      const transcript = asString(raw.full_transcript ?? raw.full_transcript_md);
      let blocks = transcript ? parseSgkMarkdownBlocks(transcript) : [];
      if (blocks.length === 0 && Array.isArray(raw.sections)) {
        blocks = buildBlocksFromGrade11KhmtSections(raw);
      }

      const glossary: Array<{ term: string; definition: string }> = Array.isArray(raw.glossary)
        ? raw.glossary
            .filter((g): g is Record<string, unknown> => Boolean(g && typeof g === "object"))
            .map((g) => ({
              term: asString(g.term ?? g.concept),
              definition: stripAnyDirectiveMarkers(asString(g.definition ?? g.meaning)),
            }))
            .filter((g) => g.term && g.definition)
        : [];

      const detail: SgkLessonDetail = {
        slug,
        bookId,
        bookTitle: title,
        grade,
        levelGroup,
        trackLabel,
        topicTitle,
        strandTitle,
        lessonId,
        lessonNumber,
        lessonTitle,
        objectiveCount: objectives.length,
        firstObjective: objectives[0] || `Nắm vững nội dung ${lessonTitle}`,
        publisher,
        objectives,
        leadInPrompt,
        coreKnowledge,
        misconceptions,
        workedExamples,
        blocks,
        glossary,
        prevLesson: null,
        nextLesson: null,
        siblingLessons: [],
        ragSummary: buildRagSummary({
          bookTitle: title,
          grade,
          trackLabel,
          topicTitle,
          lessonTitle,
          objectives,
          coreKnowledge,
          misconceptions,
          blocks,
        }),
      };

      bookLessons.push(detail);
    });

    // Link prev / next / siblings within the same book
    const topicGroups = new Map<string, SgkLessonDetail[]>();
    bookLessons.forEach((lesson, i) => {
      lesson.prevLesson =
        i > 0
          ? { slug: bookLessons[i - 1].slug, lessonTitle: bookLessons[i - 1].lessonTitle }
          : null;
      lesson.nextLesson =
        i < bookLessons.length - 1
          ? { slug: bookLessons[i + 1].slug, lessonTitle: bookLessons[i + 1].lessonTitle }
          : null;

      const list = topicGroups.get(lesson.topicTitle) || [];
      list.push(lesson);
      topicGroups.set(lesson.topicTitle, list);
    });

    bookLessons.forEach((lesson) => {
      const sameTopic = topicGroups.get(lesson.topicTitle) || [];
      lesson.siblingLessons = sameTopic.map((item) => ({
        slug: item.slug,
        lessonTitle: item.lessonTitle,
        lessonNumber: item.lessonNumber,
      }));
      lessonsBySlug.set(lesson.slug, lesson);
      allLessons.push(lesson);
    });

    const topics = Array.from(topicGroups.entries()).map(([topicTitle, items]) => ({
      topicTitle,
      lessons: items.map(toSummary),
    }));

    books.push({
      bookId,
      fileName,
      title,
      grade,
      levelGroup,
      trackLabel,
      publisher,
      lessonCount: bookLessons.length,
      topics,
    });
  }

  books.sort((a, b) => a.grade - b.grade || a.title.localeCompare(b.title, "vi"));
  cachedLibrary = { books, lessonsBySlug, allLessons };
  return cachedLibrary;
}

function toSummary(lesson: SgkLessonDetail): SgkLessonSummary {
  return {
    slug: lesson.slug,
    bookId: lesson.bookId,
    bookTitle: lesson.bookTitle,
    grade: lesson.grade,
    levelGroup: lesson.levelGroup,
    trackLabel: lesson.trackLabel,
    topicTitle: lesson.topicTitle,
    strandTitle: lesson.strandTitle,
    lessonId: lesson.lessonId,
    lessonNumber: lesson.lessonNumber,
    lessonTitle: lesson.lessonTitle,
    objectiveCount: lesson.objectiveCount,
    firstObjective: lesson.firstObjective,
  };
}

export function getAllSgkBooks(): SgkBookCatalog[] {
  return loadSgkLibrary().books;
}

export function getSgkBooksByGrade(gradeLevel: number): SgkBookCatalog[] {
  return loadSgkLibrary().books.filter((b) => b.grade === gradeLevel);
}

export function getSgkLessonBySlug(slug: string): SgkLessonDetail | null {
  return loadSgkLibrary().lessonsBySlug.get(slug) || null;
}

export function getSgkLessonsForGrade(gradeLevel: number): SgkLessonSummary[] {
  return loadSgkLibrary()
    .allLessons.filter((l) => l.grade === gradeLevel)
    .map(toSummary);
}

export function getSgkTeacherTemplates(): SgkTeacherTemplateBook[] {
  return loadSgkLibrary().books.map((book) => ({
    bookId: book.bookId,
    title: book.title,
    grade: book.grade,
    trackLabel: book.trackLabel,
    lessons: book.topics.flatMap((topic) =>
      topic.lessons.map((summary) => {
        const detail = getSgkLessonBySlug(summary.slug);
        const objectiveText =
          detail && detail.objectives.length > 0
            ? detail.objectives.map((o) => `• ${o}`).join("\n")
            : summary.firstObjective;
        const coreLines =
          detail && detail.coreKnowledge.length > 0
            ? detail.coreKnowledge.map((k) => `${k.concept}: ${k.statement}`).join(" ")
            : "";
        const fallbackPara = detail
          ? detail.blocks
              .filter((b) => b.kind === "paragraph" || b.kind === "note")
              .slice(0, 2)
              .map((b) => b.body)
              .join("\n\n")
          : "";
        const summaryParagraph = (coreLines || fallbackPara || summary.firstObjective).slice(0, 1200);
        return {
          slug: summary.slug,
          lessonTitle: summary.lessonTitle,
          topicTitle: summary.topicTitle,
          objectiveText,
          summaryParagraph,
        };
      })
    ),
  }));
}

function normalizeVietnameseSearch(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .trim();
}

export function resolveSgkRagContext(options: {
  sgkSlug?: string;
  gradeLevel: number;
  subjectCode?: string;
  lessonTitle?: string;
  queryText?: string;
  strictGrade?: boolean;
}): {
  matchedLesson: SgkLessonSummary;
  ragContextText: string;
} | null {
  const { sgkSlug, gradeLevel, subjectCode, lessonTitle, queryText, strictGrade } = options;

  if (sgkSlug && isSgkLessonSlug(sgkSlug)) {
    const explicit = getSgkLessonBySlug(sgkSlug);
    if (explicit) {
      if (strictGrade && explicit.grade !== gradeLevel) {
        return null;
      }
      return {
        matchedLesson: toSummary(explicit),
        ragContextText: explicit.ragSummary,
      };
    }
  }

  // Chỉ tự động đối chiếu SGK Tin học khi môn là Tin học (TIN*) hoặc có từ khóa Tin học rõ ràng
  if (subjectCode && !subjectCode.toUpperCase().startsWith("TIN")) {
    return null;
  }

  const gradeLessons = loadSgkLibrary().allLessons.filter((l) => l.grade === gradeLevel);
  if (gradeLessons.length === 0) return null;

  const searchTerms = normalizeVietnameseSearch(`${lessonTitle || ""} ${queryText || ""}`);
  if (!searchTerms) {
    const fallback = gradeLessons[0];
    return {
      matchedLesson: toSummary(fallback),
      ragContextText: fallback.ragSummary,
    };
  }

  const tokens = searchTerms.split(/[^a-z0-9]+/).filter((t) => t.length >= 2);
  let bestLesson = gradeLessons[0];
  let bestScore = -1;

  for (const candidate of gradeLessons) {
    const haystackTitle = normalizeVietnameseSearch(
      `${candidate.lessonTitle} ${candidate.topicTitle}`
    );
    const haystackFull = normalizeVietnameseSearch(
      `${haystackTitle} ${candidate.coreKnowledge.map((k) => `${k.concept} ${k.statement}`).join(" ")}`
    );

    let score = 0;
    if (lessonTitle && haystackTitle.includes(normalizeVietnameseSearch(lessonTitle))) {
      score += 12;
    }
    for (const token of tokens) {
      if (haystackTitle.includes(token)) score += 4;
      else if (haystackFull.includes(token)) score += 1;
    }

    if (score > bestScore) {
      bestScore = score;
      bestLesson = candidate;
    }
  }

  return {
    matchedLesson: toSummary(bestLesson),
    ragContextText: bestLesson.ragSummary,
  };
}
