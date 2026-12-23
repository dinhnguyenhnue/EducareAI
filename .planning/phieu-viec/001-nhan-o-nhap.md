# Phiếu 001: Gắn nhãn cho các ô nhập còn thiếu

- Người giao và kiểm tra: Claude. Người làm: Antigravity.
- Nhánh gốc: `claude/project-thread-ciu6uq`. Nhánh làm việc: `antigravity/phieu-001-nhan-o-nhap`.
- Trạng thái: ĐẠT (Claude kiểm tra 2026-12-23)

## Vì sao
Trình đọc màn hình đọc các ô này là "ô nhập" mà không nói ô dùng để làm gì. Bấm vào chữ nhãn cũng không đưa con trỏ vào ô.

## Chuẩn bị (PowerShell, chạy từng dòng)
```
git status
git fetch origin claude/project-thread-ciu6uq
git switch -c antigravity/phieu-001-nhan-o-nhap origin/claude/project-thread-ciu6uq
pnpm install
```
Nếu `git status` có thay đổi chưa commit thì dừng và báo thầy, không stash hay xoá.

## Các ô cần sửa (theo lần quét ngày 23/12/2026)
| Tệp | Số ô thiếu nhãn khi mở trang |
|---|---|
| `src/app/admin/settings/integrations/IntegrationsDiagnosticsClient.tsx` | 14 (5 ô cấu hình và 9 ô link Gem trong bảng) |
| `src/app/hoc-sinh/sang-tao-cung-ai/page.tsx` | 6 |
| `src/app/hoc-sinh/xuong-tro-choi/page.tsx` | 3 (2 ô lọc và ô nhận xét) |
| `src/app/giao-vien/ngan-hang-cau-hoi/page.tsx` | 2 (lọc trạng thái, lọc mức độ nhận thức) |
| `src/app/quan-tri/nguoi-dung/UserManagementTable.tsx` | 2 (ô tìm kiếm và ô lọc) |
| `src/app/giao-vien/duyet-tro-choi/page.tsx` | 1 (ô nhận xét kiểm duyệt) |

Trong 6 tệp này, sửa luôn các ô thiếu nhãn nằm trong hộp thoại hoặc biểu mẫu đang đóng.

## Cách làm
- Đã có chữ nhãn trên màn hình: thêm `id` cho ô và `htmlFor` cho `<label>`.
- Không có chữ nhãn: thêm `aria-label` tiếng Việt ngắn, nói đúng việc của ô (ví dụ "Lọc theo trạng thái duyệt").
- Ô lặp trong bảng hoặc danh sách: nhãn phải có tên của dòng, `id` không được trùng.
- `placeholder` không được tính là nhãn.

## Không làm
- Không sửa tệp nào ngoài 6 tệp trên, trừ phiếu này và một dòng trong `.planning/progress.md`.
- Không đổi giao diện, lớp CSS, logic, API, `prisma/`, `src/middleware.ts` hay `package.json`.
- Không đọc hoặc in `.env`. Không chạy seed, purge hay `prisma db push`.
- Không merge, không đẩy lên `main` hay lên nhánh của Claude.

## Đạt khi
1. `pnpm exec tsc --noEmit`, `pnpm test`, `pnpm build` đều sạch.
2. Mọi `<input>`, `<select>`, `<textarea>` nhìn thấy được trong 6 tệp đều có nhãn; `id` không trùng.
3. `git diff --stat origin/claude/project-thread-ciu6uq` chỉ có 6 tệp trên, phiếu này và `progress.md`.

## Khi xong
Điền mục Kết quả, đổi trạng thái thành CHỜ KIỂM TRA, thêm một dòng vào `.planning/progress.md`, commit, rồi chạy `git push -u origin antigravity/phieu-001-nhan-o-nhap`. Claude sẽ quét lại trang và kiểm tra diff.
Nếu vướng, ghi rõ vướng gì vào mục Kết quả và dừng, không đoán.

## Kết quả (Antigravity điền)
- Đã sửa:
  - `src/app/admin/settings/integrations/IntegrationsDiagnosticsClient.tsx`: gắn `htmlFor`/`id` cho 5 ô cấu hình Google OAuth & Gemini API (`google-oauth-client-id`, `google-oauth-client-secret`, `google-account-mode`, `gemini-server-model`, `gemini-server-api-key`) và `id={`slot-url-${slot.slotKey}`}` + `aria-label={`URL Gem cho ${slot.title} (${slot.slotKey})`}` cho từng dòng Gem trong bảng.
  - `src/app/hoc-sinh/sang-tao-cung-ai/page.tsx`: thêm `aria-label="URL Gem do Giáo viên cấu hình"` cho ô URL Gem và gắn `htmlFor`/`id` (`prompt-var-grade`, `prompt-var-lesson`, `prompt-var-source-notes`, `prompt-var-goal`, `prompt-var-idea`) cho 5 ô biến Prompt.
  - `src/app/hoc-sinh/xuong-tro-choi/page.tsx`: thêm `aria-label` cho 2 ô lọc (`gradeFilter`, `typeFilter`) và ô nhận xét (`commentText`) ở tab thư viện; đồng thời gắn `htmlFor`/`id` (`submit-game-*`) cho 9 trường biểu mẫu ở tab gửi duyệt trò chơi đang đóng.
  - `src/app/giao-vien/ngan-hang-cau-hoi/page.tsx`: thêm `aria-label="Lọc theo trạng thái duyệt"` và `aria-label="Lọc theo mức độ nhận thức"` cho 2 ô lọc còn thiếu.
  - `src/app/quan-tri/nguoi-dung/UserManagementTable.tsx`: thêm `aria-label` cho ô tìm kiếm (`searchTerm`), ô lọc vai trò (`roleFilter`) và ô mật khẩu khởi tạo chung (`customInitialPassword`) trong modal nhập danh sách.
  - `src/app/giao-vien/duyet-tro-choi/page.tsx`: thêm `aria-label="Nhận xét kiểm duyệt hoặc yêu cầu chỉnh sửa"` cho ô nhận xét kiểm duyệt.
- Lệnh đã chạy và kết quả:
  - `pnpm exec prisma generate`: PASS.
  - `pnpm exec tsc --noEmit`: PASS (`0` lỗi).
  - `pnpm test`: PASS (`187/187` tests trên `17` suites, `0` fail, `0` skipped).
  - `pnpm build`: PASS (`First Load JS shared by all = 103 kB`).
  - Quét TypeScript AST toàn bộ thẻ `<input>`, `<select>`, `<textarea>` trong 6 tệp: `0` ô thiếu nhãn, `0` `id` trùng.
- Còn vướng: Không có.
