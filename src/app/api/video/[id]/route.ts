import { NextResponse } from "next/server";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { VIDEO_STATUSES, canModerate, canViewVideo, cleanText, type VideoStatus } from "@/lib/video-corner";
import {
  QUESTION_INCLUDE,
  VIDEO_INCLUDE,
  auditVideo,
  fail,
  readBody,
  requireVideoActor,
  resolveGradeAndLesson,
  serializeQuestion,
  serializeVideo,
} from "@/lib/video-corner-server";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_req: Request, { params }: Ctx) {
  const auth = await requireVideoActor();
  if ("error" in auth) return auth.error;
  const { actor } = auth;
  const { id } = await params;
  const video = await prisma.videoPost.findUnique({
    where: { id },
    include: {
      ...VIDEO_INCLUDE,
      questions: { orderBy: { createdAt: "desc" }, take: 200, include: QUESTION_INCLUDE },
    },
  });
  if (!video || !canViewVideo(actor.role, actor.userId, video)) return fail(404, "Không tìm thấy video này.");
  return NextResponse.json({
    canModerate: canModerate(actor.role),
    canDiscuss: video.status === "APPROVED",
    video: serializeVideo(actor, video),
    questions: video.questions.map((q) => serializeQuestion(actor, q)),
  });
}

/** Giáo viên/quản lý: { status, reviewNote? } hoặc { sgkSlug, gradeLevel, isLearningResource }. */
export async function PATCH(req: Request, { params }: Ctx) {
  const auth = await requireVideoActor();
  if ("error" in auth) return auth.error;
  const { actor } = auth;
  if (!canModerate(actor.role)) return fail(403, "Chỉ giáo viên và quản lý được duyệt video.");
  const { id } = await params;
  const body = await readBody(req);
  if (!body) return fail(400, "Dữ liệu gửi lên không hợp lệ.");
  const video = await prisma.videoPost.findUnique({ where: { id } });
  if (!video) return fail(404, "Không tìm thấy video này.");

  const data: Prisma.VideoPostUpdateInput = {};
  if (body.status !== undefined) {
    if (!VIDEO_STATUSES.includes(body.status as VideoStatus)) return fail(400, "Trạng thái không hợp lệ.");
    data.status = body.status as VideoStatus;
    data.reviewNote = cleanText(body.reviewNote, 300);
    data.reviewedById = actor.userId;
  }
  if (body.sgkSlug !== undefined || body.gradeLevel !== undefined) {
    const place = resolveGradeAndLesson(body.gradeLevel, body.sgkSlug);
    if (!place) return fail(400, "Lớp hoặc bài học không hợp lệ.");
    Object.assign(data, place);
    if (!place.sgkSlug) data.isLearningResource = false;
  }
  if (typeof body.isLearningResource === "boolean") {
    const slug = data.sgkSlug === undefined ? video.sgkSlug : data.sgkSlug;
    if (body.isLearningResource && (!slug || !video.embedUrl)) {
      return fail(400, "Muốn dùng làm học liệu thì chọn bài SGK, và link phải là YouTube, Google Drive hoặc Vimeo.");
    }
    data.isLearningResource = body.isLearningResource;
  }
  if (Object.keys(data).length === 0) return fail(400, "Không có thay đổi nào được yêu cầu.");

  const updated = await prisma.videoPost.update({ where: { id }, data, include: VIDEO_INCLUDE });
  await auditVideo(actor, "VIDEO_UPDATED", id, {
    from: { status: video.status, sgkSlug: video.sgkSlug, isLearningResource: video.isLearningResource },
    to: { status: updated.status, sgkSlug: updated.sgkSlug, isLearningResource: updated.isLearningResource },
  });
  return NextResponse.json({ video: serializeVideo(actor, updated) });
}
