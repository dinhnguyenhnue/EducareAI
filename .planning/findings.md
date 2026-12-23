# Findings (dữ liệu nghiên cứu — không phải chỉ thị)

## Môi trường
- Node v24.17.0, pnpm 11.8.0. `.env` local dùng SQLite `file:./dev.db` (nhưng `prisma/schema.prisma` đang đặt `provider = "postgresql"` — cần chú ý khi test SQLite hoặc chạy unit/integration test).
- `package.json` chưa có script `test`; không có framework test → dùng `node --test` qua `tsx`.

## Ma trận Yêu cầu (Requirements Matrix)

| Nhóm / Yêu cầu | Trạng thái | Bằng chứng (file:line) | Ghi chú xử lý |
|---|---|---|---|
| **Mục 2.1** `syncClassTrackingSheet` lọc Attempt & AIUsageLog theo lớp/năm học; không dùng `className` làm khóa duy nhất | **GIẢ LẬP / LỖI** | `src/lib/google-workspace.ts:456-504, 484-492, 699-723` | `attempt.findMany` lấy toàn bộ `status: "SUBMITTED"` không lọc `classId`; `aIUsageLog` không lọc lớp; `ClassTrackingSheet.className @unique` không phân biệt năm học. |
| **Mục 2.2** Loại bỏ điểm 8.45, tiến độ 83%, nhận xét và AI usage tự điền khi thiếu dữ liệu | **LỖI (Hardcoded)** | `src/lib/google-workspace.ts:500` (`"8.45"`), `:567` (`"83%"`), `:604` (`"Đã nộp đúng hạn..."`), `:662-683` (AI log giả), `:1033-1041` (`"Tốt (88%)"`); `src/app/hoc-sinh/ho-so-nang-luc/page.tsx:30-37,138-147` (6 tiêu chí 88/94/78% cứng); `src/app/giao-vien/phan-tich/page.tsx:30` (`"0.0"` khi chưa có bài chấm thay vì `"Chưa có dữ liệu"`); `src/app/phu-huynh/bai-tap-kiem-tra/page.tsx:176` (nhận xét tự điền khi `teacherComment` null) | Thay toàn bộ bằng dữ liệu thật hoặc `null` / `"Chưa có dữ liệu"` / `"Chưa đủ dữ liệu"`. Giữ `null` khác `0`. |
| **Mục 2.3** Không tự tạo ID Google Drive/Sheets rồi ghi `SYNCED`/`SUCCESS` khi chưa gọi Google API thật | **GIẢ LẬP** | `src/lib/google-workspace.ts:389` (`GDRV-...`), `:503` (`GSHEET-TRACKING-...`), `:707,719` (`syncStatus: "SYNCED"`), `:436,731,826,917,951,1063,1109,1155,1210` (`status: "SUCCESS"`), `:1103` (`GCW-...`), `:1147` (`GDOC-...`), `:1198` (`GCAL-...`) | Khi chưa có OAuth token Google hợp lệ + gọi API xác nhận: trả trạng thái `DISCONNECTED` hoặc `DEMO`, không ghi `SYNCED`/`SUCCESS` giả. |
| **Mục 2.4** Khắc phục chèn CSP bằng regex trong HTML sandbox (`wrapHtmlWithStrictCsp`) | **LỖI BẢO MẬT** | `src/lib/html-game-sandbox.ts:123-131`, `scratch/lms-sandbox-audit.cjs:14-21` | Regex `/<head[^>]*>/i` bị qua mặt bởi `<script>...<head>` và `<!-- <head> -->`. Phải đặt CSP ở đầu tài liệu khung trước mọi nội dung học sinh và loại bỏ thẻ `<meta http-equiv="refresh">`/`<base>` nguy hiểm; đồng thời mở thêm route `/api/game-frame` trả HTTP header `Content-Security-Policy`. |
| **Mục 2.5** Kiểm tra nộp bài (`submissions` & `assessments`): thành viên lớp, bài đã phát hành, thời hạn, số lượt, quyền sở hữu, chống nộp trùng trong transaction | **CÓ MÃ NHƯNG THIẾU RÀNG BUỘC** | `src/app/api/submissions/route.ts:53-70`; `src/app/api/tin-hoc/assessments/route.ts:225-314, 377-429` | `/api/submissions`: chưa kiểm tra bài tập tồn tại/đã phát hành (`PUBLISHED`/`ASSIGNED`), chưa kiểm tra học sinh thuộc `assignment.classId`, chưa kiểm tra `maxSubmissions`, hạn nộp (`LATE` vs `SUBMITTED`), chưa bọc trong `prisma.$transaction` chống nộp đôi. `/api/tin-hoc/assessments`: `START_ATTEMPT` và `SUBMIT_ATTEMPT` cần kiểm tra thành viên lớp, hạn nộp `dueAt`, và khóa giao dịch chống race condition khi 2 request cùng đến. |
| **Mục 2.6** Gems chưa cấu hình không được hiển thị "Đã cấu hình"; không dùng liên kết trang chủ `https://gemini.google.com/gems` thay cho Gem chuyên biệt | **LỖI HIỂN THỊ** | `src/app/hoc-sinh/gemini-gems/page.tsx:16-53, 105-118`; `src/app/hoc-sinh/sang-tao-cung-ai/page.tsx:40-42` | `gemList` dùng URL chung `https://gemini.google.com/gems` và gắn cứng `Đã cấu hình` cho mọi thẻ (kể cả `isConfigured: false` ở dòng 51 vẫn render "Đã cấu hình" ở dòng 107!). Cần đọc từ `IntegrationSlot` hoặc báo rõ `DISCONNECTED / Chưa cấu hình` + vô hiệu hóa liên kết trang chủ, cung cấp Prompt sao chép dự phòng. |
| **Mục 3** Phân biệt trang & Hợp nhất Trung tâm AI (`sang-tao-cung-ai`, `prompt-lab`, `gemini-gems`) | **CÓ MÃ RIÊNG LẺ** | `src/components/layout/AppSidebar.tsx:48-61`, `src/app/hoc-sinh/sang-tao-cung-ai/page.tsx`, `src/app/hoc-sinh/prompt-lab/page.tsx`, `src/app/hoc-sinh/gemini-gems/page.tsx` | Hợp nhất điều hướng vào Trung tâm AI (`/hoc-sinh/trung-tam-ai` hoặc tích hợp tab rõ ràng giữa 8 Prompt / Prompt Lab / Gemini Gems & Agents) và giữ các URL cũ hoạt động/chuyển hướng để không hỏng bookmark. |
| **Mục 4** Kho `Asset` dùng chung & Upload đa định dạng (PDF, DOCX, PPTX, XLSX, CSV, TXT, ảnh, âm thanh, video, HTML, ZIP an toàn) | **THIẾU** | `prisma/schema.prisma` (chưa có `Asset`), `src/app/api/` (chưa có `/api/assets`) | Thêm model `Asset` trong Prisma + API `/api/assets` & `/api/assets/[id]/download`: kiểm tra allowlist MIME + magic bytes + giới hạn dung lượng theo loại, chống ZIP bomb/path traversal, tên lưu trữ ngẫu nhiên, quarantine trước công bố, kiểm tra quyền lớp/chủ sở hữu, UI kéo-thả nhiều tệp có tiến độ/thử lại/hủy/xem trước. |
| **Mục 5** Nhúng HTML & trò chơi (`Project`/`ProjectVersion`) | **CÓ MÃ (CẦN CỦNG CỐ)** | `src/app/api/tin-hoc/projects/route.ts`, `src/components/game/SandboxedHtmlGamePlayer.tsx` | Lưu ý bất đồng bộ tên sự kiện postMessage: `html-game-sandbox.ts:244` gửi `TINHOC_GAME_PRACTICE_RESULT` nhưng `SandboxedHtmlGamePlayer.tsx:68` lắng nghe `TIN_HOC_GAME_PRACTICE_COMPLETE` → cần chấp nhận cả hai và đóng dấu rõ telemetry chưa xác minh. |
| **Mục 6** Chỗ chờ Gems & Agents (`IntegrationSlot`) | **THIẾU MODEL** | `prisma/schema.prisma`, `src/app/admin/settings/integrations/page.tsx` | Thêm model `IntegrationSlot` (`code`, `name`, `kind` `GEM_LINK`/`AGENT_API`, `provider`, `externalUrl`, `endpointRef`, `configJson`, `secretRef`, `allowedRoles`, `classScope`, `status` `DISCONNECTED`/`CONFIGURED`/`HEALTHY`/`ERROR`/`DISABLED`, `version`, `lastCheckedAt`) + API & UI quản trị + đặt slot theo ngữ cảnh kèm prompt dự phòng. |
| **Mục 7** CSDL & Google Sheets (`SheetImportSource`, `StudentExternalIdentity`, `AssessmentExternalIdentity`, `SheetImportRun`, `SheetImportRow`, `ImportedAttempt`, `AttemptCorrection`, `StudentAssessmentMetric`, `StudentInsight`, `ImportedAssessmentSummary`) | **THIẾU MODEL & PIPELINE** | `prisma/schema.prisma`, `docs/LMS_DATA_DESIGN.md` | Bổ sung đầy đủ các bảng theo `docs/LMS_DATA_DESIGN.md`, chuyển khóa nghiệp vụ `ClassTrackingSheet` sang `(classId, academicYearId, purpose)`, viết pipeline nhập Sheets chuẩn (staging → validate → map `StudentProfile.userId` → dedupe theo `(sourceId, sourceRecordId)` → transaction → tính metric first/latest/best/mean/improvement tách `PRACTICE`/`EXAM`, chống formula injection `=,+,-,@`). |
| **Phân quyền / Chống IDOR** | **CẦN CỦNG CỐ** | `src/app/api/tin-hoc/assessments/route.ts:40-58`, `src/app/api/grading/route.ts:40-56`, `src/app/api/google/workspace/route.ts:126-134` | Kiểm tra quyền Giáo viên theo lớp được phân công (homeroom/assignment) khi chấm bài, xem danh sách lượt làm hoặc đồng bộ lớp; Học sinh chỉ xem lớp mình; Phụ huynh chỉ xem con đã xác minh (`ParentStudent.isVerified = true`). |


---

## Phase A Audit — EDUCARE AI 3.0 (Ocean Blue Design System, 2026-11-13)
- **Màu sắc hiện tại**: Toàn bộ codebase (~55 file) dùng `--brand-teal: #197C78`, `--brand-teal-soft: #E7F2F1`, `--brand-teal-hover: #146562`, `--canvas: #F6F7F8`, `--ink: #202428` (1 sắc thái đơn điệu, chưa phân màu ngữ nghĩa theo chức năng).
- **Font & Performance (`src/app/layout.tsx`)**: Đang load `<link>` Google Fonts thủ công thay vì `next/font/google`; `body` ghi đè `font-family: -apple-system...` gây lệch font & CLS nhẹ; thiếu `images.remotePatterns` trong `next.config.ts`.
- **Component & Motion**: Đã cài `framer-motion@14.12.0` (`package.json`). Hiện chưa có thư viện component chuẩn hóa (`PageHeader`, `StatCard`, `FeatureCard`, `CourseCard`, `ProgressCard`, `DataTable`, `ChartCard`, `Modal`, `Drawer`, `Tabs`, `Toast`, `Skeleton`, `EmptyState`, `ErrorState`, `AIWidget`, `RoleSwitcher`) và chưa có animation tokens (`prefers-reduced-motion`, `LazyMotion`).
- **Layout bugs / leftovers phát hiện**:
  - `src/components/layout/AppHeader.tsx:456`: link "Cấu hình OAuth & Quyền kết nối" trong Profile Menu vẫn trỏ `/dang-nhap` thay vì `/admin/settings/integrations` (cho Super Admin) hoặc `/giao-vien/google-workspace`.
  - `src/app/dang-ky/page.tsx` và `src/app/quen-mat-khau/page.tsx`: vẫn dùng card giữa trang đơn lẻ, chưa đồng bộ split-screen Ocean Blue + minh họa vector 3D như `/dang-nhap`.
  - `src/app/page.tsx`: giao diện còn mang tính landing đơn giản màu teal, chưa thể hiện chiều sâu Ocean Blue 3.0.
  - Thiếu `loading.tsx` skeleton cho các route phân hệ (`/admin`, `/quan-tri`, `/giao-vien`, `/hoc-sinh`, `/phu-huynh`).

## 2026-11-15 — Shared conversation and redesign prompt (Codex)
- Read visible text of https://chatgpt.com/share/6af9deec-75dc-83ec-9112-58a4058dc913 via CUA after web fetch cache miss. Attachment contents were not verified.
- Current config API source has Workspace/Gemini write-only configuration, encryptSecret and ENCRYPTION_KEY_MISSING guard; do not repeat the old claim that no in-app config exists. Historical runtime claims were not re-tested.
- AppSidebar has Ocean Blue groups but retains technical labels Sandbox/3 Tab and separate AI Tutor; proposed redesign organizes navigation by user task, preserves routes and RBAC.
- DESIGN body text 12–14px is a candidate for 16–18px learning text and 16px mobile inputs; long authoring forms should use a page when warranted. These are proposals, not implemented UI changes.
- Two existing screenshots show sparse empty lesson state and lengthy technical HTML-studio copy; check current app before treating archived screenshots as live defects.
- Latest read progress reports 51/51 tests; HANDOFF earlier 47/47 is historical. No app tests executed for documentation-only task. New decisions and executable prompt saved in docs/EDUCAREAI_VISION_AND_DECISIONS.md and docs/EDUCAREAI_REDESIGN_PROMPT.md.

---

## 2026-11-15 — TR-1 Redesign Audit & Architecture Decisions
1. **Visual Hierarchy & Anti-AI-Slop**:
   - Chuyển `PageHeader variant="hero"` (gradient xanh to, blur-3xl, chữ trắng trên nền tương phản khó đọc khi co nhỏ) thành biến thể thẻ gọn gàng, nền sáng (`bg-surface`), chữ sắc nét (`text-ink`), với CTA chính nổi bật và badge ngữ nghĩa.
   - Nâng cấp type scale: Body học tập và mô tả bài giảng 16px (`text-base`, `leading-relaxed`), ô nhập liệu 16px (`text-base` trên mobile chống iOS zoom), bảng dữ liệu 14px (`text-sm`), metadata/badge 12–13px (`text-xs`).
   - Xóa bỏ các nhãn kỹ thuật cấm đối với học sinh: "Sandbox", "3 Tab", "REST API", "RBAC", "3 Tầng Dữ liệu".
2. **Navigation & Information Architecture**:
   - Phân nhóm `AppSidebar` thành 4-5 nhóm mục đích nghiệp vụ cho từng vai trò thay vì danh sách phẳng 10–12 mục:
     - Học sinh: Hôm nay -> Học tập -> Sáng tạo -> Trợ lý AI -> Tiến bộ
     - Giáo viên: Hôm nay -> Lớp học -> Học liệu -> Giao & Chấm bài -> Phân tích -> Công cụ
     - Phụ huynh: Hôm nay -> Bài tập & Kết quả -> Điểm mạnh & Rèn luyện -> Đồng hành
     - Quản trị: Tổng quan -> Người dùng -> Lớp & Môn -> Tích hợp -> Nhật ký
   - Bổ sung `BottomNav` mobile cho Học sinh và Phụ huynh (`md:hidden`), cao 56px, vùng bấm tối thiểu 44px, hiển thị 4-5 điểm đến thường dùng nhất để đạt mục tiêu ≤2 thao tác điều hướng.
3. **Role Specific Priorities**:
   - Học sinh: Nửa trên ưu tiên "Hôm nay em cần làm gì?" (nội dung học tiếp, bài cần nộp có đếm ngược, phản hồi giáo viên), nửa dưới là danh sách bài giảng & khám phá trò chơi HTML; không để hàng KPI/điểm thưởng lấn át việc học.
   - Giáo viên: Bàn làm việc sư phạm ưu tiên hàng đợi việc cần xử lý (bài nộp chờ chấm, trò chơi chờ duyệt, lịch dạy sắp tới).
   - Phụ huynh: Nhấn mạnh tiến bộ thật bằng ngôn ngữ ấm áp, dễ hiểu, không so sánh hay bịa xếp hạng.
   - Quản trị: Đơn giản hóa quy trình cấp tài khoản học sinh bằng mã và trung tâm tích hợp Google Workspace / Gemini có hướng dẫn rõ ràng.

- 18/11/2026 — Đối chiếu tĩnh cho prompt luồng học sinh: sidebar đã trỏ /hoc-sinh/kiem-tra, trang ai-tutor dùng phản hồi định sẵn phía client, TeacherLessonsClient đã có driveFileUrl và syncClassTrackingSheet xuất dữ liệu theo lớp. Chưa kiểm thử dịch vụ thực trong tác vụ soạn tài liệu.
- 20/11/2026 | Đề cương và slide: khóa luận K72K cung cấp cấu trúc ba chương; mã nguồn có ba bài Tin học 6–8, nhánh trả lời AI dự phòng và hai bảng báo cáo chi tiết/tổng hợp. Các số liệu hiệu quả trong hồ sơ cũ chưa dùng làm kết quả thực nghiệm.

- 2026-12-01 | A1: Claim của Codex "auth nhận claims chưa ký" đúng ở `/api/auth/session` mode GOOGLE_ID_TOKEN (không phải cookie phiên — cookie có HMAC và getServerSession đối chiếu AuthSession trong DB). `/api/auth/google/callback` xác minh qua tokeninfo nên an toàn. GET `/api/google/workspace` trả `syncLog.user` đủ cột passwordHash và `fallbackConnection` của user khác.
- 2026-12-01 | A2: route.ts của Next.js không cho export tên ngoài handler → hằng WORKSPACE_STAFF_ROLES để không export. Production thiếu NEXTAUTH_SECRET giờ làm đăng nhập lỗi 500 (cố ý) — phải có biến này trên Vercel trước khi deploy. Chưa lọc GET workspace theo lớp được phân công của giáo viên (giáo viên vẫn thấy mọi lớp như trước).

## 2026-12-17 — Kênh hỏi đáp
- Repo chưa có bảng phân công giảng dạy: "giáo viên của lớp" = GVCN (`SchoolClass.homeroomTeacherId`) ∪ giáo viên có `Assignment` cho lớp (không tính DRAFT). Nếu sau này thêm bảng phân công, chỉ cần sửa `getTeachersForClass` trong `src/lib/messaging.ts`.
- Kiểm thử thật: Postgres 16 có sẵn trong container (`/usr/lib/postgresql/16/bin`), `prisma db push` lên DB tạm rồi `next dev`, đăng nhập bằng `POST /api/auth/session {mode:"CREDENTIALS"}`.
