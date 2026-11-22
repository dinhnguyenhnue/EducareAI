# EDUCARE AI — PHASE V: Làm lại hệ thống thị giác, màu sắc và chuyển động

Ngày: 22/11/2026. Bổ sung cho `EDUCAREAI_MASTER_REDESIGN_PROMPT.md`.

## Cách dùng (không dán)

- Thứ tự chạy: **Phase 0 → Phase V (tệp này) → Phase 1 → 2 → 3 → 4 → 5**. Phase V tạo token, kỹ thuật và thư viện thành phần mới; Phase 1–5 áp dụng chúng lên từng màn hình theo kiến trúc thông tin của Master Prompt.
- Tệp này **ghi đè mục 3 “Hướng thiết kế” của Master Prompt** và các điều cấm ở `DESIGN.md` khi có xung đột (xem mục 1).
- Antigravity (có repo): dán nguyên phần giữa hai dấu. ChatGPT (không có repo): đính kèm brief, nhận về bộ token (JSON/CSS), mã `globals.css`/`tailwind.config.ts`/component mẫu để bạn dán vào repo; ChatGPT không thể đo hiệu năng hay xem trình duyệt.
- Các tính năng CSS/trình duyệt mới (View Transitions, scroll-driven animations, anchor positioning…) thay đổi nhanh. Prompt yêu cầu agent **xác minh hỗ trợ trình duyệt tại thời điểm làm** (MDN, caniuse) thay vì tin vào danh sách dưới đây.

---

## BẮT ĐẦU PROMPT

**PHASE = V**

Bạn là art director kiêm design-system engineer và kỹ sư frontend cấp cao. Nhiệm vụ: **làm lại hoàn toàn lớp thị giác của EDUCARE AI** — màu sắc, chữ, độ sâu, bố cục, chuyển động — theo kỹ thuật thiết kế web hiện đại, vẫn bảo đảm đọc tốt tiếng Việt, truy cập được, và chạy mượt trên điện thoại phổ thông (người dùng chính là học sinh THCS và giáo viên). Không đổi framework (Next.js 15, React 19, Tailwind 3.4, framer-motion/motion đã có), không đổi schema, không đụng backend, không đổi kiến trúc thông tin (việc của Phase 1–4).

Nếu có repo: `git status --short`, đọc `AGENTS.md`, `.planning/HANDOFF.md`, `DESIGN.md`, `MOTION_SPEC.md`, `src/app/globals.css`, `tailwind.config.ts`, `src/lib/theme.ts`, `src/lib/motion.ts`, `src/components/ui/*`, `src/components/layout/*`, skill `educare-uiux-performance`. Giữ thay đổi chưa commit. Nếu không có repo: nói rõ bạn làm từ tài liệu, không giả vờ đã đo hay chạy.

### 1. Những luật được nới, những luật giữ nguyên

Vì yêu cầu là làm lại hoàn toàn, các điều cấm của “Ocean Blue 3.0” được xem xét lại như sau (ghi quyết định vào `DESIGN.md`):

| Luật cũ | Quyết định mới |
|---|---|
| Cấm gradient trên nền/bề mặt | **Nới**: cho phép gradient/mesh nhẹ trên hero, thẻ nổi bật, ảnh minh họa; mỗi màn hình tối đa 1 vùng gradient lớn |
| Cấm `backdrop-blur` | **Nới có điều kiện**: chỉ cho header, bottom nav, popover, lớp phủ; bắt buộc có nền đặc dự phòng (`@supports not (backdrop-filter…)`, `prefers-reduced-transparency`), không dùng trên danh sách dài cuộn |
| Bo góc ≤ 16px | **Nới**: thang bo góc 8 / 12 / 16 / 24; 24px chỉ cho hero và thẻ bento lớn |
| Một chủ đề sáng duy nhất | **Nới**: thêm chế độ tối |
| Cấm chữ tô gradient (`bg-clip-text`) | **Giữ nguyên** — làm mờ dấu thanh tiếng Việt |
| Cấm `border-l-4` trang trí | **Giữ** |
| Cấm `alert()`/`confirm()` | **Giữ** |
| Chỉ animate transform/opacity | **Giữ**, thêm ngoại lệ có kiểm soát cho `clip-path`/`filter` ở hiệu ứng ngắn một lần |
| Reduced motion hai lớp | **Giữ và mở rộng** (mục 6.6) |

### 2. Định hướng

Phong cách: **sáng, thoáng, có chiều sâu nhẹ, thân thiện nhưng không trẻ con**. Một hệ thống thống nhất nhưng mỗi vai trò có sắc độ nhận diện riêng để người dùng biết mình đang ở đâu. Nguyên tắc: (1) rõ ràng trước, đẹp sau; (2) màu mang ý nghĩa; (3) chuyển động là phản hồi, không phải trang trí; (4) hiệu năng là một phần của thiết kế.

Không làm: hạt bay, hiệu ứng neon, thẻ nào cũng glass, 3D nặng, particle, video nền, minh họa AI chung chung, chữ chuyển động che nội dung.

### 3. Hệ màu (OKLCH, ba lớp token)

Dùng CSS variables trong `globals.css`, ánh xạ vào Tailwind 3.4 (`oklch(var(--token) / <alpha-value>)` hoặc hex được sinh từ OKLCH nếu công cụ không hỗ trợ). **Không nâng cấp Tailwind lên v4 trong phase này**; nếu thấy cần, lập đề xuất riêng.

**Lớp 1 — Primitives:** thang 50→950 (11 bậc) sinh từ OKLCH, độ sáng đều giữa các hue để tương phản dự đoán được: `blue` (neo thương hiệu, gần `#2563EB`), `sky`, `indigo`, `teal`, `amber`, `rose`, `emerald`, `slate` (trung tính hơi ngả xanh). Điểm xuất phát gợi ý, phải kiểm chứng rồi chỉnh:

| Vai trò | Accent | Gợi ý neo |
|---|---|---|
| Thương hiệu / Học sinh | blue + sky, điểm nhấn amber cho thành tích | `#2563EB`, `#0EA5E9`, `#F59E0B` |
| Giáo viên | indigo (làm việc, tập trung) | `#4F46E5` |
| Phụ huynh | teal (dịu, an tâm) | `#0D9488` |
| Quản trị | slate + blue (vận hành, trung tính) | `#334155`, `#2563EB` |

**Lớp 2 — Semantic:** `--bg`, `--bg-subtle`, `--surface-1/2/3` (ba cấp độ sâu), `--border`, `--border-strong`, `--text`, `--text-muted`, `--text-on-accent`, `--accent`, `--accent-hover`, `--accent-soft`, `--focus-ring`, và 4 trạng thái (`success/warning/danger/info`, mỗi cái có `fg`, `bg`, `border`). Tất cả định nghĩa cho **sáng và tối** bằng `color-scheme` + `light-dark()` hoặc `[data-theme]`. Chữ không bao giờ dựa vào màu đơn thuần: trạng thái luôn kèm icon + nhãn.

**Lớp 3 — Role theme:** `[data-role="student|teacher|parent|admin"]` đặt lại `--accent*`. `MODULE_THEMES` giữ làm màu phân hệ nhưng chỉ dùng cho icon/huy hiệu/tiến độ, rút gọn nếu có màu trùng nghĩa.

**Gradient & depth:** định nghĩa token `--grad-hero`, `--grad-accent` (≤ 2 điểm dừng cùng họ hue, chênh hue ≤ 30°), mesh nền dùng `radial-gradient` tĩnh (không animate), không dùng trên vùng có chữ nhỏ.

**Data-viz:** bảng 6–8 màu phân biệt được cho người mù màu (kiểm bằng mô phỏng deuteranopia/protanopia), luôn có nhãn trực tiếp hoặc pattern, không chỉ màu.

**Bắt buộc có test tự động** `tests/design-tokens-contrast.test.ts`: tính tương phản cho mọi cặp `text/bg`, `text-muted/surface`, `text-on-accent/accent`, `accent/bg` (3:1 cho control), `focus-ring/bg` ở cả chế độ sáng và tối; fail nếu chữ thường < 4.5:1 hoặc chữ lớn/control < 3:1. Không chỉnh ngưỡng để qua test.

### 4. Chữ

- Đánh giá lại họ chữ: giữ Plus Jakarta Sans hay chuyển sang họ thiết kế riêng cho tiếng Việt (ví dụ Be Vietnam Pro). Quyết định bằng ảnh so sánh dấu thanh ở 14/16/18px và zoom 200%, ghi lý do. Chỉ nạp subset `latin` + `vietnamese`, `font-display: swap`, preload một biến thể.
- Thang chữ **fluid** bằng `clamp()` (body 16–18px, h1 24–32px+, display chỉ cho trang chủ), line-height thân ≥ 1.5, tiêu đề 1.2–1.3 (không cắt dấu), `text-wrap: balance` cho tiêu đề và `pretty` cho đoạn văn, `font-variant-numeric: tabular-nums` cho số liệu, `letter-spacing` âm nhẹ chỉ cho tiêu đề lớn.

### 5. Bố cục và kỹ thuật CSS hiện đại

- **Bento grid** cho tổng quan (học sinh, giáo viên, quản trị): CSS Grid + `subgrid` cho căn dòng giữa các thẻ; mỗi ô một mục đích, ô chính lớn nhất; không quá 6 ô trên màn hình đầu.
- **Container queries** (`@container`) cho `StatCard`, `CourseCard`, `DataTable` toolbar để thành phần tự co theo khung chứa, không chỉ theo viewport.
- `:has()` cho trạng thái cha theo con (ví dụ thẻ có lỗi, nhóm có mục đang chọn); `dvh/svh` cho layout một màn hình trên mobile; `env(safe-area-inset-*)` cho bottom nav; `scroll-margin`/`scroll-padding` cho neo `#nop-bai`; `overscroll-behavior: contain` trong Modal/Drawer.
- Elevation: thang bóng nhiều lớp (`--shadow-1…4`) kết hợp viền 1px; bóng tối hơn nhưng viền sáng hơn ở chế độ tối (không dùng bóng đen trên nền đen).
- Bỏ `overflow-x-hidden` ở `<main>`; sửa nguồn gây tràn.
- Icon: giữ `lucide-react`, một độ dày nét thống nhất; minh họa trạng thái rỗng bằng SVG nội tuyến nhận màu từ token (không ảnh raster, không ảnh AI chung chung).

### 6. Hệ chuyển động

**6.1 Token** (`src/lib/motion.ts` + biến CSS): thời lượng `instant 100 · fast 160 · base 240 · slow 360 · page 320ms`; easing `standard`, `emphasized-out`, `emphasized-in`, và lò xo tự nhiên bằng `linear()` hoặc Motion spring (một cặp stiffness/damping chung); stagger 30–40ms, tối đa 5 phần tử/nhóm.

**6.2 Chuyển trang và phần tử dùng chung**
- Dùng **View Transitions API** làm lớp cải tiến dần: crossfade + dịch nhẹ 8–12px giữa các trang; **shared-element transition** cho các luồng quan trọng: thẻ môn học → đầu trang bài học, thẻ trò chơi → trình chơi, hàng bài tập → chi tiết bài tập. Kiểm tra hỗ trợ của Next.js 15/React 19 hiện tại (cờ `experimental.viewTransition`/`<ViewTransition>` hoặc bọc `document.startViewTransition` trong component `Link` nội bộ); luôn phát hiện tính năng và **dự phòng** về `PageTransition` hiện có khi không hỗ trợ.
- `view-transition-name` phải duy nhất theo ID dữ liệu; tắt chuyển trang khi `prefers-reduced-motion` và trong phòng thi.

**6.3 Chuyển động theo cuộn:** thanh tiến độ đọc bài, bóng/viền header khi cuộn, hiện dần khối khi vào khung nhìn bằng **scroll-driven animations** (`animation-timeline: view()/scroll()`) trong `@supports`; dự phòng `IntersectionObserver` hoặc không hiệu ứng. Không dùng scroll-jacking, không parallax nặng.

**6.4 Lớp phủ và thành phần**
- `@starting-style` + `transition-behavior: allow-discrete` cho vào/ra của dialog, popover, toast; **Popover API** và **anchor positioning** cho dropdown/tooltip nếu hỗ trợ đủ, nếu không giữ Disclosure hiện có (đã đạt a11y). Không phá focus trap/Portal của Modal/Drawer.
- Skeleton → nội dung bằng crossfade, không nhảy layout (giữ chỗ bằng kích thước thật).
- **Giao diện lạc quan (optimistic UI):** lưu nháp, đánh dấu hoàn thành, chọn đáp án phản hồi tức thì, rồi đồng bộ; lỗi thì hoàn tác kèm thông báo và giữ dữ liệu người dùng. Riêng **nộp bài/nộp kiểm tra** chỉ báo “Đã nộp” khi server xác nhận.
- Micro-interaction: nhấn nút `scale(.98)` 100ms; dấu tích “vẽ” khi hoàn thành; vòng tiến độ; số liệu đếm lên một lần khi lần đầu hiện (tắt khi reduced motion); chip trạng thái chuyển màu mượt.
- **Phản hồi thành tựu** (học sinh): một hiệu ứng ăn mừng ngắn (≤ 800ms, không nhấp nháy, có thể bỏ qua) khi hoàn thành bài/đạt mốc; không gamification gây áp lực (không bảng xếp hạng nổi).

**6.5 Ngân sách hiệu năng**
- Chỉ animate `transform`, `opacity`; `filter/clip-path` chỉ cho hiệu ứng ngắn một lần. Không animate `width/height/top/left/box-shadow` (trừ ngoại lệ thu gọn sidebar đã có). `will-change` chỉ đặt tạm khi đang chạy.
- Tối đa 2 chuyển động đồng thời trong viewport; không `backdrop-filter` trên phần tử đang animate.
- Ưu tiên CSS cho chuyển động đơn giản; chỉ dùng thư viện motion cho layout/gesture/shared layout. Giữ `LazyMotion`. **Không thêm thư viện** nặng; mức tăng JS dùng chung ≤ 10 kB (đo `next build`), nếu vượt phải có lý do.
- Kiểm tra với CPU throttle 4×/6× và mạng chậm trên Chromium; phải đạt khung hình ổn định ở luồng chính (chuyển trang, mở Drawer, cuộn danh sách).

**6.6 Giảm chuyển động và tùy chọn người dùng**
- Tôn trọng `prefers-reduced-motion` (CSS + runtime), `prefers-reduced-transparency`, `prefers-contrast: more`, `forced-colors`.
- Thêm công tắc **“Giảm hiệu ứng”** trong hồ sơ, lưu theo tài khoản (hoặc cookie nếu chưa có trường lưu; không đổi schema trong phase này).
- Không có hiệu ứng nhấp nháy > 3 lần/giây. **Phòng thi: tắt hiệu ứng chuyển trang, ăn mừng và lớp phủ không cần thiết.**

### 7. Chế độ tối

Ba lựa chọn Hệ thống/Sáng/Tối; ghi nhớ lựa chọn; không nhấp nháy sai chủ đề khi tải (đặt thuộc tính chủ đề trước khi hiển thị, qua cookie hoặc script nội tuyến nhỏ). Kiểm tra tương phản riêng cho chế độ tối; ảnh/SVG minh họa nhận token; trình chơi trò chơi HTML trong sandbox không bị ép đổi màu (nội dung học sinh tạo giữ nguyên, khung quanh theo chủ đề).

### 8. Cách triển khai

1. **Bảng token** (`docs/DESIGN.md` viết lại + `src/styles/tokens.css` hoặc trong `globals.css`) và ánh xạ Tailwind; xóa token cũ không dùng sau khi thay.
2. **Cập nhật thành phần dùng chung** theo token mới: `OceanButton` (rút gọn biến thể, giữ tên để không phá import), `PageHeader`, `StatCard`, `CourseCard`, `FeatureCard`, `DataTable`, `Tabs`, `Modal`, `Drawer`, `Toast`, `EmptyState`, `ErrorState`, `Skeleton`, `AppHeader`, `AppSidebar`, `BottomNav`. Không đổi API công khai của component nếu không cần.
3. **Design lab** (chỉ môi trường dev, có chặn ở production): trang liệt kê token màu sáng/tối, thang chữ, elevation, mọi component ở mọi trạng thái (mặc định, hover, focus, disabled, loading, lỗi, rỗng), và demo chuyển động kèm công tắc reduced motion. Đây là nơi bạn duyệt trước khi áp lên các màn hình thật.
4. **Áp dụng thử** lên 3 màn: tổng quan học sinh, chấm bài, hub tích hợp (khung thô; bố cục chi tiết là việc của Phase 1–4). Chuyển trang thật chỉ cho 2 luồng mẫu (thẻ môn → bài học, thẻ trò chơi → trình chơi).
5. Cập nhật `MOTION_SPEC.md`, skill `educare-uiux-performance` (token mới, luật nới/giữ ở mục 1).

### 9. Kiểm chứng

- `pnpm exec tsc --noEmit`, `pnpm test` (gồm test tương phản mới và các test a11y hiện có), `pnpm build`, `pnpm exec prisma validate` (chỉ khi động tới schema — phase này không nên).
- Ảnh trước/sau ở 375/768/1440, sáng và tối, cho 3 màn mẫu + design lab.
- Đo baseline và sau thay đổi: kích thước JS dùng chung, LCP/CLS/INP trên Chromium với điều kiện ghi rõ; quay hoặc mô tả hiệu năng khung hình khi throttle CPU. Lab không thay cho số đo thực tế; ghi rõ.
- Kiểm tra thủ công: reduced motion bật, công tắc “Giảm hiệu ứng”, forced-colors, zoom chữ 200%, reflow 320px, bàn phím, tab lớp phủ, IME tiếng Việt không bị ảnh hưởng.
- Trình duyệt: báo cáo bảng hỗ trợ từng kỹ thuật (View Transitions, scroll-driven, `@starting-style`, Popover/anchor, `light-dark()`, `subgrid`, container queries) kèm cách dự phòng và nguồn đã kiểm tra.
- Bảo toàn: RBAC, API, sandbox/CSP, autosave, chống nộp trùng, test hiện có. Không seed/purge DB thật, không đọc/in secret.

### 10. Báo cáo cuối

Bảng **Hạng mục | Bước tái hiện | Mong đợi | Quan sát được | PASS/FAIL/BLOCKED | Bằng chứng**, kèm: quyết định thiết kế và lý do (màu, chữ, chuyển động), file đã sửa, số đo trước/sau, bảng hỗ trợ trình duyệt, hạn chế (ví dụ chưa thử trên thiết bị thật, chưa có kiểm thử người dùng), việc cho Phase 1. Không tự chấm điểm tuyệt đối. Không công bố website. Dừng sau báo cáo.

## KẾT THÚC PROMPT
