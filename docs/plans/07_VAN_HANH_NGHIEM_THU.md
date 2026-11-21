# P07 · Vận hành và nghiệm thu

[← Kế hoạch tổng](AUTO_SOCIAL_PLAN.md) · [Tiến độ](STATUS.md)

## Chuẩn bị chạy

- Dùng một máy Windows đang có để chạy Docker Compose, cài desktop app và chạy worker Windows có hai profile Chrome riêng cho Gemini web và Muse. Chọn nơi lưu cấu hình, trạng thái công việc, bản sao dự phòng và file dựng. Máy bật khi cần tiếp nhận bài, dựng, tạo clip hoặc đồng bộ.
- Chuẩn bị quyền quản lý Sheet và Drive, một kênh YouTube, một Page, một tài khoản TikTok trong Buffer kèm workflow n8n gửi và đối soát, một Group và hai phiên đăng nhập thử cho Gemini web và Muse. Ghi ai xử lý từng luồng đăng nhập và kết nối hết hạn.
- Cấp quyền chỉnh sửa Sheet và tư liệu cho nhóm, giữ token và profile trình duyệt ở máy hoặc kho thông tin xác thực. Xác nhận lại tài khoản đích khi thêm tài khoản mới.
- Theo dõi dung lượng Drive, thời hạn URL bản xuất, lượt tạo Muse, hạn mức Buffer, quota đăng và chi phí lời đọc hoặc AI. Mục tiêu gần 0 đồng dựa trên máy có sẵn và vẫn trong hạn mức. Đối chiếu mức phí dự kiến trước khi thêm dịch vụ trả phí.

### P07.1 · Khởi tạo và lưu cấu hình

| Hạng mục | Cấu hình pilot cần lưu |
|---|---|
| Máy Windows | Chủ máy, thư mục media và backup, quyền của tài khoản chạy worker, thời gian máy hoạt động. Kiểm lịch ngủ máy trong khung xử lý. |
| Desktop app | Ghim bản Electron đã thử, dùng URL API cấu hình được. Giao diện hiện **Backend chưa sẵn sàng** khi mất kết nối và cập nhật trạng thái khi API trở lại. |
| Backend | Image NestJS theo phiên bản. Chạy độc lập qua Compose và healthcheck. Ánh xạ API lên loopback để desktop và worker Windows gọi. Khởi động Docker khi đăng nhập Windows và kiểm khôi phục dịch vụ sau khi daemon lên. |
| PostgreSQL | Schema P01, volume bền vững riêng, tham chiếu cấu hình DB ở backend. PostgreSQL chỉ truy cập qua mạng Compose. Ghim migration và kiểm sao lưu/khôi phục. |
| Media và worker | Volume media của backend lưu file theo mã bài + phiên bản. Worker Muse có thư mục cục bộ và trao đổi file với backend qua API. Chọn giới hạn file, dung lượng trống tối thiểu và thời hạn dọn. |
| Đích và credentials | Alias, ID, người duyệt, người phụ trách khi có lỗi, múi giờ vận hành, quyền, phiên bản API và ngày kiểm kết nối gần nhất. Backend giữ token đã mã hóa và khóa riêng ngoài image. Hai profile Gemini web và Muse nằm ở tài khoản Windows chạy worker. Bản cấu hình chia sẻ và STATUS chỉ có tên tham chiếu. |
| Phạm vi bật | Bật intake trước. Đích đăng, dựng FFmpeg, Muse, báo cáo và gửi phản hồi được mở riêng theo kết quả nghiệm thu. |

- [ ] Khởi động PostgreSQL và backend theo `ops/compose.yaml`, kiểm healthcheck, volume và migration. Cài desktop app và kiểm mở/thoát Electron, kết nối API, giờ Sheet và quyền tải file Drive.
- [ ] Kết nối tài khoản thử từ **Cài đặt → Kết nối**, rồi chạy **Đồng bộ ngay** với một dòng mẫu. Ghim FFmpeg trong backend và Playwright cho worker. Thoát hẳn desktop, gửi thêm một dòng và xác nhận backend vẫn tiếp nhận.
- [ ] Cập nhật hướng dẫn ba tab trong P01 với quyền Sheet/Drive, cách gửi, sửa lỗi và gửi lại. Người vận hành xem và duyệt trong desktop app.

### Kiểm tài khoản, kết nối và tùy chọn hiển thị

- Trong **Cài đặt → Tài khoản**, thêm/sửa/bật/tắt một tài khoản và đặt mặc định theo nền tảng cùng loại đích. Khi tạo bài mới, app chỉ gợi ý đích đang bật. Nếu tài khoản của lịch hiện hành bị tắt, hiện việc cần xử lý và yêu cầu xác nhận đích trước khi gửi. Việc đã được nền tảng nhận dùng ID cũ để đối soát.
- Trong **Cài đặt → Kết nối**, kiểm lưu cấu hình Sheet và Drive, xác thực lại Gemini Web/Muse đúng profile, heartbeat và tạm dừng riêng từng worker. Tùy chọn điều khiển worker thật phải đi qua API và cập nhật trạng thái đã xác nhận.
- Thử sáng, tối, theo hệ thống, mật độ bảng và giá trị mặc định. Mở lại app kiểm còn tùy chọn. Đổi mặc định và xác nhận chỉ khi tạo bài hoặc lượt video mới được áp dụng. Mặc định dành cho Sheet lưu ở backend để tiếp tục dùng khi app đóng.

### Kiểm ba worker độc lập

- Khởi động ba service Compose riêng. Mỗi worker có credential nội bộ gắn đúng platform. API lọc hàng đợi theo danh tính worker, thời điểm đủ điều kiện và trạng thái. Trả một lease có thời hạn cùng mã lần nhận. Worker gia hạn khi chạy lâu và báo kết quả theo mã lần nhận. Backend từ chối kết quả muộn từ lease cũ.
- Đặt khóa duy nhất cho mỗi job, revision và thao tác. Sau khi lease hết hạn ở bước có thể đã gửi, dùng checkpoint và ID/hồ sơ trên nền tảng để đối soát trước khi mở lại lượt gửi. Retry, thời gian chờ, số lượt đồng thời và tạm dừng được cấu hình theo nền tảng.
- Diễn tập ba dòng cùng đến hạn. Dừng TikTok giữa lúc chờ phản hồi Buffer. Facebook và YouTube vẫn hoàn thành và đồng bộ về đúng tab. Cập nhật riêng TikTok, khởi động lại, đối soát lần gửi cũ rồi xác nhận một bài duy nhất. Thử worker TikTok xin việc YouTube và kiểm API từ chối.
- Ghi heartbeat, phiên bản, độ dài hàng đợi, lỗi gần nhất và số việc cần đối soát riêng từng worker. Khi cập nhật một worker chỉ dừng nhận việc mới của service đó. Nếu API hoặc PostgreSQL chung dừng, khôi phục dịch vụ và đối soát cả ba hàng đợi.

### P07.2 · Theo dõi và xử lý sự cố

Lượt vận hành xem số bài chờ, bài quá giờ, công việc cần đối soát, dung lượng media trống, độ mới dữ liệu analytics và lỗi quyền. Nhật ký mỗi sự kiện dùng giờ UTC, mã bài, revision, bước, ID bên ngoài đã lọc và mã lỗi. Sheet chỉ đưa nguyên nhân và hướng xử lý đủ ngắn cho người nhập.

| Tình huống | Hành động |
|---|---|
| Đọc trạng thái lỗi nhất thời, mất mạng hoặc bị giới hạn | Tôn trọng `Retry-After` nếu có. Mặc định pilot thử lại các bước đọc an toàn sau 1, 5 và 15 phút. Sau giới hạn hoặc quá giờ xử lý, ghi người phụ trách và bước cần làm. |
| Mất phản hồi sau khi upload, tạo bài hoặc gửi prompt | Tạm dừng lần gửi tiếp theo của mã bài. Dùng phiên tải, ID, URL chat hoặc giao diện nền tảng theo plan tương ứng. Ghi kết luận trước khi mở lại thao tác gửi. |
| Token hết hạn hoặc Gemini web/Muse yêu cầu đăng nhập | Tạm dừng đích liên quan, xác thực lại đúng tài khoản/profile, kiểm đọc cùng ID/checkpoint rồi tiếp tục. |
| Sheet lỗi ghi trạng thái | Giữ bản ghi DB và cờ cần đồng bộ. Sửa quyền hoặc header rồi chạy đồng bộ theo mã. |
| PC, Docker hoặc backend dừng trước giờ gửi | Khi chạy lại, kiểm hàng đợi và đối soát tác vụ có dấu hiệu đã gửi. Đăng ngay chắc chắn chưa gửi có thể tiếp tục. Bài hẹn chưa gửi và đã quá giờ cần giờ mới do người vận hành xác nhận. |
| Sai đích, file hoặc giờ đã gửi | Tắt luồng gửi của đích bị ảnh hưởng. Người phụ trách kiểm bài/lịch trên nền tảng và quyết định xử lý theo quyền của mình. Sau đó cập nhật kết quả đối soát trong DB và Sheet. |

### P07.3 · Sao lưu, khôi phục và dọn dữ liệu

- [ ] Sao lưu PostgreSQL bằng `pg_dump`. Lưu cấu hình đã lọc, volume/file media cần giữ và khóa giải mã theo cơ chế sao lưu riêng. Kiểm quyền OAuth và đăng nhập lại Muse sau khi chuyển máy nếu phiên cũ hết hiệu lực. [PostgreSQL pg_dump](https://www.postgresql.org/docs/current/app-pgdump.html)
- [ ] Diễn tập phục hồi vào PostgreSQL và volume media thử. Tắt gửi bài trong lúc khôi phục. Kiểm mã bài, revision, trạng thái và ID mẫu ở các mốc nhận, duyệt và đã hẹn. Sau khi phục hồi thật, đối soát các lần gửi có thể nằm sau mốc backup rồi mới bật lại đích.
- [ ] Dọn file phân phối tạm khi bài đã xác nhận và hết khung đối soát. Dọn spool sau khi file đầu ra đã có bản giữ trên Drive hoặc việc đã kết thúc, bỏ qua hồ sơ còn chạy hoặc cần điều tra. Pilot đề xuất giữ spool hoàn tất 7 ngày, kiểm dung lượng thực để chốt. Kiểm bằng một job thử đang chạy và một job thử đã hết thời hạn.

### P07.4 · Cập nhật backend độc lập

1. Ghi phiên bản image hiện tại và dự kiến, kiểm hợp đồng API với bản desktop và worker đang cài. Chuẩn bị migration tương thích và kịch bản quay lại bản cũ. Sao lưu trước khi thay đổi schema.
2. Tạm ngừng nhận việc mới, chờ các bước gửi đang chạy kết thúc hoặc lưu checkpoint. Thay image của riêng dịch vụ backend bằng Compose. Giữ cấu hình khóa, cổng và volume PostgreSQL/media.
3. Kiểm healthcheck, phiên bản API, kết nối OAuth, hàng đợi và một thao tác đọc từ desktop. Đối soát công việc chưa rõ kết quả rồi bật lại bộ lập lịch. Nếu cần quay lại, dùng image cũ khi schema còn tương thích. Với schema không tương thích, khôi phục bản sao trong lúc dừng ghi và đối soát mọi tác vụ có thể phát sinh sau bản sao. [Cập nhật dịch vụ Compose](https://docs.docker.com/reference/cli/docker/compose/up/)

## Kiểm thử theo kịch bản

| Ca thử | Kết quả mong đợi |
|---|---|
| Người khác thêm một dòng MP4 | channelCue nhận đúng bài, giờ hẹn theo GMT+7, ID và link quay về Sheet. |
| Tạo bài trực tiếp | Tạo một bài ảnh Facebook và một bài video. Mỗi bài giữ đúng đích, nội dung và media, vào Chờ duyệt. Bài desktop vẫn hoạt động khi chưa liên kết Sheet. |
| Nhận tác vụ Tạo video với Electron đã đóng | Dòng có ảnh đi từ Gemini Web tới 16 khung và một lưới 4 × 4. Muse nhận ảnh lưới cùng prompt. Kiểm MP4, Drive preview, caption riêng và một lượt gửi duy nhất. |
| Mở storyboard hoặc chuyển video sang Edit video | Ảnh, 16 khung và các beat khớp thứ tự. Cắt video hoặc thay tiếng tạo MP4 mới, giữ tốc độ audio và phép duyệt theo file. |
| Hai đích dùng chung video | Mỗi dòng ghi kết quả cho đúng đích. Lỗi ở một kênh chỉ chạy lại kênh đó. |
| Đăng ngay | Duyệt và xác nhận Đăng ngay. Worker có thể nhận sau khi lưu phép duyệt. Hai xác nhận lặp của cùng phiên bản trả cùng tác vụ. Đối chiếu trạng thái và link sau khi đăng. |
| Lên lịch đăng và đổi giờ trong app | Trước giờ không có yêu cầu đăng. Đổi giờ trước khi claim giữ đúng revision. Đến giờ gọi API hoặc trình duyệt một lần, lưu giờ thực gửi và đối soát link riêng. |
| Quét lặp, sắp xếp bảng, khởi động lại | Khôi phục theo mã bài. Từng thao tác gửi được đối soát trước khi thử lại. |
| Link Drive hết quyền hoặc sai loại file | Ghi lỗi rõ ràng, bài còn lại vẫn tiếp tục. |
| Duyệt bản cũ sau khi bản dựng thay đổi | Bản mới quay về Chờ duyệt và cần xác nhận lại. |
| Mất kết nối giữa lúc gửi Muse | Mở lại chat nếu đã có URL. Trường hợp chưa rõ kết quả chuyển Chờ thao tác. |
| Buffer không tải được MP4 | Báo vấn đề media, giữ bài ở trạng thái phù hợp và đối soát trước khi thử gửi lại. |
| Phải thao tác trên nền tảng | Sheet hiển thị đúng bài và đích cho thao tác giỏ hàng TikTok hoặc bàn giao Facebook. |
| Đồng bộ Facebook qua trình duyệt | Đọc danh sách Page và Group từ profile đã đăng nhập của đúng tài khoản. Đổi tài khoản phải đổi danh sách. Thử hết phiên và kiểm bản danh sách gần nhất vẫn tra được. |
| Thoát hẳn Electron | Backend tiếp tục nhận bài và xử lý lịch đã duyệt khi PC và Docker còn chạy. |
| Thay image backend | Bản desktop đang cài kết nối lại. Mã bài, trạng thái, token và hàng đợi được giữ. Mọi lần gửi chưa rõ được đối soát trước khi gửi lại. |
| PC hoặc Docker tắt, hoặc quyền kết nối hết hạn | Cộng tác viên vẫn gửi bài lên Sheet và Drive. Backend tiếp nhận khi hoạt động lại. Việc quá giờ hoặc mất quyền được đưa ra xử lý. |

### P07.5 · Nghiệm thu trước khi mở thêm tài khoản

- [ ] Chạy ca P01-01 đến P01-07 và ca đăng thật theo những kênh sẽ mở. Đối chiếu Sheet, Drive, DB và nền tảng bằng cùng mã bài, file và giờ. Ca chưa đạt giữ đích tương ứng ở chế độ thử.
- [ ] Diễn tập khởi động lại với bài trong hàng, timeout sau gửi, cập nhật Sheet thất bại và phục hồi backup. Kiểm số bài thực tế, ID ngoài và dữ kiện đối soát cho từng lỗi.
- [ ] Một cộng tác viên dùng Sheet và Drive ở máy khác, còn người vận hành duyệt trên desktop. Thử gửi bài khi PC tắt, nhận sau khi bật và xác nhận đúng phiên bản. Ghi người phụ trách và kênh liên hệ cho từng đích.
- [ ] Mở từng đích trong nhóm 2–5 tài khoản, kiểm một bài thật trước khi mở tiếp. Ghi mức tiêu thụ quota, dung lượng và chi phí trong lượt đầu. Quyết định giữ hoặc đổi hạn mức dựa trên số đo.

Ghi môi trường kiểm theo ba mức **HTML mô phỏng**, **backend/worker dùng fixture** và **tích hợp tài khoản thật**. Kiểm tích hợp theo P02–P05 trước khi bật đích hoặc cấu hình thật. dữ liệu mẫu dùng để kiểm tương tác giao diện. Ghi mỗi ca bằng mã ca, ngày giờ GMT+7, loại môi trường, mã bài + revision, kết quả, bằng chứng đã lọc và người xác nhận. Cập nhật [STATUS.md](STATUS.md) sau mỗi lượt nghiệm thu.

## Bàn giao vận hành

1. Tập cho một người nhập gửi bài qua Sheet và Drive, một người vận hành duyệt trong desktop app. Đo thời gian từ nhận đến xem trước và thời gian sửa lỗi phổ biến.
2. Xác nhận khôi phục dữ liệu trạng thái từng bài và cấu hình channelCue trong môi trường thử. Giữ bản gốc và bản đã duyệt theo thời hạn nhóm chốt. Dọn bản phân phối tạm sau khi xác nhận xong hoặc hết thời gian giữ.
3. Mở tài khoản theo đợt đến 2–5 tài khoản. Thử một lượt thực tế trước khi bật chạy theo lịch cho mỗi đích mới.
4. Trước khi kết thúc phiên, cập nhật [STATUS.md](STATUS.md) với thay đổi, bằng chứng đạt, phần còn thiếu, vướng mắc và nơi bắt đầu ở phiên tiếp theo.
