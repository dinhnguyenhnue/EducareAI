"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ExternalLink, FileText, MessagesSquare, MonitorPlay, Presentation, Video } from "lucide-react";

export interface PanelVideo {
  id: string;
  title: string;
  /** "youtube": nhúng iframe; "file": phát thẳng file trên máy qua API. */
  mode: "youtube" | "file";
  src: string;
  url?: string;
  /** Tên nguồn hiện dưới tên video, mặc định theo mode. */
  hint?: string;
  /** Trang Góc video để đặt câu hỏi về video này. */
  discussHref?: string;
}

export interface PanelSlide {
  id: string;
  title: string;
  embedUrl: string;
  viewUrl: string;
  editUrl?: string;
  approximate: boolean;
}

export interface PanelDoc {
  id: string;
  title: string;
  href: string | null;
  sizeMb: number | null;
}

interface Props {
  videos: PanelVideo[];
  slides: PanelSlide[];
  teacherDocs?: PanelDoc[];
  showTeacherTools?: boolean;
}

type Tab = "video" | "slide" | "tai-lieu";

export function LessonHocLieuPanel({ videos, slides, teacherDocs = [], showTeacherTools = false }: Props) {
  const tabs: Array<{ key: Tab; label: string; count: number; icon: React.ReactNode }> = [
    { key: "video" as const, label: "Video bài giảng", count: videos.length, icon: <Video className="w-4 h-4" /> },
    { key: "slide" as const, label: "Slide của thầy", count: slides.length, icon: <Presentation className="w-4 h-4" /> },
    ...(showTeacherTools
      ? [{ key: "tai-lieu" as const, label: "KHBD & slide gốc", count: teacherDocs.length, icon: <FileText className="w-4 h-4" /> }]
      : []),
  ].filter((t) => t.count > 0);

  const [tab, setTab] = useState<Tab | undefined>(tabs[0]?.key);
  const [videoIdx, setVideoIdx] = useState(0);
  const [slideIdx, setSlideIdx] = useState(0);

  if (tabs.length === 0) return null;

  const video = videos[videoIdx];
  const slide = slides[slideIdx];

  return (
    <section aria-labelledby="hoc-lieu-heading" className="rounded-xl border border-slate-200 bg-canvas overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 pt-4">
        <h2 id="hoc-lieu-heading" className="text-base font-bold text-ink flex items-center gap-2">
          <MonitorPlay className="w-4 h-4 text-ocean-600" />
          <span>Học liệu của bài</span>
        </h2>
        <div role="tablist" aria-label="Loại học liệu" className="flex flex-wrap gap-1.5">
          {tabs.map((t) => (
            <button
              key={t.key}
              type="button"
              role="tab"
              aria-selected={tab === t.key}
              onClick={() => setTab(t.key)}
              className={`min-h-[36px] inline-flex items-center gap-1.5 px-3 rounded-full text-xs font-semibold border transition-colors ${
                tab === t.key
                  ? "bg-ocean-600 text-white border-ocean-600"
                  : "bg-surface text-ink border-slate-200 hover:border-ocean-300"
              }`}
            >
              {t.icon}
              <span>{t.label}</span>
              <span className={tab === t.key ? "text-white/80" : "text-ink-muted"}>{t.count}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="p-4 space-y-3">
        {tab === "video" && video && (
          <>
            <div className="aspect-video w-full rounded-lg overflow-hidden bg-slate-900">
              {video.mode === "youtube" ? (
                <iframe
                  key={video.id}
                  src={video.src}
                  title={video.title}
                  className="w-full h-full"
                  allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                  allowFullScreen
                  loading="lazy"
                />
              ) : (
                <video key={video.id} src={video.src} controls preload="metadata" className="w-full h-full" />
              )}
            </div>
            <ItemPicker
              items={videos.map((v) => ({
                id: v.id,
                label: v.title,
                hint: v.hint ?? (v.mode === "youtube" ? "YouTube" : "Video trên máy"),
              }))}
              active={videoIdx}
              onPick={setVideoIdx}
            />
            {video.discussHref && (
              <Link
                href={video.discussHref}
                className="inline-flex items-center gap-1.5 min-h-[44px] text-sm font-semibold text-ocean-700 hover:underline"
              >
                <MessagesSquare className="w-4 h-4" /> Đặt câu hỏi về video này
              </Link>
            )}
          </>
        )}

        {tab === "slide" && slide && (
          <>
            <div className="aspect-video w-full rounded-lg overflow-hidden bg-slate-100 border border-slate-200">
              <iframe
                key={slide.id}
                src={slide.embedUrl}
                title={slide.title}
                className="w-full h-full"
                allow="fullscreen"
                allowFullScreen
                loading="lazy"
              />
            </div>
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <a
                href={slide.viewUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-semibold text-ocean-700 hover:underline"
              >
                <ExternalLink className="w-3.5 h-3.5" /> Mở toàn màn hình trên Canva
              </a>
              {showTeacherTools && slide.editUrl && (
                <a
                  href={slide.editUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-semibold text-ocean-700 hover:underline"
                >
                  <ExternalLink className="w-3.5 h-3.5" /> Sửa trên Canva
                </a>
              )}
              {showTeacherTools && slide.approximate && (
                <span className="px-2 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-800">
                  Ghép theo số bài, thầy kiểm tra lại
                </span>
              )}
            </div>
            {showTeacherTools && (
              <p className="text-xs text-ink-muted">
                Nếu khung trống hoặc đòi đăng nhập: trong Canva chọn Chia sẻ → Ai có liên kết đều xem được.
              </p>
            )}
            <ItemPicker
              items={slides.map((s) => ({ id: s.id, label: s.title, hint: "Canva" }))}
              active={slideIdx}
              onPick={setSlideIdx}
            />
          </>
        )}

        {tab === "tai-lieu" && (
          <ul className="divide-y divide-slate-200 rounded-lg border border-slate-200 bg-surface">
            {teacherDocs.map((d) => (
              <li key={d.id} className="flex items-center justify-between gap-3 px-3 py-2.5 text-sm">
                <span className="text-ink">{d.title}</span>
                {d.href ? (
                  <a href={d.href} className="shrink-0 text-xs font-semibold text-ocean-700 hover:underline">
                    Tải về{d.sizeMb !== null ? ` (${d.sizeMb} MB)` : ""}
                  </a>
                ) : (
                  <span className="shrink-0 text-xs text-ink-muted">Chỉ mở được trên máy của thầy</span>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

function ItemPicker({
  items,
  active,
  onPick,
}: {
  items: Array<{ id: string; label: string; hint: string }>;
  active: number;
  onPick: (i: number) => void;
}) {
  if (items.length < 2) {
    return items[0] ? <p className="text-sm font-semibold text-ink">{items[0].label}</p> : null;
  }
  return (
    <div className="flex flex-wrap gap-2">
      {items.map((it, i) => (
        <button
          key={it.id}
          type="button"
          onClick={() => onPick(i)}
          aria-pressed={i === active}
          className={`text-left max-w-full px-3 py-2 rounded-lg border text-xs transition-colors ${
            i === active ? "border-ocean-500 bg-ocean-50 text-ink" : "border-slate-200 bg-surface text-ink-muted hover:border-ocean-300"
          }`}
        >
          <span className="font-semibold block truncate">{it.label}</span>
          <span className="text-[11px] opacity-80">{it.hint}</span>
        </button>
      ))}
    </div>
  );
}
