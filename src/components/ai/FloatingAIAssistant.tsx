"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, m } from "framer-motion";
import { useRole } from "@/context/RoleContext";
import { modalPanelVariants, OCEAN_TRANSITION } from "@/lib/motion";
import { Sparkles, X, Send, Maximize2 } from "lucide-react";

export function FloatingAIAssistant() {
  const { role } = useRole();
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const fabRef = useRef<HTMLButtonElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const wasOpenRef = useRef(false);

  // Master Prompt Section 4: Only one AI entry point on screen, never auto-open, hide in exam room
  const isSuppressedRoute =
    Boolean(pathname?.startsWith("/hoc-sinh/kiem-tra")) ||
    Boolean(pathname?.startsWith("/hoc-sinh/ai-tutor"));

  useEffect(() => {
    if (isSuppressedRoute && isOpen) {
      setIsOpen(false);
    }
  }, [isSuppressedRoute, isOpen]);

  useEffect(() => {
    if (isOpen) {
      wasOpenRef.current = true;
      const rafId = window.requestAnimationFrame(() => {
        inputRef.current?.focus();
      });
      const onKeyDown = (e: KeyboardEvent) => {
        if (e.key === "Escape") setIsOpen(false);
      };
      window.addEventListener("keydown", onKeyDown);
      return () => {
        window.cancelAnimationFrame(rafId);
        window.removeEventListener("keydown", onKeyDown);
      };
    } else if (wasOpenRef.current) {
      wasOpenRef.current = false;
      const rafId = window.requestAnimationFrame(() => {
        fabRef.current?.focus();
      });
      return () => window.cancelAnimationFrame(rafId);
    }
  }, [isOpen]);

  const [messages, setMessages] = useState<
    Array<{ role: "user" | "assistant"; text: string }>
  >([
    {
      role: "assistant",
      text:
        role === "STUDENT"
          ? "Chào em! Thầy là Trợ lý AI của Educare AI. Thầy không giải bài hộ mà sẽ cùng em đặt câu hỏi gợi mở để tự tìm ra cách làm. Em đang cần tìm hiểu bài nào hôm nay?"
          : role === "TEACHER"
          ? "Kính chào Thầy/Cô! Trợ lý chuyên môn sẵn sàng hỗ trợ soạn tiêu chí chấm, phân tích bài nộp hoặc sinh câu hỏi ôn tập."
          : role === "PARENT"
          ? "Kính chào Quý phụ huynh! Tôi là trợ lý giải thích báo cáo học tập chính thức của con và gợi ý câu hỏi đồng hành tại nhà."
          : "Chào Quản trị viên! Tôi có thể hỗ trợ tra cứu nhật ký đồng bộ hoặc giải thích trạng thái kết nối hệ thống.",
    },
  ]);

  const handleSend = async (customQuery?: string) => {
    const userText = (customQuery ?? input).trim();
    if (!userText) return;
    if (!customQuery) setInput("");
    setMessages((prev) => [...prev, { role: "user", text: userText }]);

    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: userText,
          roleContext: role,
        }),
      });
      const data = await res.json();
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text:
            data.reply ||
            "Vui lòng đăng nhập để sử dụng Trợ lý AI của Educare AI.",
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: "Không thể kết nối máy chủ AI lúc này. Vui lòng thử lại sau.",
        },
      ]);
    }
  };

  if (isSuppressedRoute) {
    return null;
  }

  return (
    <div className="fixed bottom-20 md:bottom-5 right-4 sm:right-5 z-40">
      <AnimatePresence>
        {!isOpen ? (
          <m.button
            ref={(el) => {
              fabRef.current = el;
              if (el && wasOpenRef.current) {
                wasOpenRef.current = false;
                el.focus();
              }
            }}
            key="ai-fab"
            type="button"
            aria-label="Mở Trợ lý AI Socratic Educare AI"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            whileHover={{ y: -2, scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            transition={OCEAN_TRANSITION.instant}
            onClick={() => setIsOpen(true)}
            className="min-h-[44px] flex items-center gap-2.5 min-w-[44px] justify-center px-3 sm:px-4 py-2.5 rounded-full bg-gradient-ai text-white shadow-ai hover:brightness-105 transition-all cursor-pointer"
          >
            <Sparkles className="w-4 h-4 text-amber-200" />
            <span className="hidden sm:inline text-sm font-bold tracking-wide">
              Hỏi Trợ lý AI
            </span>
            <span className="hidden sm:inline-block w-2 h-2 rounded-full bg-emerald-300" />
          </m.button>
        ) : (
          <m.div
            key="ai-panel"
            role="dialog"
            aria-label="Trợ lý AI Socratic Educare AI"
            variants={modalPanelVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            className="w-[calc(100vw-2rem)] sm:w-[390px] h-[510px] max-h-[75dvh] bg-surface rounded-panel border border-border shadow-dialog flex flex-col overflow-hidden"
          >
            <div className="p-3.5 bg-gradient-ai text-white flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-white/20 text-white flex items-center justify-center">
                  <Sparkles className="w-4 h-4 text-amber-200" />
                </div>
                <div>
                  <h4 className="text-sm font-bold flex items-center gap-1.5">
                    <span>Trợ lý AI • Educare AI</span>
                  </h4>
                  <p className="text-xs text-white/85">
                    {role === "STUDENT"
                      ? "Đồng hành gợi mở • Không giải bài hộ"
                      : "Hỗ trợ chuyên môn"}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1">
                {role === "STUDENT" && <Link
                  href="/hoc-sinh/ai-tutor"
                  aria-label="Mở Trợ lý AI toàn màn hình"
                  title="Mở toàn màn hình"
                  className="p-1.5 text-white/85 hover:text-white hover:bg-white/15 rounded-lg transition-colors"
                >
                  <Maximize2 className="w-4 h-4" />
                </Link>}
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  aria-label="Thu nhỏ trợ lý AI"
                  title="Thu nhỏ"
                  className="p-1.5 text-white/85 hover:text-white hover:bg-white/15 rounded-lg transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div
              aria-live="polite"
              className="flex-1 p-3.5 overflow-y-auto overscroll-contain space-y-3 bg-canvas/50 text-sm"
            >
              {messages.map((msg, idx) => (
                <div
                  key={idx}
                  className={`flex ${
                    msg.role === "user" ? "justify-end" : "justify-start"
                  }`}
                >
                  <div
                    className={`max-w-[85%] p-3 rounded-2xl leading-relaxed ${
                      msg.role === "user"
                        ? "bg-ocean-600 text-white rounded-br-sm"
                        : "bg-surface border border-border text-ink shadow-1 rounded-bl-sm"
                    }`}
                  >
                    {msg.text}
                  </div>
                </div>
              ))}
            </div>

            <div className="px-3 py-2 bg-surface border-t border-border/70 flex items-center gap-1.5 overflow-x-auto text-xs text-ocean-deep">
              {role === "STUDENT" ? (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      handleSend("Gợi ý cho em 3 câu hỏi để phân tích bài Tin học")
                    }
                    className="px-2.5 py-1 bg-ocean-light/60 border border-ocean-200 rounded-full whitespace-nowrap hover:bg-ocean-light font-semibold transition-colors cursor-pointer"
                  >
                    Câu hỏi gợi mở
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      handleSend("Làm sao để tự kiểm tra bài làm trước khi nộp?")
                    }
                    className="px-2.5 py-1 bg-ocean-light/60 border border-ocean-200 rounded-full whitespace-nowrap hover:bg-ocean-light font-semibold transition-colors cursor-pointer"
                  >
                    Tự kiểm tra bài làm
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      handleSend("Đề xuất nhận xét khích lệ cho bài nộp dự án")
                    }
                    className="px-2.5 py-1 bg-ocean-light/60 border border-ocean-200 rounded-full whitespace-nowrap hover:bg-ocean-light font-semibold transition-colors cursor-pointer"
                  >
                    Gợi ý nhận xét
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      handleSend("Sinh câu hỏi vận dụng thực tiễn môn Tin học 7")
                    }
                    className="px-2.5 py-1 bg-ocean-light/60 border border-ocean-200 rounded-full whitespace-nowrap hover:bg-ocean-light font-semibold transition-colors cursor-pointer"
                  >
                    Sinh câu hỏi ôn tập
                  </button>
                </>
              )}
            </div>

            <div className="p-2.5 bg-surface border-t border-border flex items-center gap-2">
              <input
                ref={(el) => {
                  inputRef.current = el;
                  if (el && isOpen) {
                    el.focus();
                  }
                }}
                type="text"
                aria-label="Nhập câu hỏi cho Trợ lý AI Socratic"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    if (e.nativeEvent.isComposing || e.keyCode === 229) {
                      return;
                    }
                    e.preventDefault();
                    handleSend();
                  }
                }}
                placeholder="Nhập câu hỏi hoặc yêu cầu..."
                className="flex-1 min-h-[42px] px-3 py-2 bg-canvas border border-border rounded-button text-base sm:text-sm text-ink focus:outline-none focus:border-ocean-600 focus:ring-2 focus:ring-ocean-light transition-all"
              />
              <button
                type="button"
                onClick={() => handleSend()}
                aria-label="Gửi tin nhắn"
                className="min-h-[42px] min-w-[42px] p-2.5 rounded-button bg-gradient-ai text-white hover:brightness-105 transition-all active:scale-95 flex items-center justify-center cursor-pointer"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          </m.div>
        )}
      </AnimatePresence>
    </div>
  );
}
