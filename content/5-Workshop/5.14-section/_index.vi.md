---
title: "GitHub OIDC và bằng chứng CI/CD"
weight: 14
chapter: false
pre: " <b> 5.14. </b> "
---

GitHub Actions dùng OIDC để nhận credential ngắn hạn. Hai role deploy backend/frontend được giới hạn theo repository và nhánh `main`. Luồng giao release hiện tại là **S3 → SSM Run Command → EC2**, frontend được Nginx phục vụ.

## 1. Trust policy và role

Trong IAM, kiểm tra provider `token.actions.githubusercontent.com`, audience `sts.amazonaws.com`, và trust condition đúng repository/nhánh. Đối chiếu các policy mẫu trong `infra/iam/`; không suy ra quyền chỉ từ tên role.

![GitHub OIDC provider]({{< relurl "images/5-workshop/huuphuoc/5.14_1-oidc-provider.png" >}})

Role `aem-github-backend-deploy-role` và `aem-github-frontend-deploy-role` tách riêng quyền upload artifact và gọi SSM trên instance đích. Runtime dùng instance role để tải release; không lưu AWS access key dài hạn trong workflow.

![GitHub deployment roles]({{< relurl "images/5-workshop/huuphuoc/5.14_2-iam-roles.png" >}})

## 2. Cấu hình workflow frontend

Trong GitHub repository variables, kiểm tra `AWS_ROLE_ARN`, `FRONTEND_BUCKET_NAME`, `EC2_INSTANCE_ID`, `FRONTEND_PUBLIC_URL`, `NEXT_PUBLIC_COGNITO_DOMAIN`, `NEXT_PUBLIC_COGNITO_CLIENT_ID`. Các biến `NEXT_PUBLIC_*` là cấu hình public của bản build; thay đổi chúng cần build lại frontend.

## 3. Theo dõi triển khai thực tế

1. Workflow chạy `npm ci`, build Next.js thành `out/`, lưu artifact rồi đóng gói release kèm SHA-256 checksum.
2. Upload archive, checksum và script deploy lên S3 private theo release ID.
3. Gọi SSM Run Command tới EC2 và chờ command hoàn tất; không dừng kiểm tra ở bước upload S3.
4. EC2 tải và kiểm tra checksum, giải nén vào `/var/www/exammaker-frontend/releases/`, rồi chuyển symlink `current`.
5. Script kiểm tra kết quả phục vụ frontend. Đối chiếu thêm domain HTTPS, deep link và `/api/v1/me` theo mục 5.10.

![Lịch sử GitHub Actions]({{< relurl "images/5-workshop/huuphuoc/5.14_3-actions-runs.png" >}})

Ảnh Actions là lịch sử tại thời điểm chụp. Khi nghiệm thu, ghi run URL, commit/release ID, kết quả SSM và kết quả kiểm tra ứng dụng của lần deploy đó.

## 4. Rollback và backend

Script frontend giữ tối đa năm release và có cơ chế trả symlink về release trước nếu deploy thất bại khi còn release trước hợp lệ. Việc lưu artifact S3/GitHub giúp triển khai lại, nhưng không thay thế kiểm tra rollback của symlink trên EC2.

Backend workflow đóng gói API/worker `linux-arm64` và EF migration bundle. Bundle chạy trước khi đổi symlink, sau đó restart hai systemd service và kiểm tra `http://127.0.0.1:5000/health`. Rollback code không tự đảo ngược migration; cần schema tương thích ngược và snapshot trước migration lớn theo runbook.

## Nguồn đối chiếu

- [.github/workflows/deploy-frontend.yml](https://github.com/flwndyy/new-ai-exam-maker/blob/9d96699742b008daa1546ee4e8d4fd033068653a/.github/workflows/deploy-frontend.yml)
- [infra/deploy/deploy-frontend-on-ec2.sh](https://github.com/flwndyy/new-ai-exam-maker/blob/9d96699742b008daa1546ee4e8d4fd033068653a/infra/deploy/deploy-frontend-on-ec2.sh)
- [infra/deploy/deploy-on-ec2.sh](https://github.com/flwndyy/new-ai-exam-maker/blob/9d96699742b008daa1546ee4e8d4fd033068653a/infra/deploy/deploy-on-ec2.sh)
- [docs/aws-o7-frontend-cicd.md](https://github.com/flwndyy/new-ai-exam-maker/blob/9d96699742b008daa1546ee4e8d4fd033068653a/docs/aws-o7-frontend-cicd.md)
