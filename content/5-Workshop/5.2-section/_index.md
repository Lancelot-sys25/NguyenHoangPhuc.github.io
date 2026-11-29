---
title: "Tools and AWS prerequisites"
weight: 2
chapter: false
pre: "<b>5.2. </b>"
---

## Prepare the environment

The project uses Node.js 22, the .NET SDK pinned in `backend/global.json`, PostgreSQL 16 and AWS CLI v2. Use Git for source control and Docker or a dedicated local PostgreSQL instance for database integration tests. The frontend is a static export; no Node.js server is required on EC2.

| Area | Requirement |
| --- | --- |
| AWS | Access to the project's resources in `ap-southeast-1`, with permissions appropriate to the setup or verification task. |
| Compute | Amazon Linux 2023 ARM64 on EC2 `t4g.small`, Elastic IP and a 30 GB gp3 root volume. |
| Database | RDS PostgreSQL 16, `db.t4g.micro`, Single-AZ and private access. |
| Domain | A hostname pointing to the EC2 Elastic IP; Nginx and Let's Encrypt provide HTTPS. |
| AI | Access to the configured Bedrock inference profile, an SQS queue and DLQ, and application quota settings. |
| Identity | Cognito user pool and app client, with `teacher`, `head` and `admin` roles and self-registration disabled. |
| Delivery | Private S3 release storage, GitHub OIDC deployment roles and an EC2 instance role. |

## Prepare application configuration

Use the repository's `docs/api/openapi.yaml` and migrations as the shared API and database contracts. Keep local configuration in environment variables or developer secrets. The EC2 services load runtime settings from Parameter Store; configure the intended environment prefix before starting them.

Cognito accounts must also map to active application users. Follow the controlled administrator bootstrap procedure before creating teacher or department-head accounts.

## Before continuing

Confirm the domain, AWS region, Bedrock profile, IAM roles, database access and quota settings. The Bedrock global inference profile can process prompts outside Singapore; use synthetic question content and omit personal information from generation notes.

The USD 200 credit covers development and demonstration. Include compute, storage, public IPv4, AI tokens and a reserve in the estimate.

References: [AWS setup runbook](https://github.com/flwndyy/new-ai-exam-maker/blob/6acd772e1a2206689afb78286a713ed7711c39e6/docs/aws-runbook.md), [local AWS CLI access](https://github.com/flwndyy/new-ai-exam-maker/blob/6acd772e1a2206689afb78286a713ed7711c39e6/docs/runbooks/aws-local-cli.md), [Cognito authentication](https://github.com/flwndyy/new-ai-exam-maker/blob/6acd772e1a2206689afb78286a713ed7711c39e6/docs/a3-auth.md).
