---
title : "Kiểm soát Chi phí với AWS Budgets ($200)"
date : 2024-01-01
weight : 8
chapter : false
pre : " <b> 5.8. </b> "
---

Trong phần này, chúng ta thiết lập ngân sách **AWS Budgets** (`exammaker-200usd-budget`) theo chu kỳ quý với định mức cố định **$200.00/Quý**, đo lường trên `Unblended costs` kèm **4 ngưỡng cảnh báo tự động** qua email để kiểm soát chặt chẽ chi phí toàn dự án.

---

### 1. Khởi tạo Cost Budget $200.00/Quý

#### Bước 1: Chọn loại ngân sách Cost Budget nâng cao

1. Mở **AWS Billing and Cost Management → Budgets → Create budget**.
2. Chọn `Customize (advanced)` → `Cost budget - Recommended`.

![Chọn Customize advanced và Cost budget]({{< relurl "images/5-workshop/5.7-AWS-Budgets/16.png" >}})

#### Bước 2: Thiết lập tên ngân sách & Định mức $200.00/Quý

* *Budget name:* `exammaker-200usd-budget`
* *Period:* `Quarterly` (Theo quý)
* *Budget renewal type:* `Recurring budget`
* *Budgeting method:* `Fixed`
* *Budgeted amount:* `$200.00`

![Thiết lập tên exammaker-200usd-budget và định mức $200.00/Quý]({{< relurl "images/5-workshop/5.7-AWS-Budgets/16.2.png" >}})

#### Bước 3: Phạm vi toàn bộ dịch vụ & Tổng hợp theo `Unblended costs`

* *Budget scope:* `All AWS services (Recommended)`
* *Aggregate costs by:* `Unblended costs` (đo lường trực tiếp trên chi phí gốc phát sinh trước khi trừ AWS Credit để theo dõi chính xác tốc độ tiêu thụ thực tế).

![Chọn phạm vi All AWS services và Unblended costs]({{< relurl "images/5-workshop/5.7-AWS-Budgets/16.3.png" >}})

---

### 2. Cấu hình 4 Ngưỡng Cảnh báo Ngân sách

#### Thiết lập & Xác nhận 4 Ngưỡng Cảnh báo (`Alert thresholds`)

Gắn **4 ngưỡng cảnh báo tự động gửi email** cho đội vận hành để phát hiện sớm mọi dấu hiệu tăng chi phí bất thường:

1. **Actual cost > `50%`** (`$100.00`) — trạng thái `Not exceeded`
2. **Actual cost > `80%`** (`$160.00`) — trạng thái `Not exceeded`
3. **Actual cost > `100%`** (`$200.00`) — trạng thái `Not exceeded`
4. **Forecasted cost > `80%`** (`$160.00`) — trạng thái `Not exceeded`

![Xác nhận 4 ngưỡng cảnh báo trên exammaker-200usd-budget ở trạng thái Not exceeded]({{< relurl "images/5-workshop/5.7-AWS-Budgets/17.png" >}})
---

### 3. Kiểm chứng bằng AWS CLI

```bash
# Chạy script nghiệm thu tự động cho AWS Budgets /Quý
./infra/budgets/verify-budgets.sh

# Hoặc kiểm tra thông tin Budget trực tiếp qua AWS CLI
aws budgets describe-budget \
  --account-id <YOUR_AWS_ACCOUNT_ID> \
  --budget-name exammaker-200usd-budget
```

{{% notice tip %}}
**Lưu ý FinOps — Tại sao bắt buộc chọn Unblended costs?**
- Khi tài khoản có sẵn AWS Credit, nếu lọc theo chi phí đã trừ Credit (Net Amortized / After Credits), bảng Budgets sẽ luôn báo $0 cho đến khi cạn sạch Credit.
- Chọn **Unblended costs** giúp đo lường trực tiếp chi phí gốc phát sinh theo thời gian thực, kích hoạt cảnh báo sớm ngay từ mốc **50% ()** và **Forecasted 80% ()**.
{{% /notice %}}
