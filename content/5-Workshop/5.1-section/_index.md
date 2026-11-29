---
title: "Workshop overview"
weight: 1
chapter: false
pre: "<b>5.1. </b>"
---

## Introducing AI Exam Maker

**AI Exam Maker** helps Vietnamese high school teachers prepare questions and exams with AI. Teachers choose a subject, grade, chapter, question type and cognitive level. Generated content enters a draft workflow so teachers can check it before review and approval.

The project combines **Next.js, ASP.NET Core .NET 10 and PostgreSQL** with AWS services. It connects question generation, a reusable question bank, exam composition, review and export while keeping academic decisions with human reviewers.

This workshop explains the project's architecture and deployment flow within the FCJ/FCAJ program. It is based on [repository revision `6acd772`](https://github.com/flwndyy/new-ai-exam-maker/blob/6acd772e1a2206689afb78286a713ed7711c39e6) and the architecture diagram supplied by the team.

## Workshop objectives

By completing the practical sections, readers should be able to:

- Explain how a static frontend, API and worker run together on one EC2 instance.
- Distinguish website traffic, asynchronous AI processing and deployment traffic.
- Describe the roles of Cognito, security groups, IAM and Parameter Store.
- Follow question and exam-version workflows, including human review and content snapshots.
- Check releases, logs and AI usage limits within a development and demonstration budget.

## AWS architecture

![AI Exam Maker AWS architecture numbered 1–16: Cognito, Nginx, API and worker on EC2, SQS, Bedrock, RDS PostgreSQL, Parameter Store, CloudWatch and CI/CD through S3 and SSM.](/images/architecture/ai-exam-maker-aws-numbered.png)


*AI Exam Maker architecture supplied by the project team, numbered 1–16. EC2 t4g.small (ARM64) hosts the frontend, API and worker; RDS PostgreSQL 16 uses db.t4g.micro, Single-AZ. Click the image to view it at full size.*

Application infrastructure is located in **ap-southeast-1 (Singapore)**. EC2 runs in a public subnet with an Elastic IP, while RDS runs in a private subnet. The application's DNS points to the Elastic IP. Nginx terminates HTTPS using a Let's Encrypt certificate.

| Component | Responsibility |
| --- | --- |
| VPC, subnets and Internet Gateway | Separate the public EC2 access layer from the private database layer. |
| EC2 `t4g.small`, ARM64 | Host Nginx, the static frontend, .NET API and .NET Worker on one demo-sized instance. |
| Nginx and Next.js | Serve the Next.js static export and proxy `/api/*` to the internal API. Port 80 handles ACME challenges and HTTPS redirects; port 443 serves the application. |
| ASP.NET Core API | Authenticate users, enforce permissions, manage questions/exams, check request quotas and create AI jobs. |
| .NET Worker, SQS and DLQ | Process AI jobs outside HTTP requests and handle queue retries, recovery and failures. |
| Amazon Bedrock | Generate questions and optionally perform independent answer verification. |
| Amazon RDS PostgreSQL | Store application users, catalog data, questions, exam versions, snapshots, jobs and audit logs. |
| Amazon Cognito | Provide Authorization Code + PKCE sign-in. Administrators provision users; self-registration is disabled. |
| S3 and GitHub Actions | Store release packages in S3 and build/deploy them through IAM roles assumed with OIDC. |
| Systems Manager | Use Session Manager for administration without inbound SSH and Run Command for EC2 deployment. |
| Parameter Store and AWS KMS | Store configuration and secrets; protect SecureString values with KMS encryption and IAM-controlled decryption. |
| CloudWatch and SNS | Collect logs and metrics, evaluate alarms and deliver notifications to configured destinations. |

**RDS PostgreSQL 16 uses `db.t4g.micro`, Single-AZ**, inside a private subnet and accepts PostgreSQL connections only from the EC2 security group. Numbers 1–16 identify components; the connections distinguish user traffic, AI processing and deployment flows.

The current deployment uses no CloudFront, ALB, NAT Gateway or RDS Multi-AZ. S3 stores CI/CD releases; visitors receive the website from Nginx on EC2. This keeps the demo architecture small, with one instance serving the frontend, API and worker.

Persistent application data stays in Singapore, but the Bedrock `global.*` inference profile may route AI processing to other regions. Teachers should avoid including personal data or copied copyrighted material in the free-text notes sent to AI.

## Main application flow

1. **Sign in:** Cognito authenticates the teacher. The API validates the access token and internal user account, then checks role, department and ownership.
2. **Request questions:** the teacher selects generation criteria. The API checks permissions and request quota, creates a `Queued` job and sends its `jobId` to SQS. The frontend polls for progress.
3. **Generate:** the worker claims the job to prevent duplicate processing, checks token limits before each Bedrock call, then parses and validates the output.
4. **Filter and verify:** duplicate questions are dropped within the batch or against the bank in the same subject/chapter. The job records the total dropped. Optional answer verification covers multiple-choice, true/false and short-answer questions; essays require human assessment.
5. **Review drafts:** AI questions are stored as `Draft`. The teacher checks the content, answers and explanations, marks the questions as reviewed and submits them.
6. **Approve questions:** a department head in the same department, or an administrator, approves or returns them with feedback. Authors cannot review their own work.
7. **Compose and review an exam:** the teacher submits a version using `Approved` questions. Submission captures a content snapshot and hash for review.
8. **Publish and export:** an administrator publishes the approved version. Access rules separate the student sheet from the answer key and explanations. Browser printing provides PDF export.

The worker deletes an SQS message only after results are committed. Idempotency, heartbeats and retries help prevent duplicate records and recover progress after redelivery or interruption.

## Deployment and operations

**GitHub Actions → S3 → SSM Run Command → EC2 → Nginx**

When matching changes reach `main`, the frontend workflow builds Next.js into `out/`, packages a release with a SHA-256 checksum and uploads it to private S3. SSM instructs EC2 to download, verify and extract the release, then switch the `current` symlink. The script retains up to **five frontend releases** and can restore the previous release if deployment checks fail.

A separate backend workflow publishes the API and Worker for `linux-arm64`, includes an EF Core migration bundle and deploys through S3 and SSM. Parameter Store supplies runtime configuration; EC2 uses its instance role and Actions uses OIDC instead of long-lived AWS access keys in source code.

The project has **USD 200 in AWS credit for development and demonstration**, rather than a monthly operating allowance. Application quotas and token limits control AI usage; AWS Budgets notifications do not automatically stop services.

## Scope and implementation status

The reviewed repository contains frontend, backend and worker code, tests, deployment scripts and runbooks. This overview therefore describes an implemented codebase rather than an empty project plan. Code and workflows alone do not establish that every end-to-end flow has passed in AWS; demo results still require deployment logs and operational checks.

The application focuses on preparing and exporting exams. Online exam delivery, student submissions and automatic grading are outside this workshop's scope.

## References

- [Project context: scope, workflow and architecture](https://github.com/flwndyy/new-ai-exam-maker/blob/6acd772e1a2206689afb78286a713ed7711c39e6/docs/context.md).
- [AWS runbook: networking, EC2, RDS, DNS and HTTPS](https://github.com/flwndyy/new-ai-exam-maker/blob/6acd772e1a2206689afb78286a713ed7711c39e6/docs/aws-runbook.md).
- [Frontend CI/CD through S3, SSM and EC2](https://github.com/flwndyy/new-ai-exam-maker/blob/6acd772e1a2206689afb78286a713ed7711c39e6/docs/aws-o7-frontend-cicd.md).
- [Worker generation, deduplication and verification](https://github.com/flwndyy/new-ai-exam-maker/blob/6acd772e1a2206689afb78286a713ed7711c39e6/backend/src/ExamMaker.Application/Ai/Worker/AiJobProcessor.cs).
- [Question review](https://github.com/flwndyy/new-ai-exam-maker/blob/6acd772e1a2206689afb78286a713ed7711c39e6/docs/a6-question-workflow.md) and [exam versions, snapshots and publishing](https://github.com/flwndyy/new-ai-exam-maker/blob/6acd772e1a2206689afb78286a713ed7711c39e6/docs/a7-exam-workflow.md).
