---
title: "Kiến trúc AWS"
weight: 3
chapter: false
pre: "<b>5.3. </b>"
---

## Kiến trúc AI Exam Maker

![Sơ đồ kiến trúc AWS của AI Exam Maker đánh số 1–16, gồm EC2, Nginx, API, worker, RDS private, SQS, Bedrock và các dịch vụ triển khai.](/images/architecture/ai-exam-maker-aws-numbered.png)

*Sơ đồ do nhóm dự án cung cấp. Các số định danh thành phần; kết nối thể hiện luồng truy cập, AI và triển khai.*

## Các luồng kết nối

| Luồng | Cách hoạt động |
| --- | --- |
| Website | Trình duyệt truy cập tên miền ứng dụng qua HTTPS; Nginx trên EC2 phục vụ frontend Next.js tĩnh. |
| API | Trình duyệt gọi cùng tên miền tại `/api/v1/...`; Nginx chuyển tiếp `/api/*` tới API ở cổng loopback 5000. |
| Đăng nhập | Cognito thực hiện Authorization Code + PKCE; API kiểm access token và đọc quyền người dùng nội bộ từ PostgreSQL. |
| Job AI | API tạo job và gửi ID vào SQS. Worker claim job, gọi Bedrock, kiểm tra kết quả và lưu câu hỏi nháp. |
| Dữ liệu | API và worker kết nối RDS PostgreSQL 16 private. Security Group của RDS chỉ nhận cổng 5432 từ Security Group của EC2. |
| Triển khai | GitHub Actions nhận quyền IAM qua OIDC, tải release lên S3 private và gọi SSM Run Command trên EC2. |
| Vận hành | Parameter Store cung cấp cấu hình; CloudWatch nhận log/metric và gửi cảnh báo qua SNS. |

## Quyết định về mạng và máy chủ

Nginx, frontend tĩnh, API và worker dùng chung EC2 `t4g.small` ARM64. RDS sử dụng `db.t4g.micro`, Single-AZ. DB subnet group gồm các private subnet ở hai Availability Zone, còn database instance vẫn chạy Single-AZ.

DNS ứng dụng trỏ trực tiếp về Elastic IP. Phương án hiện tại không dùng CloudFront, ALB hay NAT Gateway. S3 lưu gói release thay vì trực tiếp phục vụ frontend công khai.

Hạ tầng lưu trữ ứng dụng nằm tại Singapore. Inference profile toàn cầu của Bedrock có thể định tuyến xử lý AI sang region khác. Một máy EC2 và database Single-AZ phù hợp ngân sách demo nhưng có giới hạn về tính sẵn sàng.

Tham khảo: [kiến trúc dự án](https://github.com/flwndyy/new-ai-exam-maker/blob/6acd772e1a2206689afb78286a713ed7711c39e6/docs/context.md), [runbook mạng](https://github.com/flwndyy/new-ai-exam-maker/blob/6acd772e1a2206689afb78286a713ed7711c39e6/docs/aws-o2-vpc-security-groups.md), [cấu hình Nginx](https://github.com/flwndyy/new-ai-exam-maker/blob/6acd772e1a2206689afb78286a713ed7711c39e6/infra/nginx/exammaker.conf.example).
