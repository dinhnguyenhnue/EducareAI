"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Brain, CheckCircle2, Clock, ExternalLink, Eye, EyeOff, MessagesSquare } from "lucide-react";
import { ErrorState, OceanButton, Skeleton, useToast } from "@/components/ui";
import { embedAt, formatTimestamp } from "@/lib/video-corner";
import {
  FIELD,
  LessonPicker,
  Pill,
  ROLE_LABEL,
  VideoCover,
  VideoPills,
  api,
  formatWhen,
  type LessonOption,
  type VideoItem,
} from "./shared";

interface Answer {
  id: string;
  body: string;
  hidden: boolean;
  authorName: string;
  authorRole: string;
  createdAt: string;
}
interface Question extends Answer {
  kind: string;
  atSeconds: number | null;
  acceptedAnswerId: string | null;
  canAccept: boolean;
  answers: Answer[];
}
interface Detail {
  canModerate: boolean;
  canDiscuss: boolean;
  video: VideoItem;
  questions: Question[];
}

export function VideoDetail({ videoId, basePath, lessons }: { videoId: string; basePath: string; lessons: LessonOption[] }) {
  const [data, setData] = useState<Detail | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [seek, setSeek] = useState<{ at: number; n: number } | null>(null);
  const playerRef = useRef<HTMLDivElement | null>(null);

  const load = useCallback(async () => {
    try {
      setData(await api(`/api/video/${encodeURIComponent(videoId)}`));
      setError(null);
    } catch (e) {
      setError((e as Error).message);
    }
  }, [videoId]);
  useEffect(() => {
    void load();
  }, [load]);

  const replaceQuestion = (q: Question) =>
    setData((d) => d && { ...d, questions: d.questions.map((x) => (x.id === q.id ? q : x)) });

  const back = (
    <Link href={basePath} className="inline-flex items-center gap-1.5 min-h-[44px] text-sm font-semibold text-ocean-deep hover:underline">
      <ArrowLeft className="w-4 h-4" /> Góc video Tin học
    </Link>
  );

  if (error) {
    return (
      <div className="space-y-4">
        {back}
        <ErrorState title="Chưa mở được video" message={error} action={<OceanButton variant="secondary" size="sm" onClick={load}>Thử lại</OceanButton>} />
      </div>
    );
  }
  if (!data) {
    return (
      <div className="space-y-4" aria-busy="true">
        {back}
        <Skeleton className="aspect-video w-full max-w-4xl rounded-panel" />
      </div>
    );
  }

  const { video, questions, canModerate, canDiscuss } = data;
  const challenges = questions.filter((q) => q.kind === "CHALLENGE");
  const discussions = questions.filter((q) => q.kind !== "CHALLENGE");
  const canSeek = Boolean(video.embedUrl) && video.provider !== "DRIVE";
  const onSeek = (at: number) => {
    setSeek((s) => ({ at, n: (s?.n ?? 0) + 1 }));
    playerRef.current?.scrollIntoView({ block: "center" });
  };
  const listProps = { canDiscuss, canModerate, onSeek: canSeek ? onSeek : undefined, onChange: replaceQuestion };

  return (
    <div className="space-y-6">
      {back}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-7 space-y-4 min-w-0">
          <div ref={playerRef} className="relative aspect-video w-full overflow-hidden rounded-panel bg-slate-900">
            {video.embedUrl && !seek && video.provider !== "DRIVE" ? (
              <button
                type="button"
                onClick={() => setSeek({ at: 0, n: 1 })}
                aria-label={`Phát video: ${video.title}`}
                className="absolute inset-0 h-full w-full text-left focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-white"
              >
                <VideoCover video={video} large />
              </button>
            ) : video.embedUrl ? (
              <iframe
                key={seek?.n ?? 0}
                src={embedAt(video.provider, video.embedUrl, seek?.at ?? null)}
                title={video.title}
                className="w-full h-full"
                referrerPolicy="strict-origin-when-cross-origin"
                allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                allowFullScreen
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center gap-3 p-6 text-center text-white">
                <p className="text-sm">Trang này không cho xem video ngay tại đây.</p>
                <a
                  href={video.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 min-h-[44px] px-4 rounded-button bg-ocean-600 font-semibold"
                >
                  <ExternalLink className="w-4 h-4" /> Mở video ở tab mới
                </a>
              </div>
            )}
          </div>
          <div className="space-y-2">
            <h1 className="text-fluid-h1 font-bold text-ink">{video.title}</h1>
            <div className="flex flex-wrap items-center gap-2">
              <VideoPills video={video} />
              <span className="text-sm text-ink-muted">
                {video.authorName} ({ROLE_LABEL[video.authorRole] ?? video.authorRole}), {formatWhen(video.createdAt)}
              </span>
            </div>
            {video.lessonLabel && <p className="text-sm font-semibold text-ink">{video.lessonLabel}</p>}
            {video.description && <p className="text-sm text-ink whitespace-pre-line break-words">{video.description}</p>}
            {video.reviewNote && (
              <p className="text-sm text-ink">
                <strong>Lời nhắn của thầy cô:</strong> {video.reviewNote}
              </p>
            )}
            <a
              href={video.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-ocean-deep hover:underline"
            >
              <ExternalLink className="w-4 h-4" /> Mở link gốc
            </a>
          </div>
          {canModerate && <ModeratorPanel key={`${video.sgkSlug}-${video.gradeLevel}`} video={video} lessons={lessons} onSaved={load} />}
        </div>

        <div className="xl:col-span-5 space-y-6 min-w-0">
          {canDiscuss ? (
            <AskForm
              videoId={video.id}
              onCreated={(q) => setData((d) => d && { ...d, questions: [q, ...d.questions] })}
            />
          ) : (
            <p className="rounded-panel border border-border bg-surface p-4 text-sm text-ink-muted">
              Video được duyệt rồi mọi người mới đặt câu hỏi và trao đổi được.
            </p>
          )}
          <QuestionSection
            title="Câu hỏi hóc búa"
            icon={<Brain className="w-5 h-5 text-ocean-600" />}
            empty="Chưa có câu hỏi hóc búa nào."
            questions={challenges}
            {...listProps}
          />
          <QuestionSection
            title="Trao đổi"
            icon={<MessagesSquare className="w-5 h-5 text-ocean-600" />}
            empty="Chưa có trao đổi nào."
            questions={discussions}
            {...listProps}
          />
        </div>
      </div>
    </div>
  );
}

function ModeratorPanel({ video, lessons, onSaved }: { video: VideoItem; lessons: LessonOption[]; onSaved: () => Promise<void> }) {
  const { pushToast } = useToast();
  const [place, setPlace] = useState({ grade: video.gradeLevel, slug: video.sgkSlug });
  const [resource, setResource] = useState(video.isLearningResource);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);

  const save = async (body: Record<string, unknown>, done: string) => {
    setBusy(true);
    try {
      await api(`/api/video/${video.id}`, "PATCH", body);
      await onSaved();
      pushToast({ variant: "success", title: done });
    } catch (e) {
      pushToast({ variant: "error", title: "Chưa lưu được", description: (e as Error).message });
    } finally {
      setBusy(false);
    }
  };

  return (
    <section aria-label="Dành cho giáo viên" className="rounded-panel border border-border bg-surface p-4 sm:p-5 space-y-4">
      <h2 className="text-base font-bold text-ink">Dành cho giáo viên</h2>
      {video.status === "PENDING" ? (
        <div className="space-y-3">
          <label className="block space-y-1 text-sm font-semibold text-ink">
            <span>Lời nhắn cho người gửi (không bắt buộc)</span>
            <input className={FIELD} maxLength={300} value={note} onChange={(e) => setNote(e.target.value)} />
          </label>
          <div className="flex flex-wrap gap-2">
            <OceanButton disabled={busy} onClick={() => save({ status: "APPROVED", reviewNote: note }, "Đã duyệt video")}>
              Duyệt video
            </OceanButton>
            <OceanButton variant="secondary" disabled={busy} onClick={() => save({ status: "REJECTED", reviewNote: note }, "Đã trả lại video")}>
              Không duyệt
            </OceanButton>
          </div>
        </div>
      ) : (
        <OceanButton
          variant="secondary"
          disabled={busy}
          icon={video.status === "APPROVED" ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          onClick={() =>
            video.status === "APPROVED" ? save({ status: "HIDDEN" }, "Đã ẩn video") : save({ status: "APPROVED" }, "Đã hiện video")
          }
        >
          {video.status === "APPROVED" ? "Ẩn video" : "Duyệt và hiện video"}
        </OceanButton>
      )}
      <LessonPicker
        lessons={lessons}
        grade={place.grade}
        slug={place.slug}
        onChange={(p) => {
          setPlace(p);
          setResource(Boolean(p.slug && video.embedUrl));
        }}
      />
      <label className="flex items-start gap-2.5 text-sm text-ink">
        <input
          type="checkbox"
          className="mt-0.5 h-5 w-5 accent-ocean-600"
          checked={resource}
          disabled={!place.slug || !video.embedUrl}
          onChange={(e) => setResource(e.target.checked)}
        />
        <span>
          Dùng làm học liệu: hiện trong bài SGK của học sinh và Kho học liệu
          {!video.embedUrl
            ? " (chỉ dùng được với YouTube, Google Drive, Vimeo)"
            : !place.slug
              ? " (cần chọn bài trước)"
              : ""}
        </span>
      </label>
      <OceanButton
        variant="soft"
        disabled={busy}
        onClick={() =>
          save({ gradeLevel: place.grade, sgkSlug: place.slug, isLearningResource: resource }, "Đã lưu bài và học liệu")
        }
      >
        Lưu bài và học liệu
      </OceanButton>
    </section>
  );
}

function AskForm({ videoId, onCreated }: { videoId: string; onCreated: (q: Question) => void }) {
  const [kind, setKind] = useState<"CHALLENGE" | "DISCUSSION">("CHALLENGE");
  const [body, setBody] = useState("");
  const [at, setAt] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const { question } = await api<{ question: Question }>(`/api/video/${videoId}/cau-hoi`, "POST", { kind, body, at });
      onCreated(question);
      setBody("");
      setAt("");
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="rounded-panel border border-border bg-surface p-4 sm:p-5 space-y-3">
      <div role="group" aria-label="Loại bài viết" className="grid grid-cols-2 gap-2">
        {(
          [
            ["CHALLENGE", "Câu hỏi hóc búa"],
            ["DISCUSSION", "Trao đổi"],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            aria-pressed={kind === key}
            onClick={() => setKind(key)}
            className={`min-h-[44px] rounded-button border text-sm font-semibold transition-colors ${
              kind === key ? "bg-ocean-light border-ocean-600 text-ocean-deep" : "bg-surface border-border text-ink-muted"
            }`}
          >
            {label}
          </button>
        ))}
      </div>
      <label className="block">
        <span className="sr-only">Nội dung</span>
        <textarea
          className={FIELD}
          rows={3}
          required
          maxLength={2000}
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder={
            kind === "CHALLENGE"
              ? "Ví dụ: Vì sao vòng lặp trong video chạy 5 lần mà biến đếm lại bằng 6?"
              : "Điều em thấy hay, chưa hiểu, hoặc muốn hỏi thêm"
          }
        />
      </label>
      {error && (
        <p role="alert" className="text-sm font-semibold text-status-danger">
          {error}
        </p>
      )}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <label className="flex items-center gap-2 text-sm text-ink-muted">
          <Clock className="w-4 h-4" /> Ở phút
          <input className={`${FIELD} !w-24`} value={at} onChange={(e) => setAt(e.target.value)} placeholder="2:15" />
        </label>
        <OceanButton type="submit" loading={busy}>
          {kind === "CHALLENGE" ? "Đặt câu hỏi" : "Gửi"}
        </OceanButton>
      </div>
    </form>
  );
}

interface ListProps {
  canDiscuss: boolean;
  canModerate: boolean;
  onSeek?: (at: number) => void;
  onChange: (q: Question) => void;
}

function QuestionSection({
  title,
  icon,
  empty,
  questions,
  ...props
}: ListProps & { title: string; icon: React.ReactNode; empty: string; questions: Question[] }) {
  return (
    <section className="space-y-3">
      <h2 className="flex items-center gap-2 text-lg font-bold text-ink">
        {icon} {title} ({questions.length})
      </h2>
      {questions.length === 0 ? (
        <p className="text-sm text-ink-muted">{empty}</p>
      ) : (
        <ul className="space-y-3">
          {questions.map((q) => (
            <QuestionCard key={q.id} question={q} {...props} />
          ))}
        </ul>
      )}
    </section>
  );
}

function Byline({ item }: { item: Answer }) {
  return (
    <span className="text-sm text-ink-muted">
      <strong className="text-ink">{item.authorName}</strong> ({ROLE_LABEL[item.authorRole] ?? item.authorRole}),{" "}
      {formatWhen(item.createdAt)}
    </span>
  );
}

function QuestionCard({ question: q, canDiscuss, canModerate, onSeek, onChange }: ListProps & { question: Question }) {
  const { pushToast } = useToast();
  const [reply, setReply] = useState("");
  const [busy, setBusy] = useState(false);
  const isChallenge = q.kind === "CHALLENGE";

  const send = async (method: "POST" | "PATCH", body: Record<string, unknown>) => {
    setBusy(true);
    try {
      const r = await api<{ question: Question }>(`/api/video/cau-hoi/${q.id}`, method, body);
      onChange(r.question);
      return true;
    } catch (e) {
      pushToast({ variant: "error", title: "Chưa gửi được", description: (e as Error).message });
      return false;
    } finally {
      setBusy(false);
    }
  };

  const action = "min-h-[44px] text-sm font-semibold text-ocean-deep hover:underline disabled:opacity-50";
  // Lời giải được chọn đưa lên đầu.
  const answers = [...q.answers].sort((a, b) => Number(b.id === q.acceptedAnswerId) - Number(a.id === q.acceptedAnswerId));

  return (
    <li className="rounded-panel border border-border bg-surface p-4 space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        {isChallenge &&
          (q.acceptedAnswerId ? (
            <Pill className="border-status-success-border bg-status-success-soft text-status-success">Đã có lời giải</Pill>
          ) : (
            <Pill className="border-status-warning-border bg-status-warning-soft text-status-warning">Chưa giải</Pill>
          ))}
        {q.hidden && <Pill>Đang ẩn</Pill>}
        <Byline item={q} />
      </div>
      <p className="text-base text-ink whitespace-pre-line break-words">
        {q.atSeconds !== null &&
          (onSeek ? (
            <button
              type="button"
              onClick={() => onSeek(q.atSeconds!)}
              aria-label={`Xem video từ ${formatTimestamp(q.atSeconds)}`}
              className="mr-2 font-bold text-ocean-deep underline tabular-nums"
            >
              {formatTimestamp(q.atSeconds)}
            </button>
          ) : (
            <span className="mr-2 font-bold tabular-nums">{formatTimestamp(q.atSeconds)}</span>
          ))}
        {q.body}
      </p>
      {canModerate && (
        <button type="button" disabled={busy} className={action} onClick={() => send("PATCH", { hidden: !q.hidden })}>
          {q.hidden ? "Hiện lại câu hỏi" : "Ẩn câu hỏi"}
        </button>
      )}

      {answers.length > 0 && (
        <ul className="space-y-3 border-t border-border pt-3">
          {answers.map((a) => {
            const accepted = a.id === q.acceptedAnswerId;
            return (
              <li
                key={a.id}
                className={accepted ? "rounded-button border border-status-success-border bg-status-success-soft p-3" : "px-3"}
              >
                {accepted && (
                  <p className="mb-1 flex items-center gap-1.5 text-sm font-bold text-status-success">
                    <CheckCircle2 className="w-4 h-4" /> Lời giải được chọn
                  </p>
                )}
                <Byline item={a} />
                <p className="text-sm text-ink whitespace-pre-line break-words">{a.body}</p>
                <div className="flex flex-wrap gap-x-4">
                  {isChallenge && q.canAccept && !a.hidden && (
                    <button
                      type="button"
                      disabled={busy}
                      className={action}
                      onClick={() => send("PATCH", { acceptedAnswerId: accepted ? null : a.id })}
                    >
                      {accepted ? "Bỏ chọn" : "Chọn làm lời giải"}
                    </button>
                  )}
                  {canModerate && (
                    <button
                      type="button"
                      disabled={busy}
                      className={action}
                      onClick={() => send("PATCH", { hidden: !a.hidden, answerId: a.id })}
                    >
                      {a.hidden ? "Hiện lại" : "Ẩn"}
                    </button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {canDiscuss && (!q.hidden || canModerate) && (
        <form
          className="flex items-end gap-2"
          onSubmit={async (e) => {
            e.preventDefault();
            if (await send("POST", { body: reply })) setReply("");
          }}
        >
          <label className="flex-1 min-w-0">
            <span className="sr-only">{isChallenge ? "Lời giải của bạn" : "Trả lời"}</span>
            <textarea
              className={FIELD}
              rows={1}
              required
              maxLength={2000}
              value={reply}
              onChange={(e) => setReply(e.target.value)}
              placeholder={isChallenge ? "Viết lời giải của bạn" : "Viết trả lời"}
            />
          </label>
          <OceanButton type="submit" variant="soft" loading={busy}>
            Gửi
          </OceanButton>
        </form>
      )}
    </li>
  );
}
