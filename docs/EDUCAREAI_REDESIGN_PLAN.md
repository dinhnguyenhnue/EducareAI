# EDUCARE AI — Kế hoạch tái cấu trúc giao diện, quản lý prompt và skill

Ngày: 22/11/2026. Căn cứ: 8 tệp tài liệu đã tải lên (đọc toàn bộ chữ; chưa xem ảnh chụp màn hình, chưa xem mã nguồn, chưa chạy ứng dụng).

## 1. Đánh giá hiện trạng (từ `EDUCAREAI_SYSTEM_AND_UIUX_BRIEF.md`, commit `420eb9d`)

**Điểm mạnh đáng giữ:** Ocean Blue nhất quán; RBAC 4 cổng; Modal/Drawer/Tabs đã chuẩn a11y; không còn `alert()`; test tự động 12 bộ; dữ liệu trung thực (“Chưa có dữ liệu”).

**Vấn đề lớn nhất là kiến trúc thông tin, không phải màu sắc:**

| # | Vấn đề | Bằng chứng trong brief | Hệ quả |
|---|---|---|---|
| 1 | Học sinh có 16 trang phẳng, 5 trang chồng chéo về “học” | `thi-diem`, `mon-hoc`, `on-tap`, `bai-tap`, `kiem-tra` | Học sinh không biết bấm đâu để học tiếp hay làm kiểm tra |
| 2 | AI bị chia ra 4 chỗ | `ai-tutor`, `prompt-lab`, `gemini-gems`, `sang-tao-cung-ai` | Phải hiểu tên công cụ mới biết dùng gì |
| 3 | Cấu hình tích hợp nằm ở 4 nơi | `quan-tri/gemini-config`, `quan-tri/google-integrations`, `admin/settings/integrations`, `giao-vien/google-workspace` | Quản trị không biết kết nối đang ở trạng thái nào |
| 4 | Hai tiền tố quản trị | `/admin/*` và `/quan-tri/*` | Khó nhớ, dễ lệch sidebar/breadcrumb khi xem trước vai trò |
| 5 | Chữ nội dung 12–14px (`text-xs sm:text-sm`) | Mục 3.3 | Khó đọc tiếng Việt trên điện thoại, nhất là học sinh |
| 6 | `<main>` có `overflow-x-hidden` | Mục 3.4 | Che lỗi tràn thay vì sửa; kết quả “24/24 PASS responsive” đo bằng `scrollWidth` có thể không phát hiện nội dung bị cắt |
| 7 | Điểm “4.5/5” là do agent tự chấm | Mục 7.1 | Không dùng làm bằng chứng; chưa có người dùng thật, NVDA/VoiceOver, INP, Lighthouse (chính brief thừa nhận) |
| 8 | Tính năng mới sau 15/11 chưa QA | `thi-diem`, `on-tap`, `DriveMaterialViewer`, chuyển lớp | Nên đưa vào Phase 2–3 |

**Giả định cần xác minh bằng mã trước khi gộp trang** (Phase 0): `thi-diem` có dùng chung dữ liệu với `mon-hoc` không; `phan-tich` có thể là tab của `lop-hoc` mà không mất quyền; `gemini-config` và `google-integrations` có cùng API `/api/admin/integrations/config` không. Nếu không tương thích, giữ trang riêng.

## 2. Kiến trúc mới (tóm tắt — bảng đầy đủ ở Master Prompt, mục 4–5)

- **Học sinh:** 16 trang → **5 nhóm** (Hôm nay · Học tập · Sáng tạo · Trợ lý AI · Tiến bộ). Trang cũ thành tab hoặc chuyển hướng.
- **Giáo viên:** 11 trang → 5 nhóm (Hôm nay · Lớp học · Học liệu · Giao & chấm · Công cụ).
- **Phụ huynh:** giữ 4 trang, thêm bộ chọn con cố định.
- **Quản trị:** 9 trang → 6 mục, trong đó **một Hub Tích hợp** `/quan-tri/tich-hop` thay 3–4 trang cấu hình.
- **Mọi URL cũ vẫn hoạt động** (redirect), không phá bookmark.

**Quy tắc nút/liên kết:** điều hướng dùng link, hành động dùng button; nhãn “động từ + đối tượng”; deep link có `?tab=`/`?lop=`/`?trang-thai=`; từ tổng quan đến tác vụ thường dùng ≤ 2 thao tác; không ngõ cụt. Master Prompt có bảng 26 nút → đích (điền sẵn), agent phải xác minh từng dòng với route thật.

## 3. Nên xóa, giữ hay gộp prompt nào

Nguyên tắc: **không xóa khỏi Git, chỉ chuyển ra khỏi vùng agent tự nạp** (`docs/archive/`). Agent đọc báo cáo lỗi cũ sẽ làm lại việc đã sửa.

| Tệp | Quyết định | Lý do | Việc cần làm |
|---|---|---|---|
| `EDUCAREAI_REDESIGN_PROMPT.md` (15/11) | **Thay bằng Master Prompt mới** | Thiếu tính năng mới sau 15/11, chưa có bản đồ nút → đích, chưa chia phase, 1 prompt khổng lồ cho 1 lần chạy | Chuyển vào `docs/archive/`; Master Prompt đặt tại `docs/` |
| `PROMPT_TRIEN_KHAI_LUONG_HOC_SINH.md` | **Giữ, cắt gọn** thành “track chức năng” | Mục 2–5 (link Drive, ghi điểm → Sheets, game HTML, gia sư theo lớp) là chức năng, không phải giao diện. Mục 1 (tìm bài kiểm tra) đã nằm trong Master Prompt Phase 2 | Xóa mục 1; chuyển quy tắc “kiểm tra mỗi 5 phút” sang skill handoff; chạy **sau Phase 2** |
| `EDUCAREAI_VISION_AND_DECISIONS.md` | **Giữ** (bộ nhớ quyết định) | Nguồn quyết định sản phẩm có ngày | Cập nhật: quyết định IA mới, cỡ chữ mới, tên Gem/Skill |
| `LMS_DATA_DESIGN.md` | **Giữ** làm tài liệu tham chiếu | Hợp đồng dữ liệu điểm/Sheets, vẫn đúng | Chỉ nạp khi làm điểm/Sheets. Ghi chú thang 10 (hiển thị) vs thang 100 (lưu) cho thống nhất |
| `LMS_MASTER_PROMPT.md` (12/11) | **Lưu trữ**, trích 2 phần | Danh sách lỗi mục 2 đã báo sửa; còn lại là kế hoạch cũ | Trích “Prompt mẫu tạo trò chơi” → thành skill `educare-game-html`; trích mục 8 “Nghiệm thu bắt buộc” → skill `educare-qa-evidence` |
| `LMS_IMPLEMENTATION_REPORT.md` | **Lưu trữ** | Báo cáo tự khai của agent, không phải prompt; nội dung “PASS” không thay cho kiểm thử hiện tại | `docs/archive/` |
| `LMS_QA_2026-11-12.md` | **Lưu trữ** | Build/lint khi đó chưa chạy được, nay đã khác; dễ gây hiểu nhầm trạng thái | `docs/archive/` |
| `EDUCAREAI_SYSTEM_AND_UIUX_BRIEF.md` | **Giữ**, tạo lại sau Phase 5 | Là ảnh chụp hệ thống cho ChatGPT/Claude đọc; sẽ lỗi thời sau redesign | Đính kèm cho ChatGPT; không bắt Antigravity nạp mỗi lần |

## 4. Nên lưu gì vào skills

Mục tiêu: những quy tắc lặp lại ở mọi prompt thì chuyển vào skill, prompt chỉ còn việc của phase đó (prompt ngắn hơn, agent ít quên hơn).

| Skill | Trạng thái | Nội dung |
|---|---|---|
| `educare-uiux-performance` | **Có, cập nhật** | Token chữ/khoảng cách mới (16–18px), quy tắc nút/liên kết (mục 5 Master Prompt), checklist trạng thái (loading/rỗng/lỗi/offline/forbidden), danh sách cấm (gradient text, thẻ lồng thẻ, `overflow-x-hidden` che lỗi), mục tiêu WCAG 2.2 AA + Web Vitals |
| `educare-session-handoff` | **Có, bổ sung** | Quy trình đọc `git status` → `HANDOFF` → `task_plan` → 40 dòng cuối `progress`; quy tắc kiểm tra tiến trình mỗi 5 phút và mẫu dòng log |
| `educare-product-truth` | **Mới** | Từ vựng trạng thái tích hợp 4 mức; `null` ≠ 0; ba loại điểm; Gem ≠ API ≠ Agent; học sinh đăng nhập bằng mã; secret write-only; không dữ liệu giả. Đây là nguồn duy nhất, các prompt chỉ dẫn chiếu |
| `educare-ia-routes` | **Mới** | `docs/IA_ROUTE_MAP.md` (route cũ → mới → nhóm → CTA → đích), bảng redirect, quy tắc `?tab=` |
| `educare-qa-evidence` | **Mới** | Lệnh chuẩn (`prisma validate`, `tsc`, `test`, `build`), viewport 320/375/768/1024/1440, mẫu báo cáo PASS/FAIL/BLOCKED, nguyên tắc “không seed/purge DB thật”, ca nghiệm thu bắt buộc rút từ `LMS_MASTER_PROMPT` mục 8 |
| `educare-game-html` | **Mới** | Prompt mẫu tạo trò chơi từ bài tập; hợp đồng HTML đơn tệp (sandbox `allow-scripts`, không mạng/CDN, sự kiện báo điểm là điểm tự luyện, 44px, bàn phím, giảm chuyển động); tiêu chí 20 câu/bài, 3 dạng tương tác |

Không đưa vào skill: số liệu audit, điểm 4.5/5, kết quả test của một ngày (chúng lỗi thời nhanh) và bất kỳ secret nào.

Tôi có thể soạn nội dung SKILL.md cho từng skill trên bằng skill-creator nếu bạn muốn.

## 5. Thứ tự thực hiện

| Bước | Công cụ | Việc | Kết quả kiểm |
|---|---|---|---|
| A | Bạn | Lưu trữ 3 tệp cũ vào `docs/archive/`, đặt Master Prompt vào `docs/` | Repo gọn |
| B | ChatGPT (tùy chọn) | Phase 0 giấy với brief đính kèm: phản biện IA, wireframe | Đối chiếu với Phase 0 của Antigravity |
| C | Antigravity | **Phase 0** (audit + chốt hướng, không viết mã) | Bạn duyệt `docs/IA_ROUTE_MAP.md` và wireframe |
| D | Antigravity | **Phase 1** nền tảng → **2** học sinh → **3** giáo viên → **4** phụ huynh/quản trị → **5** công khai + QA | Mỗi phase: bảng PASS/FAIL/BLOCKED, bạn xem ảnh trước/sau |
| E | Antigravity | Track chức năng (`PROMPT_TRIEN_KHAI_LUONG_HOC_SINH` bản cắt gọn) sau Phase 2 | Sheets ghi/đọc thật còn phụ thuộc quyền Google |
| F | Bạn/Claude | Tạo lại brief; cập nhật skills | Brief khớp giao diện mới |

**Không chạy track chức năng song song với redesign:** cả hai sửa chung `AppSidebar`, trang bài học và `PilotLearningHub`, dễ xung đột.

## 6. Mâu thuẫn cần bạn chốt trước khi chạy

1. **Cỡ chữ:** `DESIGN.md` đang 12–14px; đề xuất 16–18px nội dung. Nếu giữ 14px thì bỏ dòng này khỏi prompt.
2. **Hub Tích hợp ở route mới** `/quan-tri/tich-hop` hay giữ một trong các route cũ làm hub? Tên mới rõ hơn, nhưng thêm redirect.
3. **Gộp `thi-diem`/`on-tap` vào `mon-hoc`** chỉ nên làm nếu Phase 0 xác nhận dữ liệu tương thích. Đây là thay đổi điều hướng lớn nhất.
4. **Tên “Gem”:** Google đổi Gems thành Skills từ 17/11 (bạn đã nhắc). Cần quyết định nhãn hiển thị cho học sinh.
5. **Thang điểm hiển thị:** `LMS_DATA_DESIGN` chuẩn hóa thang 10, `LMS_MASTER_PROMPT` ghi thang 100; code lưu cả hai. Chọn thang 10 làm thang hiển thị chính.

## 7. Giới hạn của kế hoạch này

- Dựa trên văn bản tài liệu; chưa thấy ảnh giao diện hay mã nguồn nên chưa đánh giá được độ đẹp, khoảng trắng hay lỗi thị giác. Phase 0 sẽ bù bằng ảnh chụp baseline.
- Số trang (51), số nút, cấu trúc route lấy từ brief; có thể lệch nếu repo đã thay đổi sau commit `420eb9d`.
- Chưa có kiểm thử người dùng thật; các mục tiêu “≤ 2 thao tác” là mục tiêu đo, chưa phải kết quả.
