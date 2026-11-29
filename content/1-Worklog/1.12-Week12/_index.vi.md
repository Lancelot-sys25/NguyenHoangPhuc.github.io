---
title: "Nhật ký công việc tuần 12"
weight: 12
chapter: false
pre: "<b>1.12. </b>"
---

**Thời gian dự kiến:** 30/11/2026 – 06/12/2026

**Trọng tâm:** Hoàn thành bài tập giám sát CloudWatch và áp dụng các bài học của bài tập đó vào kiến ​​trúc AI Exam Maker được đề xuất.


## Mục tiêu tuần 12

- So sánh các sự kiện lỗi trong Nhật ký CloudWatch với số liệu do `PythonAppErrors` trên cùng một cửa sổ thời gian.
- Kiểm tra đường dẫn cảnh báo từ bộ lọc số liệu đến cảnh báo CloudWatch và xác nhận đăng ký email SNS.
- Lưu và tải lại bảng thông tin CloudWatch để kiểm tra xem các tiện ích có giữ nguyên cấu hình của chúng hay không.
- Soạn thảo danh sách kiểm tra giám sát cho máy chủ EC2, API, nhân viên, công việc SQS và cơ sở dữ liệu RDS của AI Exam Maker.

### Nhiệm vụ trong tuần

| Ngày | Công việc theo kế hoạch | Ngày mục tiêu | Bằng chứng dự kiến | Thẩm quyền giải quyết |
|---|---|---|---|---|
| Thứ hai | Xem lại nhóm nhật ký Tuần 11, `PythonAppErrors` bộ lọc và trang tổng quan hiện có. | Ngày 30 tháng 11 năm 2026 | Tên của nhóm nhật ký, bộ lọc, số liệu và cảnh báo được ghi cùng nhau. | [Nhật ký công việc tuần 11](/en/1-worklog/1.11-week11/) |
| Thứ hai | Tạo được kiểm soát `ERROR` thông báo và so sánh số lượng Thông tin chi tiết về nhật ký với dữ liệu số liệu trong cùng khoảng thời gian. | Ngày 30 tháng 11 năm 2026 | Kết quả truy vấn và biểu đồ số liệu có phạm vi thời gian và thống kê phù hợp. | [Bộ lọc chỉ số CloudWatch](https://docs.aws.amazon.com/AmazonCloudWatch/latest/logs/MonitoringLogData.html) |
| Thứ hai | Kiểm tra ngưỡng cảnh báo và khoảng thời gian đánh giá, sau đó xác nhận xem cảnh báo có thay đổi trạng thái và email SNS có đến hay không. | Ngày 30 tháng 11 năm 2026 | Lịch sử trạng thái cảnh báo và nhận được thông báo nếu thử nghiệm thành công. | [Hành động cảnh báo của CloudWatch](https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/AlarmThatSendsEmail.html) |
| Thứ hai | Lưu và tải lại bảng điều khiển; kiểm tra số liệu, giai đoạn, số liệu thống kê và nhãn của nguồn tiện ích. | Ngày 30 tháng 11 năm 2026 | Chế độ xem bảng điều khiển đã lưu sau khi tải lại. | [Bảng thông tin CloudWatch](https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/CloudWatch_Dashboards.html) |
| Thứ hai | Ánh xạ các bài học giám sát tới AI Exam Maker và tóm tắt các câu hỏi triển khai mở. | Ngày 30 tháng 11 năm 2026 | Danh sách kiểm tra ngắn gọn về EC2, API, nhân viên, SQS, RDS và cảnh báo chi phí. | [Đề xuất của Trình tạo bài kiểm tra AI](/en/2-proposal/) |

## Dự kiến ​​điều tra

### 1. Xác minh đường dẫn log-to-metric

Bắt đầu với `/ec2/linux/var/log/messages` nhóm nhật ký được sử dụng trong Tuần 11. Chạy truy vấn Thông tin chi tiết về nhật ký cho điểm đánh dấu kiểm tra và `ERROR` tin nhắn, sử dụng một cửa sổ thời gian cố định. Mở số liệu được tạo bởi `PythonAppErrors` với cùng khoảng thời gian. Ghi lại không gian tên, tên, thứ nguyên, số liệu thống kê và khoảng thời gian của số liệu trước khi so sánh các giá trị. Bộ lọc số liệu có thể tính các sự kiện trùng khớp theo cách khác với truy vấn sử dụng mẫu rộng hơn hoặc hẹp hơn, do đó, mọi sự không khớp cần phải được điều tra thay vì làm tròn.

```text
fields @timestamp, @message, @logStream
| filter @message like /AWS-Workshop-Test/ and @message like /ERROR/
| sort @timestamp desc
| limit 50
```

### 2. Kiểm tra đường dẫn cảnh báo và thông báo

Thanh tra `PythonApplicationErrorAlarm1` trước khi tạo sự kiện thử nghiệm. Lưu ý ngưỡng, số liệu thống kê, khoảng thời gian, giai đoạn đánh giá và hành động SNS của nó. Tạo đủ số lỗi được kiểm soát để vượt qua ngưỡng đã định cấu hình, sau đó đợi số liệu xuất hiện và kiểm tra lịch sử trạng thái cảnh báo. Xác nhận việc nhận email SNS riêng biệt. Đăng ký được xác nhận chỉ chứng tỏ người nhận đã chọn tham gia; nó không chứng minh rằng cảnh báo này đã kích hoạt hoặc email đã được gửi.

Nếu báo thức vẫn còn `OK` hoặc `INSUFFICIENT_DATA`, hãy kiểm tra luồng nhật ký, mẫu bộ lọc chỉ số, thứ nguyên chỉ số, khoảng thời gian và cài đặt cảnh báo theo thứ tự đó. Ghi lại kết quả thực tế, bao gồm cả thử nghiệm thất bại, trong nhật ký công việc cuối cùng.

### 3. Bảo quản và xem lại bảng điều khiển

Lưu trang tổng quan sau khi chỉnh sửa tiện ích, tải lại trang và xác nhận rằng `CommandsDeliveryTimedOut`, `CommandsFailed`, `CommandsSucceeded`và các tiện ích cảnh báo lỗi ứng dụng vẫn hiển thị. Kiểm tra số liệu, đơn vị, số liệu thống kê và thời gian của từng tiện ích. Trang tổng quan rất hữu ích để có cái nhìn tổng quan nhanh, trong khi Thông tin chi tiết về nhật ký và lịch sử cảnh báo cung cấp chi tiết cần thiết để giải thích một giá trị không mong muốn.

### 4. Áp dụng bài học vào AI Exam Maker

Ứng dụng được đề xuất chạy Nginx, API .NET và .NET Worker trên một phiên bản EC2. Danh sách kiểm tra hoạt động cơ bản phải bao gồm tình trạng máy chủ và dung lượng ổ đĩa, tỷ lệ lỗi và độ trễ API, lỗi của nhân viên, tuổi hàng đợi SQS và thông báo thư chết cũng như tính khả dụng và kết nối RDS. Cảnh báo CloudWatch có thể định tuyến các sự kiện quan trọng tới SNS. Ngân sách AWS cung cấp cảnh báo chi tiêu, trong khi hạn ngạch ứng dụng và giới hạn mã thông báo kiểm soát các yêu cầu AI. Danh sách kiểm tra này là một bài tập thiết kế; nó không khẳng định rằng các tài nguyên hoặc cảnh báo AWS của AI Exam Maker đã được triển khai.

## Kết quả mong đợi và điểm đánh giá

Khi kết thúc bài tập, nhật ký công việc phải chứa truy vấn nhật ký chính xác và phạm vi thời gian, so sánh với dữ liệu số liệu, chuyển đổi trạng thái cảnh báo được quan sát hoặc lý do lỗi, bằng chứng gửi SNS nếu có và chế độ xem bảng thông tin đã lưu. Danh sách kiểm tra của AI Exam Maker phải xác định những tín hiệu nào có thể đo được bằng kiến ​​trúc đã lên kế hoạch và tín hiệu nào yêu cầu thiết bị đo ứng dụng.

## Dự kiến ​​khó khăn

| Rủi ro | Phản ứng theo kế hoạch |
|---|---|
| Nhật ký Thông tin chi tiết và số liệu hiển thị số lượng khác nhau. | Căn chỉnh phạm vi thời gian, mẫu bộ lọc, thứ nguyên số liệu, số liệu thống kê và khoảng thời gian; cho phép trì hoãn việc tiêu thụ. |
| Báo động không vào `ALARM`. | Kiểm tra xem đã xuất bản đủ sự kiện trùng khớp trong cửa sổ đánh giá hay chưa và kiểm tra lịch sử trạng thái cảnh báo. |
| Email SNS không đến. | Xác minh đăng ký đã được xác nhận, cảnh báo có hành động SNS và cảnh báo thực sự đã thay đổi trạng thái. |
| Các thay đổi trên trang tổng quan sẽ biến mất sau khi tải lại. | Lưu bảng điều khiển một cách rõ ràng và lặp lại kiểm tra tải lại. |
| Số liệu ứng dụng được đề xuất chưa có sẵn. | Giữ chúng trong danh sách kiểm tra triển khai cho đến khi API và nhân viên đưa ra các số liệu đó. |

