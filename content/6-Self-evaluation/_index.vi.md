---
title: "Tự đánh giá"
weight: 6
chapter: false
pre: "<b>6. </b>"
---

## Sự tiến bộ của mình qua dự án AI Exam Maker

Chương trình First Cloud AI Journey giúp mình kết nối kiến thức lập trình, cơ sở dữ liệu và mạng ở trường với một dự án nhóm trên AWS. Khi làm **AI Exam Maker**, mình hiểu rõ hơn sự phụ thuộc giữa nghiệp vụ ứng dụng, danh tính người dùng, dữ liệu, triển khai và giám sát.

Phần mình tập trung là backend lõi và quy trình duyệt. Bên cạnh đó, mình dùng worklog, bài viết kỹ thuật và workshop để trình bày công việc của nhóm cùng lý do lựa chọn kiến trúc.

## Đóng góp và kiến thức tích lũy

| Nội dung | Công việc và bài học |
| --- | --- |
| Nền tảng dữ liệu | Tham gia xây dựng schema EF Core/PostgreSQL, migration, ràng buộc và seed bốn tổ, bốn môn, 82 chương. Mình học cách bảo vệ tính nhất quán ở cả code ứng dụng và database. |
| Xác thực | Làm việc với kiểm access token Cognito và tra cứu người dùng nội bộ. Kiểm tra đăng nhập bao gồm tài khoản hoạt động được truy cập và tài khoản bị khóa bị từ chối. |
| Quản trị người dùng | Làm các endpoint quản trị, đồng bộ Cognito và đối soát. Mình hiểu vì sao lỗi một phần, thao tác bù trừ và cập nhật đồng thời cần được xử lý cẩn thận. |
| Quy trình câu hỏi và đề thi | Hiểu sâu hơn về quyền theo tổ/chủ sở hữu, chặn tự duyệt, phiên bản đề và snapshot. Những quy tắc này giúp truy vết nội dung đã phê duyệt. |
| Review và tài liệu | Dựa vào phản hồi pull request, test và tài liệu dự án để kiểm tra hành vi và giải thích thay đổi. Cập nhật báo cáo theo phương án EC2/Nginx và S3/SSM của nhóm. |

Frontend, pipeline AI và vận hành AWS là công việc chung có thành viên phụ trách. Việc tìm hiểu các thành phần đó giúp mình tích hợp backend và trao đổi rõ hơn về các phần phụ thuộc.

## Những điểm mình làm tốt

Mình đã chú ý hơn đến việc kiểm tra hành vi ngoài trường hợp request thành công. Ví dụ, xác thực cần kiểm tài khoản bị khóa; đồng bộ người dùng cần đường phục hồi khi Cognito và PostgreSQL không hoàn tất cùng nhau; phiên bản đề cần snapshot ổn định sau khi gửi duyệt.

Mình cũng tiến bộ trong cách tiếp nhận phản hồi. Review về phân quyền, phạm vi transaction và tình huống lỗi giúp mình biết mô tả vấn đề cụ thể, sửa đúng phần và kiểm tra kết quả. Viết báo cáo giúp mình phân biệt mã nguồn đã triển khai với bằng chứng hệ thống thực sự chạy trên AWS.

## Những điểm cần cải thiện

- **Chẩn đoán xuyên suốt hệ thống:** xác định lỗi qua Nginx, API, PostgreSQL, SQS và worker nhanh hơn.
- **Kiểm thử lỗi và đồng thời:** xây dựng tình huống thực tế cho timeout, retry, cập nhật xung đột và kết quả transaction chưa rõ.
- **Triển khai và phục hồi:** thực hành thêm kiểm tra release, rollback và khôi phục database.
- **Trình bày kỹ thuật:** giải thích kiến trúc và kết quả test rõ ràng bằng tiếng Việt lẫn tiếng Anh.
- **Lập kế hoạch:** nhận diện phần phụ thuộc sớm và ghi nhận tiến độ ngay trong lúc thực hiện.

## Kế hoạch tiếp theo

1. Hoàn thiện và ghi lại demo tích hợp từ đăng nhập đến rà soát câu hỏi, duyệt đề và xuất đề.
2. Kiểm tra các trường hợp bị từ chối quyền kỹ như luồng thành công, đặc biệt là tự duyệt và quyền xem đáp án.
3. Thực hành rollback và restore cùng nhóm, ghi lại kết quả.
4. Giữ mã nguồn, sơ đồ kiến trúc và báo cáo thống nhất sau mỗi thay đổi.
5. Tiếp tục học AWS, backend và kiểm thử tự động qua các công việc nhỏ có thể tái hiện.

## Đánh giá chung

Mình tự tin hơn khi làm nghiệp vụ backend, thiết kế dữ liệu và tích hợp danh tính AWS. Mình vẫn cần thêm kinh nghiệm vận hành một hệ thống hoàn chỉnh, nhất là khi xảy ra lỗi và cần phục hồi. Mục tiêu của mình là tạo ra thay đổi mà bản thân có thể giải thích, kiểm thử và cùng nhóm bảo trì.

Công việc liên quan: [repository AI Exam Maker](https://github.com/flwndyy/new-ai-exam-maker), [workshop](../5-workshop/) và [bài viết kỹ thuật](../3-blogsposted/).
