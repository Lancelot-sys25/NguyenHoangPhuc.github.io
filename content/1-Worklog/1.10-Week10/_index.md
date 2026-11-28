---
title: "Worklog Week 10"
weight: 10
chapter: false
pre: "<b>1.10. </b>"
---

**Time:** November 16, 2026 – November 22, 2026

**Focus:** Learn about AWS Service Quotas and the process to request a quota increase for EC2 Spot Instance.


## Week 10 goals

- Identify the correct quota of the EC2 service and Region to use.
- Understand how to enter quota increase values ​​and check form validity.
- Track request history, support case status, and approval notifications.
- Distinguish between requested values, approved limits, and effective limits.

### Tasks to be implemented this week

| Monday | Work | Start date | Completion date | Document source |
|---|---|---|---|---|
| 4 | Practice AWS Service Quotas: check the EC2 Spot quota, try entering an increased value, trace the request to `64` and compare the AWS Support response. | November 18, 2026 | November 20, 2026 | [quota increase](https://000063.awsfcaj.com/)|

## AWS Service Quotas lab

In the lab, I used Service Quotas to view a limit at the account and Region levels, then tracked requests to raise that limit. The most important part is choosing the right quota before sending: the quota name, limit unit, and Region all determine which resources the request will impact. I recorded the results of each screen separately because the form receiving the value, the support case closing, and AWS approving are different states.

### 1. Determine the EC2 Spot quota that needs to be adjusted

From **Service Quotas → AWS services → Amazon Elastic Compute Cloud (Amazon EC2)**, I opened the quota **All Standard (A, C, D, H, I, M, R, T, Z) Spot Instance Requests** in Region `us-east-1` (US East, Northern Virginia). The description in the form indicates that this quota limits the **maximum number of vCPUs** of requests or Spot Instance Standards belonging to families listed in a Region. Therefore, the quota number is not the number of instances; a machine with multiple vCPUs will use multiple units within that limit.

The form image shows that the request scope is the AWS account in use and Region `us-east-1`. Please check these two fields again before processing, because the same quota name may appear in different Regions. If the wrong Region is selected, increasing the limit will not address the need to run Spot Instance in the intended Region. This exercise only shows a request for the selected EC2 Spot quota, not a request to increase the limit for all EC2 types or the entire Region.

On the details page, the form section also displays `0` usage at the time of capture. I understand that this is the data of the screen being viewed, not to conclude that the account has never used Spot or that the usage level will always be equal to `0`. When preparing to increase the actual quota, you will compare the current limit with the expected vCPU demand and only request what is necessary, instead of using the number of machines as the unit of calculation.

### 2. Check the quota increase request form

Open **Request quota increase** to enter the new limit. In the image, the **Increase quota value** box has the value `32` and the Console reports an error: the value must be greater than the current quota of `32`. The confusing point here is that the form asks for the **total desired limit**, not the number of units you want to add. Re-entering `32` makes no change, so an increase request cannot be submitted with that value.

![Form reporting value 32 is not valid](/images/1-worklog/week10/quota-validation-redacted.png)

*Figure 1. Service Quotas requires the new value to be greater than the current limit `32`.*

The validation test message that helps you confirm the level being applied when opening the form is `32`. The Service Quotas history then records a request with **Requested quota value = 64** for this same EC2 Spot quota. The image set does not contain the moment the input box was edited to `64` and the **Request** button was pressed, but the history row shows that a request for the value `64` was recognized by the system. I separated these two pieces of evidence so as not to mischaracterize the `32` error screen as a successfully sent request.

The form callout states that some small requests may be automatically approved, while larger requests may be routed to AWS Support. Therefore, after sending the request, I do not consider the button press operation as the final result. You need to monitor the history or support case until there is a clear conclusion, then recheck the applied value in the Console.

### 3. Track request history on Service Quotas

On the Service Quotas dashboard, the **Recent quota increase requests** section shows a row for the Amazon EC2 service and the quota **All Standard (A, C, D, H, I, M, R, T, Z) Spot Instance Requests**. This row records the request type as **User**, request value as `64`, status as **Case Closed**, request date and last update date as **October 21, 2026**. This is where I verify that the request has been recorded for the correct service and the correct quota.

![Quota 64 request history on dashboard](/images/1-worklog/week10/quota-request-history-redacted.png)

*Figure 2. Dashboard records the request to raise the EC2 Spot quota to `64` and the support case is closed.*

The status **Case Closed** only indicates that the support case has ended; If I just look at the historical row alone, I cannot conclude whether AWS has approved or rejected it. Therefore, I opened AWS Support's response to read the decision. This check also helps avoid confusion between **requested value** and **applied value**: `64` in the table is the requested value, and the applied limit needs to be confirmed on the quota page after processing.

The dashboard in the image has some other boxes that say **Loading resources**. I do not use those cells to draw conclusions about current quota usage or limit levels. For this article, the hard evidence on the dashboard is the request history row and case status.

### 4. Reconcile AWS Support responses

In the Support Center, AWS sent a response on **October 21, 2026 at 15:49:28 GMT+07:00**. Content confirming quota increase request has been **approved** for Region US East (Northern Virginia), with **New Limit = 64**. The response also states that the new limit will be in effect for approximately **30 minutes** and can be reviewed on the Service Quotas Console. You use this message to determine the outcome of the case, instead of inferring approval solely from the status **Case Closed**.

![AWS Support confirms limited approval 64](/images/1-worklog/week10/quota-support-approval-redacted.png)

*Figure 3. AWS Support announces EC2 Spot quota approval with new limit `64`.*

The email in the image set has the same approval content, but the image also shows the support case's separate link and mailbox interface. I chose the Support Center photo as public proof because the approval information, Region and number `64` are clearer. The photo has been cropped with the account name in the navigation bar; The main body of the response remains so that readers can check the conclusions.

Since the message says the new limit takes time to take effect, I don't conclude that `64` appeared immediately on every screen. The set of images without quota details page after 30 minutes shows **Applied quota value = 64**. If I continue testing, I will reopen the correct quota at `us-east-1`, check the applicable value, and only then try a Spot workload that needs a new limit. The lab does not have an image running Spot Instance using the newly approved quota.

### 5. Summary of results

Through the exercise, I determined the correct EC2 Spot quota by Region, saw the form rejecting a value no greater than the current limit, tracked the `64` request in history, and read the approval response from AWS Support. The three images chosen represent the three most important milestones: **input check**, **request recorded** and **approval decision**.

The main lesson is to always read quota units correctly and check the status from multiple sources. With this quota, the limit is calculated by vCPU, not number of machines. The value `64` in the history row is the request value; Support response confirms the approved value; and the value being applied after the timeout expires needs to be checked further. This method of recording helps the report accurately reflect the evidence, without combining steps into a conclusion that goes beyond a snapshot.

## Difficulties and lessons

| Problem | How to handle or lesson |
|---|---|
| The form reports an error when entering `32`. | The new value must be greater than the current quota `32`; The input box is the total desired limit. |
| The quota name can easily be interpreted as the number of Spot Instances. | Read the description: this limit is based on the total vCPU of the Spot Instance Standard group in a Region. |
| The dashboard says **Case Closed** but does not state the decision immediately in the history row. | Open the Support Center to read the `64` approval confirmation response. |
| The approved value may not take effect immediately. | Wait for AWS notification and then check **Applied quota value** in the correct Region. |
| Original photo showing account name or individual case link. | Choose a photo that covers your account name and post only the information needed to demonstrate your results. |

## Week 11 plan

- Reopen EC2 Spot quota at `us-east-1` to confirm post-approval limits and compare with `64` value in Support response.
- Continue to monitor the vCPU needs of the labs, specify the Region and unit of each quota before creating additional requests.
