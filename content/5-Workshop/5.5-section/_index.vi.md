---
title: "EC2 và PostgreSQL"
weight: 5
chapter: false
pre: "<b>5.5. </b>"
---

## Máy chủ EC2

Runbook chọn **Amazon Linux 2023 ARM64, EC2 `t4g.small`, ổ gốc gp3 30 GB và Elastic IP**. Nginx, frontend tĩnh, API và worker chạy chung trên máy này. Publish ứng dụng .NET dạng self-contained cho `linux-arm64`.

| Thành phần | Cấu hình |
| --- | --- |
| Điểm truy cập công khai | Nginx ở cổng 443; cổng 80 phục vụ ACME challenge và chuyển sang HTTPS. |
| API | Kestrel tại `127.0.0.1:5000`, truy cập qua Nginx với `/api/*`. |
| Frontend | Nginx phục vụ `/var/www/exammaker-frontend/current`, là symlink đến release. |
| Release backend | `/opt/exammaker/releases/<release-id>`, được chọn qua `/opt/exammaker/current`. |
| Tiến trình | Hai systemd service `exammaker-api` và `exammaker-worker` độc lập, có giới hạn tài nguyên. |
| Quản trị | Systems Manager Session Manager; không mở inbound SSH. |

## PostgreSQL private

Dùng RDS PostgreSQL 16 trên `db.t4g.micro`, Single-AZ, tắt public access. Security Group của database chỉ cho phép kết nối PostgreSQL từ Security Group EC2. DB subnet group dùng hai private subnet ở hai Availability Zone; database instance vẫn là Single-AZ.

Runbook cấu hình mã hóa lưu trữ, kết nối DB qua TLS, ổ gp3 20 GB và trần autoscaling 40 GB. Lưu connection string dạng SecureString trong Parameter Store. Áp dụng migration qua deployment bundle, đồng thời kiểm tra riêng sao lưu và khôi phục.

## Kiểm tra trên EC2

Chạy các lệnh chỉ đọc sau qua Session Manager:

```bash
systemctl is-active exammaker-api exammaker-worker
curl --fail http://127.0.0.1:5000/health
sudo nginx -t
```

Kiểm tra thêm log worker và một job thử. API health thành công chưa xác nhận rằng hàng đợi hay kết nối dữ liệu hoạt động đúng.

Tham khảo: [thiết lập EC2](https://github.com/flwndyy/new-ai-exam-maker/blob/6acd772e1a2206689afb78286a713ed7711c39e6/docs/aws-o3-ec2-ssm.md), [runbook RDS](https://github.com/flwndyy/new-ai-exam-maker/blob/6acd772e1a2206689afb78286a713ed7711c39e6/docs/runbooks/rds.md), [mẫu systemd](https://github.com/flwndyy/new-ai-exam-maker/blob/6acd772e1a2206689afb78286a713ed7711c39e6/infra/systemd).
