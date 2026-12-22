import React from "react";
import { AppShell } from "@/components/layout/AppShell";
import { getAllSgkBooks } from "@/lib/sgk-tin-hoc-library";
import { VideoCornerList } from "./VideoCornerList";
import { VideoDetail } from "./VideoDetail";
import type { LessonOption } from "./shared";

/** Khung Góc video dùng chung cho 4 cổng; quyền do API kiểm tra theo tài khoản. */
export async function VideoCornerPage({
  basePath,
  searchParams,
}: {
  basePath: string;
  searchParams: Promise<{ video?: string }>;
}) {
  const { video } = await searchParams;
  const lessons: LessonOption[] = getAllSgkBooks().flatMap((b) =>
    b.topics.flatMap((t) =>
      t.lessons.map((l) => ({
        slug: l.slug,
        grade: l.grade,
        label: `Bài ${l.lessonNumber}. ${l.lessonTitle}${b.grade >= 11 ? ` (${b.trackLabel})` : ""}`,
      }))
    )
  );
  return (
    <AppShell>
      {typeof video === "string" && video ? (
        <VideoDetail key={video} videoId={video} basePath={basePath} lessons={lessons} />
      ) : (
        <VideoCornerList basePath={basePath} lessons={lessons} />
      )}
    </AppShell>
  );
}
