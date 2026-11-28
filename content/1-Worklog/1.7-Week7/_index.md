---
title: "Worklog Week 7"
weight: 7
chapter: false
pre: "<b>1.7. </b>"
---

**Time:** October 26, 2026 – November 1, 2026

**Focus:** Use AWS Lambda and EventBridge Scheduler to schedule EC2 on and off and send Slack notifications.

## Week 7 goals

- Prepare EC2 for testing and tag it so that Lambda can identify the machine that needs to be managed.
- Create a Lambda function that enables/disables EC2, EventBridge calendar, and Slack notification channel.
- Test two functions, check response and EC2 status.

### Tasks to be implemented this week

| Monday | Work | Start date | Completion date | Document source |
|---|---|---|---|---|
| 7 | Practicing AWS Lambda: preparing EC2 and IAM roles; Create functions to automatically turn on/off EC2 by tag, set EventBridge schedules, and send Slack notifications. | October 27, 2026 | October 28, 2026 | [AWS Lambda](https://000022.awsfcaj.com/) |

## Practice results on October 31, 2026

The goal of the lab is to manage the EC2 lifecycle using two separate Lambda functions: one that sends stop requests and one that sends start requests. I use tags to limit objects, EventBridge Scheduler to schedule and Slack to receive notifications after the function processes. During the practice session, I tested each component using the Console and then tested the function manually.

### 1. Prepare resources

I created VPC `lambda-lab-vpc` with network range `10.0.0.0/16`, prepared two public subnets and two private subnets in different Availability Zones. The subnet configuration image shows that I enabled public IPv4 self-provisioning mode for the public subnet so that the test machine can be accessed according to the lab's configuration. I also created a security group for practice exercises and checked the necessary rules.

Two public subnets with ranges `10.0.0.0/20` and `10.0.16.0/20`; two private subnets with ranges `10.0.128.0/20` and `10.0.144.0/20`. I checked the VPC and subnet list on Console before creating the machine. The photo only confirms changing the public IPv4 self-provisioning option in one public subnet, so I don't infer that all subnets have the same settings. Security group is created as a separate resource; The available images are not enough to confirm that all rules have been applied correctly to all machines of the model.

To have an object for Lambda to manipulate, I launch an EC2 of type `t3.micro`. The Console image shows the instance in state `Running` and all status checks are passed. Then I attached the tag `environment_auto=true` to the target instance. This tag is a filtering condition in the Lambda code, helping the function choose the right machine to turn on or off instead of affecting every EC2 in the account. I created the IAM role `dc-common-lambda-role` so that the function has the right to call the EC2 API.

I check the tag from both sides: on EC2, the key needs to be `environment_auto` and the value is `true`; in Lambda, the filter value must match exactly. If the tag name or uppercase and lowercase letters are different, the function may not be able to find the machine even though it still executes successfully. The IAM image confirms that the role has been created, but the specific policy list is not fully displayed in the image set, so I do not write down details of unverified permissions.

### 2. Create Lambda and run schedule

I created function `dc-common-lambda-auto-stop` to stop EC2 and function `dc-common-lambda-auto-start` to restart. In the Python code, boto3 gets the list of instances under tag `environment_auto`; Once the matching list is available, the function sends a request to change the state. The configuration image of the stop function shows the environment variable `environment_auto=true`, which corresponds to the tag value on the test machine. The code also prepares to send notifications about processed instances.

I use two separate functions to easily identify the direction of state change when viewing results and logs. Each function reads the value `environment_auto` from the configuration, filters EC2 by tag, and calls the appropriate action. Filtering by tag also allows expanding the lab to multiple instances of the same group without having to hard-write each machine ID in the code. In the source code image, the function also checks for unset environment variables and returns the error `400` instead of continuing with a missing filter.

I created two calendars with the same name in EventBridge Scheduler and selected the time zone `Asia/Bangkok`. The detailed photo shows that the stop schedule and start schedule are both in state `Enabled`. To receive notifications, I created a Slack channel `#notification`, added the Incoming Webhook app, and connected the webhook to the function. These images demonstrate the configuration that has been created; Particularly, the timing of the periodic run and the self-invocation of Lambda by the schedule need to be further verified by log later.

I look at each calendar page to compare names, statuses and time zones. Both calendars are created on October 31, 2026, for the stop function and the start function, respectively. The captured screen does not show the full time expression or activation history, so I just noted that the calendar has been turned on. For Slack, the image shows that the notification app has been added to the channel; The webhook URL appears in the original configuration image, so I did not put that image on the public page.

![EC2 stop schedule in EventBridge Scheduler](/images/1-worklog/week7/eventbridge-auto-stop-redacted.png)

*Figure 1. Schedule `dc-common-lambda-auto-stop` in state `Enabled`.*

### 3. Check the results

I use Lambda's **Test** function to manually call each function. The function stops executing successfully, returning `statusCode: 200` and `EC2 Stopping`; The startup function also returns `statusCode: 200` and `EC2 Starting`. This is a response indicating that the request has been sent, but the actual status of EC2 needs to be reconciled on the instance page. The image after the test shows an instance in state `Stopped`.

When reading the test screen, I checked both the line `Executing function: succeeded` and the part `Response`. The first line confirms that the Lambda finished running without reporting an execution error; JSON indicates that the processing branch returned the corresponding message. I do not consider `statusCode: 200` to be the sole proof that EC2 has completed a state transition, because the start/stop operation may require additional time after the API receives the request. Therefore, I reopened the EC2 list to check the status recorded by Console.

In Slack channel `#notification`, application `Lambda-Notifier` sends two separate notifications for stop and start requests, both with the instance ID. Thus, the manual testing flow from Lambda to EC2 and Slack has observable results. The set of images does not show that EventBridge Scheduler automatically activates the two functions on time, so I write this as a step that needs to be followed up.

The Slack notification let me compare the instance selected by the function with the intended EC2 instance. Its text reports a start or stop request, not the final instance state. To verify the full workflow, I would need to wait for a scheduled run, inspect the Lambda invocation in CloudWatch Logs, and compare the EC2 state with the Slack message.

![Lambda stop test result EC2](/images/1-worklog/week7/lambda-stop-result-redacted.png)

*Figure 2. The EC2 stop function runs successfully and returns `EC2 Stopping`.*

![Lambda test results starting EC2](/images/1-worklog/week7/lambda-start-result-redacted.png)

*Figure 3. The EC2 startup function runs successfully and returns `EC2 Starting`.*

### 4. Summary of results

The lab session completed the tagged EC2 preparation, created two Lambda functions, enabled two EventBridge Scheduler schedules, and received Slack notifications when running manual tests. The three images on the page were chosen to demonstrate the schedule in state `Enabled` and the response of the two functions; The account namespace has been masked. The current results are enough to confirm that the two processing branches worked in the test, but the accuracy of the appointment time and the final state after each run still needs more logs to confirm.

## Difficulties and lessons

| Problem | How to handle or lesson |
|---|---|
| Lambda needs to choose the correct instance. | Use tag `environment_auto` to filter the machine and check the environment variables of both functions. |
| Response `EC2 Stopping` or `EC2 Starting` is not the final state of the machine. | Open the EC2 page to compare the status after running the function; Use log when you need to determine when a state transitions. |
| The original image shows the account name and Slack webhook URL. | Only post photos that cover your account name; Keep images with webhooks in your internal documents and replace exposed webhooks before using them again. |
| The manual check was successful but there is no auto-running calendar image yet. | Track scheduled runs and collate CloudWatch Logs, EC2 status, Slack notifications. |

## Week 8 plan

- Verify EventBridge Scheduler automatically triggers two functions on schedule and checks EC2 status after each run.
- Replace the Slack webhook that appeared in the original image; Check and clean up unused test resources.
