# Bàn giao — Hệ sinh thái học tập số EDUCARE AI

> Sổ chung giữa Claude, Antigravity, Codex. Đọc hết trước khi làm. Theo skill `ban-giao`. Quy tắc chi tiết của repo: `D:\Educare_AI\AGENTS.md`.

## Liên kết
- id: viec/educare-ai
- dùng: skill/ban-giao, skill/educare-uiux-performance, file/D:\Educare_AI\AGENTS.md, file/D:\Educare_AI\prisma\schema.prisma
- sinh ra: file/D:\Educare_AI\src, file/D:\Educare_AI\tests, file/D:\Educare_AI\SGK\Tin_hoc_KNTT, file/D:\Educare_AI\docs\IA_ROUTE_MAP.md, file/D:\Educare_AI\docs\AUDIT_A1_2026-12-01.md

## Trạng thái hiện tại
- Cập nhật: 2026-12-14 00:22 bởi Antigravity
- Mục tiêu: Hệ sinh thái LMS + AI Socratic + Google Workspace cho Trường Tiểu học & THCS UNIGO (Next.js 15 App Router, React 19, Prisma, Tailwind CSS Ocean Blue OKLCH).
- Đã xong: Hoàn tất Gói 1 + 2 + 4 và **Bước 3 (12 cuốn SGK Tin học KNTT lớp 3–12, 281 bài học)**: di chuyển 12 tệp JSON vào `SGK/Tin_hoc_KNTT/`, cấu hình `outputFileTracingIncludes` trong `next.config.ts`, xây dựng `src/lib/sgk-tin-hoc-library.ts` (cache RAM server-only, 281 slug duy nhất `sgk--{bookId}--{lessonId}`, hỗ trợ cả schema lớp 3–10/11-UD/12 và schema lớp 11 KHMT, tách sạch block `:::`), tích hợp vào `/hoc-sinh/mon-hoc`, `/hoc-sinh/mon-hoc/[id]`, `/api/ai/chat` (RAG theo khối/bài SGK), `/hoc-sinh/ai-tutor`, `/giao-vien/bai-giang` (nạp nhanh mẫu SGK), thêm `tests/sgk-tin-hoc-library.test.ts` (**117/117** tests PASS, `pnpm build` PASS, First Load JS shared = `103 kB`), và **commit + push lên `origin/main` để kích hoạt deploy Vercel**.
- Đang chạy nền: không có
- Đang chặn bởi: không có (chỉ cần đối chiếu 4 biến môi trường trên Vercel Dashboard sau khi deploy).

## Việc tiếp theo
- [x] [Antigravity] Phiếu `.planning/phieu-viec/001-nhan-o-nhap.md` (Claude giao ngày 2026-12-23, Claude kiểm tra).
- [ ] Kiểm tra & đồng bộ 4 biến môi trường trên Vercel Dashboard (`NEXTAUTH_SECRET`, `APP_ENCRYPTION_KEY`, `GEMINI_API_KEY`, `GEMINI_MODEL=gemini-3.8-flash`).
- [ ] Kiểm thử giao diện thực tế bằng trình duyệt nếu cần kiểm tra trực quan các trang SGK lớp 3–12, Gia sư AI và khung soạn bài giáo viên.

## Quy ước và quyết định của người dùng
- Tuân thủ `D:\Educare_AI\AGENTS.md`: tuyệt đối không đọc/in giá trị bí mật trong `.env`, không commit `.env`, không chạy seed/purge trên DB thật, không push khi người dùng chưa yêu cầu.
- Không bịa dữ liệu hiển thị (điểm, tiến độ, nhận xét AI): thiếu dữ liệu hoặc thiếu khóa API phải báo trung thực.
- Giữ nguyên định hướng thẩm mỹ Ocean Blue OKLCH (`D:\Educare_AI\DESIGN.md`). 12 tệp JSON SGK chỉ nạp phía server qua `SGK/Tin_hoc_KNTT/` để không phình bundle client.

## Cạm bẫy đã gặp
- Hai sách lớp 12 (`Định hướng Khoa học máy tính` và `Định hướng Tin học ứng dụng`) dùng chung mã `VN_GDPT2018_G12_TINHOC_BAI01..28` → bắt buộc dùng slug tổng hợp `sgk--${bookId}--${lessonId}` để cả 281 bài không trùng khóa.
- Sách `11-sgk-tin-hoc-11-dinh-huong-khoa-hoc-may-tinh_full.json` dùng cấu trúc `sections` + `exercises` dạng object `{ practice, application }` thay vì `core_knowledge` / mảng `exercises` → `sgk-tin-hoc-library.ts` đã chuẩn hóa cả 2 schema.
- Các model cũ `gemini-2.0-flash` và `gemini-2.5-flash` trả về `HTTP 404` với khóa API mới → dùng `gemini-3.8-flash` (fallback `gemini-3.5-flash`, `gemini-flash-lite-latest`).
- Không chạy PowerShell `&&` trong shell 5.1; luôn dùng `; if ($LASTEXITCODE -ne 0) { exit 1 }`.

## Tệp, công cụ, lệnh chính
- `D:\Educare_AI\.planning\HANDOFF.md` — nhật ký chi tiết các đợt Phase 0–5, Gói 1–4 và Bước 3.
- `D:\Educare_AI\src\lib\sgk-tin-hoc-library.ts` — loader & cache server-only cho 12 SGK Tin học KNTT (281 bài học) + `resolveSgkRagContext`.
- `D:\Educare_AI\src\lib\google-workspace.ts` — cấu hình Google Workspace & `callGeminiGenerateContentWithFallback`.
- `D:\Educare_AI\src\app\giao-vien\cham-bai\TeacherGradingWorkspace.tsx` — giao diện chấm bài 4 tiêu chí Rubric + gợi ý AI từ bài nộp thật.
- Lệnh kiểm chuẩn: `pnpm exec prisma validate; pnpm exec tsc --noEmit; pnpm test; pnpm build`.

## Lời nhắn cho agent sau
- Toàn bộ 12 tệp JSON SGK đã nằm gọn trong `SGK/Tin_hoc_KNTT/` (đã cấu hình `outputFileTracingIncludes` trong `next.config.ts`). Nhớ giữ dữ liệu JSON thuần server-side.
- Nhớ nhắc người dùng cập nhật `GEMINI_API_KEY`, `GEMINI_MODEL=gemini-3.8-flash`, `NEXTAUTH_SECRET`, `APP_ENCRYPTION_KEY` trên Vercel Environment Variables trước khi deploy.

## Nhật ký
- [2026-12-13 23:20] [Antigravity] Kéo `d7fb8be` từ `origin/main`; cập nhật `.env` khóa Gemini API mới + `GEMINI_MODEL="gemini-3.8-flash"` và fallback 404/429/503; sửa 2 lỗi P2 ở `TeacherGradingWorkspace.tsx` & `/api/grading`; thêm `tests/p2-grading-and-gemini.test.ts` và lập sổ `D:\Educare_AI\BAN_GIAO.md`.
- [2026-12-14 00:17] [Antigravity] Hoàn tất Bước 3 (12 cuốn SGK Tin học KNTT lớp 3–12, 281 bài học): chuyển JSON sang `SGK/Tin_hoc_KNTT/`, tạo `sgk-tin-hoc-library.ts`, nâng cấp `/hoc-sinh/mon-hoc`, `/hoc-sinh/mon-hoc/[id]`, `/api/ai/chat`, `/hoc-sinh/ai-tutor`, `/giao-vien/bai-giang`, thêm `tests/sgk-tin-hoc-library.test.ts`; kiểm chứng `117/117` tests PASS, `tsc` 0 lỗi, `pnpm build` PASS (shared JS 103 kB).
- [2026-12-14 00:22] [Antigravity] Commit & push toàn bộ Gói 1+2+4 và Bước 3 (12 SGK Tin học KNTT) lên `origin/main` để deploy Vercel.
