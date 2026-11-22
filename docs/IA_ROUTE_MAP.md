# EDUCARE AI — Bản đồ Kiến trúc Thông tin (IA), Độ phủ 51 Tuyến Trang & Ma trận Nút → Đích (`IA_ROUTE_MAP.md`)

> **Phiên bản**: Phase 0 Audit (`2026-11-22`, đối chiếu trực tiếp mã nguồn tại commit `420eb9d`)  
> **Nguyên tắc bất biến**:
> 1. **Giữ nguyên 100% URL cũ (51 `page.tsx` routes)**: Không xóa route cũ để bảo vệ toàn bộ bookmark và 12 bộ kiểm thử hiện hữu (`tests/*.test.ts`). Các trang gộp được liên kết bằng thanh Tab đồng bộ (`?tab=...`) hoặc chuyển hướng mềm có giữ query.
> 2. **Tách rõ Điều hướng (`<Link>` / `<a>`) và Hành động tại chỗ (`<button>`)**: Nhãn nút tuân thủ cấu trúc **Động từ + Đối tượng** (không dùng *"Xem thêm"*, *"Click here"*, *"Submit"*).
> 3. **Từ Tổng quan đến tác vụ chính ≤ 2 thao tác**: Mọi trạng thái rỗng/lỗi đều có nút hành động tiếp theo cụ thể (không ngõ cụt).

---

## 1. Xác minh Kỹ thuật Các Đề xuất Gộp Trang (Code & RBAC Compatibility)

Trước khi chốt kiến trúc điều hướng mới, từng đề xuất gộp trang trong `EDUCAREAI_MASTER_REDESIGN_PROMPT.md` (Mục 4) đã được đối chiếu trực tiếp với mã nguồn `src/app/**`, `src/middleware.ts` và `tests/*.test.ts`:

| # | Đề xuất gộp trong Master Prompt | Kết quả đối chiếu mã nguồn & CSDL | Quyết định kiến trúc (Phase 1–4) |
|---|---|---|---|
| **M-01** | **Học sinh — Nhóm Học tập**: Gộp `/hoc-sinh/thi-diem` và `/hoc-sinh/on-tap` vào `/hoc-sinh/mon-hoc` | • `/hoc-sinh/mon-hoc` đọc `prisma.subject` + `topic` + `lesson` từ CSDL.<br>• `/hoc-sinh/thi-diem` render `PilotLearningHub.tsx` (1.128 dòng: học liệu thí điểm khối 6–8, 60 câu hỏi `MCQ/MATCH/ORDER`, trình xem Drive, Gem theo lớp).<br>• `/hoc-sinh/on-tap` render `ReviewStudio.tsx` (583 dòng: gói ôn tập Toán & Ngữ văn 6 KNTT, 2 game HTML/môn, `/api/review/generate`).<br>• Bộ test `tests/pilot-grade6-8.test.ts`, `tests/grade6-demo.test.ts`, `tests/student-journey-e2e.test.ts` kiểm tra trực tiếp 3 route này. | **Gộp trên Sidebar + Thanh chuyển chế độ học tập (3 Tab) + Giữ nguyên cả 3 route vật lý**:<br>• Trên `AppSidebar` (Nhóm **Học tập**), thu gọn 3 mục học liệu thành **1 mục duy nhất**: `Môn học & Bài học` (`/hoc-sinh/mon-hoc`).<br>• Đặt thanh chuyển 3 chế độ ở đầu `/hoc-sinh/mon-hoc`, `/hoc-sinh/thi-diem`, `/hoc-sinh/on-tap`: **Chương trình & Bài giảng** (`?tab=chuong-trinh` / `/hoc-sinh/mon-hoc`) · **Học tập thí điểm 6–8** (`?tab=thi-diem` / `/hoc-sinh/thi-diem`) · **Ôn tập lớp 6 KNTT** (`?tab=on-tap` / `/hoc-sinh/on-tap`).<br>• Khi truy cập `/hoc-sinh/mon-hoc?tab=thi-diem` hoặc `?tab=on-tap`, hiển thị trực tiếp hub tương ứng mà không mất tính năng hay làm gãy test. |
| **M-02** | **Học sinh — Kiểm tra**: `/hoc-sinh/kiem-tra` tách 2 tab `?tab=luyen-tap` và `?tab=kiem-tra` | • Mã hiện tại (`src/app/hoc-sinh/kiem-tra/page.tsx:80`) đọc `searchParams.get("mode")` (`EXAM` \| `PRACTICE`).<br>• `tests/student-journey-e2e.test.ts` kiểm tra `?mode=EXAM` và `?mode=PRACTICE`. | **Hỗ trợ song song cả 2 chuẩn tham số URL**:<br>• Nhận cả `?tab=kiem-tra` (tương đương `mode=EXAM`) và `?tab=luyen-tap` (tương đương `mode=PRACTICE`), đồng thời hỗ trợ `?bai=` / `?lessonTitle=`.<br>• Ẩn `FloatingAIAssistant` và tắt hiệu ứng chuyển trang/ăn mừng khi học sinh đang trong lượt làm bài `IN_PROGRESS` của chế độ `EXAM`. |
| **M-03** | **Học sinh — Sáng tạo**: Gộp `xuong-tro-choi`, `san-pham`, `cong-dong` thành 4 tab trong `/hoc-sinh/xuong-tro-choi` | • `/hoc-sinh/xuong-tro-choi` dùng bảng `Project`/`ProjectVersion` (HTML Sandbox).<br>• `/hoc-sinh/san-pham` và `/hoc-sinh/cong-dong` dùng bảng `CommunityPost`.<br>• `tests/uiux-accessibility.test.ts` kiểm tra trực tiếp file `src/app/hoc-sinh/cong-dong/page.tsx` (ràng buộc `<Modal>` và roving `role="tablist"`). | **Gộp điều hướng Sidebar thành 1 mục `Trò chơi & Sáng tạo` (`/hoc-sinh/xuong-tro-choi`) + Thanh 4 Tab liên thông**:<br>• 4 tab: **Chơi trò đã duyệt** (`?tab=choi`) · **Tạo trò chơi của em** (`?tab=tao`) · **Sản phẩm của em** (`/hoc-sinh/san-pham` hoặc `?tab=san-pham`) · **Cộng đồng** (`/hoc-sinh/cong-dong` hoặc `?tab=cong-dong`).<br>• Giữ nguyên file `san-pham/page.tsx` và `cong-dong/page.tsx` có gắn chung thanh điều hướng 4 tab để bảo toàn 100% tính năng và unit test. |
| **M-04** | **Học sinh — Trợ lý AI**: Gộp `ai-tutor`, `prompt-lab`, `gemini-gems`, `sang-tao-cung-ai` thành 4 tab | • Hiện tại `StudentAiCenterTabs.tsx` mới gom 3 trang (`gemini-gems`, `prompt-lab`, `sang-tao-cung-ai`), còn `/hoc-sinh/ai-tutor` đứng riêng trên Sidebar. | **Mở rộng `StudentAiCenterTabs` lên 4 tab chuẩn & Thu gọn Sidebar còn 1 mục `Trợ lý AI` (`/hoc-sinh/ai-tutor`)**:<br>• 4 tab: **1. Gia sư môn học** (`/hoc-sinh/ai-tutor`) · **2. Gợi ý câu hỏi** (`/hoc-sinh/prompt-lab`) · **3. Kỹ năng AI (Gem/Skill)** (`/hoc-sinh/gemini-gems`) · **4. Sáng tạo cùng AI** (`/hoc-sinh/sang-tao-cung-ai`). |
| **M-05** | **Giáo viên — Lớp & Phân tích**: Gộp `/giao-vien/phan-tich` thành tab trong `/giao-vien/lop-hoc` | • Cả 2 trang đều là Server Component đọc dữ liệu thật từ Prisma, cùng quyền `TEACHER` / `SCHOOL_ADMIN` / `SUPER_ADMIN` (`src/middleware.ts:32-34`). | **Tương thích 100%**:<br>• Trên Sidebar Giáo viên, gộp thành 1 mục **Lớp & phân tích** (`/giao-vien/lop-hoc`).<br>• Trang `/giao-vien/lop-hoc` hỗ trợ 2 tab (`?tab=danh-sach` và `?tab=phan-tich`, kèm bộ lọc `?lop=`). Route `/giao-vien/phan-tich` vẫn hoạt động và hiển thị khung phân tích đồng nhất. |
| **M-06** | **Quản trị — Lớp & Năm học**: Gộp `/quan-tri/mon-hoc` thành tab trong `/quan-tri/lop-hoc` | • Cả 2 trang thuộc `/quan-tri/*` (`SCHOOL_ADMIN` & `SUPER_ADMIN`), hiển thị cấu trúc năm học/khối/lớp (`lop-hoc`) và danh mục môn/chủ đề/bài giảng (`mon-hoc`). | **Tương thích 100%**:<br>• Trên Sidebar Quản trị, gộp thành 1 mục **Lớp & năm học** (`/quan-tri/lop-hoc`) với 2 tab: **Năm học & Lớp học** (`?tab=lop-hoc`) · **Môn học & Chương trình** (`?tab=mon-hoc` / `/quan-tri/mon-hoc`). |
| **M-07** | **Quản trị — Hub Tích hợp mới `/quan-tri/tich-hop`**: Gộp `gemini-config`, `google-integrations`, `/admin/settings/integrations` | • Phát hiện quan trọng: API `/api/admin/integrations/config` đã cho phép cả `SCHOOL_ADMIN` và `SUPER_ADMIN` (`route.ts:17`), nhưng trang giao diện `IntegrationsDiagnosticsClient` lại đặt ở `/admin/settings/integrations` (bị `middleware.ts:25` khóa chỉ cho `SUPER_ADMIN`), còn `/quan-tri/google-integrations` chỉ re-export trang của giáo viên! | **Tạo Hub Tích hợp hợp nhất tại `/quan-tri/tich-hop` (mở cho cả `SCHOOL_ADMIN` và `SUPER_ADMIN`)**:<br>• Gồm **3 thẻ dịch vụ theo quy trình từng bước** (*1. Google Workspace Drive & Sheets · 2. Gemini Server API · 3. Kỹ năng AI / Gem & Agent Slots + Thư viện Prompt*) với đúng **4 mức trạng thái thực tế**: `Đã lưu cấu hình` → `Chờ cấp quyền` → `Đã kiểm tra kết nối` → `Đồng bộ thành công` (hoặc `BLOCKED` khi chưa có Google/Gemini thật).<br>• Các route cũ (`/quan-tri/google-integrations`, `/quan-tri/gemini-config`, `/admin/settings/integrations`) dẫn/chuyển hướng sạch về `/quan-tri/tich-hop` (giữ `IntegrationsDiagnosticsClient` tương thích với test). |

---

## 2. Cấu trúc Thanh bên (`AppSidebar`) & Điều hướng Di động (`BottomNav`) Mục tiêu

### 2.1. Học sinh (`/hoc-sinh/*` — 5 nhóm, 7 mục Sidebar, 5 mục BottomNav)
| Nhóm Sidebar | Mục Sidebar | Route đích | Các Tab / Route con được gom | Có trên `BottomNav` Mobile |
|---|---|---|---|---|
| **Hôm nay** | Tổng quan | `/hoc-sinh/tong-quan` | — | **Có** (*Hôm nay*) |
| **Học tập** | Môn học & bài học | `/hoc-sinh/mon-hoc` | `/hoc-sinh/mon-hoc/[id]`, `/hoc-sinh/thi-diem` (`?tab=thi-diem`), `/hoc-sinh/on-tap` (`?tab=on-tap`) | **Có** (*Bài học*) |
| **Học tập** | Bài tập & nộp bài | `/hoc-sinh/bai-tap` | `/hoc-sinh/bai-tap/[id]` | Không (đi từ Tổng quan / Bài học) |
| **Học tập** | Luyện tập & kiểm tra | `/hoc-sinh/kiem-tra` | `?tab=kiem-tra` (`mode=EXAM`), `?tab=luyen-tap` (`mode=PRACTICE`) | **Có** (*Kiểm tra*) |
| **Sáng tạo** | Trò chơi & sản phẩm | `/hoc-sinh/xuong-tro-choi` | `?tab=choi`, `?tab=tao`, `/hoc-sinh/san-pham`, `/hoc-sinh/cong-dong` | **Có** (*Trò chơi*) |
| **Trợ lý AI** | Trợ lý AI | `/hoc-sinh/ai-tutor` | `/hoc-sinh/prompt-lab`, `/hoc-sinh/gemini-gems`, `/hoc-sinh/sang-tao-cung-ai` | **Có** (*Gia sư AI*) |
| **Tiến bộ** | Hồ sơ năng lực | `/hoc-sinh/ho-so-nang-luc` | — | Không |

### 2.2. Giáo viên (`/giao-vien/*` — 5 nhóm, 10 mục Sidebar)
| Nhóm Sidebar | Mục Sidebar | Route đích | Ghi chú / Tab con |
|---|---|---|---|
| **Hôm nay** | Tổng quan | `/giao-vien/tong-quan` | Hàng đợi bài cần chấm, duyệt trò chơi, lớp phụ trách |
| **Lớp học** | Lớp & phân tích | `/giao-vien/lop-hoc` | Tab `Danh sách lớp` & Tab `Phân tích` (`/giao-vien/phan-tich`, `?tab=phan-tich`) |
| **Học liệu** | Bài giảng & học liệu | `/giao-vien/bai-giang` | Ưu tiên **Dán liên kết Google Drive** + trang/khung biên tập rõ trạng thái lưu |
| **Học liệu** | Ôn tập & sinh đề | `/giao-vien/on-tap` | Studio ôn tập KNTT |
| **Học liệu** | Ngân hàng câu hỏi | `/giao-vien/ngan-hang-cau-hoi` | Quản lý câu hỏi & đề kiểm tra |
| **Giao & chấm** | Giao bài tập | `/giao-vien/bai-tap` | Hỗ trợ `?tao=moi` |
| **Giao & chấm** | Chấm bài Rubric | `/giao-vien/cham-bai` | Hỗ trợ `?trang-thai=cho-cham`, chấm 1 màn hình + *Lưu & chấm tiếp* |
| **Công cụ** | Duyệt trò chơi | `/giao-vien/duyet-tro-choi` | Kiểm duyệt game HTML học sinh gửi |
| **Công cụ** | Thư viện prompt | `/giao-vien/prompt-library` | Mẫu câu lệnh sư phạm |
| **Công cụ** | Đồng bộ lớp (Sheets) | `/giao-vien/google-workspace` | Đồng bộ bảng theo dõi lớp & kiểm tra trạng thái thật |

### 2.3. Phụ huynh (`/phu-huynh/*` — 4 nhóm, 4 mục Sidebar & 4 mục BottomNav)
- **Tổng quan** (`/phu-huynh/tong-quan`)
- **Bài tập & kiểm tra** (`/phu-huynh/bai-tap-kiem-tra`)
- **Điểm mạnh & cần cải thiện** (`/phu-huynh/diem-manh-can-cai-thien`)
- **Gợi ý đồng hành** (`/phu-huynh/goi-y-dong-hanh`)
- *Đặc điểm chung*: Bộ chọn con cố định ở đầu mọi trang (`?studentId=...`), bố cục 1 cột ưu tiên điện thoại.

### 2.4. Quản trị (`/quan-tri/*` & `/admin/*` — 6 mục Sidebar, tắt BottomNav trên mobile để tránh chật màn hình bảng)
1. **Tổng quan** (`/quan-tri/tong-quan`) — Đưa khối *"Việc cần xử lý"* lên đầu (kết nối chưa hoàn tất, tài khoản học sinh chưa xếp lớp, nhật ký lỗi).
2. **Người dùng** (`/quan-tri/nguoi-dung`) — Cấp tài khoản theo mã HS, Import Excel (`?nhap=excel`: xem trước → sửa lỗi → tạo), Chuyển lớp.
3. **Lớp & năm học** (`/quan-tri/lop-hoc`) — Kèm tab **Môn học** (`?tab=mon-hoc` / `/quan-tri/mon-hoc`).
4. **Tích hợp hệ thống** (`/quan-tri/tich-hop` — **Hub mới**) — Gộp `/quan-tri/google-integrations`, `/quan-tri/gemini-config`, `/admin/settings/integrations`.
5. **Nhật ký hệ thống** (`/quan-tri/nhat-ky`).
6. **Điều hành Super Admin** (`/admin/overview` — chỉ hiển thị khi `isSuperAdmin === true`).

---

## 3. Bảng Độ phủ Toàn bộ 51 Tuyến Trang (`page.tsx` Route Coverage Matrix)

| # | Route (`src/app/.../page.tsx`) | Cổng / Quyền | Mục đích chính | CTA chính trên trang | Trạng thái Rỗng / Lỗi & Hành động tiếp theo | Trạng thái IA mới |
|---|---|---|---|---|---|---|
| 1 | `/` | Công khai | Trang chủ giới thiệu hệ sinh thái & 4 cổng vai trò | `Đăng nhập vào hệ thống` (`/dang-nhap`) | Luôn có dữ liệu tĩnh + lối vào 4 cổng | **Giữ nguyên** |
| 2 | `/dang-nhap` | Công khai | Đăng nhập bằng Mã học sinh/Email hoặc Google OAuth | `Đăng nhập` / `Tiếp tục với Google` | Báo lỗi xác thực `role="alert"`; quên MK HS → hướng dẫn liên hệ GV/QT | **Giữ nguyên** (Ưu tiên tab/ô Mã HS) |
| 3 | `/dang-ky` | Công khai | Đăng ký tài khoản mới theo 4 vai trò | `Tạo tài khoản` | Báo lỗi từng trường + kiểm tra khớp mật khẩu `role="alert"` | **Giữ nguyên** |
| 4 | `/quen-mat-khau` | Công khai | Yêu cầu khôi phục mật khẩu (GV/PH) & hướng dẫn HS | `Gửi yêu cầu khôi phục` | Hướng dẫn rõ HS không dùng email liên hệ GVCN/Quản trị | **Giữ nguyên** |
| 5 | `/dat-lai-mat-khau` | Công khai | Đặt lại mật khẩu bằng token | `Cập nhật mật khẩu mới` | Token hết hạn/lỗi → nút quay lại `/quen-mat-khau` | **Giữ nguyên** |
| 6 | `/khong-co-quyen` | Công khai | Thông báo từ chối truy cập RBAC (403) | `Về trang chủ vai trò của bạn` (`?home=...`) | Hiển thị rõ đường dẫn bị từ chối (`?from=...`) và lối thoát an toàn | **Giữ nguyên** |
| 7 | `/chinh-sach-bao-mat` | Công khai | Chính sách bảo mật dữ liệu học đường | `Quay lại trang chủ` (`/`) | Nội dung pháp lý tĩnh | **Giữ nguyên** |
| 8 | `/privacy` | Công khai | Alias tiếng Anh của Chính sách bảo mật | `Quay lại trang chủ` (`/`) | Nội dung pháp lý tĩnh | **Giữ nguyên** (hoặc redirect `/chinh-sach-bao-mat`) |
| 9 | `/dieu-khoan-su-dung` | Công khai | Điều khoản sử dụng hệ thống | `Quay lại trang chủ` (`/`) | Nội dung pháp lý tĩnh | **Giữ nguyên** |
| 10 | `/terms` | Công khai | Alias tiếng Anh của Điều khoản sử dụng | `Quay lại trang chủ` (`/`) | Nội dung pháp lý tĩnh | **Giữ nguyên** (hoặc redirect `/dieu-khoan-su-dung`) |
| 11 | `/embed/tro-choi/[slug]` | Công khai / Nhúng | Khung chơi game HTML cô lập toàn màn hình | `Bắt đầu chơi` / `Quay lại bài học` | Không tìm thấy game → `EmptyState` quay về `/hoc-sinh/xuong-tro-choi` | **Giữ nguyên** |
| 12 | `/hoc-sinh/tong-quan` | `STUDENT` | Bàn học hằng ngày: *"Hôm nay em cần làm gì?"* | `Làm kiểm tra`, `Học tiếp`, `Nộp bài` | Chưa xếp lớp → banner vàng liên hệ GVCN; chưa có bài → nút vào học thí điểm | **Giữ làm trang đích HS** |
| 13 | `/hoc-sinh/mon-hoc` | `STUDENT` | Danh sách môn học, bài giảng, thí điểm & ôn tập | `Vào học bài đang mở` (`/hoc-sinh/mon-hoc/[id]`) | Chưa có môn CSDL → chuyển sang tab `Học tập thí điểm 6–8` | **Mục Sidebar chính + Thanh 3 Tab học tập** |
| 14 | `/hoc-sinh/mon-hoc/[id]` | `STUDENT` | Chi tiết bài giảng: Mục tiêu → Học liệu Drive → 3 bước tiếp | `Luyện bằng trò chơi`, `Hỏi gia sư môn này`, `Làm bài kiểm tra của bài` | Khác khối lớp → cảnh báo phạm vi khối + nút về đúng khối của em | **Giữ nguyên** |
| 15 | `/hoc-sinh/thi-diem` | `STUDENT` | Hub học tập thí điểm Tin học Khối 6–8 (`PilotLearningHub`) | `Bắt đầu lượt chơi 10 câu`, `Hỏi gia sư bài này` | Lỗi tải lượt chơi → vẫn chơi tự luyện cục bộ + thông báo rõ | **Gắn vào Tab 2 của `mon-hoc` (giữ URL)** |
| 16 | `/hoc-sinh/on-tap` | `STUDENT` | Ôn tập Toán & Ngữ văn 6 KNTT (`ReviewStudio student`) | `Chơi trò chơi ôn tập`, `Tạo đề cương ôn tập` | Lỗi AI sinh đề → fallback gói đề cương chuẩn SGK KNTT | **Gắn vào Tab 3 của `mon-hoc` (giữ URL)** |
| 17 | `/hoc-sinh/bai-tap` | `STUDENT` | Danh sách bài tập & dự án được giao theo lớp | `Mở & nộp bài` (`/hoc-sinh/bai-tap/[id]#nop-bai`) | Chưa có bài tập → `EmptyState` + nút sang `Luyện tập & Kiểm tra` | **Giữ làm mục Sidebar** |
| 18 | `/hoc-sinh/bai-tap/[id]` | `STUDENT` | Chi tiết yêu cầu bài tập, Rubric, vùng nộp bài (`#nop-bai`) & phản hồi (`#phan-hoi`) | `Nộp bài tập` (xác nhận server) | Quá hạn / hết lượt nộp → khóa form + thông báo lý do & liên hệ GV bộ môn | **Giữ nguyên + bổ sung anchor `#nop-bai`, `#phan-hoi`** |
| 19 | `/hoc-sinh/kiem-tra` | `STUDENT` | Phòng làm bài Kiểm tra (`EXAM`) & Tự luyện (`PRACTICE`) | `Bắt đầu làm bài` / `Nộp bài kiểm tra` | `"Lớp em chưa có bài kiểm tra được giao"` + nút `Thử lại` khi lỗi mạng | **Giữ làm mục Sidebar + hỗ trợ `?tab=kiem-tra\|luyen-tap`** |
| 20 | `/hoc-sinh/xuong-tro-choi` | `STUDENT` | Xưởng chơi & lập trình trò chơi HTML Sandbox | `Chơi ngay` / `Gửi thầy cô duyệt` | Chưa có game → mẫu HTML khởi tạo sẵn + hướng dẫn 3 bước | **Mục Sidebar chính nhóm Sáng tạo (4 Tab)** |
| 21 | `/hoc-sinh/san-pham` | `STUDENT` | Hồ sơ sản phẩm sáng tạo cá nhân (Portfolio) | `Đăng sản phẩm mới` | Chưa có sản phẩm → `EmptyState` dẫn sang đăng sản phẩm / tạo game | **Tab 3 trong nhóm Sáng tạo (giữ URL)** |
| 22 | `/hoc-sinh/cong-dong` | `STUDENT` | Không gian trưng bày sản phẩm cộng đồng đã duyệt | `Chia sẻ sản phẩm lên cộng đồng` | Chưa có bài đăng theo bộ lọc → nút xóa bộ lọc / đăng bài mới | **Tab 4 trong nhóm Sáng tạo (giữ URL)** |
| 23 | `/hoc-sinh/ai-tutor` | `STUDENT` | Gia sư Socratic theo lớp & môn học | `Gửi câu hỏi cho gia sư`, 3 chip gợi ý, `Mở kỹ năng AI (Gem)` | Đang làm đề `EXAM` → khóa giải đáp trực tiếp; chưa cấu hình Gem → báo trung thực | **Mục Sidebar chính nhóm Trợ lý AI (Tab 1/4)** |
| 24 | `/hoc-sinh/prompt-lab` | `STUDENT` | Thư viện & khung lắp ghép câu hỏi (Prompt) 4 thành phần | `Sao chép câu lệnh`, `Dùng thử với Gia sư AI` | Không khớp bộ lọc → nút đặt lại bộ lọc | **Tab 2/4 trong nhóm Trợ lý AI (giữ URL)** |
| 25 | `/hoc-sinh/gemini-gems` | `STUDENT` | Danh mục Kỹ năng AI (Gem/Skill) theo môn học | `Mở kỹ năng AI` hoặc `Sao chép câu hỏi mẫu` | Chưa cấu hình URL ngoài → hiển thị `Chưa cấu hình liên kết` + prompt dự phòng | **Tab 3/4 trong nhóm Trợ lý AI (giữ URL)** |
| 26 | `/hoc-sinh/sang-tao-cung-ai` | `STUDENT` | Bộ mẫu câu lệnh thiết kế trò chơi HTML học tập | `Sao chép câu lệnh tạo game`, `Mở xưởng trò chơi` | Luôn có 8 mẫu câu lệnh theo môn/khối | **Tab 4/4 trong nhóm Trợ lý AI (giữ URL)** |
| 27 | `/hoc-sinh/ho-so-nang-luc` | `STUDENT` | Hồ sơ tiến độ & điểm số tách bạch 3 nguồn (Thi, Bài tập, Tự luyện) | `Luyện tập chủ đề cần củng cố` | Thiếu dữ liệu → hiển thị `"Chưa có dữ liệu"` (`null` ≠ `0`) | **Giữ làm mục Sidebar nhóm Tiến bộ** |
| 28 | `/giao-vien/tong-quan` | `TEACHER` | Bàn làm việc sư phạm: Việc cần xử lý hôm nay | `Chấm bài (n)` (`/giao-vien/cham-bai?trang-thai=cho-cham`) | Không có bài chờ chấm → `EmptyState` + nút `Giao bài mới` / `Thêm học liệu` | **Giữ làm trang đích GV** |
| 29 | `/giao-vien/lop-hoc` | `TEACHER` | Danh sách lớp phụ trách, học sinh, liên kết Sheets & Tab Phân tích | `Xem phân tích lớp` (`?tab=phan-tich`), `Chấm bài học sinh` | Chưa phân công lớp → hướng dẫn liên hệ Quản trị trường | **Mục Sidebar chính + gộp Tab Phân tích** |
| 30 | `/giao-vien/phan-tich` | `TEACHER` | Phân tích tiến độ, điểm số & lượt tự luyện từ CSDL thực | `Lọc theo lớp/môn`, `Xuất báo cáo Sheets` | Chưa có lượt làm bài → `"Chưa có dữ liệu"` + bảng dữ liệu thay thế biểu đồ | **Gắn vào Tab `Phân tích` của `lop-hoc` (giữ URL)** |
| 31 | `/giao-vien/bai-giang` | `TEACHER` | Quản lý bài giảng & thêm học liệu (ưu tiên Dán link Drive) | `Tạo bài giảng mới` (`?tao=moi`), `Dán liên kết Drive` | Link Drive sai định dạng → báo lỗi cạnh ô nhập; lỗi upload → gợi ý dán link Drive | **Giữ làm mục Sidebar** |
| 32 | `/giao-vien/on-tap` | `TEACHER` | Studio biên soạn đề cương & trò chơi ôn tập KNTT (`ReviewStudio`) | `Sinh gói ôn tập`, `Tải học liệu Markdown/HTML` | Lỗi kết nối AI → dùng kho đề cương chuẩn KNTT cục bộ | **Giữ làm mục Sidebar** |
| 33 | `/giao-vien/ngan-hang-cau-hoi` | `TEACHER` | Ngân hàng câu hỏi chuẩn YCCĐ & tạo đề kiểm tra | `Thêm câu hỏi mới`, `Phát hành đề kiểm tra` | Chưa có câu hỏi khớp bộ lọc → nút thêm câu hỏi mới | **Giữ làm mục Sidebar** |
| 34 | `/giao-vien/bai-tap` | `TEACHER` | Giao bài tập mới & quản lý hạn nộp, Rubric | `Giao bài tập mới` (`?tao=moi`) | Chưa có bài tập → `EmptyState` mở khung tạo bài tập mới | **Giữ làm mục Sidebar** |
| 35 | `/giao-vien/cham-bai` | `TEACHER` | Bàn chấm bài Rubric 4 tiêu chí trên 1 màn hình | `Lưu điểm & chấm bài tiếp`, `Đồng bộ lên Sheets` | Không có bài chờ chấm → thông báo hoàn tất hàng đợi + xem lại bài đã chấm | **Giữ làm mục Sidebar + hỗ trợ `?trang-thai=cho-cham`** |
| 36 | `/giao-vien/duyet-tro-choi` | `TEACHER` | Kiểm duyệt mã nguồn & nội dung trò chơi HTML học sinh | `Phê duyệt xuất bản`, `Yêu cầu chỉnh sửa` | Không có game chờ duyệt → `EmptyState` xem danh sách game đã duyệt | **Giữ làm mục Sidebar** |
| 37 | `/giao-vien/prompt-library` | `TEACHER` | Thư viện mẫu câu lệnh AI hỗ trợ soạn giảng | `Sao chép câu lệnh`, `Đóng góp mẫu mới` | Không tìm thấy mẫu → nút xóa từ khóa tìm kiếm | **Giữ làm mục Sidebar** |
| 38 | `/giao-vien/google-workspace` | `TEACHER` | Quản lý đồng bộ bảng theo dõi lớp (`EDUCARE_AI_Tracking_<Lop>`) | `Đồng bộ lên Sheets`, `Kết nối tài khoản Google` | Chưa có Google thật → hiển thị trạng thái trung thực (`Chờ cấp quyền` / `BLOCKED`) | **Giữ làm mục Sidebar (`Đồng bộ lớp`)** |
| 39 | `/phu-huynh/tong-quan` | `PARENT` | Tổng quan tình hình học tập của con (có bộ chọn con cố định) | `Xem bài tập & điểm chi tiết`, `Xem cách hỗ trợ con` | Tài khoản chưa liên kết học sinh → hướng dẫn liên hệ GVCN xác minh | **Giữ làm mục Sidebar** |
| 40 | `/phu-huynh/bai-tap-kiem-tra` | `PARENT` | Lịch sử bài tập, bài kiểm tra và nhận xét của giáo viên | `Chọn con`, `Lọc theo môn học` | Chưa có bài nộp/điểm → hiển thị `"Chưa có dữ liệu"` | **Giữ làm mục Sidebar** |
| 41 | `/phu-huynh/diem-manh-can-cai-thien` | `PARENT` | Báo cáo mức độ thành thạo theo môn & chủ đề cần rèn luyện | `Xem gợi ý đồng hành tại nhà` (`/phu-huynh/goi-y-dong-hanh`) | Chưa đủ dữ liệu đánh giá → `"Chưa có dữ liệu"` (không bịa xếp loại) | **Giữ làm mục Sidebar** |
| 42 | `/phu-huynh/goi-y-dong-hanh` | `PARENT` | Gợi ý câu hỏi trò chuyện và cách hỗ trợ con học ở nhà | `Sao chép câu hỏi gợi mở cùng con` | Hiển thị gợi ý sư phạm theo khối lớp của con | **Giữ làm mục Sidebar** |
| 43 | `/quan-tri/tong-quan` | `SCHOOL_ADMIN`, `SUPER_ADMIN` | Bảng điều hành nhà trường (đưa *"Việc cần xử lý"* lên đầu) | `Cấp tài khoản học sinh`, `Cấu hình kết nối` (`/quan-tri/tich-hop`) | Hiển thị rõ số kết nối chờ cấu hình, số HS chưa gán lớp | **Giữ làm trang đích Quản trị** |
| 44 | `/quan-tri/nguoi-dung` | `SCHOOL_ADMIN`, `SUPER_ADMIN` | Quản lý người dùng, cấp mã HS, Import Excel, Chuyển lớp | `Nhập danh sách Excel` (`?nhap=excel`), `Thêm người dùng`, `Chuyển lớp` | File Excel lỗi → bảng xem trước chỉ rõ dòng lỗi trước khi lưu; mật khẩu tạm chỉ hiện 1 lần | **Giữ làm mục Sidebar** |
| 45 | `/quan-tri/lop-hoc` | `SCHOOL_ADMIN`, `SUPER_ADMIN` | Quản lý Năm học, Khối, Lớp học & Tab Môn học | `Nhập thêm học sinh từ Excel`, `Chuyển sang tab Môn học` | Chưa có lớp → hướng dẫn khởi tạo lớp theo năm học | **Mục Sidebar chính + gộp Tab Môn học** |
| 46 | `/quan-tri/mon-hoc` | `SCHOOL_ADMIN`, `SUPER_ADMIN` | Danh mục môn học, chủ đề, số lượng bài giảng & bài tập | `Quay lại Năm học & Lớp học` | Chưa có chủ đề → thông báo rõ trên thẻ môn | **Gắn vào Tab `Môn học` của `lop-hoc` (giữ URL)** |
| 47 | `/quan-tri/google-integrations` | `SCHOOL_ADMIN`, `SUPER_ADMIN` | (Cũ) Bản sao trang Google Workspace của giáo viên | `Mở Hub Tích hợp hệ thống` (`/quan-tri/tich-hop`) | Chuyển hướng hoặc nhúng trực tiếp Hub Tích hợp `/quan-tri/tich-hop` | **Hợp nhất về `/quan-tri/tich-hop`** |
| 48 | `/quan-tri/gemini-config` | `SCHOOL_ADMIN`, `SUPER_ADMIN` | (Cũ) Trạng thái khóa Gemini & danh sách Prompt mẫu | `Mở Hub Tích hợp hệ thống` (`/quan-tri/tich-hop`) | Chuyển hướng hoặc nhúng trực tiếp vào thẻ số 2 & 3 của `/quan-tri/tich-hop` | **Hợp nhất về `/quan-tri/tich-hop`** |
| 49 | `/admin/settings/integrations` | `SUPER_ADMIN` | (Cũ) Chẩn đoán & cấu hình Google OAuth, Gemini API, Slots | `Lưu cấu hình`, `Cấp quyền OAuth`, `Kiểm tra kết nối` | Thiếu `APP_ENCRYPTION_KEY` hoặc credentials → báo lỗi có hướng xử lý cụ thể | **Nâng cấp & mở tại `/quan-tri/tich-hop` cho cả `SCHOOL_ADMIN`** |
| 50 | `/quan-tri/nhat-ky` | `SCHOOL_ADMIN`, `SUPER_ADMIN` | Nhật ký kiểm toán bảo mật & đồng bộ (`AuditLog`) | `Tìm kiếm nhật ký theo hành động / người dùng` | Không khớp tìm kiếm → `DataTable` empty state | **Giữ làm mục Sidebar** |
| 51 | `/admin/overview` | `SUPER_ADMIN` | Bảng điều hành Multi-View & tổng quan cấp Super Admin | `Chuyển góc nhìn vai trò`, `Mở Hub Tích hợp` (`/quan-tri/tich-hop`) | Luôn hiển thị trạng thái phiên Multi-View hiện tại | **Giữ cho `SUPER_ADMIN`** |

---

## 4. Bảng 26 Nút → Đích Đã Xác minh với Mã nguồn Thực tế

| # | Vai trò | Vị trí | Nhãn nút chuẩn (Động từ + Đối tượng) | Đích thực tế trong mã nguồn (`href` / Handler) | Loại phần tử | Trạng thái hiện tại & Việc cần làm (Phase 1–4) |
|---|---|---|---|---|---|---|
| 1 | HS | `/hoc-sinh/tong-quan` | **Học tiếp** | `/hoc-sinh/mon-hoc/[nextLesson.id]` (fallback `/hoc-sinh/thi-diem?grade=...`) | `<Link>` (`OceanButtonLink`) | **Đã có** (`tong-quan/page.tsx:119-128`). Phase 2: đưa lên thẻ nhiệm vụ ưu tiên số 1 kèm tên bài đang dở. |
| 2 | HS | `/hoc-sinh/tong-quan` | **Nộp bài tập** | `/hoc-sinh/bai-tap/[id]#nop-bai` | `<Link>` | Hiện mới trỏ `/hoc-sinh/bai-tap/[id]`. Phase 2: thêm `id="nop-bai"` (`scroll-margin-top`) vào form nộp bài. |
| 3 | HS | `/hoc-sinh/tong-quan` | **Làm kiểm tra** | `/hoc-sinh/kiem-tra?tab=kiem-tra` *(tương thích `?mode=EXAM`)* | `<Link>` (`OceanButtonLink`) | **Đã có** (`?mode=EXAM` tại `tong-quan/page.tsx:111`). Phase 2: hỗ trợ cả `?tab=kiem-tra` và `?mode=EXAM`. |
| 4 | HS | `/hoc-sinh/tong-quan` | **Luyện tập trắc nghiệm** | `/hoc-sinh/kiem-tra?tab=luyen-tap` *(tương thích `?mode=PRACTICE`)* | `<Link>` | **Đã có** (`?mode=PRACTICE`). Phase 2: đồng bộ `?tab=luyen-tap`. |
| 5 | HS | `/hoc-sinh/tong-quan` | **Xem phản hồi thầy cô** | `/hoc-sinh/bai-tap/[id]#phan-hoi` | `<Link>` | Phase 2: gắn `id="phan-hoi"` vào khối nhận xét & điểm Rubric trong `/hoc-sinh/bai-tap/[id]`. |
| 6 | HS | `/hoc-sinh/mon-hoc/[id]` | **Luyện bằng trò chơi** | `/hoc-sinh/thi-diem?grade=[grade]&section=game` hoặc `/embed/tro-choi/[slug]?returnTo=/hoc-sinh/mon-hoc/[id]` | `<Link>` | **Đã có** (`mon-hoc/[id]/page.tsx:311`). Phase 2: bổ sung nút *Quay lại bài học* giữ đúng `lesson.id`. |
| 7 | HS | `/hoc-sinh/mon-hoc/[id]` | **Hỏi gia sư môn này** | `/hoc-sinh/ai-tutor?grade=…&className=…&subject=…&lessonId=…&lessonTitle=…` | `<Link>` | **Đã có & hoạt động đầy đủ** (`mon-hoc/[id]/page.tsx:133-139, 320`). |
| 8 | HS | `/hoc-sinh/mon-hoc/[id]` | **Làm bài kiểm tra của bài** | `/hoc-sinh/kiem-tra?mode=EXAM&tab=kiem-tra&grade=…&lessonTitle=…&assessmentId=…` | `<Link>` | **Đã có** (`mon-hoc/[id]/page.tsx:329`). Phase 2: thêm `tab=kiem-tra` song song `mode=EXAM`. |
| 9 | HS | `/hoc-sinh/bai-tap/[id]` | **Chọn tệp từ máy / Dán liên kết** | `MultiFileAssetUploader` (`POST /api/assets`) + ô dán link Drive | `<button type="button">` | **Đã có** (`AssignmentSubmissionForm.tsx`). Phase 2: hiển thị rõ 6 trạng thái tệp (*đã chọn / đang tải / đang xử lý / hoàn tất / lỗi / bị chặn*). |
| 10 | HS | `/hoc-sinh/bai-tap/[id]` | **Nộp bài tập** | Mở `<Modal>` xác nhận → `POST /api/submissions` → hiển thị trạng thái `"Đã nộp"` từ server | `<button type="submit">` | Hiện gửi trực tiếp. Phase 2: thêm bước xác nhận rõ khi nộp chính thức và hiển thị biên nhận nộp bài bền vững trên trang. |
| 11 | HS | `/hoc-sinh/xuong-tro-choi` | **Tạo trò chơi của em** | `/hoc-sinh/xuong-tro-choi?tab=tao` | `<Link>` / Tab `<button>` | Hiện chuyển bằng state nội bộ. Phase 2: đồng bộ với URL query `?tab=tao`. |
| 12 | HS | `/hoc-sinh/xuong-tro-choi` | **Gửi thầy cô duyệt** | `POST /api/tin-hoc/projects` → chuyển trạng thái phiên bản sang `"Chờ duyệt"` (`PENDING_REVIEW`) | `<button type="button">` | **Đã có**. Phase 2: thêm xác nhận `<Modal>` trước khi gửi duyệt. |
| 13 | GV | `/giao-vien/tong-quan` | **Chấm bài (n)** | `/giao-vien/cham-bai?trang-thai=cho-cham` (ẩn `(n)` khi `n === 0`) | `<Link>` (`OceanButtonLink`) | Hiện trỏ `/giao-vien/cham-bai` và luôn hiện `(0)`. Phase 3: ẩn số đếm khi `0` và lọc sẵn `?trang-thai=cho-cham`. |
| 14 | GV | `/giao-vien/tong-quan` | **Giao bài mới** | `/giao-vien/bai-tap?tao=moi` | `<Link>` | Phase 3: khi có `?tao=moi`, tự động mở khung biên tập giao bài tập. |
| 15 | GV | `/giao-vien/tong-quan` | **Thêm học liệu mới** | `/giao-vien/bai-giang?tao=moi` | `<Link>` | Phase 3: mở khung biên tập bài giảng (trang/panel biên tập rộng có trạng thái lưu, ưu tiên dán link Drive). |
| 16 | GV | `/giao-vien/bai-giang` | **Dán liên kết Google Drive & Lưu** | `parseAndNormalizeDriveMaterial` xem trước tức thì → `POST /api/teacher/lessons` | `<button type="submit">` | **Đã có** (`TeacherLessonsClient.tsx:53-119`). Phase 3: chuyển từ modal hẹp sang khung biên tập rộng rãi trên trang. |
| 17 | GV | `/giao-vien/cham-bai` | **Lưu điểm & chấm bài tiếp** | `POST /api/grading` → cập nhật bài hiện tại → tự chuyển `selectedId` sang bài `SUBMITTED` kế tiếp | `<button type="button">` | Hiện có nút *Lưu kết quả chấm*. Phase 3: thêm nút chính **Lưu & chấm bài tiếp** để giáo viên chấm liên tục không phải click chọn lại danh sách. |
| 18 | GV | `/giao-vien/tong-quan` | **Duyệt trò chơi (n)** | `/giao-vien/duyet-tro-choi` (ẩn `(n)` khi `n === 0`) | `<Link>` | Phase 3: lấy số lượng project `PENDING_REVIEW` thật từ server trên trang tổng quan GV. |
| 19 | GV | `/giao-vien/lop-hoc` | **Xem phân tích lớp** | `/giao-vien/lop-hoc?tab=phan-tich&lop=[className]` | `<Link>` / Tab | Phase 3: tích hợp tab Phân tích có lọc theo lớp ngay trong `/giao-vien/lop-hoc`. |
| 20 | GV | `/giao-vien/google-workspace` | **Đồng bộ lên Google Sheets** | `POST /api/google/workspace` (`action: "SYNC_SHEETS"`) → chỉ hiện `"Đồng bộ thành công"` khi API xác nhận | `<button type="button">` | **Đã có**. Phase 3: hiển thị rõ 4 mức trạng thái tích hợp từ server. |
| 21 | PH | Mọi trang `/phu-huynh/*` | **Chọn con đang theo dõi** | Bộ chọn cố định trên đầu trang (`?studentId=...`), đổi con giữ nguyên pathname hiện tại | `<select>` / Pill `<Link>` | Hiện mới lấy `children[0]`. Phase 4: thêm thanh chọn con cố định cho phụ huynh có ≥ 1 con. |
| 22 | PH | `/phu-huynh/tong-quan` | **Xem cách hỗ trợ con tại nhà** | `/phu-huynh/goi-y-dong-hanh` | `<Link>` | **Đã có**. Phase 4: tối ưu bố cục 1 cột dễ đọc trên điện thoại. |
| 23 | QT | `/quan-tri/tong-quan` | **Cấp tài khoản học sinh (Excel)** | `/quan-tri/nguoi-dung?nhap=excel` | `<Link>` | Phase 4: khi có `?nhap=excel`, tự cuộn/mở ngay khu vực nhập danh sách Excel UNIGO. |
| 24 | QT | `/quan-tri/nguoi-dung` | **Chuyển lớp học sinh** | Mở `<Modal>` chọn lớp đích → `PATCH /api/admin/users` (`action: "UPDATE_STUDENT_CLASS"`) | `<button type="button">` | **Đã có & hoạt động đầy đủ** (`UserManagementTable.tsx` + `student-class-transfer.ts`). |
| 25 | QT | `/quan-tri/tong-quan` | **Cấu hình kết nối hệ thống** | `/quan-tri/tich-hop` | `<Link>` | Phase 4: tạo route `/quan-tri/tich-hop` và cập nhật toàn bộ link trên dashboard/sidebar quản trị. |
| 26 | QT | `/quan-tri/tich-hop` | **Kiểm tra kết nối thực tế** | `POST /api/google/workspace` (`VERIFY_CONNECTION`) & kiểm tra Gemini → hiện kết quả + thời điểm kiểm tra | `<button type="button">` | **Đã có trong `IntegrationsDiagnosticsClient`**. Phase 4: chuẩn hóa đúng 4 mức từ vựng trạng thái tích hợp. |

---

## 5. Wireframe Văn bản / ASCII cho 3 Màn hình Trọng tâm

### 5.1. Màn hình 1: Tổng quan Học sinh (`/hoc-sinh/tong-quan`)
```text
+-----------------------------------------------------------------------------------+
| [Header 64px] Logo UNIGO | Hôm nay > Tổng quan | [Tìm nhanh Ctrl+K] [Chuông] [HS] |
+------------------+----------------------------------------------------------------+
| Sidebar (5 nhóm) | [Chào Minh Anh • Lớp 7A1]                                      |
|                  | HÔM NAY EM CẦN LÀM GÌ?                         [Làm kiểm tra]  |
| * HÔM NAY        | +-----------------------------------+------------------------+ |
|   - Tổng quan    | | 1. HỌC TIẾP BÀI ĐANG MỞ (Ưu tiên) | 2. BÀI KIỂM TRA / NỘP  | |
| * HỌC TẬP        | | Tin học 7 • Chủ đề A              | - Kiểm tra 15p (Hạn..) | |
|   - Môn & Bài học| | Bài 2: Thiết bị vào - ra          |   [Làm kiểm tra ngay]  | |
|   - Bài tập      | | [Học tiếp bài này ->]             | - Bài tập Dự án (Chờ)  | |
|   - Kiểm tra     | +-----------------------------------+   [Nộp bài tập ->]     | |
| * SÁNG TẠO       | +-----------------------------------+------------------------+ |
|   - Trò chơi     | | 3. PHẢN HỒI MỚI TỪ THẦY CÔ        | 4. ÔN NHANH & GIA SƯ   | |
| * TRỢ LÝ AI      | | Bài tập Infographic: 8.5/10 (Đạt) | - Luyện 10 câu trò chơi| |
|   - Trợ lý AI    | | "Bố cục rõ, cần bổ sung nguồn..." | - Hỏi gia sư Socratic  | |
| * TIẾN BỘ        | | [Xem phản hồi chi tiết ->]        | [Luyện tập] [Hỏi AI]   | |
|   - Hồ sơ NL     | +-----------------------------------+------------------------+ |
|                  | TIẾN ĐỘ HỌC TẬP THỰC TẾ (3 nguồn điểm tách bạch, null != 0)    |
|                  | [Điểm kiểm tra: ...] [Điểm bài nộp: ...] [Lượt tự luyện: ...]  |
+------------------+----------------------------------------------------------------+
| [Mobile BottomNav 5 mục: Hôm nay | Bài học | Kiểm tra | Trò chơi | Gia sư AI]     |
+-----------------------------------------------------------------------------------+
```

### 5.2. Màn hình 2: Bàn Chấm bài Một Màn hình (`/giao-vien/cham-bai?trang-thai=cho-cham`)
```text
+-----------------------------------------------------------------------------------+
| [Header 64px] Logo UNIGO | Giao & chấm > Chấm bài Rubric   [Đồng bộ lên Sheets]   |
+-----------------------------------------------------------------------------------+
| Bộ lọc: [Lớp: Tất cả / 7A1 v] [Bài tập: Tất cả v] [Trạng thái: Chờ chấm (n) | Đã chấm] |
+-------------------------+-----------------------------------+---------------------+
| DANH SÁCH BÀI NỘP (3/12)| NỘI DUNG BÀI LÀM & TỆP (5/12)     | RUBRIC & NHẬN XÉT   |
| [Tìm mã HS / tên...]    | Học sinh: Nguyễn Minh Anh (7A1)   | (4/12)              |
|                         | Mã HS: HS26-7A1-01 • Lượt nộp #1  | Tiêu chí 1 (0-3đ):  |
| > * Nguyễn Minh Anh     | --------------------------------- | [Thanh trượt: 2.5đ] |
|     7A1 • Chờ chấm      | Nội dung trả lời / Phản tư:       | Tiêu chí 2 (0-3đ):  |
|   * Trần Quốc Bảo       | "..."                             | [Thanh trượt: 2.5đ] |
|     7A1 • Chờ chấm      | Tệp & Liên kết Drive đính kèm:    | Tiêu chí 3 (0-2đ):  |
|   * Lê Hoàng Châu       | [Xem trực tiếp ảnh/PDF trong khung| [Thanh trượt: 2.0đ] |
|     7A1 • Đã chấm 8.5   |  hoặc Mở trong Google Drive]      | Tiêu chí 4 (0-2đ):  |
|                         |                                   | [Thanh trượt: 1.5đ] |
|                         |                                   | Tổng: 8.5 / 10      |
|                         |                                   | [Gợi ý nhận xét AI] |
|                         |                                   | [Ô nhập nhận xét..] |
|                         |                                   | [LƯU & CHẤM TIẾP ->]|
+-------------------------+-----------------------------------+---------------------+
```

### 5.3. Màn hình 3: Hub Tích hợp Hệ thống (`/quan-tri/tich-hop`)
```text
+-----------------------------------------------------------------------------------+
| [Header 64px] Logo UNIGO | Quản trị > Tích hợp hệ thống                           |
+-----------------------------------------------------------------------------------+
| TRUNG TÂM TÍCH HỢP & KẾT NỐI ĐÁM MÂY (Dành cho Quản trị trường & Super Admin)     |
| Cổng mã hóa máy chủ (APP_ENCRYPTION_KEY): [Đã kích hoạt AES-256-GCM / Chưa có]    |
|                                                                                   |
| +-------------------------------------------------------------------------------+ |
| | THẺ 1: GOOGLE WORKSPACE (DRIVE & SHEETS THEO LỚP)                             | |
| | Trạng thái (4 mức): [1. Đã lưu cấu hình] -> [2. Chờ cấp quyền] ->             | |
| |                     [3. Đã kiểm tra kết nối] -> [4. Đồng bộ thành công]       | |
| | Bước 1 — Cấu hình OAuth Client: [Client ID] [Client Secret (Write-only)] [Lưu]| |
| | Bước 2 — Cấp quyền tài khoản Google: [Kết nối Google Drive & Sheets (OAuth)]  | |
| | Bước 3 — Kiểm tra & Đồng bộ: [Kiểm tra kết nối ngay] • Lần kiểm gần nhất: ... | |
| +-------------------------------------------------------------------------------+ |
| | THẺ 2: GEMINI SERVER API (GIA SƯ SOCRATIC & GỢI Ý NHẬN XÉT NỘI BỘ)            | |
| | Trạng thái: [Đã lưu cấu hình / Đã kiểm tra kết nối / Đang dùng chế độ dự phòng]| |
| | Bước 1 — Chọn mô hình & Khóa API: [gemini-2.5-flash] [API Key (Write-only)]   | |
| | Bước 2 — Xác minh phản hồi máy chủ: [Lưu & Kiểm tra phản hồi Gemini]          | |
| +-------------------------------------------------------------------------------+ |
| | THẺ 3: KỸ NĂNG AI THEO MÔN (GEMINI GEMS / SKILLS) & AGENT SLOTS               | |
| | (Lưu ý: Liên kết ngoài mở trong tab mới, tách biệt với Gemini Server API)     | |
| | [Bảng cấu hình URL theo môn/khối + Prompt Socratic dự phòng + Thư viện Prompt]| |
| +-------------------------------------------------------------------------------+ |
+-----------------------------------------------------------------------------------+
```

---

## 6. Quyết định Chốt 5 Điểm Thiết kế & Thang Chữ / Khoảng cách (Chuẩn bị cho Phase V & Phase 1)

1. **Thang chữ (Typography Scale — Đọc tốt tiếng Việt trên điện thoại phổ thông)**:
   - **Nội dung đọc bài giảng / câu hỏi / hướng dẫn**: `16px–18px` (`1rem–1.125rem`, `leading-relaxed` `>= 1.6`).
   - **Ô nhập liệu (`input`, `select`, `textarea`) trên mobile**: **`16px` (`text-base`)** để ngăn iOS Safari tự động phóng to làm lệch khung nhìn; trên desktop có thể dùng `14px–16px` (`text-base sm:text-sm`).
   - **Nút bấm & Điều hướng chính**: `14px–16px` (`text-sm sm:text-base`), chiều cao tối thiểu `min-h-[44px]` (không khóa `height` cứng để không cắt dấu tiếng Việt khi zoom 200%).
   - **Bảng dữ liệu (`DataTable`)**: `14px` (`text-sm`), tiêu đề cột và nhãn phụ tối thiểu `12px–13px` (`text-xs`), số liệu luôn có `tabular-nums`.
   - **Tiêu đề trang (`h1` trong `PageHeader`)**: `clamp(1.5rem, 1.25rem + 1vw, 2rem)` (`24px–32px`), mỗi trang đúng **1 thẻ `<h1>`**.
2. **Route Hub Tích hợp**: Chốt tạo route mới **`/quan-tri/tich-hop`** làm Hub duy nhất cho cả `SCHOOL_ADMIN` và `SUPER_ADMIN`; các route `/quan-tri/google-integrations`, `/quan-tri/gemini-config`, `/admin/settings/integrations` dẫn/chuyển hướng về `/quan-tri/tich-hop`.
3. **Chiến lược gộp `thi-diem` và `on-tap` vào `mon-hoc`**: Gộp trên `AppSidebar` thành 1 mục **`Môn học & bài học`** và gắn thanh chuyển 3 chế độ học tập (`Chương trình & Bài giảng` · `Học tập thí điểm 6–8` · `Ôn tập lớp 6 KNTT`), đồng thời **giữ nguyên cả 3 route vật lý** để không mất tính năng của `PilotLearningHub` / `ReviewStudio` và bảo toàn 100% bộ test.
4. **Thuật ngữ cho Gemini Gems / Skills**: Sử dụng nhãn hiển thị thân thiện với học sinh/giáo viên là **`Kỹ năng AI theo môn (Gemini Gem)`** (ghi rõ bản chất là *liên kết mở công cụ AI ngoài kèm câu lệnh gợi ý*, hoàn toàn tách biệt với *Gia sư AI nội bộ* dùng Gemini Server API).
5. **Thang điểm hiển thị chính**: Chuẩn hóa hiển thị trên giao diện người dùng theo **Thang 10** (ví dụ `8.5 / 10`; nếu nguồn dữ liệu gốc là thang 100 hoặc số câu đúng `8/10` thì ghi chú rõ quy đổi bên cạnh), đồng thời tách biệt hoàn toàn 3 loại điểm: **Điểm kiểm tra (`EXAM`)**, **Điểm bài nộp (`Submission`/`Grade`)**, và **Điểm tự luyện trò chơi (`HTML_GAME_PLAY` / `PRACTICE`)**.
