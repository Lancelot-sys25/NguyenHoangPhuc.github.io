---
title : "Kiểm soát Chi phí với AWS Budgets ($200)"
weight : 8
chapter : false
pre : " <b> 5.8. </b> "
---

Dự án có **200 USD AWS credit cho phát triển và demo**. Cấu hình budget theo quý bên dưới dùng để theo dõi mức tiêu thụ; chu kỳ budget không làm số credit được cấp tự gia hạn mỗi quý.

## 1. Tạo budget

Trong **Billing and Cost Management → Budgets → Create budget**, chọn `Customize (advanced)` và `Cost budget`.

![Chọn Customize advanced và Cost budget]({{< relurl "images/5-workshop/5.7-AWS-Budgets/16.png" >}})

Đặt tên `exammaker-200usd-budget`, period `Quarterly`, renewal `Recurring`, budgeting method `Fixed`, amount `200 USD`. Kiểm tra chu kỳ đang bao phủ thời gian demo của nhóm.

![Thiết lập tên exammaker-200usd-budget và định mức $200.00/Quý]({{< relurl "images/5-workshop/5.7-AWS-Budgets/16.2.png" >}})

Chọn phạm vi dịch vụ phù hợp và `Unblended costs`. Đối chiếu thêm `CostTypes.IncludeCredit=false` và `IncludeRefund=false` như script dự án: chỉ chọn tên phép tổng hợp không đủ chứng minh credit đã được loại khỏi phép tính.

![Chọn phạm vi All AWS services và Unblended costs]({{< relurl "images/5-workshop/5.7-AWS-Budgets/16.3.png" >}})

## 2. Thiết lập cảnh báo

| Loại | Ngưỡng | Giá trị tương ứng |
| --- | --- | --- |
| Actual | 50% | 100 USD |
| Actual | 80% | 160 USD |
| Actual | 100% | 200 USD |
| Forecasted | 80% | 160 USD |

Thêm email nhận cảnh báo và xác minh cấu hình. Trạng thái `Not exceeded` trong ảnh là kết quả tại thời điểm chụp, không phải trạng thái được bảo đảm về sau.

![Xác nhận 4 ngưỡng cảnh báo trên exammaker-200usd-budget ở trạng thái Not exceeded]({{< relurl "images/5-workshop/5.7-AWS-Budgets/17.png" >}})

## 3. Kiểm chứng

```bash
./infra/budgets/verify-budgets.sh
ACCOUNT_ID="$(aws sts get-caller-identity --query Account --output text)"
aws budgets describe-budget --account-id "$ACCOUNT_ID" \
  --budget-name exammaker-200usd-budget
```

Kiểm tra period, limit, cost types và notification/subscriber theo script. Billing và forecast có độ trễ; không mô tả cảnh báo là bộ đếm chi phí thời gian thực.

**Budget chỉ cảnh báo, không tự dừng dịch vụ.** API/worker vẫn cần quota job, rate limit và trần token. Theo dõi chi phí thực tế trong Billing, giữ dự phòng và dọn tài nguyên theo mục 5.16 khi demo đã kết thúc.

## Nguồn đối chiếu

- [infra/budgets/setup-budgets.sh](https://github.com/flwndyy/new-ai-exam-maker/blob/9d96699742b008daa1546ee4e8d4fd033068653a/infra/budgets/setup-budgets.sh)
- [infra/budgets/verify-budgets.sh](https://github.com/flwndyy/new-ai-exam-maker/blob/9d96699742b008daa1546ee4e8d4fd033068653a/infra/budgets/verify-budgets.sh)
- [docs/context.md](https://github.com/flwndyy/new-ai-exam-maker/blob/9d96699742b008daa1546ee4e8d4fd033068653a/docs/context.md)
