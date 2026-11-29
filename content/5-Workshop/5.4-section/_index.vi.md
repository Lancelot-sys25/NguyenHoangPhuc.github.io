---
title: "Trình tự triển khai"
weight: 4
chapter: false
pre: "<b>5.4. </b>"
---

## Triển khai theo thứ tự phụ thuộc

Thực hiện theo runbook và script trong repo với thứ tự dưới đây. Việc tạo tài nguyên và kiểm tra thực tế diễn ra trong môi trường AWS của nhóm.

| Giai đoạn | Công việc | Kiểm tra |
| --- | --- | --- |
| 1. Mạng | Tạo VPC, public subnet cho EC2, private subnet cho DB, Internet Gateway và Security Group. | EC2 mở 80/443, đóng SSH. RDS chỉ nhận 5432 từ EC2. |
| 2. Máy chủ | Tạo Amazon Linux ARM64, gắn instance role và Elastic IP; chuẩn bị Nginx/systemd qua SSM. | Kết nối được Session Manager; có đường dẫn release và service unit cho API/worker. |
| 3. Dịch vụ phụ thuộc | Cấu hình Cognito, RDS, SQS/DLQ, Parameter Store, quyền Bedrock và S3 private lưu release. | Chạy script xác minh tương ứng và kiểm tra đủ cấu hình ứng dụng. |
| 4. Tên miền và TLS | Trỏ DNS về Elastic IP, phục vụ ACME challenge, cấp chứng chỉ Let's Encrypt và bật cấu hình HTTPS. | HTTP chuyển sang HTTPS; chứng chỉ và các đường dẫn frontend hợp lệ. |
| 5. Ứng dụng | Build release, áp dụng migration và triển khai API, worker, frontend qua S3/SSM. | API health và hai service hoạt động; asset frontend tải được. |
| 6. Demo | Đăng nhập, sinh/rà soát/duyệt câu hỏi, gửi snapshot đề, duyệt, publish và xuất đề. | Ghi kết quả mong đợi/thực tế, gồm chặn tự duyệt và kiểm quyền đáp án. |

## Thiết lập ứng dụng

Migration tạo cấu trúc dữ liệu và seed danh mục. Danh mục ban đầu gồm bốn tổ chuyên môn, bốn môn và 82 chương. Làm theo runbook bootstrap tài khoản quản trị đầu tiên, sau đó cấp người dùng qua quy trình quản trị của hệ thống.

API, Cognito và callback frontend phải dùng đúng cấu hình của môi trường. Cấu hình frontend công khai được đưa vào bản static export khi build; đổi các giá trị này cần build frontend lại.

## Ghi nhận triển khai

Mỗi giai đoạn cần lưu mã commit, release ID, kết quả kiểm tra và lần rollback nếu có. Dùng hướng dẫn thiết lập/xác minh trong runbook, thay vì xem một ô đã tick trong kế hoạch là bằng chứng hoàn tất.

Tham khảo: [thứ tự triển khai AWS](https://github.com/flwndyy/new-ai-exam-maker/blob/6acd772e1a2206689afb78286a713ed7711c39e6/docs/aws-runbook.md), [triển khai frontend](https://github.com/flwndyy/new-ai-exam-maker/blob/6acd772e1a2206689afb78286a713ed7711c39e6/docs/aws-o7-frontend-cicd.md), [triển khai backend](https://github.com/flwndyy/new-ai-exam-maker/blob/6acd772e1a2206689afb78286a713ed7711c39e6/docs/runbooks/cd-backend.md).
