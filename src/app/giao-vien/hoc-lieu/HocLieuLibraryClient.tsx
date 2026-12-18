"use client";

import React, { useMemo, useState } from "react";
import { Check, Clapperboard, Copy, FolderSearch, Library, Search } from "lucide-react";
import { LessonHocLieuPanel } from "@/components/materials/LessonHocLieuPanel";
import { HOC_LIEU_KIND_LABEL, type HocLieuKind } from "@/lib/hoc-lieu/types";

export interface LibraryLesson {
  slug: string;
  grade: number;
  lessonNumber: number;
  lessonTitle: string;
  track: "KHMT" | "THUD" | null;
}

export interface LibraryItem {
  id: string;
  kind: HocLieuKind;
  source: string;
  title: string;
  grade: number | null;
  sgkSlugs: string[];
  approximate: boolean;
  url: string | null;
  embedUrl: string | null;
  editUrl: string | null;
  fileHref: string | null;
  sizeMb: number | null;
  onDisk: boolean;
}

interface Props {
  items: LibraryItem[];
  lessons: LibraryLesson[];
  sources: Array<{ key: string; label: string; found: number }>;
  generatedAt: string;
  localFilesEnabled: boolean;
}

type View = "theo-bai" | "tat-ca" | "tao-video";

const GRADES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
const isVideo = (k: HocLieuKind) => k === "video-youtube" || k === "video-bai-giang";
const isDoc = (k: HocLieuKind) => k === "khbd" || k === "slide-pptx";

function panelProps(list: LibraryItem[]) {
  return {
    videos: list
      .filter((i) => isVideo(i.kind))
      .sort((a, b) => (a.kind === "video-youtube" ? 0 : 1) - (b.kind === "video-youtube" ? 0 : 1))
      .map((i) =>
        i.kind === "video-youtube" && i.embedUrl
          ? { id: i.id, title: i.title, mode: "youtube" as const, src: i.embedUrl }
          : i.fileHref
            ? { id: i.id, title: i.title, mode: "file" as const, src: i.fileHref }
            : null
      )
      .filter((v): v is NonNullable<typeof v> => v !== null),
    slides: list
      .filter((i) => i.kind === "slide-canva" && i.embedUrl)
      .map((i) => ({
        id: i.id,
        title: i.title,
        embedUrl: i.embedUrl!,
        viewUrl: i.url ?? "",
        editUrl: i.editUrl ?? undefined,
        approximate: i.approximate,
      })),
    teacherDocs: list
      .filter((i) => isDoc(i.kind))
      .map((i) => ({ id: i.id, title: i.title, href: i.fileHref, sizeMb: i.sizeMb })),
  };
}

export function HocLieuLibraryClient({ items, lessons, sources, generatedAt, localFilesEnabled }: Props) {
  const [view, setView] = useState<View>("theo-bai");
  const [grade, setGrade] = useState(6);
  const [selectedSlug, setSelectedSlug] = useState<string | null>(null);

  const bySlug = useMemo(() => {
    const map = new Map<string, LibraryItem[]>();
    for (const item of items) for (const s of item.sgkSlugs) map.set(s, [...(map.get(s) ?? []), item]);
    return map;
  }, [items]);

  const lessonsOfGrade = lessons.filter((l) => l.grade === grade);
  const selectedLesson = lessons.find((l) => l.slug === selectedSlug) ?? lessonsOfGrade[0] ?? null;
  const unassigned = items.filter((i) => i.grade === grade && i.sgkSlugs.length === 0 && i.kind !== "de-kiem-tra");
  const exams = items.filter((i) => i.grade === grade && i.kind === "de-kiem-tra");

  const totalMatched = items.filter((i) => i.sgkSlugs.length > 0).length;
  const lessonsWithVideo = lessons.filter((l) => (bySlug.get(l.slug) ?? []).some((i) => isVideo(i.kind))).length;
  const lessonsWithSlide = lessons.filter((l) => (bySlug.get(l.slug) ?? []).some((i) => i.kind === "slide-canva")).length;

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-16">
      <header className="space-y-2">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-ocean-700">
          <Library className="w-4 h-4" /> Học liệu
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-ink tracking-tight">Kho học liệu Tin học</h1>
        <p className="text-sm text-ink-muted max-w-3xl">
          Slide Canva, video bài giảng, YouTube, KHBD và đề kiểm tra của thầy, gom từ máy tính và các tài khoản, ghép sẵn
          vào từng bài SGK Kết nối tri thức lớp 3–12. Học sinh thấy slide và video ngay trong trang bài học.
        </p>
      </header>

      <dl className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Stat label="Học liệu đã quét" value={items.length.toLocaleString("vi-VN")} hint={`${totalMatched.toLocaleString("vi-VN")} đã gắn vào bài`} />
        <Stat label="Bài có video" value={`${lessonsWithVideo}/${lessons.length}`} hint="YouTube hoặc video trên máy" />
        <Stat label="Bài có slide Canva" value={`${lessonsWithSlide}/${lessons.length}`} hint="Nhúng thẳng vào bài học" />
        <Stat
          label="Nguồn"
          value={String(sources.length)}
          hint={sources.map((s) => `${s.label}: ${s.found}`).join(" · ")}
        />
      </dl>

      <div role="tablist" aria-label="Chế độ xem" className="flex flex-wrap gap-2 border-b border-slate-200">
        {(
          [
            ["theo-bai", "Theo bài học", <FolderSearch key="i" className="w-4 h-4" />],
            ["tat-ca", "Tìm trong tất cả", <Search key="i" className="w-4 h-4" />],
            ["tao-video", "Tạo video còn thiếu", <Clapperboard key="i" className="w-4 h-4" />],
          ] as const
        ).map(([key, label, icon]) => (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={view === key}
            onClick={() => setView(key)}
            className={`min-h-[44px] -mb-px inline-flex items-center gap-2 px-4 text-sm font-semibold border-b-2 transition-colors ${
              view === key ? "border-ocean-600 text-ocean-700" : "border-transparent text-ink-muted hover:text-ink"
            }`}
          >
            {icon}
            {label}
          </button>
        ))}
      </div>

      {view !== "tat-ca" && (
        <div className="flex flex-wrap items-center gap-1.5" aria-label="Chọn khối">
          {GRADES.map((g) => (
            <button
              key={g}
              type="button"
              aria-pressed={grade === g}
              onClick={() => {
                setGrade(g);
                setSelectedSlug(null);
              }}
              className={`min-h-[36px] min-w-[44px] px-3 rounded-full text-sm font-semibold border transition-colors ${
                grade === g ? "bg-ocean-600 text-white border-ocean-600" : "bg-surface text-ink border-slate-200 hover:border-ocean-300"
              }`}
            >
              Lớp {g}
            </button>
          ))}
        </div>
      )}

      {view === "theo-bai" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <nav aria-label={`Bài học lớp ${grade}`} className="lg:col-span-4 rounded-2xl border border-slate-200 bg-surface overflow-hidden">
            {lessonsOfGrade.length === 0 ? (
              <p className="p-4 text-sm text-ink-muted">
                Lớp {grade} chưa có SGK trong hệ thống. Học liệu của lớp này nằm ở mục “Chưa gắn vào bài” bên phải.
              </p>
            ) : (
              <ul className="divide-y divide-slate-100 max-h-[640px] overflow-y-auto">
                {lessonsOfGrade.map((l) => {
                  const list = bySlug.get(l.slug) ?? [];
                  const active = selectedLesson?.slug === l.slug;
                  return (
                    <li key={l.slug}>
                      <button
                        type="button"
                        onClick={() => setSelectedSlug(l.slug)}
                        aria-current={active ? "true" : undefined}
                        className={`w-full text-left px-4 py-3 transition-colors ${active ? "bg-ocean-50" : "hover:bg-canvas"}`}
                      >
                        <span className="block text-sm font-semibold text-ink">
                          Bài {l.lessonNumber}. {l.lessonTitle}
                          {l.track && <span className="ml-1.5 text-[11px] font-medium text-ink-muted">({l.track})</span>}
                        </span>
                        <span className="mt-1 flex flex-wrap gap-1.5">
                          <Count n={list.filter((i) => isVideo(i.kind)).length} label="video" />
                          <Count n={list.filter((i) => i.kind === "slide-canva").length} label="slide Canva" />
                          <Count n={list.filter((i) => isDoc(i.kind)).length} label="KHBD/slide gốc" />
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </nav>

          <div className="lg:col-span-8 space-y-4">
            {selectedLesson && (
              <div className="rounded-2xl border border-slate-200 bg-surface p-5 space-y-4">
                <div>
                  <p className="text-xs font-semibold text-ink-muted">Lớp {selectedLesson.grade}</p>
                  <h2 className="text-lg font-bold text-ink">
                    Bài {selectedLesson.lessonNumber}. {selectedLesson.lessonTitle}
                  </h2>
                </div>
                {(bySlug.get(selectedLesson.slug) ?? []).length === 0 ? (
                  <p className="text-sm text-ink-muted">
                    Bài này chưa có học liệu nào. Thầy có thể tạo video ở thẻ “Tạo video còn thiếu”.
                  </p>
                ) : (
                  <LessonHocLieuPanel key={selectedLesson.slug} {...panelProps(bySlug.get(selectedLesson.slug) ?? [])} showTeacherTools />
                )}
              </div>
            )}

            {(unassigned.length > 0 || exams.length > 0) && (
              <div className="rounded-2xl border border-slate-200 bg-surface p-5 space-y-3">
                {unassigned.length > 0 && (
                  <>
                    <h3 className="text-sm font-bold text-ink">Chưa gắn vào bài ({unassigned.length})</h3>
                    <p className="text-xs text-ink-muted">
                      Máy chưa đoán chắc bài nào. Thầy ghi id học liệu và bài đúng vào data/hoc-lieu/overrides.json.
                    </p>
                    <ItemList items={unassigned} />
                  </>
                )}
                {exams.length > 0 && (
                  <>
                    <h3 className="text-sm font-bold text-ink pt-2">Đề kiểm tra, đề cương lớp {grade} ({exams.length})</h3>
                    <ItemList items={exams} />
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {view === "tat-ca" && <SearchAll items={items} lessons={lessons} />}

      {view === "tao-video" && <MissingVideos lessons={lessonsOfGrade} bySlug={bySlug} grade={grade} />}

      <footer className="text-xs text-ink-muted space-y-1 border-t border-slate-200 pt-4">
        <p>
          Danh mục quét lúc {generatedAt ? new Date(generatedAt).toLocaleString("vi-VN") : "chưa quét"}. Quét lại sau khi
          thêm học liệu: <code className="px-1 rounded bg-canvas">npx tsx scripts/hoc-lieu/build-catalog.ts</code>
        </p>
        {!localFilesEnabled && (
          <p>Bản web này chạy trên máy chủ nên không mở được file trên máy thầy; slide Canva và YouTube vẫn xem được.</p>
        )}
      </footer>
    </div>
  );
}

function Stat({ label, value, hint }: { label: string; value: string; hint: string }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-surface p-4">
      <dt className="text-xs font-semibold text-ink-muted">{label}</dt>
      <dd className="text-2xl font-extrabold text-ink tabular-nums">{value}</dd>
      <dd className="text-[11px] text-ink-muted line-clamp-2" title={hint}>
        {hint}
      </dd>
    </div>
  );
}

function Count({ n, label }: { n: number; label: string }) {
  return (
    <span
      className={`text-[11px] px-2 py-0.5 rounded-full border ${
        n > 0 ? "bg-emerald-50 border-emerald-200 text-emerald-800" : "bg-canvas border-slate-200 text-ink-muted"
      }`}
    >
      {n} {label}
    </span>
  );
}

function ItemList({ items, lessons }: { items: LibraryItem[]; lessons?: LibraryLesson[] }) {
  const lessonTitle = (slug: string) => {
    const l = lessons?.find((x) => x.slug === slug);
    return l ? `L${l.grade} · Bài ${l.lessonNumber}. ${l.lessonTitle}` : null;
  };
  return (
    <ul className="divide-y divide-slate-100 rounded-lg border border-slate-200">
      {items.map((i) => {
        const href = i.kind === "slide-canva" || i.kind === "video-youtube" ? i.url : i.fileHref;
        return (
          <li key={i.id} className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 text-sm">
            <div className="min-w-0">
              <span className="text-[11px] font-semibold text-ocean-700 mr-2">{HOC_LIEU_KIND_LABEL[i.kind]}</span>
              <span className="text-ink">{i.title}</span>
              {lessons && i.sgkSlugs[0] && (
                <span className="block text-[11px] text-ink-muted">→ {lessonTitle(i.sgkSlugs[0])}</span>
              )}
            </div>
            {href ? (
              <a
                href={href}
                target={href.startsWith("http") ? "_blank" : undefined}
                rel="noopener noreferrer"
                className="shrink-0 text-xs font-semibold text-ocean-700 hover:underline"
              >
                {href.startsWith("http") ? "Mở" : "Tải về"}
              </a>
            ) : (
              <span className="shrink-0 text-xs text-ink-muted">Trên máy thầy</span>
            )}
          </li>
        );
      })}
    </ul>
  );
}

function SearchAll({ items, lessons }: { items: LibraryItem[]; lessons: LibraryLesson[] }) {
  const [q, setQ] = useState("");
  const [kind, setKind] = useState<HocLieuKind | "all">("all");
  const norm = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/gi, "d").toLowerCase();
  const filtered = items.filter(
    (i) => (kind === "all" || i.kind === kind) && (!q.trim() || norm(i.title).includes(norm(q.trim())))
  );
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <label className="relative flex-1 min-w-[220px]">
          <span className="sr-only">Tìm học liệu</span>
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Tìm theo tên bài, ví dụ: thuật toán, COUNTIF, lớp 5…"
            className="w-full min-h-[44px] pl-9 pr-3 rounded-xl border border-slate-200 bg-surface text-sm"
          />
        </label>
        <select
          value={kind}
          onChange={(e) => setKind(e.target.value as HocLieuKind | "all")}
          aria-label="Loại học liệu"
          className="min-h-[44px] px-3 rounded-xl border border-slate-200 bg-surface text-sm"
        >
          <option value="all">Mọi loại</option>
          {Object.entries(HOC_LIEU_KIND_LABEL).map(([k, label]) => (
            <option key={k} value={k}>
              {label}
            </option>
          ))}
        </select>
      </div>
      <p className="text-xs text-ink-muted" aria-live="polite">
        {filtered.length.toLocaleString("vi-VN")} học liệu{filtered.length > 200 ? ", đang hiện 200 đầu tiên" : ""}
      </p>
      <ItemList items={filtered.slice(0, 200)} lessons={lessons} />
    </div>
  );
}

function MissingVideos({
  lessons,
  bySlug,
  grade,
}: {
  lessons: LibraryLesson[];
  bySlug: Map<string, LibraryItem[]>;
  grade: number;
}) {
  const [copied, setCopied] = useState<string | null>(null);
  const missing = lessons.filter((l) => !(bySlug.get(l.slug) ?? []).some((i) => isVideo(i.kind)));
  const prompt = (l: LibraryLesson) =>
    `Dùng skill video-bai-hoc-tin-hoc làm video bài giảng Tin học ${l.grade}, Bài ${l.lessonNumber}: ${l.lessonTitle}` +
    `${l.track ? ` (sách ${l.track === "KHMT" ? "định hướng Khoa học máy tính" : "định hướng Tin học ứng dụng"})` : ""}` +
    `, bám mục tiêu KHBD, giọng clone mặc định, xuất cả bản 16:9 và 9:16.`;

  if (lessons.length === 0) {
    return <p className="text-sm text-ink-muted">Lớp {grade} chưa có SGK trong hệ thống.</p>;
  }
  return (
    <div className="space-y-3">
      <p className="text-sm text-ink-muted max-w-3xl">
        {missing.length === 0
          ? `Mọi bài lớp ${grade} đã có video.`
          : `Lớp ${grade} còn ${missing.length}/${lessons.length} bài chưa có video. Bấm “Sao chép yêu cầu” rồi dán cho Claude trên máy thầy; video làm xong nằm trong thư mục Tin_hoc và sẽ vào kho sau lần quét tiếp theo.`}
      </p>
      <ul className="divide-y divide-slate-100 rounded-2xl border border-slate-200 bg-surface">
        {missing.map((l) => (
          <li key={l.slug} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
            <span className="text-sm text-ink">
              Bài {l.lessonNumber}. {l.lessonTitle}
              {l.track && <span className="ml-1.5 text-[11px] text-ink-muted">({l.track})</span>}
            </span>
            <button
              type="button"
              onClick={async () => {
                await navigator.clipboard.writeText(prompt(l));
                setCopied(l.slug);
              }}
              className="min-h-[36px] inline-flex items-center gap-1.5 px-3 rounded-lg border border-slate-200 text-xs font-semibold text-ink hover:border-ocean-300"
            >
              {copied === l.slug ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              {copied === l.slug ? "Đã chép" : "Sao chép yêu cầu"}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
