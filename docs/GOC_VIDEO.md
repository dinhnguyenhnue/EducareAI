# Góc video Tin học

Nơi đăng link video Tin học, đặt câu hỏi hóc búa và trao đổi. Có ở cả 4 cổng: `/hoc-sinh/goc-video`, `/giao-vien/goc-video`, `/phu-huynh/goc-video`, `/quan-tri/goc-video`.

## Quyền

| | Học sinh | Phụ huynh | Giáo viên, quản lý |
|---|---|---|---|
| Xem video đã duyệt | có | có | có |
| Đăng video | có, chờ duyệt | không | có, hiện ngay |
| Đặt câu hỏi, trả lời | có | có | có |
| Chọn lời giải | câu hỏi của mình | câu hỏi của mình | mọi câu hỏi |
| Duyệt, ẩn, gắn bài SGK, chọn làm học liệu | không | không | có |

Câu hỏi và câu trả lời hiện ngay, giáo viên ẩn sau nếu cần. Mỗi lần duyệt hoặc ẩn được ghi vào `AuditLog`.

## Link nhận được

- YouTube, Google Drive (tệp phải bật "Bất kỳ ai có đường liên kết"), Vimeo: xem ngay trong trang.
- Trang https khác: mở ở tab mới, không dùng làm học liệu được.
- Hệ thống chỉ lưu link, không nhận tệp video: `/api/assets` ghi vào ổ đĩa cục bộ, không dùng được trên Vercel.

## Học liệu

Video được duyệt, gắn bài SGK và bật "Dùng làm học liệu" sẽ hiện trong khung "Học liệu của bài" của học sinh và trong Kho học liệu của giáo viên.
Nút "Lấy video từ Kho học liệu" đưa các video YouTube trong `data/hoc-lieu/catalog.json` vào Góc video; chạy lại không tạo trùng.

## Triển khai

Có 3 bảng mới: `VideoPost`, `VideoQuestion`, `VideoAnswer`. Chạy `pnpm exec prisma db push` trên cơ sở dữ liệu thật trước khi dùng. Khi chưa có bảng, trang bài học vẫn mở bình thường, chỉ Góc video báo lỗi.

## Ảnh bìa

YouTube và Google Drive (tệp chia sẻ cho người có link) hiện ảnh bìa thật. Khi không có ảnh (Vimeo, video đã bị gỡ, mạng chặn), ô video hiện hình minh họa có tên video và lớp. Trong trang xem, bấm ảnh bìa để phát ngay.
