---
title: "Kiến trúc"
weight: 3
chapter: false
pre: "<b>5.3. </b>"

---

## Ngành kiến ​​​​trúc

![Kiến trúc AI Exam Maker được đề xuất](/images/5-workshop/ai-exam-maker-architecture.svg)

*Kiến trúc được đề xuất từ ​​tài liệu thiết kế của nhóm. Đây không phải là sơ đồ các tài nguyên được triển khai.*

### Đường dẫn yêu cầu

| Con đường | Luồng kế hoạch |
|---|---|
| Trang web | Trình duyệt → CloudFront → nhóm S3 riêng tư thông qua kiểm soát truy cập gốc (OAC). Next.js được xuất tĩnh; mã phía trình duyệt gọi API. |
| API | Trình duyệt → CloudFront `/api/*` hành vi → Nguồn gốc HTTPS Nginx trên EC2 → API ASP.NET Core → RDS PostgreSQL riêng tư. Bộ nhớ đệm API bị tắt. |
| Xác thực | Trình duyệt đăng nhập bằng Amazon Cognito bằng Mã ủy quyền với PKCE. API xác thực mã thông báo, sau đó đọc vai trò, bộ phận và trạng thái hoạt động của người dùng từ PostgreSQL. |
| Thế hệ AI | API → Hàng đợi công việc SQS → Nhân viên .NET trên EC2 → Amazon Bedrock → Câu hỏi nháp trong PostgreSQL. Thư không thành công có thể rơi vào hàng đợi thư chết. |
| Hoạt động | Hồ sơ phiên bản EC2 cấp quyền truy cập AWS hạn chế; Cửa hàng tham số giữ cấu hình; CloudWatch nhận nhật ký, số liệu và cảnh báo. |

Đường cơ sở được đề xuất đặt API và trình xử lý trên cùng một phiên bản EC2 và RDS trong một mạng con riêng tư. Nó cố tình bỏ qua Cân bằng tải ứng dụng, Cổng NAT và Multi-AZ để duy trì trong ngân sách demo. Điều đó khiến cho một phiên bản và một cơ sở dữ liệu duy nhất có khả năng xảy ra lỗi tại Vùng sẵn sàng, do đó, thiết kế phải được đánh giá lại trước khi sử dụng sản xuất.

Xuất tĩnh có nghĩa là giao diện người dùng không thể phụ thuộc vào các tính năng của Next.js yêu cầu máy chủ Next.js đang chạy, chẳng hạn như Hành động của Máy chủ. Dữ liệu kinh doanh động đến từ API .NET.

**Kiểm tra kiến ​​trúc:** xác minh rằng các trang tĩnh đang tải, `/api/*` đạt đến nguồn gốc dự định qua HTTPS mà không lưu vào bộ nhớ đệm các phản hồi riêng tư và không thể truy cập cơ sở dữ liệu từ internet công cộng. Sơ đồ và kiểm tra là mục tiêu, không phải kết quả kiểm tra đã hoàn thành.
