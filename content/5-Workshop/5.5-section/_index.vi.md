---
title: "Điện toán"
weight: 5
chapter: false
pre: "<b>5.5. </b>"

---

## Tính toán

### Mạng và máy chủ dự kiến

Quá trình triển khai được đề xuất sử dụng mạng con công khai cho một phiên bản EC2 và mạng con riêng cho Amazon RDS PostgreSQL. Nginx, API ASP.NET Core và .NET Worker là các quy trình riêng biệt trên máy chủ EC2. Điều này giúp tiết kiệm chi phí demo nhưng tạo ra một điểm lỗi điện toán duy nhất. Nhóm vẫn chưa lựa chọn giữa `t3.small` Và `t4g.small`; một phiên bản ARM yêu cầu phải khớp `linux-arm64` xây dựng.

| Thành phần | Kiểm tra thiết kế |
|---|---|
| EC2 | Đính kèm một ổ đĩa EBS nhỏ, một IP đàn hồi cho nguồn gốc được đặt tên và một hồ sơ phiên bản chỉ có các quyền quản trị SQS, Bedrock, Systems Manager và Cognito được yêu cầu. |
| Truy cập | Sử dụng Trình quản lý phiên của Trình quản lý hệ thống để quản trị. Giữ SSH đóng. Chỉ cho phép HTTPS gốc từ danh sách tiền tố được quản lý đối diện với nguồn gốc của CloudFront, tuân theo hạn mức của nhóm bảo mật. |
| Nguồn gốc API | Định cấu hình Nginx trên cổng 443 với chứng chỉ hợp lệ cho tên máy chủ gốc đã chọn. Chuyển tiếp yêu cầu tới API cục bộ và duy trì các tiêu đề chuyển tiếp một cách an toàn. |
| Cơ sở dữ liệu | Đặt RDS PostgreSQL vào các mạng con riêng tư. Nhóm bảo mật của nó chỉ chấp nhận các kết nối cơ sở dữ liệu từ nhóm bảo mật EC2. Kích hoạt tính năng sao lưu và xác minh khôi phục trước bản demo. |
| Quy trình | Chạy API và Worker dưới dạng dịch vụ có thể khởi động lại độc lập. Chỉ riêng một trang Nginx hoạt động tốt không chứng minh được API, nhân viên hoặc cơ sở dữ liệu hoạt động tốt. |

Thiết kế không sử dụng NAT Gateway. Trước khi triển khai, nhóm phải xác minh cách phiên bản tiếp cận API AWS mà nó cần và cách thực hiện cập nhật gói. Đường dẫn mạng đó là một quyết định thiết kế, không phải là kết quả được thử nghiệm trong kho lưu trữ.

**Bằng chứng cần bổ sung sau khi triển khai:** đã làm sạch sơ đồ VPC và nhóm bảo mật, loại và trạng thái phiên bản, kết nối SSM, phản hồi tình trạng API, trạng thái dịch vụ của nhân viên, kiểm tra kết nối RDS và bản ghi khôi phục thành công. Không xuất bản IP đàn hồi, ID tài khoản, khóa riêng của chứng chỉ hoặc thông tin xác thực cơ sở dữ liệu.
