"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  MessageSquarePlus,
  RefreshCw,
  Send,
  Lock,
  CheckCircle2,
  RotateCcw,
  EyeOff,
  Eye,
  ArrowLeft,
  BookOpen,
} from "lucide-react";
import { EmptyState, Modal, OceanButton, PageHeader, useToast } from "@/components/ui";
import { cn } from "@/lib/utils";

/** Bộ khung hỏi đáp dùng chung cho 4 cổng (docs/MESSAGING_PLAN.md). */

type Portal = "student" | "teacher" | "parent" | "admin";

interface ConversationSummary {
  id: string;
  kind: string;
  subject: string;
  status: string;
  lastMessageAt: string;
  student: { id: string; fullName: string; className: string | null };
  assignment: { id: string; title: string } | null;
  participants: { userId: string; role: string; fullName: string }[];
  isParticipant: boolean;
  unread: number;
  lastMessage: { preview: string; fromMe: boolean; createdAt: string } | null;
}

interface ThreadMessage {
  id: string;
  senderId: string;
  senderName: string;
  senderRole: string;
  body: string;
  hidden: boolean;
  hiddenReason: string | null;
  fromMe: boolean;
  createdAt: string;
}

interface ThreadDetail {
  id: string;
  subject: string;
  status: string;
  kind: string;
  student: { id: string; fullName: string; className: string | null };
  assignment: { id: string; title: string; dueAt: string } | null;
  participants: { userId: string; role: string; fullName: string }[];
  isParticipant: boolean;
  canPost: boolean;
  canModerate: boolean;
}

interface Contact {
  key: string;
  userId: string;
  fullName: string;
  role: string;
  relation: string;
  studentId: string;
  studentName: string;
  className: string | null;
  assignments: { id: string; title: string }[];
}

const POLL_MS = 30_000;

const PORTAL_COPY: Record<Portal, { title: string; description: string; emptyHint: string; newLabel: string }> = {
  student: {
    title: "Hỏi thầy cô",
    description: "Hỏi giáo viên chủ nhiệm hoặc giáo viên bộ môn về bài tập, bài học. Thầy cô sẽ trả lời ngay tại đây.",
    emptyHint: "Em chưa có câu hỏi nào. Bấm \"Đặt câu hỏi\" để hỏi thầy cô về một bài tập.",
    newLabel: "Đặt câu hỏi",
  },
  teacher: {
    title: "Hỏi đáp",
    description: "Trả lời câu hỏi của học sinh và trao đổi với phụ huynh các lớp thầy cô phụ trách.",
    emptyHint: "Chưa có cuộc trao đổi nào với học sinh hoặc phụ huynh.",
    newLabel: "Nhắn mới",
  },
  parent: {
    title: "Nhắn giáo viên",
    description: "Trao đổi với giáo viên chủ nhiệm và giáo viên bộ môn về việc học của con.",
    emptyHint: "Chưa có cuộc trao đổi nào. Bấm \"Nhắn giáo viên\" để bắt đầu.",
    newLabel: "Nhắn giáo viên",
  },
  admin: {
    title: "Giám sát hỏi đáp",
    description: "Theo dõi toàn bộ trao đổi giữa học sinh, phụ huynh và giáo viên; ẩn tin vi phạm hoặc khoá cuộc trao đổi khi cần.",
    emptyHint: "Chưa có cuộc trao đổi nào trong hệ thống.",
    newLabel: "",
  },
};

const ROLE_LABEL: Record<string, string> = {
  STUDENT: "Học sinh",
  PARENT: "Phụ huynh",
  TEACHER: "Giáo viên",
  ADMIN: "Quản lý",
};

const STATUS_LABEL: Record<string, { text: string; className: string }> = {
  OPEN: { text: "Đang trao đổi", className: "bg-ocean-light/80 text-ocean-deep" },
  RESOLVED: { text: "Đã giải quyết", className: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200" },
  LOCKED: { text: "Đã khoá", className: "bg-surface-muted text-ink-muted" },
};

function formatTime(iso: string): string {
  const d = new Date(iso);
  const now = new Date();
  const sameDay = d.toDateString() === now.toDateString();
  return sameDay
    ? d.toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" })
    : d.toLocaleDateString("vi-VN", { day: "2-digit", month: "2-digit" }) +
        " " +
        d.toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" });
}

function StatusPill({ status }: { status: string }) {
  const s = STATUS_LABEL[status] ?? STATUS_LABEL.OPEN;
  return (
    <span className={cn("inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold", s.className)}>
      {s.text}
    </span>
  );
}

async function readJson<T>(res: Response): Promise<T> {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error((data as { error?: string }).error || `Lỗi ${res.status}`);
  return data as T;
}

export function MessagingCenter({ portal }: { portal: Portal }) {
  const copy = PORTAL_COPY[portal];
  const { pushToast } = useToast();

  const [conversations, setConversations] = useState<ConversationSummary[] | null>(null);
  const [listError, setListError] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>("");
  const [activeId, setActiveId] = useState<string | null>(null);
  const [thread, setThread] = useState<{ detail: ThreadDetail; messages: ThreadMessage[] } | null>(null);
  const [threadLoading, setThreadLoading] = useState(false);
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const [composeOpen, setComposeOpen] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  const loadList = useCallback(async () => {
    try {
      const qs = statusFilter ? `?status=${statusFilter}` : "";
      const data = await readJson<{ conversations: ConversationSummary[] }>(
        await fetch(`/api/messages/conversations${qs}`, { cache: "no-store" })
      );
      setConversations(data.conversations);
      setListError(null);
    } catch (e) {
      setListError((e as Error).message);
      setConversations((prev) => prev ?? []);
    }
  }, [statusFilter]);

  const loadThread = useCallback(async (id: string, silent = false) => {
    if (!silent) setThreadLoading(true);
    try {
      const data = await readJson<{ conversation: ThreadDetail; messages: ThreadMessage[] }>(
        await fetch(`/api/messages/conversations/${id}`, { cache: "no-store" })
      );
      setThread({ detail: data.conversation, messages: data.messages });
      setConversations((prev) => prev?.map((c) => (c.id === id ? { ...c, unread: 0 } : c)) ?? prev);
    } catch (e) {
      if (!silent) pushToast({ variant: "error", title: "Không mở được cuộc trao đổi", description: (e as Error).message });
    } finally {
      if (!silent) setThreadLoading(false);
    }
  }, [pushToast]);

  useEffect(() => {
    void loadList();
  }, [loadList]);

  useEffect(() => {
    if (activeId) void loadThread(activeId);
    else setThread(null);
  }, [activeId, loadThread]);

  // Tự làm mới khi tab đang hiển thị; dừng hẳn khi tab ẩn (tránh polling vô ích).
  useEffect(() => {
    const tick = () => {
      if (document.visibilityState !== "visible") return;
      void loadList();
      if (activeId) void loadThread(activeId, true);
    };
    const timer = window.setInterval(tick, POLL_MS);
    return () => window.clearInterval(timer);
  }, [activeId, loadList, loadThread]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ block: "end" });
  }, [thread?.messages.length]);

  const totalUnread = useMemo(
    () => (conversations ?? []).reduce((sum, c) => sum + c.unread, 0),
    [conversations]
  );

  async function sendMessage() {
    if (!activeId || !draft.trim()) return;
    setSending(true);
    try {
      const data = await readJson<{ message: ThreadMessage }>(
        await fetch(`/api/messages/conversations/${activeId}`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ body: draft }),
        })
      );
      setDraft("");
      setThread((prev) => (prev ? { ...prev, messages: [...prev.messages, data.message] } : prev));
      void loadList();
      if (thread?.detail.status === "RESOLVED") void loadThread(activeId, true);
    } catch (e) {
      pushToast({ variant: "error", title: "Chưa gửi được", description: (e as Error).message });
    } finally {
      setSending(false);
    }
  }

  async function patchConversation(body: Record<string, unknown>, okTitle: string) {
    if (!activeId) return;
    try {
      await readJson(
        await fetch(`/api/messages/conversations/${activeId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        })
      );
      pushToast({ variant: "success", title: okTitle });
      void loadThread(activeId, true);
      void loadList();
    } catch (e) {
      pushToast({ variant: "error", title: "Không thực hiện được", description: (e as Error).message });
    }
  }

  const detail = thread?.detail;

  return (
    <div className="space-y-5">
      <PageHeader
        title={copy.title}
        description={copy.description}
        tone="community"
        badge={totalUnread > 0 ? `${totalUnread} tin chưa đọc` : undefined}
        actions={
          portal !== "admin" ? (
            <OceanButton onClick={() => setComposeOpen(true)} id="messaging-new-conversation">
              <MessageSquarePlus className="w-4 h-4" aria-hidden="true" />
              {copy.newLabel}
            </OceanButton>
          ) : undefined
        }
      />

      <div className="grid gap-4 lg:grid-cols-[minmax(280px,360px)_1fr]">
        {/* Danh sách */}
        <section
          aria-label="Danh sách cuộc trao đổi"
          className={cn(
            "rounded-panel border border-border bg-surface shadow-1 flex flex-col min-h-[420px]",
            activeId && "hidden lg:flex"
          )}
        >
          <div className="flex items-center gap-2 border-b border-border p-3">
            <label htmlFor="messaging-status-filter" className="sr-only">
              Lọc theo trạng thái
            </label>
            <select
              id="messaging-status-filter"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="flex-1 rounded-sm border border-border bg-surface px-2 py-1.5 text-sm text-ink"
            >
              <option value="">Tất cả</option>
              <option value="OPEN">Đang trao đổi</option>
              <option value="RESOLVED">Đã giải quyết</option>
              <option value="LOCKED">Đã khoá</option>
            </select>
            <OceanButton variant="ghost" size="sm" onClick={() => void loadList()} aria-label="Làm mới">
              <RefreshCw className="w-4 h-4" aria-hidden="true" />
            </OceanButton>
          </div>

          {listError && (
            <p role="alert" className="m-3 rounded-sm bg-red-50 p-2 text-sm text-red-700 dark:bg-red-950/40 dark:text-red-200">
              {listError}
            </p>
          )}

          {conversations === null ? (
            <p className="p-4 text-sm text-ink-muted">Đang tải…</p>
          ) : conversations.length === 0 ? (
            <div className="p-3">
              <EmptyState title="Chưa có dữ liệu" description={copy.emptyHint} tone="community" />
            </div>
          ) : (
            <ul className="divide-y divide-border overflow-y-auto">
              {conversations.map((c) => {
                const others = c.participants.filter((p) => portal === "admin" || p.role !== roleForPortal(portal));
                return (
                  <li key={c.id}>
                    <button
                      type="button"
                      onClick={() => setActiveId(c.id)}
                      aria-current={c.id === activeId ? "true" : undefined}
                      className={cn(
                        "w-full text-left px-3 py-3 hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ocean-600",
                        c.id === activeId && "bg-ocean-light/50"
                      )}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className={cn("text-sm text-ink line-clamp-1", c.unread > 0 ? "font-bold" : "font-semibold")}>
                          {c.subject}
                        </span>
                        <span className="shrink-0 text-[11px] text-ink-muted">{formatTime(c.lastMessageAt)}</span>
                      </div>
                      <p className="mt-0.5 text-xs text-ink-muted line-clamp-1">
                        {others.map((p) => p.fullName).join(", ")} · HS {c.student.fullName}
                        {c.student.className ? ` (${c.student.className})` : ""}
                      </p>
                      {c.lastMessage && (
                        <p className="mt-1 text-xs text-ink-muted line-clamp-1">
                          {c.lastMessage.fromMe ? "Bạn: " : ""}
                          {c.lastMessage.preview}
                        </p>
                      )}
                      <div className="mt-1.5 flex items-center gap-2">
                        <StatusPill status={c.status} />
                        {c.unread > 0 && (
                          <span className="rounded-full bg-ocean-600 px-2 py-0.5 text-[11px] font-bold text-white">
                            {c.unread} mới
                          </span>
                        )}
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        {/* Khung hội thoại */}
        <section
          aria-label="Nội dung cuộc trao đổi"
          className={cn(
            "rounded-panel border border-border bg-surface shadow-1 flex flex-col min-h-[420px]",
            !activeId && "hidden lg:flex"
          )}
        >
          {!activeId ? (
            <div className="flex flex-1 items-center justify-center p-6">
              <EmptyState title="Chọn một cuộc trao đổi" description="Nội dung tin nhắn sẽ hiện ở đây." tone="community" />
            </div>
          ) : threadLoading && !thread ? (
            <p className="p-4 text-sm text-ink-muted">Đang tải…</p>
          ) : detail ? (
            <>
              <header className="border-b border-border p-3 sm:p-4">
                <div className="flex items-start gap-2">
                  <OceanButton
                    variant="ghost"
                    size="sm"
                    className="lg:hidden"
                    onClick={() => setActiveId(null)}
                    aria-label="Quay lại danh sách"
                  >
                    <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                  </OceanButton>
                  <div className="min-w-0 flex-1">
                    <h2 className="text-base font-bold text-ink">{detail.subject}</h2>
                    <p className="mt-0.5 text-xs text-ink-muted">
                      {detail.participants.map((p) => `${p.fullName} (${ROLE_LABEL[p.role] ?? p.role})`).join(" · ")}
                    </p>
                    <p className="mt-0.5 text-xs text-ink-muted">
                      Về học sinh: {detail.student.fullName}
                      {detail.student.className ? ` – lớp ${detail.student.className}` : ""}
                    </p>
                    {detail.assignment && (
                      <p className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-ocean-deep">
                        <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                        Bài tập: {detail.assignment.title}
                      </p>
                    )}
                  </div>
                  <StatusPill status={detail.status} />
                </div>
                <div className="mt-2 flex flex-wrap gap-2">
                  {detail.status === "OPEN" && (detail.isParticipant || detail.canModerate) && (
                    <OceanButton size="sm" variant="secondary" onClick={() => void patchConversation({ status: "RESOLVED" }, "Đã đánh dấu giải quyết")}>
                      <CheckCircle2 className="w-4 h-4" aria-hidden="true" /> Đã giải quyết
                    </OceanButton>
                  )}
                  {detail.status === "RESOLVED" && (detail.isParticipant || detail.canModerate) && (
                    <OceanButton size="sm" variant="secondary" onClick={() => void patchConversation({ status: "OPEN" }, "Đã mở lại")}>
                      <RotateCcw className="w-4 h-4" aria-hidden="true" /> Mở lại
                    </OceanButton>
                  )}
                  {detail.canModerate && detail.status !== "LOCKED" && (
                    <OceanButton size="sm" variant="danger" onClick={() => void patchConversation({ status: "LOCKED" }, "Đã khoá cuộc trao đổi")}>
                      <Lock className="w-4 h-4" aria-hidden="true" /> Khoá
                    </OceanButton>
                  )}
                  {detail.canModerate && detail.status === "LOCKED" && (
                    <OceanButton size="sm" variant="secondary" onClick={() => void patchConversation({ status: "OPEN" }, "Đã mở khoá")}>
                      <RotateCcw className="w-4 h-4" aria-hidden="true" /> Mở khoá
                    </OceanButton>
                  )}
                </div>
              </header>

              <ol className="flex-1 space-y-3 overflow-y-auto p-3 sm:p-4" aria-live="polite">
                {thread!.messages.map((m) => (
                  <li key={m.id} className={cn("flex", m.fromMe ? "justify-end" : "justify-start")}>
                    <div
                      className={cn(
                        "max-w-[85%] rounded-2xl px-3 py-2 text-sm shadow-1",
                        m.fromMe ? "bg-ocean-600 text-white" : "bg-surface-muted text-ink",
                        m.hidden && "opacity-70 italic"
                      )}
                    >
                      {!m.fromMe && (
                        <p className="mb-0.5 text-[11px] font-semibold opacity-80">
                          {m.senderName} · {ROLE_LABEL[m.senderRole] ?? m.senderRole}
                        </p>
                      )}
                      {/* Văn bản thuần — React tự escape, không dùng innerHTML */}
                      <p className="whitespace-pre-wrap break-words">{m.body}</p>
                      {m.hidden && m.hiddenReason && (
                        <p className="mt-1 text-[11px]">Lý do ẩn: {m.hiddenReason}</p>
                      )}
                      <div className="mt-1 flex items-center justify-end gap-2 text-[10px] opacity-75">
                        <span>{formatTime(m.createdAt)}</span>
                        {detail.canModerate && (
                          <button
                            type="button"
                            className="inline-flex items-center gap-0.5 underline"
                            onClick={() =>
                              void patchConversation(
                                m.hidden ? { unhideMessageId: m.id } : { hideMessageId: m.id, reason: "Vi phạm quy định trao đổi" },
                                m.hidden ? "Đã hiện lại tin nhắn" : "Đã ẩn tin nhắn"
                              )
                            }
                          >
                            {m.hidden ? <Eye className="w-3 h-3" aria-hidden="true" /> : <EyeOff className="w-3 h-3" aria-hidden="true" />}
                            {m.hidden ? "Hiện lại" : "Ẩn"}
                          </button>
                        )}
                      </div>
                    </div>
                  </li>
                ))}
                <div ref={bottomRef} />
              </ol>

              {detail.canPost ? (
                <form
                  className="border-t border-border p-3 flex items-end gap-2"
                  onSubmit={(e) => {
                    e.preventDefault();
                    void sendMessage();
                  }}
                >
                  <label htmlFor="messaging-draft" className="sr-only">
                    Nội dung tin nhắn
                  </label>
                  <textarea
                    id="messaging-draft"
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    onKeyDown={(e) => {
                      // Enter gửi, Shift+Enter xuống dòng; bỏ qua khi đang gõ tiếng Việt (IME).
                      if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                        e.preventDefault();
                        void sendMessage();
                      }
                    }}
                    rows={2}
                    maxLength={4000}
                    placeholder={portal === "admin" && !detail.isParticipant ? "Trả lời với tư cách quản lý…" : "Nhập tin nhắn…"}
                    className="flex-1 resize-y rounded-sm border border-border bg-surface px-3 py-2 text-sm text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ocean-600"
                  />
                  <OceanButton type="submit" disabled={sending || !draft.trim()} aria-label="Gửi">
                    <Send className="w-4 h-4" aria-hidden="true" />
                  </OceanButton>
                </form>
              ) : (
                <p className="border-t border-border p-3 text-sm text-ink-muted">
                  Cuộc trao đổi đã được quản lý khoá, không gửi thêm tin được.
                </p>
              )}
            </>
          ) : null}
        </section>
      </div>

      {portal !== "admin" && (
        <ComposeModal
          open={composeOpen}
          onClose={() => setComposeOpen(false)}
          portal={portal}
          onCreated={(id) => {
            setComposeOpen(false);
            setStatusFilter("");
            void loadList();
            setActiveId(id);
          }}
        />
      )}
    </div>
  );
}

function roleForPortal(portal: Portal): string {
  return portal === "student" ? "STUDENT" : portal === "parent" ? "PARENT" : portal === "teacher" ? "TEACHER" : "ADMIN";
}

function ComposeModal({
  open,
  onClose,
  portal,
  onCreated,
}: {
  open: boolean;
  onClose: () => void;
  portal: Portal;
  onCreated: (id: string) => void;
}) {
  const { pushToast } = useToast();
  const [contacts, setContacts] = useState<Contact[] | null>(null);
  const [contactKey, setContactKey] = useState("");
  const [assignmentId, setAssignmentId] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open || contacts !== null) return;
    fetch("/api/messages/contacts", { cache: "no-store" })
      .then((r) => readJson<{ contacts: Contact[] }>(r))
      .then((d) => setContacts(d.contacts))
      .catch((e: Error) => {
        setContacts([]);
        setError(e.message);
      });
  }, [open, contacts]);

  const contact = contacts?.find((c) => c.key === contactKey);

  async function submit() {
    if (!contact) return;
    setSubmitting(true);
    setError(null);
    try {
      const data = await readJson<{ conversationId: string }>(
        await fetch("/api/messages/conversations", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            recipientUserId: contact.userId,
            studentId: contact.studentId,
            assignmentId: assignmentId || null,
            subject,
            message,
          }),
        })
      );
      pushToast({ variant: "success", title: "Đã gửi tin nhắn" });
      setContactKey("");
      setAssignmentId("");
      setSubject("");
      setMessage("");
      onCreated(data.conversationId);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setSubmitting(false);
    }
  }

  const recipientLabel = portal === "teacher" ? "Gửi tới (học sinh hoặc phụ huynh)" : "Gửi tới giáo viên";

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={portal === "student" ? "Đặt câu hỏi cho thầy cô" : "Cuộc trao đổi mới"}
      maxWidth="max-w-xl"
      footer={
        <div className="flex justify-end gap-2">
          <OceanButton variant="ghost" onClick={onClose}>
            Huỷ
          </OceanButton>
          <OceanButton
            onClick={() => void submit()}
            loading={submitting}
            disabled={!contact || !subject.trim() || !message.trim() || submitting}
          >
            <Send className="w-4 h-4" aria-hidden="true" /> Gửi
          </OceanButton>
        </div>
      }
    >
      <div className="space-y-3">
        {error && (
          <p role="alert" className="rounded-sm bg-red-50 p-2 text-sm text-red-700 dark:bg-red-950/40 dark:text-red-200">
            {error}
          </p>
        )}
        {contacts === null ? (
          <p className="text-sm text-ink-muted">Đang tải danh sách…</p>
        ) : contacts.length === 0 ? (
          <p className="text-sm text-ink-muted">
            Chưa có người nhận phù hợp. Tài khoản cần được xếp lớp (hoặc liên kết với con đã xác minh) và lớp cần có giáo viên phụ trách.
          </p>
        ) : (
          <>
            <div>
              <label htmlFor="compose-contact" className="block text-sm font-semibold text-ink mb-1">
                {recipientLabel}
              </label>
              <select
                id="compose-contact"
                value={contactKey}
                onChange={(e) => {
                  setContactKey(e.target.value);
                  setAssignmentId("");
                }}
                className="w-full rounded-sm border border-border bg-surface px-3 py-2 text-sm text-ink"
              >
                <option value="">— Chọn người nhận —</option>
                {contacts.map((c) => (
                  <option key={c.key} value={c.key}>
                    {c.fullName} — {c.relation}
                    {portal === "parent" ? ` (con: ${c.studentName})` : ""}
                  </option>
                ))}
              </select>
            </div>
            {contact && contact.assignments.length > 0 && (
              <div>
                <label htmlFor="compose-assignment" className="block text-sm font-semibold text-ink mb-1">
                  Về bài tập (không bắt buộc)
                </label>
                <select
                  id="compose-assignment"
                  value={assignmentId}
                  onChange={(e) => setAssignmentId(e.target.value)}
                  className="w-full rounded-sm border border-border bg-surface px-3 py-2 text-sm text-ink"
                >
                  <option value="">— Không gắn bài tập —</option>
                  {contact.assignments.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.title}
                    </option>
                  ))}
                </select>
              </div>
            )}
            <div>
              <label htmlFor="compose-subject" className="block text-sm font-semibold text-ink mb-1">
                Tiêu đề
              </label>
              <input
                id="compose-subject"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                maxLength={160}
                placeholder={portal === "student" ? "Ví dụ: Em chưa hiểu câu 3 bài thực hành" : "Tiêu đề ngắn"}
                className="w-full rounded-sm border border-border bg-surface px-3 py-2 text-sm text-ink"
              />
            </div>
            <div>
              <label htmlFor="compose-message" className="block text-sm font-semibold text-ink mb-1">
                Nội dung
              </label>
              <textarea
                id="compose-message"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                rows={5}
                maxLength={4000}
                className="w-full rounded-sm border border-border bg-surface px-3 py-2 text-sm text-ink"
              />
            </div>
          </>
        )}
      </div>
    </Modal>
  );
}
