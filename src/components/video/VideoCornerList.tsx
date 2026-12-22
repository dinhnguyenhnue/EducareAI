"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Brain, Library, MessagesSquare, PlayCircle, Plus, Search } from "lucide-react";
import { EmptyState, ErrorState, Modal, OceanButton, PageHeader, Skeleton, useToast } from "@/components/ui";
import { PROVIDER_LABEL } from "@/lib/video-corner";
import { FIELD, GRADES, LessonPicker, VideoPills, api, type LessonOption, type VideoItem } from "./shared";

type ListItem = VideoItem & { questionCount: number; openChallenges: number };
type Filter = "tat-ca" | "cau-hoi" | "hoc-lieu" | "cho-duyet";

const norm = (s: string) =>
  s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/gi, "d").toLowerCase();

export function VideoCornerList({ basePath, lessons }: { basePath: string; lessons: LessonOption[] }) {
  const router = useRouter();
  const { pushToast } = useToast();
  const [data, setData] = useState<{ canPost: boolean; canModerate: boolean; videos: ListItem[] } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [grade, setGrade] = useState("");
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("tat-ca");
  const [adding, setAdding] = useState(false);
  const [importing, setImporting] = useState(false);

  const load = useCallback(async () => {
    try {
      setData(await api("/api/video"));
      setError(null);
    } catch (e) {
      setError((e as Error).message);
    }
  }, []);
  useEffect(() => {
    void load();
  }, [load]);

  const importCatalog = async () => {
    setImporting(true);
    try {
      const r = await api<{ added: number; found: number }>("/api/video/nhap-kho", "POST");
      pushToast({
        variant: "success",
        title: r.added > 0 ? `Đã thêm ${r.added} video từ Kho học liệu` : "Các video trong kho đã có ở đây rồi",
      });
      await load();
    } catch (e) {
      pushToast({ variant: "error", title: "Chưa nhập được video", description: (e as Error).message });
    } finally {
      setImporting(false);
    }
  };

  const videos = data?.videos ?? [];
  const pending = videos.filter((v) => v.status === "PENDING").length;
  const shown = videos.filter(
    (v) =>
      (!grade || v.gradeLevel === Number(grade)) &&
      (!query.trim() || norm(`${v.title} ${v.lessonLabel ?? ""}`).includes(norm(query.trim()))) &&
      (filter === "tat-ca" ||
        (filter === "cau-hoi" && v.openChallenges > 0) ||
        (filter === "hoc-lieu" && v.isLearningResource) ||
        (filter === "cho-duyet" && v.status === "PENDING"))
  );

  const filters: Array<[Filter, string]> = [
    ["tat-ca", "Tất cả"],
    ["cau-hoi", "Có câu hỏi chưa giải"],
    ["hoc-lieu", "Học liệu"],
    ...(pending > 0 ? ([["cho-duyet", `Chờ duyệt (${pending})`]] as Array<[Filter, string]>) : []),
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Góc video Tin học"
        description="Xem video Tin học, đặt câu hỏi hóc búa và cùng nhau tìm lời giải."
        tone="community"
        actions={
          <>
            {data?.canModerate && (
              <OceanButton variant="secondary" loading={importing} icon={<Library className="w-4 h-4" />} onClick={importCatalog}>
                Lấy video từ Kho học liệu
              </OceanButton>
            )}
            {data?.canPost && (
              <OceanButton icon={<Plus className="w-4 h-4" />} onClick={() => setAdding(true)}>
                Đăng video
              </OceanButton>
            )}
          </>
        }
      />

      <div className="flex flex-col lg:flex-row lg:items-center gap-3">
        <label className="relative flex-1 min-w-0">
          <span className="sr-only">Tìm video</span>
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted" />
          <input
            className={`${FIELD} pl-9`}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm theo tên video hoặc tên bài"
          />
        </label>
        <select aria-label="Lọc theo lớp" className={`${FIELD} lg:w-36`} value={grade} onChange={(e) => setGrade(e.target.value)}>
          <option value="">Mọi lớp</option>
          {GRADES.map((g) => (
            <option key={g} value={g}>
              Lớp {g}
            </option>
          ))}
        </select>
        <div role="group" aria-label="Lọc video" className="flex flex-wrap gap-2">
          {filters.map(([key, label]) => (
            <button
              key={key}
              type="button"
              aria-pressed={filter === key}
              onClick={() => setFilter(key)}
              className={`min-h-[44px] px-3.5 rounded-button border text-sm font-semibold transition-colors ${
                filter === key
                  ? "bg-ocean-600 border-ocean-600 text-white"
                  : "bg-surface border-border text-ink hover:border-border-strong"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {error ? (
        <ErrorState title="Chưa tải được Góc video" message={error} action={<OceanButton variant="secondary" size="sm" onClick={load}>Thử lại</OceanButton>} />
      ) : !data ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5" aria-busy="true">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-64 rounded-panel" />
          ))}
        </div>
      ) : shown.length === 0 ? (
        <EmptyState
          tone="community"
          icon={<PlayCircle className="w-6 h-6" />}
          title={videos.length === 0 ? "Chưa có video nào" : "Không có video nào khớp bộ lọc"}
          description={
            videos.length > 0
              ? "Thử bỏ bớt bộ lọc hoặc tìm bằng từ khác."
              : data.canPost
                ? "Dán link YouTube, Google Drive hoặc Vimeo để đăng video đầu tiên."
                : "Khi thầy cô đăng video, video sẽ hiện ở đây."
          }
        />
      ) : (
        <ul className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
          {shown.map((v) => (
            <li key={v.id}>
              <Link
                href={`${basePath}?video=${v.id}`}
                className="group flex h-full flex-col overflow-hidden rounded-panel border border-border bg-surface shadow-1 transition-shadow hover:shadow-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ocean-600"
              >
                <div className="relative aspect-video bg-slate-900 flex items-center justify-center text-white">
                  <PlayCircle className="w-10 h-10 opacity-80" aria-hidden="true" />
                  {v.provider === "YOUTUBE" && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={`https://i.ytimg.com/vi/${v.externalId}/mqdefault.jpg`}
                      alt=""
                      loading="lazy"
                      onError={(e) => {
                        e.currentTarget.style.display = "none";
                      }}
                      className="absolute inset-0 w-full h-full object-cover"
                    />
                  )}
                  <span className="absolute bottom-2 right-2 rounded bg-slate-900/85 px-1.5 py-0.5 text-xs font-semibold">
                    {PROVIDER_LABEL[v.provider] ?? v.provider}
                  </span>
                </div>
                <div className="flex flex-1 flex-col gap-2 p-4">
                  <h2 className="text-base font-bold text-ink line-clamp-2 group-hover:text-ocean-deep">{v.title}</h2>
                  {v.lessonLabel && <p className="text-sm text-ink-muted line-clamp-2">{v.lessonLabel}</p>}
                  <div className="flex flex-wrap gap-1.5">
                    <VideoPills video={v} />
                  </div>
                  <div className="mt-auto pt-2 flex flex-wrap items-center justify-between gap-2 text-sm text-ink-muted">
                    <span className="truncate">{v.authorName}</span>
                    {v.openChallenges > 0 ? (
                      <span className="inline-flex items-center gap-1 font-semibold text-ocean-deep">
                        <Brain className="w-4 h-4" /> {v.openChallenges} câu hóc búa chưa giải
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1">
                        <MessagesSquare className="w-4 h-4" /> {v.questionCount} câu hỏi
                      </span>
                    )}
                  </div>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}

      <AddVideoModal
        open={adding}
        onClose={() => setAdding(false)}
        lessons={lessons}
        canModerate={Boolean(data?.canModerate)}
        onOpenVideo={(id) => router.push(`${basePath}?video=${id}`)}
      />
    </div>
  );
}

function AddVideoModal({
  open,
  onClose,
  lessons,
  canModerate,
  onOpenVideo,
}: {
  open: boolean;
  onClose: () => void;
  lessons: LessonOption[];
  canModerate: boolean;
  onOpenVideo: (id: string) => void;
}) {
  const { pushToast } = useToast();
  const [url, setUrl] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [place, setPlace] = useState<{ grade: number | null; slug: string | null }>({ grade: null, slug: null });
  const [asResource, setAsResource] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<{ text: string; existingId?: string } | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const { video } = await api<{ video: VideoItem }>("/api/video", "POST", {
        url,
        title,
        description,
        gradeLevel: place.grade,
        sgkSlug: place.slug,
        isLearningResource: canModerate && asResource && Boolean(place.slug),
      });
      pushToast({
        variant: "success",
        title: canModerate ? "Đã đăng video" : "Đã gửi video, chờ thầy cô duyệt",
      });
      onOpenVideo(video.id);
    } catch (err) {
      const e2 = err as Error & { data?: { existingId?: string } };
      setError({ text: e2.message, existingId: e2.data?.existingId });
      setSaving(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="Đăng video Tin học" maxWidth="max-w-xl">
      <form onSubmit={submit} className="space-y-4">
        <label className="block space-y-1 text-sm font-semibold text-ink">
          <span>Link video</span>
          <input
            className={FIELD}
            required
            inputMode="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://www.youtube.com/watch?v=..."
          />
          <span className="block text-xs font-normal text-ink-muted">
            YouTube, Google Drive và Vimeo xem được ngay tại đây; link khác mở ở tab mới. Video Google Drive cần bật
            “Bất kỳ ai có đường liên kết”.
          </span>
        </label>
        <label className="block space-y-1 text-sm font-semibold text-ink">
          <span>Tên video</span>
          <input className={FIELD} required maxLength={160} value={title} onChange={(e) => setTitle(e.target.value)} />
        </label>
        <LessonPicker lessons={lessons} grade={place.grade} slug={place.slug} onChange={setPlace} />
        <label className="block space-y-1 text-sm font-semibold text-ink">
          <span>Mô tả (không bắt buộc)</span>
          <textarea
            className={FIELD}
            rows={3}
            maxLength={1000}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </label>
        {canModerate && place.slug && (
          <label className="flex items-start gap-2.5 text-sm text-ink">
            <input
              type="checkbox"
              className="mt-0.5 h-5 w-5 accent-ocean-600"
              checked={asResource}
              onChange={(e) => setAsResource(e.target.checked)}
            />
            <span>Dùng làm học liệu: hiện video ngay trong bài SGK này của học sinh</span>
          </label>
        )}
        {error && (
          <p role="alert" className="text-sm font-semibold text-status-danger">
            {error.text}{" "}
            {error.existingId && (
              <button type="button" className="underline" onClick={() => onOpenVideo(error.existingId!)}>
                Mở video đó
              </button>
            )}
          </p>
        )}
        <div className="flex justify-end gap-2">
          <OceanButton type="button" variant="secondary" onClick={onClose}>
            Huỷ
          </OceanButton>
          <OceanButton type="submit" loading={saving}>
            {canModerate ? "Đăng video" : "Gửi thầy cô duyệt"}
          </OceanButton>
        </div>
      </form>
    </Modal>
  );
}
