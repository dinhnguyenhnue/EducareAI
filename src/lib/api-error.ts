/**
 * Thông báo lỗi an toàn để trả về trình duyệt.
 * Lỗi nghiệp vụ (tiếng Việt, do mã của mình ném ra) được giữ nguyên;
 * lỗi nội bộ của Prisma/CSDL chỉ ghi vào log máy chủ, không lộ câu truy vấn hay tên bảng.
 */
export const GENERIC_SERVER_ERROR =
  "Hệ thống gặp lỗi khi xử lý yêu cầu. Vui lòng thử lại sau ít phút.";

export function safeErrorMessage(err: unknown): string {
  const e = err as { name?: unknown; code?: unknown; message?: unknown } | null | undefined;
  const message = typeof e?.message === "string" ? e.message.trim() : "";
  const isPrisma =
    (typeof e?.name === "string" && e.name.startsWith("PrismaClient")) ||
    (typeof e?.code === "string" && /^P\d{4}$/.test(e.code)) ||
    /prisma/i.test(message);
  if (!message || isPrisma) {
    if (err) console.error("[api] Lỗi nội bộ:", err);
    return GENERIC_SERVER_ERROR;
  }
  return message;
}
