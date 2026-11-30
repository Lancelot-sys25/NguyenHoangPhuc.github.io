---
title : "Amazon SQS & DLQ Setup"
weight : 5
chapter : false
pre : " <b> 5.5. </b> "
---

In this section, we set up asynchronous processing with **Amazon SQS** for AI question generation and validation jobs (duration depends on model calls, validation and retries), consisting of a **Dead-Letter Queue** (`exammaker-dev-ai-jobs-dlq`) and a **Main Queue** (`exammaker-dev-ai-jobs`) configured with a **300-second visibility timeout**, **20-second Long Polling**, and a **Redrive Policy (`maxReceiveCount = 3`)**.

---

### 1. Create Dead-Letter Queue (DLQ)

#### Create the Dead-Letter Queue (`exammaker-dev-ai-jobs-dlq`) First

1. Open **Amazon SQS** in `ap-southeast-1` → click **Create queue**.
2. Configure the queue parameters:
  * *Type:* `Standard`
  * *Name:* `exammaker-dev-ai-jobs-dlq`
  * *Visibility timeout:* `30` Seconds
  * *Message retention period:* `14` Days (retains failed job payloads long enough for engineering root-cause analysis)
  * *Delivery delay:* `0` Seconds
  * *Maximum message size:* `256` KiB
  * *Receive message wait time:* `0` Seconds
  * *Encryption:* `Enabled` — `Amazon SQS key (SSE-SQS)` (**$0**).
3. Click **Create queue**.

![Create Dead-Letter Queue exammaker-dev-ai-jobs-dlq]({{< relurl "images/5-workshop/5.4-SQS-And-DLQ/8.png" >}})

---

### 2. Create Main Queue

#### Create the Main Queue (`exammaker-dev-ai-jobs`) with Long Polling & Redrive Policy

1. In **Amazon SQS**, click **Create queue**.
2. Configure optimal settings for the Amazon Bedrock AI Worker:
  * *Type:* `Standard`
  * *Name:* `exammaker-dev-ai-jobs`
  * *Visibility timeout:* initially `300` seconds; the worker heartbeat extends queue visibility and the processing lease.
  * *Message retention period:* `4` Days
  * *Delivery delay:* `0` Seconds
  * *Maximum message size:* `256` KiB
  * *Receive message wait time (Long Polling):* `20` seconds; reduces empty receives, with savings depending on actual traffic.
  * *Encryption:* `Amazon SQS key (SSE-SQS)` (**$0**).
  * *Dead-letter queue (Redrive policy):* attach `exammaker-dev-ai-jobs-dlq` with **Maximum receives = `3`**.
3. Click **Create queue**.

![Create Main Queue exammaker-dev-ai-jobs with 300s visibility timeout and 20s Long Polling]({{< relurl "images/5-workshop/5.4-SQS-And-DLQ/9.png" >}})

---

### 3. Verify 2 SQS Queues

#### Confirm `Queues (2)` Are Provisioned and Clean

Inspect the **Amazon SQS → Queues** overview to confirm both queues (`exammaker-dev-ai-jobs` and `exammaker-dev-ai-jobs-dlq`) are created and clean (`Messages available = 0`, `Messages in flight = 0`):

![Verify both SQS queues are active and clean]({{< relurl "images/5-workshop/5.4-SQS-And-DLQ/10.png" >}})

---

### 4. Verification via AWS CLI

```bash
# Run the automated SQS & DLQ verification script
./infra/sqs/verify-sqs.sh

# Or list project queues directly via AWS CLI
aws sqs list-queues --queue-name-prefix exammaker-dev --region ap-southeast-1
```



## Retry, duplicate processing and the DLQ

SQS Standard can redeliver messages. `300s` is the initial visibility timeout, not an exactly-once guarantee or the maximum worker duration. Code uses idempotent claims, leases, attempt fencing and heartbeat renewal of both lease and queue visibility. Inspect `AiJobHeartbeat` and `AiJobProcessor`, rather than relying on console settings alone.

The worker can persist `Failed` and delete a message after a permanent failure or exhausted attempts. The DLQ receives messages that remain unprocessed/undeleted across redeliveries under the redrive policy; it is not an inventory of every failed business job. Keep `AiQuota/MaxAttempts=3` aligned with redrive settings and inspect DB job state, logs and queue together. Request costs depend on traffic and account eligibility; they are not assumed to be zero.

## Implementation references

- [infra/sqs/setup-sqs.sh](https://github.com/flwndyy/new-ai-exam-maker/blob/9d96699742b008daa1546ee4e8d4fd033068653a/infra/sqs/setup-sqs.sh)
- [backend/src/ExamMaker.Application/Ai/Worker/AiJobHeartbeat.cs](https://github.com/flwndyy/new-ai-exam-maker/blob/9d96699742b008daa1546ee4e8d4fd033068653a/backend/src/ExamMaker.Application/Ai/Worker/AiJobHeartbeat.cs)
- [backend/src/ExamMaker.Application/Ai/Worker/AiJobProcessor.cs](https://github.com/flwndyy/new-ai-exam-maker/blob/9d96699742b008daa1546ee4e8d4fd033068653a/backend/src/ExamMaker.Application/Ai/Worker/AiJobProcessor.cs)
