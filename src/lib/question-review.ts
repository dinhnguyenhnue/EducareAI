// Hàm thuần cho trang duyệt Ngân hàng câu hỏi (giáo viên).

export const MAX_BULK_APPROVE = 200;

export interface QuestionOption {
  id: string;
  text: string;
}

/** Kiểm tra danh sách id gửi lên khi duyệt nhiều câu: bỏ trùng, bỏ rỗng, giới hạn số lượng. */
export function normalizeApproveIds(
  raw: unknown,
  max = MAX_BULK_APPROVE
): { ids: string[] } | { error: string } {
  if (!Array.isArray(raw)) return { error: "Danh sách câu hỏi cần duyệt không hợp lệ." };
  const ids = [
    ...new Set(
      raw.filter((x): x is string => typeof x === "string").map((x) => x.trim()).filter(Boolean)
    ),
  ];
  if (ids.length === 0) return { error: "Chưa chọn câu hỏi nào để duyệt." };
  if (ids.length > max) return { error: `Mỗi lần duyệt tối đa ${max} câu.` };
  return { ids };
}

/** Đọc optionsJson an toàn; dữ liệu hỏng thì trả về mảng rỗng thay vì làm vỡ trang. */
export function parseQuestionOptions(optionsJson: string | null | undefined): QuestionOption[] {
  if (!optionsJson) return [];
  try {
    const parsed: unknown = JSON.parse(optionsJson);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (o): o is { id: unknown; text: unknown } => typeof o === "object" && o !== null && "id" in o
      )
      .map((o) => ({ id: String(o.id), text: o.text == null ? "" : String(o.text) }));
  } catch {
    return [];
  }
}

/** "SGK Tin học 7 (Trang 76)"; không có trang thì không in cặp ngoặc rỗng. */
export function formatQuestionSource(book: string | null, page: string | null): string {
  const b = (book ?? "").trim();
  const p = (page ?? "").trim();
  if (!b && !p) return "Chưa ghi nguồn";
  if (!p) return b;
  if (!b) return p;
  return `${b} (${p})`;
}

/** Nhãn trạng thái: chỉ câu do AI tạo mới gọi là "bản nháp AI". */
export function questionStatusLabel(status: string, isAiDraft: boolean): string {
  if (status === "APPROVED") return "ĐÃ DUYỆT";
  return isAiDraft ? "BẢN NHÁP AI CHỜ DUYỆT" : "CHỜ DUYỆT";
}
