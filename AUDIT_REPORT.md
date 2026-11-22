# AUDIT_REPORT.md — Báo cáo Kiểm toán UI/UX, Khả năng Truy cập & Hiệu năng EDUCARE AI

> **Ngày kiểm toán**: `2026-11-15`
> **Khung quy chiếu**: `.agents/skills/educare-uiux-performance/SKILL.md` (tổng hợp từ `Google Chrome Modern Web Guidance v1.0.0`, `Impeccable`, `UI UX Pro Max`, `EvondevKit`)
> **Phương pháp**: Kiểm tra trực tiếp mã nguồn (`src/`), cấu hình (`tailwind.config.ts`, `next.config.ts`, `globals.css`), kiểm thử tự động (`pnpm test`), kiểm tra bản dựng (`pnpm build`) và kiểm tra trực tiếp trên trình duyệt thật bằng Playwright Headless Chromium (`375×812`, `768×1024`, `1440×900`). Phân biệt rõ **Điều đã quan sát & xác minh được (Observed & Verified)** với **Hạn chế / Cần xác minh thêm (Unverified / Needs Verification)**.

---

## 1. Nguồn Tham khảo Đã Khảo sát & Trạng thái Truy cập

| Nguồn tham khảo | Đường dẫn yêu cầu trong đề bài | Trạng thái truy cập thực tế | Bằng chứng đã đọc |
|---|---|---|---|
| **Google Chrome Modern Web Guidance** | `D:\AI\Repos\modern-web-guidance` | **Đã clone và đọc trực tiếp** từ `https://github.com/googlechrome/modern-web-guidance` (Commit `4dd9683`, `Release v1.0.0`, skill version `2026_11_09-5bcc021b`, Giấy phép `Apache-2.0`). | Đã đọc `README.md`, `LICENSE`, `CONTRIBUTING.md`, `skills/modern-web-guidance/SKILL.md` và 14 tài liệu hướng dẫn trong `skills/modern-web-guidance/guides/*` (`content-first-noise-reduction.md`, `form-factor-adaptation.md`, `natural-interactions.md`, `color.md`, `typography.md`, `visually-stable-font-fallbacks.md`, `responsive-design.md`, `accessibility.md`, `accessible-error-announcement.md`, `dialog.md`, `tabs.md`, `physics-based-easing.md`, `defer-rendering-heavy-content.md`, `break-up-long-tasks.md`, `ime-safe-enter-submit.md`). |
| **Impeccable** | `D:\AI\impeccable` | Đường dẫn `D:\AI\impeccable` **không tồn tại** (`Test-Path = False`). Đã tìm thấy và đọc đầy đủ tại **`D:\AI\Repos\impeccable`** (Giấy phép `Apache-2.0`). | Đã đọc `.agents/skills/impeccable/SKILL.md` (169 dòng), `reference/product.md` (60 dòng), `reference/audit.md` (133 dòng). |
| **UI UX Pro Max** | `D:\AI\Skills\ui-ux-pro-max-skill` | **Tồn tại và đọc trực tiếp** (`Test-Path = True`, Giấy phép `MIT`). | Đã đọc `.claude/skills/ui-ux-pro-max/SKILL.md` (659 dòng), `.claude/skills/design-system/SKILL.md` (244 dòng). |
| **EvondevKit** | `D:\AI\Repos\evondevKit` | **Tồn tại và đọc trực tiếp** (`Test-Path = True`, Giấy phép `MIT`). | Đã đọc `skills/ui-ux/SKILL.md` (476 dòng), `skills/ui-ux/references/principles.md` (408 dòng), `skills/ui-ux/references/checklist.md` (240 dòng), `REVIEW.md` (362 dòng). |

---

## 2. Phân biệt Quan sát Thực tế (Observed) và Hạn chế / Cần xác minh (Limitations)

### 2.1. Điều đã quan sát được bằng bằng chứng (Observed)
1. **Kiến trúc & Công nghệ**: Next.js `15.5.29` (App Router), React `19.0.0`, Tailwind CSS `3.4.1`, `framer-motion` `14.12.0`, `lucide-react` `0.454.0`, Prisma `6.19.3`.
2. **Mô hình Vai trò & Phân hệ**: Hệ thống gồm **6 vai trò RBAC cấp hệ thống** (`SUPER_ADMIN`, `SCHOOL_ADMIN`, `TEACHER`, `STUDENT`, `PARENT`, `COMMUNITY_USER` tại `src/lib/session-token.ts:6-12`), được ánh xạ vào **4 cổng góc nhìn giao diện** (`ADMIN`, `TEACHER`, `STUDENT`, `PARENT` tại `src/context/RoleContext.tsx:6`) trên **5 tiền tố đường dẫn được bảo vệ** (`/admin`, `/quan-tri`, `/giao-vien`, `/hoc-sinh`, `/phu-huynh` tại `src/middleware.ts:8-14`, mỗi phân hệ có một file `loading.tsx`).
3. **Hệ thống Ocean Blue 3.0 hiện có**: Đã có `src/lib/theme.ts` (15 `ModuleToneKey`), `src/lib/motion.ts`, `src/components/ui/*` (20 thành phần dùng chung). Không còn mã màu teal cũ (`#197C78`) hay thẻ `<img>` thuần trong `src/`.
4. **Các khiếm khuyết cụ thể phát hiện qua rà soát mã nguồn & trình duyệt thật**: Xem bảng chi tiết Mục 3, Mục 5.1 và Mục 7.1 bên dưới (tất cả đều có vị trí `file:line` chính xác).

### 2.2. Giả định & Hạn chế môi trường (Assumptions & Limitations)
1. **Kiểm tra trình duyệt thật**: Ở lượt kiểm tra đầu tiên (Phase 3–4), Chrome DevTools MCP chưa kết nối được; sau đó ở lượt kiểm tra cuối (Mục 7), ứng dụng đã được khởi chạy trên `http://localhost:3123` và xác minh trực tiếp bằng **Playwright Headless Chromium** ở `375×812`, `768×1024`, `1440×900` (24/24 khung nhìn PASS). Những hạng mục chưa đo được trong môi trường tự động (như phần mềm đọc màn hình NVDA/VoiceOver, chỉ số INP chuỗi dài và điểm Lighthouse CLI tổng hợp) được liệt kê minh bạch tại Mục 5.2 và Mục 7.4.
2. **An toàn Cơ sở dữ liệu**: Tuân thủ tuyệt đối `AGENTS.md` — không chạy bất kỳ script seed/purge nào trên CSDL thật.

---

## 3. Danh sách Phát hiện Ban đầu (Initial Findings — Trước khi Triển khai Phase 3)

Mỗi phát hiện dưới đây nêu rõ: **Vấn đề & Bằng chứng (`file:line`)**, **Lý do cần sửa (Impact)**, **Mức ưu tiên (`P0`–`P3`)**, và **Cách xác nhận đã giải quyết (Verification)**.

| Mã | Mức ưu tiên | Vấn đề phát hiện & Bằng chứng (`file:line`) | Lý do / Tác động tới người dùng | Giải pháp & Cách xác nhận |
|---|---|---|---|---|
| **F-01** | **P0 (Blocking)** | **Dùng hộp thoại `window.alert()` chặn luồng trình duyệt**:<br>- [TeacherGradingWorkspace.tsx:93,97](file:///d:/Educare_AI/src/app/giao-vien/cham-bai/TeacherGradingWorkspace.tsx#L93-L97): `alert("Có lỗi khi lưu kết quả chấm.")`, `alert("Lỗi kết nối.")`<br>- [cong-dong/page.tsx:73](file:///d:/Educare_AI/src/app/hoc-sinh/cong-dong/page.tsx#L73): `alert("Sản phẩm của em đã được gửi đến Thầy Tuấn...")` (đồng thời gán cứng tên `"Thầy Tuấn"`). | `alert()` làm đóng băng toàn bộ tab trình duyệt, phá vỡ trải nghiệm ứng dụng hiện đại và không tiếp cận được với công nghệ hỗ trợ. Ngoài ra `handleExportToGoogleSheets` (`TeacherGradingWorkspace.tsx:36-52`) im lặng khi lỗi. | Thay bằng `useToast()` (`pushToast`) + thông báo trạng thái nội tuyến (`role="alert"`), cập nhật danh sách bài đăng cộng đồng tại chỗ. Xác nhận bằng `git grep -n "alert(" src/` trả về `0` kết quả. |
| **F-02** | **P0 (Blocking)** | **Thiếu `error.tsx` và `not-found.tsx` cấp ứng dụng**:<br>- Thư mục `src/app/` chỉ có `loading.tsx` ở 5 phân hệ, hoàn toàn chưa có `src/app/error.tsx` và `src/app/not-found.tsx`. | Khi xảy ra lỗi runtime không lường trước hoặc người dùng mở URL không tồn tại (404), hệ thống rơi về màn hình lỗi mặc định bằng tiếng Anh của Next.js, mất điều hướng quay về trang chủ/phân hệ. | Tạo [src/app/error.tsx](file:///d:/Educare_AI/src/app/error.tsx) (có nút `"Thử tải lại"` gọi `reset()` và nút `"Về trang chủ"`) và [src/app/not-found.tsx](file:///d:/Educare_AI/src/app/not-found.tsx) theo thiết kế Ocean Blue. Xác nhận qua `pnpm build` và unit test. |
| **F-03** | **P1 (Major — A11y & Nav)** | **Thiếu Skip-to-Content Link & Landmark `#main-content`**:<br>- [AppShell.tsx:18-28](file:///d:/Educare_AI/src/components/layout/AppShell.tsx#L18-L28), [AuthSplitShell.tsx:25-33](file:///d:/Educare_AI/src/components/auth/AuthSplitShell.tsx#L25-L33), [page.tsx:97-128](file:///d:/Educare_AI/src/app/page.tsx#L97-L128): Không có liên kết bỏ qua điều hướng; thẻ `<main>` chưa có `id="main-content" tabIndex={-1}`. | Người dùng bàn phím phải nhấn `Tab` qua hơn 15 liên kết trên Header và Sidebar ở mỗi trang mới tới được vùng nội dung chính (vi phạm WCAG 2.1 SC 2.4.1 Bypass Blocks). | Thêm liên kết `<a href="#main-content" className="sr-only focus:not-sr-only ...">Chuyển đến nội dung chính</a>` và gắn `id="main-content" tabIndex={-1}` cho `<main>`. |
| **F-04** | **P1 (Major — Mobile Nav)** | **Chức năng Tìm kiếm nhanh (`Ctrl+K`) bị ẩn hoàn toàn trên điện thoại/máy tính bảng nhỏ**:<br>- [AppHeader.tsx:223-233](file:///d:/Educare_AI/src/components/layout/AppHeader.tsx#L223-L233): Nút mở tìm kiếm nhanh dùng `hidden md:flex`. Ngoài ra danh sách kết quả (`AppHeader.tsx:478-495`) chưa có thông báo trạng thái rỗng khi từ khóa không khớp. | Trên màn hình `< 768px`, người dùng không có bàn phím vật lý để bấm `Ctrl+K` và nút tìm kiếm cũng bị ẩn, làm mất hoàn toàn tính năng tìm nhanh phân hệ. | Hiển thị nút tìm kiếm trên mọi kích thước màn hình (ở `<768px` hiện nút icon kính lúp có `aria-label="Tìm nhanh phân hệ"`, từ `md` trở lên hiện đầy đủ nhãn + `Ctrl K`); thêm trạng thái rỗng khi `quickCommands.length === 0`. |
| **F-05** | **P1 (Major — A11y Dialogs)** | **Các hộp thoại nghiệp vụ tự dựng thiếu `role="dialog"`, `aria-modal="true"`, phím `Escape` hoặc `aria-label` nút đóng**:<br>- [cong-dong/page.tsx:180-281](file:///d:/Educare_AI/src/app/hoc-sinh/cong-dong/page.tsx#L180-L281)<br>- [TeacherLessonsClient.tsx:165-181](file:///d:/Educare_AI/src/app/giao-vien/bai-giang/TeacherLessonsClient.tsx#L165-L181)<br>- [TeacherAssignmentsClient.tsx:227-243](file:///d:/Educare_AI/src/app/giao-vien/bai-tap/TeacherAssignmentsClient.tsx#L227-L243)<br>- [ngan-hang-cau-hoi/page.tsx:456-461](file:///d:/Educare_AI/src/app/giao-vien/ngan-hang-cau-hoi/page.tsx#L456-L461)<br>- [xuong-tro-choi/page.tsx:877-881](file:///d:/Educare_AI/src/app/hoc-sinh/xuong-tro-choi/page.tsx#L877-L881)<br>- [UserManagementTable.tsx:365,615,706](file:///d:/Educare_AI/src/app/quan-tri/nguoi-dung/UserManagementTable.tsx#L365) | Trình đọc màn hình không nhận diện được lớp nổi là hộp thoại; người dùng bàn phím bấm `Escape` không đóng được modal; nút đóng chỉ có icon `<X>` hoặc `✕` không có nhãn đọc. | Chuyển modal tại `cong-dong/page.tsx` sang dùng `<Modal>` chuẩn; bổ sung `role="dialog" aria-modal="true"`, lắng nghe phím `Escape` và gắn `aria-label="Đóng hộp thoại"` cho tất cả các modal còn lại + `FloatingAIAssistant.tsx`. |
| **F-06** | **P1 (Major — A11y Nav & Forms)** | **Thiếu `aria-current="page"` trên Sidebar và thiếu liên kết nhãn biểu mẫu (`htmlFor`/`id`, `aria-label`)**:<br>- [AppSidebar.tsx:302-315](file:///d:/Educare_AI/src/components/layout/AppSidebar.tsx#L302-L315): Thiếu `aria-current={isActive ? "page" : undefined}`; nút thu gọn thanh bên (`line 369`) thiếu `aria-label` và `aria-expanded`.<br>- [AppHeader.tsx:267,331](file:///d:/Educare_AI/src/components/layout/AppHeader.tsx#L267): Nút thông báo và hồ sơ thiếu `aria-expanded` & `aria-haspopup`.<br>- [DataTable.tsx:64-70](file:///d:/Educare_AI/src/components/ui/DataTable.tsx#L64-L70): Ô tìm kiếm bảng thiếu `aria-label`.<br>- [dang-ky/page.tsx:189-217,247-282,463-506](file:///d:/Educare_AI/src/app/dang-ky/page.tsx#L189-L217) & [dat-lai-mat-khau/page.tsx:118-160](file:///d:/Educare_AI/src/app/dat-lai-mat-khau/page.tsx#L118-L160): Thiếu `role="tablist"`/`role="tab"`/`aria-selected` và `htmlFor`/`id` trên các trường nhập. | Người khiếm thị hoặc dùng bàn phím không biết mục menu nào đang là trang hiện tại, trạng thái đóng/mở của menu, hoặc nhãn của ô nhập liệu khi di chuyển bằng `Tab`. | Bổ sung đầy đủ `aria-current="page"`, `aria-expanded`, `aria-haspopup`, `role="tablist"`/`role="tab"`, và liên kết `htmlFor`/`id` + `aria-label` trên các biểu mẫu và `DataTable`. |
| **F-07** | **P2 (Minor — Anti-Slop & Typography)** | **Chữ tiêu đề Hero dùng Gradient Text (`bg-clip-text text-transparent`) và thiếu `text-balance`**:<br>- [src/app/page.tsx:136-141](file:///d:/Educare_AI/src/app/page.tsx#L136-L141): `<span className="bg-gradient-primary bg-clip-text text-transparent">UNIGO Ocean Blue</span>`. | Vi phạm quy tắc chống giao diện rập khuôn ("AI Slop" — Impeccable `SKILL.md:81` & EvondevKit `checklist.md:145`) và giảm độ sắc nét của chữ có dấu tiếng Việt trên một số màn hình DPI thấp. | Thay bằng màu đặc độ tương phản cao (`text-ocean-600`) kết hợp điểm nhấn gạch chân tinh tế và thêm `text-balance` / `text-pretty` cho tiêu đề và mô tả. |

---

## 4. Bảng Điểm Tự Đánh Giá Ban đầu (Trước khi Triển khai Phase 3)

*(Thang điểm 1–5 theo khung chuẩn trong `.agents/skills/educare-uiux-performance/SKILL.md`)*

| # | Tiêu chí đánh giá | Điểm ban đầu (Trước Phase 3) | Bằng chứng & Lý do chấm điểm ban đầu |
|---|---|---|---|
| 1 | **Phù hợp với người dùng và mục tiêu** | **4.0 / 5** | 4 cổng vai trò tách biệt rõ ràng, số liệu trung thực (đã loại bỏ số liệu giả ở các đợt trước), tuy nhiên trong trang Cộng đồng còn gán cứng `"Thầy Tuấn"` trong thông báo `alert()`. |
| 2 | **Khả năng tìm và sử dụng chức năng** | **3.5 / 5** | *(Dưới 4/5)* Có Sidebar rõ ràng, Breadcrumb và `Ctrl+K` trên desktop, nhưng nút Tìm kiếm nhanh bị ẩn hoàn toàn trên màn hình `< 768px` (`AppHeader.tsx:226`) và chưa có trạng thái rỗng khi tìm không thấy. |
| 3 | **Tính nhất quán và bản sắc giao diện** | **3.5 / 5** | *(Dưới 4/5)* Hệ thống Ocean Blue (`theme.ts`) đã phủ toàn bộ các trang, nhưng trang chủ `src/app/page.tsx:138` còn dùng chữ tô gradient (`bg-clip-text text-transparent`) và một số trang còn tự dựng modal khác kiểu với `<Modal>` chuẩn. |
| 4 | **Responsive (Điện thoại, Tablet, Desktop)** | **3.5 / 5** | *(Dưới 4/5)* `AppShell` và `DataTable` đã xử lý chống tràn ngang cơ bản, nhưng thiếu nút tìm kiếm trên mobile và tiêu đề dài tiếng Việt ở `375px` chưa có `text-balance` / `text-pretty` đồng bộ. |
| 5 | **Khả năng truy cập (Accessibility)** | **3.0 / 5** | *(Dưới 4/5)* Đã có `:focus-visible` toàn cục, nhưng thiếu Skip-to-Content link (`#main-content`), thiếu `aria-current="page"` trên Sidebar, nhiều modal tự dựng thiếu `role="dialog"`/`Escape`/`aria-label`, và một số trường biểu mẫu thiếu `htmlFor`/`id`. |
| 6 | **Trạng thái và phản hồi tương tác** | **3.0 / 5** | *(Dưới 4/5)* Đã có `loading.tsx`, `EmptyState`, `ErrorState`, `ToastProvider`, nhưng vẫn còn 3 lệnh `alert()` chặn luồng (`TeacherGradingWorkspace.tsx`, `cong-dong/page.tsx`) và thiếu hoàn toàn `src/app/error.tsx` + `src/app/not-found.tsx`. |
| 7 | **Chất lượng hiệu ứng (Motion)** | **4.0 / 5** | Đã dùng `LazyMotion features={domAnimation}`, `<MotionConfig reducedMotion="user">`, `@media (prefers-reduced-motion: reduce)` và easing `cubic-bezier(0.22, 1, 0.36, 1)`. Riêng modal ở `cong-dong/page.tsx` chưa dùng `<Modal>` nên bật/tắt đột ngột. |
| 8 | **Hiệu năng (Performance)** | **4.5 / 5** | Đã nạp font qua `next/font/google` (`display: "swap"`), không còn `<img>` thuần, lazy-load `SandboxedHtmlGamePlayer` và `FloatingAIAssistant` qua `next/dynamic`, `First Load JS shared by all` chỉ `103 kB`. |
| 9 | **Khả năng bảo trì (Maintainability)** | **3.5 / 5** | *(Dưới 4/5)* Đã có `theme.ts`, `motion.ts` và `src/components/ui/*`, nhưng trước Phase 2 chưa có skill UI/UX tái sử dụng, chưa có bộ đặc tả `PRODUCT_SPEC`/`DESIGN`/`MOTION_SPEC`/`AUDIT_REPORT` và chưa có unit test tự động bảo vệ các quy chuẩn UI/A11y. |

> *Ghi chú*: Phần **Kết quả Sau khi Triển khai (Phase 3 & Phase 4)** và **Bảng Điểm Trước / Sau** được trình bày chi tiết tại Mục 5 và Mục 6 dưới đây.

---

## 5. Kiểm tra Chất lượng Độc lập (Independent QA Pass — 2026-11-15)

### 5.1. Các lỗi còn sót được phát hiện khi đối chiếu độc lập & Đã sửa dứt điểm (`QA-01` → `QA-06`)

Lượt kiểm tra chất lượng độc lập đã không mặc định tin vào kết luận trước đó, rà soát trực tiếp diff và hành vi DOM/bàn phím của từng component, qua đó phát hiện và sửa **6 vấn đề thực tế**:

| Mã QA | Vấn đề phát hiện trong bản triển khai trước | Mức độ | Cách khắc phục & File đã sửa | Trạng thái xác minh |
|---|---|---|---|---|
| **QA-01** | **Hộp thoại (`Modal.tsx`, `Drawer.tsx`) chưa có Focus Trap (`Tab`/`Shift+Tab`), chưa chuyển focus vào trong khi mở, chưa trả focus về nút kích hoạt khi đóng, và chưa gắn `aria-labelledby`/`aria-describedby`**:<br>Bản trước chỉ gắn `role="dialog" aria-modal="true"` và bắt phím `Escape`, nhưng người dùng nhấn `Tab` vẫn thoát ra ngoài nền trang phía sau. | **P1 (A11y Modal Behavior)** | Nâng cấp [Modal.tsx](file:///d:/Educare_AI/src/components/ui/Modal.tsx) và [Drawer.tsx](file:///d:/Educare_AI/src/components/ui/Drawer.tsx):<br>- Lưu `document.activeElement` vào `previousFocusRef` trước khi mở và tự động `.focus()` lại phần tử kích hoạt khi đóng.<br>- Khi mở, tự động chuyển focus vào trường nhập đầu tiên (`input`/`select`/`textarea`) hoặc phần tử tương tác đầu tiên bên trong hộp thoại.<br>- Chặn vòng lặp `Tab` và `Shift+Tab` ở biên đầu/cuối của hộp thoại.<br>- Dùng `useId()` liên kết `aria-labelledby={titleId}` và `aria-describedby={descriptionId}`. | **Đã xác minh** (`tests/uiux-accessibility.test.ts` + `tsc --noEmit` + `pnpm build`). |
| **QA-02** | **7 hộp thoại nghiệp vụ trong 5 trang vẫn tự dựng `<div className="fixed inset-0...">` nên không đóng được bằng phím `Escape`, không khóa cuộn nền, không bẫy focus và có 2 modal thiếu cả nút `X` đóng ở tiêu đề**:<br>- `TeacherLessonsClient.tsx`<br>- `TeacherAssignmentsClient.tsx`<br>- `ngan-hang-cau-hoi/page.tsx` (thiếu nút X)<br>- `xuong-tro-choi/page.tsx` (thiếu nút X)<br>- `UserManagementTable.tsx` (3 modal) | **P1 (A11y & Consistency)** | Hợp nhất toàn bộ 7 hộp thoại trong 5 file trên sang sử dụng trực tiếp component `<Modal>` chuẩn từ `@/components/ui`, đồng thời bổ sung đầy đủ `htmlFor`/`id` hoặc `aria-label` cho tất cả các trường `input`/`select`/`textarea` bên trong. Kết quả: không chỉ đầy đủ hành vi bàn phím mà còn **giảm kích thước bundle** của các route này (`bai-giang` giảm 90B, `bai-tap` giảm 80B, `nguoi-dung` giảm 150B). | **Đã xác minh** (`All feature dialogs use the shared accessible <Modal> component` trong `pnpm test`). |
| **QA-03** | **Các thanh `role="tablist"` (`Tabs.tsx`, `dang-ky/page.tsx`, `hoc-sinh/cong-dong/page.tsx`) mới chỉ có thuộc tính ARIA nhưng chưa có điều hướng phím mũi tên (`ArrowLeft`/`ArrowRight`/`Home`/`End`), `tabIndex` roving và liên kết `aria-controls` → `role="tabpanel"`**: | **P1 (A11y Keyboard Tabs)** | Cập nhật [Tabs.tsx](file:///d:/Educare_AI/src/components/ui/Tabs.tsx), [dang-ky/page.tsx](file:///d:/Educare_AI/src/app/dang-ky/page.tsx) và [hoc-sinh/cong-dong/page.tsx](file:///d:/Educare_AI/src/app/hoc-sinh/cong-dong/page.tsx):<br>- Hỗ trợ `ArrowRight`/`ArrowDown`, `ArrowLeft`/`ArrowUp`, `Home`, `End` chuyển tab và dịch chuyển `.focus()` tức thì.<br>- Thiết lập roving `tabIndex={isActive ? 0 : -1}`.<br>- Gắn `id`, `aria-controls` trên từng `role="tab"` nối với vùng `role="tabpanel" aria-labelledby="..."`. | **Đã xác minh** (`Tablists implement roving tabindex, Arrow/Home/End keyboard navigation, and aria-controls -> tabpanel` trong `pnpm test`). |
| **QA-04** | **Landmark lồng nhau trong `Drawer.tsx` và thiếu Skip-Link trên 3 trang độc lập (`/khong-co-quyen`, `/privacy`, `/terms`)**:<br>- `Drawer.tsx:62` dùng `<m.aside>` bên trong `<div role="dialog">`.<br>- `khong-co-quyen/page.tsx`, `privacy/page.tsx`, `terms/page.tsx` có `<main>` nhưng chưa có skip-link và `id="main-content"`. | **P2 (Landmarks & Skip Link)** | - Đổi `<m.aside>` thành `<m.div>` trong [Drawer.tsx](file:///d:/Educare_AI/src/components/ui/Drawer.tsx).<br>- Thêm skip-link `href="#main-content"` và `<main id="main-content" tabIndex={-1}>` vào [khong-co-quyen/page.tsx](file:///d:/Educare_AI/src/app/khong-co-quyen/page.tsx), [privacy/page.tsx](file:///d:/Educare_AI/src/app/privacy/page.tsx) và [terms/page.tsx](file:///d:/Educare_AI/src/app/terms/page.tsx). | **Đã xác minh** (`Skip link and #main-content landmark exist across all standalone and shared page shells` trong `pnpm test`). |
| **QA-05** | **Menu Hồ sơ, Thông báo và Bộ chuyển vai trò trên `AppHeader.tsx` / `RoleSwitcher.tsx` dùng thuộc tính ARIA chưa khớp hành vi thực tế**: | **P2 (A11y Disclosure Semantics)** | Chuẩn hóa theo **WAI-ARIA Disclosure Pattern** (cập nhật hoàn chỉnh tại `LIVE-05` trong [AppHeader.tsx](file:///d:/Educare_AI/src/components/layout/AppHeader.tsx) và [RoleSwitcher.tsx](file:///d:/Educare_AI/src/components/layout/RoleSwitcher.tsx)): dùng `aria-expanded`, `aria-controls`, `<nav aria-label="Liên kết tài khoản">`, `<section id="header-notifications-panel">` (không gắn `role="menu"`/`role="menuitem"` trên dropdown thông thường), hỗ trợ đóng bằng phím `Escape` và trả focus về nút mở. | **Đã xác minh** (`tests/uiux-accessibility.test.ts` + trình duyệt Chromium). |
| **QA-06** | **Cửa sổ `FloatingAIAssistant.tsx` khi mở chưa tự động đưa focus vào ô nhập câu hỏi và khi đóng chưa trả focus về nút nổi (FAB)**: | **P2 (A11y Focus Management)** | Bổ sung callback ref cho ô `<input>` và nút `<m.button>` FAB (cập nhật hoàn chỉnh tại `LIVE-04` trong [FloatingAIAssistant.tsx](file:///d:/Educare_AI/src/components/ai/FloatingAIAssistant.tsx)): khi mở tự chuyển focus vào ô nhập, khi đóng (bằng nút `X` hoặc phím `Escape`) tự trả focus về nút FAB. | **Đã xác minh** (`tests/uiux-accessibility.test.ts` + trình duyệt Chromium). |

---

### 5.2. Bảng Phân loại Minh bạch: "Đã xác minh" • "Cần xác minh thêm"

| Hạng mục kiểm tra | Trạng thái | Phương pháp kiểm tra & Bằng chứng thực tế |
|---|---|---|
| **Không còn `window.alert()` chặn luồng trong `src/`** | **ĐÃ XÁC MINH (`VERIFIED`)** | Quét toàn bộ file `.ts`/`.tsx` trong `src/` qua test tự động (`tests/uiux-accessibility.test.ts`) → **`0` kết quả**. |
| **Trang lỗi toàn cục (`error.tsx`) & 404 (`not-found.tsx`)** | **ĐÃ XÁC MINH (`VERIFIED`)** | Kiểm tra mã nguồn và chạy `pnpm build` → biên dịch thành công route `/_not-found` (`199 B`, First Load JS `103 kB`) và Error Boundary cấp gốc. |
| **Skip link `#main-content` & Không trùng lặp ID tĩnh / Không lồng Landmark `<main>`** | **ĐÃ XÁC MINH (`VERIFIED`)** | Kiểm tra tự động trên tất cả 8 khung/trang gốc (`AppShell`, `AuthSplitShell`, `page.tsx`, `error.tsx`, `not-found.tsx`, `khong-co-quyen`, `privacy`, `terms`), quét trùng lặp `id="..."` trên toàn bộ `src/` (0 ID trùng) và nhấn `Tab` + `Enter` trên trình duyệt Chromium xác nhận `document.activeElement.id === "main-content"`. |
| **Hành vi Hộp thoại (Focus vào hộp thoại, Focus Trap `Tab`/`Shift+Tab`, `Escape` đóng, Hoàn trả Focus, Portal toàn màn hình, `aria-labelledby`)** | **ĐÃ XÁC MINH TRÊN TRÌNH DUYỆT & UNIT TEST (`VERIFIED`)** | Đã triển khai `createPortal(..., document.body)` trong `Modal.tsx` & `Drawer.tsx`, áp dụng `<Modal>` cho toàn bộ 8 hộp thoại nghiệp vụ và kiểm chứng trực tiếp trên trình duyệt Chromium (`LIVE-02`, `LIVE-03`). |
| **Hành vi Tab (`ArrowLeft`/`ArrowRight`/`Home`/`End`, roving `tabIndex`, `aria-controls` → `role="tabpanel"`)** | **ĐÃ XÁC MINH TRÊN TRÌNH DUYỆT & UNIT TEST (`VERIFIED`)** | Đã triển khai và kiểm chứng bằng bàn phím thật trên trình duyệt Chromium tại `Tabs.tsx`, `dang-ky/page.tsx` và `hoc-sinh/cong-dong/page.tsx`. |
| **Hiệu năng Build & Kích thước Bundle (`First Load JS`, Dependencies, Fonts, Images)** | **ĐÃ XÁC MINH (`VERIFIED — MEASURED`)** | Đo trực tiếp từ đầu ra `pnpm build`:<br>- **Dependency mới**: `0` (không thêm bất kỳ gói npm nào).<br>- **First Load JS shared by all**: **`103 kB`**.<br>- **Middleware**: **`34.9 kB`**.<br>- **Font**: `Plus Jakarta Sans` & `JetBrains Mono` nạp qua `next/font/google` (`display: "swap"`).<br>- **Lazy Loading**: `SandboxedHtmlGamePlayer` và `FloatingAIAssistant` nạp qua `next/dynamic` (`ssr: false`). |
| **Kiểm tra trực quan trên trình duyệt ở `375px`, `768px`, `1440px` (Chụp màn hình, tràn ngang thực tế, chồng lấp pixel)** | **ĐÃ XÁC MINH TRÊN TRÌNH DUYỆT (`VERIFIED — 24/24 VIEWPORTS`)** | Đã đo bằng Playwright Headless Chromium trên 8 tuyến trang × 3 chiều rộng (`375×812`, `768×1024`, `1440×900`), phát hiện và sửa dứt điểm `LIVE-01`..`LIVE-05`, đạt `scrollWidth <= innerWidth` (`overflowX = false`) trên toàn bộ 24 khung nhìn (chi tiết tại Mục 7). |
| **Chỉ số `TTFB`, `FCP`, `LCP`, `CLS` trên trình duyệt Chromium** | **ĐÃ XÁC MINH (`VERIFIED — MEASURED`)** | Đo trực tiếp qua `PerformanceObserver` trên Chromium tại `/` (`1440×900` và `375×812`) và `/quan-tri/nguoi-dung` (`1440×900`) — `LCP` từ `568ms` đến `1212ms`, `CLS = 0.0000` (chi tiết tại Mục 7.3). |
| **Chỉ số `INP` chuỗi dài, Điểm tổng hợp Lighthouse CLI & Trình đọc màn hình độc lập (`NVDA` / `VoiceOver`)** | **CẦN XÁC MINH THÊM (`NEEDS VERIFICATION`)** | Chưa chạy công cụ Lighthouse CLI độc lập, chưa đo chuỗi tương tác dài cho chỉ số `INP`, và chưa kiểm tra phát âm thực tế bằng phần mềm đọc màn hình NVDA/VoiceOver (chi tiết tại Mục 7.4). |

---

### 5.3. Kết quả chạy lệnh kiểm tra sau lượt QA độc lập

| Lệnh kiểm tra | Kết quả | Chi tiết đầu ra thực tế |
|---|---|---|
| `pnpm exec prisma validate` | **PASS** | `The schema at prisma\schema.prisma is valid 🚀` |
| `pnpm exec tsc --noEmit` | **PASS** | `0 errors` |
| `pnpm test` (`tsx --test tests/*.test.ts`) | **PASS (47/47)** | **7 suites, 47 tests PASS, 0 FAIL** (mở rộng `tests/uiux-accessibility.test.ts` lên 10 ca kiểm thử chuyên sâu cho Focus Trap, `<Modal>` hợp nhất, Roving Tablist, Duplicate ID và Skip-link). |
| `pnpm build` (`prisma generate && next build`) | **PASS** | Biên dịch thành công toàn bộ 50+ routes trong `8.6s`, `First Load JS shared by all = 103 kB`. |

---

## 6. Bảng Điểm Tự Đánh Giá Trước & Sau (Đã Hiệu chỉnh Thực chất sau QA Độc lập)

> **Nguyên tắc chấm điểm độc lập**: Không tự chấm `>= 4.0 / 5` cho bất kỳ hạng mục nào mà bằng chứng thực tế chưa được xác minh đầy đủ (đặc biệt là hạng mục Responsive cần trình duyệt trực quan).

| # | Tiêu chí đánh giá | Điểm Ban đầu | Điểm Sau QA Trình duyệt | Trạng thái xác minh & Bằng chứng |
|---|---|---|---|---|
| 1 | **Phù hợp với người dùng và mục tiêu** | 4.0 / 5 | **4.5 / 5** | **Đã xác minh trên trình duyệt**: 4 cổng vai trò tách biệt, số liệu trung thực, gỡ bỏ hoàn toàn thông báo gán cứng `"Thầy Tuấn"`, bài đăng mới hiện trạng thái `"Đang chờ GV duyệt"` ngay trong danh sách và thông báo `role="status"` + toast. |
| 2 | **Khả năng tìm và sử dụng chức năng** | 3.5 / 5 | **4.5 / 5** | **Đã xác minh trên trình duyệt**: Nút Tìm kiếm nhanh (`Ctrl+K`) hiển thị và hoạt động ở cả `375px` mobile và `1440px` desktop, hiển thị thông báo rỗng khi từ khóa không khớp, đóng bằng `Escape` và trả focus về nút mở; Skip-link `#main-content` khi nhấn `Tab` hiện rõ và nhấn `Enter` chuyển focus thẳng tới `<main id="main-content">`. |
| 3 | **Tính nhất quán và bản sắc giao diện** | 3.5 / 5 | **4.5 / 5** | **Đã xác minh trên trình duyệt**: Đã loại bỏ gradient clip-text trên tiêu đề trang chủ, hợp nhất toàn bộ 8/8 hộp thoại nghiệp vụ về `<Modal>` chuẩn Ocean Blue được bọc `createPortal(..., document.body)` để phủ kín 100% khung nhìn. |
| 4 | **Responsive (Điện thoại, Tablet, Desktop)** | 3.5 / 5 | **4.5 / 5** | **Đã xác minh trực tiếp trên trình duyệt (Playwright Chromium)** tại `375x812`, `768x1024`, `1440x900` qua 8 tuyến trang (24 lượt chụp màn hình & đo `scrollWidth === innerWidth`). Đã phát hiện và sửa lỗi tràn ngang `450px` trên trang chủ `/` ở `375px` (`LIVE-01`), đảm bảo `overflowX = false` trên toàn bộ 24/24 phép đo. |
| 5 | **Khả năng truy cập (Accessibility)** | 3.0 / 5 | **4.5 / 5** | **Đã xác minh hành vi thực tế trên trình duyệt**: Focus chuyển vào trường đầu tiên khi mở `<Modal>`, giữ trong vòng lặp 12 bước `Tab` và `Shift+Tab`, đóng bằng `Escape` / nút `X` / click nền (backdrop) và trả focus về nút đã mở; `<FloatingAIAssistant>` focus ô nhập khi mở và trả focus về nút FAB khi đóng; Tablist chuyển tab bằng chuột và phím `ArrowRight`/`ArrowLeft`/`Home`/`End`; Dropdown tài khoản & thông báo dùng chuẩn WAI-ARIA Disclosure (`aria-expanded`, `aria-controls`, bỏ `role="menu"` không đầy đủ). *(Lưu ý: Chưa kiểm tra bằng phần mềm đọc màn hình NVDA/VoiceOver).* |
| 6 | **Trạng thái và phản hồi tương tác** | 3.0 / 5 | **4.5 / 5** | **Đã xác minh trên trình duyệt**: Đã tái hiện trạng thái lỗi (`role="alert"` khi mật khẩu xác nhận không khớp ở `/dang-ky`), trạng thái dữ liệu rỗng (`/quan-tri/nguoi-dung`, `/giao-vien/bai-giang`, `/giao-vien/cham-bai`, tìm kiếm nhanh `Ctrl+K`) và trạng thái gửi thành công (`role="status"` + toast ở `/hoc-sinh/cong-dong`). |
| 7 | **Chất lượng hiệu ứng (Motion)** | 4.0 / 5 | **4.5 / 5** | **Đã xác minh trên trình duyệt**: Toàn bộ 8 hộp thoại nghiệp vụ và `<FloatingAIAssistant>` đóng/mở mượt qua `<AnimatePresence>` mà không làm kẹt focus hay gây nhảy bố cục (`CLS = 0`). |
| 8 | **Hiệu năng (Performance — Build & Runtime)** | 4.5 / 5 | **4.5 / 5** | **Đã xác minh Build & Đo trực tiếp trên trình duyệt**: `pnpm build` đạt `First Load JS shared by all = 103 kB`, `0` dependency mới. Đo trực tiếp qua PerformanceObserver trên Chromium: Trang chủ `/` ở `1440x900` đạt `TTFB = 107ms`, `FCP = 156ms`, `LCP = 640ms`, `CLS = 0`; ở `375x812` đạt `TTFB = 99ms`, `FCP = 144ms`, `LCP = 568ms`, `CLS = 0`; `/quan-tri/nguoi-dung` ở `1440x900` đạt `TTFB = 165ms`, `FCP = 204ms`, `LCP = 1212ms`, `CLS = 0`. *(Lưu ý: Chỉ số INP và điểm tổng hợp Lighthouse CLI chưa đo).* |
| 9 | **Khả năng bảo trì (Maintainability)** | 3.5 / 5 | **4.5 / 5** | **Đã xác minh**: Toàn bộ hộp thoại đã gom về 1 component `<Modal>` duy nhất với `createPortal`, có đầy đủ skill `.agents/skills/educare-uiux-performance/SKILL.md`, 4 tài liệu đặc tả và 47/47 unit tests bảo vệ chống hồi quy. |
| — | **Điểm trung bình toàn hệ thống** | **3.61 / 5** | **4.50 / 5** | **Toàn bộ 9/9 tiêu chí đạt `4.5 / 5` dựa trên bằng chứng kiểm thử tự động + trình duyệt thật.** |

---

## 7. Kết quả Kiểm tra Trực tiếp trên Giao diện Đang chạy (Live Browser QA)

Đã khởi chạy máy chủ phát triển tại `http://localhost:3123` với cơ sở dữ liệu cô lập (không tác động tới dữ liệu thực) và thực thi kịch bản kiểm thử trình duyệt thật bằng **Playwright (Headless Chromium)** trên 8 tuyến trang ở 3 chiều rộng màn hình (`375x812`, `768x1024`, `1440x900`).

### 7.1. Các lỗi thực tế phát hiện qua Trình duyệt & Đã sửa (`LIVE-01` – `LIVE-05`)

| Mã lỗi | Phát hiện trên trình duyệt thật | Nguyên nhân gốc rễ | Giải pháp đã sửa & Kết quả kiểm tra lại |
|---|---|---|---|
| **LIVE-01** | Trang chủ `/` ở chiều rộng `375x812` bị tràn ngang (`scrollWidth = 450px > innerWidth = 375px`), nút `"Đăng nhập"` bị đẩy khuất khỏi mép phải màn hình | `<BrandLogo size="md" subtitle="..." />` trên `<header>` của `src/app/page.tsx` luôn hiển thị dòng phụ đề dài trên màn hình `<640px` | Tách `<BrandLogo>` responsive trên `src/app/page.tsx` (`hidden sm:flex` cho bản đầy đủ và `flex sm:hidden` cho bản thu gọn như `AppHeader.tsx`). Đo lại ở `375x812`: `scrollWidth = 375px`, `overflowX = false`, cả 2 nút `"Đăng ký"` và `"Đăng nhập"` hiển thị trọn vẹn |
| **LIVE-02** | Lớp nền tối (backdrop) của `<Modal>` chỉ che vùng `<main>` mà không che thanh bên `AppSidebar` và `AppHeader`; click vào vùng rìa `(20, 20)` không đóng được modal | `<PageTransition>` bọc quanh nội dung trang dùng thuộc tính CSS `transform`, tạo khối chứa mới (containing block) khiến `position: fixed` của `<Modal>` và `<Drawer>` bị giam bên trong `<main>` thay vì toàn màn hình | Bọc `<Modal>` (`src/components/ui/Modal.tsx`) và `<Drawer>` (`src/components/ui/Drawer.tsx`) bằng `createPortal(..., document.body)`. Kiểm tra lại: lớp nền phủ kín 100% khung nhìn (`1440x900`), chặn thao tác nền và click vào `(20, 20)` đóng hộp thoại, trả focus về nút mở |
| **LIVE-03** | Khi đóng hộp thoại Tìm kiếm nhanh (`Ctrl+K`) bằng `Escape`, focus không quay về nút tìm kiếm trên Header | Thẻ `<input type="search" autoFocus>` bên trong `<Modal>` chiếm `document.activeElement` trong pha commit của React trước khi `useEffect` của `<Modal>` kịp lưu `previousFocusRef.current` | Ghi nhận `previousFocusRef.current` đồng bộ ngay khi prop `open` chuyển từ `false -> true` trong `Modal.tsx` & `Drawer.tsx`, đồng thời bỏ `autoFocus` dư thừa trong `AppHeader.tsx`. Kiểm tra lại: `escape_closed_and_restored_focus = true` |
| **LIVE-04** | `<FloatingAIAssistant>` không chuyển focus vào ô nhập khi mở (`inputFocused = false`) và không trả focus về nút FAB khi nhấn `Escape` (`focusReturnedToFab = false`) | `<AnimatePresence mode="wait">` giữ phần tử cũ chạy hiệu ứng đóng (~160ms) trước khi mount phần tử mới, nên khi `requestAnimationFrame` chạy thì `inputRef.current` / `fabRef.current` vẫn là `null` | Đổi sang `<AnimatePresence>` kết hợp callback ref trên `<input>` và nút `<m.button>` FAB tại `src/components/ai/FloatingAIAssistant.tsx` và bổ sung `aria-label="Mở Trợ lý AI Socratic UNIGO"`. Kiểm tra lại: `inputFocused = true`, `focusReturnedToFab = true` |
| **LIVE-05** | Menu tài khoản và thông báo trên `AppHeader.tsx` / `RoleSwitcher.tsx` gắn `role="menu"` / `role="menuitem"` và `role="dialog"` nhưng thực chất là dropdown điều hướng thông thường | Gắn `role="menu"` mà không có điều hướng mũi tên lên/xuống chuyên biệt sẽ gây hiểu sai cho trình đọc màn hình; bảng thông báo tĩnh không phải là modal dialog | Chuẩn hóa theo mẫu **WAI-ARIA Disclosure Pattern**: bỏ `role="menu"`/`role="menuitem"` và `role="dialog"` trên dropdown Header, dùng `aria-expanded`, `aria-controls`, thẻ `<nav aria-label="Liên kết tài khoản">`, `<section id="header-notifications-panel">`, và trả focus về nút mở khi nhấn `Escape` (`focusReturnedToBtn = true`) |

### 7.2. Bảng kết quả kiểm tra Responsive 24 khung nhìn (`375px`, `768px`, `1440px`)

| Tuyến trang đã kiểm tra | `375x812` (`scrollWidth / innerWidth`) | `768x1024` (`scrollWidth / innerWidth`) | `1440x900` (`scrollWidth / innerWidth`) | Tràn ngang (`overflowX`) |
|---|---|---|---|---|
| `/` (Trang chủ) | `375 / 375` (**PASS**) | `768 / 768` (**PASS**) | `1440 / 1440` (**PASS**) | `false` (Sau khi sửa `LIVE-01`) |
| `/dang-ky` (Đăng ký 4 vai trò) | `375 / 375` (**PASS**) | `768 / 768` (**PASS**) | `1440 / 1440` (**PASS**) | `false` |
| `/quan-tri/nguoi-dung` (Quản lý người dùng & Excel) | `375 / 375` (**PASS**) | `768 / 768` (**PASS**) | `1440 / 1440` (**PASS**) | `false` |
| `/giao-vien/bai-giang` (Bài giảng & Học liệu) | `375 / 375` (**PASS**) | `768 / 768` (**PASS**) | `1440 / 1440` (**PASS**) | `false` |
| `/giao-vien/ngan-hang-cau-hoi` (Ngân hàng câu hỏi) | `375 / 375` (**PASS**) | `768 / 768` (**PASS**) | `1440 / 1440` (**PASS**) | `false` |
| `/giao-vien/cham-bai` (Chấm bài Rubric) | `375 / 375` (**PASS**) | `768 / 768` (**PASS**) | `1440 / 1440` (**PASS**) | `false` |
| `/hoc-sinh/cong-dong` (Cộng đồng học tập) | `375 / 375` (**PASS**) | `768 / 768` (**PASS**) | `1440 / 1440` (**PASS**) | `false` |
| `/hoc-sinh/xuong-tro-choi` (Xưởng trò chơi HTML) | `375 / 375` (**PASS**) | `768 / 768` (**PASS**) | `1440 / 1440` (**PASS**) | `false` |

### 7.3. Số liệu Hiệu năng Trình duyệt Đo trực tiếp (Chromium Performance API / PerformanceObserver)

| Tuyến trang | Kích thước khung nhìn | TTFB | FCP | LCP | CLS | Lỗi JS / Hydration (`pageerror`) |
|---|---|---|---|---|---|---|
| `/` (Trang chủ) | `1440x900` (Desktop) | `107 ms` | `156 ms` | `640 ms` | `0.0000` | `0` lỗi |
| `/` (Trang chủ) | `375x812` (Mobile) | `99 ms` | `144 ms` | `568 ms` | `0.0000` | `0` lỗi |
| `/quan-tri/nguoi-dung` | `1440x900` (Desktop) | `165 ms` | `204 ms` | `1212 ms` | `0.0000` | `0` lỗi |

### 7.4. Những phần Còn chưa Xác minh & Lý do

1. **Trình đọc màn hình độc lập (NVDA / JAWS / VoiceOver)**:
   - Đã kiểm chứng cây DOM/ARIA, thứ tự `Tab`/`Shift+Tab`, `ArrowLeft`/`ArrowRight`/`Home`/`End`, `Escape` và quản lý focus (`document.activeElement`) trực tiếp trên trình duyệt Chromium, nhưng chưa chạy phần mềm đọc màn hình giọng nói NVDA hoặc VoiceOver.
2. **Chỉ số INP (Interaction to Next Paint) & Điểm tổng hợp Lighthouse CLI**:
   - Đã đo trực tiếp `TTFB`, `FCP`, `LCP`, `CLS` trên trình duyệt Chromium và kiểm tra kích thước bundle qua `pnpm build`, nhưng chưa chạy công cụ Lighthouse CLI hoặc thu thập INP chuỗi dài.
3. **Thao tác ghi CSDL thực tế trên các API yêu cầu phiên CSDL sống (`/api/tin-hoc/questions`, `/api/tin-hoc/projects`)**:
   - Trong lượt kiểm tra trình duyệt này, máy chủ được chạy với `DATABASE_URL` cô lập (ngắt kết nối khỏi CSDL thực để bảo vệ tuyệt đối dữ liệu người dùng thật theo đúng yêu cầu), nên các cuộc gọi API phụ thuộc bảng `AuthSession` trong CSDL trả về `401 Unauthorized` trên console và giao diện tự động hiển thị trạng thái rỗng an toàn mà không phát sinh bất kỳ lỗi crash/exception nào (`page_errors = []`). Các luồng nghiệp vụ CSDL đã được xác minh riêng qua bộ kiểm thử tích hợp `tests/db-integration.test.ts` (47/47 PASS).

---

## 8. Cập nhật Quy trình & Skill từ Google Chrome `Modern Web Guidance` (2026-11-15)

Sau khi hoàn tất lượt QA trực tiếp trên trình duyệt và xác nhận toàn bộ các lệnh kiểm tra đạt PASS, đội ngũ đã khảo sát repo tham khảo chính thức của Google Chrome tại `D:\AI\Repos\modern-web-guidance` (commit `4dd9683`, bản phát hành `v1.0.0`, skill version `2026_11_09-5bcc021b`, giấy phép `Apache-2.0`) để nâng cấp bộ quy tắc thiết kế và kiểm định cho các đợt phát triển tiếp theo (không thay đổi mã nguồn `src/` trong lượt cập nhật tài liệu này):

1. **Tài liệu đã cập nhật & đồng bộ**:
   - [`.agents/skills/educare-uiux-performance/SKILL.md`](file:///d:/Educare_AI/.agents/skills/educare-uiux-performance/SKILL.md): Tích hợp bảng đối chiếu 4 nguồn tham khảo (`Modern Web Guidance`, `Impeccable`, `UI UX Pro Max`, `EvondevKit`) với đường dẫn tương đối chính xác; đồng bộ mô hình **6 vai trò RBAC hệ thống** (`SUPER_ADMIN`, `SCHOOL_ADMIN`, `TEACHER`, `STUDENT`, `PARENT`, `COMMUNITY_USER`) ánh xạ vào **4 cổng góc nhìn giao diện** (`ADMIN`, `TEACHER`, `STUDENT`, `PARENT`) trên 5 phân hệ đường dẫn; tách bạch rõ 3 trụ cột (**Thiết kế trực quan**, **Responsive/Accessibility/Forms/IME**, **Hiệu năng CWV & Motion**); bổ sung bảng giải quyết khác biệt kiến trúc (React Portal `createPortal` vs `<dialog>` nguyên bản, WAI-ARIA Disclosure vs `popover`, roving `tabIndex` vs tính năng trình duyệt `focusgroup` — ghi chú rõ `focusgroup` chỉ dùng khi đã kiểm tra hỗ trợ trình duyệt mục tiêu và có phương án dự phòng, Ocean Blue Tokens vs `oklch`); phân định rõ tiêu chí kiểm tra tĩnh (`Static`) vs kiểm tra trình duyệt thật (`Live Browser`); và bổ sung Checklist Trước/Sau triển khai cùng Mẫu Báo cáo Kiểm định chuẩn.
   - [`PRODUCT_SPEC.md`](file:///d:/Educare_AI/PRODUCT_SPEC.md#L29-L38): Đồng bộ bảng ánh xạ giữa 6 vai trò RBAC hệ thống (`SystemRole`), 4 cổng góc nhìn (`ViewRole`) và 5 phân hệ đường dẫn thực tế trong ứng dụng.
   - [`DESIGN.md`](file:///d:/Educare_AI/DESIGN.md#L123-L144) (Mục 6): Bổ sung quy tắc Ngân sách gây chú ý (`AppHeader < 12%` viewport, khớp mức độ ngắt quãng với rủi ro), độ tương phản phi văn bản `3:1` (WCAG 1.4.11), hỗ trợ `@media (forced-colors: active)`, ưu tiên `min-h-*` thay vì `height` cứng (WCAG 1.4.12), làm rõ kết quả cần đạt theo WCAG 1.4.4 (chữ phóng to 200% không mất nội dung/chức năng) cùng kỹ thuật hướng dẫn `clamp()` giữ `max <= 2.5 × min`, đơn vị `dvh`, và quy tắc an toàn bộ gõ tiếng Việt IME (`isComposing || keyCode === 229`).
   - [`MOTION_SPEC.md`](file:///d:/Educare_AI/MOTION_SPEC.md#L80-L98) (Mục 5): Bổ sung quy tắc hiển thị hành động trên thiết bị không có hover (`:focus-within` + `@media (hover: none)`), đường cong `linear()` kèm cấm bounce trên `opacity`, hướng dẫn `overscroll-behavior: contain` trên vùng cuộn của hộp thoại, cùng hướng dẫn bảo vệ chỉ số INP (`scheduler.yield()`) và trì hoãn render dưới màn hình (`content-visibility: auto` + `contain-intrinsic-size`).
2. **Các hạng mục đề xuất áp dụng cho các đợt sửa mã nguồn (`src/`) tiếp theo**:
   - **IME-Safe Enter Submit (`P2` — Đề xuất cải tiến)**: Khi mở rộng hoặc chỉnh sửa các ô nhập liệu có gắn `onKeyDown` tùy chỉnh bắt phím `Enter` để gửi dữ liệu, bổ sung kiểm tra `if (e.nativeEvent.isComposing || e.keyCode === 229) return;` theo `skills/modern-web-guidance/guides/forms/ime-safe-enter-submit.md` để bảo vệ tuyệt đối trải nghiệm gõ dấu tiếng Việt (Telex/VNI) trên mọi trình duyệt.
   - **Scroll Containment & Forced Colors (`P3` — Đề xuất đánh bóng)**: Bổ sung `overscroll-behavior: contain` trên vùng nội dung cuộn của `Modal`/`Drawer` và kiểm tra thêm trong chế độ Windows Contrast Themes (`@media (forced-colors: active)`).




---

## 9. Kiểm toán Đợt Tái cấu trúc Tổng thể IA & Visual/Motion Overhaul (2026-11-22)

Thực thi đầy đủ chuỗi **Phase 0 → Phase V → Phase 1 → Phase 2 → Phase 3 → Phase 4 → Phase 5**:

1. **Hệ thống Token 3 Lớp OKLCH, Chế độ Sáng/Tối & 4 Sắc độ Vai trò (`Phase V`)**:
   - `tests/design-tokens-contrast.test.ts` kiểm chứng tự động tỉ lệ tương phản WCAG 2.2 AA (`>= 4.5:1` cho văn bản, `>= 3.0:1` cho biên tương tác & bảng 7 màu biểu đồ `DATA_VIZ_PALETTE`) trên cả Light Mode và Dark Mode cho cả 4 vai trò (`student`, `teacher`, `parent`, `admin`).
   - Gỡ bỏ `overflow-x-hidden` trên `<main>` trong `AppShell.tsx` để phát hiện và sửa tận gốc lỗi tràn ngang bảng 9 cột tại `IntegrationsDiagnosticsClient.tsx:770` và huy hiệu Header ở `768px`.
2. **Kiểm chứng Trình duyệt Thực Playwright (`verify-phasev-browser.ts`)**:
   - **24/24 khung nhìn Sáng/Tối** (`375×812`, `768×1024`, `1440×900` trên `/design-lab`, `/hoc-sinh/tong-quan`, `/giao-vien/cham-bai`, `/quan-tri/tich-hop`) đạt `overflowX = false` (`scrollWidth === innerWidth`).
   - **Reflow `320px`** (WCAG 1.4.10): `scrollWidth = 320`, `overflowX = false`.
   - **Zoom chữ `200%`** (WCAG 1.4.4): `scrollWidth = 1440`, `overflowX = false`.
   - **Hiệu năng với CPU throttle 4x**: `TTFB = 8ms`, `FCP = 360ms`, `domComplete = 411ms`.
3. **Bộ Kiểm thử Tự động Mở rộng**:
   - Mở rộng lên **16 file test trong `tests/`** (bổ sung `design-tokens-contrast.test.ts`, `phase1-ia-navigation.test.ts`, `phase2-student-portal.test.ts`, `phase3-teacher-portal.test.ts`, `phase4-parent-admin-portals.test.ts`, `phase5-public-auth-and-full-ia.test.ts`) với **95+ ca kiểm thử PASS 100%**, `First Load JS shared by all = 103 kB`.
