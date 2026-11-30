---
title : "CloudWatch & SNS Monitoring Setup"
weight : 7
chapter : false
pre : " <b> 5.7. </b> "
---

Monitoring uses SNS topic `exammaker-dev-alerts`, log group `/exammaker/dev/app` with seven-day retention, four metric filters and ten standard alarms. These are target settings; screenshots show only the state at capture time.

## 1. Topic and subscriptions

Create the **Standard SNS topic** `exammaker-dev-alerts`. Add the operations contacts and confirm each email subscription. `Confirmed` proves subscription acceptance; separately verify email delivery when an alarm changes state.

![Create Amazon SNS Topic exammaker-dev-alerts]({{< relurl "images/5-workshop/5.6-CloudWatch-And-SNS/13.png" >}})

![Subscribe engineering emails to the SNS topic]({{< relurl "images/5-workshop/5.6-CloudWatch-And-SNS/13.2.png" >}})

## 2. Log group and metric filters

Create `/exammaker/dev/app` in CloudWatch Logs with class `Standard` and retention `7 days`. Retention limits storage duration; it does not guarantee ingestion stays within a free allowance.

![Create CloudWatch Log Group /exammaker/dev/app with 7-day retention]({{< relurl "images/5-workshop/5.6-CloudWatch-And-SNS/14.png" >}})

Use the exact filter patterns in `infra/cloudwatch/setup-cloudwatch.sh` for `Api5xxCount`, `WorkerHeartbeat`, `StuckRunningJobs` and `WorkerErrorCount` in namespace `ExamMaker/Dev`. Verify API/worker logs actually arrive: creating a log group and filters alone does not establish working telemetry.

![Configure CloudWatch Metric Filters in namespace ExamMaker/Dev]({{< relurl "images/5-workshop/5.6-CloudWatch-And-SNS/14.2.png" >}})

## 3. Alarms to verify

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

![Verify all 10/10 CloudWatch Alarms in OK state]({{< relurl "images/5-workshop/5.6-CloudWatch-And-SNS/15.png" >}})

## 4. Verify and interpret results

```bash
./infra/cloudwatch/verify-cloudwatch.sh
aws cloudwatch describe-alarms \
  --alarm-name-prefix exammaker-dev- --region ap-southeast-1 \
  --query 'MetricAlarms[*].{Name:AlarmName,State:StateValue,Reason:StateReason}' \
  --output table
```

Record the check time, state and reason. A stopped worker or absent heartbeat can correctly produce `ALARM`. Explain `INSUFFICIENT_DATA`; do not change thresholds or missing-data handling just to obtain green indicators.

Test notifications in a controlled demo environment, retain alarm history and the received SNS email, then verify recovery. “All ten alarms are OK” is not a substitute for testing alert delivery.

Charges depend on account eligibility, total log volume, metrics, alarms and SNS usage. Use the estimate in `docs/context.md` and inspect Billing rather than promising a zero bill.

## Implementation references

- [infra/cloudwatch/setup-cloudwatch.sh](https://github.com/flwndyy/new-ai-exam-maker/blob/9d96699742b008daa1546ee4e8d4fd033068653a/infra/cloudwatch/setup-cloudwatch.sh)
- [infra/cloudwatch/verify-cloudwatch.sh](https://github.com/flwndyy/new-ai-exam-maker/blob/9d96699742b008daa1546ee4e8d4fd033068653a/infra/cloudwatch/verify-cloudwatch.sh)
- [docs/runbooks/cloudwatch.md](https://github.com/flwndyy/new-ai-exam-maker/blob/9d96699742b008daa1546ee4e8d4fd033068653a/docs/runbooks/cloudwatch.md)
