import React from "react";
import Link from "next/link";
import { AppShell } from "@/components/layout/AppShell";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "@/lib/auth";
import { parseLessonDriveLinksJson } from "@/lib/drive-url";
import { DriveMaterialList } from "@/components/materials/DriveMaterialViewer";
import { LessonHocLieuPanel } from "@/components/materials/LessonHocLieuPanel";
import { buildLessonPanelData } from "@/lib/hoc-lieu/library";
import { getLearningVideos } from "@/lib/video-corner-server";
import { mergeLearningVideos } from "@/lib/video-corner";
import {
  getSgkLessonBySlug,
  isSgkLessonSlug,
  type SgkContentBlock,
} from "@/lib/sgk-tin-hoc-library";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Sparkles,
  Gamepad2,
  FileCheck2,
  Target,
  Flame,
  ShieldAlert,
  Lightbulb,
  HelpCircle,
  AlertTriangle,
  Code2,
  ClipboardList,
} from "lucide-react";

function renderSgkBlockCard(block: SgkContentBlock, index: number) {
  if (block.kind === "heading") {
    return block.level && block.level >= 3 ? (
      <h3 key={index} className="text-base sm:text-lg font-bold text-ink pt-3">
        {block.body}
      </h3>
    ) : (
      <h2 key={index} className="text-lg sm:text-xl font-bold text-ocean-900 pt-4 border-b border-slate-100 pb-1.5">
        {block.body}
      </h2>
    );
  }

  if (block.kind === "paragraph") {
    return (
      <p key={index} className="text-sm sm:text-base text-ink leading-relaxed whitespace-pre-line">
        {block.body}
      </p>
    );
  }

  if (block.kind === "list") {
    return (
      <ul key={index} className="list-disc pl-5 space-y-1.5 text-sm sm:text-base text-ink leading-relaxed">
        {(block.items || [block.body]).map((item, i) => (
          <li key={i}>{item}</li>
        ))}
      </ul>
    );
  }

  if (block.kind === "code") {
    return (
      <div key={index} className="rounded-xl border border-slate-800 bg-slate-900 text-slate-100 overflow-hidden">
        <div className="px-4 py-2 bg-slate-800/80 text-xs font-mono text-sky-300 flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5">
            <Code2 className="w-3.5 h-3.5" />
            <span>{block.title || "Mã nguồn minh họa"}</span>
          </span>
          <span className="uppercase">{block.language || "code"}</span>
        </div>
        <pre className="p-4 text-xs sm:text-sm font-mono overflow-x-auto leading-relaxed">
          <code>{block.body}</code>
        </pre>
      </div>
    );
  }

  const styleMap: Record<
    string,
    { wrap: string; heading: string; icon: React.ReactNode }
  > = {
    activity: {
      wrap: "bg-sky-50/70 border-sky-200",
      heading: "text-sky-900",
      icon: <Sparkles className="w-4 h-4 text-sky-600 shrink-0" />,
    },
    note: {
      wrap: "bg-emerald-50/70 border-emerald-200",
      heading: "text-emerald-900",
      icon: <Lightbulb className="w-4 h-4 text-emerald-600 shrink-0" />,
    },
    question: {
      wrap: "bg-indigo-50/60 border-indigo-200",
      heading: "text-indigo-900",
      icon: <HelpCircle className="w-4 h-4 text-indigo-600 shrink-0" />,
    },
    example: {
      wrap: "bg-cyan-50/70 border-cyan-200",
      heading: "text-cyan-900",
      icon: <BookOpen className="w-4 h-4 text-cyan-600 shrink-0" />,
    },
    caution: {
      wrap: "bg-amber-50/80 border-amber-200",
      heading: "text-amber-900",
      icon: <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />,
    },
    exercise: {
      wrap: "bg-violet-50/70 border-violet-200",
      heading: "text-violet-900",
      icon: <ClipboardList className="w-4 h-4 text-violet-600 shrink-0" />,
    },
    figure: {
      wrap: "bg-canvas border-slate-200",
      heading: "text-ink",
      icon: <BookOpen className="w-4 h-4 text-ocean-600 shrink-0" />,
    },
  };

  const tone = styleMap[block.kind] || styleMap.note;

  return (
    <div key={index} className={`p-4 rounded-xl border space-y-1.5 ${tone.wrap}`}>
      {block.title && (
        <div className={`text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 ${tone.heading}`}>
          {tone.icon}
          <span>{block.title}</span>
        </div>
      )}
      <div className="text-sm text-ink leading-relaxed whitespace-pre-line">{block.body}</div>
    </div>
  );
}

interface Props {
  params: Promise<{ id: string }>;
}

export default async function LessonPlayerPage({ params }: Props) {
  const { id } = await params;
  const session = await getServerSession();

  const studentProfile =
    session?.user?.id && session.role === "STUDENT" && !session.isSuperAdmin
      ? await prisma.studentProfile.findUnique({
          where: { userId: session.user.id },
          include: { schoolClass: true },
        })
      : null;

  // Giáo viên/quản lý xem trước tại /giao-vien/bai-giang/[id]: ẩn các bước chỉ dành cho học sinh.
  const isStaffPreview = session?.role === "TEACHER" || session?.role === "SCHOOL_ADMIN";
  const lessonBasePath = isStaffPreview ? "/giao-vien/bai-giang" : "/hoc-sinh/mon-hoc";

  if (isSgkLessonSlug(id)) {
    const sgkLesson = getSgkLessonBySlug(id);
    if (!sgkLesson) {
      return (
        <AppShell>
          <div className="max-w-4xl mx-auto py-16 text-center space-y-4">
            <h1 className="text-xl font-bold text-ink">Không tìm thấy bài học SGK này</h1>
            <p className="text-sm text-ink-muted">
              Bài học có thể đã được cập nhật hoặc đường dẫn chưa chính xác.
            </p>
            <Link
              href="/hoc-sinh/mon-hoc"
              className="inline-flex items-center gap-2 text-ocean-600 font-semibold hover:underline"
            >
              <ArrowLeft className="w-4 h-4" /> Quay lại danh sách môn học
            </Link>
          </div>
        </AppShell>
      );
    }

    const sgkOutOfGrade =
      Boolean(studentProfile?.gradeLevel) && studentProfile?.gradeLevel !== sgkLesson.grade;
    const sgkCapParam =
      sgkLesson.levelGroup === "TIEU_HOC"
        ? "tieu-hoc"
        : sgkLesson.levelGroup === "THPT"
          ? "thpt"
          : "thcs";

    const sgkTutorQuery = new URLSearchParams({
      grade: String(sgkLesson.grade),
      className: studentProfile?.schoolClass?.name || `${sgkLesson.grade}A1`,
      subject: `TIN${sgkLesson.grade}`,
      mon: sgkLesson.bookTitle,
      lessonTitle: sgkLesson.lessonTitle,
      bai: sgkLesson.lessonTitle,
      sgkSlug: sgkLesson.slug,
    }).toString();

    const viewerIsTeacher = Boolean(
      session && (session.role === "TEACHER" || session.role === "SCHOOL_ADMIN" || session.isSuperAdmin)
    );
    const hocLieu = buildLessonPanelData(sgkLesson.slug, { isTeacher: viewerIsTeacher });
    const lessonVideos = mergeLearningVideos(
      hocLieu.videos,
      session ? await getLearningVideos(sgkLesson.slug) : [],
      "/hoc-sinh/goc-video"
    );

    return (
      <AppShell>
        <div className="max-w-6xl mx-auto space-y-6 pb-16">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2 text-sm text-ink-muted">
              <Link
                href={`/hoc-sinh/mon-hoc?cap=${sgkCapParam}&khoi=${sgkLesson.grade}`}
                className="inline-flex items-center gap-1.5 text-ocean-600 font-semibold hover:underline"
              >
                <ArrowLeft className="w-4 h-4" /> Thư viện SGK Tin học
              </Link>
              <span>/</span>
              <span>Lớp {sgkLesson.grade}</span>
              <span>/</span>
              <span className="truncate max-w-[260px] text-ink font-medium">{sgkLesson.topicTitle}</span>
            </div>

            {sgkOutOfGrade && (
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-800">
                <ShieldAlert className="w-3.5 h-3.5" />
                <span>
                  Lớp của em là Khối {studentProfile?.gradeLevel}, bài này thuộc Lớp {sgkLesson.grade} (đang xem tham khảo)
                </span>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-8 space-y-6">
              <div className="p-6 sm:p-8 rounded-2xl bg-surface border border-slate-200 shadow-card space-y-6">
                <div className="space-y-3 border-b border-slate-100 pb-5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider bg-sky-50 text-sky-700 border border-sky-200 px-3 py-1 rounded-full">
                      SGK Lớp {sgkLesson.grade} • {sgkLesson.trackLabel}
                    </span>
                    <span className="text-xs font-medium text-ink-muted">
                      {sgkLesson.topicTitle}
                    </span>
                  </div>
                  <h1 className="text-2xl sm:text-3xl font-extrabold text-ink tracking-tight">
                    {sgkLesson.lessonTitle}
                  </h1>
                  <p className="text-xs text-ink-muted">
                    Nguồn học liệu chuẩn: {sgkLesson.bookTitle} — {sgkLesson.publisher}
                  </p>
                </div>

                {sgkLesson.objectives.length > 0 && (
                  <div className="p-5 rounded-xl bg-sky-50/70 border border-sky-200 space-y-2.5">
                    <div className="flex items-center gap-2 text-xs font-bold text-sky-900 uppercase tracking-wider">
                      <Target className="w-4 h-4 text-sky-600" />
                      <span>Mục tiêu bài học (Chuẩn SGK)</span>
                    </div>
                    <ul className="list-disc pl-5 space-y-1.5 text-sm text-sky-950 leading-relaxed">
                      {sgkLesson.objectives.map((obj, idx) => (
                        <li key={idx}>{obj}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {sgkLesson.leadInPrompt && (
                  <div className="p-4 rounded-xl bg-indigo-50/60 border border-indigo-200 space-y-1.5">
                    <div className="text-xs font-bold uppercase tracking-wider text-indigo-900">
                      Khởi động bài học
                    </div>
                    <p className="text-sm text-ink leading-relaxed">{sgkLesson.leadInPrompt}</p>
                  </div>
                )}

                <LessonHocLieuPanel
                  videos={lessonVideos}
                  slides={hocLieu.slides}
                  teacherDocs={hocLieu.teacherDocs}
                  showTeacherTools={viewerIsTeacher}
                />

                {sgkLesson.coreKnowledge.length > 0 && (
                  <div className="space-y-3">
                    <h2 className="text-base font-bold text-ink flex items-center gap-2">
                      <Lightbulb className="w-4 h-4 text-ocean-600" />
                      <span>Kiến thức trọng tâm cần nhớ</span>
                    </h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {sgkLesson.coreKnowledge.map((item, idx) => (
                        <div
                          key={idx}
                          className="p-4 rounded-xl bg-canvas border border-slate-200 space-y-1.5"
                        >
                          <div className="text-xs font-bold text-ocean-700">{item.concept}</div>
                          <p className="text-xs sm:text-sm text-ink leading-relaxed">{item.statement}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="space-y-4">
                  {sgkLesson.blocks.map((block, idx) => renderSgkBlockCard(block, idx))}
                </div>

                {sgkLesson.workedExamples.length > 0 && (
                  <div className="space-y-3 pt-2">
                    <h2 className="text-base font-bold text-ink flex items-center gap-2">
                      <Code2 className="w-4 h-4 text-ocean-600" />
                      <span>Ví dụ thực hành có hướng dẫn</span>
                    </h2>
                    {sgkLesson.workedExamples.map((ex, idx) => (
                      <div key={idx} className="p-4 rounded-xl border border-slate-200 bg-canvas space-y-2.5">
                        <div className="text-sm font-bold text-ink">{ex.title}</div>
                        {ex.code && (
                          <pre className="p-3.5 rounded-lg bg-slate-900 text-slate-100 text-xs font-mono overflow-x-auto">
                            <code>{ex.code}</code>
                          </pre>
                        )}
                        {ex.explanation && (
                          <p className="text-xs sm:text-sm text-ink-muted leading-relaxed">{ex.explanation}</p>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {sgkLesson.misconceptions.length > 0 && (
                  <div className="p-5 rounded-xl bg-amber-50/70 border border-amber-200 space-y-3">
                    <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-900">
                      <AlertTriangle className="w-4 h-4 text-amber-600" />
                      <span>Những hiểu nhầm thường gặp &amp; cách hiểu đúng</span>
                    </div>
                    <div className="space-y-2.5">
                      {sgkLesson.misconceptions.map((item, idx) => (
                        <div key={idx} className="text-xs sm:text-sm text-amber-950 space-y-0.5">
                          <div>
                            <span className="font-bold">Hay nhầm:</span> {item.misconception}
                          </div>
                          <div>
                            <span className="font-bold text-emerald-800">Hiểu đúng:</span> {item.remediation}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {sgkLesson.glossary.length > 0 && (
                  <div className="p-5 rounded-xl bg-canvas border border-slate-200 space-y-2.5">
                    <div className="text-xs font-bold uppercase tracking-wider text-ink-muted">
                      Thuật ngữ trong bài
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {sgkLesson.glossary.map((g, idx) => (
                        <div key={idx} className="text-xs text-ink">
                          <span className="font-bold text-ocean-700">{g.term}:</span> {g.definition}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {(sgkLesson.prevLesson || sgkLesson.nextLesson) && (
                  <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                    {sgkLesson.prevLesson ? (
                      <Link
                        href={`/hoc-sinh/mon-hoc/${sgkLesson.prevLesson.slug}`}
                        className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-ocean-700 hover:underline"
                      >
                        <ArrowLeft className="w-4 h-4" />
                        <span className="truncate max-w-[220px]">Bài trước: {sgkLesson.prevLesson.lessonTitle}</span>
                      </Link>
                    ) : (
                      <span />
                    )}
                    {sgkLesson.nextLesson && (
                      <Link
                        href={`/hoc-sinh/mon-hoc/${sgkLesson.nextLesson.slug}`}
                        className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-ocean-700 hover:underline ml-auto"
                      >
                        <span className="truncate max-w-[220px]">Bài tiếp: {sgkLesson.nextLesson.lessonTitle}</span>
                        <ArrowRight className="w-4 h-4" />
                      </Link>
                    )}
                  </div>
                )}

                {/* Next Steps: 1. Game -> 2. Gia sư AI (có RAG SGK bài này) -> 3. Kiểm tra */}
                <div className="pt-6 border-t border-slate-200 space-y-4">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-ink-muted">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>Hoạt động tiếp theo sau khi đọc SGK</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <Link
                      href={`/hoc-sinh/thi-diem?grade=${sgkLesson.grade}&tab=GAME&returnTo=${encodeURIComponent(
                        `/hoc-sinh/mon-hoc/${sgkLesson.slug}`
                      )}`}
                      className="min-h-[48px] p-3.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-indigo-900 text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-colors"
                    >
                      <Gamepad2 className="w-4 h-4 text-indigo-700 shrink-0" />
                      <span>1. Luyện bằng trò chơi</span>
                    </Link>

                    <Link
                      href={`/hoc-sinh/ai-tutor?${sgkTutorQuery}`}
                      className="min-h-[48px] p-3.5 rounded-xl bg-violet-50 hover:bg-violet-100 border border-violet-200 text-violet-900 text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-colors"
                    >
                      <Flame className="w-4 h-4 text-violet-700 shrink-0" />
                      <span>2. Hỏi gia sư bài này</span>
                    </Link>

                    <Link
                      href={`/hoc-sinh/kiem-tra?tab=kiem-tra&mode=EXAM&grade=${sgkLesson.grade}&bai=${encodeURIComponent(
                        sgkLesson.lessonTitle
                      )}&lessonTitle=${encodeURIComponent(sgkLesson.lessonTitle)}`}
                      className="min-h-[48px] p-3.5 rounded-xl bg-ocean-600 hover:bg-ocean-700 text-white text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-colors shadow-xs"
                    >
                      <FileCheck2 className="w-4 h-4 shrink-0" />
                      <span>3. Làm bài kiểm tra</span>
                    </Link>
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-4 space-y-6">
              <div className="p-6 rounded-2xl bg-surface border border-slate-200 shadow-card">
                <h3 className="text-xs font-bold uppercase tracking-wider text-ink-muted pb-3 border-b border-slate-100">
                  Các bài cùng chủ đề ({sgkLesson.topicTitle})
                </h3>
                <div className="mt-4 space-y-2">
                  {sgkLesson.siblingLessons.map((item) => {
                    const isCurrent = item.slug === sgkLesson.slug;
                    return (
                      <Link
                        key={item.slug}
                        href={`/hoc-sinh/mon-hoc/${item.slug}`}
                        className={`block p-3 rounded-xl text-xs transition-all ${
                          isCurrent
                            ? "bg-sky-50 text-sky-800 font-bold border border-sky-200 shadow-xs"
                            : "text-ink hover:bg-slate-50"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="line-clamp-2">{item.lessonTitle}</span>
                          {isCurrent && (
                            <span className="text-[10px] uppercase font-bold text-sky-700 shrink-0">
                              Đang học
                            </span>
                          )}
                        </div>
                      </Link>
                    );
                  })}
                </div>
                <div className="mt-4 pt-3 border-t border-slate-100">
                  <Link
                    href={`/hoc-sinh/mon-hoc?cap=${sgkCapParam}&khoi=${sgkLesson.grade}`}
                    className="text-xs font-semibold text-ocean-700 hover:underline inline-flex items-center gap-1"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Xem toàn bộ mục lục Lớp {sgkLesson.grade}</span>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </AppShell>
    );
  }

  const lesson = await prisma.lesson.findUnique({
    where: { id },
    include: {
      topic: { include: { subject: true, lessons: true } },
      teacher: { include: { user: true } },
    },
  });

  if (!lesson) {
    return (
      <AppShell>
        <div className="p-8 rounded-2xl bg-surface border border-slate-200 text-center space-y-4">
          <p className="text-base font-bold text-ink">
            Không tìm thấy bài học này. Bài có thể đã được gỡ hoặc đường dẫn chưa đúng.
          </p>
          <Link
            href="/hoc-sinh/thi-diem"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-ocean-600 text-white text-sm font-bold hover:bg-ocean-700"
          >
            Mở bài học thí điểm của khối em
          </Link>
        </div>
      </AppShell>
    );
  }

  const lessonGrade = lesson.topic.subject.gradeLevel;

  // Enforce grade/class scope for logged-in students
  if (studentProfile && studentProfile.gradeLevel !== lessonGrade) {
    return (
      <AppShell>
        <div className="max-w-xl mx-auto p-6 sm:p-8 rounded-2xl bg-surface border border-amber-200 shadow-card space-y-4">
          <div className="flex items-center gap-2.5 text-amber-800 font-bold text-base">
            <ShieldAlert className="w-5 h-5 text-amber-600 shrink-0" />
            <span>Học liệu thuộc khối lớp khác</span>
          </div>
          <p className="text-sm text-ink leading-relaxed">
            Bài học <strong>&quot;{lesson.title}&quot;</strong> thuộc chương trình{" "}
            <strong>Khối {lessonGrade}</strong>, trong khi tài khoản của em thuộc{" "}
            <strong>
              Lớp {studentProfile.schoolClass?.name || `Khối ${studentProfile.gradeLevel}`}
            </strong>
            . Hệ thống giữ đúng phạm vi học liệu theo từng lớp để tránh nhầm bài.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              href="/hoc-sinh/thi-diem"
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-ocean-600 text-white text-xs sm:text-sm font-bold inline-flex items-center justify-center hover:bg-ocean-700"
            >
              Về bài học Khối {studentProfile.gradeLevel} của em
            </Link>
            <Link
              href="/hoc-sinh/mon-hoc"
              className="min-h-[44px] px-4 py-2.5 rounded-xl bg-canvas border border-slate-200 text-ink text-xs sm:text-sm font-semibold inline-flex items-center justify-center hover:bg-slate-100"
            >
              Danh sách môn học
            </Link>
          </div>
        </div>
      </AppShell>
    );
  }

  let contentBlocks: any[] = [];
  try {
    contentBlocks = JSON.parse(lesson.contentBlocks);
  } catch {
    contentBlocks = [];
  }

  const objectiveBlock = contentBlocks.find((b) => b.type === "objective");
  const mainBlocks = contentBlocks.filter((b) => b.type !== "objective");
  const driveMaterials = parseLessonDriveLinksJson(lesson.driveFileLinks);

  // Find related published assessment for this grade/lesson
  const relatedAssessments = await prisma.assessment.findMany({
    where: {
      status: "PUBLISHED",
      gradeLevel: lessonGrade,
      mode: "EXAM",
    },
    orderBy: { createdAt: "desc" },
    take: 2,
  });

  const tutorQuery = new URLSearchParams({
    grade: String(lessonGrade),
    className: studentProfile?.schoolClass?.name || `${lessonGrade}A1`,
    subject: lesson.topic.subject.name,
    mon: lesson.topic.subject.name,
    lessonId: lesson.id,
    lessonTitle: lesson.title,
    bai: lesson.title,
  }).toString();

  return (
    <AppShell>
      <div className="space-y-6">
        {/* Navigation Breadcrumb */}
        <div className="flex flex-wrap items-center gap-2 text-xs text-ink-muted">
          <Link
            href={isStaffPreview ? "/giao-vien/bai-giang" : "/hoc-sinh/mon-hoc"}
            className="hover:text-ocean-700 font-semibold flex items-center gap-1 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{isStaffPreview ? "Bài giảng của thầy cô" : "Môn học"}</span>
          </Link>
          <span>/</span>
          <span>
            {lesson.topic.subject.name} (Khối {lessonGrade})
          </span>
          <span>/</span>
          <span className="text-ink font-semibold">{lesson.topic.name}</span>
        </div>

        {/* 12-Column Lesson Player Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Main Content (8 cols) */}
          <div className="lg:col-span-8 space-y-6">
            <div
              style={{ viewTransitionName: `lesson-card-${lesson.id}` } as React.CSSProperties}
              className="p-6 sm:p-8 rounded-bento bg-surface border border-border shadow-2 space-y-6"
            >
              {/* Top Meta + Lesson Title + Short Objective ABOVE materials */}
              <div className="space-y-3 pb-5 border-b border-border">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold bg-sky-50 text-sky-700 border border-sky-200 px-3 py-1 rounded-full">
                    Khối {lessonGrade} • Môn {lesson.topic.subject.name}
                  </span>
                  <span className="text-xs text-ink-muted">
                    Giáo viên:{" "}
                    <strong className="text-ink">
                      {lesson.teacher.user.fullName}
                    </strong>
                  </span>
                </div>

                <h1 className="text-fluid-h1 font-extrabold text-ink">
                  {lesson.title}
                </h1>

                {/* Mục tiêu ngắn ngay phía trên học liệu */}
                <div className="p-4 rounded-xl bg-sky-50/70 border border-sky-200 flex items-start gap-3">
                  <Target className="w-4 h-4 text-ocean-700 shrink-0 mt-0.5" />
                  <div className="text-xs sm:text-sm text-ink leading-relaxed">
                    <strong className="text-ocean-900">Mục tiêu bài học: </strong>
                    {objectiveBlock?.content ||
                      `Nắm vững kiến thức trọng tâm của ${lesson.title}, vận dụng giải bài luyện tập và tự kiểm tra mức độ hiểu bài.`}
                  </div>
                </div>
              </div>

              {/* Học liệu Google Drive / Ảnh hiển thị trực tiếp ngay trong bài */}
              {driveMaterials.length > 0 && (
                <div className="space-y-3">
                  <h2 className="text-sm font-bold uppercase tracking-wider text-ocean-800">
                    Học liệu & Hình ảnh minh họa trong bài
                  </h2>
                  <DriveMaterialList materials={driveMaterials} />
                </div>
              )}

              {/* Lesson Content Blocks */}
              <div className="space-y-5 text-base text-ink leading-relaxed">
                {mainBlocks.map((block: any, idx: number) => {
                  if (block.type === "heading") {
                    return (
                      <h2
                        key={idx}
                        className="text-lg sm:text-xl font-bold text-ink pt-4 border-t border-slate-100"
                      >
                        {block.content}
                      </h2>
                    );
                  }
                  if (block.type === "callout") {
                    return (
                      <div
                        key={idx}
                        className="p-5 rounded-2xl bg-violet-50/70 border border-violet-200 flex items-start gap-3.5"
                      >
                        <Sparkles className="w-5 h-5 text-violet-600 shrink-0 mt-0.5" />
                        <div>
                          <p className="font-bold text-violet-900 text-sm">
                            Gợi ý tư duy phản biện &amp; Khám phá
                          </p>
                          <p className="text-sm text-ink mt-1 leading-relaxed">
                            {block.content}
                          </p>
                        </div>
                      </div>
                    );
                  }
                  if (block.type === "activity") {
                    return (
                      <div
                        key={idx}
                        className="p-5 rounded-2xl bg-sky-50/60 border border-sky-200 space-y-2"
                      >
                        <span className="text-xs font-bold uppercase tracking-wider text-sky-800">
                          {block.title || "Nhiệm vụ thực hành"}
                        </span>
                        <p className="text-sm text-ink font-medium leading-relaxed">
                          {block.content}
                        </p>
                      </div>
                    );
                  }
                  if (block.type === "list" && Array.isArray(block.items)) {
                    return (
                      <ul key={idx} className="list-disc pl-6 space-y-1.5 text-base text-ink leading-relaxed">
                        {block.items.map((item: string, i: number) => (
                          <li key={i}>{item}</li>
                        ))}
                      </ul>
                    );
                  }
                  if (block.type === "image" && typeof block.src === "string" && block.src.startsWith("/lesson-media/")) {
                    return (
                      <figure key={idx} className="space-y-2">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={block.src}
                          alt={block.alt || ""}
                          loading="lazy"
                          className="w-full max-w-2xl rounded-2xl border border-slate-200 bg-white"
                        />
                        {block.caption && (
                          <figcaption className="text-sm text-ink-muted">{block.caption}</figcaption>
                        )}
                      </figure>
                    );
                  }
                  return (
                    <p key={idx} className="text-base text-ink leading-relaxed">
                      {block.content}
                    </p>
                  );
                })}
              </div>

              {/* Next Steps: 1. Luyện bằng trò chơi -> 2. Hỏi gia sư môn này -> 3. Bài kiểm tra liên quan */}
              {!isStaffPreview && (
              <div className="pt-6 border-t border-slate-200 space-y-4">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-ink-muted">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>Hoạt động tiếp theo sau khi đọc học liệu</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <Link
                    href={`/hoc-sinh/thi-diem?grade=${lessonGrade}&tab=GAME&returnTo=${encodeURIComponent(
                      `/hoc-sinh/mon-hoc/${lesson.id}`
                    )}`}
                    className="min-h-[48px] p-3.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-indigo-900 text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-colors"
                  >
                    <Gamepad2 className="w-4 h-4 text-indigo-700 shrink-0" />
                    <span>1. Luyện bằng trò chơi</span>
                  </Link>

                  <Link
                    href={`/hoc-sinh/ai-tutor?${tutorQuery}`}
                    className="min-h-[48px] p-3.5 rounded-xl bg-violet-50 hover:bg-violet-100 border border-violet-200 text-violet-900 text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-colors"
                  >
                    <Flame className="w-4 h-4 text-violet-700 shrink-0" />
                    <span>2. Hỏi gia sư môn này</span>
                  </Link>

                  <Link
                    href={`/hoc-sinh/kiem-tra?tab=kiem-tra&mode=EXAM&grade=${lessonGrade}&bai=${encodeURIComponent(
                      lesson.title
                    )}&lessonTitle=${encodeURIComponent(lesson.title)}`}
                    className="min-h-[48px] p-3.5 rounded-xl bg-ocean-600 hover:bg-ocean-700 text-white text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-colors shadow-xs"
                  >
                    <FileCheck2 className="w-4 h-4 shrink-0" />
                    <span>3. Làm bài kiểm tra của bài</span>
                  </Link>
                </div>

                {relatedAssessments.length > 0 ? (
                  <div className="p-3.5 rounded-xl bg-amber-50/70 border border-amber-200 text-xs text-ink flex flex-wrap items-center justify-between gap-2">
                    <span>
                      Đề kiểm tra được giao cho Khối {lessonGrade}:{" "}
                      <strong>{relatedAssessments[0].title}</strong>
                    </span>
                    <Link
                      href={`/hoc-sinh/kiem-tra?tab=kiem-tra&mode=EXAM&assessmentId=${relatedAssessments[0].id}`}
                      className="font-bold text-ocean-700 hover:underline"
                    >
                      Mở đề kiểm tra ngay →
                    </Link>
                  </div>
                ) : (
                  <div className="p-3 rounded-xl bg-canvas border border-slate-200 text-xs text-ink-muted">
                    Lớp em hiện chưa có đề kiểm tra chính thức gắn riêng cho bài này. Em có thể luyện bằng trò chơi hoặc hỏi gia sư Socratic ở trên.
                  </div>
                )}
              </div>
              )}
            </div>
          </div>

          {/* Sidebar / Syllabus Navigation (4 cols) */}
          <div className="lg:col-span-4 space-y-6">
            <div className="p-6 rounded-2xl bg-surface border border-slate-200 shadow-card">
              <h3 className="text-xs font-bold uppercase tracking-wider text-ink-muted pb-3 border-b border-slate-100">
                Các bài học cùng chủ đề ({lesson.topic.name})
              </h3>
              <div className="mt-4 space-y-2">
                {lesson.topic.lessons.map((item) => {
                  const isCurrent = item.id === lesson.id;
                  return (
                    <Link
                      key={item.id}
                      href={`${lessonBasePath}/${item.id}`}
                      className={`block p-3 rounded-xl text-xs transition-all ${
                        isCurrent
                          ? "bg-sky-50 text-sky-800 font-bold border border-sky-200 shadow-xs"
                          : "text-ink hover:bg-slate-50"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="line-clamp-1">{item.title}</span>
                        {isCurrent && (
                          <span className="text-[10px] uppercase font-bold text-sky-700 shrink-0">
                            Đang học
                          </span>
                        )}
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
