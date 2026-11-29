---
title: "Các bước thực hiện"
weight: 4
chapter: false
pre: "<b>5.4. </b>"

---

## Các bước thực hiện

Kế hoạch nhiệm vụ của nhóm chia việc triển khai thành các nền tảng, thiết lập nền tảng, tính năng và xác thực bản demo. Trình tự bên dưới ghi lại các phần phụ thuộc mà không tuyên bố rằng các bước này đã được hoàn thành.

| Sân khấu | Công việc theo kế hoạch | Bằng chứng cần nắm bắt |
|---|---|---|
| 1. Thống nhất hợp đồng | Xác nhận mô hình thực thể, chuyển đổi trạng thái câu hỏi và bài kiểm tra, ma trận vai trò, hợp đồng OpenAPI, Khu vực AWS, miền, mô hình và ước tính chi phí. | Đã xem xét ERD, hợp đồng API, quyết định về kiến ​​trúc và tính toán ngân sách. |
| 2. Chuẩn bị nền tảng AWS | Định cấu hình Cognito, VPC, nhóm bảo mật, EC2, RDS riêng, SQS và DLQ, Lưu trữ tham số, CloudFront và S3. | Ảnh chụp màn hình cấu hình hoặc đầu ra IaC đã được vệ sinh; không có ID tài khoản, bí mật hoặc dữ liệu người dùng thực. |
| 3. Xây dựng ứng dụng | Thêm API .NET và trình chạy, di chuyển PostgreSQL, giao diện tĩnh Next.js, giao diện người dùng trạng thái công việc, đánh giá câu hỏi, phiên bản bài kiểm tra và xuất. | Bản dựng cục bộ đang hoạt động, kết quả di chuyển, thử nghiệm hợp đồng API và thử nghiệm cấp tính năng. |
| 4. Kết nối và triển khai | Sử dụng CI/CD để xuất bản nội dung giao diện người dùng và các bản phát hành phụ trợ được phiên bản; định cấu hình HTTPS, kiểm tra tình trạng và khôi phục. | Bản ghi triển khai, các tuyến HTTPS có thể truy cập và kiểm tra tình trạng thành công. |
| 5. Xác minh luồng demo | Chạy giáo viên → Bản nháp AI → đánh giá → câu hỏi đã được phê duyệt → gửi ảnh chụp nhanh bài kiểm tra → phê duyệt → xuất bản → xuất riêng. | Nhật ký kiểm tra ghi ngày tháng với các kết quả thực tế và dự kiến, bao gồm cả các trường hợp cấp phép tiêu cực. |

Nhóm nên hoàn thành hợp đồng ERD và API trước khi xây dựng các tính năng phụ thuộc. Cognito là cần thiết cho luồng đăng nhập thực sự; RDS và SQS là cần thiết cho quy trình AI tích hợp. Các thử nghiệm cục bộ có thể sử dụng phiên bản PostgreSQL cục bộ thực và bộ điều hợp Bedrock giả mà không phải tiêu tốn tín dụng demo.

**Quy tắc ghi tài liệu:** sau mỗi giai đoạn, hãy thêm lệnh thực tế, cấu hình, ngày tháng và kết quả đã được vệ sinh vào hội thảo. Đừng xử lý một nhiệm vụ chưa được kiểm tra trong `docs/tasks.md` làm bằng chứng cho thấy một dịch vụ đang chạy.
