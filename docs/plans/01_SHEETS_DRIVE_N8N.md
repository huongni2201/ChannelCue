# P01 · Nhận bài từ Google Sheets và Drive

[← Kế hoạch tổng](AUTO_SOCIAL_PLAN.md) · [Tiến độ](STATUS.md)

## Đầu ra

Một người nhập có thể gửi bài qua bảng hiện có. channelCue nhận đúng một lần, lấy đúng tư liệu từ Drive, ghi trạng thái và trả lỗi có thể sửa. Cùng API tiếp nhận bài ảnh và video tạo trực tiếp trên desktop. Hai nguồn vào cùng quy trình kiểm tư liệu, duyệt và phát hành.

## Bảng và thư mục

- Dùng ba tab **Facebook**, **YouTube**, **TikTok** trong [Google Sheet hiện có](https://docs.google.com/spreadsheets/d/1HVWGpGF3EMKRwg2YkNzfU1nTlsvmls71mz3n_oVwvz4).
- Cột người dùng nhập gồm **Gửi xử lý**, **Loại đích**, **Tài khoản / nhóm**, **Giờ đăng (GMT+7)**, **Nội dung / ý tưởng**, **Link ảnh / video Drive**, **Chế độ** và **Link affiliate**.
- Bảo vệ cột I–N để tài khoản vận hành ghi **Duyệt bản dựng**, **Mã bài**, **Trạng thái**, **Link xem trước**, **Link bài đăng** và **Lỗi cần sửa**. Cộng tác viên sửa A–H. [Bảo vệ phạm vi trong Google Sheets](https://support.google.com/docs/answer/1218656)
- Dùng hai thư mục Drive **Tư liệu đầu vào** và **Bản dựng**. Chia sẻ Sheet và thư mục đầu vào cho cộng tác viên theo tài khoản Google. Tài khoản vận hành đọc đầu vào, ghi đầu ra và chỉ chia sẻ bản dựng cho người cần xem. Nếu một bài dùng nhiều tư liệu, cộng tác viên dán mỗi link file trên một dòng theo thứ tự muốn dùng.
- Bật từng chế độ theo loại bài đã nghiệm thu. **Bài ảnh Facebook** giữ nhãn đang dùng. **Bài ảnh TikTok** chỉ bật với đích đã kiểm hỗ trợ ảnh hoặc có gói bàn giao tương ứng. **Tạo video** thay nhãn **Tạo bằng Muse**, backend nhận cả hai nhãn để đọc dòng đã lưu. **Đăng nguyên bản** nhận một MP4 hoàn chỉnh.

### Hợp đồng ba tab nền tảng

Bảng cũ đã đối chiếu dùng tab Bài đăng với ID 830966062. Khi chuyển sang ba tab, đọc metadata thật và lưu ánh xạ `(spreadsheet_id, sheet_id) → platform` cho từng tab. Giữ múi giờ Việt Nam. Hợp đồng A–N dưới đây dùng trên cả ba tab. B là loại đích trong nền tảng. Facebook và TikTok có thêm O–R cho bàn giao thủ công.

**Chuyển bảng đang dùng.** Tạm dừng intake, sao lưu bảng cũ và đối chiếu dòng, mã bài, phiên bản, trạng thái, lịch đã gửi và link. Chia dòng theo nền tảng, giữ nguyên mã J, gắn lại vị trí từng job vào đúng tab và chỉ bật đọc sau khi số dòng và mã khớp. Dòng chưa xác định nền tảng cần phân loại trước khi bật. Đưa hướng dẫn vào P01 hoặc phần trợ giúp desktop. Giữ bản cũ làm bản lưu riêng. Với bảng nhập từ XLSX, thiết lập múi giờ Việt Nam, checkbox Boolean ở A/I và bảo vệ I–N cùng O nếu có, rồi kiểm ba tab trên Google Sheets trước khi bật intake.

| Cột | Dữ liệu và quy tắc |
|---|---|
| A · Gửi xử lý | Checkbox Boolean. `TRUE` đưa dòng vào lượt nhận. Sau khi lưu thành công hoặc trả lỗi cần sửa, channelCue bỏ tích để người nhập thấy yêu cầu đã được tiếp nhận hoặc phải gửi lại. |
| B–C · Loại đích, Tài khoản / nhóm | Chuẩn hóa khoảng trắng, tra đúng một ánh xạ đang bật. Ví dụ label `YouTube Shorts` đi tới adapter YouTube. Tên tài khoản chỉ dùng để tra bảng đích, request dùng ID đã xác minh. |
| D · Giờ đăng (GMT+7) | Giờ đề xuất cho **Lên lịch đăng**. Có thể để trống rồi chốt chế độ trong app khi duyệt. Đọc giá trị gốc ở chế độ unformatted và chuyển theo múi giờ Việt Nam. Nếu là chuỗi, dùng `YYYY-MM-DD HH:mm`. Kiểm cú pháp khi nhận và kiểm giờ còn trong tương lai khi lên lịch. |
| E · Nội dung / ý tưởng | Caption cho bài ảnh và MP4 có sẵn, brief hoặc kịch bản cho chế độ Tạo video. Bắt buộc có nội dung. P02 quy định cách điền tiêu đề và mô tả. |
| F · Link ảnh / video Drive | Mỗi dòng trong ô là một link file Drive, giữ nguyên thứ tự. Ưu tiên link `/file/d/{id}/view`, hỗ trợ `?id=` trên host Google Drive. Chỉ chấp nhận kiểu tư liệu theo mức hỗ trợ của chế độ. |
| G–H · Chế độ, Link affiliate | Chế độ lấy từ danh sách đang bật. Link affiliate tùy chọn, được lưu cùng phiên bản và xử lý theo quy tắc từng kênh. |
| I · Duyệt bản dựng | Checkbox phản ánh kết quả duyệt từ desktop app. Bảo vệ cột I cho tài khoản vận hành. |
| J–N · Mã bài, Trạng thái, Link xem trước, Link bài đăng, Lỗi cần sửa | channelCue quản lý. Bảo vệ vùng này cho tài khoản vận hành. Ghi giá trị literal để caption, lỗi hoặc link dạng văn bản không bị diễn giải thành công thức. |
| O–R · Bàn giao (Facebook, TikTok) | O mã bàn giao do backend ghi. P–R do người phụ trách điền: mã xác nhận, thời điểm đã đăng, link bài. Chi tiết bên dưới. |
| S–T · Viết lại nội dung, Tài khoản Facebook (chỉ tab Facebook) | S checkbox tùy chọn cho Facebook Group. T mã kết nối hoặc danh tính Facebook của đích Group. Người nhập sửa được, đọc cùng A–H. Chi tiết bên dưới. |

**Bàn giao tại cùng dòng.** Trên Facebook và TikTok, O chứa mã bàn giao do backend tạo cho đúng job và revision. Người phụ trách có quyền điền P bằng mã đang xác nhận, Q bằng thời điểm đã đăng, nếu có, và R bằng link bài đã đăng. Khi thay gói, đổi mã và vô hiệu hóa xác nhận cũ. Chỉ phản ánh kết quả ở K/M sau khi backend kiểm đúng mã, đích và bằng chứng. Cộng tác viên soạn bài chỉ cần A–H.

**Tùy chọn tự viết lại ở tab Facebook.** Cột S **Viết lại nội dung** là checkbox tùy chọn dành cho đích Facebook Group. Mỗi dòng vẫn có một nhóm với tên hoặc mã đích ở C, caption gốc ở E và tư liệu ở F. Cột S trống hoặc bỏ tích dùng caption gốc. Khi S được tích và dòng được gửi qua A, backend chốt cờ này trong revision và tự xếp tác vụ Gemini Web theo [P05](05_TIKTOK_FACEBOOK.md). Cột S cho phép người nhập chỉnh sửa trên các dòng Facebook Group. Các đích khác bỏ qua tùy chọn này. Cột T **Tài khoản Facebook** chứa mã kết nối hoặc mã danh tính đã lưu của đích Group. Dùng cặp T và mã nhóm ở C để đối chiếu danh sách đã lấy qua n8n. Với các dòng cũ chưa có T, chỉ suy ra tài khoản khi cấu hình xác định được đúng một cặp đích và tài khoản. Trường hợp mơ hồ yêu cầu bổ sung T. Đọc và so khớp S/T cùng A–H trước khi chốt revision. K hiện **Đang viết lại** trong lúc worker xử lý, sau đó đưa bản hợp lệ vào **Chờ duyệt** hoặc ghi lý do ở N. Caption gốc vẫn nằm ở E. Desktop và gói bàn giao hiển thị caption của phiên bản được duyệt.

### Mẫu điền theo chế độ

Ví dụ giờ trong bảng là giờ Việt Nam của ngày đăng do cộng tác viên chọn. Các tên file minh họa được thay bằng link từng file thật ở Drive. Cột A chỉ tích sau khi điền xong.

| B–C · Kênh và đích | D · Giờ | E · Nội dung / ý tưởng | F · Link ảnh / video Drive | G · Chế độ |
|---|---|---|---|---|
| Facebook Page · Mây Phối Đồ | 19:30 | “Bạn chọn set nào cho buổi cà phê cuối tuần?” | Link ảnh toàn thân, xuống dòng, link ảnh cận chi tiết | Bài ảnh Facebook |
| YouTube · Nay Mặc Gì | 20:00 | “Một set đồ cho ngày đi làm” và mô tả ở dòng tiếp theo | Link một ảnh mẫu đã mặc sản phẩm | Tạo video |
| TikTok · Nay Mặc Gì | 20:15 | Brief cho clip 15 giây, giới thiệu nếp ly bằng chuyển động xoay nhẹ | Link ảnh sản phẩm, xuống dòng, link ảnh người mẫu | Tạo video |
| Facebook Page · Nay Mặc Gì | 20:30 | Caption hoàn chỉnh cho video đã quay | Link video MP4 đã hoàn thiện | Đăng nguyên bản |

Đọc chế độ G trước khi kiểm F. Bài ảnh nhận một hoặc nhiều ảnh theo khả năng của đích, kiểm từng file và giữ nguyên thứ tự. Đăng nguyên bản nhận đúng một MP4. Với **Tạo video**, F phải có một ảnh mẫu đã mặc sản phẩm, hai ảnh theo thứ tự sản phẩm rồi người mẫu, hoặc một MP4 làm video tham chiếu khi chế độ ấy đã bật. Backend chốt nguồn và cấu hình lúc nhận, rồi giao worker P04. Dòng cũ đã chốt tiếp tục theo revision hiện có. Dòng gửi mới với F trống hoặc chỉ có ảnh sản phẩm cần bổ sung nguồn đúng chế độ. Thời lượng và tỷ lệ lấy từ mặc định intake phía backend, khởi tạo 15 giây và 9:16. Các mốc 5, 10, 15, 30, 60 giây được kiểm theo P04. Backend ghi MP4 cuối cùng vào link xem trước L. File sai loại, mất quyền hoặc bộ ảnh thiếu một file phải ghi rõ vị trí cần sửa tại N. Chỉ chuyển sang phát hành khi toàn bộ tư liệu của phiên bản đã sẵn sàng.

Với bài ảnh, lưu danh sách có thứ tự gồm Drive ID, phiên bản và checksum cho từng ảnh trong revision, rồi tính dấu kiểm của cả danh sách. Đổi vị trí hoặc thay một ảnh tạo revision cần duyệt lại. Bản xem trước ở L phải cho người duyệt kiểm được cả bộ. M chỉ chứa permalink của bài sau khi xác nhận.

**Chốt chế độ cho bài từ Sheet.** Ô **Gửi xử lý** chỉ nhận bài vào hệ thống. Người vận hành duyệt bản xem trước rồi chọn **Đăng ngay** hoặc **Lên lịch đăng** trong channelCue. Ngày giờ cột D, nếu có, được điền sẵn cho lựa chọn lên lịch và chỉ có hiệu lực sau khi xác nhận. Bài thiếu giờ vẫn có thể duyệt để đăng ngay.

### Tạo bài trực tiếp trong desktop

Trong tab Facebook, TikTok hoặc YouTube, **Tạo bài** chứa tài khoản, loại đích và loại media đã bật của nền tảng đó. Facebook hỗ trợ bộ ảnh hoặc video theo đích. TikTok có ảnh hoặc video trong giao diện và kiểm khả năng thật theo P05. YouTube nhận một video MP4. Chọn file từ máy hoặc MP4 đã có từ Tạo video/Edit video, nhập nội dung và chọn chế độ đăng. Chỉ **Lên lịch đăng** yêu cầu ngày giờ. Có thể đổi chế độ trước khi xác nhận duyệt. Backend kiểm đích theo platform, lưu thứ tự file/checksum, tạo mã và đưa bài về **Chờ duyệt** khi đủ dữ liệu.

Bài từ desktop có `source=desktop` và liên kết Sheet có thể để trống. Bài từ Sheet có `source=sheet` và tab ID đã ánh xạ. Khi người vận hành chọn ghi bài desktop sang Sheet, đồng bộ bằng mã J, giữ nguồn desktop và tái sử dụng bản ghi đã chốt. Màn hình chi tiết hiện lỗi cần sửa tại chính bài. Ghi lại Sheet chỉ áp dụng cho hồ sơ đã liên kết.

### Dữ liệu bền vững

| Bảng dự kiến | Khóa và trường chính |
|---|---|
| `targets` | Khóa `target_key`, duy nhất theo kênh + alias. Lưu ID đích, trạng thái bật, cấu hình kênh và tên tham chiếu credential. |
| `jobs` | Khóa `job_id` dạng `CC-<uuid>` cho bài mới. Lưu `source`, `spreadsheet_id` và `sheet_id` nếu có, `platform`, `active_revision`, trạng thái, lỗi gần nhất, thời điểm cập nhật và cờ cần đồng bộ Sheet. |
| `job_revisions` | Khóa `(job_id, revision)`. Lưu snapshot trường B–H, `target_key` và ID đích đã chốt, `publish_mode`, mốc UTC nếu đã duyệt, file ID và phiên bản nguồn, cấu hình dựng, file xem trước, checksum và dấu duyệt gắn với đúng file. |
| `operations` | Khóa `(job_id, revision, operation_type)`. Lưu trạng thái thao tác, `attempt_count`, `next_attempt_at`, ID bên ngoài, checkpoint phục hồi và mã lỗi. |

Trạng thái nội bộ của thao tác gồm `ready`, `in_progress`, `confirmed`, `needs_review`, `failed` và `superseded`. Chuyển `ready → in_progress` có điều kiện trong DB trước khi gọi hệ ngoài. Khi restart gặp thao tác còn `in_progress`, dùng checkpoint để tiếp tục hoặc đối soát theo plan của kênh. Sau khi có ID hoặc lỗi xác định, lưu DB trước rồi đồng bộ Sheet. Retry đồng bộ Sheet chỉ ghi lại kết quả hiện có.

## Các bước triển khai

### P01.1 · Môi trường và quyền

- [ ] Khởi tạo backend NestJS và PostgreSQL bằng Compose theo [P07](07_VAN_HANH_NGHIEM_THU.md). Tạo volume dữ liệu và media. Electron gọi API loopback. Hiển thị giờ Việt Nam và lưu lịch dưới dạng UTC.
- [ ] Từ **Cài đặt → Kết nối**, mở OAuth Desktop trong trình duyệt hệ thống. Backend xử lý callback loopback và lưu quyền Sheets/Drive đã mã hóa. Tạo hai thư mục **Tư liệu đầu vào**, **Bản dựng**, lưu folder ID. Xác minh đọc dòng, tải MP4, upload một file thử và mở được link bằng quyền người duyệt.
- [ ] Tạo `db/migrations/001_initial.sql` với khóa và ràng buộc ở trên. Tạo ánh xạ Page thử cho bài ảnh và đích YouTube thử cho MP4, giữ các đích còn lại tắt đến khi nghiệm thu từng kết nối.

### P01.2 · Nhận yêu cầu và giữ đúng dòng

- [ ] Tạo bộ tiếp nhận theo chu kỳ 2 phút trong pilot và nút **Đồng bộ ngay**. Cả hai dùng chung khóa theo cặp spreadsheet ID và tab ID để mỗi tab chỉ có một lượt tiếp nhận đồng thời. Lỗi header của một tab dừng riêng tab đó. Kiểm B/C khớp platform của tab. Mỗi lần ghi kết quả tìm đúng tab ID và mã J, phát hiện mã đã gắn với tab khác thì dừng dòng đó để xử lý. Đọc các dòng có checkbox gửi, kiểm dữ liệu, ghi PostgreSQL và đồng bộ Sheet. Tải/dựng/gửi lịch theo việc đã lưu, tách khỏi lượt quét.
- [ ] Khi dòng chưa có mã, đọc lại header, A và B–H ngay trước khi ghi J. So nội dung và checkbox với lần đọc đầu. Người nhập dùng Filter View khi cần sắp xếp trong lúc lượt quét chạy. Dừng lịch nhận trước thao tác sắp xếp trực tiếp, di chuyển hoặc xóa hàng trong tab chung. Khi có mã, tra lại J trước khi ghi và dừng cập nhật nếu mã biến mất hoặc xuất hiện nhiều lần.
- [ ] Với dòng đã có mã, tạo hoặc đọc `jobs` theo mã. Snapshot chỉ được chốt sau khi Sheet đã có mã. Nếu gián đoạn sau khi ghi J, lượt sau dùng đúng mã và dựng lại hồ sơ từ dòng đang chờ. Người nhập giữ nguyên B–H từ lúc tích A đến lúc A được bỏ tích. Lỗi dữ liệu cần sửa ghi mã và hướng xử lý vào N, rồi bỏ tích A để cho phép gửi lại.
- [ ] Dùng Drive đọc metadata, kiểm MIME, dung lượng, quyền tải và phiên bản. Lưu `fileId`, `version` và `md5Checksum` khi có. Khi tải, kiểm metadata hoặc checksum lại trước khi bàn giao. Nếu nguồn đổi sau lúc nhận, yêu cầu gửi lại theo phiên bản mới. Fixture P02 dùng một MP4 có checksum.

### P01.3 · Duyệt, sửa và đồng bộ trạng thái

- [ ] Desktop app hiện bộ ảnh theo thứ tự, bản xem trước hoặc MP4 nguồn, caption, giờ và đích từ phiên bản hiện hành. Khi người vận hành duyệt và xác nhận **Đăng ngay** hoặc **Lên lịch đăng**, lưu phiên bản, file/checksum, chế độ, mốc gửi và đích trong một giao dịch. Tại bước gửi, so lại phiên bản và checksum với nội dung được duyệt.
- [ ] Khi đầu ra hoặc nội dung gửi thay đổi, tạo phiên bản mới và yêu cầu duyệt phiên bản mới. Thay caption hoặc giờ có thể dùng lại bản media đã duyệt nếu cùng phiên bản và checksum. Nếu đã bắt đầu gửi hoặc đang đối soát, xử lý trạng thái hiện có trước khi áp dụng thay đổi. Gửi lại dữ liệu và cấu hình y hệt trả về kết quả đã có.
- [ ] Đồng bộ I–N theo mã bài. Cột I phản ánh phép duyệt file của phiên bản đang hiển thị. Khi có bản xem trước mới, cập nhật link và đặt I về FALSE cùng lượt ghi. Nếu ghi Sheet lỗi, giữ trạng thái và dấu chờ đồng bộ trong PostgreSQL. Kiểm mã bài duy nhất ở Sheet trước khi ghi lại. Lượt đồng bộ không thực hiện lại bước gửi nền tảng.

### P01.4 · Lệnh desktop và trạng thái của một lần phát hành

Các đường dẫn dưới đây là hợp đồng đề xuất cho bản đầu, đặt dưới `/api/v1`. Cộng tác viên tiếp tục thao tác trong Sheet. Desktop gửi mã bài và phiên bản đang xem. Backend đọc đích, giờ và nội dung từ bản đã lưu.

| Lệnh | Hành vi phải kiểm được |
|---|---|
| `POST /jobs` | Tạo bài desktop với mã yêu cầu bền vững, loại tư liệu, các asset đã kiểm, nền tảng, đích, caption và lịch. Gửi lại cùng mã yêu cầu trả hồ sơ đã tạo. |
| `GET /jobs` và `GET /jobs/{id}` | Trả trạng thái, việc người dùng cần làm, giờ hiển thị, phiên bản hiện hành và trạng thái đồng bộ Sheet. Chi tiết có bản xem trước đúng phiên bản, đích và lịch sử thao tác. |
| `POST /jobs/{id}/approve-and-publish` | Nhận `expectedRevision` và `publishMode` là `now` hoặc `scheduled`. `scheduled` cần `scheduledAtUtc` trong tương lai. `now` dùng giờ cơ sở dữ liệu lúc lưu phép duyệt làm `dispatch_at_utc`. Kiểm quyền, đích và file, lưu mode và phép duyệt, tạo một operation duy nhất trong cùng giao dịch. Trả 202 và ID thao tác sau commit. |
| `POST /jobs/{id}/request-changes` | Nhận `expectedRevision` và lý do. Khi bài còn chờ duyệt, trả về **Chờ thao tác**, ghi hướng sửa vào N và giữ mã J. Với bài từ Sheet, cộng tác viên sửa B–H rồi tích A. Với bài desktop, người vận hành sửa trực tiếp. Phiên bản mới trở lại bước kiểm. |
| `POST /jobs/{id}/reconcile` | Dùng cho lần gửi chưa rõ. Người vận hành yêu cầu đọc lại phiên/ID hoặc cung cấp ID tìm được trên nền tảng. Adapter đối chiếu đích và dữ liệu trước khi lưu kết luận. Lệnh này chỉ kiểm kết quả. |

**Cạnh tranh và thao tác lặp.** So phiên bản và trạng thái khi đang giữ khóa. Trả 409 cùng phiên bản hiện hành nếu người vận hành đang xem bản cũ hoặc lệnh xung đột với trạng thái. Lệnh duyệt lặp cho đúng lần đã được nhận trả lại cùng ID và trạng thái hiện tại, kể cả khi desktop mất phản hồi. Worker cũng khóa cùng bản ghi khi nhận việc, kiểm lại phiên bản còn hiệu lực và đánh dấu bắt đầu trước khi thực hiện thao tác bên ngoài. Kiểm lại checksum của byte thực tế và giờ ngay trước khi gửi.

| Sự kiện | Quyết định của backend | Người dùng thấy gì trên Sheet |
|---|---|---|
| File và đích hợp lệ | Lưu bản xem trước và chuyển sang chờ quyết định | **Chờ duyệt** |
| Facebook Group bật viết lại | Tạo tác vụ viết caption theo nhóm và revision | **Đang viết lại**, sau đó **Chờ duyệt** khi có bản nháp hợp lệ |
| Duyệt và chọn Đăng ngay | Tạo việc `ready` được nhận ngay sau khi commit | **Chờ gửi** |
| Duyệt và chọn Lên lịch đăng | Tạo việc `ready` có mốc UTC trong tương lai | **Hẹn trong app** |
| Đủ điều kiện gửi | Worker claim nguyên tử và chuyển sang `in_progress` khi mốc gửi và mốc thử lại nếu có đều đã đến. Gửi thao tác đăng ngay hoặc chuẩn bị bước bàn giao. | **Đang xác nhận** hoặc **Chờ thao tác** |
| Có sửa đổi khi việc còn `ready` | Trong cùng giao dịch khóa bài, chuyển việc cũ sang trạng thái kết thúc `superseded`, tạo revision mới và bỏ duyệt lịch. Worker chỉ được nhận việc của revision hiện hành. | **Chờ duyệt** sau khi bản mới đã kiểm xong |
| Có sửa đổi sau khi việc bắt đầu | Giữ bản có thể đã gửi và ID bên ngoài. Đối soát trước khi áp dụng đề nghị thay đổi. Bài đã đăng muốn đăng lần nữa cần yêu cầu mới. | Giữ trạng thái theo kết quả đối soát và ghi việc cần xử lý ở N |
| Mất phản hồi sau khi có thể đã gửi | Giữ checkpoint. Hỏi nền tảng về cùng phiên hoặc ID. Nếu còn mơ hồ, chuyển `needs_review` để người vận hành kiểm trên nền tảng. | **Chờ thao tác**, kèm bước kiểm cụ thể |
| Có ID và đang chờ nền tảng xử lý | Lưu ID và thời điểm gửi thực tế, xếp lượt kiểm tra lại. | **Đang xác nhận** |
| Đã xác minh bài xuất hiện | Lưu đường dẫn, đích và thời điểm kiểm. Nếu ghi Sheet lỗi thì chỉ thử lại phần ghi Sheet. | **Đã đăng** cùng link ở M |
| Máy chạy lại | Đối soát tác vụ đã bắt đầu hoặc chưa rõ. Với bài Đăng ngay còn chờ và chắc chắn chưa gửi, nhận lại từ hàng đợi. Với bài đã quá mốc hẹn mà chưa gửi, yêu cầu xác nhận lại giờ. | **Chờ gửi**, kết quả đã đối soát hoặc **Chờ thao tác** |

Cột I dùng cho bản media đang hiển thị. Việc file đã được duyệt và việc từng lịch đã được phép gửi có thể xảy ra ở hai thời điểm khác nhau. Điều kiện gửi nằm trong bản duyệt lịch ở PostgreSQL. Ở mốc đa kênh, lưu một lần duyệt file chung và một quyết định phát hành cho từng đích. Nếu người dùng cùng lúc yêu cầu dựng từ hai đích, bảo đảm một thao tác dựng cho mỗi cặp nội dung và phiên bản media bằng khóa duy nhất ở DB.

## Trạng thái ghi về Sheet

| Trạng thái | Điều kiện |
|---|---|
| **Đã nhận** | Hồ sơ bài đã được lưu. |
| **Đang xử lý** | Đang lấy file, dựng, tạo video hoặc đang chờ xác nhận sau khi duyệt gửi. |
| **Đang viết lại** | Một dòng Facebook Group đang chờ hoặc đang chạy tác vụ viết caption. |
| **Chờ duyệt** | Đã có bộ ảnh, MP4 nguồn hoặc bản dựng để người vận hành kiểm và xác nhận trong desktop app. |
| **Chờ gửi** | Đã xác nhận Đăng ngay, hoặc bài nhóm Facebook đang chờ lượt (gửi tuần tự, cách nhau 1 phút), và đang chờ worker nhận việc. |
| **Hẹn trong app** | ChannelCue đã lưu giờ gửi và bản duyệt. Việc chờ mốc đến hạn. |
| **Đang xác nhận** | Worker đã bắt đầu gửi hoặc đang kiểm trạng thái bài bằng ID hoặc bằng chứng từ đích. |
| **Đã đăng** | Kênh xác nhận đã đăng và có link, hoặc người phụ trách đối soát link của bài thủ công. |
| **Chờ thao tác** | Cần đăng nhập, làm bước trên nền tảng, hoặc đối soát lần gửi chưa rõ kết quả. |
| **Lỗi** | Có lỗi rõ ràng, kèm nguyên nhân và cách xử lý ở đúng dòng. |

## Nghiệm thu

- Dòng chưa tích **Gửi xử lý** không chạy. Dòng hợp lệ được nhận và ghi mã. Dòng thiếu quyền Drive hoặc thiếu ID tài khoản báo lỗi cụ thể.
- Thử quét lặp, sắp xếp lại bảng sau khi đã có mã và khởi động lại backend. Mỗi bài giữ đúng mã và đúng dòng kết quả.
- Thử giờ Việt Nam sang UTC, giờ đã qua và tên tài khoản không tồn tại. Tuần đầu dùng một MP4 làm đầu vào P02.
- Ghi bằng chứng bằng mã bài, mốc giờ và kết quả kiểm. Nếu chỉ thử với fixture, ghi rõ chưa thử Google thật trong [STATUS.md](STATUS.md).

| Ca kiểm | Thao tác và bằng chứng cần giữ |
|---|---|
| P01-01 | Dòng mẫu chưa tích giữ nguyên, dòng MP4 hợp lệ sinh đúng một mã và một revision. Ghi mã, checksum và trạng thái nhận. |
| P01-02 | Kiểm cùng một dòng bằng hai lượt quét. Dừng backend sau khi ghi J và thử lại. PostgreSQL phải có một bản ghi cho đúng mã. |
| P01-03 | Sắp xếp trực tiếp khi lịch đã dừng, rồi bật lại. Thử thêm ca hai dòng có mã trùng trong bảng thử. channelCue ghi đúng dòng sau sắp xếp và giữ sự cố khi gặp mã trùng. |
| P01-04 | Nhập `2026-11-20 19:30` ở GMT+7, mong đợi `2026-11-20T12:30:00Z`. Thử thêm giờ quá hạn, alias sai và Drive trả lỗi quyền trên các dòng độc lập. |
| P01-05 | Đổi file xem trước sau khi bản cũ đã duyệt, mô phỏng ghi Sheet lỗi một lượt và thao tác duyệt từ giao diện còn hiện số phiên bản cũ. Desktop app chỉ chấp nhận phép duyệt trên bản mới. Lần đồng bộ lại hiển thị đúng link và dấu duyệt của phiên bản hiện hành. |
| P01-06 | Thoát hẳn Electron khi Compose còn chạy. Cộng tác viên gửi bài, backend ghi mã và trạng thái vào Sheet. Mở lại Electron thấy cùng hồ sơ. |
| P01-07 | Tạo bộ ảnh Facebook trong app và gửi một video qua Sheet. Cả hai qua cùng bước duyệt. Bấm lưu lặp chỉ sinh một job, bài desktop có thể duyệt khi chưa liên kết Sheet. Thử mở TikTok để xác nhận hàng đợi và đích không trộn nền tảng. |
| P01-08 | Dòng Sheet không có giờ vào Chờ duyệt. Chọn Đăng ngay thì worker có thể nhận sau commit. Chọn Lên lịch đăng thì cần một giờ tương lai. Gửi xác nhận lặp cùng revision trả cùng operation. |

[Đọc dữ liệu Sheets](https://developers.google.com/workspace/sheets/api/reference/rest/v4/spreadsheets.values/get) · [Cập nhật dữ liệu Sheets](https://developers.google.com/workspace/sheets/api/reference/rest/v4/spreadsheets.values/batchUpdate) · [Tải file Drive](https://developers.google.com/workspace/drive/api/guides/manage-downloads) · [OAuth Desktop của Google](https://developers.google.com/identity/protocols/oauth2/native-app)
