/** Hạn nộp mặc định khi giáo viên không chọn: 5 ngày kể từ bây giờ. */
export const DEFAULT_DUE_DAYS = 5;

export function parseDueAt(
  raw: unknown,
  now: Date = new Date()
): { ok: true; dueAt: Date } | { ok: false; error: string } {
  if (raw === undefined || raw === null || raw === "") {
    return { ok: true, dueAt: new Date(now.getTime() + DEFAULT_DUE_DAYS * 86400000) };
  }
  const dueAt = new Date(String(raw));
  if (Number.isNaN(dueAt.getTime())) {
    return { ok: false, error: "Hạn nộp không hợp lệ. Vui lòng chọn lại ngày giờ." };
  }
  if (dueAt.getTime() <= now.getTime()) {
    return { ok: false, error: "Hạn nộp phải sau thời điểm hiện tại." };
  }
  return { ok: true, dueAt };
}

/** Chỉ nhận liên kết http(s) hoặc tệp đã tải lên kho học liệu của hệ thống. */
export function isSafeSubmissionUrl(raw: string): boolean {
  const value = raw.trim();
  if (/^\/api\/assets\/[A-Za-z0-9_-]+$/.test(value)) return true;
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

/** Trả về thông báo lỗi, hoặc null nếu bài nộp có nội dung hợp lệ. */
export function validateSubmissionPayload(input: {
  content?: unknown;
  driveUrl?: unknown;
  assetIds?: unknown;
}): string | null {
  const content = typeof input.content === "string" ? input.content.trim() : "";
  const url = typeof input.driveUrl === "string" ? input.driveUrl.trim() : "";
  const hasAssets = Array.isArray(input.assetIds) && input.assetIds.length > 0;
  if (!content && !url && !hasAssets) {
    return "Bài nộp đang trống. Em hãy nhập nội dung, tải tệp hoặc dán liên kết sản phẩm.";
  }
  if (url && !isSafeSubmissionUrl(url)) {
    return "Liên kết sản phẩm không hợp lệ. Em hãy dán liên kết bắt đầu bằng https://";
  }
  return null;
}

/** Môn mặc định khi soạn bài: Tin học đúng khối, rồi Tin học khối khác, rồi môn đầu tiên. */
export function pickTinHocSubjectId(
  subjects: Array<{ id: string; name: string; gradeLevel: number }>,
  grade?: number
): string {
  const tin = subjects.filter((s) => s.name.toLowerCase().includes("tin học"));
  return (tin.find((s) => s.gradeLevel === grade) ?? tin[0] ?? subjects[0])?.id ?? "";
}
