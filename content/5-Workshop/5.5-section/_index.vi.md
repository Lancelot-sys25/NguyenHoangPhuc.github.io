---
title : "Thiết lập Hàng đợi Amazon SQS & DLQ"
weight : 5
chapter : false
pre : " <b> 5.5. </b> "
---

Trong phần này, chúng ta thiết lập kiến trúc xử lý bất đồng bộ bằng **Amazon SQS** cho các tác vụ sinh câu hỏi và thẩm định đáp án bằng AI (thời gian tùy model, kiểm tra đầu ra và retry), bao gồm hàng đợi thư chết **Dead-Letter Queue** (`exammaker-dev-ai-jobs-dlq`) và hàng đợi chính (`exammaker-dev-ai-jobs`) với **Visibility timeout 300 giây**, **Long Polling 20 giây** và **Redrive Policy (`maxReceiveCount = 3`)**.

---

### 1. Khởi tạo Hàng đợi Thư chết (DLQ)

#### Tạo Dead-Letter Queue (`exammaker-dev-ai-jobs-dlq`) trước hàng đợi chính

1. Mở **Amazon SQS** tại region `ap-southeast-1` → bấm **Create queue**.
2. Cấu hình các thông số:
  * *Type:* `Standard`
  * *Name:* `exammaker-dev-ai-jobs-dlq`
  * *Visibility timeout:* `30` Seconds
  * *Message retention period:* `14` Days (lưu giữ tối đa các job lỗi để đội kỹ thuật phân tích nguyên nhân)
  * *Delivery delay:* `0` Seconds
  * *Maximum message size:* `256` KiB
  * *Receive message wait time:* `0` Seconds
  * *Encryption:* `Enabled` — `Amazon SQS key (SSE-SQS)` (**$0**).
3. Bấm **Create queue**.

![Khởi tạo Dead-Letter Queue exammaker-dev-ai-jobs-dlq]({{< relurl "images/5-workshop/5.4-SQS-And-DLQ/8.png" >}})

---

### 2. Khởi tạo Hàng đợi Chính (Main Queue)

#### Tạo Main Queue (`exammaker-dev-ai-jobs`) kèm Long Polling & Redrive Policy

1. Trong **Amazon SQS**, bấm **Create queue**.
2. Thiết lập cấu hình tối ưu cho Worker gọi Amazon Bedrock:
  * *Type:* `Standard`
  * *Name:* `exammaker-dev-ai-jobs`
  * *Visibility timeout:* `300` seconds ban đầu; worker có heartbeat gia hạn visibility và lease khi xử lý.
  * *Message retention period:* `4` Days
  * *Delivery delay:* `0` Seconds
  * *Maximum message size:* `256` KiB
  * *Receive message wait time (Long Polling):* `20` seconds; giảm số lần nhận rỗng, mức tiết kiệm tùy tải thực tế.
  * *Encryption:* `Amazon SQS key (SSE-SQS)` (**$0**).
  * *Dead-letter queue (Redrive policy):* chọn `exammaker-dev-ai-jobs-dlq` với **Maximum receives = `3`**.
3. Bấm **Create queue**.

![Khởi tạo Main Queue exammaker-dev-ai-jobs với Visibility timeout 300s và Long Polling 20s]({{< relurl "images/5-workshop/5.4-SQS-And-DLQ/9.png" >}})

---

### 3. Kiểm tra Kết quả 2 Hàng đợi SQS

#### Xác nhận danh sách `Queues (2)` sẵn sàng tiếp nhận AI Jobs

Kiểm tra màn hình tổng quan **Amazon SQS → Queues** xác nhận đã có đủ **2 hàng đợi** (`exammaker-dev-ai-jobs` và `exammaker-dev-ai-jobs-dlq`) ở trạng thái sạch (`Messages available = 0`, `Messages in flight = 0`):

![Xác nhận danh sách 2 hàng đợi SQS sẵn sàng]({{< relurl "images/5-workshop/5.4-SQS-And-DLQ/10.png" >}})

---

### 4. Kiểm chứng bằng AWS CLI

```bash
# Chạy script nghiệm thu tự động cho SQS & DLQ
./infra/sqs/verify-sqs.sh

# Hoặc liệt kê các hàng đợi của dự án
aws sqs list-queues --queue-name-prefix exammaker-dev --region ap-southeast-1
```



## Retry, chống xử lý trùng và DLQ

SQS Standard có thể giao lại message. `300s` là visibility ban đầu, không bảo đảm xử lý đúng một lần và không phải thời gian chạy tối đa của worker. Code dùng claim idempotent, lease, fencing theo attempt và heartbeat để gia hạn lease/visibility. Kiểm tra với `AiJobHeartbeat` và `AiJobProcessor`, không chỉ bằng thông số console.

Worker có thể ghi `Failed` và xóa message khi lỗi không retry được hoặc hết lượt thử. DLQ nhận message tiếp tục được giao lại mà không được xử lý/xóa theo redrive policy; không phải danh sách mọi job nghiệp vụ thất bại. Giữ `AiQuota/MaxAttempts=3` khớp cấu hình redrive và kiểm tra cả trạng thái job trong DB, log và queue. Chi phí request phụ thuộc lưu lượng và quyền lợi tài khoản, không mặc định miễn phí.

## Nguồn đối chiếu

- [infra/sqs/setup-sqs.sh](https://github.com/flwndyy/new-ai-exam-maker/blob/9d96699742b008daa1546ee4e8d4fd033068653a/infra/sqs/setup-sqs.sh)
- [backend/src/ExamMaker.Application/Ai/Worker/AiJobHeartbeat.cs](https://github.com/flwndyy/new-ai-exam-maker/blob/9d96699742b008daa1546ee4e8d4fd033068653a/backend/src/ExamMaker.Application/Ai/Worker/AiJobHeartbeat.cs)
- [backend/src/ExamMaker.Application/Ai/Worker/AiJobProcessor.cs](https://github.com/flwndyy/new-ai-exam-maker/blob/9d96699742b008daa1546ee4e8d4fd033068653a/backend/src/ExamMaker.Application/Ai/Worker/AiJobProcessor.cs)
