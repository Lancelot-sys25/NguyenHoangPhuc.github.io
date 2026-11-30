---
title : "Thiết lập Giám sát CloudWatch & SNS"
weight : 7
chapter : false
pre : " <b> 5.7. </b> "
---

Giám sát gồm SNS topic `exammaker-dev-alerts`, log group `/exammaker/dev/app` lưu 7 ngày, bốn metric filter và mười standard alarm. Đây là cấu hình mục tiêu; ảnh chỉ ghi lại trạng thái tại thời điểm chụp.

## 1. Topic và subscription

Trong SNS, tạo **Standard topic** `exammaker-dev-alerts`. Thêm email người phụ trách vận hành và xác nhận từng subscription qua email. `Confirmed` chỉ xác nhận đăng ký; phải kiểm tra riêng việc nhận email khi alarm đổi trạng thái.

![Tạo Amazon SNS Topic exammaker-dev-alerts]({{< relurl "images/5-workshop/5.6-CloudWatch-And-SNS/13.png" >}})

![Đăng ký Email Subscription cho SNS Topic]({{< relurl "images/5-workshop/5.6-CloudWatch-And-SNS/13.2.png" >}})

## 2. Log group và metric filter

Trong CloudWatch Logs, tạo `/exammaker/dev/app`, class `Standard`, retention `7 days`. Retention giới hạn thời gian lưu, không bảo đảm tổng lượng log dưới hạn mức miễn phí.

![Tạo CloudWatch Log Group /exammaker/dev/app với Retention 7 ngày]({{< relurl "images/5-workshop/5.6-CloudWatch-And-SNS/14.png" >}})

Dùng đúng filter pattern của `infra/cloudwatch/setup-cloudwatch.sh` để tạo `Api5xxCount`, `WorkerHeartbeat`, `StuckRunningJobs`, `WorkerErrorCount` trong namespace `ExamMaker/Dev`. Xác nhận API/worker thực sự gửi log đến group này; tạo group/filter chưa đủ chứng minh đường truyền log hoạt động.

![Cấu hình CloudWatch Metric Filters vào namespace ExamMaker/Dev]({{< relurl "images/5-workshop/5.6-CloudWatch-And-SNS/14.2.png" >}})

## 3. Các alarm cần kiểm tra

| Alarm (`exammaker-dev-` prefix) | Metric / threshold | Evaluation |
| --- | --- | --- |
| `worker-heartbeat` | Heartbeat sum `< 1`; missing data is breaching | 1 × 300s |
| `worker-errors` | Error sum `>= 3` | 1 × 300s |
| `api-5xx` | HTTP 5xx sum `>= 5` | 1 × 300s |
| `ebs-stalled-io` | Stalled I/O maximum `> 0` | 1 × 300s |
| `worker-stuck-jobs` | Expired-lease signal maximum `> 0` | 1 × 300s |
| `rds-connections-high` | Connection average `> 50` | 1 × 300s |
| `sqs-dlq-depth` | Visible message maximum `> 0` | 1 × 300s |
| `sqs-oldest-msg` | Oldest message age maximum `> 600s` | 1 × 300s |
| `ec2-cpu-high` | CPU average `> 80%` | 2 × 300s |
| `rds-storage-low` | Free storage minimum `< 2147483648` bytes | 1 × 300s |

![Xác nhận 10/10 CloudWatch Alarms ở trạng thái OK]({{< relurl "images/5-workshop/5.6-CloudWatch-And-SNS/15.png" >}})

## 4. Kiểm chứng và diễn giải kết quả

```bash
./infra/cloudwatch/verify-cloudwatch.sh
aws cloudwatch describe-alarms \
  --alarm-name-prefix exammaker-dev- --region ap-southeast-1 \
  --query 'MetricAlarms[*].{Name:AlarmName,State:StateValue,Reason:StateReason}' \
  --output table
```

Ghi thời điểm kiểm tra, trạng thái và lý do. Khi worker dừng hoặc không phát heartbeat, alarm heartbeat có thể vào `ALARM` đúng thiết kế. `INSUFFICIENT_DATA` cần được giải thích; không đổi ngưỡng hay cách xử lý missing data chỉ để bảng chuyển xanh.

Thử cảnh báo trong môi trường demo có kiểm soát, lưu alarm history và email SNS đã nhận, rồi xác nhận phục hồi. Không dùng điều kiện “10/10 đều OK” để thay thế phép thử cảnh báo.

Chi phí phụ thuộc quyền lợi tài khoản, tổng lượng log, metric, alarm và SNS. Dùng dự toán trong `docs/context.md` và kiểm tra Billing; không cam kết miễn phí toàn bộ.

## Nguồn đối chiếu

- [infra/cloudwatch/setup-cloudwatch.sh](https://github.com/flwndyy/new-ai-exam-maker/blob/9d96699742b008daa1546ee4e8d4fd033068653a/infra/cloudwatch/setup-cloudwatch.sh)
- [infra/cloudwatch/verify-cloudwatch.sh](https://github.com/flwndyy/new-ai-exam-maker/blob/9d96699742b008daa1546ee4e8d4fd033068653a/infra/cloudwatch/verify-cloudwatch.sh)
- [docs/runbooks/cloudwatch.md](https://github.com/flwndyy/new-ai-exam-maker/blob/9d96699742b008daa1546ee4e8d4fd033068653a/docs/runbooks/cloudwatch.md)
