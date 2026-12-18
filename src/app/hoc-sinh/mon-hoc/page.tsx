import React, { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AppShell } from "@/components/layout/AppShell";
import { PageHeader, EmptyState } from "@/components/ui";
import { StudentLearningTabs } from "@/components/materials/StudentLearningTabs";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "@/lib/auth";
import {
  getAllSgkBooks,
  getLevelGroupForGrade,
  type SgkLevelGroup,
} from "@/lib/sgk-tin-hoc-library";
import { BookOpen, ChevronRight, GraduationCap, Layers } from "lucide-react";

type CapFilter = "tieu-hoc" | "thcs" | "thpt" | "tat-ca";

function levelGroupToCap(group: SgkLevelGroup): Exclude<CapFilter, "tat-ca"> {
  if (group === "TIEU_HOC") return "tieu-hoc";
  if (group === "THPT") return "thpt";
  return "thcs";
}

function normalizeCap(raw?: string): CapFilter | null {
  if (raw === "tieu-hoc" || raw === "thcs" || raw === "thpt" || raw === "tat-ca") {
    return raw;
  }
  return null;
}

export default async function StudentSubjectsPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string; cap?: string; khoi?: string }>;
}) {
  const sp = await searchParams;
  if (sp.tab === "thi-diem") {
    redirect("/hoc-sinh/thi-diem");
  }
  if (sp.tab === "on-tap") {
    redirect("/hoc-sinh/on-tap");
  }

  const session = await getServerSession();
  const studentProfile =
    session?.user?.id && session.role === "STUDENT" && !session.isSuperAdmin
      ? await prisma.studentProfile.findUnique({
          where: { userId: session.user.id },
          select: { gradeLevel: true },
        })
      : null;

  const studentGrade = studentProfile?.gradeLevel ?? null;
  const defaultCap: CapFilter = studentGrade
    ? levelGroupToCap(getLevelGroupForGrade(studentGrade))
    : "thcs";

  const requestedKhoi = sp.khoi ? Number(sp.khoi) : null;
  const validKhoi =
    requestedKhoi && Number.isFinite(requestedKhoi) && requestedKhoi >= 3 && requestedKhoi <= 12
      ? requestedKhoi
      : null;

  const activeCap: CapFilter =
    normalizeCap(sp.cap) ||
    (validKhoi ? levelGroupToCap(getLevelGroupForGrade(validKhoi)) : defaultCap);

  const allSgkBooks = getAllSgkBooks();
  const capBooks = allSgkBooks.filter((book) => {
    if (activeCap === "tieu-hoc") return book.levelGroup === "TIEU_HOC";
    if (activeCap === "thcs") return book.levelGroup === "THCS";
    if (activeCap === "thpt") return book.levelGroup === "THPT";
    return true;
  });

  const filteredBooks = validKhoi
    ? capBooks.filter((book) => book.grade === validKhoi)
    : capBooks;

  const availableGrades = Array.from(new Set(capBooks.map((b) => b.grade))).sort((a, b) => a - b);
  const totalSgkLessons = allSgkBooks.reduce((sum, b) => sum + b.lessonCount, 0);

  // Học sinh chỉ thấy môn của khối mình (trang bài học cũng chặn khối khác).
  const subjects = await prisma.subject.findMany({
    where: studentGrade ? { gradeLevel: studentGrade } : undefined,
    orderBy: [{ gradeLevel: "asc" }, { code: "asc" }],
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

        {/* Thư viện 12 cuốn SGK Tin học — Kết nối tri thức (Lớp 3–12) */}
        <section className="space-y-6 pt-4 border-t border-border/80">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-ocean-50 border border-ocean-200 text-ocean-700 text-xs font-bold">
                <GraduationCap className="w-3.5 h-3.5" />
                <span>Bộ sách Kết nối tri thức với cuộc sống • {allSgkBooks.length} cuốn • {totalSgkLessons} bài học</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-ink tracking-tight">
                Thư viện SGK Tin học chuẩn GDPT 2018 (Lớp 3–12)
              </h2>
              <p className="text-sm text-ink-muted max-w-2xl">
                {studentGrade
                  ? `Đang gợi ý theo Khối ${studentGrade} của em. Em có thể chuyển tab bên dưới để xem toàn bộ 12 cuốn từ Tiểu học đến THPT.`
                  : "Chọn cấp học hoặc khối lớp để mở nhanh bài học chuẩn SGK, luyện tập và hỏi Gia sư AI theo đúng nội dung bài."}
              </p>
            </div>
          </div>

          {/* Tab lọc cấp học */}
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { id: "thcs", label: "THCS (Lớp 6–9)" },
                { id: "tieu-hoc", label: "Tiểu học (Lớp 3–5)" },
                { id: "thpt", label: "THPT (Lớp 10–12)" },
                { id: "tat-ca", label: `Tất cả ${allSgkBooks.length} cuốn` },
              ] as Array<{ id: CapFilter; label: string }>
            ).map((tabItem) => {
              const isActive = activeCap === tabItem.id;
              return (
                <Link
                  key={tabItem.id}
                  href={`/hoc-sinh/mon-hoc?cap=${tabItem.id}`}
                  className={`min-h-[40px] px-4 py-2 rounded-xl text-sm font-semibold transition-all inline-flex items-center gap-2 border ${
                    isActive
                      ? "bg-ocean-600 text-white border-ocean-600 shadow-1"
                      : "bg-surface text-ink-muted border-border hover:border-ocean-300 hover:text-ocean-700"
                  }`}
                >
                  <Layers className="w-4 h-4" />
                  <span>{tabItem.label}</span>
                </Link>
              );
            })}
          </div>

          {/* Bộ lọc nhanh theo từng khối lớp */}
          {availableGrades.length > 1 && (
            <div className="flex flex-wrap items-center gap-2">
              <Link
                href={`/hoc-sinh/mon-hoc?cap=${activeCap}`}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                  !validKhoi
                    ? "bg-sky-50 text-ocean-700 border-sky-300"
                    : "bg-canvas text-ink-muted border-border hover:text-ink"
                }`}
              >
                Tất cả khối
              </Link>
              {availableGrades.map((grade) => {
                const isSelected = validKhoi === grade;
                return (
                  <Link
                    key={grade}
                    href={`/hoc-sinh/mon-hoc?cap=${activeCap}&khoi=${grade}`}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                      isSelected
                        ? "bg-sky-50 text-ocean-700 border-sky-300"
                        : "bg-canvas text-ink-muted border-border hover:text-ink"
                    }`}
                  >
                    Lớp {grade}
                  </Link>
                );
              })}
            </div>
          )}

          {/* Danh sách sách SGK Tin học */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredBooks.map((book) => {
              const firstLessonSlug = book.topics[0]?.lessons[0]?.slug ?? "";
              return (
                <div
                  key={book.bookId}
                  className="p-6 rounded-panel bg-surface border border-border shadow-1 hover:shadow-3 hover:border-sky-300 transition-all duration-200 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                      <span className="text-xs font-bold bg-sky-50 text-sky-700 border border-sky-200 px-2.5 py-0.5 rounded-full">
                        Lớp {book.grade}
                      </span>
                      <span className="text-xs font-medium text-ink-muted">
                        {book.lessonCount} bài học
                      </span>
                    </div>

                    <h3 className="text-lg font-bold text-ink leading-snug">{book.title}</h3>
                    <p className="text-xs font-semibold text-ocean-700 mt-1">
                      {book.trackLabel}
                    </p>
                    <p className="text-xs text-ink-muted mt-0.5">{book.publisher}</p>

                    <div className="mt-4 pt-4 border-t border-border/70 max-h-72 overflow-y-auto pr-1 space-y-3">
                      {book.topics.map((topic) => (
                        <div key={`${book.bookId}-${topic.topicTitle}`} className="text-sm">
                          <span className="font-semibold text-ink block text-xs uppercase tracking-wide text-ink-muted mb-1">
                            {topic.topicTitle}
                          </span>
                          <div className="pl-2 space-y-1">
                            {topic.lessons.map((lesson) => (
                              <Link
                                key={lesson.slug}
                                href={`/hoc-sinh/mon-hoc/${lesson.slug}`}
                                className="text-ink-muted hover:text-ocean-600 flex items-center justify-between text-sm group py-1 gap-2"
                              >
                                <span className="truncate group-hover:underline">
                                  • {lesson.lessonTitle}
                                </span>
                                <ChevronRight className="w-4 h-4 text-ink-muted group-hover:text-ocean-600 group-hover:translate-x-0.5 transition-all shrink-0" />
                              </Link>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {firstLessonSlug && (
                    <div className="mt-6 pt-4 border-t border-border/70">
                      <Link
                        href={`/hoc-sinh/mon-hoc/${firstLessonSlug}`}
                        className="min-h-[44px] w-full text-center flex items-center justify-center py-2.5 rounded-button bg-ocean-600 text-white text-sm font-semibold hover:bg-ocean-deep active:scale-[0.98] transition-all shadow-1"
                      >
                        Học bài đầu tiên
                      </Link>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </AppShell>
  );
}
