---
title: "Nhật ký công việc tuần 7"
weight: 7
chapter: false
pre: "<b>1.7. </b>"
---

**Thời gian:** 26/10/2026 – 01/11/2026

**Tiêu điểm:** Sử dụng AWS Lambda và EventBridge Scheduler để lên lịch bật và tắt EC2 cũng như gửi thông báo Slack.

## Mục tiêu tuần 7

- Chuẩn bị EC2 để thử nghiệm và gắn thẻ để Lambda có thể xác định máy cần quản lý.
- Tạo hàm Lambda để bật/tắt EC2, lịch EventBridge và kênh thông báo Slack.
- Kiểm tra hai chức năng, kiểm tra phản hồi và trạng thái EC2.

### Nhiệm vụ cần thực hiện trong tuần này

| Thứ hai | Công việc | Ngày bắt đầu | Ngày hoàn thành | Nguồn tài liệu |
|---|---|---|---|---|
| 7 | Thực hành AWS Lambda: chuẩn bị vai trò EC2 và IAM; Tạo các chức năng tự động bật/tắt EC2 theo thẻ, đặt lịch EventBridge và gửi thông báo Slack. | Ngày 27 tháng 10 năm 2026 | Ngày 28 tháng 10 năm 2026 | [AWS Lambda](https://000022.awsfcaj.com/) |

## Kết quả thực tập ngày 31/10/2026

Mục tiêu của phòng thí nghiệm là quản lý vòng đời EC2 bằng hai hàm Lambda riêng biệt: một hàm gửi yêu cầu dừng và một hàm gửi yêu cầu bắt đầu. Tôi sử dụng thẻ để giới hạn đối tượng, EventBridge Scheduler để lên lịch và Slack để nhận thông báo sau khi chức năng xử lý. Trong buổi thực hành, mình test từng thành phần bằng Console rồi test thủ công chức năng.

### 1. Chuẩn bị nguồn lực

Tôi đã tạo VPC `lambda-lab-vpc` với phạm vi mạng `10.0.0.0/16`, đã chuẩn bị hai mạng con công cộng và hai mạng con riêng tư ở các Vùng sẵn sàng khác nhau. Hình ảnh cấu hình mạng con cho thấy tôi đã kích hoạt chế độ tự cung cấp IPv4 công cộng cho mạng con công cộng để có thể truy cập vào máy thử nghiệm theo cấu hình của lab. Tôi cũng đã tạo một nhóm bảo mật cho các bài tập thực hành và kiểm tra các quy tắc cần thiết.

Hai mạng con công cộng có phạm vi `10.0.0.0/20` Và `10.0.16.0/20`; hai mạng con riêng với phạm vi `10.0.128.0/20` Và `10.0.144.0/20`. Mình đã kiểm tra VPC và danh sách subnet trên Console trước khi tạo máy. Ảnh chỉ xác nhận việc thay đổi tùy chọn tự cung cấp IPv4 công cộng trong một mạng con công cộng, vì vậy tôi không suy luận rằng tất cả các mạng con đều có cùng cài đặt. Nhóm bảo mật được tạo dưới dạng tài nguyên riêng biệt; Những hình ảnh có sẵn không đủ để khẳng định rằng tất cả các quy tắc đã được áp dụng chính xác cho tất cả các máy của model.

Để có một đối tượng cho Lambda thao tác, tôi khởi chạy một loại EC2 `t3.micro`. Hình ảnh Console hiển thị phiên bản ở trạng thái `Running` và tất cả các kiểm tra trạng thái đều được thông qua. Sau đó tôi gắn thẻ `environment_auto=true` đến trường hợp mục tiêu. Thẻ này là điều kiện lọc trong mã Lambda, giúp chức năng chọn đúng máy để bật hoặc tắt thay vì ảnh hưởng đến mọi EC2 trong tài khoản. Tôi đã tạo vai trò IAM `dc-common-lambda-role` để hàm có quyền gọi API EC2.

Tôi kiểm tra thẻ từ cả hai phía: trên EC2, khóa cần phải có `environment_auto` và giá trị là `true`; trong Lambda, giá trị bộ lọc phải khớp chính xác. Nếu tên thẻ hoặc chữ hoa và chữ thường khác nhau, chức năng có thể không tìm thấy máy dù vẫn thực hiện thành công. Hình ảnh IAM xác nhận rằng vai trò đã được tạo, nhưng danh sách chính sách cụ thể không được hiển thị đầy đủ trong bộ hình ảnh, vì vậy tôi không ghi lại chi tiết về các quyền chưa được xác minh.

### 2. Tạo Lambda và lịch chạy

Tôi đã tạo chức năng `dc-common-lambda-auto-stop` để dừng EC2 và hoạt động `dc-common-lambda-auto-start` để khởi động lại. Trong mã Python, boto3 lấy danh sách các phiên bản trong thẻ `environment_auto`; Khi có danh sách phù hợp, hàm sẽ gửi yêu cầu thay đổi trạng thái. Hình ảnh cấu hình của chức năng dừng hiển thị biến môi trường `environment_auto=true`, tương ứng với giá trị thẻ trên máy kiểm tra. Mã này cũng chuẩn bị gửi thông báo về các phiên bản đã xử lý.

Tôi sử dụng hai hàm riêng biệt để dễ dàng xác định hướng thay đổi trạng thái khi xem kết quả và nhật ký. Mỗi hàm đọc giá trị `environment_auto` từ cấu hình, lọc EC2 theo thẻ và gọi hành động thích hợp. Lọc theo thẻ cũng cho phép mở rộng phòng thí nghiệm thành nhiều phiên bản của cùng một nhóm mà không cần phải ghi cứng từng ID máy vào mã. Trong hình ảnh mã nguồn, hàm cũng kiểm tra các biến môi trường chưa được đặt và trả về lỗi `400` thay vì tiếp tục với bộ lọc bị thiếu.

Tôi đã tạo hai lịch có cùng tên trong Bộ lập lịch EventBridge và chọn múi giờ `Asia/Bangkok`. Ảnh chi tiết cho thấy lịch dừng và lịch xuất phát đều ở trạng thái `Enabled`. Để nhận thông báo, tôi đã tạo kênh Slack `#notification`, đã thêm ứng dụng Webhook đến và kết nối webhook với hàm. Những hình ảnh này thể hiện cấu hình đã được tạo; Đặc biệt, thời điểm chạy định kỳ và việc tự gọi Lambda theo lịch trình cần phải được xác nhận thêm bằng nhật ký sau này.

Tôi nhìn vào từng trang lịch để so sánh tên, trạng thái và múi giờ. Cả hai lịch đều được tạo vào ngày 31 tháng 10 năm 2026 cho chức năng dừng và chức năng bắt đầu tương ứng. Màn hình chụp không hiển thị biểu thức toàn thời gian hay lịch sử kích hoạt nên mình chỉ lưu ý là lịch đã được bật. Đối với Slack, hình ảnh cho thấy ứng dụng thông báo đã được thêm vào kênh; URL webhook xuất hiện trong ảnh cấu hình gốc nên mình không đưa ảnh đó lên trang công khai.

![Lịch dừng EC2 trong Bộ lập lịch EventBridge](/images/1-worklog/week7/eventbridge-auto-stop-redacted.png)

*Hình 1. Lịch trình `dc-common-lambda-auto-stop` ở trạng thái `Enabled`.*

### 3. Kiểm tra kết quả

Tôi sử dụng chức năng **Test** của Lambda để gọi từng chức năng theo cách thủ công. Hàm dừng thực thi thành công, trả về `statusCode: 200` Và `EC2 Stopping`; Hàm khởi động cũng trả về `statusCode: 200` Và `EC2 Starting`. Đây là phản hồi cho biết rằng yêu cầu đã được gửi nhưng trạng thái thực tế của EC2 cần được điều chỉnh trên trang phiên bản. Hình ảnh sau khi kiểm tra cho thấy một instance ở trạng thái `Stopped`.

Khi đọc màn hình kiểm tra, tôi đã kiểm tra cả dòng `Executing function: succeeded` và phần `Response`. Dòng đầu tiên xác nhận rằng Lambda đã chạy xong mà không báo cáo lỗi thực thi; JSON chỉ ra rằng nhánh xử lý đã trả về thông báo tương ứng. tôi không xem xét `statusCode: 200` là bằng chứng duy nhất cho thấy EC2 đã hoàn tất quá trình chuyển đổi trạng thái vì hoạt động bắt đầu/dừng có thể cần thêm thời gian sau khi API nhận được yêu cầu. Vì vậy mình đã mở lại danh sách EC2 để kiểm tra trạng thái được Console ghi lại.

Trong kênh Slack `#notification`, ứng dụng `Lambda-Notifier` gửi hai thông báo riêng biệt cho các yêu cầu dừng và bắt đầu, cả hai đều có ID phiên bản. Do đó, luồng thử nghiệm thủ công từ Lambda đến EC2 và Slack có kết quả có thể quan sát được. Bộ ảnh không thể hiện EventBridge Scheduler tự động kích hoạt 2 chức năng này đúng thời gian nên mình viết đây là bước cần theo dõi.

Thông báo Slack cho phép tôi so sánh phiên bản được hàm chọn với phiên bản EC2 dự định. Văn bản của nó báo cáo yêu cầu bắt đầu hoặc dừng, không phải trạng thái phiên bản cuối cùng. Để xác minh toàn bộ quy trình làm việc, tôi cần đợi chạy theo lịch trình, kiểm tra lệnh gọi Lambda trong Nhật ký CloudWatch và so sánh trạng thái EC2 với thông báo Slack.

![Kết quả kiểm tra dừng Lambda EC2](/images/1-worklog/week7/lambda-stop-result-redacted.png)

*Hình 2. Hàm dừng EC2 chạy thành công và trả về `EC2 Stopping`.*

![Kết quả kiểm tra Lambda bắt đầu từ EC2](/images/1-worklog/week7/lambda-start-result-redacted.png)

*Hình 3. Hàm khởi động EC2 chạy thành công và trả về `EC2 Starting`.*

### 4. Tóm tắt kết quả

Phiên lab đã hoàn thành quá trình chuẩn bị EC2 được gắn thẻ, tạo hai hàm Lambda, bật hai lịch trình Trình lập lịch trình EventBridge và nhận được thông báo Slack khi chạy thử nghiệm thủ công. Ba hình ảnh trên trang đã được chọn để thể hiện lịch trình ở trạng thái `Enabled` và phản ứng của hai chức năng; Không gian tên tài khoản đã bị ẩn. Kết quả hiện tại đủ để khẳng định 2 nhánh xử lý đã làm việc trong thử nghiệm, tuy nhiên độ chính xác của thời gian hẹn và trạng thái cuối cùng sau mỗi lần chạy vẫn cần thêm log để xác nhận.

## Khó khăn và bài học

| Vấn đề | Cách xử lý hay bài học |
|---|---|
| Lambda cần chọn phiên bản chính xác. | Sử dụng thẻ `environment_auto` để lọc máy và kiểm tra các biến môi trường của cả hai chức năng. |
| Phản ứng `EC2 Stopping` hoặc `EC2 Starting` không phải là trạng thái cuối cùng của máy. | Mở trang EC2 để so sánh trạng thái sau khi chạy chức năng; Sử dụng nhật ký khi bạn cần xác định thời điểm chuyển đổi trạng thái. |
| Hình ảnh gốc hiển thị tên tài khoản và URL webhook của Slack. | Chỉ đăng ảnh có tên tài khoản của bạn; Giữ hình ảnh có webhooks trong tài liệu nội bộ của bạn và thay thế các webhook bị lộ trước khi sử dụng lại. |
| Kiểm tra thủ công thành công nhưng chưa có ảnh lịch tự động chạy. | Theo dõi các lần chạy đã lên lịch và đối chiếu Nhật ký CloudWatch, trạng thái EC2, thông báo Slack. |

## Kế hoạch tuần 8

- Xác minh Trình lập lịch trình EventBridge tự động kích hoạt hai chức năng theo lịch trình và kiểm tra trạng thái EC2 sau mỗi lần chạy.
- Thay thế webhook Slack xuất hiện trong ảnh gốc; Kiểm tra và dọn sạch các tài nguyên thử nghiệm không sử dụng.
