---
title: "HTTPS và phân quyền"
weight: 7
chapter: false
pre: "<b>5.7. </b>"
---

## HTTPS qua Nginx

DNS ứng dụng trỏ về Elastic IP của EC2. Nginx kết thúc TLS bằng chứng chỉ Let's Encrypt và trực tiếp phục vụ frontend tĩnh. Cổng 80 xử lý HTTP-01 challenge để cấp/gia hạn chứng chỉ, các truy cập khác được chuyển sang HTTPS.

| Đường dẫn | Cách xử lý |
| --- | --- |
| `/api/*` | Chuyển tới API loopback cổng 5000, giữ nguyên prefix API và trả `Cache-Control: no-store`. |
| `/_next/static/*` | Phục vụ asset có hash với cache dài hạn, immutable. |
| HTML và file tĩnh khác | Cache ngắn; xử lý đường dẫn static export và trả 404 nếu tài nguyên không có. |
| `/.well-known/acme-challenge/*` qua HTTP | Phục vụ challenge phục vụ cấp và gia hạn chứng chỉ. |

Nginx thêm các header HSTS, `nosniff`, referrer và frame-ancestors. Nginx ghi đè `X-Forwarded-For`; API chỉ tin proxy loopback. Web và API dùng chung tên miền.

## Danh tính và quyền nội dung

Cognito xử lý Authorization Code + PKCE. API kiểm access token và lấy trạng thái hoạt động, vai trò, tổ chuyên môn từ PostgreSQL. Quản trị viên cấp tài khoản; tính năng tự đăng ký được tắt.

Giáo viên quản lý nội dung của mình. Tổ trưởng cùng tổ hoặc quản trị viên duyệt câu hỏi và phiên bản đề đã gửi; hệ thống chặn tự duyệt. Chỉ quản trị viên được publish phiên bản đề đã được phê duyệt.

Đề học sinh không chứa đáp án và lời giải. Endpoint đáp án kiểm quyền riêng. Phiên bản đã gửi dùng snapshot để thay đổi câu nguồn về sau không làm đổi nội dung đề đã đóng băng.

## Cấu hình và kiểm tra

EC2 dùng IAM role; workflow triển khai dùng OIDC. Secret nằm trong Parameter Store, các giá trị SecureString được bảo vệ qua quyền KMS.

Kiểm tra chuyển hướng HTTP, gia hạn chứng chỉ, token thiếu/hết hạn, giới hạn theo tổ, chặn tự duyệt, cache header API và tách biệt đáp án. Dùng cấu hình Nginx hiện tại thay cho cấu hình origin CloudFront cũ.

Tham khảo: [runbook HTTPS](https://github.com/flwndyy/new-ai-exam-maker/blob/6acd772e1a2206689afb78286a713ed7711c39e6/docs/aws-o4-domain-https.md), [mẫu Nginx](https://github.com/flwndyy/new-ai-exam-maker/blob/6acd772e1a2206689afb78286a713ed7711c39e6/infra/nginx/exammaker.conf.example), [xác thực](https://github.com/flwndyy/new-ai-exam-maker/blob/6acd772e1a2206689afb78286a713ed7711c39e6/docs/a3-auth.md).
