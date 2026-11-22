"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Send, Link as LinkIcon, CheckSquare, CheckCircle2 } from "lucide-react";
import { Modal } from "@/components/ui";
import {
  MultiFileAssetUploader,
  type UploadedAssetItem,
} from "@/components/assets/MultiFileAssetUploader";

export function AssignmentSubmissionForm({ assignmentId }: { assignmentId: string }) {
  const router = useRouter();
  const [content, setContent] = useState("");
  const [driveUrl, setDriveUrl] = useState("");
  const [selfAssessment, setSelfAssessment] = useState("");
  const [uploadedAssets, setUploadedAssets] = useState<UploadedAssetItem[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [submittedAtText, setSubmittedAtText] = useState<string | null>(null);

  const handleRequestSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!content.trim() && !driveUrl.trim() && uploadedAssets.length === 0) {
      setErrorMsg("Vui lòng nhập nội dung bài làm, tải tệp đính kèm trực tiếp hoặc dán liên kết sản phẩm.");
      return;
    }
    setShowConfirmModal(true);
  };

  const handleConfirmSubmit = async () => {
    setShowConfirmModal(false);
    setIsSubmitting(true);
    try {
      const primaryAssetUrl =
        uploadedAssets.length > 0
          ? `/api/assets/${uploadedAssets[0].id}`
          : driveUrl;

      const res = await fetch("/api/submissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          assignmentId,
          content,
          driveUrl: primaryAssetUrl,
          assetIds: uploadedAssets.map((a) => a.id),
          selfAssessment,
        }),
      });
      const data = await res.json();

      if (res.ok) {
        setSubmittedAtText(new Date().toLocaleString("vi-VN"));
        setSuccess(true);
        setTimeout(() => {
          router.refresh();
        }, 1200);
      } else {
        setErrorMsg(data.error || "Có lỗi xảy ra khi nộp bài. Vui lòng thử lại.");
      }
    } catch (err) {
      console.error(err);
      setErrorMsg("Có lỗi xảy ra khi gửi bài làm.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (success) {
    return (
      <div
        role="status"
        className="p-6 rounded-panel bg-status-success-soft border border-status-success/30 space-y-3"
      >
        <div className="flex items-center justify-between flex-wrap gap-2">
          <h3 className="text-base font-bold text-status-success flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5" />
            <span>Đã nộp • Bài làm của em đã được máy chủ ghi nhận!</span>
          </h3>
          {submittedAtText && (
            <span className="text-xs text-ink-muted">
              Thời gian nộp: {submittedAtText}
            </span>
          )}
        </div>
        <p className="text-sm text-ink-muted">
          Bài làm ({uploadedAssets.length} tệp đính kèm) đã được chuyển đến Thầy/Cô bộ môn để chấm điểm và gửi phản hồi chi tiết.
        </p>
      </div>
    );
  }

  return (
    <>
    <form onSubmit={handleRequestSubmit} className="space-y-5">
      {errorMsg && (
        <div className="p-3.5 rounded-xl bg-status-danger-soft border border-status-danger/30 text-sm text-status-danger font-semibold">
          {errorMsg}
        </div>
      )}

      <div>
        <label className="block text-sm font-bold text-ink mb-1.5">
          1. Tóm tắt nội dung bài làm hoặc thuyết minh sản phẩm
        </label>
        <textarea
          rows={4}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Mô tả các bước thực hiện, giải pháp em đã áp dụng..."
          className="w-full p-3.5 rounded-xl bg-canvas border border-slate-200 text-base sm:text-sm text-ink focus:outline-none focus:border-ocean-600 focus:ring-2 focus:ring-ocean-500/20 leading-relaxed placeholder:text-ink-muted/70"
        />
      </div>

      <MultiFileAssetUploader
        assignmentId={assignmentId}
        onAssetsChange={setUploadedAssets}
        label="2. Tải tệp bài làm trực tiếp lên hệ thống (PDF, DOCX, PPTX, XLSX, Ảnh, Âm thanh, Video, HTML, ZIP)"
      />

      <div>
        <label className="block text-sm font-bold text-ink mb-1.5 flex items-center gap-1.5">
          <LinkIcon className="w-4 h-4 text-ocean-600" />
          <span>3. Hoặc đính kèm liên kết Google Drive / sản phẩm số (Tùy chọn)</span>
        </label>
        <input
          type="url"
          value={driveUrl}
          onChange={(e) => setDriveUrl(e.target.value)}
          placeholder="https://drive.google.com/file/d/... (hoặc link Canva, Scratch, Figma)"
          className="w-full px-3.5 py-3 rounded-xl bg-canvas border border-slate-200 text-base sm:text-sm text-ink focus:outline-none focus:border-ocean-600 focus:ring-2 focus:ring-ocean-500/20 placeholder:text-ink-muted/70"
        />
        <p className="text-xs text-ink-muted mt-1.5">
          Lưu ý: Hãy chắc chắn em đã chia sẻ quyền "Người xem" cho thầy cô giáo nhé.
        </p>
      </div>

      <div className="p-4 rounded-xl bg-orange-50/40 border border-orange-200/80 space-y-2">
        <label className="block text-sm font-bold text-ink flex items-center gap-1.5">
          <CheckSquare className="w-4 h-4 text-orange-600" />
          <span>4. Phần tự đánh giá của học sinh (Tiêu chí Tổ THCS)</span>
        </label>
        <textarea
          rows={3}
          value={selfAssessment}
          onChange={(e) => setSelfAssessment(e.target.value)}
          placeholder="Em tự đánh giá bài mình đạt mức nào theo 4 tiêu chí rubric? Điều gì em hài lòng nhất và điều gì cần hoàn thiện thêm?"
          className="w-full p-3 rounded-xl bg-surface border border-slate-200 text-base sm:text-sm text-ink focus:outline-none focus:border-ocean-600 focus:ring-2 focus:ring-ocean-500/20 placeholder:text-ink-muted/70"
        />
      </div>

      <div className="flex justify-end pt-2">
        <button
          type="submit"
          disabled={isSubmitting}
          className="min-h-[44px] px-6 py-2.5 rounded-xl bg-ocean-600 text-white text-sm font-semibold hover:bg-ocean-700 active:scale-[0.98] transition-all shadow-sm flex items-center justify-center gap-2 disabled:opacity-50"
        >
          <Send className="w-4 h-4" />
          <span>{isSubmitting ? "Đang ghi nhận..." : "Nộp bài cho giáo viên"}</span>
        </button>
      </div>
    </form>

    <Modal
      open={showConfirmModal}
      onClose={() => setShowConfirmModal(false)}
      title="Xác nhận nộp bài tập"
      maxWidth="max-w-md"
    >
      <div className="space-y-4 text-xs sm:text-sm text-ink">
        <p className="leading-relaxed">
          Em có chắc chắn muốn nộp bài làm này cho giáo viên bộ môn chấm điểm không?
        </p>
        <div className="p-3 rounded-xl bg-canvas border border-border text-xs space-y-1">
          <div>
            <strong>Số tệp đính kèm:</strong> {uploadedAssets.length} tệp
          </div>
          <div>
            <strong>Tự đánh giá theo rubric:</strong>{" "}
            {selfAssessment.trim() ? "Đã điền" : "Chưa điền"}
          </div>
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={() => setShowConfirmModal(false)}
            className="min-h-[40px] px-4 py-2 rounded-xl bg-canvas border border-border text-xs font-bold text-ink hover:bg-surface-muted"
          >
            Kiểm tra lại
          </button>
          <button
            type="button"
            onClick={handleConfirmSubmit}
            className="min-h-[40px] px-4 py-2 rounded-xl bg-ocean-600 hover:bg-ocean-700 text-white text-xs font-bold"
          >
            Xác nhận nộp bài
          </button>
        </div>
      </div>
    </Modal>
    </>
  );
}

