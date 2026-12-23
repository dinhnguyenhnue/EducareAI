import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { VIDEO_TEXT_MAX, canViewVideo, cleanText, parseTimestamp } from "@/lib/video-corner";
import { QUESTION_INCLUDE, fail, readBody, requireVideoActor, serializeQuestion } from "@/lib/video-corner-server";

export const dynamic = "force-dynamic";

/** Đặt câu hỏi hóc búa hoặc mở một trao đổi dưới video. */
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireVideoActor();
  if ("error" in auth) return auth.error;
  const { actor } = auth;
  const { id } = await params;
  const video = await prisma.videoPost.findUnique({ where: { id }, select: { status: true, authorId: true } });
  if (!video || !canViewVideo(actor.role, actor.userId, video)) return fail(404, "Không tìm thấy video này.");
  if (video.status !== "APPROVED") return fail(409, "Video được duyệt rồi mới đặt câu hỏi được.");

  const payload = await readBody(req);
  const body = cleanText(payload?.body, VIDEO_TEXT_MAX);
  if (!payload || !body) return fail(400, `Nội dung trống hoặc dài quá ${VIDEO_TEXT_MAX} ký tự.`);
  const atSeconds = parseTimestamp(payload.at);
  if (atSeconds === undefined) return fail(400, "Mốc thời gian viết theo dạng phút:giây, ví dụ 2:15.");

  const question = await prisma.videoQuestion.create({
    data: {
      videoId: id,
      authorId: actor.userId,
      authorRole: actor.role,
      kind: payload.kind === "CHALLENGE" ? "CHALLENGE" : "DISCUSSION",
      body,
      atSeconds,
    },
    include: QUESTION_INCLUDE,
  });
  return NextResponse.json({ question: serializeQuestion(actor, question) }, { status: 201 });
}
