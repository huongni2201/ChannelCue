# ADR-0009: Migration SQL thuần + `pg`, chỉ thêm

**Trạng thái** Accepted  
**Ngày** 2026-11-21

## Bối cảnh

Lõi hệ thống dựa trên tính năng PostgreSQL cụ thể: ràng buộc duy nhất, `FOR UPDATE SKIP LOCKED`, cập nhật có điều kiện. Backend được thay image độc lập với desktop; migration phải không làm hỏng bản đang chạy và phải sao lưu trước.

## Phương án đã xét

1. **ORM sinh schema (TypeORM `synchronize`, Prisma)**: nhanh lúc đầu, nhưng SQL quan trọng bị ẩn, migration tự sinh dễ phá dữ liệu.
2. **Query builder có kiểu (Drizzle, Kysely)**: an toàn kiểu, thêm một lớp phải học.
3. **SQL thuần cho migration và truy vấn, driver `pg`**: thấy chính xác câu lệnh; ít phụ thuộc.

## Quyết định

- Migration là file `db/migrations/NNN_<mo_ta>.sql`, áp bằng `node-pg-migrate` trong service Compose `migrate` chạy một lần trước backend.
- Migration chỉ thêm (bảng, cột nullable hoặc có default, index `CONCURRENTLY` khi bảng lớn). Đổi tên/xoá cột tách thành hai lần phát hành.
- Không sửa file migration đã áp; sửa bằng file mới.
- Truy vấn viết SQL có tham số trong repository ở `infrastructure/`. Kết quả hàng được `parse` bằng zod khi đi ra khỏi repository.
- Sao lưu `pg_dump` trước khi chạy `migrate` trên dữ liệu thật (P07).

## Hệ quả

- **Tốt**: không phép thuật. Câu claim và khóa đọc được trong review.
- **Xấu**: phải tự giữ khớp giữa SQL và kiểu TypeScript.
- **Xem lại khi**: số repository vượt khoảng 10 hoặc lỗi lệch kiểu cột xuất hiện — cân nhắc Kysely trên cùng `pg`, giữ migration SQL.
