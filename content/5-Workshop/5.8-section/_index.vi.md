---
title: "CI/CD với S3 và SSM"
weight: 8
chapter: false
pre: "<b>5.8. </b>"
---

## Các pipeline GitHub Actions

Repo có ba workflow: **CI**, **Deploy frontend** và **Deploy backend**. CI chạy khi tạo pull request vào `dev`, `main` và khi push vào `main`. Workflow triển khai chạy khi thay đổi phù hợp xuất hiện trên `main` hoặc khi được kích hoạt thủ công.

CI gồm quét secret bằng gitleaks, kiểm định dạng/build/test .NET với PostgreSQL 16 và kiểm tra/build/test frontend. Test worker dùng fake model để kiểm tra dữ liệu và hàng đợi mà không gọi Bedrock thật.

## Triển khai frontend

1. Build Next.js static export vào `frontend/out`.
2. Đóng gói release có phiên bản và checksum SHA-256.
3. Nhận quyền IAM frontend qua GitHub OIDC rồi tải lên S3 private.
4. Gọi SSM Run Command để EC2 tải và kiểm tra gói.
5. Giải nén vào `/var/www/exammaker-frontend/releases/<release-id>`, chuyển `current`, kiểm tra/reload Nginx và kiểm tra asset.

Script frontend giữ tối đa năm release và khôi phục symlink trước đó khi kiểm tra triển khai thất bại. Quy trình không cần bước invalidate CloudFront.

## Triển khai backend

Publish API và Worker dạng self-contained `linux-arm64`, kèm EF Core migration bundle. Tải release/checksum lên S3 rồi triển khai qua SSM.

Chạy migration trước khi đổi symlink backend. Khởi động lại hai systemd service và kiểm tra API health cùng trạng thái service. Health check thất bại sẽ kích hoạt rollback code. Workflow thủ công có tùy chọn chụp RDS snapshot trước migration.

Rollback binary ứng dụng không đảo ngược migration database; vẫn cần schema tương thích và kế hoạch khôi phục dữ liệu.

## Kiểm tra release

Đối chiếu commit nguồn, checksum artifact, kết quả SSM, release đang hoạt động và hành vi frontend/API. Giới hạn IAM trust theo repo và nhánh dự kiến; dùng role triển khai frontend/backend riêng.

Tham khảo: [workflow CI](https://github.com/flwndyy/new-ai-exam-maker/blob/6acd772e1a2206689afb78286a713ed7711c39e6/.github/workflows/ci.yml), [pipeline frontend](https://github.com/flwndyy/new-ai-exam-maker/blob/6acd772e1a2206689afb78286a713ed7711c39e6/docs/aws-o7-frontend-cicd.md), [triển khai và rollback backend](https://github.com/flwndyy/new-ai-exam-maker/blob/6acd772e1a2206689afb78286a713ed7711c39e6/docs/runbooks/cd-backend.md).
