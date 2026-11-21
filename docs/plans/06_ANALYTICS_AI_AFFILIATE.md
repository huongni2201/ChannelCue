# P06 · Thống kê, AI và affiliate

[← Kế hoạch tổng](AUTO_SOCIAL_PLAN.md) · [P02](02_YOUTUBE_PILOT.md) · [P05](05_TIKTOK_FACEBOOK.md) · [Tiến độ](STATUS.md)

## Đầu ra

Các màn hình báo cáo và nội dung trong desktop app giúp nhóm biết bài nào hiệu quả, lên kế hoạch tuần sau và duyệt phản hồi bình luận. Số liệu lấy từ các nguồn nhóm có quyền dùng.

## Mô hình dữ liệu

| Màn hình | Khóa và trường chính |
|---|---|
| **Thống kê** | Khóa `(source, account_id, entity_type, entity_id, metric, period, source_date)`. Lưu múi giờ nguồn, đơn vị, giá trị, ngày đo, giờ đồng bộ, mã bài nếu khớp và trạng thái nguồn. `entity_type` phân biệt tài khoản với bài đăng. `period` phân biệt số theo ngày với snapshot lũy kế. |
| **Ý tưởng AI** | `draft_id`, tuần GMT+7, kênh, loại đầu ra, nội dung, tham chiếu dữ liệu, nhãn nguồn thật/mẫu, trạng thái duyệt và mã bài nếu đã chuyển. |
| **Phản hồi bình luận** | Khóa `(platform, account_id, comment_id)` cho một lượt phản hồi thí điểm. Lưu `post_id`, bản nháp và revision, người/giờ duyệt, trạng thái gửi và ID phản hồi. |
| **Affiliate** | Khóa theo `program_id`, ngày, cấp dữ liệu và mã báo cáo/dòng ổn định từ nguồn. Lưu `tracking_id`, mã bài nếu có, chiến dịch, sản phẩm, click, đơn, hoa hồng, tiền tệ và nguồn nhập. |

Lưu khóa nghiệp vụ, lần đồng bộ và checkpoint phản hồi trong PostgreSQL. Backend đồng bộ qua API nền tảng. Hiển thị báo cáo và bản nháp trong desktop app, đồng bộ trạng thái bài về Sheet. Chỉ đưa những chỉ số đã có quyền đọc vào báo cáo, kèm nhãn cho giá trị nguồn chưa trả hoặc đang trễ.

## Thống kê theo ngày

- [ ] Tạo `06-analytics-sync`. Dùng ID bài đã đăng từ P02/P05 để lấy báo cáo YouTube Analytics, Meta Page Insights và chỉ số Buffer cung cấp theo đích TikTok. Lập danh mục metric đã thử gồm tên từ nguồn, phạm vi, đơn vị, loại kỳ, quyền và độ trễ. Với Meta, thử riêng metric cấp Page và cấp video trên phiên bản đã ghim.
- [ ] Đặt lượt đồng bộ hằng ngày. Pilot đọc lại 7 ngày gần nhất đối với nguồn có số theo ngày để nhận cập nhật muộn. Nguồn chỉ trả số lũy kế tạo một snapshot theo ngày đồng bộ và hiển thị giá trị mới nhất trong kỳ xem. Đồng bộ dùng upsert theo khóa, chạy lại cùng ngày cập nhật cùng hàng.
- [ ] Tạo chế độ xem 7/30 ngày theo kênh, tài khoản và loại bài. Cộng các số theo ngày trong cùng định nghĩa nguồn. Chỉ tính chênh lệch giữa hai snapshot hợp lệ nếu cần tăng trưởng. Khi nguồn vắng dữ liệu, giữ giá trị trống và trạng thái nguồn. Lỗi quyền một kênh cần hiển thị thời điểm đồng bộ thành công gần nhất của kênh đó.

## Nội dung và trả lời bình luận

- [ ] Tạo `06-content-drafts` chạy theo yêu cầu. Input gồm dữ kiện đã xác nhận về sản phẩm, chủ đề, giọng văn, kỳ báo cáo và nguồn được phép dùng. Đầu ra có từng mục lịch tuần, caption và kịch bản ngắn gắn bài/metric tham chiếu. Dữ liệu thiếu ghi rõ ở bản nháp. Backend xếp việc cho worker Gemini Web như P05 (tự gửi prompt, thu JSON, kiểm và lưu nháp). Không có bước dán tay. Người phụ trách rà soát nháp trong app.
- [ ] Duyệt giá, công dụng, điều kiện ưu đãi và giọng văn rồi chuyển bản nháp đã chọn thành dòng nháp trong tab Facebook, YouTube hoặc TikTok đã chọn với **Gửi xử lý** bỏ tích. Người nhập bổ sung đích, thời điểm và tư liệu trước khi gửi qua P01.
- [ ] Tạo `06-comment-review` cho YouTube và Page. Chỉ lấy bình luận từ bài đã xác nhận và tài khoản có quyền. Gửi dữ liệu tối thiểu, ẩn thông tin nhận dạng khi phù hợp. Người duyệt có thể sửa bản nháp rồi chốt đúng revision. Bất kỳ thay đổi sau duyệt đều yêu cầu duyệt lại.
- [ ] Trước khi gửi, lưu checkpoint theo khóa bình luận và revision đã duyệt. YouTube dùng thao tác trả lời bình luận với `parentId`. Page dùng thao tác trả lời của đúng phiên bản Graph API đã thử. Lưu ID phản hồi, giờ và tài khoản gửi. Nếu mất phản hồi, tra replies cùng bình luận và đối chiếu author cùng nội dung. Kết quả chưa rõ chuyển người vận hành xác nhận. TikTok mở sau khi đã xác minh quyền đọc/gửi.

## Affiliate

- [ ] Lưu **Mã bài** cùng sản phẩm, link và tracking ID nếu chương trình hỗ trợ. Kiểm cách gắn link theo kênh. Với Shorts kiểm vị trí link có thể nhấp, với TikTok Shop dùng bàn giao P05 khi cần.
- [ ] Thử nhập một báo cáo nguồn vào **Affiliate**. Kiểm mapping tracking ID, đơn vị tiền, kỳ báo cáo và khóa upsert. Khi nguồn chỉ có số liệu cấp chiến dịch, lưu ở cấp chiến dịch và để trống mã bài. Giữ click, đơn và hoa hồng tách với số liệu social.
- [ ] Sau khi đối chiếu thủ công đạt, chốt có cần tự động lấy báo cáo hay không dựa trên quyền truy cập và cấu trúc dữ liệu của chương trình.

## Nghiệm thu

- Một báo cáo 7 ngày có ít nhất một kênh đối chiếu được với nguồn và chỉ rõ chỉ số chưa có. Chạy đồng bộ lại không nhân bản dòng.
- AI tạo kế hoạch tuần có thể rà soát từ số liệu thật hoặc ghi rõ dữ liệu mẫu. Có một bản nháp caption, một kịch bản ngắn và một phản hồi bình luận được duyệt thử.
- Một bài affiliate có mã theo dõi đối chiếu đúng báo cáo, hoặc ghi rõ nguồn chỉ trả số liệu cấp chiến dịch.
- Cập nhật phạm vi chỉ số hỗ trợ và kết quả thử vào [STATUS.md](STATUS.md).

| Ca kiểm | Tiêu chí đạt |
|---|---|
| P06-01 | Đồng bộ kỳ 7 ngày hai lần và giữ đúng một dòng mỗi khóa với giá trị mới nhất. Đối chiếu một mẫu cấp bài và một mẫu cấp tài khoản khi nguồn hỗ trợ. Ghi kỳ và múi giờ nguồn. |
| P06-02 | Một nguồn trả thiếu số hoặc lỗi quyền. Báo cáo thể hiện trạng thái nguồn và tiếp tục nhận dữ liệu nguồn còn lại. |
| P06-03 | Tạo lịch tuần, caption và kịch bản có nguồn. Chuyển một bản đã duyệt sang đúng tab nền tảng và kiểm checkbox gửi bỏ tích. |
| P06-04 | Thử phản hồi chưa duyệt, sửa bản đã duyệt và timeout sau khi gửi. Chỉ bản đã duyệt mới đi ra ngoài và lần gửi chưa rõ được đối soát. |
| P06-05 | Nhập cùng báo cáo affiliate hai lần, kết quả giữ nguyên. Số nguồn cấp chiến dịch nằm đúng cấp dữ liệu. |

[YouTube Analytics](https://developers.google.com/youtube/analytics/channel_reports) · [YouTube trả lời bình luận](https://developers.google.com/youtube/data/reference/rest/v3/comments/insert) · [Meta Page Insights](https://developers.facebook.com/docs/graph-api/reference/insights/) · [Chỉ số video Meta](https://developers.facebook.com/docs/graph-api/reference/video/video_insights/) · [Vòng đời và chỉ số bài Buffer](https://developers.buffer.com/guides/posts-and-scheduling.html) · [Vị trí link có thể nhấp trên YouTube](https://support.google.com/youtube/answer/13748639)
