import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getHocLieuCatalog } from "@/lib/hoc-lieu/library";
import { canModerate, parseVideoUrl } from "@/lib/video-corner";
import { auditVideo, fail, requireVideoActor } from "@/lib/video-corner-server";

export const dynamic = "force-dynamic";

/** Đưa các video YouTube trong Kho học liệu vào Góc video. Chạy lại không tạo trùng. */
export async function POST() {
  const auth = await requireVideoActor();
  if ("error" in auth) return auth.error;
  const { actor } = auth;
  if (!canModerate(actor.role)) return fail(403, "Chỉ giáo viên và quản lý được nhập video từ kho.");

  const data = getHocLieuCatalog()
    .items.filter((i) => i.kind === "video-youtube" && i.audience === "all")
    .flatMap((i) => {
      const parsed = parseVideoUrl(i.url);
      if (!parsed?.embedUrl) return [];
      const sgkSlug = i.sgkSlugs[0] ?? null;
      return [
        {
          ...parsed,
          title: i.title.slice(0, 160),
          gradeLevel: i.grade,
          sgkSlug,
          status: "APPROVED",
          isLearningResource: Boolean(sgkSlug),
          authorId: actor.userId,
          authorRole: actor.role,
        },
      ];
    });
  const { count } = await prisma.videoPost.createMany({ data, skipDuplicates: true });
  await auditVideo(actor, "VIDEO_CATALOG_IMPORTED", "hoc-lieu", { found: data.length, added: count });
  return NextResponse.json({ found: data.length, added: count });
}
