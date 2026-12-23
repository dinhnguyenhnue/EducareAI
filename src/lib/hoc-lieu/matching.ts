/**
 * Ghép một học liệu (slide Canva, video, KHBD...) vào đúng bài SGK Tin học.
 * Thuần hàm, không đọc file — dùng chung cho script quét và cho test.
 */

export interface MatchableLesson {
  slug: string;
  grade: number;
  lessonNumber: number;
  lessonTitle: string;
}

export interface LessonRef {
  grade: number | null;
  lessonNumber: number | null;
  /** Nhãn bài như trên SGK in, giữ hậu tố a/b: "10a", "9B" → "9b". */
  lessonLabel: string | null;
  /** Phần tiêu đề còn lại, đã chuẩn hóa (không dấu, chữ thường). */
  topic: string;
}

export type MatchBy = "tieu-de" | "so-bai";

export interface LessonMatch {
  /** Thường 1 bài; lớp 11–12 có thể là 2 bài cùng tên ở hai sách định hướng. */
  slugs: string[];
  by: MatchBy;
  score: number;
}

export function normalizeVi(input: string): string {
  return input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[đĐ]/g, "d")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .replace(/\s+/g, " ");
}

export function parseLessonRef(rawTitle: string): LessonRef {
  // "| Mẫu Bài 9" là tên mẫu thiết kế, không phải số bài.
  let text = normalizeVi(rawTitle.replace(/\|\s*Mẫu.*$/i, ""));

  let grade: number | null = null;
  const gradeMatch = text.match(/\b(?:tin hoc|lop)\s+(\d{1,2})\b/);
  if (gradeMatch) {
    const g = Number(gradeMatch[1]);
    if (g >= 1 && g <= 12) grade = g;
    text = text.replace(gradeMatch[0], " ");
  }

  let lessonNumber: number | null = null;
  let lessonLabel: string | null = null;
  const lessonMatch = text.match(/\bbai\s+(\d{1,2})\s?([ab])?\b/);
  if (lessonMatch) {
    lessonNumber = Number(lessonMatch[1]);
    lessonLabel = `${lessonMatch[1]}${lessonMatch[2] ?? ""}`;
    text = text.replace(lessonMatch[0], " ");
  }

  return {
    grade,
    lessonNumber,
    lessonLabel,
    topic: text.replace(/\s+/g, " ").trim(),
  };
}

function tokens(s: string): string[] {
  return s.split(" ").filter(Boolean);
}

/** Độ giống tiêu đề: lấy max(Dice, độ bao phủ) — bao phủ chỉ tính khi tiêu đề có ≥ 2 từ. */
export function titleSimilarity(topic: string, lessonTitle: string): number {
  const a = tokens(topic);
  const b = tokens(normalizeVi(lessonTitle));
  if (a.length === 0 || b.length === 0) return 0;
  const bSet = new Set(b);
  const common = a.filter((t) => bSet.has(t)).length;
  const dice = (2 * common) / (a.length + b.length);
  const coverage = a.length >= 2 ? common / a.length : 0;
  return Math.max(dice, coverage);
}

const TITLE_THRESHOLD = 0.6;

export function matchLesson(ref: LessonRef, lessons: MatchableLesson[]): LessonMatch | null {
  const pool = ref.grade ? lessons.filter((l) => l.grade === ref.grade) : lessons;

  if (ref.topic) {
    let best: MatchableLesson[] = [];
    let bestScore = 0;
    for (const lesson of pool) {
      const score = titleSimilarity(ref.topic, lesson.lessonTitle);
      if (score > bestScore + 1e-9) {
        best = [lesson];
        bestScore = score;
      } else if (Math.abs(score - bestScore) <= 1e-9 && score > 0) {
        best.push(lesson);
      }
    }
    if (bestScore >= TITLE_THRESHOLD && best.length > 0) {
      // Cùng điểm: chỉ chấp nhận khi số bài giúp phân định, hoặc chỉ có một ứng viên.
      const byNumber =
        ref.lessonNumber !== null ? best.filter((l) => l.lessonNumber === ref.lessonNumber) : [];
      const pick = best.length === 1 ? best[0] : byNumber.length === 1 ? byNumber[0] : null;
      if (pick) return { slugs: [pick.slug], by: "tieu-de", score: bestScore };
      // Cùng một bài in ở hai sách (lớp 11–12): cùng khối, cùng tên → gắn cả hai.
      const sameTitle = new Set(best.map((l) => normalizeVi(l.lessonTitle))).size === 1;
      const sameGrade = new Set(best.map((l) => l.grade)).size === 1;
      if (sameTitle && sameGrade) return { slugs: best.map((l) => l.slug), by: "tieu-de", score: bestScore };
    }
  }

  if (ref.grade && ref.lessonNumber !== null) {
    const sameNumber = pool.filter((l) => l.lessonNumber === ref.lessonNumber);
    // Lớp 11, 12 có hai sách cùng số bài: chỉ ghép khi không mơ hồ.
    if (sameNumber.length === 1) return { slugs: [sameNumber[0].slug], by: "so-bai", score: 0 };
  }

  return null;
}

export function canvaEmbedUrl(designId: string): string {
  return `https://www.canva.com/design/${designId}/view?embed`;
}

export function canvaViewUrl(designId: string): string {
  return `https://www.canva.com/design/${designId}/view`;
}

export function canvaEditUrl(designId: string): string {
  return `https://www.canva.com/design/${designId}/edit`;
}

export function youtubeIdFromUrl(url: string): string | null {
  const m = url.match(/(?:youtu\.be\/|\/shorts\/|[?&]v=|\/embed\/)([A-Za-z0-9_-]{11})/);
  return m ? m[1] : null;
}

export function youtubeEmbedUrl(videoId: string): string {
  return `https://www.youtube-nocookie.com/embed/${videoId}`;
}
