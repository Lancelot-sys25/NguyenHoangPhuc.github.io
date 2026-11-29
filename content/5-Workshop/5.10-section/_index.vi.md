---
title: "Dọn dẹp tài nguyên"
weight: 10
chapter: false
pre: "<b>5.10. </b>"

---

## Dọn dẹp tài nguyên

Đây là **danh sách kiểm tra dọn dẹp sau bản demo đã được lên kế hoạch**, không phải bản ghi cho thấy tài nguyên đã bị xóa. Kiểm tra tài khoản và Khu vực trước mỗi thay đổi và giữ lại mọi bản sao lưu mà nhóm đã quyết định giữ lại một cách rõ ràng.

1. Ghi lại kết quả demo cuối cùng và xuất bằng chứng đã được làm sạch cần thiết cho báo cáo.
2. Dừng việc tạo AI và xác nhận rằng không có công việc nào vẫn đang chạy hoặc đang chờ xem xét. Kiểm tra hàng đợi SQS và DLQ trước khi loại bỏ chúng.
3. Bảo toàn ảnh chụp nhanh cơ sở dữ liệu cần thiết, xác minh quyết định lưu giữ, sau đó xóa phiên bản RDS demo và các ảnh chụp nhanh không sử dụng theo quyết định đó.
4. Xóa các thành phần lạ của bản phát hành phụ trợ và phiên bản EC2 sau khi thu thập nhật ký và bằng chứng cấu hình. Kiểm tra các ổ đĩa EBS đã tách rời và IP đàn hồi không còn được đính kèm.
5. Xóa các tài nguyên CloudFront, S3, DNS và chứng chỉ chỉ dành cho bản demo, sau khi xác nhận trang web không còn cần thiết nữa. Làm trống một nhóm trước khi xóa nó và kiểm tra các phiên bản đối tượng nếu phiên bản đã được bật.
6. Xem lại các giá trị Cognito, Parameter Store, vai trò IAM, nhóm nhật ký và cảnh báo CloudWatch cũng như thông báo Ngân sách AWS. Xóa các mục chỉ dùng thử sau khi xác nhận không có dự án nào khác sử dụng chúng.
7. Kiểm tra lại báo cáo thanh toán và chi phí trong những ngày tiếp theo; việc xóa tài nguyên và cập nhật thanh toán có thể xuất hiện vào những thời điểm khác nhau.

**Bằng chứng dọn dẹp:** bản kiểm kê ghi ngày trước và sau khi dọn dẹp, có Khu vực và loại tài nguyên nhưng không có ID tài khoản, địa chỉ IP thực, bí mật hoặc dữ liệu cá nhân. Kho lưu trữ hiện không cung cấp kho lưu trữ AWS nên trang này không thể xác nhận rằng việc dọn dẹp đã diễn ra.
