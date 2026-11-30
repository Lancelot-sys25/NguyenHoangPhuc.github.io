---
title : "Thiết lập IAM Roles & S3 Artifact Bucket"
weight : 9
chapter : false
pre : " <b> 5.9. </b> "
---

Kiến trúc hiện tại dùng **GitHub Actions → S3 private → SSM Run Command → EC2 → Nginx**. S3 lưu release; người dùng tải frontend từ Nginx. Pipeline này không cần CloudFront invalidation.

## 1. Kiểm tra ba IAM role

Trong **IAM → Roles**, kiểm tra trust policy và quyền thực tế, không chỉ tên role:

| Role | Trust và quyền cần có |
| --- | --- |
| `aem-exammaker-ec2-role` | EC2 service; `AmazonSSMManagedInstanceCore`; quyền runtime giới hạn cho SQS, Bedrock, Cognito, prefix SSM ứng dụng và tải artifact S3 |
| `aem-github-backend-deploy-role` | GitHub OIDC giới hạn repository/nhánh `main`; upload backend release và gọi SSM cho instance đích |
| `aem-github-frontend-deploy-role` | GitHub OIDC giới hạn repository/nhánh `main`; `s3:PutObject`, `ssm:SendCommand`, `ssm:GetCommandInvocation` theo policy mẫu |

![Kiểm tra danh sách 3 IAM Roles aem-* trên AWS IAM]({{< relurl "images/5-workshop/5.8-IAM-And-S3-CD/18.png" >}})

Đối chiếu `aud=sts.amazonaws.com` và `sub=repo:flwndyy/new-ai-exam-maker:ref:refs/heads/main` trong trust policy tương ứng. Không cấp quyền đọc secret admin DB cho role runtime. Dùng ARN/resource đúng tài khoản thay vì sao chép nguyên giá trị mẫu.

## 2. Bucket artifact private

Tạo bucket release backend trong Singapore; ảnh minh họa tên `aem-dev-backend-artifacts-9d07a0f131`. Bucket name phải duy nhất và khớp cấu hình triển khai thực tế.

![Khởi tạo S3 Bucket aem-dev-backend-artifacts-9d07a0f131 tại ap-southeast-1]({{< relurl "images/5-workshop/5.8-IAM-And-S3-CD/19.png" >}})

Bật Block All Public Access, tắt ACL (`Bucket owner enforced`) và dùng SSE-S3. Kiểm tra lifecycle của artifact theo runbook, ví dụ hết hạn sau 30 ngày; S3 storage/request vẫn có thể phát sinh phí.

![Cấu hình ACLs disabled, Block all public access và SSE-S3]({{< relurl "images/5-workshop/5.8-IAM-And-S3-CD/19.2.png" >}})

Bucket frontend cũng là kho release private. EC2 tải archive và checksum, kiểm tra SHA-256 rồi đổi symlink phục vụ website; không cấu hình bucket làm website public.

## 3. Kiểm chứng

```bash
./infra/deploy/verify-backend-cd.sh
aws iam list-roles \
  --query "Roles[?starts_with(RoleName, 'aem-')].RoleName" \
  --output table
```

Kiểm tra thêm frontend workflow và kết quả SSM ở mục 5.14; script backend không thay thế phép thử frontend. Role runtime không cần inbound SSH. Lưu log commit/release đích và kết quả deploy để chứng minh triển khai thành công.

## Nguồn đối chiếu

- [infra/iam/github-actions-frontend-deploy-policy.example.json](https://github.com/flwndyy/new-ai-exam-maker/blob/9d96699742b008daa1546ee4e8d4fd033068653a/infra/iam/github-actions-frontend-deploy-policy.example.json)
- [.github/workflows/deploy-frontend.yml](https://github.com/flwndyy/new-ai-exam-maker/blob/9d96699742b008daa1546ee4e8d4fd033068653a/.github/workflows/deploy-frontend.yml)
- [docs/aws-o7-frontend-cicd.md](https://github.com/flwndyy/new-ai-exam-maker/blob/9d96699742b008daa1546ee4e8d4fd033068653a/docs/aws-o7-frontend-cicd.md)
