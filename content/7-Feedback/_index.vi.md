---
title: "Phản hồi và đề xuất"
weight: 7
chapter: false
pre: "<b>7. </b>"
---

## Cảm nhận về chương trình

First Cloud AI Journey cho mình cơ hội học AWS qua các bài thực hành và áp dụng vào **AI Exam Maker**. Dự án kết nối công việc backend với xác thực, cơ sở dữ liệu, xử lý AI bất đồng bộ và triển khai trên cloud.

Là sinh viên Kỹ thuật phần mềm tại FPT University, mình thấy phần kết nối giữa code ứng dụng và hạ tầng đặc biệt hữu ích. Một tính năng không chỉ cần endpoint chạy được mà còn cần phân quyền, cấu hình, dữ liệu nhất quán, giám sát và quy trình triển khai.

## Những điểm mình đánh giá cao

### Học qua dự án chung

Dự án giúp mình hiểu vai trò dịch vụ trong ngữ cảnh cụ thể: Cognito hỗ trợ đăng nhập, PostgreSQL lưu dữ liệu, SQS tách job AI khỏi HTTP request và Bedrock sinh nội dung nháp. EC2/Nginx phục vụ ứng dụng, còn S3 và Systems Manager hỗ trợ chuyển giao release.

Giới hạn ngân sách và dịch vụ cũng làm các đánh đổi kiến trúc trở nên rõ ràng. Phương án hiện tại dùng một EC2 và RDS Single-AZ, lưu release trên S3 private và triển khai qua SSM. Qua đó, mình học cách xem xét chi phí, tính sẵn sàng và công sức vận hành cùng nhau.

### Phản hồi kỹ thuật và làm việc nhóm

Code review giúp mình nhìn xa hơn trường hợp chạy thành công. Các trao đổi về phân quyền, tự duyệt, ràng buộc dữ liệu và đồng bộ Cognito cho thấy một quy tắc nhỏ có thể ảnh hưởng đến bảo mật và độ tin cậy của cả ứng dụng.

Làm việc giữa backend, frontend và vận hành cũng cho mình thấy tầm quan trọng của hợp đồng API chung, phân công rõ ràng và thông báo sớm khi bị chặn. Mình đánh giá cao những hướng dẫn và phản hồi giải thích được lý do cần thay đổi.

## Đề xuất cho các khóa tiếp theo

| Đề xuất | Lợi ích mong đợi |
| --- | --- |
| Có checklist sẵn sàng môi trường từ đầu | Làm rõ quyền IAM, khả năng dùng Bedrock, tên miền và quota trước khi bắt đầu công việc phụ thuộc. |
| Có mốc tích hợp giữa dự án | Phát hiện sớm lệch cấu hình đăng nhập, hợp đồng API và triển khai trước buổi demo cuối. |
| Bổ sung bài thực hành lỗi và phục hồi | Thử giao lại message, triển khai lỗi một phần, restore database và rollback với kết quả mong đợi rõ ràng. |
| Dùng mẫu ghi nhận bằng chứng chung | Ghi thống nhất commit nguồn, lệnh, kết quả mong đợi và kết quả thực tế. |
| Tổ chức các buổi review kiến trúc ngắn | Giúp nhóm giải thích quyết định về chi phí, bảo mật, độ tin cậy và vận hành. |
| Có phần luyện trình bày kỹ thuật | Tạo cơ hội giải thích sơ đồ, một lỗi đã sửa và kết quả kiểm thử bằng tiếng Anh. |

Các đề xuất này xuất phát từ những phụ thuộc và khó khăn tích hợp khi làm AI Exam Maker, nhằm giúp quá trình học dễ theo dõi hơn và kết quả cuối dễ đánh giá hơn.

## Cách mình áp dụng sau chương trình

Mình muốn tiếp tục cải thiện kiểm thử backend, tích hợp AWS và kiểm tra release. Mình sẽ ghi tài liệu gần thời điểm thực hiện hơn, báo sớm các vấn đề đang bị chặn và dùng kiểm tra có thể tái hiện để hỗ trợ nhận định kỹ thuật.

Cảm ơn mentor, trợ giảng, ban tổ chức và các thành viên trong nhóm đã hỗ trợ quá trình học. Mình mong có thể áp dụng kinh nghiệm này vào các dự án tiếp theo và tiếp tục phát triển kỹ năng cloud cùng kỹ thuật phần mềm.
