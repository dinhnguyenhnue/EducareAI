import { NextResponse } from "next/server";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "@/lib/auth";
import { getSgkLessonBySlug, isSgkLessonSlug } from "@/lib/sgk-tin-hoc-library";
import { HIDDEN_TEXT, canAcceptAnswer, canModerate, toVideoRole, type VideoRole } from "@/lib/video-corner";

export interface VideoActor {
  userId: string;
  email: string;
  systemRole: string;
  role: VideoRole;
}

export const fail = (status: number, error: string, extra: Record<string, unknown> = {}) =>
  NextResponse.json({ error, ...extra }, { status });

export async function requireVideoActor(): Promise<{ actor: VideoActor } | { error: NextResponse }> {
  const session = await getServerSession();
  if (!session) return { error: fail(401, "Cần đăng nhập để dùng Góc video.") };
  const role = toVideoRole(session.role);
  if (!role) return { error: fail(403, "Tài khoản này chưa được dùng Góc video.") };
  return { actor: { userId: session.user.id, email: session.user.email, systemRole: session.role, role } };
}

export async function readBody(req: Request): Promise<Record<string, unknown> | null> {
  try {
    const data = await req.json();
    return data && typeof data === "object" && !Array.isArray(data) ? data : null;
  } catch {
    return null;
  }
}

export function auditVideo(actor: VideoActor, action: string, resourceId: string, details: Record<string, unknown>) {
  return prisma.auditLog.create({
    data: {
      actorId: actor.userId,
      actorEmail: actor.email,
      actorRole: actor.systemRole,
      action,
      resource: "VIDEO_CORNER",
      resourceId,
      details: JSON.stringify(details),
    },
  });
}

/** Lấy khối từ bài SGK (nếu có) hoặc từ lựa chọn. undefined = dữ liệu sai. */
export function resolveGradeAndLesson(
  gradeInput: unknown,
  slugInput: unknown
): { gradeLevel: number | null; sgkSlug: string | null } | undefined {
  if (slugInput) {
    if (typeof slugInput !== "string" || !isSgkLessonSlug(slugInput)) return undefined;
    const lesson = getSgkLessonBySlug(slugInput);
    return lesson ? { gradeLevel: lesson.grade, sgkSlug: lesson.slug } : undefined;
  }
  if (gradeInput === null || gradeInput === undefined || gradeInput === "") return { gradeLevel: null, sgkSlug: null };
  const grade = Number(gradeInput);
  return Number.isInteger(grade) && grade >= 1 && grade <= 12 ? { gradeLevel: grade, sgkSlug: null } : undefined;
}

export const VIDEO_INCLUDE = { author: { select: { fullName: true } } } satisfies Prisma.VideoPostInclude;
type VideoRow = Prisma.VideoPostGetPayload<{ include: typeof VIDEO_INCLUDE }>;

export function serializeVideo(actor: VideoActor, v: VideoRow) {
  const lesson = v.sgkSlug ? getSgkLessonBySlug(v.sgkSlug) : null;
  return {
    id: v.id,
    title: v.title,
    description: v.description,
    provider: v.provider,
    externalId: v.externalId,
    url: v.url,
    embedUrl: v.embedUrl,
    gradeLevel: v.gradeLevel,
    sgkSlug: v.sgkSlug,
    lessonLabel: lesson ? `Tin học ${lesson.grade}, Bài ${lesson.lessonNumber}. ${lesson.lessonTitle}` : null,
    status: v.status,
    isLearningResource: v.isLearningResource,
    reviewNote: canModerate(actor.role) || v.authorId === actor.userId ? v.reviewNote : null,
    authorName: v.author.fullName,
    authorRole: v.authorRole,
    mine: v.authorId === actor.userId,
    createdAt: v.createdAt,
  };
}

export const QUESTION_INCLUDE = {
  author: { select: { fullName: true } },
  answers: { orderBy: { createdAt: "asc" }, take: 200, include: { author: { select: { fullName: true } } } },
} satisfies Prisma.VideoQuestionInclude;
type QuestionRow = Prisma.VideoQuestionGetPayload<{ include: typeof QUESTION_INCLUDE }>;

export function serializeQuestion(actor: VideoActor, q: QuestionRow) {
  const seesHidden = canModerate(actor.role);
  return {
    id: q.id,
    kind: q.kind,
    body: q.hidden && !seesHidden ? HIDDEN_TEXT : q.body,
    hidden: q.hidden,
    atSeconds: q.atSeconds,
    acceptedAnswerId: q.acceptedAnswerId,
    canAccept: canAcceptAnswer(actor.role, actor.userId, q.authorId),
    authorName: q.author.fullName,
    authorRole: q.authorRole,
    createdAt: q.createdAt,
    answers: q.answers.map((a) => ({
      id: a.id,
      body: a.hidden && !seesHidden ? HIDDEN_TEXT : a.body,
      hidden: a.hidden,
      authorName: a.author.fullName,
      authorRole: a.authorRole,
      createdAt: a.createdAt,
    })),
  };
}

/**
 * Video đã duyệt và được chọn làm học liệu. Trang bài học và Kho học liệu gọi hàm này,
 * nên khi bảng chưa được tạo (chưa chạy prisma db push) thì trả rỗng thay vì làm hỏng trang.
 */
export async function getLearningVideos(sgkSlug?: string) {
  try {
    return await prisma.videoPost.findMany({
      where: { status: "APPROVED", isLearningResource: true, sgkSlug: sgkSlug ?? { not: null }, embedUrl: { not: null } },
      orderBy: { createdAt: "asc" },
      select: { id: true, title: true, url: true, embedUrl: true, externalId: true, provider: true, sgkSlug: true, gradeLevel: true },
    });
  } catch (error) {
    console.error("[goc-video] Không đọc được video học liệu:", error);
    return [];
  }
}
