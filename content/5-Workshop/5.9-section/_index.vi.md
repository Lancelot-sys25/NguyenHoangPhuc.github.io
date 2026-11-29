---
title: "Kiểm thử và giám sát"
weight: 9
chapter: false
pre: "<b>5.9. </b>"
---

## Kiểm tra luồng ứng dụng

Chạy kịch bản sau bằng tài khoản demo:

1. Giáo viên đăng nhập và yêu cầu AI sinh câu hỏi.
2. Job hoàn tất, câu hỏi xuất hiện ở trạng thái nháp.
3. Giáo viên rà soát, sửa và gửi duyệt câu hỏi.
4. Một người khác có quyền phê duyệt câu hỏi.
5. Giáo viên gửi phiên bản đề dùng câu đã duyệt; thao tác gửi tạo snapshot.
6. Người có quyền duyệt phiên bản, quản trị viên publish.
7. Người dùng có quyền xuất riêng đề học sinh và đáp án.

Kiểm tra thêm chặn tự duyệt, quyền nội dung riêng, tài khoản bị khóa, câu nguồn chưa duyệt và rò rỉ đáp án. Test worker gồm message trùng, gián đoạn, retry và vượt quota.

## Kiểm thử tự động

Từ thư mục gốc repo dự án:

```powershell
dotnet test backend/ExamMaker.slnx -c Release -m:1
```

Test tích hợp database cần `A2_TEST_PG_ADMIN` trỏ tới PostgreSQL dùng cho kiểm thử, có quyền tạo database tạm. CI cung cấp PostgreSQL 16. Cấu hình thông tin kết nối local và lệnh frontend theo tài liệu thiết lập và workflow CI của dự án.

## Giám sát và phục hồi

| Tín hiệu | Nội dung kiểm tra |
| --- | --- |
| API | Phản hồi 5xx, log ứng dụng và độ trễ khi demo. |
| Worker và SQS | Heartbeat, lease hết hạn, tuổi message và số message trong DLQ. |
| EC2/EBS | Tải CPU, trạng thái service và I/O bị đình trệ. |
| RDS | Dung lượng còn trống, số kết nối, sao lưu và thử khôi phục. |
| Triển khai | Commit/release ID, kết quả workflow và hành vi rollback. |

Runbook CloudWatch có script thiết lập/xác minh, cấu hình giữ log bảy ngày và cảnh báo qua SNS. Xác nhận subscription và thử alarm bằng sự kiện có kiểm soát. Thực hiện restore drill RDS theo runbook, ghi lại kết quả.

Dự toán 200 USD có phần dự phòng. Cảnh báo Budgets bổ sung cho quota lượt/token trong ứng dụng, không tự dừng chi tiêu. Ghi kết quả test và triển khai đã quan sát kèm ngày thực hiện, thay vì suy ra từ việc có mã nguồn.

Tham khảo: [kiểm tra CI](https://github.com/flwndyy/new-ai-exam-maker/blob/6acd772e1a2206689afb78286a713ed7711c39e6/.github/workflows/ci.yml), [CloudWatch](https://github.com/flwndyy/new-ai-exam-maker/blob/6acd772e1a2206689afb78286a713ed7711c39e6/docs/runbooks/cloudwatch.md), [RDS restore drill](https://github.com/flwndyy/new-ai-exam-maker/blob/6acd772e1a2206689afb78286a713ed7711c39e6/infra/rds/restore-drill.sh).
