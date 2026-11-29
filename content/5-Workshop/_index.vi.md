---
title: "Workshop"
weight: 5
chapter: false
pre: "<b>5. </b>"
---

Workshop trình bày **AI Exam Maker trên AWS**, từ đăng nhập, sinh câu hỏi bất đồng bộ, rà soát và duyệt đến xuất bản đề, triển khai và vận hành. Phần [Tổng quan workshop](5.1-section/) đã được cập nhật theo sơ đồ kiến trúc của nhóm và [mã nguồn tại commit `6acd772`](https://github.com/flwndyy/new-ai-exam-maker/blob/6acd772e1a2206689afb78286a713ed7711c39e6).

**Trạng thái hiện tại:** Repo đã có frontend Next.js, API và worker .NET, test, script triển khai và runbook AWS. Kiến trúc hiện tại dùng Nginx trên EC2 để phục vụ frontend tĩnh và chuyển tiếp API; S3 lưu gói release cho CI/CD qua Systems Manager. Việc có mã nguồn không tự xác nhận toàn bộ demo đã chạy thành công trên AWS.

Ứng dụng bao gồm ngân hàng câu hỏi, ghép đề, snapshot phiên bản, duyệt theo vai trò và xuất riêng đề học sinh với đáp án. Tổ chức thi trực tuyến và tự động chấm bài học sinh nằm ngoài phạm vi.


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
