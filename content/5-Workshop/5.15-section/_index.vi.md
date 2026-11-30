---
title: "Xác thực và kiểm tra Cognito"
weight: 15
chapter: false
pre: " <b> 5.15. </b> "
---

Ảnh cấu hình Cognito xác nhận trạng thái tại thời điểm chụp. Code và ảnh resource chưa đủ chứng minh đăng nhập production hiện tại; cần chạy phép thử trình duyệt trên domain cuối cùng.

## 1. User pool

Trong Cognito, kiểm tra `exammaker-dev-users` ở `ap-southeast-1`, feature plan đúng cấu hình dự án, email sign-in và self-registration bị tắt.

![Cognito user pool]({{< relurl "images/5-workshop/huuphuoc/5.15_1-cognito-user-pool.png" >}})

## 2. Group và quyền ứng dụng

Kiểm tra ba group `admin`, `head`, `teacher` cùng precedence theo script.

![Cognito groups]({{< relurl "images/5-workshop/huuphuoc/5.15_3-cognito-groups.png" >}})

Group Cognito không thay thế kiểm tra user nội bộ: tài khoản phải được đồng bộ vào DB và đang active; API còn kiểm tra role, tổ chuyên môn và quyền sở hữu. Kiểm thử tài khoản bị vô hiệu hóa và thao tác ngoài phạm vi quyền của từng vai trò.

## 3. Public SPA app client

Kiểm tra `exammaker-dev-spa` không có client secret, dùng Authorization Code + PKCE, các scope và thời hạn token theo runbook.

![Cognito app client]({{< relurl "images/5-workshop/huuphuoc/5.15_2-cognito-app-client.png" >}})

Đăng ký callback `https://app.khaothiai.xyz/auth/callback/` và logout URL theo domain triển khai thực tế. Giữ dấu `/` cuối phù hợp static export. Localhost callback chỉ phục vụ local test và không chứng minh production đã đăng nhập được. Script hỗ trợ cấu hình `APP_DOMAIN` để bổ sung URL HTTPS; kiểm tra giá trị thực tế trước khi chạy.

## 4. Nghiệm thu trên domain thật

1. Xác nhận `/api/v1/me` không token trả 401.
2. Đăng nhập bằng tài khoản test; xác nhận redirect quay về callback HTTPS và giao diện nhận đúng phiên đăng nhập.
3. Gọi `/api/v1/me` bằng access token; mong đợi 200 với tài khoản nội bộ active và thông tin đúng.
4. Kiểm tra quyền giáo viên/tổ trưởng/admin, trạng thái inactive và đăng xuất theo hướng dẫn xác thực.
5. Lưu ngày kiểm tra, release, kết quả và ảnh đã che token/dữ liệu nhạy cảm.

**Trạng thái bằng chứng:** lần chỉnh tài liệu này chưa có kết quả browser/API production mới để xác nhận các bước trên đã đạt. Cập nhật trạng thái khi có log/ảnh thực chạy; không suy ra production chỉ còn localhost từ một ảnh cấu hình cũ.

## Nguồn đối chiếu

- [infra/cognito/setup-cognito.sh](https://github.com/flwndyy/new-ai-exam-maker/blob/9d96699742b008daa1546ee4e8d4fd033068653a/infra/cognito/setup-cognito.sh)
- [docs/runbooks/cognito.md](https://github.com/flwndyy/new-ai-exam-maker/blob/9d96699742b008daa1546ee4e8d4fd033068653a/docs/runbooks/cognito.md)
- [docs/a3-auth.md](https://github.com/flwndyy/new-ai-exam-maker/blob/9d96699742b008daa1546ee4e8d4fd033068653a/docs/a3-auth.md)
