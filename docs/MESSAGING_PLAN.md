# Kênh hỏi đáp 4 vai trò — kế hoạch (17/12/2026)

Mục tiêu: học sinh hỏi giáo viên về bài tập, phụ huynh nhắn giáo viên (GVCN), quản lý giám sát.
Ký hiệu **[ĐOÁN]** = giả định chưa được thầy Nguyên xác nhận.

## 1. Dữ liệu (Prisma)

| Model | Trường chính |
|---|---|
| `Conversation` | `kind` (`STUDENT_TEACHER` \| `PARENT_TEACHER`), `subject`, `studentId` (học sinh mà cuộc trao đổi nói về), `assignmentId?`, `classId?`, `createdById`, `status` (`OPEN` \| `RESOLVED` \| `LOCKED`), `lastMessageAt` |
| `ConversationParticipant` | `conversationId`, `userId`, `role`, `lastReadAt` — dùng để đếm tin chưa đọc |
| `ConversationMessage` | `senderId`, `senderRole`, `body` (văn bản thuần, tối đa 4000 ký tự), `status` (`VISIBLE` \| `HIDDEN`), `hiddenById`, `hiddenReason` |

Mọi cuộc trao đổi luôn gắn với **một học sinh** → quản lý/giáo viên biết ngữ cảnh, phụ huynh chỉ thấy chuyện của con mình.

## 2. Ai được nhắn ai

| Người gửi | Được bắt đầu với |
|---|---|
| Học sinh | GVCN lớp mình; giáo viên đã giao bài cho lớp mình (có thể gắn 1 bài tập) |
| Phụ huynh | GVCN và giáo viên bộ môn của con (chỉ con đã xác minh `isVerified`) |
| Giáo viên | Học sinh và phụ huynh của các lớp mình chủ nhiệm hoặc đã giao bài |
| Quản lý (`SCHOOL_ADMIN`, `SUPER_ADMIN`) | Xem toàn bộ, ẩn tin vi phạm, khoá cuộc trao đổi, có thể trả lời (khi trả lời sẽ được thêm làm thành viên) |

- **[ĐOÁN]** Không cho học sinh nhắn học sinh, và phụ huynh không nhắn phụ huynh (an toàn trẻ em; Cộng đồng sáng tạo đã có kênh riêng).
- **[ĐOÁN]** Phụ huynh không nhìn thấy cuộc trao đổi riêng giữa con và giáo viên (giữ không gian hỏi bài cho học sinh). Đổi được bằng một cờ.
- **[ĐOÁN]** Giáo viên và người tham gia có thể đánh dấu "Đã giải quyết"; chỉ quản lý được khoá và ẩn tin.
- Giáo viên thuộc lớp = lớp chủ nhiệm ∪ lớp có bài tập do giáo viên đó giao (repo chưa có bảng phân công giảng dạy).

## 3. API (`/api/messages/*`)

- `GET /contacts` — danh sách người được phép nhắn (kèm học sinh/bài tập liên quan).
- `GET /conversations` — hộp thư của tôi; quản lý thấy tất cả (lọc `?status=`, `?kind=`).
- `POST /conversations` — tạo mới (kiểm tra quyền ở server, không tin dữ liệu client).
- `GET /conversations/[id]` — tin nhắn + đánh dấu đã đọc.
- `POST /conversations/[id]` — gửi tin.
- `PATCH /conversations/[id]` — đổi trạng thái / ẩn tin (quản lý).
- Mỗi hành động ẩn/khoá ghi `AuditLog`.

## 4. Màn hình

- `/hoc-sinh/hoi-dap`, `/giao-vien/hoi-dap`, `/phu-huynh/hoi-dap`, `/quan-tri/hoi-dap` dùng chung `MessagingCenter` (danh sách bên trái, khung hội thoại bên phải, nút "Cuộc trao đổi mới").
- Thêm mục vào sidebar trong nhóm sẵn có (giữ giới hạn IA ≤ 6 nhóm, ≤ 4 mục).
- Tự làm mới 30 giây/lần **chỉ khi tab đang hiển thị** **[ĐOÁN]** — chưa dùng realtime/websocket.

## 5. Chưa làm ở bước này

- Thông báo email/Zalo, đính kèm tệp, AI gợi ý câu trả lời cho giáo viên.
- Migration lên DB thật: cần `prisma db push`/migrate do thầy chạy.
