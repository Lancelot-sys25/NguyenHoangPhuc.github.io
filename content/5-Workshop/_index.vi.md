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
| [5.2. Công cụ và điều kiện AWS](5.2-section/) | Chuẩn bị công cụ phát triển, quyền AWS, tên miền và quyền gọi Bedrock. |
| [5.3. Kiến trúc AWS](5.3-section/) | Theo dõi luồng truy cập web, job AI, kết nối dữ liệu và triển khai. |
| [5.4. Trình tự triển khai](5.4-section/) | Dựng mạng và các dịch vụ phụ thuộc trước khi đưa ứng dụng lên EC2. |
| [5.5. EC2 và PostgreSQL](5.5-section/) | Cấu hình máy chủ ARM64, dịch vụ API/worker riêng và cơ sở dữ liệu private. |
| [5.6. Xử lý AI với SQS và Bedrock](5.6-section/) | Theo dõi hàng đợi, retry, lọc trùng và rà soát nội dung bởi giáo viên. |
| [5.7. HTTPS và phân quyền](5.7-section/) | Thiết lập HTTPS qua Nginx, đăng nhập Cognito và quyền xem/duyệt nội dung. |
| [5.8. CI/CD với S3 và SSM](5.8-section/) | Build release có phiên bản và triển khai qua S3 private cùng Systems Manager. |
| [5.9. Kiểm thử và giám sát](5.9-section/) | Kiểm tra nghiệp vụ đề thi, phân quyền, cảnh báo và khả năng khôi phục. |
| [5.10. Dọn dẹp tài nguyên](5.10-section/) | Giữ các bản sao lưu cần thiết và dọn tài nguyên sau khi kết thúc demo. |

## Kết quả hướng tới

Môi trường phục vụ frontend và API qua HTTPS, xử lý job AI bất đồng bộ và hỗ trợ luồng từ câu hỏi đã rà soát đến xuất đề đã được duyệt. Kiểm chứng kết quả bằng kiểm tra ứng dụng, log triển khai và chạy thử demo; các runbook đi kèm cung cấp bước thiết lập và xác minh.

**Bắt đầu từ [Tổng quan workshop](5.1-section/), sau đó thực hiện lần lượt các phần.**

Nguồn: [Repository AI Exam Maker](https://github.com/flwndyy/new-ai-exam-maker), [project context](https://github.com/flwndyy/new-ai-exam-maker/blob/6acd772e1a2206689afb78286a713ed7711c39e6/docs/context.md) và [runbook triển khai AWS](https://github.com/flwndyy/new-ai-exam-maker/blob/6acd772e1a2206689afb78286a713ed7711c39e6/docs/aws-runbook.md).
