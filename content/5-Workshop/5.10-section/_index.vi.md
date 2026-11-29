---
title: "Dọn dẹp tài nguyên"
weight: 10
chapter: false
pre: "<b>5.10. </b>"
---

## Kết thúc môi trường demo

Checklist này dùng khi kết thúc demo dự án. Giữ các bản sao lưu và tài liệu nhóm cần trước khi dọn tài nguyên.

| Thứ tự | Công việc |
| --- | --- |
| 1. Lưu bằng chứng | Lưu release ID, kết quả demo, log cần thiết và các bản xuất đề cần giữ. |
| 2. Dừng hoạt động | Dừng yêu cầu sinh AI mới và các lượt triển khai; kiểm tra job đang chạy, SQS và DLQ. |
| 3. Bảo vệ dữ liệu | Giữ snapshot database cuối theo thống nhất; kiểm tra thời hạn lưu và yêu cầu khôi phục. |
| 4. Dọn máy chủ | Xóa EC2 demo khi không cần nữa; kiểm tra EBS rời và giải phóng Elastic IP không dùng. |
| 5. Dọn lưu trữ và dữ liệu | Xóa RDS demo và backup không cần giữ; dọn object/version release S3 theo chính sách lưu của nhóm. |
| 6. Dọn tích hợp | Kiểm tra phụ thuộc trước khi xóa hàng đợi, Cognito, tham số cấu hình, IAM role và tài nguyên giám sát không còn dùng. |
| 7. Kiểm tra chi phí | Đối chiếu danh sách tài nguyên và các cập nhật hóa đơn tiếp theo để phát hiện khoản phí còn lại. |

## Các tài nguyên cần rà soát

Kiến trúc hiện tại dùng EC2, EBS, Elastic IP, RDS, S3, SQS/DLQ, Cognito, Parameter Store, IAM, CloudWatch và SNS. Rà soát riêng custom KMS key hoặc tài nguyên thử nghiệm trước đó. CloudFront, ALB và NAT Gateway không thuộc thiết kế hiện tại; chỉ dọn tài nguyên cũ nếu chúng thực sự tồn tại và thuộc dự án này.

Dừng máy chỉ là tạm thời. RDS có thể tự khởi động sau bảy ngày dừng; lưu trữ, snapshot và IPv4 công khai vẫn có thể phát sinh phí. Xóa mã nguồn ứng dụng không xóa tài nguyên AWS.

## Ghi nhận hoàn tất

Ghi rõ tài nguyên đã giữ/xóa, ngày thực hiện và quyết định sao lưu. Kiểm tra tài nguyên dùng chung vẫn phục vụ các dự án khác, đồng thời lưu bằng chứng không chứa secret.

Tham khảo: [hướng dẫn dọn AWS](https://github.com/flwndyy/new-ai-exam-maker/blob/6acd772e1a2206689afb78286a713ed7711c39e6/docs/aws-runbook.md), [kiểm soát ngân sách](https://github.com/flwndyy/new-ai-exam-maker/blob/6acd772e1a2206689afb78286a713ed7711c39e6/docs/runbooks/budgets.md), [runbook RDS](https://github.com/flwndyy/new-ai-exam-maker/blob/6acd772e1a2206689afb78286a713ed7711c39e6/docs/runbooks/rds.md).
