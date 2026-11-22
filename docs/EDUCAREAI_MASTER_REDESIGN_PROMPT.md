# EDUCARE AI — MASTER PROMPT REDESIGN (ChatGPT + Antigravity)

Ngày: 22/11/2026. Thay thế `EDUCAREAI_REDESIGN_PROMPT.md` (15/11) và hợp nhất phần giao diện của `PROMPT_TRIEN_KHAI_LUONG_HOC_SINH.md`.

## Cách dùng (đọc trước, không dán)

1. Dán từ **BẮT ĐẦU PROMPT** đến **KẾT THÚC PROMPT**.
2. Mỗi lần chạy chỉ đổi **một dòng** `PHASE = …` (0 → 5). Không chạy hai phase trong một lượt: agent sẽ trôi hướng và làm nửa vời.
3. **Antigravity (có repo `D:\Educare_AI`)**: không cần đính kèm tài liệu; prompt yêu cầu agent tự đọc `docs/`. Chạy xong mỗi phase, kiểm tra báo cáo rồi mới sang phase sau.
4. **ChatGPT (không có repo)**: đính kèm `EDUCAREAI_SYSTEM_AND_UIUX_BRIEF.md` + `EDUCAREAI_VISION_AND_DECISIONS.md`. ChatGPT chỉ làm Phase 0 (audit giấy, wireframe, spec) và soạn mã khi bạn dán nội dung từng file. Nó không thể chạy test hay xem trình duyệt.
5. Sau Phase 5, tạo lại `EDUCAREAI_SYSTEM_AND_UIUX_BRIEF.md` để brief khớp giao diện mới.

---

## BẮT ĐẦU PROMPT

**PHASE = 0**

Bạn là chuyên gia thiết kế sản phẩm giáo dục, kiến trúc thông tin, UX writing tiếng Việt, accessibility và kỹ sư frontend cấp cao. Nhiệm vụ: tái cấu trúc giao diện EDUCARE AI (Next.js 15 App Router, React 19, Tailwind 3, Prisma) cho hiện đại, ít bước, nút bấm rõ đích đến, giữ nguyên bản sắc Ocean Blue. Đây là sản phẩm dùng hằng ngày bởi học sinh THCS, giáo viên, phụ huynh và quản trị, nhiều người dùng điện thoại phổ thông.

### 0. Chế độ làm việc

- **Có quyền truy cập repo:** triển khai thật, chạy kiểm chứng, báo cáo bằng chứng.
- **Không có repo (chat thường):** nói rõ bạn chỉ làm từ tài liệu đính kèm. Không tuyên bố đã đọc mã, chạy test hay xem trình duyệt. Chỉ trả về spec, wireframe dạng văn bản/ASCII, bảng route, bảng nút → đích, và mã mẫu cho từng file khi tôi dán nội dung.
- Chỉ thực hiện **đúng PHASE được ghi ở đầu prompt**, kết thúc bằng báo cáo (mục 8) rồi dừng. Không tự sang phase kế tiếp.

### 1. Khôi phục ngữ cảnh (chỉ khi có repo)

1. `git status --short`; giữ nguyên mọi thay đổi chưa commit. Đọc `AGENTS.md`, `.planning/HANDOFF.md`, `.planning/task_plan.md`, 40 dòng cuối `.planning/progress.md`.
2. Đọc có chọn lọc: `docs/EDUCAREAI_VISION_AND_DECISIONS.md`, `docs/EDUCAREAI_SYSTEM_AND_UIUX_BRIEF.md` (mục 2–4), `DESIGN.md`, `MOTION_SPEC.md`, skill `.agents/skills/educare-uiux-performance/SKILL.md`. Đọc `docs/LMS_DATA_DESIGN.md` chỉ khi động tới điểm số/Sheets.
3. **Không đọc** `docs/archive/*`, báo cáo QA 12/11 hay báo cáo nghiệm thu cũ: danh sách lỗi trong đó đã lỗi thời. Trạng thái hiện tại lấy từ mã và kết quả tái hiện, không từ báo cáo.
4. Khám phá mã bằng codebase-memory-mcp (làm mới index nếu cũ). Không đổi framework, không đổi schema, không cài thư viện UI lớn.
5. Không seed/purge dữ liệu thật, không đọc/in secret, không push/deploy, không sửa slide.

### 2. Sự thật sản phẩm — phải được phản ánh trên giao diện

- Học sinh đăng nhập bằng **Mã học sinh + Mật khẩu**, đổi mật khẩu lần đầu; không bắt buộc email, không tạo email giả. Quên mật khẩu của học sinh → hướng dẫn liên hệ giáo viên/quản trị.
- 6 vai trò RBAC, 4 cổng nhìn (Học sinh, Giáo viên, Phụ huynh, Quản trị). Đổi góc nhìn không cấp thêm quyền; khi quản trị xem trước vai trò khác, hiển thị rõ ngữ cảnh “Đang xem với vai trò …” và sidebar/breadcrumb khớp vai trò đó.
- **Từ vựng trạng thái tích hợp (dùng đúng 4 mức, lấy từ dữ liệu server):** `Đã lưu cấu hình` → `Chờ cấp quyền` → `Đã kiểm tra kết nối` → `Đồng bộ thành công`. Chưa có bằng chứng thì không hiện mức cao hơn. Không có Google thật thì ghi BLOCKED, không báo “đã kết nối”.
- Gemini API, liên kết Gemini Gem/Skill và Agent API là ba thứ khác nhau; không mô tả liên kết ngoài như một API đã kết nối. Tên “Gem” cần được kiểm tra lại theo thay đổi Gems → Skills của Google từ 17/11; chọn nhãn người dùng hiểu, ghi chú nguồn.
- `null` ≠ 0. Thiếu dữ liệu → “Chưa có dữ liệu”. **Điểm thi**, **điểm bài nộp**, **điểm tự luyện do trò chơi báo** là ba loại, nhãn và nguồn riêng; không gộp, không tự nhập điểm trò chơi vào điểm chính thức. Hiển thị một thang chính (thang 10) và ghi rõ nếu quy đổi.
- Secret chỉ nhập, không đọc lại. Không nhờ ai dán khóa vào chat.
- Không dựng số liệu mẫu để đẹp. Dữ liệu thử phải có nhãn “Dữ liệu thử”.

### 3. Hướng thiết kế

Giữ **Ocean Blue**: nền sáng (`#F8FAFC`), mặt thẻ trắng, mực `#0F172A`, xanh `#2563EB` làm điểm tập trung, màu phân hệ từ `MODULE_THEMES` chỉ dùng điểm nhấn nhỏ. Cảm giác: tin cậy, gọn, thân thiện; học sinh thấy “hôm nay học gì”, giáo viên thấy “việc cần làm”.

- **Chữ (đề xuất, ghi rationale rồi cập nhật `DESIGN.md`):** nội dung đọc 16–18px; input mobile 16px (tránh iOS tự zoom); giao diện và nút 14–16px; bảng desktop 14px; nhãn phụ tối thiểu 12–13px, không dùng 11–12px cho nội dung chính. H1 24–32px. Giữ Plus Jakarta Sans + JetBrains Mono, `tabular-nums` cho số, `min-h` thay `height` cứng để không cắt dấu khi zoom 200%.
- **Bố cục:** nhịp 4/8px; dòng đọc 60–75 ký tự; dữ liệu nhiều → bảng/danh sách, nội dung khám phá → thẻ. Không phủ toàn trang bằng thẻ giống nhau, không thẻ lồng thẻ, không banner xanh khổng lồ, không chữ gradient, không viền lệch một cạnh, không hạt/minh họa vô nghĩa. Thẻ chỉ nổi khi hover nếu thật sự bấm được.
- **Một CTA chính** cho mỗi ngữ cảnh; thao tác phụ nhẹ hơn (secondary/ghost). Bài soạn dài dùng **trang biên tập riêng** có trạng thái lưu; modal chỉ cho thao tác ngắn và xác nhận.
- **Không cuộn ngang bị che:** bỏ `overflow-x-hidden` ở `<main>` nếu nó chỉ che lỗi tràn; bảng rộng có vùng cuộn cục bộ nhìn thấy được.
- Chuyển động 150–300ms, chỉ `transform`/`opacity`, hai lớp reduced-motion (đã có). Tên kỹ thuật (“Sandbox”, “RBAC”, “REST API”, “3 Tab”, “Ocean Blue”) không xuất hiện trong giao diện học sinh.
- Tái sử dụng `PageHeader`, `OceanButton`, `DataTable`, `Tabs`, `Modal`, `Drawer`, `EmptyState`, `ErrorState`, `Toast`. Không tạo component trùng chức năng.

### 4. Kiến trúc thông tin mục tiêu

Nguyên tắc: **giữ nguyên mọi URL cũ** (trang cũ vẫn mở được, hoặc chuyển hướng vĩnh viễn sang đích mới); gom trang chồng chéo thành tab; sidebar ≤ 6 nhóm, mỗi nhóm ≤ 4 mục. Trước khi sửa, xác minh bằng mã rằng mỗi trang được gộp không mất tính năng; nếu mất, giữ trang riêng và ghi lý do.

**Học sinh (16 trang → 5 nhóm)**

| Nhóm | Mục sidebar | Route chính | Gộp từ / ghi chú |
|---|---|---|---|
| Hôm nay | Tổng quan | `/hoc-sinh/tong-quan` | Học tiếp, bài cần nộp, phản hồi mới |
| Học tập | Môn học & bài học | `/hoc-sinh/mon-hoc` (+`/[id]`) | `thi-diem` và `on-tap` thành bộ lọc/tab “Ôn tập” & “Lớp thí điểm” (cần xác minh dữ liệu trước khi gộp) |
| | Bài tập & nộp bài | `/hoc-sinh/bai-tap` (+`/[id]`) | |
| | Luyện tập & kiểm tra | `/hoc-sinh/kiem-tra` | Hai tab riêng: `?tab=luyen-tap`, `?tab=kiem-tra` |
| Sáng tạo | Trò chơi | `/hoc-sinh/xuong-tro-choi` | Tab: Chơi / Tạo của em / Sản phẩm của em (`san-pham`) / Cộng đồng (`cong-dong`) |
| Trợ lý AI | Trợ lý AI | `/hoc-sinh/ai-tutor` | Tab: Gia sư · Gợi ý câu hỏi (`prompt-lab`) · Gem/Skill (`gemini-gems`) · Sáng tạo cùng AI (`sang-tao-cung-ai`) |
| Tiến bộ | Hồ sơ năng lực | `/hoc-sinh/ho-so-nang-luc` | |

**Giáo viên (11 trang → 5 nhóm)**

| Nhóm | Mục | Route | Ghi chú |
|---|---|---|---|
| Hôm nay | Tổng quan | `/giao-vien/tong-quan` | Bài cần chấm, việc sắp đến hạn, lớp phụ trách |
| Lớp học | Lớp & phân tích | `/giao-vien/lop-hoc` | `phan-tich` là tab “Phân tích” trong lớp |
| Học liệu | Bài giảng · Ôn tập · Ngân hàng câu hỏi | `bai-giang`, `on-tap`, `ngan-hang-cau-hoi` | “Dán liên kết Drive” là cách thêm học liệu đầu tiên |
| Giao & chấm | Giao bài · Chấm bài | `bai-tap`, `cham-bai` | Tách tạo yêu cầu khỏi hàng đợi chấm |
| Công cụ | Duyệt trò chơi · Thư viện prompt · Đồng bộ lớp | `duyet-tro-choi`, `prompt-library`, `google-workspace` | |

**Phụ huynh (4 trang, giữ):** Tổng quan · Bài tập & kiểm tra · Điểm mạnh & cần cải thiện · Gợi ý đồng hành. Bộ chọn con cố định ở đầu mọi trang; ưu tiên bố cục một cột, đọc tốt trên điện thoại.

**Quản trị (9 trang → 6 mục)**

| Mục | Route | Ghi chú |
|---|---|---|
| Tổng quan | `/quan-tri/tong-quan` | “Việc cần xử lý” lên đầu: kết nối lỗi, tài khoản chờ, import lỗi |
| Người dùng | `/quan-tri/nguoi-dung` | Cấp tài khoản theo mã học sinh, import Excel (xem trước → sửa lỗi → tạo), chuyển lớp |
| Lớp & năm học | `/quan-tri/lop-hoc` | `mon-hoc` thành tab “Môn học” |
| Tích hợp | **Hub mới** `/quan-tri/tich-hop` | Gộp `gemini-config`, `google-integrations`, `/admin/settings/integrations`; 3 thẻ dịch vụ (Google Workspace · Gemini API · Gem/Skill & Agent), mỗi thẻ là quy trình từng bước: mục đích → trạng thái (4 mức ở mục 2) → cấu hình → cấp quyền → kiểm tra → lần kiểm tra gần nhất và lỗi có hướng xử lý. Route cũ chuyển hướng về đây |
| Nhật ký | `/quan-tri/nhat-ky` | |
| Tổng quan hệ thống | `/admin/overview` | Chỉ `SUPER_ADMIN`; cân nhắc chuyển hướng về `/quan-tri` với phần mở rộng |

Công khai/auth: giữ `/`, `/dang-nhap`, `/dang-ky`, `/quen-mat-khau`, `/dat-lai-mat-khau`, `/khong-co-quyen`, `/embed/tro-choi/[slug]`; `/login`, `/privacy`, `/terms` tiếp tục chuyển hướng.

Điều hướng: desktop sidebar theo nhóm với trạng thái active rõ + breadcrumb tối đa 3 cấp + bộ chọn lớp/năm học ở vị trí cố định. Mobile: drawer + `BottomNav` tối đa 4–5 mục cho học sinh/phụ huynh (không dùng cho bảng quản trị); không chồng nhiều thanh cố định; chỉ **một** điểm vào trợ lý AI nổi, không tự mở, không che CTA, ẩn trong phòng thi.

### 5. Quy tắc nút & liên kết (mỗi nút phải biết dẫn tới đâu)

1. **Điều hướng = `<a>`/Link; hành động tại chỗ = `<button>`.** Không dùng nút giả liên kết.
2. **Nhãn = động từ + đối tượng:** “Học tiếp”, “Nộp bài”, “Làm kiểm tra”, “Lưu bản nháp”, “Gửi duyệt”, “Kiểm tra kết nối”. Không dùng “Xem thêm”, “Click here”, “Submit”.
3. **Deep link có tham số** (`?tab=`, `?lop=`, `?trang-thai=`, `?bai=`) để nút trên trang tổng quan đến đúng nơi; tham số bền qua tải lại và chia sẻ link; nút Quay lại giữ bộ lọc.
4. **Tìm đến tác vụ thường dùng trong ≤ 2 thao tác điều hướng** từ tổng quan.
5. **Không ngõ cụt:** mọi trạng thái rỗng/lỗi có hành động tiếp theo cụ thể (nút + ai liên hệ).
6. Số đếm trên huy hiệu (“Chấm bài (7)”) lấy từ server; 0 thì không hiện huy hiệu.
7. Hành động có hậu quả (nộp bài, xóa, gửi duyệt, đồng bộ) cần xác nhận rõ bằng `Modal`, kết quả hiển thị trên trang (không dựa vào toast biến mất làm bằng chứng duy nhất).

**Bảng nút → đích (kiểm tra từng dòng trong Phase 2–4; đích mới phải khớp route thật sau khi đọc mã)**

| Vai trò | Vị trí | Nút | Đích | Loại |
|---|---|---|---|---|
| HS | Tổng quan | Học tiếp | `/hoc-sinh/mon-hoc/[id]` mở đúng bài đang dở | Điều hướng |
| HS | Tổng quan | Nộp bài | `/hoc-sinh/bai-tap/[id]#nop-bai` | Điều hướng |
| HS | Tổng quan | Làm kiểm tra | `/hoc-sinh/kiem-tra?tab=kiem-tra` | Điều hướng |
| HS | Tổng quan | Luyện tập | `/hoc-sinh/kiem-tra?tab=luyen-tap` | Điều hướng |
| HS | Tổng quan | Xem phản hồi | `/hoc-sinh/bai-tap/[id]#phan-hoi` | Điều hướng |
| HS | Trong bài | Luyện bằng trò chơi | Trình chơi toàn màn hình, quay lại đúng bài | Mở lớp phủ/route embed |
| HS | Trong bài | Hỏi gia sư môn này | `/hoc-sinh/ai-tutor?mon=…&bai=…` | Điều hướng |
| HS | Trong bài | Làm bài kiểm tra của bài | `/hoc-sinh/kiem-tra?bai=…` | Điều hướng |
| HS | Bài tập | Chọn tệp / Dán liên kết | Vùng nộp tại chỗ, tiến độ từng tệp | Hành động |
| HS | Bài tập | Nộp bài | Xác nhận → trạng thái “Đã nộp” do server xác nhận | Hành động |
| HS | Trò chơi | Tạo trò chơi của em | `/hoc-sinh/xuong-tro-choi?tab=tao` | Điều hướng |
| HS | Trò chơi | Gửi duyệt | Chuyển phiên bản sang “Chờ duyệt” | Hành động |
| GV | Tổng quan | Chấm bài (n) | `/giao-vien/cham-bai?trang-thai=cho-cham` | Điều hướng |
| GV | Tổng quan | Giao bài mới | `/giao-vien/bai-tap?tao=moi` (trang biên tập) | Điều hướng |
| GV | Tổng quan | Thêm học liệu | `/giao-vien/bai-giang?tao=moi` | Điều hướng |
| GV | Học liệu | Dán liên kết Drive | Ô dán + xem trước, lưu bằng một nút | Hành động |
| GV | Chấm bài | Lưu & chấm tiếp | Lưu điểm → bài kế tiếp trong hàng đợi | Hành động |
| GV | Tổng quan | Duyệt trò chơi (n) | `/giao-vien/duyet-tro-choi` | Điều hướng |
| GV | Lớp học | Xem phân tích lớp | Tab “Phân tích” của lớp | Điều hướng |
| GV | Đồng bộ lớp | Đồng bộ lên Sheets | Hàng đợi + trạng thái “Đã đồng bộ” chỉ sau khi đọc lại xác nhận | Hành động |
| PH | Mọi trang | Chọn con | Bộ chọn cố định; đổi con giữ nguyên trang | Hành động |
| PH | Tổng quan | Xem cách hỗ trợ con | `/phu-huynh/goi-y-dong-hanh` | Điều hướng |
| QT | Tổng quan | Cấp tài khoản học sinh | `/quan-tri/nguoi-dung?nhap=excel` | Điều hướng |
| QT | Người dùng | Chuyển lớp | `Modal` tại chỗ, giữ lịch sử | Hành động |
| QT | Tổng quan | Cấu hình kết nối | `/quan-tri/tich-hop` | Điều hướng |
| QT | Tích hợp | Kiểm tra kết nối | Chạy kiểm tra thật, hiển thị kết quả + thời điểm | Hành động |

### 6. Việc làm theo từng PHASE

**Phase 0 — Audit & chốt hướng (không viết mã sản phẩm)**
- Lập bảng route coverage cho toàn bộ 51 trang: mục đích, CTA chính, trạng thái rỗng/lỗi, trang trùng lặp, vấn đề IA.
- Xác minh từng gộp trang ở mục 4 bằng mã: dữ liệu và quyền có tương thích không; đề xuất giữ hay gộp.
- Chụp baseline 375/768/1440 cho dashboard học sinh, chấm bài, cấu hình tích hợp; đo số thao tác đến “Làm kiểm tra”, “Chấm bài”, “Cấu hình kết nối”.
- Chốt token chữ/khoảng cách, wireframe 3 màn (tổng quan học sinh, chấm bài, hub tích hợp), bảng nút → đích đã xác minh.
- Ghi quyết định vào `docs/EDUCAREAI_VISION_AND_DECISIONS.md`, tạo `docs/IA_ROUTE_MAP.md`. Dừng.

**Phase 1 — Nền tảng:** token chữ/khoảng cách, `AppShell`, `AppHeader`, `AppSidebar`/`BottomNav` theo nhóm, breadcrumb, redirect route cũ, nhãn giao diện, cập nhật `DESIGN.md`/`MOTION_SPEC.md`. Không đổi nội dung nghiệp vụ.

**Phase 2 — Học sinh:** tổng quan “Hôm nay em cần làm gì?”, luồng bài học → bài tập → nộp bài (làm mẫu chuẩn), luyện tập/kiểm tra (phòng thi gọn: luôn thấy thời gian, câu đang làm, tình trạng lưu), trang trò chơi 4 tab, Trung tâm AI 4 tab, hồ sơ năng lực. Trạng thái upload: đã chọn / đang tải / đang xử lý / hoàn tất / lỗi / bị chặn; luôn có nút “Chọn tệp” ngoài kéo thả.

**Phase 3 — Giáo viên:** tổng quan “việc cần làm”, bài giảng (trang biên tập riêng, dán link Drive trước), giao bài, chấm bài một màn hình, lớp & phân tích (lọc lớp/môn/kỳ, độ đầy đủ dữ liệu, bảng thay thế cho biểu đồ), duyệt trò chơi, đồng bộ lớp.

**Phase 4 — Phụ huynh & Quản trị:** 4 trang phụ huynh (bộ chọn con, ngôn ngữ dễ hiểu); hub Tích hợp từng bước với trạng thái thật; luồng cấp tài khoản học sinh (nhập tay/CSV–Excel → xem trước và sửa lỗi → tạo → kết quả; mật khẩu tạm chỉ hiển thị đúng quy trình an toàn, không đưa vào ảnh chụp/báo cáo); nhật ký.

**Phase 5 — Công khai/Auth + QA toàn diện + bàn giao:** trang chủ, đăng nhập (mã học sinh trước), đăng ký, lỗi/404/không có quyền; chạy toàn bộ kiểm chứng mục 7; cập nhật `DESIGN.md`, `MOTION_SPEC.md`, `PRODUCT_SPEC.md`, `.planning/*`; regenerate brief.

### 7. Cổng chất lượng (áp dụng cho phase có sửa mã)

- WCAG 2.2 AA: tương phản chữ thường ≥ 4.5:1, chữ lớn ≥ 3:1, control/focus ≥ 3:1; label thật; lỗi có hướng dẫn; bàn phím đầy đủ; skip-link; focus không bị che; một `h1`. Vùng chạm chính 44×44px. Reflow 320px, zoom chữ 200%.
- Giữ focus trap, Portal của Modal/Drawer, Roving Tabs, Disclosure; IME tiếng Việt: mọi `Enter` gửi dữ liệu phải kiểm `isComposing`/`keyCode 229`.
- Hiệu năng: Server Components khi hợp lý, lazy-load chat/editor/chart/game, giữ chỗ media. Mục tiêu p75 thực tế: LCP ≤ 2.5s, INP ≤ 200ms, CLS ≤ 0.1. Đo baseline và báo regression; lab ≠ thực tế, ghi điều kiện đo.
- Test trạng thái: loading, rỗng, dữ liệu dài, nhiều tệp, mất mạng, chưa cấu hình, sai quyền. Giữ dữ liệu người dùng đã nhập khi lỗi.
- Bảo toàn API, RBAC, chống nộp trùng, sandbox/CSP, autosave và test hiện có. Lệnh chuẩn: `pnpm install --frozen-lockfile` (khi cần), `pnpm exec prisma validate`, `pnpm exec tsc --noEmit`, `pnpm test`, `pnpm build`. DB kiểm thử phải cô lập, đúng provider.
- Bổ sung test hành vi cho luồng đã sửa (redirect route cũ, deep link `?tab=`, trạng thái rỗng, upload lỗi). Kiểm tra “source chứa chuỗi” không được coi là bằng chứng giao diện hoạt động.
- Khi chạy tiến trình dài (build/test): kiểm tra tiến độ mỗi 5 phút, ghi một dòng vào `.planning/progress.md` (`HH:mm | hạng mục | bằng chứng | vướng mắc | bước tiếp | mốc kế`). Tích hợp thiếu quyền thì tiếp tục phần kiểm được bằng dữ liệu thử và ghi BLOCKED.

### 8. Báo cáo cuối mỗi PHASE

Bảng **Hạng mục | Bước tái hiện | Mong đợi | Quan sát được | PASS/FAIL/BLOCKED | Bằng chứng (đường dẫn file/ảnh)**, kèm: file đã sửa, quyết định thiết kế và lý do, ảnh trước/sau cùng kích thước, lệnh đã chạy và kết quả, hạn chế còn lại, việc của phase kế tiếp. Dữ liệu thử gắn nhãn. Nói rõ nếu chỉ là agent walkthrough, chưa có kiểm thử với người dùng thật.

Không tự chấm điểm tuyệt đối (“10/10”, “hết lỗi”). Không công bố website. Nếu gặp mâu thuẫn giữa tài liệu và mã, ưu tiên mã và kết quả tái hiện, rồi ghi lại.

Bắt đầu bằng kiểm tra trạng thái repo (nếu có) và thực hiện đúng PHASE đã ghi.

## KẾT THÚC PROMPT
