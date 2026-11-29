---
title: "Workshop"
weight: 5
chapter: false
pre: "<b>5. </b>"

---

Hội thảo này ghi lại **quá trình triển khai AI Exam Maker được đề xuất trên AWS**, dựa trên ý kiến ​​của nhóm [bối cảnh dự án](https://github.com/flwndyy/new-ai-exam-maker/blob/d042e91/docs/context.md) Và [kế hoạch nhiệm vụ](https://github.com/flwndyy/new-ai-exam-maker/blob/d042e91/docs/tasks.md). Nó đi theo con đường từ trình duyệt của giáo viên đến tạo câu hỏi, đánh giá con người, xuất bản bài kiểm tra, giám sát và dọn dẹp.

**Trạng thái dự án:** Tại bản sửa đổi kho lưu trữ được xem xét tại đây, `frontend/`, `backend/`, Và `infra/` không chứa ứng dụng hoặc triển khai cơ sở hạ tầng. Các trang bên dưới là hướng dẫn thiết kế và xác minh. Họ không khẳng định rằng môi trường AWS, đường dẫn CI/CD hoặc bản demo toàn diện đã chạy.

MVP đã lên kế hoạch bao gồm các câu hỏi trắc nghiệm một câu trả lời, ngân hàng câu hỏi đã được phê duyệt, các phiên bản bài kiểm tra và ảnh chụp nhanh, đánh giá dựa trên vai trò và xuất riêng biệt học sinh và đáp án. Tải lên tài liệu và RAG, tạo bản thiết kế bài kiểm tra tự động, nhiều phiên bản được xáo trộn và xuất DOCX là công việc sau này. Hệ thống không chạy bài thi trực tuyến hoặc chấm điểm bài nộp của học sinh.

## Nội dung workshop

1. [Tổng quan hội thảo](5.1-section/)
2. [Điều kiện tiên quyết](5.2-section/)
3. [Kiến trúc](5.3-section/)
4. [Các bước thực hiện](5.4-section/)
5. [Điện toán](5.5-section/)
6. [Xử lý không đồng bộ](5.6-section/)
7. [CDN và bảo mật](5.7-section/)
8. [CI/CD](5.8-section/)
9. [Kiểm tra và vận hành](5.9-section/)
10. [Dọn dẹp tài nguyên](5.10-section/)
