---
title: "Workshop"
weight: 5
chapter: false
pre: "<b>5. </b>"
---

## Deploying AI Exam Maker on AWS

This workshop guides the deployment and operation of **AI Exam Maker**, an AI-assisted question bank and exam preparation application for Vietnamese high school teachers. It connects the application workflow with the AWS services used by the project.

Teachers sign in, request AI-generated questions, review drafts, submit questions for approval and compose exam versions. A department head in the same department or an administrator reviews submitted content; authors cannot approve their own work. An administrator publishes an approved exam version, and permitted users export the student sheet and answer key separately.

## Deployment approach

The project uses a **Next.js static frontend, an ASP.NET Core .NET 10 API and a .NET Worker on one EC2 `t4g.small` ARM64 instance**. Nginx serves the frontend and forwards `/api/*` to the API. **RDS PostgreSQL 16** runs in a private subnet. **SQS and Bedrock** handle asynchronous AI generation, while **Cognito** provides sign-in.

GitHub Actions builds releases, stores them in private S3 and triggers deployment through Systems Manager. Parameter Store supplies runtime settings and secrets; CloudWatch and SNS support monitoring and notifications. The deployment uses Singapore (`ap-southeast-1`) for application infrastructure and a **USD 200 AWS credit budget for development and demonstration**.

## Workshop sections

| Section | What you will do |
| --- | --- |
| [5.1. Workshop overview](5.1-section/) | Understand the application workflow and the roles of the services in the team's architecture diagram. |
| [5.2. Prerequisites](5.2-section/) | Prepare AWS access, networking, IAM permissions and development tools. |
| [5.3. Amazon Cognito Setup](5.3-section/) | Configure the user pool, SPA client and sign-in settings. |
| [5.4. Amazon RDS PostgreSQL 16 Setup](5.4-section/) | Create the private PostgreSQL database and verify connectivity. |
| [5.5. Amazon SQS & DLQ Setup](5.5-section/) | Configure the AI job queue, retries and dead-letter queue. |
| [5.6. SSM Parameter Store Configuration](5.6-section/) | Store application configuration and secrets in Parameter Store. |
| [5.7. CloudWatch & SNS Monitoring Setup](5.7-section/) | Configure logs, metrics, alarms and email notifications. |
| [5.8. Cost Control with AWS Budgets ($200)](5.8-section/) | Set up the project budget and cost notifications. |
| [5.9. IAM Roles & S3 Artifact Bucket Setup](5.9-section/) | Configure deployment roles and the private S3 release bucket. |
| [5.10. Testing, Validation & Demo](5.10-section/) | Run infrastructure checks, test application flows and prepare the demo. |
| [5.11. Foundation Network & Security Evidence](5.11-section/) | Verify the VPC, routing and security groups. |
| [5.12. EC2, EBS, Elastic IP & SSM Runtime](5.12-section/) | Inspect EC2, storage, Elastic IP and Systems Manager. |
| [5.13. Domain, S3 & Delivery Architecture](5.13-section/) | Review domain settings, S3 and the delivery architecture. |
| [5.14. GitHub OIDC & CI/CD Evidence](5.14-section/) | Verify GitHub OIDC roles and CI/CD runs. |
| [5.15. Cognito Authentication & Verification](5.15-section/) | Verify Cognito configuration and application authentication. |
| [5.16. Clean Up](5.16-section/) | Remove project resources after the demo. |

## Expected outcome

A deployment that serves the frontend and API over HTTPS, processes AI jobs asynchronously and supports the workflow from reviewed questions to published exam exports. Validate that outcome with application checks, workflow logs and a demo run; the linked runbooks provide the setup and verification steps.

**Start with [Workshop overview](5.1-section/), then follow the sections in order.**

Source: [AI Exam Maker repository](https://github.com/flwndyy/new-ai-exam-maker), [project context](https://github.com/flwndyy/new-ai-exam-maker/blob/9d96699742b008daa1546ee4e8d4fd033068653a/docs/context.md) and [AWS deployment runbook](https://github.com/flwndyy/new-ai-exam-maker/blob/9d96699742b008daa1546ee4e8d4fd033068653a/docs/aws-runbook.md).

Sections 5.2–5.10 and their screenshots are reused with permission from [the workshop by Tran Gia Bao](https://trangiabao2005.github.io/AWS-Workshop/5-workshop/).

Sections 5.11–5.16 and their screenshots are reused with permission from [the workshop by Huu Phuoc](https://huuphuoc-nh.github.io/fcj-workshop-template/).
