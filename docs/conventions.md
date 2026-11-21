# Quy ước code

Áp dụng cho mọi package trong repo. Quy tắc có ESLint kiểm thì không nhắc lại ở đây; xem `eslint.config.mjs`.

## Cấu trúc và đặt tên

- File `kebab-case.ts`. Class `PascalCase`, hàm và biến `camelCase`, hằng toàn cục `SCREAMING_SNAKE_CASE`.
- Cột và bảng PostgreSQL `snake_case`. Repository chuyển sang `camelCase` khi trả ra.
- Module backend: `modules/<module>/{domain,application,infrastructure}/` + `<module>.module.ts`. File test đặt cạnh file nguồn: `foo.ts` → `foo.test.ts`.
- Mỗi use case một class trong `application/`, tên động từ: `ApproveAndPublish`, `ClaimOperation`.
- Mã bài dạng `CC-<uuid>`. ID nội bộ khác dùng UUID do PostgreSQL sinh.

## Kiểu và dữ liệu

- Định nghĩa schema zod trước, suy kiểu bằng `z.infer`. Ranh giới (HTTP vào, HTTP ra từ worker, hàng DB, env) luôn `parse`.
- Enum là union chuỗi `as const` trong `packages/contracts`. Nhãn tiếng Việt chỉ nằm ở `DISPLAY_STATUS_LABEL`.
- Thời gian truyền dưới dạng chuỗi ISO 8601 UTC (`...Z`). Không truyền `Date` qua ranh giới.
- Env đọc một lần ở `config/env.ts` bằng schema zod; code khác nhận cấu hình qua DI, không đọc `process.env`.

## Desktop

- Nhãn hiển thị lấy từ `@channelcue/contracts` (`PLATFORM_LABEL`, `DISPLAY_STATUS_LABEL`); không gõ lại chuỗi tiếng Việt cho cùng một khái niệm.
- Mọi giờ hiển thị qua `formatVnDateTime` (múi `Asia/Ho_Chi_Minh`); dữ liệu qua IPC luôn là ISO UTC.
- Component dùng class từ `mock.css`. Màu mới khai báo bằng biến CSS và có bản `[data-theme=dark]`.
- Màn hình chưa làm dùng `PlaceholderPage` ghi rõ plan sẽ làm.

## Lỗi

- `domain/` ném lỗi có tên (`InvalidTransitionError`, `RevisionConflictError`). `infrastructure/` ánh xạ sang HTTP: xung đột revision → 409, dữ liệu sai → 400 kèm danh sách trường.
- Adapter ánh xạ lỗi nền tảng về `PublishResult` (`failed` + `code`, hoặc `unknown` + checkpoint). Lỗi chưa phân loại là `unknown`, không phải `failed`.
- Bắt lỗi chỉ khi xử lý được hoặc thêm ngữ cảnh rồi ném lại (`{ cause }`).

## Log

- Log JSON một dòng, có `jobId`, `revision`, `operationId`, `platform` khi có.
- Không log token, cookie, nội dung profile trình duyệt, đường dẫn tới file credential.

## Test

- `vitest`. Domain và application test không cần DB, dùng repository giả trong bộ nhớ.
- Truy vấn SQL quan trọng (claim, cập nhật có điều kiện) có test tích hợp với PostgreSQL thật qua Compose.
- Dùng `createFakeAdapter` trong `packages/worker-kit` với chuỗi kết quả (thành công, lỗi, mất phản hồi) cho test và trình diễn trước khi có quyền thật.

## Git

- Nhánh `feat/<plan>-<mo-ta>`, ví dụ `feat/p01-intake`. Commit theo Conventional Commits: `feat(jobs): ...`, `fix(dispatch): ...`.
- Một commit không trộn migration với thay đổi không liên quan.
