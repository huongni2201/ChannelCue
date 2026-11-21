# ADR-0010: Phiên trình duyệt riêng, không lưu mật khẩu; Gemini Web thay API

**Trạng thái** Accepted  
**Ngày** 2026-11-21

## Bối cảnh

Lấy danh sách Page/Group, đăng khi thiếu API, Gemini Web và Muse đều cần một phiên đã đăng nhập. Plan chọn Gemini Web thay Gemini API để giảm chi phí. Mật khẩu tài khoản social là dữ liệu nhạy cảm nhất trong hệ thống.

## Quyết định

- **Thêm tài khoản = đăng nhập trong trình duyệt.** Worker Playwright mở profile Chrome riêng có cửa sổ; người vận hành tự đăng nhập. channelCue chỉ đọc tên và ID từ phiên, lưu đường dẫn profile vào `targets`. Không có trường nhập mật khẩu ở bất kỳ đâu.
- YouTube dùng OAuth Desktop qua trình duyệt hệ thống; backend giữ token đã mã hóa bằng khóa nằm ngoài image.
- Mỗi tài khoản, mỗi dịch vụ (Gemini Web, Muse) có một profile riêng.
- Hết phiên, 2FA hoặc checkpoint chuyển việc sang `needs_review` với lý do “Cần đăng nhập lại”, không tự thử đăng nhập.
- Tự động hoá trình duyệt chạy native trên Windows (`muse-worker` và phần trình duyệt của worker), vì cần cửa sổ thật và profile cục bộ.

## Hệ quả

- **Tốt**: không giữ mật khẩu. Một tài khoản bị khoá không kéo theo tài khoản khác.
- **Xấu**: giao diện web đổi làm hỏng adapter; cần selector có phiên bản và ca kiểm định kỳ. Có rủi ro vi phạm điều khoản nếu dùng sai phạm vi được phép — chỉ bật thao tác đã nghiệm thu.
- **Xem lại khi**: chi phí Gemini API thấp hơn công bảo trì adapter web, hoặc nền tảng mở API cho thao tác đang dùng trình duyệt.
