---
title: "Prerequisites"
weight: 2
chapter: false
pre: "<b>5.2. </b>"
aliases: ["/vi/5-workshop/5.2-section/"]

---

## Prerequisites

Complete these decisions before creating cloud resources. The [project context](https://github.com/flwndyy/new-ai-exam-maker/blob/d042e91/docs/context.md) leaves several AWS values open for the team to confirm.

| Area | Required decision or access |
|---|---|
| AWS | An account with permission to create the planned services, a chosen Region, and a way to monitor spending. Do not put account IDs or keys in this report. |
| Budget | Estimate EC2, EBS, public IPv4, RDS, storage, CloudFront, S3, SQS, CloudWatch, domain, and Bedrock usage for the expected runtime. Keep room for retries and a reserve. |
| Domain and TLS | Choose names for the CloudFront app and EC2 API origin; decide how the origin certificate will be issued and renewed. |
| AI | Choose a Bedrock model and Region, confirm access, and set per-user and whole-project quotas and token limits. |
| Compute | Choose `t3.small` or `t4g.small`; the latter requires a compatible ARM build. Decide whether infrastructure will be created with an IaC tool or a documented manual runbook. |
| Development | Pin the .NET 10 and frontend toolchains, agree on the ERD and OpenAPI contract, and use synthetic demo data only. |

The repository plans Cognito groups `teacher`, `head`, and `admin`. Self-registration is disabled. The first administrator therefore needs a controlled one-time bootstrap process. An EC2 instance profile should provide AWS permissions; long-lived access keys should not be placed on the instance.

**Ready to proceed when:** the team has documented the chosen Region, domain, model, instance architecture, cost estimate, permission boundaries, and implementation method. The repository does not yet provide tested setup commands, so this page intentionally does not invent them.
