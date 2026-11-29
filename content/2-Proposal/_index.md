---
title: "Proposal"
date: 2026-11-28
weight: 2
chapter: false
pre: "<b>2. </b>"
---

# AI EXAM MAKER – AI-Assisted Question Generation and Exam Management Platform

## Cost-Optimized AWS Architecture for Asynchronous AI Question Generation and Department-Level Exam Approval

---

### 1. Executive Summary

#### 1.1. Introduction

AI Exam Maker is a web application that helps Vietnamese high school teachers prepare exams with the support of generative AI. A teacher selects a subject, grade, chapter, question type, and cognitive level, adds an optional short note, and the system generates draft questions in the background through Amazon Bedrock. Generated questions are validated, filtered for duplicates, optionally verified by a second model call, and saved as drafts that the teacher must review before submitting them for approval.

Approved questions form a reusable question bank for each subject department. Teachers assemble exams from that bank, and each exam is managed through versions: submitting a version freezes its content as a snapshot, a department head reviews it, and an administrator publishes the official version. Approved versions can be exported as a student paper and a separate answer document. The whole workflow runs on AWS within a USD 200 credit budget for development and demonstration.

#### 1.2. User Roles

- **Teacher:** Generates questions with AI within a daily quota, manages their own questions and exams, and submits them for review.
- **Department Head:** Has all teacher permissions and reviews questions and exam versions created by other members of the same department.
- **Administrator:** Manages users, departments, subjects, and chapters; publishes and unpublishes exam versions; views audit logs and AI usage; reviews content when no other department head is available. Administrators do not create questions or exams.

#### 1.3. Functional Scope

- Sign-in with Amazon Cognito (Authorization Code + PKCE), three roles, department-based authorization
- Administrator-managed user accounts with self sign-up disabled
- AI question generation by subject, grade, chapter, question type, cognitive level, and teacher note
- Asynchronous generation jobs through Amazon SQS and a dedicated worker, with job status polling
- Structural validation, duplicate filtering, and optional independent answer verification of AI output
- Question bank with a review workflow (draft, submitted, approved, rejected, archived) and revision tracking
- Exam assembly, exam versions with content snapshots, version review, and publication
- Student paper and answer document export (PDF through the browser, KaTeX for formulas)
- Audit log for every state change, AI quota and token tracking, AI usage and estimated cost report
- Deployment on AWS with CI/CD, monitoring, alarms, and budget alerts

#### 1.4. Proposal Scope Limitations

This phase delivers a cost-optimized demonstration environment in a single AWS Region. Uploading documents as AI context, automatic exam assembly from a blueprint, multiple exam variants, DOCX export, online exam delivery, student submissions, and automatic grading are out of scope. The deployment uses one EC2 instance and a Single-AZ database without a load balancer, NAT Gateway, or CDN, so it is not designed for production-level availability.

---

### 2. Project Goals

#### 2.1. General Objective

Build a working web application on AWS that lets teachers draft exam questions with AI, review and approve them within their department, assemble versioned exams, and export official exam papers, while keeping AI cost and data handling under control within a USD 200 budget.

#### 2.2. Specific Objectives

- Generate draft questions with Amazon Bedrock through an asynchronous job that does not block the user interface.
- Validate every AI response against the schema of each question type before saving it.
- Remove generated questions that duplicate existing questions in the same subject and chapter.
- Require teachers to mark AI-generated questions as reviewed before submitting them.
- Enforce department-level review in which no user can approve their own content.
- Freeze exam content at submission with snapshots and a content hash, so later question edits do not change submitted versions.
- Allow at most one published version per exam at any time.
- Export the student paper from a whitelist of permitted fields so answers never appear in it.
- Enforce per-user and system-wide AI quotas and token ceilings before every model call.
- Deploy with GitHub Actions using OIDC and SSM Run Command, without long-lived access keys or SSH.
- Monitor the system with CloudWatch alarms, SNS email notifications, and AWS Budgets alerts.

#### 2.3. Completion Criteria

| Criteria Category | Target Deliverable |
| --- | --- |
| **Business Flow** | The main demo flow runs end to end: a teacher generates questions, reviews them, and submits them; a head approves; the teacher assembles and submits an exam; the head approves it; an administrator publishes it; the student paper and answer document are exported. |
| **AI Processing** | Jobs move through Queued, Running, Succeeded, or Failed; repeated SQS messages do not create duplicate questions; quotas and token ceilings are enforced. |
| **Authorization** | The three roles and department scope follow the permission matrix; self-review is rejected; answer documents are visible only to authorized users. |
| **Exam Integrity** | Submitted versions are immutable; every question must be approved before an exam version is submitted; only one published version exists per exam. |
| **Cloud Deployment** | Cognito, EC2, RDS, SQS, Bedrock, and Parameter Store run in ap-southeast-1; frontend and backend deploy through CI/CD; the database restore has been tested once. |
| **Operations & Cost** | 10 CloudWatch alarms and budget alerts at 50%, 80%, and 100% are active; total spending stays within USD 200. |

---

### 3. Problem Statement

#### 3.1. Slow Manual Question Writing

Writing questions that match a chapter and cognitive level takes significant time for every exam. AI Exam Maker generates draft questions from structured parameters so teachers can start from a draft instead of a blank page.

#### 3.2. Scattered Questions and Exam Files

Questions and exams are often stored in separate documents, which makes reuse and version tracking difficult. AI Exam Maker keeps questions in a shared, searchable bank and manages each exam through numbered versions.

#### 3.3. Unverified AI Output

Generated questions may contain wrong answers or explanations that do not match the question. AI Exam Maker validates the structure, can verify answers with an independent model call, and always requires teacher review and department approval.

#### 3.4. Unclear Approval Status

Without a defined workflow, it is hard to know which questions and exams were approved and by whom. AI Exam Maker uses explicit state machines and records every transition in an audit log.

#### 3.5. Risk of Leaking Answers

An exam file prepared for students can accidentally include answers. AI Exam Maker builds the student paper only from permitted fields and serves the answer document through a separate, permission-checked endpoint.

#### 3.6. Long-Running AI Requests

Calling a language model can take tens of seconds and may fail temporarily. AI Exam Maker sends generation requests to Amazon SQS and processes them in a worker with retries, a dead-letter queue, and recovery for stalled jobs.

#### 3.7. Variable AI Cost Under a Fixed Budget

AI usage grows with the number of requests and is billed per token, while the project has a fixed credit. AWS Budgets only sends alerts, so AI Exam Maker enforces request quotas and token ceilings inside the application.

---

### 4. Solution Architecture

AI Exam Maker uses a compact AWS architecture in the ap-southeast-1 (Singapore) Region. A single EC2 instance runs Nginx, the .NET API, and the AI worker. Nginx serves the static frontend and forwards API requests, Amazon RDS for PostgreSQL stores the data in a private subnet, Amazon SQS decouples AI jobs, and Amazon Bedrock generates questions. Load balancers, NAT Gateways, a CDN, and Multi-AZ deployment are intentionally excluded to fit the budget.

#### 4.1. Design Principles

- The frontend is a static export with no Node.js server; all data goes through the REST API.
- Authorization is decided by the backend using the user record in PostgreSQL (role, department, active status), not only token claims.
- Every AI call goes through SQS and an idempotent worker; AI output is untrusted and always saved as a draft.
- Submitted exam versions are never modified in place, and exports read only from snapshots.
- No long-lived access keys and no inbound SSH; services use IAM roles with least privilege.
- Cost comes first: managed free-tier services are preferred, and availability trade-offs are accepted and documented.

#### 4.2. Solution Components

| Component | Role in System |
| --- | --- |
| **Frontend** | **Next.js** App Router with TypeScript, Tailwind CSS, TanStack Query, and **KaTeX**, built as a static export and served by Nginx. |
| **DNS & Domain** | An A record at the domain provider points `app.<domain>` to the **Elastic IP** of the EC2 instance; Route 53 is not used. |
| **Networking (VPC)** | One **VPC** with a public subnet for EC2 and private subnets for RDS, an **Internet Gateway**, and **Security Groups**; no NAT Gateway. |
| **Compute (EC2)** | **EC2 t4g.small** (ARM64) running **Nginx** with a **Let's Encrypt** certificate, the **.NET 10 API**, and the **.NET Worker** under systemd. |
| **Authentication** | **Amazon Cognito** User Pool with three groups, Managed Login, and self sign-up disabled. |
| **Database** | **Amazon RDS for PostgreSQL 16** (db.t4g.micro, Single-AZ, encrypted, TLS required, automated backups). |
| **Asynchronous Queue** | **Amazon SQS** standard queue for AI jobs with a **dead-letter queue** after 3 receives. |
| **AI Model** | **Amazon Bedrock** Converse API with Claude Haiku 4.5 for development and Claude Sonnet 4.6 for the demo, through `global.*` inference profiles. |
| **Configuration & Secrets** | **SSM Parameter Store** with AWS-managed **KMS** keys for connection strings, model IDs, quotas, and Cognito IDs. |
| **Monitoring & Cost** | **Amazon CloudWatch** logs (7-day retention) and 10 alarms, **Amazon SNS** email notifications, and **AWS Budgets** alerts. |
| **CI/CD & Administration** | **GitHub Actions** with OIDC roles, **Amazon S3** for release packages, **SSM Run Command** for deployment, and **Session Manager** instead of SSH. |

#### 4.3. Main Workflow Steps

1. A **user** opens `https://app.<domain>`; the domain resolves to the Elastic IP, and the request enters the VPC through the **Internet Gateway**.
2. **Nginx** on the EC2 instance terminates HTTPS and returns the static frontend.
3. The user signs in through **Amazon Cognito** and receives an access token.
4. The browser calls `/api/*`; Nginx forwards the request to the **.NET API**, which validates the token and loads the user's role and department from **RDS PostgreSQL**.
5. When a teacher requests question generation, the API checks permissions and quota, creates a job in the database, and sends the job ID to **Amazon SQS**.
6. The **.NET Worker** receives the message, claims the job, and calls **Amazon Bedrock**; it checks token ceilings before each model call.
7. The worker validates the response, removes duplicates, optionally verifies answers, and saves the draft questions and job result in one database transaction. The frontend polls the job status.
8. Review, approval, exam assembly, publication, and export run through the API and the database.
9. The API and worker read configuration and secrets from **Parameter Store** encrypted with **AWS KMS**, and send logs to **Amazon CloudWatch**, whose alarms notify the team through **Amazon SNS**.
10. For deployment, **GitHub Actions** assumes an **IAM** role through OIDC, uploads the build to **Amazon S3**, and triggers **SSM Run Command**; the EC2 instance downloads the release, runs database migrations, switches the active release, and restarts the services. Administrators access the instance through **Session Manager**.

#### 4.4. Overall Architecture Diagram

![AI Exam Maker AWS architecture numbered 1–16: Cognito, Nginx, API and worker on EC2, SQS, Bedrock, RDS PostgreSQL, Parameter Store, CloudWatch and CI/CD through S3 and SSM.](/images/architecture/ai-exam-maker-aws-numbered.png)

*AI Exam Maker architecture supplied by the project team, numbered 1–16. EC2 t4g.small (ARM64) hosts the frontend, API and worker; RDS PostgreSQL 16 uses db.t4g.micro, Single-AZ. Click the image to view it at full size.*

#### 4.5. Security, Observability & Cost Control

- HTTPS for all user traffic, with TLS terminated by Nginx using a Let's Encrypt certificate renewed automatically.
- The EC2 security group opens only ports 443 and 80 (80 for certificate validation); SSH is closed and administration uses Session Manager.
- RDS sits in a private subnet and accepts connections on port 5432 only from the EC2 security group, with encryption and TLS enforced.
- Permissions are checked in the backend for every request based on role, department, ownership, and content state.
- AI output and teacher notes are treated as untrusted data: the note is isolated in the prompt, output is validated against a schema, and content is sanitized before display.
- Bedrock `global.*` inference profiles may process prompts outside Singapore; the interface warns teachers not to enter personal data or copyrighted material.
- CloudWatch alarms cover DLQ depth, API 5xx errors, worker heartbeat, stuck jobs, EC2, EBS, and RDS, within the 10 free alarms.
- Request quotas, token ceilings, and AWS Budgets alerts control spending; EC2 and RDS are stopped outside working hours.

---

### 5. Project Timeline

The implementation runs over two weeks, from 17/11/2026 to 01/12/2026, with two developers and two operations members working in parallel. If the schedule slips, optional items are cut in a predefined order while the main demo flow is kept.

| Time | Focus | Core Tasks | Deliverables |
| --- | --- | --- | --- |
| **Phase 0 (17–19/11)** | Foundations | Agree on the ERD and OpenAPI contract; set up repository rules and CI; estimate the budget; finalize AWS decisions | Approved ERD and API contract; protected branches; budget table; decision log |
| **Phase 1 (20–24/11)** | Platform | .NET solution, EF Core migrations and seed data, authentication and user management, catalog API; Next.js static frontend and sign-in; AI generation core; VPC, EC2, Cognito, RDS, SQS, Parameter Store | Backend and frontend running with real sign-in; database migrated and seeded; core AWS resources ready |
| **Phase 2 (25–29/11)** | Features | Question and exam state machines, audit log, review screens; AI job API, worker, and job screens; exam composer and export; CloudWatch alarms, Budgets, CI/CD for frontend and backend | Main demo flow working end to end on AWS; automated deployment |
| **Phase 3 (30/11–01/12)** | Finalization & Demo | End-to-end test of the demo flow, bug fixes, database restore test, budget check, demo preparation; no new features | Demo-ready environment and presentation |

---

### 6. Budget Estimation

The estimate covers two months of development and demonstration in ap-southeast-1, using On-Demand prices from the AWS Pricing Calculator. Only Always Free allowances are counted; the 12-month Free Tier is not assumed. Actual cost depends on usage and current AWS pricing.

#### 6.1. Budget Estimation Assumptions

| Parameter | Assumption |
| --- | --- |
| **Region & Duration** | ap-southeast-1 (Singapore), 2 months |
| **Operating Schedule** | EC2 and RDS run from 07:00 to 23:00 daily (about 480 hours per month) and are stopped overnight |
| **Users** | Up to 20 concurrent users, about 30 demo teacher accounts |
| **AI Quota** | 10 generation requests per user per day, up to 10 questions per request, 100,000 tokens per user per day, 500,000 tokens per day for the system |
| **AI Volume** | About 4,000 input and 4,000 output tokens per job; 500 development jobs per month on Claude Haiku 4.5 and 100 demo jobs per month on Claude Sonnet 4.6 |
| **Storage** | RDS gp3 20 GB plus a 5 GB manual snapshot; S3 up to 5 GB of release packages |
| **Outbound Internet Access** | Through the Internet Gateway with a public IPv4 address; no NAT Gateway |
| **Exclusions** | Domain registration (about USD 10 per year, paid to the domain provider), taxes |

#### 6.2. Estimated Budget (2 Months)

| # | Service Component | Estimation Basis | Cost (USD) |
| --- | --- | --- | --- |
| **1** | Amazon EC2 (t4g.small) | $0.0212/hour × 480 hours × 2 months | 20.36 |
| **2** | Amazon EBS (gp3 30 GB) | 30 GB × $0.096/GB-month × 2 months | 5.76 |
| **3** | Public IPv4 address (Elastic IP) | $0.005/hour × 730 hours × 2 months (charged even when EC2 is stopped) | 7.30 |
| **4** | Amazon RDS for PostgreSQL (db.t4g.micro) | $0.020/hour × 480 hours × 2 months | 19.20 |
| **5** | RDS storage and snapshot | 20 GB × $0.138 + 5 GB × $0.095 per month × 2 months | 6.48 |
| **6** | Amazon S3 | Up to 5 GB and about 50,000 requests per month | 0.80 |
| **7** | Amazon CloudWatch | Logs kept 7 days, 10 alarms; small overage reserved | 3.00 |
| **8** | Amazon Bedrock | Haiku 4.5: 500 jobs × $0.024; Sonnet 4.6: 100 jobs × $0.072; per month × 2 months | 38.40 |
| **9** | Cognito, SQS, SNS, Parameter Store, KMS | Within Always Free limits; Parameter Store standard tier; AWS-managed KMS keys | 0.00 |
| | **Subtotal** | | **101.30** |
| | **Reserve (22.5% of the credit)** | Covers longer running hours or more AI calls | **45.00** |
| | **Total** | | **146.30 ≤ 200.00** |

If EC2 and RDS run 24/7 for the full two months, the cost increases by about USD 20.60, bringing the total to about USD 166.90, still within the USD 200 credit.

#### 6.3. Cost Control Measures

- AWS Budgets sends email alerts at 50%, 80%, and 100% of USD 200, plus a forecast alert at 80%.
- The application limits generation requests per user per day and questions per request, and rejects requests over quota before they are queued.
- The worker checks per-user and system-wide token ceilings before every model call, including repair and verification calls.
- Claude Haiku 4.5 is used during development; Claude Sonnet 4.6 and answer verification are enabled only for the demo.
- EC2 and RDS are stopped outside 07:00–23:00; RDS restarts automatically after 7 days stopped, so the schedule is checked weekly.
- CloudWatch log retention is 7 days and the number of alarms stays within the free tier; S3 artifacts expire after 30 days.
- After the demo, snapshots, unattached EBS volumes, and unused Elastic IP addresses are removed.

#### 6.4. Pricing References

The figures above are planning estimates. Exact prices should be confirmed with the AWS Pricing Calculator before deployment.

- Amazon EC2 On-Demand pricing: https://aws.amazon.com/ec2/pricing/on-demand/
- Amazon EBS pricing: https://aws.amazon.com/ebs/pricing/
- Amazon VPC pricing (public IPv4 addresses): https://aws.amazon.com/vpc/pricing/
- Amazon RDS for PostgreSQL pricing: https://aws.amazon.com/rds/postgresql/pricing/
- Amazon Bedrock pricing: https://aws.amazon.com/bedrock/pricing/
- Amazon S3 pricing: https://aws.amazon.com/s3/pricing/
- Amazon SQS pricing: https://aws.amazon.com/sqs/pricing/
- Amazon Cognito pricing: https://aws.amazon.com/cognito/pricing/
- Amazon CloudWatch pricing: https://aws.amazon.com/cloudwatch/pricing/
- AWS Systems Manager pricing: https://aws.amazon.com/systems-manager/pricing/

---

### 7. Risk Assessment & Mitigation

| # | Risk Description | Impact | Probability | Severity | Mitigation & Contingency Strategy |
| --- | --- | --- | --- | --- | --- |
| **1** | AI generates incorrect answers or explanations | Wrong content could reach an exam | Medium | **High** | Save AI output only as drafts; validate the schema; optional independent answer verification; require "reviewed" marking by the teacher; department approval with a reviewer checklist |
| **2** | AI usage exceeds the budget | Credit runs out before the demo | Medium | **High** | Request quotas and token ceilings checked before every model call; cheaper model during development; verification off during development; budget alerts |
| **3** | Duplicate SQS delivery or worker crash during a job | Duplicate questions or stuck jobs | Medium | **Medium** | Idempotent job claim; unique key per job and question order; result saved in one transaction; lease and heartbeat; periodic recovery; DLQ with an alarm |
| **4** | Unauthorized access to private drafts or answer documents | Exam content or answers leak | Low | **Critical** | Backend authorization from the database on every request; resource-level checks; whitelist-based student export; automated tests for the permission matrix |
| **5** | Teacher enters personal data or copyrighted text in the AI note | Data processed outside Singapore by the `global.*` profile | Medium | **Medium** | Fixed warning under the note field; prompt contains no account data; model invocation logging disabled; usage rule communicated to teachers |
| **6** | Prompt injection through the teacher note | Model ignores instructions or returns unsafe content | Medium | **Medium** | Note encoded as data in an isolated prompt block; strict output schema; output saved only as drafts and sanitized before display |
| **7** | Single EC2 instance or Single-AZ RDS failure | Service unavailable during the demo | Low | **High** | Accepted trade-off for the demo; systemd restarts services; automated RDS backups and a tested restore; 5 releases kept for rollback |
| **8** | EC2 exposed directly to the internet without a CDN or WAF | Higher exposure to scanning and abusive traffic | Medium | **Medium** | Only ports 443 and 80 open; SSH closed; HTTPS only; rate limiting and quotas on AI endpoints; CloudWatch 5xx alarm |
| **9** | Tight two-week schedule | Features not ready for the demo | High | **High** | Parallel work by four members; predefined order for cutting optional items; main demo flow has priority; no new features in the final phase |
| **10** | Bedrock model becomes unavailable or reaches end of life | AI generation stops working | Low | **Medium** | Model ID stored in Parameter Store; verification script checks that the inference profile is active; switch models by changing configuration, without code changes |

---

### 8. Conclusion & Expected Outcomes

AI Exam Maker combines AI-assisted question drafting with an accountable review workflow. Questions generated by Amazon Bedrock are validated and checked before teachers review them, department heads approve them, and exams are frozen as versioned snapshots before publication. The architecture keeps AI processing asynchronous and recoverable, enforces permissions in the backend, and controls cost through quotas, token ceilings, and a compact deployment.

At the end of the implementation period, the team expects to deliver a working demonstration on AWS that covers the full flow from AI question generation to exam publication and export, together with deployment scripts, runbooks, monitoring, and a budget that stays within the USD 200 credit.

| Deliverable Category | Target Outcome |
| --- | --- |
| **Product** | Web application in Vietnamese covering question generation, question bank, review, exam versions, publication, and export for three roles |
| **Technical** | .NET 10 API and worker, Next.js static frontend, PostgreSQL schema with migrations, automated tests for workflows and permissions |
| **Operations** | CI/CD through GitHub Actions, OIDC, and SSM; CloudWatch alarms with SNS email; budget alerts; runbooks and a tested database restore |
| **Future Development** | Document-based generation, exam blueprints and multiple variants, DOCX export; higher availability (load balancer, Multi-AZ) if the system moves toward production |
