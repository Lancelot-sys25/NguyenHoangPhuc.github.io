---
title: "Blog đã đăng"
weight: 3
chapter: false
pre: "<b>3. </b>"
---

Phần này tập hợp các bài viết kỹ thuật và cập nhật dự án trong thời gian thực tập: phân tích một thông báo của AWS, giới thiệu AI Exam Maker và phương án triển khai frontend khi chưa dùng CloudFront.

---

### [3.1. AWS Continuum: Từ phát hiện lỗ hổng đến các bản sửa lỗi được đề xuất](3.1-blog1/)

- **Nguồn gốc:** [Blog tin tức AWS, ngày 22 tháng 10 năm 2026](https://aws.amazon.com/blogs/aws/aws-continuum-for-code-vulnerabilities-is-now-generally-available/).
- **Tác giả của bài viết gốc:** Esra Kayabali, Kiến trúc sư giải pháp chính tại AWS.
- **Bài đăng cộng đồng:** [Nhóm nghiên cứu AWS trên Facebook](https://www.facebook.com/groups/awsstudygroupfcj/posts/2319591015472524/).
- **Tóm tắt:** Bài viết này giải thích cách AWS Continuum kết hợp mã nguồn với bối cảnh cơ sở hạ tầng AWS để ưu tiên các lỗ hổng mã. Nó cung cấp bằng chứng về khả năng khai thác, đề xuất các bản sửa lỗi và đưa ra các yêu cầu kéo để các kỹ sư xem xét trước khi hợp nhất. Tôi cũng phân biệt những phát hiện đã được chứng minh thông qua phân tích tĩnh với các hoạt động khai thác được sao chép trong hộp cát biệt lập.

---

### [3.2. Giới thiệu AI Exam Maker](3.2-blog2/)

- **Chủ đề:** Tạo câu hỏi và quản lý bài kiểm tra với sự hỗ trợ của AI dành cho giáo viên trung học Việt Nam.
- **Tóm tắt:** Giới thiệu về kiến ​​trúc AWS được đề xuất, quy trình đánh giá con người, ảnh chụp nhanh phiên bản bài kiểm tra, tác vụ AI nền, kiểm soát truy cập và giới hạn chi phí. Bài viết phân biệt các tính năng được lên kế hoạch với việc thực hiện đã hoàn thành.

---

### [3.3. Khi CloudFront chưa thể sử dụng: Phương án thay thế bằng S3, SSM và EC2](3.3-blog3/)

- **Chủ đề:** Triển khai frontend tĩnh khi CloudFront chưa sẵn sàng.
- **Tóm tắt:** GitHub Actions build release, S3 lưu artifact, Systems Manager gửi lệnh đến EC2 và Nginx phục vụ phiên bản hiện hành. Bài viết trình bày quyền OIDC, kiểm tra checksum, rollback bằng symlink, các lỗi thường gặp và giới hạn của kiến trúc trung gian này.
