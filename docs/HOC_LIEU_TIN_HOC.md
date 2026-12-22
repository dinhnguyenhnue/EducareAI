# Kho học liệu Tin học

Gom học liệu Tin học của thầy từ nhiều nguồn, ghép vào từng bài SGK Kết nối tri thức (lớp 3–12) và hiện ra ở hai chỗ:

- `/giao-vien/hoc-lieu` — trang Kho học liệu cho giáo viên: xem theo bài, tìm trong tất cả, danh sách bài còn thiếu video kèm câu lệnh sao chép để nhờ Claude dựng video bằng skill `video-bai-hoc-tin-hoc`.
- Trang bài học của học sinh `/hoc-sinh/mon-hoc/sgk--…` — khung “Học liệu của bài” có video và slide Canva. KHBD, slide gốc và đề kiểm tra chỉ giáo viên thấy.

Không có bảng mới trong cơ sở dữ liệu: danh mục là file `data/hoc-lieu/catalog.json`.

## Nguồn (quét ngày 19/12/2026)

| Nguồn | Số lượng | Ghi chú |
|---|---|---|
| Canva, thiết kế có chữ “Tin học” | 138 | Ảnh chụp ở `data/hoc-lieu/sources/canva-designs.json`, làm mới bằng connector Canva |
| Video bài giảng hoạt hình trên máy (`D:\AI\Make-AI-video\Tin_hoc`) | 228 | `Lop_X/Bai_NN_*/cartoon/film_16x9.mp4` + `lesson.json` |
| YouTube @tinhoc_teacherN | 18 | Đối chiếu với kênh ngày 22/12/2026: bỏ 69 video đã bị gỡ khỏi kênh, thêm 11 video mới. `_social/n8n/comment/inv.json` trên máy thầy còn danh sách cũ, cần cập nhật trước khi chạy lại `build-catalog.ts` |
| KHBD + slide PowerPoint theo tuần (`D:\UNIGO\KHBD_Tin_học`, lớp 1–8) | 666 | Chỉ giáo viên |
| Đề kiểm tra, đề cương, đáp án (`D:\UNIGO\Kiemtra_danhgia`) | 85 | Chỉ giáo viên, gắn theo khối |

Google Drive: tìm “Tin học” chỉ ra bài thi CK1 của học sinh (dữ liệu cá nhân), không phải học liệu, nên chưa đưa vào kho.

## Làm mới danh mục

```powershell
npx tsx scripts/hoc-lieu/build-catalog.ts
```

Đổi thư mục nguồn bằng `HOC_LIEU_ROOT_VIDEO`, `HOC_LIEU_ROOT_KHBD`, `HOC_LIEU_ROOT_KIEM_TRA`.
Catalog chỉ lưu đường dẫn tương đối với thư mục gốc, không lưu ổ đĩa của máy.

## Cách ghép bài

`src/lib/hoc-lieu/matching.ts`: ưu tiên khớp tiêu đề (bỏ dấu, so từ), nếu không chắc mới dùng số bài trong đúng khối.
Ghép theo số bài được đánh dấu “thầy kiểm tra lại”, vì SGK lớp 4, 5, 9 tách bài a/b nên số bài trong dữ liệu lệch với sách in.
Bài cùng tên ở hai sách định hướng lớp 11–12 được gắn cả hai.

Sửa tay khi ghép sai: tạo `data/hoc-lieu/overrides.json`

```json
{ "<id học liệu>": ["sgk--09-sgk-tin-hoc-9--VN_GDPT2018_G09_TINHOC_BAI11"] }
```

Mảng rỗng để gỡ học liệu khỏi mọi bài.

## Phát file trên máy

`/api/hoc-lieu/tep/[id]` phát video (hỗ trợ tua) và cho tải KHBD/đề. Chỉ bật khi web chạy trên máy thầy (`NODE_ENV` khác `production`) hoặc khi đặt `HOC_LIEU_LOCAL_FILES=1`; tắt hẳn bằng `HOC_LIEU_LOCAL_FILES=0`.
Cần đăng nhập; học liệu “chỉ giáo viên” trả 403 cho học sinh. Bản Vercel không có ổ D: nên chỉ hiện YouTube và Canva.

## Slide Canva không hiện trong khung

Canva chỉ cho nhúng khi thiết kế được chia sẻ “Ai có liên kết đều xem được”. Thiết kế đang để riêng tư sẽ hiện “We can’t show this page”; nút “Mở toàn màn hình trên Canva” vẫn dùng được với tài khoản của thầy.
