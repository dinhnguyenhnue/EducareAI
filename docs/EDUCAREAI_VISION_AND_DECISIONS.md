# EDUCARE AI — Bộ nhớ quyết định sản phẩm

Cập nhật: **15/11/2026**, múi giờ Asia/Saigon. Đây là bản tóm tắt có nguồn; không phải cam kết ghi nhớ ngoài workspace hay chứng nhận nghiệm thu mới.

## 1. Nguồn và cách đọc

- Đã đọc phần văn bản hiển thị của cuộc trò chuyện [Học thiết kế từ repo](https://chatgpt.com/share/6af9deec-75dc-83ec-9112-58a4058dc913) bằng trình duyệt ngày 15/11/2026. Các hình/tệp đính kèm trong chat không được xem như nội dung đã xác minh.
- Đối chiếu `AGENTS.md`, skill UI/UX, `DESIGN.md`, `MOTION_SPEC.md`, `PRODUCT_SPEC.md`, phần cập nhật cuối `PRODUCT_REALITY_AUDIT.md`, `.planning/progress.md` và một số vị trí mã liên quan.
- Phân biệt **yêu cầu người dùng**, **hiện trạng được báo cáo**, **mã đã đọc**, **đề xuất mới**. Một câu trả lời của AI trong chat không tự chứng minh tính năng đã chạy.
- Tác vụ hiện tại chỉ lưu quyết định và soạn prompt redesign; không thực thi các yêu cầu xóa slide/cấu hình API nằm trong cuộc trò chuyện cũ.

## 2. Các yêu cầu cần giữ qua những lần redesign

| Chủ đề | Yêu cầu đã nêu | Hệ quả cho thiết kế |
|---|---|---|
| Mục tiêu LMS | Hỗ trợ giáo viên tổ chức học liệu, giao/chấm bài; học sinh học, luyện tập, sáng tạo; theo dõi tiến bộ bằng dữ liệu | Ưu tiên công việc dạy/học trên màn hình đầu tiên |
| Tài khoản học sinh | Chưa có email trường; tự cấp tài khoản bằng mã học sinh | Không ép nhập email, không tạo email `@unigo.edu.vn` giả; có cấp mật khẩu tạm và đổi lần đầu |
| Cấu hình Workspace/API | Có nơi nhập cấu hình trong website để lưu và sử dụng về sau | Trang quản trị có lưu cấu hình, cấp quyền, kiểm tra kết nối, xử lý lỗi; secret chỉ nhập, không đọc lại |
| Trạng thái tích hợp | Phân biệt chuẩn bị xong cấu hình với kết nối Google thành công | Nhãn trạng thái có bằng chứng kiểm tra, tài khoản/phạm vi quyền, thời gian và hành động tiếp theo |
| AI | Gemini API khác Gemini Gems | AI nội bộ, liên kết Gem ngoài và agent là các lựa chọn khác nhau; không mô tả liên kết Gem là một API đã kết nối |
| Bài học/bài tập/upload | Đủ học liệu, nộp bài và tệp; có HTML và prompt trò chơi | Kho học liệu dùng lại, upload có tiến trình/lỗi; học, nộp bài, kiểm tra và sáng tạo có ranh giới rõ |
| Dữ liệu đánh giá | Lưu điểm, số lượt, câu sai/mục tiêu cần ôn cho bài làm và lượt chơi | Không bịa số liệu; điểm game do client báo không mặc định thành điểm chính thức |
| CSDL/Sheets | Tái sử dụng CSDL chính; Sheets nhập/xuất báo cáo | Không gọi Sheets là CSDL dung lượng 5 TB; giữ nguồn gốc, chống trùng, phân quyền |
| Bảo mật | Không tiết lộ secret; không gửi dữ liệu học sinh tới AI chưa được duyệt | Quyền phía server, secret mã hóa, thông báo dễ hiểu, không nhờ người dùng dán khóa vào chat |
| Slide | Giới thiệu tính năng có bằng chứng; bộ cũ đã được yêu cầu loại bỏ | Giữ `Slide_Hien_Trang_EducareAI_Verified` và `screenshots_verified`; không xóa lại hoặc dựng số liệu để chụp ảnh |
| Ngữ cảnh agent | Nạp tài liệu chọn lọc, không lặp lại phần đã hoàn thành | Đọc theo tác vụ, giữ thay đổi chưa commit, kiểm tra thực tế trước khi sửa |

## 3. Hiện trạng ngày 15/11/2026 — không dùng báo cáo 12/11 làm trạng thái hiện tại

- `.planning/task_plan.md` đánh dấu các giai đoạn hardening, upload, Sheets, IntegrationSlot và Ocean Blue hoàn tất. `PRODUCT_REALITY_AUDIT.md` cuối file bổ sung tài khoản không email, cấu hình trong web, mã REST Google và ghi nhận game. Đây là báo cáo từ lượt trước, phải kiểm tra lại khi triển khai.
- Mã `src/app/api/admin/integrations/config/route.ts` đã được đọc: có nhánh cấu hình Workspace và Gemini, gọi `encryptSecret`, từ chối secret khi thiếu khóa mã hóa máy chủ, lưu trạng thái `CONFIGURED`/`PENDING_SECRET`. Vì vậy không yêu cầu xây lại trang cấu hình từ đầu.
- Graph hiện hành tìm thấy `studentCode`/`mustChangePassword` trong API session; hàm đồng bộ Sheets có nhánh gọi `values:batchUpdate`; có `IntegrationsDiagnosticsClient`. Đây là bằng chứng mã hiện diện, không phải kiểm thử Google thật.
- `AppSidebar.tsx` và `theme.ts` đã được đọc: có Ocean Blue, màu ngữ nghĩa, nhóm Trung tâm AI nhưng còn mục AI Tutor riêng; nhãn như `Sandbox`, `3 Tab` là ứng viên rút gọn theo ngôn ngữ người dùng.
- Tài liệu ghi nhận game qua `LearningRecord` và bài kiểm tra qua `Attempt`/`Answer`/`Grade`; lần redesign phải giữ các luồng này, xác minh mức tin cậy của điểm trước khi trình bày.
- Log cuối đã đọc báo cáo 51/51 tests, typecheck/build pass; HANDOFF cũ ghi 47/47. **Không chạy lại các kiểm thử này trong tác vụ soạn prompt.** Không khẳng định hiện tại Google đã kết nối: audit vẫn ghi thiếu credentials/consent cho kiểm chứng thật.
- Hai ảnh lưu trước đó đã xem: trang bài giảng rất trống khi không có dữ liệu, xưởng HTML có tiêu đề/nhãn kỹ thuật dài. Ảnh là nguồn tham khảo thị giác; không thay cho kiểm thử UI hiện tại. Cũng cần kiểm tra nhất quán sidebar, breadcrumb và vai trò xem trước vì ảnh có sidebar quản trị bên cạnh nội dung giáo viên/học sinh.
- `PRODUCT_SPEC.md` còn mô tả một số lỗi ở phần đầu mà các bản cập nhật sau nói đã sửa. Khi có mâu thuẫn, ưu tiên kết quả tái hiện và mã hiện tại; không lặp lại toàn bộ danh sách lỗi lịch sử.

## 4. Định hướng redesign mới — đề xuất để triển khai

Giữ Ocean Blue; nâng chất lượng bố cục, thứ bậc chữ và luồng công việc. Học sinh: thân thiện và tập trung vào học tiếp. Giáo viên: hiệu quả, chấm bài nhanh. Phụ huynh: rõ tiến bộ và cách hỗ trợ. Quản trị: vận hành, tài khoản, kết nối và lỗi cần xử lý.

- Nâng body đọc bài lên 16–18px, input mobile ưu tiên 16px, bảng desktop thường 14px; không lấy chữ 11–12px làm nội dung chính. Đây là điều chỉnh đề xuất so với DESIGN hiện tại, lý do là khả năng đọc tiếng Việt và sử dụng trên điện thoại.
- Bài soạn dài nên có trang biên tập riêng với trạng thái lưu; modal dành cho thao tác ngắn hoặc xác nhận. Đây là điều chỉnh đề xuất để giảm cuộn trong hộp thoại.
- Một hành động chính rõ trên mỗi màn hình; nhóm điều hướng theo công việc, giữ URL và RBAC. Không sao chép cùng một bố cục dashboard cho mọi vai trò.
- Chuyển dữ liệu kỹ thuật ra khỏi giao diện học sinh; chỉ giải thích chi tiết ở nơi người dùng thực sự cần cấu hình/quyết định.
- Hiệu ứng có mục đích, hỗ trợ reduced motion; không đánh đổi tốc độ/khả năng đọc để trang trí.

Đặc tả và prompt hoàn chỉnh: [EDUCAREAI_MASTER_REDESIGN_PROMPT.md](EDUCAREAI_MASTER_REDESIGN_PROMPT.md) và [EDUCAREAI_VISUAL_MOTION_OVERHAUL_PROMPT.md](EDUCAREAI_VISUAL_MOTION_OVERHAUL_PROMPT.md).

## 5. Cách cập nhật bộ nhớ

Chỉ bổ sung quyết định có nguồn/ngày; đánh dấu đề xuất chưa triển khai. Không biến kết quả QA cũ thành chứng nhận hiện hành. Nạp file này khi làm sản phẩm, tài khoản, Workspace, dữ liệu học tập, slide hoặc redesign; không cần nạp cho mọi thay đổi nhỏ.

## 6. Quyết định Phase 0 — Audit & Chốt Kiến trúc Thông tin (22/11/2026)

Đối chiếu mã nguồn tại commit `420eb9d` và xuất bản bản đồ đầy đủ tại [IA_ROUTE_MAP.md](IA_ROUTE_MAP.md):

1. **Dọn dẹp `docs/`**: Đã loại bỏ 5 tài liệu lịch sử/lỗi thời (`EDUCAREAI_REDESIGN_PROMPT.md` bản 15/11, `LMS_MASTER_PROMPT.md`, `LMS_IMPLEMENTATION_REPORT.md`, `LMS_QA_2026-11-12.md`, `PROMPT_TRIEN_KHAI_LUONG_HOC_SINH.md`) để tránh agent nạp lại danh sách lỗi cũ. Giữ lại bộ tài liệu chuẩn: `EDUCAREAI_VISION_AND_DECISIONS.md`, `LMS_DATA_DESIGN.md`, `EDUCAREAI_SYSTEM_AND_UIUX_BRIEF.md`, `IA_ROUTE_MAP.md`, `EDUCAREAI_MASTER_REDESIGN_PROMPT.md`, `EDUCAREAI_VISUAL_MOTION_OVERHAUL_PROMPT.md`, `EDUCAREAI_REDESIGN_PLAN.md`.
2. **Bảo toàn 100% URL cũ (51 `page.tsx` routes) & Gom nhóm trên `AppSidebar`**:
   - **Học sinh (5 nhóm, 7 mục Sidebar, 5 mục `BottomNav`)**: Gom `thi-diem` và `on-tap` vào thanh 3 Tab trên `/hoc-sinh/mon-hoc` (nhưng giữ nguyên cả 3 route vật lý để bảo toàn `PilotLearningHub`, `ReviewStudio` và bộ test); gom `san-pham` và `cong-dong` vào thanh 4 Tab của nhóm Sáng tạo (`/hoc-sinh/xuong-tro-choi`); mở rộng `StudentAiCenterTabs` lên 4 Tab chuẩn với mục Sidebar duy nhất là `Trợ lý AI` (`/hoc-sinh/ai-tutor`); hỗ trợ song song `?tab=kiem-tra|luyen-tap` và `?mode=EXAM|PRACTICE` tại `/hoc-sinh/kiem-tra`.
   - **Giáo viên (5 nhóm, 10 mục Sidebar)**: Gộp `/giao-vien/phan-tich` thành Tab `Phân tích` (`?tab=phan-tich`) bên trong `/giao-vien/lop-hoc` (vẫn giữ route `/giao-vien/phan-tich`); bổ sung nút **Lưu & chấm bài tiếp** tại `/giao-vien/cham-bai`; chuyển form thêm bài giảng từ modal hẹp sang khung biên tập rộng ưu tiên **Dán liên kết Google Drive**.
   - **Phụ huynh (4 mục Sidebar & `BottomNav`)**: Bổ sung bộ chọn con cố định ở đầu mọi trang (`/phu-huynh/*?studentId=...`).
   - **Quản trị (6 mục Sidebar, tắt `BottomNav` trên mobile)**: Tạo Hub Tích hợp hợp nhất **`/quan-tri/tich-hop`** mở cho cả `SCHOOL_ADMIN` và `SUPER_ADMIN` (khắc phục khoảng trống quyền trước đây khi `IntegrationsDiagnosticsClient` chỉ đặt ở `/admin/settings/integrations`), gồm 3 thẻ dịch vụ theo quy trình từng bước với đúng 4 mức trạng thái từ server (`Đã lưu cấu hình` → `Chờ cấp quyền` → `Đã kiểm tra kết nối` → `Đồng bộ thành công` hoặc `BLOCKED`). Gộp `/quan-tri/mon-hoc` thành Tab trong `/quan-tri/lop-hoc`.
3. **Thang chữ, Nhãn hiển thị & Thang điểm**:
   - Nội dung đọc `16px–18px`, ô nhập mobile `16px` (tránh iOS tự zoom), bảng `14px`, nút `14px–16px` (`min-h-[44px]`), tiêu đề `h1` `24px–32px` (`clamp()`).
   - Nhãn thay cho "Gem": **`Kỹ năng AI theo môn (Gemini Gem)`** (ghi rõ là liên kết công cụ ngoài, tách biệt với Gia sư AI nội bộ dùng Gemini Server API).
   - Thang điểm hiển thị chính: **Thang 10** (`tabular-nums`), tách bạch rõ 3 nguồn điểm (**Điểm kiểm tra `EXAM`**, **Điểm bài nộp `Submission`/`Grade`**, **Điểm tự luyện `HTML_GAME_PLAY`/`PRACTICE`**), `null` ≠ `0` (`"Chưa có dữ liệu"`).
4. **Thứ tự triển khai kế tiếp**: **Phase V** (`EDUCAREAI_VISUAL_MOTION_OVERHAUL_PROMPT.md`: hệ token OKLCH sáng/tối, thang chữ fluid, bento/container queries, View Transitions có fallback, Design Lab, test tương phản `tests/design-tokens-contrast.test.ts`) → **Phase 1** (Nền tảng `AppShell`/`AppSidebar`/`BottomNav`/breadcrumb/redirect) → **Phase 2** (Học sinh) → **Phase 3** (Giáo viên) → **Phase 4** (Phụ huynh & Quản trị) → **Phase 5** (Công khai/Auth + QA toàn diện).
