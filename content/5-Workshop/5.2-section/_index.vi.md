---
title: "Điều kiện tiên quyết"
weight: 2
chapter: false
pre: "<b>5.2. </b>"

---

## Điều kiện tiên quyết

Hoàn thành các quyết định này trước khi tạo tài nguyên đám mây. các [bối cảnh dự án](https://github.com/flwndyy/new-ai-exam-maker/blob/d042e91/docs/context.md) để lại một số giá trị AWS mở để nhóm xác nhận.

| Khu vực | Quyết định hoặc quyền truy cập bắt buộc |
|---|---|
| AWS | Một tài khoản có quyền tạo các dịch vụ theo kế hoạch, Khu vực được chọn và cách theo dõi chi tiêu. Không đưa ID tài khoản hoặc khóa vào báo cáo này. |
| Ngân sách | Ước tính mức sử dụng EC2, EBS, IPv4 công cộng, RDS, bộ lưu trữ, CloudFront, S3, SQS, CloudWatch, miền và Bedrock trong thời gian chạy dự kiến. Giữ chỗ cho lần thử lại và dự trữ. |
| Tên miền và TLS | Chọn tên cho ứng dụng CloudFront và nguồn gốc API EC2; quyết định cách thức cấp và gia hạn giấy chứng nhận xuất xứ. |
| trí tuệ nhân tạo | Chọn mô hình và Khu vực Bedrock, xác nhận quyền truy cập, đồng thời đặt hạn ngạch cũng như giới hạn mã thông báo cho mỗi người dùng và toàn bộ dự án. |
| Tính toán | Chọn `t3.small` hoặc `t4g.small`; cái sau yêu cầu bản dựng ARM tương thích. Quyết định xem cơ sở hạ tầng sẽ được tạo bằng công cụ IaC hay sổ tay hướng dẫn được ghi lại. |
| Phát triển | Ghim các chuỗi công cụ .NET 10 và giao diện người dùng, đồng ý với hợp đồng ERD và OpenAPI, đồng thời chỉ sử dụng dữ liệu demo tổng hợp. |

Kho lưu trữ lên kế hoạch cho các nhóm Cognito `teacher`, `head`, Và `admin`. Tự đăng ký bị vô hiệu hóa. Do đó, quản trị viên đầu tiên cần có quy trình khởi động một lần được kiểm soát. Cấu hình phiên bản EC2 phải cung cấp quyền AWS; không nên đặt các khóa truy cập tồn tại lâu dài trên phiên bản.

**Sẵn sàng tiếp tục khi:** nhóm đã ghi lại Khu vực, miền, mô hình, kiến ​​trúc phiên bản, ước tính chi phí, ranh giới quyền và phương pháp triển khai đã chọn. Kho lưu trữ chưa cung cấp các lệnh thiết lập đã được thử nghiệm, vì vậy trang này không cố ý phát minh ra chúng.
