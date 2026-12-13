# HANDOFF CHECKPOINT — EDUCARE AI (Cập nhật: 2026-12-14 00:22 +07:00 bởi Antigravity; A1/A2 bởi Claude)

## 0. Đang làm / tiếp theo (14/12/2026)
- **Đóng gói, commit & push `origin/main` (`complete`)**: Đã commit toàn bộ thay đổi đã kiểm chứng của Gói 2 + Bước 3 + Gói 4 và push lên `origin/main` để kích hoạt deploy Vercel.
- **Bước 3 — 12 cuốn SGK Tin học KNTT (Lớp 3–12, 281 bài học) (`complete`)**:
  - Di chuyển 12 tệp JSON SGK từ `docs/` vào `SGK/Tin_hoc_KNTT/` và cấu hình `outputFileTracingIncludes` trong `next.config.ts` để Vercel serverless routes luôn đính kèm `./SGK/Tin_hoc_KNTT/*.json`.
  - Tạo `src/lib/sgk-tin-hoc-library.ts` đọc & cache RAM phía server, xử lý cả 2 schema (lớp 3–10/11-UD/12 và lớp 11 KHMT `sections` + `exercises` object), dùng slug tổng hợp `sgk--${bookId}--${lessonId}` cho toàn bộ 281 bài học không trùng, tách sạch 8 loại block `:::...` không để sót markup thô.
  - Nâng cấp `/hoc-sinh/mon-hoc` (tab `Tiểu học` / `THCS` / `THPT` / `Tất cả 12 cuốn`), `/hoc-sinh/mon-hoc/[id]` (xem chi tiết bài SGK + 3 CTA Game / Gia sư AI / Kiểm tra), `/api/ai/chat` + `/hoc-sinh/ai-tutor` (hỗ trợ lớp 3–12, chọn bài SGK và RAG chuẩn hóa theo khối/bài), `/giao-vien/bai-giang` (nạp mẫu kiến thức chuẩn từ 12 SGK vào modal soạn bài), và thêm `tests/sgk-tin-hoc-library.test.ts` (**117/117** tests PASS, `pnpm build` PASS với First Load JS shared = `103 kB`).
- **Gói 1 + 2 + 4 (`complete`)**:
  - Đã kéo `d7fb8be` từ `origin/main`, cập nhật `.env` cục bộ khóa Gemini mới + `GEMINI_MODEL="gemini-3.8-flash"` và thêm `callGeminiGenerateContentWithFallback` (`gemini-3.8-flash` → `gemini-3.5-flash` → `gemini-flash-lite-latest`) cho `/api/ai/chat` và `/api/grading`.
  - Đã sửa 2 lỗi `P2` tại `TeacherGradingWorkspace.tsx` + `/api/grading`: (1) đồng bộ/reset 4 tiêu chí Rubric khi chuyển bài nộp (`extractRubricScores`), (2) thay câu nhận xét mẫu gán cứng bằng `POST /api/grading` (`action: "SUGGEST_FEEDBACK"`) đọc bài nộp thật đã ẩn PII và trả `503` khi thiếu khóa. Thêm test `tests/p2-grading-and-gemini.test.ts`.
  - Đã lập sổ `BAN_GIAO.md` và nối vào sổ tổng `D:\AI\BAN_GIAO.md`.
- **Tiếp theo:** Kiểm tra & xác nhận 4 biến môi trường trên Vercel Dashboard (`NEXTAUTH_SECRET`, `APP_ENCRYPTION_KEY`, `GEMINI_API_KEY`, `GEMINI_MODEL=gemini-3.8-flash`) và kiểm thử giao diện live sau khi deploy xong.

## 1. Trạng thái tổng thể
- **HOÀN TẤT 100% (`complete`) toàn bộ lộ trình Tái cấu trúc Tổng thể IA & Visual/Motion Overhaul (Phase 0 → Phase V → Phase 1 → Phase 2 → Phase 3 → Phase 4 → Phase 5)** theo `docs/EDUCAREAI_MASTER_REDESIGN_PROMPT.md`, `docs/EDUCAREAI_VISUAL_MOTION_OVERHAUL_PROMPT.md`, `docs/EDUCAREAI_REDESIGN_PLAN.md` và `docs/IA_ROUTE_MAP.md`.

## 2. Tóm tắt toàn bộ kết quả đạt được (Phase 0 → Phase V → Phase 1..5)
1. **Phase 0 (`complete`)**: Dọn 5 file docs lịch sử/thừa trong `docs/`, giữ 7 tài liệu chuẩn (`EDUCAREAI_MASTER_REDESIGN_PROMPT.md`, `EDUCAREAI_VISUAL_MOTION_OVERHAUL_PROMPT.md`, `EDUCAREAI_REDESIGN_PLAN.md`, `EDUCAREAI_SYSTEM_AND_UIUX_BRIEF.md`, `EDUCAREAI_VISION_AND_DECISIONS.md`, `LMS_DATA_DESIGN.md`, `IA_ROUTE_MAP.md`), lập ma trận độ phủ 51+ tuyến trang, 7 cặp gộp trang `M-01..M-07`, 26 nút → đích và chụp baseline.
2. **Phase V (`complete`)**: Thiết lập hệ token 3 lớp OKLCH cho Light/Dark Mode không chớp trắng (`THEME_INIT_SCRIPT`), 4 sắc độ vai trò (`data-role="student|teacher|parent|admin"`), bảng 7 màu biểu đồ `DATA_VIZ_PALETTE`, thang chữ fluid `clamp()`, View Transitions API có fallback `PageTransition`, gỡ bỏ `overflow-x-hidden` trên `<main>`, tạo `/design-lab` (dev-only), và viết `tests/design-tokens-contrast.test.ts`.
3. **Phase 1 (`complete`)**: Tái cấu trúc `AppSidebar` (Học sinh 5 nhóm/7 mục, Giáo viên 5 nhóm/10 mục, Phụ huynh 4 nhóm/4 mục, Quản trị 4 nhóm/6 mục; 0 thuật ngữ kỹ thuật), tự đồng bộ vai trò theo URL (`inferViewRoleFromPathname`), nâng cấp `AppHeader` (Breadcrumb 3 cấp, `header-scope-pill`, công tắc Sáng/Tối & Giảm hiệu ứng `#toggle-reduced-motion`), mở rộng `StudentAiCenterTabs` lên 4 tab chuẩn, bổ sung IME-safe Enter & tự ẩn trong phòng thi cho `FloatingAIAssistant`, chuyển hướng 3 route tích hợp cũ về `/quan-tri/tich-hop`.
4. **Phase 2 (`complete`)**: Tạo `StudentLearningTabs` (3 tab học tập `M-01`), `StudentCreativeTabs` (4 tab sáng tạo `M-02`), nhúng `StudentAiCenterTabs` vào `/hoc-sinh/ai-tutor` (`M-03`, hỗ trợ `?mon=` & `?bai=`), bổ sung `#nop-bai`/`#phan-hoi`, 6 trạng thái tải tệp + nút `"Chọn tệp từ máy"`, modal xác nhận nộp bài tập & kiểm tra, thanh trạng thái phòng thi cố định + `data-exam-active="true"`, và tách 3 nguồn điểm trên thang 10 tại `/hoc-sinh/ho-so-nang-luc`.
5. **Phase 3 (`complete`)**: Nâng cấp `/giao-vien/tong-quan` với hàng đợi *"Việc cần làm hôm nay"*, tạo `TeacherClassAnalyticsTabs` (`M-04`, gộp 2 tab giữa `/giao-vien/lop-hoc` và `/giao-vien/phan-tich`) và `TeacherInsightReviewList` (duyệt/chỉnh sửa gợi ý AI), mở rộng khung soạn bài giảng `max-w-4xl` ưu tiên Dán liên kết Google Drive, hỗ trợ `?tao=moi` trên `/giao-vien/bai-tap`, bộ lọc `?trang-thai=cho-cham` + nút `"Lưu & chấm bài tiếp"` trên `/giao-vien/cham-bai`, và `?trang-thai=cho-duyet` trên `/giao-vien/duyet-tro-choi`.
6. **Phase 4 (`complete`)**: Tạo bộ chọn con cố định `ParentChildSwitcher` ở đầu cả 4 trang Phụ huynh (`?studentId=...`), tạo `AdminSchoolTabs` (`M-05`, gộp 2 tab giữa `/quan-tri/lop-hoc` và `/quan-tri/mon-hoc`), hỗ trợ `?nhap=excel` trên `/quan-tri/nguoi-dung`, hoàn thiện Hub Tích hợp `/quan-tri/tich-hop` (`M-06`, 3 thẻ dịch vụ + 4 mức trạng thái thực).
7. **Phase 5 (`complete`)**: Chuẩn hóa `/`, `/dang-nhap` (đặt Mã học sinh / Email lên ưu tiên số 1 trên nút Google OAuth + hướng dẫn lấy lại mật khẩu tạm qua GVCN/Quản trị), `/quen-mat-khau`, `/khong-co-quyen`, `/chinh-sach-bao-mat` ↔ `/privacy`, `/dieu-khoan-su-dung` ↔ `/terms`; cập nhật đồng bộ `DESIGN.md`, `MOTION_SPEC.md`, `PRODUCT_SPEC.md`, `AUDIT_REPORT.md`, `docs/EDUCAREAI_SYSTEM_AND_UIUX_BRIEF.md`.

## 3. Kết quả Kiểm chứng Cuối cùng
- `pnpm exec prisma validate`: **PASS**
- `pnpm exec tsc --noEmit`: **PASS (0 errors)**
- `pnpm test`: **95/95 tests PASS** trên 16 file test trong `tests/`
- `pnpm build`: **PASS** (`First Load JS shared by all = 103 kB`)
- Playwright Live Browser (`verify-phasev-browser.ts`): **24/24 Light/Dark viewports PASS (`overflowX = false`)**, Reflow `320px` **PASS**, Zoom `200%` **PASS**.

## 4. Tài liệu trình bày (làm trên máy D:\Educare_AI, gộp lại 2026-12-01)

### 20/11/2026 — Đề cương và thuyết trình EDUCARE AI
Hoàn tất De_cuong_de_tai_EDUCARE_AI_Unigo.docx và Thuyet_trinh_de_tai_EDUCARE_AI_Unigo.pptx trong Trinhbay_EducareAI. Hai tệp dùng chung bài minh họa Tin học 6. Đã duyệt bố cục 9 trang và 12 slide. Các phép đo lớp học là kế hoạch thí điểm.

### Slide theo đề cương hoàn chỉnh (20/11/2026)
Hoàn tất Trinhbay_EducareAI/Thuyet_trinh_EDUCARE_AI_theo_de_cuong_hoan_chinh.pptx: 53 slide theo bản Word hoàn chỉnh, gồm 4 ảnh gốc, chi phí, KPI, tài liệu tham khảo và phụ lục A–D. Đã kiểm tra bản xuất bằng PowerPoint.
