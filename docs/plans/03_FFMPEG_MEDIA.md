# P03 · Edit video bằng FFmpeg

[← Kế hoạch tổng](AUTO_SOCIAL_PLAN.md) · [P01](01_SHEETS_DRIVE_N8N.md) · [Tiến độ](STATUS.md)

## Đầu ra

Từ video trên máy, video trên Drive, MP4 từ **Tạo video** hoặc một bộ ảnh, xuất một MP4 đã kiểm thông số. Người vận hành có thể xem, tải bản dựng và chọn đích để tạo bài chờ duyệt. Một bản dựng dùng lại cho nhiều dòng đăng. Dòng từ Sheet có kết quả và bản xem trước trên Drive.

## Đầu vào và phạm vi dựng

- Dùng video gốc của nhóm, clip Muse hoặc tư liệu được phép chỉnh sửa và đăng lại. Khi chỉ còn bản YouTube do nhóm đã tải lên, xuất qua YouTube Studio hoặc Takeout rồi đưa vào Drive. Giữ nguồn và phạm vi sử dụng của tư liệu bên ngoài, kể cả âm thanh.
- Màn hình **Edit video** cho chọn mốc đầu/cuối, định dạng 9:16, 16:9 hoặc 1:1, fps 24, 25, 30 hoặc 60, đệm giữ trọn hình hoặc crop sau khi xem trước. Dùng 9:16 mặc định cho clip ngắn. Có thể thêm phụ đề hoặc lời thoại theo cấu hình. Giữ đủ phần sản phẩm cần thấy.
- Xuất MP4 theo cấu hình tương thích với kênh thử, ưu tiên H.264 và AAC khi có tiếng. Đối chiếu thông số kênh trước mỗi lần đưa định dạng mới vào vận hành.
- Nhận được một track âm thanh toàn video và các track gắn với ô storyboard từ P04. Edit video cho giữ tiếng gốc, tắt tiếng hoặc thay bằng tệp người dùng chọn. Nếu có track theo ô, dùng mốc đã lưu trong beat, hiển thị timeline và báo các đoạn chồng nhau. Thêm nhạc/lời thoại theo mix đã chốt. Cắt hoặc chèn im lặng theo lớp tiếng và độ dài hình, giữ tốc độ gốc. Audio tham chiếu giữ ở hồ sơ hoặc đính kèm Muse khi kết nối hỗ trợ.
- Chế độ **Đăng nguyên bản** chỉ đi qua bước kiểm tệp. Chế độ **Dựng lại** tạo đầu ra riêng và giữ file gốc trên Drive.

## Hợp đồng dựng

| Mục | Cấu hình pilot |
|---|---|
| Nguồn | Một video từ máy, Drive hoặc Muse, hoặc danh sách ảnh JPEG/PNG có thứ tự. Giữ tham chiếu nguồn và quyền sử dụng. |
| Cấu hình `vertical-v1` | `start_seconds` và `duration_seconds` nếu trích video, `image_hold_seconds` cho từng ảnh, `fit=pad` mặc định, crop chỉ khi đã xem khung, `audio_required` và file phụ đề UTF-8 tùy chọn. Lưu cấu hình cụ thể trong revision. Caption đăng lưu ở bài, dùng lại caption đã nhập hoặc gợi ý studio khi phù hợp. |
| MP4 đầu ra | Mặc định 1080 × 1920, 30 fps. Khung ngang dùng 1920 × 1080, khung vuông dùng 1080 × 1080. Chọn theo đích. Chuẩn đầu ra dùng pixel format `yuv420p`, H.264, AAC khi có tiếng, `faststart`. Giữ tỉ lệ ảnh, đặt đệm đều. Kiểm kết quả theo giới hạn kênh trước khi bật đầu ra cho đích mới. |
| File làm việc | `<spool>/<job_id>/r<revision>/`. Tên file tải sinh từ thứ tự tư liệu, `output.partial.mp4` dùng trong lúc xử lý, `output.mp4` dành cho kết quả đã kiểm. |
| Kết quả cho backend | Đường dẫn tương đối, kích thước, SHA-256, số đo media và ID file Drive sau upload. Kết quả chỉ hợp lệ cho đúng mã bài và revision. |

## Các bước triển khai

### P03.1 · Tải và kiểm đầu vào

- [ ] Tạo tác vụ dựng tại `apps/backend/src/media/`. Chạy FFmpeg/ffprobe bằng tiến trình con trong container backend. Cài bản đã ghim, kiểm có H.264 encoder, AAC và bộ lọc phụ đề nếu mẫu dùng phụ đề. Dùng một lượt dựng tại một thời điểm trong pilot.
- [ ] Nhận file máy qua API upload hoặc dùng asset đã lưu từ Drive/studio theo metadata đã chốt, kiểm dung lượng, dung lượng đĩa khả dụng và tính toàn vẹn. Dùng `ffprobe -v error -show_streams -show_format -of json <file>` để đọc thông số. Kiểm mốc cắt nằm trọn trong video, thời lượng ảnh dương và nguồn hợp lệ theo cấu hình đích. Khi **Đăng nguyên bản**, chỉ kiểm file và bàn giao tệp nguồn đã chốt.

### P03.2 · Dựng và kiểm MP4

- [ ] Nhánh video cắt theo mốc, chuẩn hóa chiều xoay, SAR, fps, scale và pad. Nhánh ảnh giữ thứ tự, chuẩn hóa từng ảnh rồi ghép các đoạn cùng cấu hình. Nếu có phụ đề, dùng font hỗ trợ tiếng Việt và kiểm khung chữ trên video dọc. Nếu có lời bình, lưu nguồn và kiểm độ dài theo clip.
- [ ] Chạy FFmpeg với danh sách đối số và đường dẫn do worker tạo. Giữ dữ liệu từ Sheet ở payload cấu hình hoặc file phụ đề, truyền các giá trị đã kiểm qua trường tương ứng. Ví dụ lệnh thử dưới đây áp dụng cho một video và bố cục đệm.

```bash
ffmpeg -nostdin -hide_banner -v error -i input.mp4 -map 0:v:0 -map '0:a:0?' -vf 'scale=1080:1920:force_original_aspect_ratio=decrease:force_divisible_by=2:reset_sar=1,pad=1080:1920:(ow-iw)/2:(oh-ih)/2,fps=30' -c:v libx264 -pix_fmt yuv420p -c:a aac -movflags +faststart output.partial.mp4
ffprobe -v error -show_streams -show_format -of json output.partial.mp4
ffmpeg -nostdin -hide_banner -v error -xerror -i output.partial.mp4 -map 0:v:0 -map '0:a:0?' -f null /dev/null
```

- [ ] Khi backend khởi động lại giữa chừng, kiểm file đầu ra hoàn tất theo mã và phiên bản. Tác vụ còn file tạm có thể dựng lại từ đầu sau khi xác nhận tiến trình trước đã dừng.
- [ ] Kiểm kích thước, track, thời lượng mục tiêu, âm thanh bắt buộc và decode đến cuối. Khi đạt thì tính SHA-256, đổi tên từ file tạm sang file hoàn tất trong cùng thư mục và lưu kết quả theo mã + revision. Ca lỗi giữ mã FFmpeg và phần trích chẩn đoán đã lọc.

### P03.3 · Lưu Drive và gửi duyệt

- [ ] Upload vào thư mục **Bản dựng** với tên `<job_id>-r<revision>.mp4`. Gắn `appProperties` theo mã bài, revision và loại bản dựng. Kiểm quyền người duyệt, lưu file ID và checksum rồi chạy bước công bố preview của P01 nếu bài liên kết Sheet. Với bản dựng studio, hiển thị preview trên desktop và tạo bài sau khi người dùng chọn đích. HTML hiện cho xem mô phỏng và chép lệnh, bước xuất MP4 thật chạy trong backend.
- [ ] Khi chạy lại, dùng kết quả local đã kiểm hoặc tra file theo metadata trong đúng thư mục Drive. Nếu mất phản hồi upload, đối chiếu metadata, dung lượng và checksum của ứng viên trước khi quyết định upload lại. Khi có nhiều kết quả hoặc chưa xác định được lần upload, ghi **Chờ thao tác**. Bản đã lưu vẫn mở được từ Drive sau khi dọn spool ở P07.

## Nghiệm thu

- Một video ngang và một video dọc xuất được MP4 dọc với chủ thể và phụ đề còn đọc được. Một đầu vào ảnh cũng tạo được clip theo mẫu đã chọn.
- Xem thử tiếng, hình và ba thời điểm đầu, giữa, cuối. Chạy ca file hỏng và đầu vào không đủ quyền, xác nhận Sheet hiện lỗi và không chuyển bản chưa đạt sang hẹn đăng.
- Dựng lại sau khi đã duyệt phải về **Chờ duyệt**. Dấu duyệt cũ không được áp dụng cho file mới.
- Dùng một video review dài của nhóm để thử cắt ra các đoạn có nội dung độc lập, như cách dùng, điểm đáng mua và điểm cần cân nhắc.

| Ca kiểm | Tiêu chí đạt |
|---|---|
| P03-01 | Một video ngang, một video dọc và một bộ ảnh. Lưu JSON probe và ảnh khung đầu/giữa/cuối có thể đọc phụ đề. |
| P03-02 | File hỏng, nguồn không có quyền, đoạn cắt vượt thời lượng và ca mẫu yêu cầu tiếng nhưng thiếu audio. Các hàng lỗi có hướng xử lý, các hàng hợp lệ tiếp tục. |
| P03-03 | Dừng vào lúc đang dựng và lúc upload Drive. Khôi phục đúng revision và đưa đúng một file đã kiểm vào màn hình duyệt. |
| P03-04 | Bản dựng mới thay bản đã duyệt. Kiểm phiên bản trên desktop, cột I và link xem trước trên Sheet. Luồng đăng chỉ nhận phép duyệt sau khi người duyệt xác nhận revision mới. |
| P03-05 | Mở đúng MP4 từ Tạo video, chọn khung, cắt và kiểm ba chế độ tiếng. Thử một track gắn ô theo mốc beat, nghe thử bản phối và xác nhận tốc độ gốc. File nguồn còn truy xuất được từ hồ sơ. |

[FFmpeg Filters](https://ffmpeg.org/ffmpeg-filters.html) · [ffprobe](https://ffmpeg.org/ffprobe.html) · [Xuất video đã tải lên YouTube](https://support.google.com/youtube/answer/56100) · [Nội dung sử dụng lại và kiếm tiền YouTube](https://support.google.com/youtube/answer/1311392)
