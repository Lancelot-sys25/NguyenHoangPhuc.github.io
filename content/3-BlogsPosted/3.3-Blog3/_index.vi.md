---
title: "Blog 3: Khi CloudFront chưa thể sử dụng"
weight: 3
chapter: false
pre: "<b>3.3. </b>"
---

# Khi CloudFront chưa thể sử dụng: Phương án thay thế bằng S3, SSM và EC2

CloudFront thường được dùng để phân phối frontend tĩnh nhanh và ổn định. Tuy nhiên, có lúc dịch vụ chưa sẵn sàng do quyền truy cập, cấu hình DNS và HTTPS, giới hạn tài khoản hoặc yêu cầu kiểm thử gấp. Khi đó, có thể triển khai frontend theo luồng:

**GitHub Actions → Amazon S3 → AWS Systems Manager → Amazon EC2 → Nginx → người dùng**

S3 lưu các gói phát hành theo phiên bản. EC2 tải gói cần triển khai và phục vụ website qua Nginx, thay vì là nơi duy nhất giữ mã nguồn và bản build.

![Sơ đồ phương án triển khai frontend khi chưa sử dụng CloudFront: GitHub Actions, S3, Systems Manager, EC2 và HTTPS](/images/3-blogsposted/cloudfront-fallback/architecture.jpg)

*Hình 1. Luồng build, lưu artifact và triển khai frontend bằng S3, Systems Manager và EC2. HTTPS cần được cấu hình tại điểm nhận lưu lượng người dùng.*

## 1. Vì sao cần phương án thay thế?

CloudFront có edge caching, giúp giảm độ trễ và tải lên origin. Dù vậy, việc đưa CloudFront vào một môi trường mới có thể chậm lại khi:

- Chưa có quyền tạo hoặc cập nhật distribution.
- DNS hoặc chứng chỉ HTTPS chưa hoàn tất.
- Quyền truy cập giữa CloudFront và S3 chưa được cấu hình xong.
- Cần một phương án chạy thử nhanh trong phạm vi ngân sách hoặc giới hạn tài khoản hiện tại.

EC2 và Nginx có thể là phương án trung gian. Frontend vẫn được build tự động, truy cập bằng HTTPS khi đã cấu hình chứng chỉ và có thể quay lại phiên bản trước nếu lần triển khai mới gặp lỗi.

## 2. Vai trò của từng thành phần

| Thành phần | Vai trò |
|---|---|
| GitHub Actions | Build frontend và tạo gói phát hành. |
| Amazon S3 | Lưu artifact riêng cho từng release trong bucket riêng tư. |
| GitHub OIDC và IAM | Cấp quyền AWS tạm thời cho workflow, không dùng access key dài hạn. |
| AWS Systems Manager Run Command | Gửi lệnh triển khai đến EC2 mà không cần mở SSH cho GitHub Actions. |
| EC2 và IAM instance profile | Tải artifact từ S3, kiểm tra, giải nén và kích hoạt release. |
| Nginx | Phục vụ HTML, CSS và JavaScript từ release hiện hành. |
| Symlink `current` | Trỏ đến thư mục release đang được phục vụ. |

Người dùng cuối không cần truy cập bucket S3. EC2 chỉ cần quyền đọc đúng prefix chứa artifact. Nếu EC2 ở private subnet, cần thêm một điểm vào công khai phù hợp, chẳng hạn load balancer hoặc reverse proxy, để người dùng truy cập website; Systems Manager chỉ giải quyết đường quản trị và triển khai.

## 3. Quy trình triển khai frontend

**Bước 1 — Build.** GitHub Actions cài dependency và chạy lệnh build để tạo thư mục frontend tĩnh, chẳng hạn `out/`.

**Bước 2 — Đóng gói.** Đóng gói thư mục output thành `frontend.tar.gz` và tạo file `frontend.tar.gz.sha256`. Checksum giúp EC2 phát hiện gói bị thiếu hoặc thay đổi trong quá trình truyền.

**Bước 3 — Lưu trên S3.** Upload hai file dưới một release ID duy nhất:

```text
frontend/releases/<release-id>/frontend.tar.gz
frontend/releases/<release-id>/frontend.tar.gz.sha256
```

Release ID có thể kết hợp commit SHA, GitHub Run ID và Run Attempt để các lần chạy lại không ghi đè nhau.

**Bước 4 — Gọi Systems Manager.** Workflow nhận quyền tạm thời qua GitHub OIDC, sau đó dùng Run Command gửi lệnh đến đúng EC2. Không cần lưu access key dài hạn trong GitHub hoặc mở cổng SSH từ Internet.

**Bước 5 — Kích hoạt trên EC2.** Script triển khai tải hai file từ S3, chạy `sha256sum -c`, giải nén vào thư mục release mới và cấp quyền đọc cho Nginx. Sau khi kiểm tra đầy đủ nội dung, script tạo `current.next`, đổi symlink `current`, kiểm tra cấu hình Nginx, reload dịch vụ và thử tải trang chủ cùng một file JavaScript hoặc CSS. Nếu ứng dụng dùng Next.js static export, nên kiểm tra thêm asset trong `_next/`.

## 4. Vì sao dùng symlink `current`?

Giải nén đè trực tiếp lên thư mục đang phục vụ có thể khiến người dùng tải phải một phiên bản chưa hoàn chỉnh. Thay vào đó, mỗi lần triển khai có một thư mục riêng:

```text
releases/release-1/
releases/release-2/
releases/release-3/
current -> releases/release-3/
```

Nginx luôn phục vụ từ `current`. Chỉ đổi symlink sau khi release mới đã được tải, kiểm tra và chuẩn bị xong. Nếu kiểm tra sau khi đổi thất bại, trỏ `current` về release trước, reload Nginx và kiểm tra lại. Không xóa release đang được `current` sử dụng.

## 5. Quản trị EC2 bằng Systems Manager

Systems Manager cho phép gửi lệnh đến EC2 mà không cần SSH key hoặc mở inbound port 22. EC2 cần có SSM Agent đang chạy, IAM instance profile phù hợp và kết nối outbound HTTPS tới các endpoint Systems Manager. Máy cũng cần quyền đọc artifact từ S3.

Với private subnet, có thể dùng NAT hoặc các VPC endpoint cần thiết cho Systems Manager và S3 theo thiết kế mạng. Kiểm tra máy ở trạng thái *Online* trong Systems Manager trước khi gửi lệnh. [Tài liệu AWS về VPC endpoint cho Systems Manager](https://docs.aws.amazon.com/systems-manager/latest/userguide/setup-create-vpc.html) mô tả các endpoint và yêu cầu kết nối.

## 6. Bảo mật bằng GitHub OIDC

GitHub Actions có thể dùng OIDC để nhận AWS credentials tạm thời. IAM trust policy cần giới hạn đúng repository và nhánh hoặc environment được phép triển khai; quyền của role chỉ nên bao gồm prefix S3 dùng cho release và mục tiêu Systems Manager cần thiết. Trên GitHub, có thể giới hạn thêm workflow và môi trường triển khai.

Cách này tránh lưu access key dài hạn trong repository. [Hướng dẫn OIDC với AWS của GitHub](https://docs.github.com/en/actions/how-tos/secure-your-work/security-harden-deployments/oidc-in-aws) giải thích cách cấu hình role và trust policy.

## 7. Các lỗi thường gặp

| Hiện tượng | Điều cần kiểm tra |
|---|---|
| CSS hoặc JavaScript trả về 404 | Thư mục `_next/` hay asset khác có trong artifact không; Nginx có trỏ đúng `current` không; Nginx có quyền đọc không. |
| Checksum không khớp | Tên file trong `.sha256`, nội dung archive và release ID có cùng một lần build không. |
| Run Command không đến EC2 | Trạng thái *Online*, SSM Agent, instance profile và kết nối đến endpoint Systems Manager. |
| `AssumeRoleWithWebIdentity` thất bại | OIDC audience, repository, nhánh/environment và điều kiện trong IAM trust policy. |

## 8. Rollback khi triển khai thất bại

Nếu lỗi xảy ra **trước** khi đổi symlink, giữ nguyên website hiện hành. Nếu lỗi xảy ra **sau** khi đổi, script phải xác định release cũ, trỏ `current` về release đó, reload Nginx và thử lại trang chủ cùng một asset. Giữ lại các release còn cần để rollback và dùng release ID duy nhất cho mỗi lần chạy.

## 9. Đánh đổi so với CloudFront

Phương án này dễ kiểm tra trực tiếp trên EC2, không cần CloudFront distribution, hỗ trợ triển khai tự động và rollback rõ ràng. GitHub Actions cũng không cần SSH vào máy.

Đổi lại, EC2 phải hoạt động liên tục; nhóm tự quản lý Nginx, HTTPS, log và hiệu năng. Khả năng chịu tải phụ thuộc vào tầng EC2 và không có edge caching toàn cầu như CloudFront. Vì thế, đây là **phương án fallback hoặc trung gian**. Khi CloudFront sẵn sàng, có thể bổ sung nó ở lớp phân phối mà vẫn giữ quy trình build và lưu release trên S3.

## 10. Checklist trước khi triển khai

- [ ] Bucket S3 riêng tư và EC2 chỉ có quyền đọc artifact cần thiết.
- [ ] IAM role cho GitHub OIDC được giới hạn đúng repository và nhánh hoặc environment.
- [ ] EC2 hiển thị *Online* trong Systems Manager.
- [ ] Nginx đọc được thư mục mà `current` trỏ tới.
- [ ] Archive và checksum thuộc cùng một release; release ID không trùng.
- [ ] Kiểm tra được trang chủ và ít nhất một asset sau deploy.
- [ ] Đã thử rollback trong môi trường an toàn.
- [ ] Đường truy cập HTTPS cho người dùng đã được cấu hình và kiểm tra.

## Kết luận

Khi CloudFront chưa thể sử dụng, S3, GitHub OIDC, Systems Manager, EC2 và Nginx vẫn tạo được một quy trình triển khai frontend có kiểm soát. S3 giữ artifact, GitHub Actions build và phát hành, OIDC cấp quyền tạm thời, Systems Manager điều khiển EC2, còn checksum và symlink bảo vệ lúc chuyển phiên bản. Đây là thiết kế thay thế để triển khai; các bước cần được kiểm thử trong môi trường thực tế trước khi dùng cho production.

### Tài liệu tham khảo

- [AWS: Uploading objects to Amazon S3](https://docs.aws.amazon.com/AmazonS3/latest/userguide/upload-objects.html)
- [AWS: Systems Manager Run Command](https://docs.aws.amazon.com/systems-manager/latest/userguide/run-command.html)
- [AWS: Configure instance permissions for Systems Manager](https://docs.aws.amazon.com/systems-manager/latest/userguide/setup-instance-permissions.html)
- [AWS: Create VPC endpoints for Systems Manager](https://docs.aws.amazon.com/systems-manager/latest/userguide/setup-create-vpc.html)
- [GitHub: Configuring OIDC in Amazon Web Services](https://docs.github.com/en/actions/how-tos/secure-your-work/security-harden-deployments/oidc-in-aws)
