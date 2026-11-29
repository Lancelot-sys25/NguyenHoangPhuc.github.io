---
title: "CI/CD"
weight: 8
chapter: false
pre: "<b>5.8. </b>"

---

## CI/CD

Kế hoạch nhiệm vụ của kho lưu trữ đề xuất các Hành động GitHub để tích hợp và triển khai liên tục. Tại bản sửa đổi được xem xét cho hội thảo này, `.github/` chứa các mẫu quyền sở hữu và vấn đề nhưng không có quy trình xây dựng hoặc triển khai. Quy trình dưới đây là **thiết kế mục tiêu**.

### Kiểm tra yêu cầu kéo

Mọi thay đổi đều phải chạy mã nguồn, bản dựng và thử nghiệm giao diện người dùng hoặc phụ trợ có liên quan. Các bài kiểm tra quy tắc kinh doanh phải bao gồm các chuyển đổi trạng thái câu hỏi và bài kiểm tra, quyền của bộ phận và quyền sở hữu cũng như từ chối tự phê duyệt. Kiểm tra công nhân nên sử dụng bộ điều hợp Bedrock giả và cơ sở dữ liệu PostgreSQL thử nghiệm thực để kiểm tra các giao dịch và thông báo SQS trùng lặp. Việc vượt qua kiểm tra kho lưu trữ sẽ không chứng minh được ứng dụng hoạt động.

### Đường dẫn triển khai

| Thành phần | Đề xuất giao hàng | Kiểm tra trước khi hoàn thành |
|---|---|---|
| Giao diện người dùng | Xây dựng tính năng xuất tĩnh Next.js, đồng bộ hóa đầu ra với bộ chứa S3 riêng tư, sau đó vô hiệu hóa các đường dẫn CloudFront đã thay đổi. | Mở một số tuyến thông qua CloudFront và xác nhận API được gọi thông qua `/api/*`. |
| Phần phụ trợ | Xuất bản cho người được chọn `linux-x64` hoặc `linux-arm64` đích, đặt tạo phẩm vào thư mục phát hành đã được phiên bản hóa trên EC2, chuyển đổi `current` liên kết tượng trưng và khởi động lại API và dịch vụ công nhân. | Kiểm tra tình trạng, nhật ký, xử lý công việc và kết nối cơ sở dữ liệu. |
| Cơ sở dữ liệu | Chạy gói di chuyển EF Core trước khi chuyển mã ứng dụng. Thực hiện các thay đổi lược đồ tương thích ngược khi cần khôi phục. | Chụp ảnh chụp nhanh RDS thủ công trước khi di chuyển lớn và xác minh kết quả di chuyển. |

Kế hoạch yêu cầu GitHub OIDC cấp quyền truy cập triển khai mà không lưu trữ các khóa AWS tồn tại lâu dài trong kho lưu trữ bí mật. Cần thực hiện khôi phục: khôi phục tạo phẩm giao diện người dùng trước đó hoặc trỏ liên kết tượng trưng phụ trợ đến bản phát hành trước đó. Việc khôi phục mã ứng dụng không tự động đảo ngược quá trình di chuyển cơ sở dữ liệu.

**Bằng chứng cần bổ sung:** quy trình chạy thực tế, tóm tắt kiểm tra, hồ sơ triển khai, kết quả tình trạng và bài tập khôi phục. Những thứ này chưa tồn tại trong kho được xem xét.
