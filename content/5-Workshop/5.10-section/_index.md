---
title: "Resource cleanup"
weight: 10
chapter: false
pre: "<b>5.10. </b>"
aliases: ["/vi/5-workshop/5.10-section/"]

---

## Clean up resources

This is the **planned post-demo cleanup checklist**, not a record that resources have already been removed. Check the account and Region before every change, and keep any backup the team has explicitly decided to retain.

1. Record the final demo results and export sanitized evidence needed for the report.
2. Stop AI generation and confirm no job is still running or waiting for review. Examine the SQS queue and DLQ before removing them.
3. Preserve the required database snapshot, verify its retention decision, then remove the demo RDS instance and unused snapshots according to that decision.
4. Remove backend release artifacts and the EC2 instance after collecting logs and configuration evidence. Check for detached EBS volumes and an Elastic IP that is no longer attached.
5. Remove CloudFront, S3, DNS, and certificate resources that are only for the demo, after confirming the website is no longer needed. Empty a bucket before deleting it and check object versions if versioning was enabled.
6. Review Cognito, Parameter Store values, IAM roles, CloudWatch log groups and alarms, and AWS Budgets notifications. Remove demo-only items after confirming no other project uses them.
7. Recheck billing and cost reports in subsequent days; resource deletion and billing updates may appear at different times.

**Cleanup proof:** a dated inventory before and after cleanup, with Region and resource types but no account ID, real IP address, secret, or personal data. The repository currently provides no AWS inventory, so this page cannot claim that cleanup has occurred.
