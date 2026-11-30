---
title : "Amazon SQS & Dead-Letter Queue Setup"
date : 2024-01-01
weight : 6
chapter : false
pre : " <b> 5.6. </b> "
aliases:
  - "/en/5-workshop/5.6-section/"
---

In this section, we set up asynchronous processing with **Amazon SQS** for AI question generation and answer verification jobs (15–45 seconds per job). Because the main queue's Redrive Policy references the Dead-Letter Queue ARN, we create the **Dead-Letter Queue** (`exammaker-dev-ai-jobs-dlq`) first, followed by the **Main Queue** (`exammaker-dev-ai-jobs`) configured with a **300-second visibility timeout**, **20-second Long Polling**, and a **Redrive Policy (`maxReceiveCount = 3`)**.

---

### 1. Create Dead-Letter Queue (DLQ) First

#### Create the Dead-Letter Queue (`exammaker-dev-ai-jobs-dlq`)

1. Open **Amazon SQS** in `ap-southeast-1` → click **Create queue**.
2. Configure the queue parameters:
  * *Type:* `Standard`
  * *Name:* `exammaker-dev-ai-jobs-dlq`
  * *Visibility timeout:* `30` Seconds
  * *Message retention period:* `14` Days (`1,209,600` seconds — retains failed job payloads long enough for engineering root-cause analysis)
  * *Delivery delay:* `0` Seconds
  * *Maximum message size:* `256` KiB
  * *Receive message wait time:* `0` Seconds at initial creation (synchronized to `20` Seconds Long Polling by `setup-sqs.sh` in active runtime)
  * *Encryption:* `Enabled` — `Amazon SQS key (SSE-SQS)` (**\$0**).
3. Click **Create queue**.

![Create Dead-Letter Queue exammaker-dev-ai-jobs-dlq]({{< relurl "images/bao-workshop/5-Workshop/5.4-SQS-And-DLQ/8.png" >}})

---

### 2. Create Main Queue

#### Create the Main Queue (`exammaker-dev-ai-jobs`) with 20s Long Polling & Redrive Policy

1. In **Amazon SQS**, click **Create queue**.
2. Configure optimal settings for the `.NET 10 Worker` calling Amazon Bedrock:
  * *Type:* `Standard`
  * *Name:* `exammaker-dev-ai-jobs`
  * *Visibility timeout:* `300` Seconds (5 minutes) — safely exceeds the maximum Worker execution duration so SQS does not redeliver an in-progress job.
  * *Message retention period:* `4` Days (`345,600` seconds)
  * *Delivery delay:* `0` Seconds
  * *Maximum message size:* `256` KiB
  * *Receive message wait time (Long Polling):* `20` Seconds — eliminates ~99% of empty polling requests, staying well within the 1M free requests/month tier.
  * *Encryption:* `Amazon SQS key (SSE-SQS)` (**\$0**).
  * *Dead-letter queue (Redrive policy):* `Enabled` → attach `exammaker-dev-ai-jobs-dlq` with **Maximum receives = `3`**.
3. Click **Create queue** and record the **Queue URL** for SSM Parameter Store configuration in Section 5.8.

![Create Main Queue exammaker-dev-ai-jobs with 300s visibility timeout and 20s Long Polling]({{< relurl "images/bao-workshop/5-Workshop/5.4-SQS-And-DLQ/9.png" >}})

---

### 3. Verify 2 SQS Queues

#### Confirm `Queues (2)` Are Provisioned and Clean

Inspect the **Amazon SQS → Queues** overview to confirm both queues (`exammaker-dev-ai-jobs` and `exammaker-dev-ai-jobs-dlq`) are active and clean (`Messages available = 0`, `Messages in flight = 0`):

![Verify both SQS queues are active and clean]({{< relurl "images/bao-workshop/5-Workshop/5.4-SQS-And-DLQ/10.png" >}})

---

### 4. Verification via AWS CLI

```bash
# Run the automated SQS & DLQ verification script
./infra/sqs/verify-sqs.sh

# Or list project queues directly via AWS CLI
aws sqs list-queues --queue-name-prefix exammaker-dev --region ap-southeast-1
```

{{% notice tip %}}
**Reliability & Cost Pillar Rationale:**
- **Visibility timeout = 300s** safely exceeds Amazon Bedrock job duration (15–45s), preventing duplicate concurrent execution of the same AI job.
- **Long Polling (`ReceiveMessageWaitTimeSeconds = 20`)** cuts empty polling requests by ~99%, keeping SQS inside the **1 million free requests/month (\$0)** tier.
{{% /notice %}}
