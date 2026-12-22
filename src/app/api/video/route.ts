import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import {
  VIDEO_DESCRIPTION_MAX,
  VIDEO_TITLE_MAX,
  canModerate,
  canPostVideo,
  canViewVideo,
  cleanText,
  initialStatus,
  parseVideoUrl,
} from "@/lib/video-corner";
import {
  VIDEO_INCLUDE,
  fail,
  readBody,
  requireVideoActor,
  resolveGradeAndLesson,
  serializeVideo,
} from "@/lib/video-corner-server";

export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await requireVideoActor();
  if ("error" in auth) return auth.error;
  const { actor } = auth;

  const videos = await prisma.videoPost.findMany({
    where: canModerate(actor.role) ? {} : { OR: [{ status: "APPROVED" }, { authorId: actor.userId }] },
    orderBy: { createdAt: "desc" },
    take: 300,
    include: {
      ...VIDEO_INCLUDE,
      questions: { where: { hidden: false }, select: { kind: true, acceptedAnswerId: true } },
    },
  });

  return NextResponse.json({
    canPost: canPostVideo(actor.role),
    canModerate: canModerate(actor.role),
    videos: videos.map((v) => ({
      ...serializeVideo(actor, v),
      questionCount: v.questions.length,
      openChallenges: v.questions.filter((q) => q.kind === "CHALLENGE" && !q.acceptedAnswerId).length,
    })),
  });
}

export async function POST(req: Request) {
  const auth = await requireVideoActor();
  if ("error" in auth) return auth.error;
  const { actor } = auth;
  if (!canPostVideo(actor.role)) return fail(403, "Phụ huynh xem và trao đổi được, nhưng không đăng video.");

  const body = await readBody(req);
  if (!body) return fail(400, "Dữ liệu gửi lên không hợp lệ.");
  const parsed = parseVideoUrl(body.url);
  if (!parsed) {
    return fail(400, "Link chưa đúng. Hãy dán link của một video (YouTube, Google Drive, Vimeo hoặc trang https khác), không phải link kênh hay thư mục.");
  }
  const title = cleanText(body.title, VIDEO_TITLE_MAX);
  if (!title) return fail(400, `Cần nhập tên video, tối đa ${VIDEO_TITLE_MAX} ký tự.`);
  const description = body.description ? cleanText(body.description, VIDEO_DESCRIPTION_MAX) : null;
  if (typeof body.description === "string" && body.description.trim() && !description) {
    return fail(400, `Mô tả dài quá ${VIDEO_DESCRIPTION_MAX} ký tự.`);
  }
  const place = resolveGradeAndLesson(body.gradeLevel, body.sgkSlug);
  if (!place) return fail(400, "Lớp hoặc bài học không hợp lệ.");

  const wantsResource = body.isLearningResource === true && canModerate(actor.role);
  if (wantsResource && (!place.sgkSlug || !parsed.embedUrl)) {
    return fail(400, "Muốn dùng làm học liệu thì chọn bài SGK, và link phải là YouTube, Google Drive hoặc Vimeo.");
  }

  try {
    const video = await prisma.videoPost.create({
      data: {
        title,
        description,
        ...parsed,
        ...place,
        status: initialStatus(actor.role),
        isLearningResource: wantsResource,
        authorId: actor.userId,
        authorRole: actor.role,
      },
      include: VIDEO_INCLUDE,
    });
    return NextResponse.json({ video: serializeVideo(actor, video) }, { status: 201 });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      const existing = await prisma.videoPost.findUnique({ where: { url: parsed.url } });
      const visible = existing && canViewVideo(actor.role, actor.userId, existing);
      return fail(
        409,
        visible ? "Video này đã có trong Góc video." : "Video này đã có người gửi và đang chờ thầy cô xem.",
        visible ? { existingId: existing.id } : {}
      );
    }
    throw error;
  }
}
