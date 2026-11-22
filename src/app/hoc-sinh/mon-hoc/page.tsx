import React, { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AppShell } from "@/components/layout/AppShell";
import { PageHeader, EmptyState } from "@/components/ui";
import { StudentLearningTabs } from "@/components/materials/StudentLearningTabs";
import { prisma } from "@/lib/prisma";
import { BookOpen, ChevronRight } from "lucide-react";

export default async function StudentSubjectsPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const sp = await searchParams;
  if (sp.tab === "thi-diem") {
    redirect("/hoc-sinh/thi-diem");
  }
  if (sp.tab === "on-tap") {
    redirect("/hoc-sinh/on-tap");
  }

  const subjects = await prisma.subject.findMany({
    include: {
      topics: {
        include: { lessons: true },
      },
    },
  });

  return (
    <AppShell>
      <div className="space-y-6">
        <PageHeader
          tone="materials"
          badge="Thư viện học liệu"
          badgeIcon={<BookOpen className="w-3.5 h-3.5" />}
          title="Môn học & Bài học của em"
          description="Chương trình THCS kết hợp bài giảng theo sách giáo khoa, lớp học thí điểm và đề cương ôn tập."
        />

        <Suspense fallback={null}>
          <StudentLearningTabs />
        </Suspense>

        {subjects.length === 0 ? (
          <EmptyState
            tone="materials"
            icon={<BookOpen className="w-6 h-6" />}
            title="Chưa có môn học nào trong danh mục"
            description="Em có thể chuyển sang tab Lớp thí điểm (Khối 6–8) hoặc Ôn tập lớp 6 (KNTT) để học bài ngay."
            action={
              <Link
                href="/hoc-sinh/thi-diem"
                className="min-h-[44px] px-5 py-2.5 rounded-button bg-ocean-600 text-white text-sm font-semibold hover:bg-ocean-deep inline-flex items-center justify-center"
              >
                Mở Lớp thí điểm (Khối 6–8)
              </Link>
            }
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {subjects.map((s) => {
              const totalLessons = s.topics.reduce((acc, t) => acc + t.lessons.length, 0);
              const firstLessonId = s.topics[0]?.lessons[0]?.id ?? "";
              return (
                <div
                  key={s.id}
                  className="p-6 rounded-panel bg-surface border border-border shadow-1 hover:shadow-3 hover:border-sky-300 transition-all duration-200 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-xs font-bold bg-sky-50 text-sky-700 border border-sky-200 px-2.5 py-0.5 rounded-full">
                        Khối {s.gradeLevel}
                      </span>
                      <span className="text-xs font-medium text-ink-muted">
                        {s.topics.length} Chủ đề
                      </span>
                    </div>

                    <h3 className="text-lg font-bold text-ink">{s.name}</h3>
                    <p className="text-sm text-ink-muted mt-1">
                      Mã môn: <span className="font-mono text-sky-700 font-semibold">{s.code}</span> •{" "}
                      {totalLessons} bài học trực tuyến
                    </p>

                    <div className="mt-4 pt-4 border-t border-border/70 space-y-2.5">
                      {s.topics.map((t) => (
                        <div key={t.id} className="text-sm">
                          <span className="font-semibold text-ink block">{t.name}</span>
                          <div className="pl-3 mt-1 space-y-1">
                            {t.lessons.map((l) => (
                              <Link
                                key={l.id}
                                href={`/hoc-sinh/mon-hoc/${l.id}`}
                                className="text-ink-muted hover:text-ocean-600 flex items-center justify-between text-sm group py-1"
                              >
                                <span className="truncate group-hover:underline">• {l.title}</span>
                                <ChevronRight className="w-4 h-4 text-ink-muted group-hover:text-ocean-600 group-hover:translate-x-0.5 transition-all shrink-0" />
                              </Link>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="mt-6 pt-4 border-t border-border/70">
                    <Link
                      href={firstLessonId ? `/hoc-sinh/mon-hoc/${firstLessonId}` : "/hoc-sinh/thi-diem"}
                      className="min-h-[44px] w-full text-center flex items-center justify-center py-2.5 rounded-button bg-ocean-600 text-white text-sm font-semibold hover:bg-ocean-deep active:scale-[0.98] transition-all shadow-1"
                    >
                      Học bài đầu tiên
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </AppShell>
  );
}
