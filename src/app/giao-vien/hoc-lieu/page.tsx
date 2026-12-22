import React from "react";
import { AppShell } from "@/components/layout/AppShell";
import { getAllSgkBooks } from "@/lib/sgk-tin-hoc-library";
import { getHocLieuCatalog, isLocalFileServingEnabled } from "@/lib/hoc-lieu/library";
import { getLearningVideos } from "@/lib/video-corner-server";
import { HocLieuLibraryClient, type LibraryLesson, type LibraryItem } from "./HocLieuLibraryClient";

export const dynamic = "force-dynamic";

export const metadata = { title: "Kho học liệu Tin học" };

export default async function TeacherHocLieuPage() {
  const catalog = getHocLieuCatalog();
  const localOk = isLocalFileServingEnabled();

  const lessons: LibraryLesson[] = getAllSgkBooks().flatMap((b) =>
    b.topics.flatMap((t) =>
      t.lessons.map((l) => ({
        slug: l.slug,
        grade: l.grade,
        lessonNumber: l.lessonNumber,
        lessonTitle: l.lessonTitle,
        track: b.grade >= 11 ? (b.bookId.includes("khoa-hoc-may-tinh") ? "KHMT" : "THUD") : null,
      }))
    )
  );

  const items: LibraryItem[] = catalog.items.map((i) => ({
    id: i.id,
    kind: i.kind,
    source: i.source,
    title: i.title,
    grade: i.grade,
    sgkSlugs: i.sgkSlugs,
    approximate: i.matchBy === "so-bai",
    url: i.url ?? null,
    embedUrl: i.embedUrl ?? null,
    editUrl: i.kind === "slide-canva" && i.externalId ? `https://www.canva.com/design/${i.externalId}/edit` : null,
    fileHref: localOk && i.file ? `/api/hoc-lieu/tep/${i.id}` : null,
    sizeMb: i.file?.sizeMb ?? null,
    onDisk: Boolean(i.file),
  }));

  // Video thầy cô đã chọn làm học liệu ở Góc video, bỏ những video kho đã có.
  const known = new Set(items.map((i) => i.embedUrl).filter(Boolean));
  for (const v of await getLearningVideos()) {
    if (known.has(v.embedUrl)) continue;
    items.push({
      id: `goc-video-${v.id}`,
      kind: "video-youtube",
      source: "goc-video",
      title: v.title,
      grade: v.gradeLevel,
      sgkSlugs: v.sgkSlug ? [v.sgkSlug] : [],
      approximate: false,
      url: v.url,
      embedUrl: v.embedUrl,
      editUrl: null,
      fileHref: null,
      sizeMb: null,
      onDisk: false,
    });
  }

  return (
    <AppShell>
      <HocLieuLibraryClient
        items={items}
        lessons={lessons}
        sources={catalog.sources}
        generatedAt={catalog.generatedAt}
        localFilesEnabled={localOk}
      />
    </AppShell>
  );
}
