---
title: "Công cụ và điều kiện AWS"
weight: 2
chapter: false
pre: "<b>5.2. </b>"
---

## Chuẩn bị môi trường

Dự án sử dụng Node.js 22, phiên bản .NET SDK được cố định trong `backend/global.json`, PostgreSQL 16 và AWS CLI v2. Dùng Git quản lý mã nguồn; dùng Docker hoặc PostgreSQL local riêng cho kiểm thử tích hợp dữ liệu. Frontend được xuất tĩnh nên EC2 không cần chạy máy chủ Node.js.

| Hạng mục | Yêu cầu |
| --- | --- |
| AWS | Quyền truy cập tài nguyên dự án tại `ap-southeast-1`, phù hợp với nhiệm vụ thiết lập hoặc kiểm tra. |
| Máy chủ | Amazon Linux 2023 ARM64 trên EC2 `t4g.small`, Elastic IP và ổ gốc gp3 30 GB. |
| Cơ sở dữ liệu | RDS PostgreSQL 16, `db.t4g.micro`, Single-AZ và truy cập private. |
| Tên miền | Hostname trỏ về Elastic IP của EC2; Nginx và Let's Encrypt cung cấp HTTPS. |
| AI | Quyền gọi inference profile Bedrock đã chọn, hàng đợi SQS, DLQ và cấu hình quota ứng dụng. |
| Danh tính | Cognito user pool và app client; các vai trò `teacher`, `head`, `admin`; tắt tự đăng ký. |
| Triển khai | S3 private lưu release, IAM role cho GitHub OIDC và instance role cho EC2. |

## Chuẩn bị cấu hình ứng dụng

Dùng `docs/api/openapi.yaml` và các migration trong repo làm hợp đồng API và dữ liệu chung. Cấu hình local nằm trong biến môi trường hoặc kho secret của môi trường phát triển. Các dịch vụ trên EC2 nạp cấu hình runtime từ Parameter Store; chọn đúng prefix môi trường trước khi khởi động.

Tài khoản Cognito cần được liên kết với người dùng đang hoạt động trong ứng dụng. Thực hiện quy trình bootstrap quản trị viên trước khi cấp tài khoản cho giáo viên và tổ trưởng.

## Kiểm tra trước khi tiếp tục

Xác nhận tên miền, region, Bedrock profile, IAM role, kết nối dữ liệu và quota. Inference profile toàn cầu của Bedrock có thể xử lý prompt ngoài Singapore; dùng nội dung demo và tránh đưa thông tin cá nhân vào ghi chú sinh câu hỏi.

Khoản 200 USD credit dành cho phát triển và demo. Dự toán cần tính máy chủ, lưu trữ, IPv4 công khai, token AI và phần dự phòng.

Tham khảo: [runbook AWS](https://github.com/flwndyy/new-ai-exam-maker/blob/6acd772e1a2206689afb78286a713ed7711c39e6/docs/aws-runbook.md), [quyền AWS CLI local](https://github.com/flwndyy/new-ai-exam-maker/blob/6acd772e1a2206689afb78286a713ed7711c39e6/docs/runbooks/aws-local-cli.md), [xác thực Cognito](https://github.com/flwndyy/new-ai-exam-maker/blob/6acd772e1a2206689afb78286a713ed7711c39e6/docs/a3-auth.md).
