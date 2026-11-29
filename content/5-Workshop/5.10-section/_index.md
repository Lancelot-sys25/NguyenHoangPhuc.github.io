---
title: "Resource cleanup"
weight: 10
chapter: false
pre: "<b>5.10. </b>"
---

## Close the demo environment

This checklist is for the end of the project demo. Retain the backups and evidence the team needs before removing resources.

| Order | Action |
| --- | --- |
| 1. Preserve evidence | Save the release IDs, demo results, selected logs and required exam exports. |
| 2. Stop activity | Stop new AI generation and deployment runs; check active jobs, SQS messages and the DLQ. |
| 3. Protect data | Keep the agreed final database snapshot and verify its retention/restore requirements. |
| 4. Retire compute | Remove the demo EC2 instance when no longer needed; inspect detached EBS volumes and release unused Elastic IPs. |
| 5. Retire storage and data services | Remove the demo RDS instance and unneeded backups; clean S3 release objects and versions according to the team's retention decision. |
| 6. Retire integrations | Remove unused queues, Cognito resources, configuration parameters, IAM roles and monitoring resources after checking dependencies. |
| 7. Verify costs | Review the resource inventory and subsequent billing updates for remaining charges. |

## Resources to check

The current architecture uses EC2, EBS, Elastic IP, RDS, S3, SQS/DLQ, Cognito, Parameter Store, IAM, CloudWatch and SNS. Check any custom KMS keys or earlier experiments separately. CloudFront, ALB and NAT Gateway are not part of the current design; remove leftovers only if they exist and belong to this project.

Stopping an instance is temporary. RDS can restart automatically after seven days stopped; storage, snapshots and public IPv4 can continue to incur charges. Removing application code alone does not remove AWS resources.

## Completion record

Record which resources were retained or removed, the date and the backup decision. Verify that shared resources remain available to other projects and retain evidence without exposing secrets.

References: [AWS cleanup guidance](https://github.com/flwndyy/new-ai-exam-maker/blob/6acd772e1a2206689afb78286a713ed7711c39e6/docs/aws-runbook.md), [budget controls](https://github.com/flwndyy/new-ai-exam-maker/blob/6acd772e1a2206689afb78286a713ed7711c39e6/docs/runbooks/budgets.md), [RDS runbook](https://github.com/flwndyy/new-ai-exam-maker/blob/6acd772e1a2206689afb78286a713ed7711c39e6/docs/runbooks/rds.md).
