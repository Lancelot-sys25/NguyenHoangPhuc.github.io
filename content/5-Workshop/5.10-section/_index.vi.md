---
title : "Kiểm thử, Đo lường & Demo"
weight : 10
chapter : false
pre : " <b> 5.10. </b> "
---

Trang này là quy trình kiểm thử theo code dự án. Kết quả AWS hiện tại chưa được xác minh lại trong lần rà soát tài liệu; chỉ ghi “đạt” sau khi lưu kết quả thực chạy kèm thời điểm và commit/release.

## 1. Kiểm tra hạ tầng

Từ repository trong Bash/WSL hoặc CloudShell có AWS CLI, `jq` và quyền thích hợp, chạy:

```bash
./infra/cognito/verify-cognito.sh && \
./infra/rds/verify-rds.sh && \
./infra/sqs/verify-sqs.sh && \
./infra/ssm/verify-ssm.sh && \
./infra/cloudwatch/verify-cloudwatch.sh && \
./infra/budgets/verify-budgets.sh && \
./infra/deploy/verify-backend-cd.sh
```

Giữ output và exit code. Nếu kiểm tra SSM còn yêu cầu secret origin CloudFront cũ, đối chiếu ghi chú ở mục 5.6; không bật lại CloudFront. Các script trên chưa thay thế kiểm thử giao diện và nghiệp vụ.

## 2. Health check và xác thực

Trong SSM Session Manager trên EC2, kiểm tra API trực tiếp:

```bash
curl -fsS http://127.0.0.1:5000/health
systemctl is-active exammaker-api exammaker-worker
```

`/health` nằm trên Kestrel và không được mở qua Nginx trong cấu hình hiện tại. Từ máy người kiểm thử:

```bash
APP_URL="https://app.khaothiai.xyz"
curl -I "$APP_URL/"
curl -i "$APP_URL/api/v1/me"
```

Frontend mong đợi HTTP 200; `/api/v1/me` không token mong đợi 401. Thay `APP_URL` nếu domain triển khai thay đổi. Đăng nhập qua Cognito Authorization Code + PKCE; kiểm tra callback HTTPS `/auth/callback/`, rồi gọi `/api/v1/me` bằng access token và mong đợi 200 với tài khoản nội bộ đang hoạt động. Không chụp hoặc đưa token vào báo cáo.

## 3. Luồng demo từ đầu đến cuối

1. Giáo viên chọn môn, khối, chương, dạng câu và mức độ nhận thức; gửi yêu cầu sinh năm câu. Ghi nhận HTTP 202 và job ID.
2. Theo dõi job trên giao diện và log worker. Đối chiếu số câu giữ lại/số câu trùng bị loại; không mặc định nhận đủ năm câu nếu có câu trùng hoặc lỗi kiểm tra.
3. Giáo viên kiểm tra nội dung, đáp án, lời giải, đánh dấu đã rà soát và gửi duyệt.
4. Tổ trưởng cùng tổ hoặc admin duyệt; kiểm tra tác giả không tự duyệt được nội dung của mình.
5. Ghép đề bằng câu đã duyệt, gửi phiên bản đề để duyệt và kiểm tra snapshot. Admin xuất bản phiên bản đã được duyệt.
6. Xuất/in riêng đề học sinh và đáp án; kiểm tra quyền truy cập, nội dung toán và ngắt trang.

## 4. Kiểm thử lỗi và cảnh báo

| Trường hợp | Kết quả cần quan sát |
| --- | --- |
| Vượt rate limit cấu hình | 429 và thông tin retry; mặc định năm yêu cầu/phút/người dùng |
| Hết quota job/token | API/worker xử lý theo loại quota; xem trạng thái và mã lỗi thực tế |
| Lỗi model có thể retry | Job được retry/backoff trong giới hạn lượt thử |
| Lỗi vĩnh viễn hoặc hết lượt thử | Worker có thể lưu `Failed` rồi xóa message sau khi ghi DB thành công |
| Message không được xử lý/xóa và tiếp tục được giao lại | SQS redrive sang DLQ theo `maxReceiveCount=3`; kiểm tra DLQ alarm/SNS riêng |
| Worker dừng | Heartbeat alarm có thể vào `ALARM` đúng thiết kế; khi chạy lại phải kiểm tra phục hồi |

Ba lần thử nghiệp vụ không đồng nghĩa mọi job lỗi đều nằm trong DLQ. Dùng cả bảng job, log và queue để giải thích kết quả. Thực hiện phép thử trên môi trường demo có kiểm soát; không tạo lỗi vào dữ liệu đang cần giữ.

## 5. Bằng chứng cần nộp

| Bằng chứng | Nội dung cần lưu |
| --- | --- |
| Phiên bản kiểm thử | Commit/release, môi trường, thời điểm |
| Đăng nhập và nghiệp vụ | Kết quả các bước ở mục 2–3, job ID và ảnh đã che dữ liệu nhạy cảm |
| Vận hành | Log, alarm history, email SNS nhận được và kết quả phục hồi |
| Demo | URL truy cập được hoặc video hoàn chỉnh của nhóm |

URL demo được tài liệu dự án sử dụng là [app.khaothiai.xyz](https://app.khaothiai.xyz/); khả năng truy cập và kết quả đăng nhập cần được kiểm tra khi nộp. Chưa có video hay log mới trong lần chỉnh tài liệu này để kết luận toàn bộ luồng AWS đã đạt.

## Nguồn đối chiếu

- [docs/aws-o4-domain-https.md](https://github.com/flwndyy/new-ai-exam-maker/blob/9d96699742b008daa1546ee4e8d4fd033068653a/docs/aws-o4-domain-https.md)
- [backend/src/ExamMaker.Application/Ai/Worker/AiJobProcessor.cs](https://github.com/flwndyy/new-ai-exam-maker/blob/9d96699742b008daa1546ee4e8d4fd033068653a/backend/src/ExamMaker.Application/Ai/Worker/AiJobProcessor.cs)
- [backend/src/ExamMaker.Application/Ai/Worker/AiJobMessageHandler.cs](https://github.com/flwndyy/new-ai-exam-maker/blob/9d96699742b008daa1546ee4e8d4fd033068653a/backend/src/ExamMaker.Application/Ai/Worker/AiJobMessageHandler.cs)
- [docs/context.md](https://github.com/flwndyy/new-ai-exam-maker/blob/9d96699742b008daa1546ee4e8d4fd033068653a/docs/context.md)
