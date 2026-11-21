# P02 · Pilot đăng YouTube

[← Kế hoạch tổng](AUTO_SOCIAL_PLAN.md) · [P01](01_SHEETS_DRIVE_N8N.md) · [Tiến độ](STATUS.md)

## Đầu ra

Chạy xuyên suốt một MP4 đã có. Nhận một dòng từ tab YouTube trong Sheet hoặc tạo bài trực tiếp trên màn hình YouTube. Sau khi duyệt, chọn **Đăng ngay** để worker bắt đầu upload khi nhận việc hoặc **Lên lịch đăng** để chờ đến mốc trong app. Cả hai xác nhận đúng kênh và lưu link khi video công khai. Bài liên kết Sheet có thêm kết quả tại đúng dòng. Video từ Tạo video và Edit video đi vào cùng hàng duyệt khi MP4 đã kiểm.

## Chuẩn bị

- Một kênh YouTube do nhóm quản lý, tài khoản có quyền tải video lên và một MP4 cùng caption được phép dùng để thử. Cho phép công khai đúng video thử trước khi chọn giờ đăng công khai.
- Mở luồng OAuth Desktop từ **Cài đặt → Kết nối** qua trình duyệt hệ thống. Backend nhận callback, lưu quyền đã mã hóa, xác định ID kênh và thử đọc lại đúng danh tính. Kiểm tra thời hạn kết nối trước khi chạy dài ngày. Google ghi nhận refresh token của app External ở trạng thái Testing có thể hết hạn sau 7 ngày với các quyền ngoài nhóm thông tin nhận dạng cơ bản.
- Chọn clip dọc phù hợp nếu mục tiêu là Shorts. Kiểm tra định dạng, thời lượng, thông tin đối tượng và nhãn nội dung theo yêu cầu của kênh.

## Dữ liệu đầu vào và kết quả

| Trường | Cách xác định |
|---|---|
| `job_id`, `revision` | Lấy từ P01. Tạo thao tác `youtube_upload` theo cặp này. |
| `channel_id`, `credential_ref` | Lấy từ đích đã chốt. Đọc `channels.list(part=id,snippet,mine=true)` bằng credential của đích và kiểm ID chính xác trước lượt thử. |
| `title`, `description`, `category_id` | Với Sheet, dòng đầu làm title và các dòng sau làm description. Với bài tạo trong app, nhập tiêu đề và mô tả trong form YouTube. Category lấy từ cấu hình đích. Studio gợi ý caption TikTok riêng. Người vận hành chốt tiêu đề và mô tả YouTube trước khi duyệt. Lỗi giới hạn hiện ở nơi nhập. |
| `dispatch_at_utc`, `asset_checksum` | Giờ UTC đã lưu, checksum khớp MP4 đã chốt từ Drive, tệp máy hoặc studio. Giờ chỉ định mốc bắt đầu gửi. Lưu riêng giờ bắt đầu upload và giờ xác nhận công khai. |
| `audience`, nhãn AI và quảng bá | Người phụ trách kênh rà soát các thuộc tính áp dụng cho clip. Chốt giá trị trước khi mở đích thử và kiểm lại khi đổi loại nội dung. |
| `upload_session`, `video_id`, `published_url` | Checkpoint và kết quả lưu trong DB. URL phiên tải là dữ liệu nhạy cảm của thao tác. Chỉ URL bài công khai được đưa vào cột **Link bài đăng**. |

## Các bước triển khai

### P02.1 · Kết nối và kiểm tra trước khi tải

- [ ] Tạo adapter trong `apps/workers/youtube/`. Service `worker-youtube` chỉ nhận việc thuộc tab YouTube, với thao tác upload khi đến giờ và đối soát. Bật YouTube Data API trong dự án OAuth đã chọn và cấp quyền upload, đọc kênh, đọc trạng thái đúng kênh.
- [ ] Dùng đích thử đã xác minh bằng `channels.list`. Lấy asset đã lưu qua P01, kiểm MP4 bằng `ffprobe`, đối chiếu checksum và xác nhận đã đến giờ gửi và revision còn hiệu lực trước khi mở phiên tải. Khóa theo mã bài + phiên bản trước khi gọi upload.
- [ ] Chạy một lượt riêng tư để kiểm quyền upload và đọc lại ID. Người vận hành kiểm tra bản ghi và xác nhận gửi từ desktop app. Lượt công khai dùng một dòng thử riêng với giờ đã được người phụ trách kênh duyệt. Nếu cấu hình dự án/kênh không cho công khai từ API, ghi trở ngại cùng ID riêng tư và hoàn tất đối soát trước khi mở đích.

### P02.2 · Tải có thể tiếp tục

- [ ] Mở phiên với `POST https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status`. Gửi metadata `snippet.title`, `snippet.description`, `snippet.categoryId` và `status.privacyStatus=public` cho lượt công khai đã xác minh. Lượt thử riêng tư dùng `private`. Worker mở phiên sau khi xác nhận đăng ngay hoặc tới giờ đã lưu trong PostgreSQL đối với bài hẹn. Khi upload gián đoạn, tiếp tục cùng phiên.
- [ ] Lấy header `Location`, lưu URL phiên và kích thước trước khi truyền byte. Upload theo phiên đã lưu. Khi mất phản hồi, gửi `PUT` rỗng với `Content-Range: bytes */<total>` để hỏi trạng thái. Nếu nhận `308`, đọc `Range` và gửi phần chưa có. Nếu đã hoàn tất, lấy ID từ phản hồi. Phiên hết hạn sau khi có khả năng đã gửi byte chuyển **Chờ thao tác** để kiểm YouTube Studio và gắn ID nếu tìm thấy.
- [ ] Lưu `video_id` ngay khi có, cùng mã bài, phiên bản và ID kênh. Nếu ghi Sheet thất bại, chỉ thử đồng bộ kết quả đã lưu.

### P02.3 · Đối soát sau khi gửi

- [ ] Đọc `videos.list(part=snippet,status,processingDetails,id=<video_id>)`. Đối chiếu `snippet.channelId` và trạng thái xử lý với đích và revision đã chốt. Giữ **Đang xác nhận** trong khi chờ xử lý.
- [ ] Kiểm lại sau giờ hẹn theo lịch đối soát của channelCue. Khi video đúng kênh, xử lý đạt và `privacyStatus=public`, ghi **Đã đăng** cùng `https://www.youtube.com/watch?v=<video_id>`. Nếu xử lý lỗi hoặc vượt mốc giám sát sau khi gửi, ghi chi tiết và chuyển xử lý theo P07.
- [ ] Với lỗi quyền hoặc đọc trạng thái, sửa credential và đọc lại cùng ID. Với phản hồi tải chưa rõ và phiên không truy hồi được, đối soát trong Studio theo đích, giờ, tiêu đề và clip thử. Ghi kết luận trước khi đưa thao tác trở lại hàng đợi.

## Nghiệm thu

- Bài đúng kênh, đúng file và đúng lịch theo giờ Việt Nam. Kiểm **Chờ gửi** với Đăng ngay, **Hẹn trong app** với Lên lịch đăng, rồi **Đang xác nhận** và **Đã đăng** cùng link xem được. Trước giờ hẹn chưa mở phiên upload.
- Quét lại mã bài đang hẹn hoặc đã đăng không tạo thêm lượt upload.
- Mô phỏng kết nối hết hạn, file mất quyền và gián đoạn sau thao tác gửi. Kiểm trạng thái trên Sheet và khả năng tiếp tục đúng bước.
- Lưu mã bài, ID video, giờ dự kiến, giờ xác nhận và kết quả vào [STATUS.md](STATUS.md). Dùng lại tiêu chí này cho [P05](05_TIKTOK_FACEBOOK.md).

| Ca kiểm | Tiêu chí đạt |
|---|---|
| P02-01 | Sai channel ID, file hỏng, lịch chưa đến giờ hoặc lịch đã quá giờ sau gián đoạn cần xử lý trước khi truyền video. |
| P02-02 | Ngắt mạng giữa lúc tải và sau khi YouTube nhận hết byte. channelCue dùng lại phiên hoặc chuyển đối soát, cuối cùng ghi tối đa một ID cho lượt gửi đã xác định. |
| P02-03 | Một clip thật đúng file, kênh và giờ. Thu mã bài, ID, UTC đã gửi, dấu thời điểm bắt đầu gửi và phản hồi rút gọn và link đã mở kiểm tra. |
| P02-04 | Ngắt quyền và cho Sheet lỗi ghi sau khi có ID. Sửa quyền hoặc đồng bộ lại vẫn sử dụng ID video cũ. |
| P02-05 | Tạo một bài từ tab YouTube bằng MP4 trên máy hoặc MP4 từ studio, kiểm riêng title và description, giờ và đích. Bài phải qua cùng bước duyệt và giữ được ID/link trong app kể cả khi chưa liên kết Sheet. |

[YouTube videos.insert](https://developers.google.com/youtube/data/reference/rest/v3/videos/insert) · [Resumable upload](https://developers.google.com/youtube/data/guides/using_resumable_upload_protocol) · [OAuth của YouTube](https://developers.google.com/youtube/data/guides/authentication) · [Thời hạn refresh token](https://developers.google.com/identity/protocols/oauth2#expiration)
