---
title: "Workshop"
weight: 5
chapter: false
pre: "<b>5. </b>"
---

## Triển khai AI Exam Maker trên AWS

Workshop hướng dẫn triển khai và vận hành **AI Exam Maker**, ứng dụng hỗ trợ giáo viên THPT xây dựng ngân hàng câu hỏi và soạn đề thi bằng AI. Nội dung kết nối luồng nghiệp vụ của ứng dụng với các dịch vụ AWS được dùng trong dự án.

Giáo viên đăng nhập, yêu cầu AI sinh câu hỏi, rà soát bản nháp, gửi duyệt câu hỏi và ghép phiên bản đề thi. Tổ trưởng cùng tổ hoặc quản trị viên duyệt nội dung; tác giả không được tự duyệt. Quản trị viên xuất bản phiên bản đề đã được phê duyệt, sau đó người có quyền xuất riêng đề học sinh và đáp án.

## Phương án triển khai

Dự án dùng **frontend Next.js tĩnh, API ASP.NET Core .NET 10 và .NET Worker trên cùng EC2 `t4g.small` ARM64**. Nginx phục vụ frontend và chuyển tiếp `/api/*` đến API. **RDS PostgreSQL 16** nằm trong private subnet. **SQS và Bedrock** xử lý yêu cầu sinh câu hỏi bất đồng bộ; **Cognito** cung cấp chức năng đăng nhập.

GitHub Actions build release, lưu trên S3 private và triển khai qua Systems Manager. Parameter Store cung cấp cấu hình và secret; CloudWatch cùng SNS hỗ trợ giám sát và thông báo. Hạ tầng ứng dụng đặt tại Singapore (`ap-southeast-1`), với **200 USD AWS credit dành cho phát triển và demo**.

## Nội dung workshop

| Phần | Nội dung thực hành |
| --- | --- |
| [5.1. Tổng quan workshop](5.1-section/) | Hiểu luồng nghiệp vụ và vai trò các dịch vụ trên sơ đồ kiến trúc của nhóm. |
| [5.2. Điều kiện tiên quyết](5.2-section/) | Chuẩn bị tài khoản AWS, mạng, quyền IAM và công cụ phát triển. |
| [5.3. Thiết lập Amazon Cognito](5.3-section/) | Cấu hình user pool, SPA client và thiết lập đăng nhập. |
| [5.4. Thiết lập Amazon RDS PostgreSQL 16](5.4-section/) | Tạo cơ sở dữ liệu PostgreSQL private và kiểm tra kết nối. |
| [5.5. Thiết lập Hàng đợi Amazon SQS & DLQ](5.5-section/) | Cấu hình hàng đợi job AI, retry và dead-letter queue. |
| [5.6. Quản trị Cấu hình SSM Parameter Store](5.6-section/) | Lưu cấu hình ứng dụng và secret trong Parameter Store. |
| [5.7. Thiết lập Giám sát CloudWatch & SNS](5.7-section/) | Cấu hình log, metric, cảnh báo và thông báo qua email. |
| [5.8. Kiểm soát Chi phí với AWS Budgets ($200)](5.8-section/) | Thiết lập ngân sách dự án và thông báo chi phí. |
| [5.9. Thiết lập IAM Roles & S3 Artifact Bucket](5.9-section/) | Cấu hình quyền triển khai và bucket S3 private lưu release. |
| [5.10. Kiểm thử, Đo lường & Demo](5.10-section/) | Kiểm tra hạ tầng, kiểm thử luồng ứng dụng và chuẩn bị demo. |
| [5.11. Bằng chứng mạng và bảo mật nền tảng](5.11-section/) | Kiểm tra VPC, định tuyến và security group. |
| [5.12. EC2, EBS, Elastic IP và SSM Runtime](5.12-section/) | Kiểm tra EC2, lưu trữ, Elastic IP và Systems Manager. |
| [5.13. Domain, S3 và kiến trúc phân phối](5.13-section/) | Rà soát tên miền, S3 và kiến trúc phân phối. |
| [5.14. GitHub OIDC và bằng chứng CI/CD](5.14-section/) | Kiểm tra quyền GitHub OIDC và các lần chạy CI/CD. |
| [5.15. Xác thực và kiểm tra Cognito](5.15-section/) | Kiểm tra cấu hình Cognito và xác thực ứng dụng. |
| [5.16. Dọn dẹp tài nguyên](5.16-section/) | Dọn dẹp tài nguyên dự án sau buổi demo. |

## Kết quả hướng tới

Môi trường phục vụ frontend và API qua HTTPS, xử lý job AI bất đồng bộ và hỗ trợ luồng từ câu hỏi đã rà soát đến xuất đề đã được duyệt. Kiểm chứng kết quả bằng kiểm tra ứng dụng, log triển khai và chạy thử demo; các runbook đi kèm cung cấp bước thiết lập và xác minh.

**Bắt đầu từ [Tổng quan workshop](5.1-section/), sau đó thực hiện lần lượt các phần.**

Nguồn: [Repository AI Exam Maker](https://github.com/flwndyy/new-ai-exam-maker), [project context](https://github.com/flwndyy/new-ai-exam-maker/blob/9d96699742b008daa1546ee4e8d4fd033068653a/docs/context.md) và [runbook triển khai AWS](https://github.com/flwndyy/new-ai-exam-maker/blob/9d96699742b008daa1546ee4e8d4fd033068653a/docs/aws-runbook.md).

Các mục 5.2–5.10 và hình ảnh được sử dụng lại với sự cho phép từ [Workshop của Trần Gia Bảo](https://trangiabao2005.github.io/AWS-Workshop/5-workshop/).

Các mục 5.11–5.16 và hình ảnh được sử dụng lại với sự cho phép từ [Workshop của Hữu Phước](https://huuphuoc-nh.github.io/fcj-workshop-template/).
