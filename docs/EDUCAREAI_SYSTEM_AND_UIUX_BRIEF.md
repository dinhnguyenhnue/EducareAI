# EDUCARE AI — Tài liệu Tổng quan Hệ thống, Thiết kế, Cơ sở Dữ liệu & Báo cáo UI/UX

> **Mục đích tài liệu**: Đây là tài liệu tổng hợp đầy đủ (Single-Source Context Brief) mô tả toàn bộ **Nội dung sản phẩm**, **Hệ thống thiết kế & Chuyển động (Ocean Blue 3.0)**, **Cấu hình Cơ sở dữ liệu (Prisma / 54 models)**, **Kiến trúc Route/API**, và **Số liệu Kiểm toán UI/UX** của nền tảng **EDUCARE AI** để Claude (hoặc bất kỳ trợ lý AI / chuyên gia UI/UX nào) có thể đọc hiểu toàn diện trang web mà không cần mở hàng chục file mã nguồn rời rạc.
>
> **Cập nhật theo mã nguồn**: `2026-11-22` (commit `420eb9d`, nhánh `main`)  
> **Dự án**: Hệ sinh thái Học tập Số **EDUCARE AI** — Trường Tiểu học & THCS **UNIGO**  
> **Nguyên tắc trung thực dữ liệu**: Toàn bộ thông tin dưới đây được trích xuất trực tiếp từ mã nguồn (`src/`, `prisma/schema.prisma`, `tailwind.config.ts`, `DESIGN.md`, `MOTION_SPEC.md`, `PRODUCT_SPEC.md`, `AUDIT_REPORT.md`). Không chứa giá trị bí mật từ `.env`.

---

## Mục lục

1. [Tổng quan Sản phẩm & Nội dung Trang web](#1-tổng-quan-sản-phẩm--nội-dung-trang-web)
2. [Hệ thống Vai trò (RBAC) & Bản đồ Toàn bộ Đường dẫn (Sitemap)](#2-hệ-thống-vai-trò-rbac--bản-đồ-toàn-bộ-đường-dẫn-sitemap)
3. [Cách thức Thiết kế (Design System — Ocean Blue 3.0)](#3-cách-thức-thiết-kế-design-system--ocean-blue-30)
4. [Đặc tả Chuyển động, Hiệu năng & Khả năng Truy cập (Motion & A11y)](#4-đặc-tả-chuyển-động-hiệu-năng--khả-năng-truy-cập-motion--a11y)
5. [Cấu hình Cơ sở Dữ liệu & Kiến trúc 3 Tầng](#5-cấu-hình-cơ-sở-dữ-liệu--kiến-trúc-3-tầng)
6. [Bản đồ API Backend & Bảo mật](#6-bản-đồ-api-backend--bảo-mật)
7. [Dữ liệu & Bằng chứng Phục vụ Báo cáo UI/UX](#7-dữ-liệu--bằng-chứng-phục-vụ-báo-cáo-uiux)
8. [Bộ Lệnh Kiểm chứng & Gợi ý Prompt cho Claude](#8-bộ-lệnh-kiểm-chứng--gợi-ý-prompt-cho-claude)

---

## 1. Tổng quan Sản phẩm & Nội dung Trang web

### 1.1. Định vị & Mục tiêu
**EDUCARE AI** là hệ sinh thái quản lý học tập (LMS) kết hợp **Trí tuệ nhân tạo Socratic (Google Gemini)** và **Google Workspace (Drive, Sheets, OAuth)** dành cho học sinh THCS (trọng tâm khối 6, 7, 8 — môn Tin học và các môn cốt lõi theo Chương trình GDPT 2018 / bộ sách *Kết nối tri thức với cuộc sống*).

### 1.2. Công nghệ Nền tảng (Tech Stack)
| Thành phần | Công nghệ / Phiên bản (từ `package.json`) | Ghi chú kiến trúc |
|---|---|---|
| **Framework** | Next.js `15.5.29` (App Router) | `export const dynamic = "force-dynamic"` tại `RootLayout`, hỗ trợ RSC + Client Components |
| **UI Library** | React `19.0.0`, React DOM `19.0.0` | Kết hợp TypeScript `5.7.3` |
| **Styling** | Tailwind CSS `3.4.17`, `clsx`, `tailwind-merge` | Hệ token Ocean Blue 3.0 tại `tailwind.config.ts` & `src/app/globals.css` |
| **Icons & Motion** | `lucide-react` `0.474.0`, `framer-motion` `14.12.0` | Dùng `LazyMotion features={domAnimation}` + `m.*` tối ưu bundle |
| **ORM & Database** | Prisma `6.3.1` (`@prisma/client`) | Schema định nghĩa `provider = "postgresql"` (chạy được với PostgreSQL/Supabase hoặc SQLite cô lập khi test) |
| **AI & Cloud** | Google Gemini API (server-side), Google OAuth 2.0 / OIDC, Google Drive API, Google Sheets API | Đồng bộ 2 chiều có kiểm soát + Fallback an toàn khi chưa kết nối |
| **Testing** | Node Test Runner (`tsx --test tests/*.test.ts`) | 12 bộ kiểm thử tự động (bảo mật, RBAC, DB, UI/UX A11y, Sheets, E2E luồng học sinh) |

### 1.3. Các Nhóm Chức năng / Nội dung Cốt lõi
1. **Học tập & Ôn tập theo Chương trình GDPT 2018**:
   - **Học tập thí điểm khối 6–8 (`/hoc-sinh/thi-diem`)**: Tổ chức học liệu, câu hỏi luyện tập theo môn và khối lớp, tích hợp trình xem tài liệu/ảnh Google Drive (`DriveMaterialViewer`).
   - **Ôn tập lớp 6 KNTT (`/hoc-sinh/on-tap`, `/giao-vien/on-tap`)**: Studio ôn tập môn Toán & Ngữ văn lớp 6 (Kết nối tri thức), kèm trò chơi HTML tương tác và prompt ôn tập.
   - **Lớp học & Bài giảng (`/hoc-sinh/mon-hoc`, `/giao-vien/bai-giang`)**: Bài giảng đa khối nội dung (`contentBlocks`), nhúng tài liệu Google Drive/Docs, tự đánh giá cuối bài (`SelfAssessment`).
2. **Bài tập, Nộp bài & Chấm điểm Rubric**:
   - Giáo viên giao bài tập (`INDIVIDUAL`, `GROUP`, `PROJECT`, `PRACTICE`, `EXAM`), đính kèm Rubric 4 tiêu chí.
   - Học sinh nộp bài văn bản / file / link (kiểm soát số lần nộp `maxSubmissions`, chặn nộp sau hạn qua `submission-guard.ts`).
   - Giáo viên chấm bài trên 1 màn hình (`TeacherGradingWorkspace`), có AI gợi ý nhận xét (giáo viên duyệt mới áp dụng) và tự động đồng bộ điểm sang Google Sheets.
3. **Ngân hàng Câu hỏi & Luyện tập / Kiểm tra Chống gian lận**:
   - Đáp án đúng (`correctAnswer`) và lời giải (`explanation`) chỉ lưu và chấm phía server.
   - Khi phát hành đề thi (`Assessment`), hệ thống chụp **snapshot bất biến** (`AssessmentItem`) để việc sửa Ngân hàng câu hỏi không làm thay đổi đề cũ.
   - Hỗ trợ chế độ `PRACTICE` (luyện tập nhiều lần) và `EXAM` (giới hạn thời gian server-side `expiresAt`, `idempotencyKey` chống nộp trùng).
4. **Xưởng Sáng tạo Trò chơi HTML Sandbox (`/hoc-sinh/xuong-tro-choi`, `/giao-vien/duyet-tro-choi`)**:
   - Học sinh tự thiết kế trò chơi học tập HTML đơn file (kèm khai báo nguồn SGK, công cụ AI đã dùng và đóng góp cá nhân).
   - Quét tĩnh bảo mật (`staticScanJson`), chạy trong `SandboxedHtmlGamePlayer` cô lập, có quy trình phiên bản (`ProjectVersion`) và giáo viên kiểm duyệt trước khi công khai.
5. **Trợ lý AI Tutor Socratic & Trung tâm AI (`/hoc-sinh/ai-tutor`, `/hoc-sinh/prompt-lab`, `/hoc-sinh/gemini-gems`, `FloatingAIAssistant`)**:
   - Hoạt động theo nguyên tắc **Socratic** (gợi mở tư duy, không giải bài hộ), có giới hạn phạm vi theo lớp/môn và ghi nhận nhật ký sử dụng (`AIUsageLog`).
   - Hệ thống khe chờ tích hợp (`IntegrationSlot`) cho Gemini Gems & Agent APIs.
6. **Quản trị Trường học, Nhập Excel, Chuyển lớp & Google Workspace**:
   - Import danh sách học sinh từ Excel UNIGO (có xem trước Idempotent), hỗ trợ học sinh đăng nhập không cần email cá nhân.
   - Nghiệp vụ chuyển lớp học sinh (`student-class-transfer.ts`) giữ nguyên lịch sử điểm/bài nộp.
   - Tự động tạo và đồng bộ bảng tính theo dõi lớp `EDUCARE_AI_Tracking_<Lop>` trên Google Sheets (6 tab chuẩn) và cấu trúc thư mục Google Drive `EDUCARE_AI/01..06`.

---

## 2. Hệ thống Vai trò (RBAC) & Bản đồ Toàn bộ Đường dẫn (Sitemap)

### 2.1. Ánh xạ 6 Vai trò RBAC → 4 Cổng Góc nhìn → 5 Tiền tố Đường dẫn
Định nghĩa tại `src/lib/session-token.ts`, `src/context/RoleContext.tsx` và bảo vệ tại `src/middleware.ts`:

| Cổng góc nhìn (`ViewRole`) | Vai trò RBAC (`SystemRole`) | Tiền tố đường dẫn được phép | Đặc điểm UX chính |
|---|---|---|---|
| **Học sinh (`STUDENT`)** | `STUDENT`, `COMMUNITY_USER` | `/hoc-sinh/*` | Ngôn ngữ thân thiện, khích lệ; tách rõ Luyện tập vs Kiểm tra; AI Tutor Socratic |
| **Giáo viên (`TEACHER`)** | `TEACHER` *(+ `SCHOOL_ADMIN`, `SUPER_ADMIN`)* | `/giao-vien/*` | Thao tác nhanh; chấm bài 1 màn hình; duyệt game; đồng bộ Google Sheets tức thì |
| **Phụ huynh (`PARENT`)** | `PARENT` | `/phu-huynh/*` | Minh bạch tuyệt đối (thiếu dữ liệu hiện `"Chưa có dữ liệu"`, không bịa điểm); tối ưu đọc trên mobile |
| **Quản trị (`ADMIN`)** | `SCHOOL_ADMIN`, `SUPER_ADMIN` | `/quan-tri/*` (`SCHOOL_ADMIN`, `SUPER_ADMIN`)<br>`/admin/*` (chỉ `SUPER_ADMIN`) | Dashboard SaaS; Import Excel preview; quản trị RBAC & Audit Log; `SUPER_ADMIN` có `RoleSwitcher` chuyển cả 4 góc nhìn |

### 2.2. Bản đồ Toàn bộ Trang (Page Sitemap — 51 `page.tsx` Routes)

#### A. Trang Công khai, Xác thực, Pháp lý & Nhúng (11 trang)
- `/` — Trang chủ giới thiệu hệ sinh thái EDUCARE AI & 4 cổng vai trò
- `/dang-nhap` *(alias `/login` redirect sang `/dang-nhap`)* — Đăng nhập Google OAuth / Email / Mã học sinh
- `/dang-ky` — Đăng ký tài khoản theo 4 tab vai trò (có roving tabindex)
- `/quen-mat-khau` & `/dat-lai-mat-khau` — Khôi phục mật khẩu
- `/khong-co-quyen` — Trang từ chối truy cập RBAC (403) kèm lối về trang chủ đúng vai trò
- `/chinh-sach-bao-mat`, `/privacy` — Chính sách bảo mật
- `/dieu-khoan-su-dung`, `/terms` — Điều khoản sử dụng
- `/embed/tro-choi/[slug]` — Chế độ nhúng trò chơi HTML an toàn
- *Ranh giới lỗi toàn cục*: `src/app/error.tsx` (500/Runtime Error Boundary) & `src/app/not-found.tsx` (404)

#### B. Cổng Học sinh (`/hoc-sinh/*` — 16 trang)
- `/hoc-sinh/tong-quan` — Tổng quan học tập cá nhân
- `/hoc-sinh/thi-diem` — Hub học tập thí điểm khối 6–8 (`PilotLearningHub`)
- `/hoc-sinh/mon-hoc` & `/hoc-sinh/mon-hoc/[id]` — Danh sách môn học, lớp học & chi tiết bài giảng
- `/hoc-sinh/on-tap` — Ôn tập lớp 6 (Kết nối tri thức)
- `/hoc-sinh/bai-tap` & `/hoc-sinh/bai-tap/[id]` — Danh sách bài tập & chi tiết nộp bài
- `/hoc-sinh/kiem-tra` — Luyện tập & Kiểm tra trực tuyến
- `/hoc-sinh/xuong-tro-choi` — Xưởng sáng tạo & chơi trò chơi HTML Sandbox
- `/hoc-sinh/san-pham` — Sản phẩm học tập của học sinh
- `/hoc-sinh/cong-dong` — Cộng đồng học tập & chia sẻ sản phẩm (chờ GV duyệt)
- `/hoc-sinh/ai-tutor` — Trợ lý AI Tutor Socratic
- `/hoc-sinh/prompt-lab` — Thư viện & phòng thực hành Prompt
- `/hoc-sinh/gemini-gems` — Không gian Gemini Gems theo môn học
- `/hoc-sinh/sang-tao-cung-ai` — Không gian sáng tạo cùng AI
- `/hoc-sinh/ho-so-nang-luc` — Hồ sơ năng lực & tiến độ cá nhân

#### C. Cổng Giáo viên (`/giao-vien/*` — 11 trang)
- `/giao-vien/tong-quan` — Tổng quan giảng dạy
- `/giao-vien/lop-hoc` — Quản lý lớp học phụ trách
- `/giao-vien/bai-giang` — Quản lý bài giảng & học liệu (`TeacherLessonsClient`)
- `/giao-vien/on-tap` — Studio biên soạn & xuất học liệu ôn tập (`ReviewStudio`)
- `/giao-vien/bai-tap` — Giao & quản lý bài tập (`TeacherAssignmentsClient`)
- `/giao-vien/cham-bai` — Chấm bài theo Rubric & đồng bộ Sheets (`TeacherGradingWorkspace`)
- `/giao-vien/ngan-hang-cau-hoi` — Quản lý Ngân hàng câu hỏi & đề kiểm tra
- `/giao-vien/duyet-tro-choi` — Kiểm duyệt trò chơi HTML học sinh gửi lên
- `/giao-vien/phan-tich` — Phân tích học tập & tiến bộ học sinh
- `/giao-vien/prompt-library` — Thư viện Prompt giảng dạy
- `/giao-vien/google-workspace` — Quản lý kết nối Drive/Sheets & đồng bộ lớp học

#### D. Cổng Phụ huynh (`/phu-huynh/*` — 4 trang)
- `/phu-huynh/tong-quan` — Tổng quan tình hình học tập của con
- `/phu-huynh/bai-tap-kiem-tra` — Theo dõi bài tập & kết quả kiểm tra
- `/phu-huynh/diem-manh-can-cai-thien` — Phân tích điểm mạnh & lỗ hổng kiến thức
- `/phu-huynh/goi-y-dong-hanh` — Gợi ý đồng hành học tập tại nhà

#### E. Cổng Quản trị & Super Admin (`/quan-tri/*` & `/admin/*` — 9 trang)
- `/quan-tri/tong-quan` — Tổng quan quản trị nhà trường
- `/quan-tri/nguoi-dung` — Quản lý người dùng, RBAC, Import Excel & Chuyển lớp (`UserManagementTable`)
- `/quan-tri/lop-hoc` — Quản lý lớp học & năm học
- `/quan-tri/mon-hoc` — Quản lý môn học & chương trình
- `/quan-tri/gemini-config` — Cấu hình Gemini AI & khe tích hợp
- `/quan-tri/google-integrations` — Cấu hình Google Workspace nhà trường
- `/quan-tri/nhat-ky` — Nhật ký kiểm toán hệ thống (`AuditLog`)
- `/admin/overview` — Bảng điều hành cấp `SUPER_ADMIN`
- `/admin/settings/integrations` — Chẩn đoán & cấu hình khe tích hợp sâu (`IntegrationsDiagnosticsClient`)

---

## 3. Cách thức Thiết kế (Design System — Ocean Blue 3.0)

Nguồn quy chiếu chính thức: `DESIGN.md`, `tailwind.config.ts`, `src/app/globals.css`, `src/lib/theme.ts`.

### 3.1. Triết lý Thị giác & Quy tắc Anti-AI-Slop
1. **Earned Familiarity (Sự quen thuộc đáng tin cậy)**: Giao diện học đường sạch, sáng, rõ thứ bậc thị giác; người dùng mở trang là nhận ra ngay hành động chính.
2. **Restrained Canvas + Semantic Module Accents**: Nền trang `#F8FAFC` (`--canvas`) và thẻ `#FFFFFF` (`--surface`) giữ sự thoáng đãng; màu phân hệ chỉ xuất hiện có kiểm soát ở huy hiệu đầu trang (`PageHeader`), ô biểu tượng (`w-9 h-9 rounded-xl`) và thanh tiến độ.
3. **Quy tắc cấm ("Anti-AI-Slop")**:
   - **Cấm** chữ tô chuyển sắc (`bg-clip-text text-transparent`) — giảm độ sắc nét dấu tiếng Việt.
   - **Cấm** viền lệch 1 cạnh (`border-l-4`) trên thẻ thông tin.
   - **Cấm** lạm dụng hiệu ứng kính mờ (`backdrop-blur`) trên thẻ dữ liệu tĩnh.
   - **Cấm** bo góc quá đà (`> 16px` cho panel nội dung).
   - **Cấm** dùng `window.alert()` / `window.confirm()` chặn luồng; thay bằng `useToast()` và `<Modal>`.

### 3.2. Hệ Màu 3 Lớp (Three-Layer Color Architecture)

#### Lớp 1: Màu Nền tảng & Trung tính
| Vai trò | CSS Variable / Tailwind | Mã Hex | Tương phản trên `#FFFFFF` | Ứng dụng |
|---|---|---|---|---|
| **Primary Ocean** | `--ocean-primary` / `ocean-600` | `#2563EB` | `5.17:1` (AA) | CTA chính, vòng `:focus-visible`, link điều hướng |
| **Deep Ocean** | `--ocean-deep` / `ocean-700` | `#1D4ED8` | `6.70:1` (AA) | Hover nút chính, chữ mục đang chọn |
| **Light Sky** | `--ocean-light` / `ocean-light` | `#E0F2FE` | Nền pill (chữ `#1D4ED8` đạt `5.8:1`) | Nền mục đang chọn trong Sidebar, badge thông tin |
| **Canvas** | `--canvas` / `bg-canvas` | `#F8FAFC` | — | Nền toàn trang `AppShell` |
| **Surface** | `--surface` / `bg-surface` | `#FFFFFF` | — | Nền Card, Panel, Modal, Drawer, DataTable |
| **Surface Muted** | `--surface-muted` / `bg-surface-muted` | `#F1F5F9` | — | Đầu bảng `thead`, khung `Tabs`, hover nhẹ |
| **Primary Ink** | `--ink` / `text-ink` | `#0F172A` | `17.8:1` (AAA) | Tiêu đề, nội dung chính, số liệu |
| **Muted Ink** | `--muted-ink` / `text-ink-muted` | `#64748B` | `4.76:1` (AA) | Mô tả phụ, timestamp (cấm dùng màu nhạt hơn cho chữ đọc) |
| **Border** | `--border` / `border-border` | `#E2E8F0` | — | Viền card, đường chia khối (focus chuyển `#2563EB`) |

#### Lớp 2: Màu Trạng thái Ngữ nghĩa (Luôn kèm Icon + Nhãn chữ)
- **Thành công (`status-success`)**: Chữ `#047857`, nền `#ECFDF5`, viền `#A7F3D0`
- **Cảnh báo (`status-warning`)**: Chữ `#B45309`, nền `#FFFBEB`, viền `#FDE68A`
- **Lỗi / Nguy hiểm (`status-danger`)**: Chữ `#B91C1C`, nền `#FEF2F2`, viền `#FECACA`
- **Thông tin (`status-info`)**: Chữ `#1D4ED8`, nền `#EFF6FF`, viền `#BFDBFE`

#### Lớp 3: 15 Tông Màu Phân hệ (`MODULE_THEMES` trong `src/lib/theme.ts`)
| Key | Nhãn | Hex | Key | Nhãn | Hex |
|---|---|---|---|---|---|
| `overview` | Tổng quan | `#2563EB` | `workspace` | Google Workspace | `#06B6D4` |
| `materials` | Học liệu | `#0284C7` | `community` | Cộng đồng | `#EC4899` |
| `aiTutor` | AI Tutor | `#8B5CF6` | `games` | Xưởng Trò chơi | `#6366F1` |
| `promptLab` | Prompt Lab | `#A855F7` | `notifications` | Thông báo | `#2563EB` |
| `assignments` | Bài tập | `#F97316` | `error` | Cảnh báo | `#DC2626` |
| `assessments` | Bài kiểm tra | `#F59E0B` | `success` | Thành công | `#10B981` |
| `achievements` | Thành tích | `#F59E0B` | `security` | Bảo mật & Điều hành | `#1D4ED8` |
| `progress` | Tiến độ học tập | `#10B981` | | | |

### 3.3. Kiểu chữ (Typography)
- **Sans-serif chính (`--font-sans`)**: `Plus Jakarta Sans` (nạp qua `next/font/google`, `subsets: ["latin", "vietnamese"]`, weight `400–800`, `display: "swap"`).
- **Monospace (`--font-mono`)**: `JetBrains Mono` (dùng cho điểm số, mã học sinh `HS2026-0701`, mã lớp, thời gian, mã HTML).
- **Thang chữ chuẩn**:
  - `h1` Hero: `text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.15] text-balance`
  - `h1` Trang phân hệ (`PageHeader`): `text-xl sm:text-2xl font-bold tracking-tight text-ink text-balance` (mỗi trang đúng **1 thẻ `<h1>`**)
  - `h2`/`h3` Khối & Modal: `text-sm sm:text-base font-bold text-ink`
  - Nội dung & Input: `text-xs sm:text-sm leading-relaxed` (`14px` trên form)
  - Quy tắc số liệu & tiếng Việt: Luôn dùng `tabular-nums` cho số liệu; dùng `text-balance` cho tiêu đề, `text-pretty` cho đoạn văn; ưu tiên `min-h-*` thay vì `height` cứng để không cắt dấu thanh tiếng Việt khi zoom 200%.

### 3.4. Bố cục, Bo góc, Đổ bóng & Thang Z-Index
- **Khung ứng dụng (`AppShell`)**:
  - `AppHeader`: cao `64px` (`h-16`), `sticky top-0 z-40`, 1 hàng duy nhất (BrandLogo, Breadcrumb, nút Tìm nhanh `Ctrl+K` trên cả mobile & desktop, trạng thái Workspace, `RoleSwitcher`, Thông báo, Hồ sơ).
  - `AppSidebar`: Desktop (`>= 1024px`) rộng `256px` / thu gọn `72px`; Mobile/Tablet (`< 1024px`) mở qua `<Drawer side="left" widthClass="w-[272px]">`, kèm `BottomNav` điều hướng nhanh trên di động.
  - `<main id="main-content" tabIndex={-1}>`: `p-4 sm:p-6 lg:p-8`, `max-w-[1440px] w-full mx-auto overflow-x-hidden`, nhịp dọc `space-y-6`.
- **Bo góc**: Nút/Input `rounded-button` (`10px`), Card/Modal/Table `rounded-panel` (`16px`), Badge `rounded-full`.
- **Đổ bóng**: `shadow-card` (thẻ tĩnh), `shadow-card-hover`, `shadow-panel`, `shadow-dialog` (lớp nổi), `shadow-ocean`, `shadow-ai`.
- **Thang Z-Index**: Nội dung (`z-0/10`) → Lớp phủ đóng dropdown (`z-20`) → Dropdown/Header phụ (`z-30`) → `AppHeader` & `FloatingAIAssistant` (`z-40`) → `Drawer` & Sandbox Fullscreen (`z-50`) → `Modal` (`z-[60]`) → `ToastProvider` & Skip Link (`z-[70]`–`z-[100]`).

### 3.5. Thư viện Thành phần Dùng chung (`src/components/`)
- **UI Primitives (`src/components/ui/`)**: `PageHeader`, `StatCard` *(null/empty → `"Chưa có dữ liệu"`)*, `DataTable` *(search + skeleton + empty + overflow-x-auto)*, `Modal`, `Drawer`, `OceanButton` *(7 biến thể: primary, gradient, ai, secondary, soft, ghost, danger)*, `Tabs`, `Toast` (`ToastProvider`/`useToast`), `EmptyState`, `ErrorState`, `Skeleton`, `CourseCard`, `FeatureCard`, `ChartCard`, `ProgressCard`, `AIWidget`, `BrandLogo`, `EduIllustration`, `MotionProvider`, `PageTransition`.
- **Layout (`src/components/layout/`)**: `AppShell`, `AppHeader`, `AppSidebar`, `BottomNav`, `RoleSwitcher`.
- **Domain Components**: `FloatingAIAssistant`, `StudentAiCenterTabs`, `AuthSplitShell`, `MultiFileAssetUploader`, `SandboxedHtmlGamePlayer`, `DriveMaterialViewer`.

---

## 4. Đặc tả Chuyển động, Hiệu năng & Khả năng Truy cập (Motion & A11y)

Nguồn: `MOTION_SPEC.md`, `src/lib/motion.ts`, `src/app/globals.css`.

### 4.1. Token Chuyển động
- **Easing chuẩn**: `MOTION_EASE` / `--ease-ocean`: `cubic-bezier(0.22, 1, 0.36, 1)` (Ocean Ease-Out, không nảy bounce/elastic).
- **Thời lượng**: `micro` (`150ms`), `hover` (`180ms`), `modal` (`240ms`), `sidebar` (`260ms`), `page` (`300ms`), `chart` (`550ms`).
- **Spring**: `SPRING_GENTLE` (`stiffness: 340, damping: 30, mass: 0.85`) dành cho chỉ báo trượt `layoutId` (`AppSidebar`, `Tabs`).
- **Ngân sách 60fps**: Chỉ animate `transform` và `opacity` (ngoại lệ duy nhất `transition-[width]` khi thu gọn Sidebar). Cấm dùng bounce trên `opacity`.
- **2 lớp bảo vệ `prefers-reduced-motion`**:
  1. Runtime: `<LazyMotion features={domAnimation}><MotionConfig reducedMotion="user">` trong `MotionProvider.tsx`.
  2. CSS toàn cục: `@media (prefers-reduced-motion: reduce)` trong `src/app/globals.css`.

### 4.2. Chuẩn Khả năng Truy cập (WCAG 2.1/2.2 AA) & Bộ gõ Tiếng Việt (IME)
- **Skip Link**: `<a href="#main-content">Chuyển đến nội dung chính</a>` ở đầu mọi khung trang (`AppShell`, `AuthSplitShell`, `/`, `error.tsx`, `not-found.tsx`, `/khong-co-quyen`, `/privacy`, `/terms`).
- **Top Layer & Focus Trap cho Dialog**: `Modal.tsx` và `Drawer.tsx` bắt buộc render qua `createPortal(..., document.body)` (tránh lỗi containing block từ `transform` của `PageTransition`), tự động focus phần tử đầu tiên khi mở, bẫy vòng lặp `Tab`/`Shift+Tab`, đóng bằng `Escape`/backdrop, và trả focus về nút kích hoạt khi đóng.
- **Roving Tablist**: `Tabs.tsx`, `/dang-ky`, `/hoc-sinh/cong-dong` hỗ trợ phím mũi tên (`ArrowLeft`/`ArrowRight`/`Home`/`End`), roving `tabIndex`, `aria-controls` → `role="tabpanel"`.
- **WAI-ARIA Disclosure**: Dropdown trên `AppHeader` & `RoleSwitcher` dùng `aria-expanded`, `aria-controls`, đóng bằng `Escape` và trả focus (không lạm dụng `role="menu"`).
- **Vòng Focus & Forced Colors**: `:focus-visible { outline: 2px solid #2563EB; outline-offset: 2px; }` (tương phản `5.17:1`, tương thích Windows High Contrast).
- **An toàn bộ gõ Tiếng Việt (IME-safe)**: Mọi `onKeyDown` bắt phím `Enter` để gửi dữ liệu phải kiểm tra `if (e.nativeEvent.isComposing || e.keyCode === 229) return;` để không gửi nhầm khi gõ Telex/VNI.

---

## 5. Cấu hình Cơ sở Dữ liệu & Kiến trúc 3 Tầng

### 5.1. Kiến trúc Dữ liệu 3 Tầng
1. **Tầng 1 — Primary Database (Prisma ORM — PostgreSQL / Supabase)**: Nguồn sự thật duy nhất (Single Source of Truth) cho tài khoản, RBAC, bài giảng, bài tập, đề thi, điểm số và nhật ký kiểm toán.
2. **Tầng 2 — Google Sheets (Tracking & Import/Export)**: Mỗi lớp có bảng tính `EDUCARE_AI_Tracking_<Lop>` gồm 6 tab (*Tổng quan, Danh sách HS, Tiến độ học tập, Điểm & Rubric, Sản phẩm sáng tạo, Báo cáo AI*) đồng bộ định kỳ/theo sự kiện nộp-chấm bài, cùng pipeline nhập điểm bên ngoài (`SheetImportSource` → `SheetImportRun` → `SheetImportRow` → `ImportedAttempt`).
3. **Tầng 3 — Google Drive (Lưu trữ & Sao lưu mã hóa)**: Cây thư mục chuẩn `EDUCARE_AI/01_QUAN_TRI` → `06_BACKUP/Database_Encrypted` (mã hóa `AES-256-GCM` + kiểm tra toàn vẹn `SHA-256`).

### 5.2. Biến Môi trường Cấu hình (Tên biến từ `.env.example`, không có giá trị thật)
| Biến môi trường | Vai trò |
|---|---|
| `DATABASE_URL` | Chuỗi kết nối PostgreSQL (production/Supabase) hoặc SQLite (test cô lập) |
| `NEXTAUTH_SECRET`, `NEXTAUTH_URL` | Khóa ký session token & URL ứng dụng |
| `APP_ENCRYPTION_KEY` | Khóa 32-byte hex (64 ký tự hex) mã hóa credentials/token tích hợp |
| `GEMINI_API_KEY` | Khóa API Google Gemini (chỉ chạy phía server) |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REDIRECT_URI` | Cấu hình OAuth 2.0 / OIDC kết nối Google Drive & Sheets |

### 5.3. Lược đồ Cơ sở Dữ liệu (`prisma/schema.prisma` — 54 Models, 6 Enums)

#### Enums (6)
- `Role`: `SUPER_ADMIN | SCHOOL_ADMIN | TEACHER | STUDENT | PARENT | COMMUNITY_USER | ADMIN | COMMUNITY`
- `AssignmentType`: `INDIVIDUAL | GROUP | PROJECT | PRACTICE | EXAM`
- `SubmissionStatus`: `DRAFT | SUBMITTED | LATE | RETURNED | GRADED`
- `SyncStatus`: `NONE | PENDING | SYNCED | SYNC_ERROR`
- `CommunityZone`: `CURATED | STUDENT_SHOWCASE`
- `PostStatus`: `DRAFT | PENDING | APPROVED | PUBLISHED | NEEDS_REVISION | REJECTED`

#### Nhóm 1: Định danh, RBAC & Bảo mật (7 models)
| Model | Mục đích & Trường/Ràng buộc chính |
|---|---|
| `User` | Tài khoản trung tâm (`email` unique, `googleSub` unique, `passwordHash`, `role`, `accountStatus`, `lastLoginAt`) |
| `RoleDefinition` | Danh mục vai trò chuẩn (`code` unique, `isSystem`) |
| `Permission` | Quyền chi tiết dạng `resource:action` (`code` unique, VD: `grades:write`) |
| `RolePermission` | Bảng nối Role–Permission (`@@unique([roleId, permissionId])`) |
| `UserRoleAssignment` | Gán vai trò cho User (`@@unique([userId, roleId])`) |
| `AuthSession` | Phiên đăng nhập server-side (`sessionToken` unique, `csrfToken`, `activeViewRole` cho Multi-View, `isRevoked`, `expiresAt`) |
| `AuditLog` | Nhật ký hành động bảo mật/nghiệp vụ (`actorEmail`, `actorRole`, `action`, `resource`, `status`, `details`) |

#### Nhóm 2: Hồ sơ & Tổ chức Lớp học (7 models)
| Model | Mục đích & Trường/Ràng buộc chính |
|---|---|
| `StudentProfile` | Hồ sơ học sinh (`studentCode` unique, `gradeLevel`, `classId`, `aiConfig`, `learningGoals`) |
| `TeacherProfile` | Hồ sơ giáo viên (`teacherCode` unique, `specialization`) |
| `ParentProfile` | Hồ sơ phụ huynh (`phone`) |
| `ParentStudent` | Liên kết Phụ huynh–Học sinh (`@@unique([parentId, studentId])`, `isVerified`) |
| `AcademicYear` | Năm học (`name` unique, VD `"2026-2027"`, `isCurrent`) |
| `SchoolClass` | Lớp học (`name`, `gradeLevel`, `homeroomTeacherId`, `@@unique([name, academicYearId])`) |
| `Enrollment` | Ghi danh theo năm học hỗ trợ lịch sử chuyển lớp (`status: ACTIVE/TRANSFERRED/COMPLETED`, `@@unique([studentId, classId, academicYearId])`) |

#### Nhóm 3: Chương trình, Học liệu, Bài tập & Cộng đồng (12 models)
| Model | Mục đích & Trường/Ràng buộc chính |
|---|---|
| `Subject` | Môn học theo khối (`code` unique, VD `TIN7`, `TOAN6`, `VAN6`) |
| `Topic` | Chủ đề trong môn (`orderIndex`) |
| `Lesson` | Bài giảng (`contentBlocks` JSON, `googleDocId`, `driveFileLinks` JSON, `status`) |
| `Assignment` | Bài tập giao cho lớp (`type`, `maxScore`, `rubric` JSON, `dueAt`, `maxSubmissions`, `syncStatus`) |
| `Submission` | Bài nộp học sinh (`attemptNumber`, `content`, `attachments` JSON, `score`, `rubricScores`, `aiSuggestion`, `aiSuggestionAccepted`) |
| `Grade` | Sổ điểm chính thức gắn `studentId`, `subjectId`, `academicYearId`, `gradeType` (`REGULAR/MIDTERM/FINAL/PROJECT`) |
| `LearningProgress` | Tổng hợp tiến độ theo môn (`masteryPercent`, `completedLessons`, `strengths`, `gaps`, `@@unique([studentId, subjectId])`) |
| `PeerReview` | Đánh giá đồng đẳng giữa học sinh (`criteriaScores`, `comment`, `status`) |
| `SelfAssessment` | Tự đánh giá sau bài học/bài tập (`responses` JSON, `reflection`) |
| `LearningRecord` | Dấu vết hoạt động học tập (`LESSON_VIEW`, `PRACTICE`, `ASSIGNMENT`, `AI_CHAT`, `timeSpentSeconds`) |
| `PromptTemplate` | Mẫu Prompt học tập/giảng dạy (`difficulty`, `usageGuide`, `useCount`) |
| `CommunityPost` | Bài đăng cộng đồng & trưng bày sản phẩm (`zone`, `status`, `toolsUsed`, `viewCount`) |

#### Nhóm 4: Ngân hàng Câu hỏi, Kiểm tra & Xưởng Trò chơi HTML (10 models)
| Model | Mục đích & Trường/Ràng buộc chính |
|---|---|
| `Question` | Ngân hàng câu hỏi đa môn (`code` unique, `cognitiveLevel`, `sourceBook`, `sourcePage`, `correctAnswer` server-only, `version`, `isAiDraft`, `isDemoData`) |
| `Assessment` | Đề luyện tập / kiểm tra (`code` unique, `mode: PRACTICE/EXAM`, `timeLimitMinutes`, `maxAttempts`, `revealAnswersMode`) |
| `AssessmentItem` | **Snapshot bất biến** câu hỏi trong đề (`questionVersion`, `snapshotQuestionText`, `snapshotOptionsJson`, `snapshotCorrectAnswer`) |
| `Attempt` | Lượt làm bài (`idempotencyKey` unique, `status`, `expiresAt` server-enforced, `totalScore` server-calculated) |
| `Answer` | Câu trả lời từng câu (`@@unique([attemptId, assessmentItemId])`, `isCorrect`, `earnedPoints`) |
| `Project` | Dự án trò chơi HTML học sinh (`slug` unique, `gameType`, `aiToolsUsed`, `studentContribution`, `approvedVersionId`, `playCount`) |
| `ProjectVersion` | Phiên bản mã nguồn HTML (`htmlSourceCode`, `staticScanJson`, `status`, `teacherFeedback`, `@@unique([projectId, versionNumber])`) |
| `Comment` | Bình luận plain-text trên dự án (`status: VISIBLE/HIDDEN`) |
| `Report` | Báo cáo lỗi kiến thức/kỹ thuật/bản quyền (`reason`, `status`, `resolution`) |
| `ModerationLog` | Nhật ký kiểm duyệt giáo viên/admin (`targetType`, `action`, `reason`) |

#### Nhóm 5: Kho Tệp, Tích hợp AI & Google Workspace (8 models)
| Model | Mục đích & Trường/Ràng buộc chính |
|---|---|
| `Asset` | Kho học liệu/tệp tải lên (`storageKey` unique, `sha256Checksum`, `category`, `previewMode`, `quarantineStatus`) |
| `IntegrationSlot` | Khe chờ Gemini Gems & Agent APIs (`code` unique, `kind`, `contextKey`, `secretRef` chỉ lưu tên biến env, `fallbackPrompt`) |
| `AIUsageLog` | Nhật ký token, chi phí ước tính & độ trễ của các module AI (`featureModule`, `modelName`, `totalTokens`, `estimatedCostUsd`, `latencyMs`) |
| `GoogleConnection` | Kết nối OAuth của user (`userId` unique, `scopesGranted`, `accessTokenHash`, `refreshTokenHash`, `status`) |
| `SyncLog` | Nhật ký đồng bộ Drive/Docs/Sheets/Classroom/Calendar/OAuth |
| `DriveFolderNode` | Cây thư mục Google Drive chuẩn (`folderCode` unique, `googleFolderId`, `permissionScope`, `accountMode`) |
| `ClassTrackingSheet` | Bản đồ bảng tính Google Sheets theo lớp (`@@unique([classId, academicYearId, purpose])`, `tabsJson`, `pendingNotesImportJson`) |
| `SystemBackupRecord` | Nhật ký bản sao lưu CSDL mã hóa `AES-256-GCM` & `sha256Checksum` |

#### Nhóm 6: Pipeline Nhập Google Sheets & Đánh giá Minh bạch (10 models)
| Model | Mục đích & Trường/Ràng buộc chính |
|---|---|
| `SheetImportSource` | Nguồn Sheet nhập điểm (`@@unique([spreadsheetId, sheetId])`, `mappingJson`, `timezone`) |
| `StudentExternalIdentity` | Ánh xạ mã HS ngoài Sheet → `studentProfileId` |
| `AssessmentExternalIdentity` | Ánh xạ mã đề ngoài Sheet → `assessmentId` |
| `SheetImportRun` | Phiên chạy import idempotent (`@@unique([sourceId, idempotencyKey])`, bộ đếm accepted/rejected/unchanged) |
| `SheetImportRow` | Dữ liệu staging từng dòng (`sourceRecordId` ổn định — cấm dùng số dòng, `payloadHash`, `errorCodes`) |
| `ImportedAttempt` | Lượt làm bài nhập từ Sheets (`normalizedScore`, `normalizedScore100`, `nativeAttemptId` chống đếm trùng) |
| `AttemptCorrection` | Lịch sử yêu cầu & duyệt chỉnh sửa điểm nhập |
| `ImportedAssessmentSummary` | Dữ liệu tổng hợp (`AGGREGATE_ONLY` — không bịa xu hướng/lần đầu/lần cuối) |
| `StudentAssessmentMetric` | Chỉ số tiến bộ minh bạch (`firstScore`, `latestScore`, `bestScore`, `meanScore`, `improvement` chỉ tính khi `validAttemptCount >= 2`) |
| `StudentInsight` | Nhận xét AI có trích dẫn bằng chứng thật (`evidenceRefsJson`, trạng thái `DRAFT/APPROVED/REJECTED` chờ GV duyệt) |

### 5.4. Ràng buộc An toàn CSDL
- Tuyệt đối không chạy script seed/purge (`prisma/seed.ts`, `scripts/verify-*.ts`, `scripts/optimize-and-clean-data.ts`) trên CSDL thật.
- Kiểm thử tích hợp chạy trên `DATABASE_URL` cô lập (SQLite tạm hoặc DB riêng).

---

## 6. Bản đồ API Backend & Bảo mật

### 6.1. Bảo vệ Tuyến đường (`src/middleware.ts`)
- Kiểm tra cookie phiên (`SESSION_COOKIE_NAME`) qua `verifySessionToken` trên 5 tiền tố `/admin`, `/quan-tri`, `/giao-vien`, `/hoc-sinh`, `/phu-huynh`.
- Chưa đăng nhập → chuyển hướng `/dang-nhap?callbackUrl=...`.
- Sai vai trò → chuyển hướng `/khong-co-quyen?from=...&home=...`.
- Gắn header `Cache-Control: no-store, no-cache, must-revalidate` để chống nút Back trình duyệt hiển thị lại dữ liệu sau khi đăng xuất.

### 6.2. Danh mục 27 API Route Handlers (`src/app/api/**`)
| Nhóm API | Endpoints | Chức năng chính |
|---|---|---|
| **Xác thực & Phiên (8)** | `/api/auth/google`, `/api/auth/google/callback`, `/api/auth/register`, `/api/auth/session`, `/api/auth/logout`, `/api/auth/forgot-password`, `/api/auth/reset-password`, `/api/auth/view-switch` | OAuth/OIDC Google (bảo toàn workspace scopes với `include_granted_scopes`), đăng ký, quản lý phiên, đổi góc nhìn `SUPER_ADMIN` |
| **Quản trị (3)** | `/api/admin/users`, `/api/admin/import-students`, `/api/admin/integrations/config` | CRUD người dùng, chuyển lớp, import học sinh từ Excel, cấu hình tích hợp |
| **Giảng dạy & Đánh giá (6)** | `/api/teacher/lessons`, `/api/teacher/assignments`, `/api/submissions`, `/api/grading`, `/api/review/generate`, `/api/sheets/import` | Bài giảng, bài tập, nộp bài, chấm điểm Rubric (auto-sync Sheets), tạo gói ôn tập, nhập điểm từ Sheets |
| **Tin học & Xưởng Game (5)** | `/api/tin-hoc/questions`, `/api/tin-hoc/assessments`, `/api/tin-hoc/projects`, `/api/tin-hoc/game-plays`, `/api/game-frame` | Ngân hàng câu hỏi, đề thi & chấm server-side, dự án game HTML, thống kê lượt chơi, iframe sandbox |
| **AI & Tích hợp (5)** | `/api/ai/chat`, `/api/google/workspace`, `/api/integrations/slots`, `/api/assets`, `/api/assets/[id]` | Trò chuyện AI Tutor Socratic, thao tác Google Drive/Sheets, quản lý khe tích hợp Gems, upload & phục vụ tệp học liệu |

---

## 7. Dữ liệu & Bằng chứng Phục vụ Báo cáo UI/UX

Nguồn: `AUDIT_REPORT.md` (lượt kiểm toán ngày `2026-11-15` với Playwright Headless Chromium + bộ test tự động).

### 7.1. Bảng Điểm Đánh giá 9 Tiêu chí UI/UX (Thang 1–5)
| # | Tiêu chí đánh giá | Trước tối ưu | Sau QA Trình duyệt | Bằng chứng cốt lõi |
|---|---|---|---|---|
| 1 | Phù hợp người dùng & mục tiêu | `4.0 / 5` | **`4.5 / 5`** | 4 cổng vai trò rõ ràng, số liệu trung thực, gỡ bỏ chuỗi gán cứng `"Thầy Tuấn"` |
| 2 | Khả năng tìm & sử dụng chức năng | `3.5 / 5` | **`4.5 / 5`** | Tìm nhanh `Ctrl+K` hoạt động cả mobile `375px` & desktop; có empty state; Skip-link `#main-content` |
| 3 | Tính nhất quán & bản sắc giao diện | `3.5 / 5` | **`4.5 / 5`** | Bỏ gradient clip-text trên trang chủ; hợp nhất 8/8 modal về `<Modal>` Ocean Blue dùng `createPortal` |
| 4 | Responsive (`375px`, `768px`, `1440px`) | `3.5 / 5` | **`4.5 / 5`** | **24/24 khung nhìn PASS** (`overflowX = false`, sửa dứt điểm lỗi tràn `450px` trang chủ mobile `LIVE-01`) |
| 5 | Khả năng truy cập (Accessibility) | `3.0 / 5` | **`4.5 / 5`** | Focus Trap `Tab`/`Shift+Tab`, trả focus khi đóng Modal/Drawer/FAB, Roving Tablist, WAI-ARIA Disclosure |
| 6 | Trạng thái & phản hồi tương tác | `3.0 / 5` | **`4.5 / 5`** | `0` lệnh `window.alert()`, có `error.tsx` & `not-found.tsx`, `role="alert"` & `role="status"` + Toast |
| 7 | Chất lượng hiệu ứng (Motion) | `4.0 / 5` | **`4.5 / 5`** | `LazyMotion` + 2 lớp `prefers-reduced-motion`, đóng/mở mượt không gây `CLS` |
| 8 | Hiệu năng (Build & Runtime) | `4.5 / 5` | **`4.5 / 5`** | `First Load JS shared by all = 103 kB`, `0` dependency mới, `CLS = 0.0000`, `LCP = 568–1212 ms` |
| 9 | Khả năng bảo trì (Maintainability) | `3.5 / 5` | **`4.5 / 5`** | Hệ component chuẩn + bộ tài liệu `DESIGN`/`MOTION_SPEC`/`PRODUCT_SPEC`/`AUDIT_REPORT` + test tự động |
| — | **Trung bình toàn hệ thống** | **`3.61 / 5`** | **`4.50 / 5`** | **9/9 tiêu chí đạt 4.5 / 5** |

### 7.2. Số liệu Hiệu năng & Responsive Đo Trực tiếp (Chromium)
- **Kích thước Build**: `First Load JS shared by all = 103 kB`, `Middleware = 34.9 kB`.
- **Core Web Vitals đo qua `PerformanceObserver`**:
  - `/` (`1440×900`): `TTFB = 107 ms`, `FCP = 156 ms`, `LCP = 640 ms`, `CLS = 0.0000`, `0` lỗi JS/hydration.
  - `/` (`375×812`): `TTFB = 99 ms`, `FCP = 144 ms`, `LCP = 568 ms`, `CLS = 0.0000`, `0` lỗi JS/hydration.
  - `/quan-tri/nguoi-dung` (`1440×900`): `TTFB = 165 ms`, `FCP = 204 ms`, `LCP = 1212 ms`, `CLS = 0.0000`, `0` lỗi JS/hydration.
- **Responsive**: Đã xác minh 8 tuyến trang × 3 độ rộng (`375×812`, `768×1024`, `1440×900`) = **24/24 PASS** (`scrollWidth === innerWidth`).

### 7.3. Các Hạng mục Đã sửa Dứt điểm & Các Hạng mục Cần Kiểm định Bổ sung khi Báo cáo
- **Đã khắc phục triệt để trong lượt QA 2026-11-15**:
  - `F-01`..`F-07`: Xóa sạch `window.alert()`, bổ sung `error.tsx`/`not-found.tsx`, Skip-link, mobile `Ctrl+K`, bỏ gradient text.
  - `QA-01`..`QA-06`: Focus Trap & `aria-labelledby`, hợp nhất 8/8 hộp thoại dùng `<Modal>`, Roving Tablist, chuẩn hóa WAI-ARIA Disclosure & `FloatingAIAssistant`.
  - `LIVE-01`..`LIVE-05`: Sửa tràn ngang trang chủ mobile, bọc `createPortal(..., document.body)` cho `Modal`/`Drawer`, sửa trả focus khi đóng `Ctrl+K` và FAB.
- **Tính năng mới bổ sung sau ngày 2026-11-15 (commit `c68a95d` → `420eb9d`) — nên đưa vào phạm vi QA trình duyệt đợt kế tiếp**:
  - `/hoc-sinh/thi-diem` (`PilotLearningHub.tsx`), `/hoc-sinh/on-tap`, `/giao-vien/on-tap` (`ReviewStudio.tsx`), `DriveMaterialViewer.tsx`, luồng chuyển lớp trong `UserManagementTable.tsx`.
- **Giới hạn minh bạch cần nêu trong báo cáo**:
  1. Chưa kiểm thử phát âm thực tế bằng trình đọc màn hình độc lập (**NVDA / VoiceOver**).
  2. Chưa đo chỉ số **INP** trên chuỗi tương tác dài và chưa chạy điểm tổng hợp **Lighthouse CLI**.
  3. Đề xuất đánh bóng `P2/P3`: rà soát `IME-safe Enter Submit` (`isComposing || keyCode === 229`) trên tất cả ô chat/tìm kiếm mới và thêm `overscroll-behavior: contain` trong vùng cuộn `Modal`/`Drawer`.

---

## 8. Bộ Lệnh Kiểm chứng & Gợi ý Prompt cho Claude

### 8.1. Lệnh Kiểm tra Chuẩn & 12 Bộ Kiểm thử Tự động (`tests/`)
```powershell
pnpm install --frozen-lockfile
pnpm exec prisma validate
pnpm exec tsc --noEmit
pnpm test
pnpm build
```
Danh sách 12 file test trong `tests/`:
`asset-validation.test.ts`, `auto-sheets-and-class-transfer.test.ts`, `db-integration.test.ts`, `grade6-demo.test.ts`, `html-sandbox.test.ts`, `integration-slots.test.ts`, `pilot-grade6-8.test.ts`, `sheets-and-metrics.test.ts`, `student-journey-e2e.test.ts`, `student-no-email-and-integrations.test.ts`, `submission-and-rbac.test.ts`, `uiux-accessibility.test.ts`.

### 8.2. Tài liệu Gốc Liên quan trong Repo
- [DESIGN.md](file:///d:/Educare_AI/DESIGN.md) — Hệ thống thiết kế Ocean Blue 3.0
- [MOTION_SPEC.md](file:///d:/Educare_AI/MOTION_SPEC.md) — Đặc tả chuyển động & hiệu năng
- [PRODUCT_SPEC.md](file:///d:/Educare_AI/PRODUCT_SPEC.md) — Đặc tả sản phẩm & luồng người dùng
- [AUDIT_REPORT.md](file:///d:/Educare_AI/AUDIT_REPORT.md) — Báo cáo kiểm toán UI/UX & Live Browser QA
- [prisma/schema.prisma](file:///d:/Educare_AI/prisma/schema.prisma) — Lược đồ cơ sở dữ liệu đầy đủ

### 8.3. Gợi ý Prompt khi gửi file này cho Claude
> *"Hãy đọc toàn bộ file `docs/EDUCAREAI_SYSTEM_AND_UIUX_BRIEF.md`. Dựa trên kiến trúc sản phẩm, hệ thống thiết kế Ocean Blue 3.0, lược đồ CSDL 54 bảng và số liệu kiểm toán UI/UX thực tế trong tài liệu, hãy giúp tôi: (1) viết báo cáo UI/UX chuyên nghiệp để trình bày trước hội đồng/ban giám hiệu, hoặc (2) đề xuất kế hoạch nâng cấp UX cho các phân hệ mới (`/hoc-sinh/thi-diem`, `/giao-vien/on-tap`) mà vẫn giữ nguyên bản sắc Ocean Blue và ràng buộc kỹ thuật."*


---

## 9. Phụ lục Cập nhật Tái cấu trúc Tổng thể IA & Visual/Motion Overhaul (2026-11-22)

1. **Tổng số Tuyến Trang (`page.tsx`)**: **52 tuyến** (51 tuyến gốc được bảo toàn 100% + 1 tuyến mới `/quan-tri/tich-hop` là Hub Tích hợp hợp nhất; trang `/design-lab` chỉ mở ở môi trường development).
2. **Cấu trúc Thanh bên (`AppSidebar`) sau tái cấu trúc**:
   - **Học sinh (`STUDENT`)**: 5 nhóm, 7 mục (gộp 3 tab học tập `StudentLearningTabs`, 4 tab sáng tạo `StudentCreativeTabs`, 4 tab trợ lý AI `StudentAiCenterTabs`).
   - **Giáo viên (`TEACHER`)**: 5 nhóm, 10 mục (hàng đợi *"Việc cần làm hôm nay"*, gộp 2 tab Lớp & Phân tích `TeacherClassAnalyticsTabs` kèm duyệt nhận xét AI `TeacherInsightReviewList`, chấm bài 1 màn hình có bộ lọc `?trang-thai=cho-cham` và nút *"Lưu & chấm bài tiếp"*).
   - **Phụ huynh (`PARENT`)**: 4 nhóm, 4 mục + bộ chọn con cố định `ParentChildSwitcher` (`?studentId=...`).
   - **Quản trị (`ADMIN`)**: 4 nhóm, 6 mục (gộp 2 tab Lớp & Môn học `AdminSchoolTabs`, Hub Tích hợp `/quan-tri/tich-hop` 4 mức trạng thái thực, nhập học sinh Excel `?nhap=excel`).
3. **Hệ thống Thị giác & Chuyển động (`Phase V`)**:
   - Token 3 lớp OKLCH hỗ trợ **Light / Dark / System** không chớp trắng (`THEME_INIT_SCRIPT`) + 4 sắc độ vai trò (`data-role="student|teacher|parent|admin"`).
   - Công tắc **"Giảm hiệu ứng chuyển động"** (`#toggle-reduced-motion`) ngay trên `AppHeader` + tự động tắt chuyển động & ẩn bong bóng AI khi học sinh đang làm đề thi chính thức (`data-exam-active="true"`).
   - Bộ kiểm thử tự động đạt **95+/95+ tests PASS** trên 16 file test trong `tests/`, `First Load JS shared by all = 103 kB`.
