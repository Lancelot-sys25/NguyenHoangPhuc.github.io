---
title: "Tổng quan hội thảo"
weight: 1
chapter: false
pre: "<b>5.1. </b>"

---

## Tổng quan hội thảo

### vấn đề

Giáo viên cần chuẩn bị các câu hỏi phù hợp với môn học, cấp lớp, chương, loại câu hỏi và trình độ nhận thức. Họ cũng cần xem lại câu trả lời, sử dụng lại các câu hỏi đã được phê duyệt và biết phiên bản bài thi nào được cho phép. AI có thể giúp soạn thảo nội dung nhưng không thể thay thế nhận định học thuật của giáo viên.

### Luồng từ đầu đến cuối được đề xuất

1. Giáo viên đăng nhập và yêu cầu các câu hỏi do AI tạo ra.
2. API kiểm tra ủy quyền và hạn ngạch, ghi lại công việc và đặt ID của công việc đó trên Amazon SQS.
3. Một nhân viên gọi đến Amazon Bedrock và lưu các kết quả hợp lệ về mặt cấu trúc dưới dạng câu hỏi **Bản nháp**.
4. Giáo viên kiểm tra và chỉnh sửa từng bản nháp, đánh dấu nội dung AI là đã được xem xét và gửi đi.
5. Trưởng bộ phận chấp thuận hoặc từ chối câu hỏi. Không ai có thể phê duyệt công việc của mình.
6. Giáo viên tập hợp bài thi từ các câu hỏi đã được phê duyệt và nộp bài thi. Việc gửi sẽ tạo một ảnh chụp nhanh nội dung.
7. Trưởng phòng phê duyệt bản; một quản trị viên xuất bản nó. Chế độ xem của học sinh và đáp án có các quy tắc truy cập khác nhau.

### Hội thảo này bao gồm những gì

Thiết kế sử dụng giao diện Next.js được xuất tĩnh trên Amazon S3 riêng phía sau CloudFront. Nguồn gốc API HTTPS chạy Nginx, API ASP.NET Core và trình chạy .NET trên EC2. PostgreSQL trên Amazon RDS lưu trữ dữ liệu ứng dụng; SQS và hàng đợi thư chết xử lý các công việc AI; Cognito, IAM, Parameter Store và CloudWatch hỗ trợ nhận dạng, quyền, cấu hình và giám sát.

Nhóm có **200 USD tín dụng AWS để phát triển và demo**, không phải ngân sách hoạt động cố định hàng tháng. Cần có hạn ngạch ứng dụng và giới hạn mã thông báo vì chỉ cảnh báo ngân sách không ngăn được các yêu cầu AI.

> **Trạng thái:** Kho lưu trữ được liên kết hiện chứa kế hoạch thiết kế và nhiệm vụ, nhưng không có ứng dụng nào có thể chạy được trong các thư mục giao diện người dùng, phụ trợ hoặc cơ sở hạ tầng của nó. Các phần sau đây mô tả việc triển khai và kiểm tra dự định.
