import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { VIDEO_TEXT_MAX, canAcceptAnswer, canModerate, canViewVideo, cleanText } from "@/lib/video-corner";
import {
  QUESTION_INCLUDE,
  auditVideo,
  fail,
  readBody,
  requireVideoActor,
  serializeQuestion,
} from "@/lib/video-corner-server";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ questionId: string }> };

async function load(params: Ctx["params"]) {
  const auth = await requireVideoActor();
  if ("error" in auth) return auth;
  const { questionId } = await params;
  const question = await prisma.videoQuestion.findUnique({
    where: { id: questionId },
    include: { video: { select: { status: true, authorId: true } } },
  });
  if (!question || !canViewVideo(auth.actor.role, auth.actor.userId, question.video)) {
    return { error: fail(404, "Không tìm thấy câu hỏi này.") };
  }
  return { actor: auth.actor, question };
}

/** Trả lời một câu hỏi. */
export async function POST(req: Request, { params }: Ctx) {
  const ctx = await load(params);
  if ("error" in ctx) return ctx.error;
  const { actor, question } = ctx;
  if (question.video.status !== "APPROVED" || (question.hidden && !canModerate(actor.role))) {
    return fail(409, "Câu hỏi này đang tạm đóng.");
  }
  const body = cleanText((await readBody(req))?.body, VIDEO_TEXT_MAX);
  if (!body) return fail(400, `Nội dung trống hoặc dài quá ${VIDEO_TEXT_MAX} ký tự.`);
  await prisma.videoAnswer.create({
    data: { questionId: question.id, authorId: actor.userId, authorRole: actor.role, body },
  });
  return respond(ctx, 201);
}

/**
 * { acceptedAnswerId: string | null }  người hỏi, giáo viên hoặc quản lý
 * { hidden: boolean, answerId?: string }  giáo viên hoặc quản lý
 */
export async function PATCH(req: Request, { params }: Ctx) {
  const ctx = await load(params);
  if ("error" in ctx) return ctx.error;
  const { actor, question } = ctx;
  const body = await readBody(req);
  if (!body) return fail(400, "Dữ liệu gửi lên không hợp lệ.");

  if (typeof body.hidden === "boolean") {
    if (!canModerate(actor.role)) return fail(403, "Chỉ giáo viên và quản lý được ẩn nội dung.");
    const { hidden } = body;
    if (typeof body.answerId === "string") {
      const { count } = await prisma.videoAnswer.updateMany({
        where: { id: body.answerId, questionId: question.id },
        data: { hidden },
      });
      if (count === 0) return fail(404, "Không tìm thấy câu trả lời này.");
      // Lời giải bị ẩn thì không còn là lời giải được chọn.
      if (hidden && question.acceptedAnswerId === body.answerId) {
        await prisma.videoQuestion.update({ where: { id: question.id }, data: { acceptedAnswerId: null } });
      }
    } else {
      await prisma.videoQuestion.update({ where: { id: question.id }, data: { hidden } });
    }
    await auditVideo(actor, hidden ? "VIDEO_CONTENT_HIDDEN" : "VIDEO_CONTENT_UNHIDDEN", question.id, {
      answerId: typeof body.answerId === "string" ? body.answerId : null,
    });
    return respond(ctx, 200);
  }

  if (body.acceptedAnswerId === null || typeof body.acceptedAnswerId === "string") {
    if (!canAcceptAnswer(actor.role, actor.userId, question.authorId)) {
      return fail(403, "Chỉ người đặt câu hỏi hoặc thầy cô được chọn lời giải.");
    }
    if (body.acceptedAnswerId) {
      const answer = await prisma.videoAnswer.findFirst({
        where: { id: body.acceptedAnswerId, questionId: question.id, hidden: false },
        select: { id: true },
      });
      if (!answer) return fail(404, "Không tìm thấy câu trả lời này.");
    }
    await prisma.videoQuestion.update({
      where: { id: question.id },
      data: { acceptedAnswerId: body.acceptedAnswerId },
    });
    return respond(ctx, 200);
  }

  return fail(400, "Không có thay đổi nào được yêu cầu.");
}

async function respond(ctx: { actor: Parameters<typeof serializeQuestion>[0]; question: { id: string } }, status: number) {
  const question = await prisma.videoQuestion.findUniqueOrThrow({
    where: { id: ctx.question.id },
    include: QUESTION_INCLUDE,
  });
  return NextResponse.json({ question: serializeQuestion(ctx.actor, question) }, { status });
}
