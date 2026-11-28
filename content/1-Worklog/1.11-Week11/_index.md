---
title: "Worklog Week 11"
weight: 11
chapter: false
pre: "<b>1.11. </b>"
---

**Compilation time:** November 23, 2026 - November 29, 2026

**Focus:** Advanced Amazon CloudWatch practices: track metrics, analyze logs, create metric filters, and observe dashboards.

## Week 11 goals

- Test a lab environment deployed using AWS CloudFormation.
- Learn CloudWatch Metrics, `SEARCH` expressions, Metric Math, and dynamic labels when viewing metrics across multiple EC2 instances.
- Monitor system logs from EC2, generate test data and analyze using CloudWatch Logs Insights.
- Create metric filter from error log, view SNS subscriptions and summarize metrics on dashboard.
- Distinguish confirmed Console results from steps that still need further testing.

### Tasks for the week

| Monday | Work | Start date | Completion date | Document source |
|---|---|---|---|---|
| 4 | Practice CloudWatch Advanced: deploy stack, view metrics, analyze logs, create metric filters and observe dashboards. | November 25, 2026 | November 27, 2026 | [CloudWatch Advantage](https://000036.awsfcaj.com/h) |

## Amazon CloudWatch Hands-On

### 1. Prepare the environment with CloudFormation

I opened **CloudFormation → Stacks** in Region **US East (N. Virginia)** to check the environment before monitoring CloudWatch. Stack `AwsWorkshopStack` shows status `CREATE_COMPLETE`. In the **Events** tab, the stack event and multiple instance resources also have status `CREATE_COMPLETE` on November 1, 2026. I also look at the child resource events because the overall status of the stack does not show how each step has been implemented. When I encounter an error creating or updating a stack, this tab is also the first place I will look for the logical ID and the cause message.

![CloudFormation stack AwsWorkshopStack complete](/images/1-worklog/week11/cloudformation-stack-redacted.png)

*Figure 1. Stack and resources in the Events tab both show `CREATE_COMPLETE`.*

The lab environment has many instances and log streams. Therefore, in the following steps, pay attention to comparing **resource name, Region and time period** so as not to confuse the metrics or logs of this instance with another instance. Choosing the right data source determines whether the analysis results are meaningful or not.

### 2. Explore CloudWatch Metrics and Metric Math

In **CloudWatch → Metrics → Classic metrics**, I view multiple EC2 metrics series simultaneously. The images show the expression `SEARCH` used to find metrics by namespace, metric name, or dimension; The metrics displayed include `CPUUtilization`, `disk_used_percent` and `used`. At the time of observation, Console sets **Statistic = Average** and **Period = 5 minutes**. I understand that each data point is data compiled over a 5-minute period, so do not interpret it as an instantaneous measurement.

When the chart has many lines, try turning on and off the expressions you are drawing, changing the time period and display type to see the difference. I use Metric Math with the expression `SORT(e1, SUM, DESC, 3)`: `e1` finds metric strings with `SEARCH`, and `SORT` sorts by total value in descending order and takes the top three strings in the currently viewed data window. This helps narrow the chart when the number of instances is large, but the ranking results still depend on the time period and statistics chosen.

I also tried **dynamic label** with the syntax `${PROP('Dim.DimName')}` so that the chart line label carries dimension information, instead of a generic name like `Expression1`. Clear labels help identify which lines belong to which resources. Some charts have very different scales, so you need to read the metric names, units and vertical axis before comparing. The photo does not fully display all expressions and units, so I only recorded the operations of searching, sorting and placing labels with evidence on the screen.

### 3. Check logs from EC2 and generate test data

In **CloudWatch Log Management**, I opened log group `/ec2/linux/var/log/messages`. The event log list displays timestamps and messages of `amazon-ssm-agent`, `dhclient` and other system processes. This step helps you confirm that data from `/var/log/messages` is present on CloudWatch, before using Logs Insights to search. If the query does not return results, I will check the log group and stream again before concluding that the system did not generate an event.

Next, I select EC2 instance `ssmStack/Instance-A/test-instance` and open the Session Manager session. EC2 image records instance type `t4g.micro`, status **Running**, **3/3 status checks passed**. In the terminal, an attempt to load `logger.py` from S3 gives the error `404` because the object does not exist; The initial bucket path I tried also said it did not exist when I used `aws s3 ls`. I checked the bucket list then created `logger.py` directly on the machine using `nano`, granted execution rights and ran `python3 logger.py &`.

I use `ps -aux | grep logger` to confirm the Python process is running, then use `sudo tail -f /var/log/messages` to view the log right at the source. Test lines labeled `AWS-Workshop-Test` appear with three levels `INFO`, `WARN` and `ERROR`. Checking on the previous instance helps me distinguish three possibilities when I don't see data on CloudWatch: the program has not logged, the log has not been transferred, or the query is selecting the wrong range.

### 4. Query and visualize with CloudWatch Logs Insights

I selected log group `/ec2/linux/var/log/messages`, set the time window **1 hour** and ran a basic query taking `@timestamp`, `@message`, sorting the newest record first and limiting it to 20 lines. Console reports query completion on a log group. The results contain both the system log and the lines generated by the test script. I get familiar with how to combine steps into a pipeline: selecting fields, filtering, sorting and then limiting results.

Then I added the filter condition `ERROR`:

```text
fields @timestamp, @message
| filter @message like /ERROR/
| sort @timestamp desc
| limit 20
```

At the time of capture, the display shows **20 of 63 matching records**. The number 20 is the limit on the number of lines displayed, not the total number of error records. I replaced `ERROR` with `WARN` and found 20 out of 73 matching records in another run. Because the script continues to generate logs, the number of records may change when rerun or when changing the time interval; I do not consider these numbers as a fixed total of the system.

![Logs Insights filtering events ERROR](/images/1-worklog/week11/logs-insights-error-redacted.png)

*Figure 2. Logs Insights query filters `ERROR` on the log group being monitored.*

I continue to move from reading line by line to **statistics**. A query that filters `ERROR` and then uses `stats count(*) by @logStream` to count errors by stream; The resulting image records a stream with `count(*) = 76` at that time. Another query filters for streams with `eth0` and then uses `stats count(*) by bin(5m)` to count network events every 5 minutes. In the **Visualization** tab, the results are plotted as a line graph to observe the occurrence of events over time. The two queries answer two separate questions: which stream the error is on and how often the network messages change. I did not use the event number `eth0` to infer the error number `ERROR`.

Finally, I save the error filtering query as `cloudwatch-workshop/ERROR`; The console displays a message that it has been created successfully. Saved queries help me reopen quickly when I need to check for new errors without having to re-enter the entire pipeline.

### 5. Create metric filter and view notification channel

From log group `/ec2/linux/var/log/messages`, open **Create metric filter** to identify error messages. In the test step with sample data, the Console reports **1 match per event**. Once completed, the log group details page displays the message **Metric filter `PythonAppErrors` has been created** and the number of metric filters is `1`. The log group in the image has retention **1 week**. I understand that metric filter is a way to convert log events that match conditions into metric data for monitoring; Test results with a sample only prove that the sample matches, it does not prove that the filter covers all possible error formats.

![Metric filter PythonAppErrors generated](/images/1-worklog/week11/metric-filter-redacted.png)

*Figure 3. CloudWatch confirms that metric filter `PythonAppErrors` has been created.*

The image set also includes the **Subscription confirmed!** page of Amazon SNS for topics related to CloudWatch alarms. I noted that the subscription has been confirmed, this is the condition for the email channel to receive notifications. However, the image does not have a warning email because the alarm is switched to `ALARM`, so I cannot conclude that the error message flow has been completely tested. To fully verify, you need to generate enough events that exceed the threshold, monitor alarm status and compare actual received emails.

### 6. Observe the CloudWatch dashboard

I open the SSM environment dashboard. The screen brings together three graphs `CommandsDeliveryTimedOut`, `CommandsFailed`, `CommandsSucceeded` with statistic `Sum`, and alarm widget `PythonApplicationErrorAlarm1`. At the time of capture, the timeout and failure graphs were near zero, while the succeeded graph had data points. The alarm widget has a green icon, showing normal status when observed. The red threshold line has the associated legend `ERROR > 10`, but the image does not show that the alarm has exceeded the threshold.

![CloudWatch dashboard gathers metrics and alarms](/images/1-worklog/week11/cloudwatch-dashboard-redacted.png)

*Figure 4. Dashboard displays SSM command metrics and alarm widget of the Python application.*

The interface also shows **Autosave: Off**, a **Save** button, and a message to save the dashboard after adding the widget. Therefore, I only record the widgets that are showing in this session; Photos do not demonstrate that all changes have been saved. When using the dashboard in practice, I will save and reload the page and then check the layout, metrics and alarm status again.

## Results achieved in week 11

Through the lab, I tested the completed CloudFormation stack, practiced searching and sorting multiple metric strings, confirmed the logging test script on EC2, used Logs Insights to filter and summarize data, saved error queries, created metric filter `PythonAppErrors`, confirmed SNS subscription and observed the dashboard. The most important lesson is to look at the monitoring chain step by step: **log source → log group → query or filter → metrics and alarms → dashboard or notification**. Each stage needs to be tested separately before concluding the entire operation process.

## Difficulties and lessons

| Problem | How to handle or lesson |
|---|---|
| Path `logger.py` on S3 returns error `404`. | Check objects and buckets; In the lab, I created a script on the instance then confirmed the process and logged with `ps` and `tail`. |
| The Metrics chart has many lines with different scales. | Use `SEARCH`, `SORT`, dynamic label and check the metric, statistic, period, and unit names before comparing. |
| `limit 20` is easily misunderstood as having only 20 events in total. | Distinguish the number of rows in the table from the appropriate record total reported by Logs Insights. |
| Log numbers `ERROR` and `WARN` differ between queries. | Record the time, duration and consider it the result of each run. |
| Metric filter has been created but there is no evidence of the alarm sending a warning email. | Separately check for pattern matching, filter existence, state transition alarm, and email being received. |
| Dashboard turns off autosave. | Click save and then reload to check that the changes have been retained. |

## Week 12 plan

- Check the metrics generated by `PythonAppErrors`, comparing the number of error events in the log with the metrics at the same time period.
- Controlled test to confirm alarm changes state when threshold is exceeded and SNS sends notification to confirmed subscription.
- Save dashboard, reload and check widgets still use correct metrics, statistics and time periods.
- Collection of commonly used Logs Insights queries: latest error, number of errors by log stream and number of events by 5-minute interval.
