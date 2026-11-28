---
title: "Worklog Week 12"
weight: 12
chapter: false
pre: "<b>1.12. </b>"
---

**Planned period:** November 30, 2026 – December 6, 2026

**Focus:** Complete the CloudWatch monitoring exercise and apply its lessons to the proposed AI Exam Maker architecture.


## Week 12 goals

- Compare error events in CloudWatch Logs with the metric produced by `PythonAppErrors` over the same time window.
- Test the alarm path from metric filter to CloudWatch alarm and confirmed SNS email subscription.
- Save and reload the CloudWatch dashboard to check that widgets retain their configuration.
- Draft a monitoring checklist for AI Exam Maker's EC2 host, API, worker, SQS jobs, and RDS database.

### Tasks for the week

| Day | Planned work | Target date | Expected evidence | Reference |
|---|---|---|---|---|
| Monday | Review the Week 11 log group, `PythonAppErrors` filter, and existing dashboard. | November 30, 2026 | Names of the log group, filter, metric, and alarm recorded together. | [Week 11 worklog](/en/1-worklog/1.11-week11/) |
| Tuesday | Generate controlled `ERROR` messages and compare Logs Insights counts with metric data for the same period. | December 1, 2026 | Query results and a metric graph with matching time range and statistic. | [CloudWatch metric filters](https://docs.aws.amazon.com/AmazonCloudWatch/latest/logs/MonitoringLogData.html) |
| Wednesday | Check alarm threshold and evaluation period, then confirm whether the alarm changes state and SNS email arrives. | December 2, 2026 | Alarm state history and received notification, if the test succeeds. | [CloudWatch alarm actions](https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/AlarmThatSendsEmail.html) |
| Thursday | Save and reload the dashboard; check widget source metrics, periods, statistics, and labels. | December 3, 2026 | Saved dashboard view after reload. | [CloudWatch dashboards](https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/CloudWatch_Dashboards.html) |
| Friday | Map the monitoring lessons to AI Exam Maker and summarize open deployment questions. | December 4, 2026 | A short checklist for EC2, API, worker, SQS, RDS, and cost alerts. | [AI Exam Maker proposal](/en/2-proposal/) |

## Planned investigation

### 1. Verify the log-to-metric path

Start with the `/ec2/linux/var/log/messages` log group used in Week 11. Run a Logs Insights query for the test marker and `ERROR` messages, using a fixed time window. Open the metric produced by `PythonAppErrors` with the same time range. Record the metric's namespace, name, dimensions, statistic, and period before comparing values. A metric filter may count matching events in a way that differs from a query using a broader or narrower pattern, so any mismatch needs to be investigated rather than rounded away.

```text
fields @timestamp, @message, @logStream
| filter @message like /AWS-Workshop-Test/ and @message like /ERROR/
| sort @timestamp desc
| limit 50
```

### 2. Test the alarm and notification path

Inspect `PythonApplicationErrorAlarm1` before generating test events. Note its threshold, statistic, period, evaluation periods, and SNS action. Generate enough controlled errors to cross the configured threshold, then wait for the metric to appear and check the alarm state history. Confirm receipt of the SNS email separately. A confirmed subscription only proves the recipient opted in; it does not prove that this alarm has fired or that the email was delivered.

If the alarm stays in `OK` or `INSUFFICIENT_DATA`, check the log stream, metric filter pattern, metric dimensions, time window, and alarm settings in that order. Capture the actual outcome, including a failed test, in the final worklog.

### 3. Preserve and review the dashboard

Save the dashboard after editing widgets, reload the page, and confirm that the `CommandsDeliveryTimedOut`, `CommandsFailed`, `CommandsSucceeded`, and application error alarm widgets remain visible. Check each widget's metric, unit, statistic, and period. The dashboard is useful for a quick overview, while Logs Insights and alarm history provide the detail needed to explain an unexpected value.

### 4. Apply the lesson to AI Exam Maker

The proposed application runs Nginx, a .NET API, and a .NET Worker on one EC2 instance. A basic operational checklist should cover host health and disk space, API error rate and latency, worker failures, SQS queue age and dead-letter messages, and RDS availability and connections. CloudWatch alarms can route important events to SNS. AWS Budgets provides spending alerts, while application quotas and token limits control AI requests. This checklist is a design exercise; it does not claim that AI Exam Maker's AWS resources or alarms are already deployed.

## Expected results and review points

By the end of the exercise, the worklog should contain the exact log query and time range, a comparison with the metric data, the observed alarm state transition or its failure reason, SNS delivery evidence if available, and a saved dashboard view. The AI Exam Maker checklist should identify which signals can be measured with the planned architecture and which require application instrumentation.

## Anticipated difficulties

| Risk | Planned response |
|---|---|
| Logs Insights and metrics show different counts. | Align time range, filter pattern, metric dimensions, statistic, and period; allow for ingestion delay. |
| Alarm does not enter `ALARM`. | Check whether enough matching events were published in the evaluation window and inspect alarm state history. |
| SNS email does not arrive. | Verify the subscription is confirmed, the alarm has an SNS action, and the alarm actually changed state. |
| Dashboard changes disappear after reload. | Save the dashboard explicitly and repeat the reload check. |
| Proposed application metrics are not available yet. | Keep them in the deployment checklist until the API and worker emit those metrics. |

