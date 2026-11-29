---
title: "Blog 2: Introducing AI Exam Maker"
weight: 2
chapter: false
pre: "<b>3.2. </b>"
---

# Introducing AI Exam Maker: AI-Assisted Question Generation and Exam Management on AWS

## 1. Background & The Exam Preparation Challenge

Preparing an exam involves more than writing questions. Teachers must select appropriate topics, balance cognitive levels, verify answers, and coordinate reviews within their subject department. When questions and exam documents are scattered across separate files, reusing content and identifying the approved version becomes difficult.

Generative AI can accelerate question drafting, but its output still requires careful inspection. A generated question may contain an incorrect answer, an inconsistent explanation, or content that does not match the requested learning objectives.

Our team is building **AI Exam Maker** to connect AI-assisted drafting with a controlled exam preparation workflow. The application provides question generation, a reusable question bank, question approval, exam versioning, publication, and export for Vietnamese high school teachers.

The project is developed within the FCJ/FCAJ program, with a **USD 200 AWS credit budget for development and demonstration**. This constraint influences both the deployment architecture and the controls around AI consumption.

## 2. Architectural Design: How AI Exam Maker Operates

AI Exam Maker combines a static frontend, a .NET API, an asynchronous worker, and PostgreSQL. Its frontend screens and backend services cover the workflow from question generation to exam publication and export.

![AI Exam Maker AWS architecture numbered 1–16: Cognito, Nginx, API and worker on EC2, SQS, Bedrock, RDS PostgreSQL, Parameter Store, CloudWatch and CI/CD through S3 and SSM.](/images/architecture/ai-exam-maker-aws-numbered.png)

*AI Exam Maker architecture supplied by the project team, numbered 1–16. EC2 t4g.small (ARM64) hosts the frontend, API and worker; RDS PostgreSQL 16 uses db.t4g.micro, Single-AZ. Click the image to view it at full size.*

The architecture consists of five core components:

- **Static Frontend Delivery:** The frontend uses Next.js App Router, TypeScript, and Tailwind CSS, built as a static export. Nginx on the EC2 instance serves these files directly and forwards `/api/*` requests to the .NET API, so the web application and API share one domain. Amazon S3 stores release packages used during deployment.

- **Authentication and Authorization:** Amazon Cognito handles sign-in. The API validates access tokens and checks the user’s role, department, and active status in PostgreSQL. Authorization also considers resource ownership and workflow state.

- **Backend and Persistent Storage:** ASP.NET Core Web API on .NET 10 implements business operations, with Entity Framework Core handling persistence. The API and a separate .NET Worker share one EC2 instance. Amazon RDS for PostgreSQL runs Single-AZ in a private subnet.

- **Asynchronous AI Generation:** The API creates a generation job and sends its identifier to Amazon SQS. The worker calls Amazon Bedrock, validates the response, and saves generated questions as drafts. The frontend polls the API to display job status. Controlled retries and a dead-letter queue support failure recovery.

- **Deployment and Operational Controls:** The deployment workflow uses GitHub Actions with OIDC and SSM Run Command, avoiding long-lived AWS access keys and inbound SSH access. Parameter Store supplies sensitive configuration, IAM limits permissions, and CloudWatch supports monitoring. CloudWatch alarms connect to Amazon SNS for email notifications.

Users reach the application through a domain pointing to the EC2 instance’s Elastic IP. Nginx terminates HTTPS using a Let’s Encrypt certificate.

To fit the demonstration budget, the deployment does not use a CDN, an Application Load Balancer, a NAT Gateway, or Multi-AZ. These choices limit availability and would need reassessment for a larger production deployment.

## 3. Workflow Tour: From AI-Generated Questions to Published Exams

The application connects generation, review, approval, exam assembly, and publication through explicit workflow states.

**Step 1 — Configure a generation request**

A teacher selects the subject, grade, chapter, question type, and cognitive level. A free-text note allows additional instructions.

Before accepting the request, the API checks permissions and the daily request quota: **10 requests per user, with up to 10 questions each**. The worker also enforces per-user and system-wide token ceilings **before every model call**.

The interface warns users not to enter personal data or copyrighted material. This matters because the configured Bedrock `global.*` inference profile can route processing outside Singapore.

*[Insert a screenshot of the generation form and data warning here.]*

**Step 2 — Process the request in the background**

The API records the job and sends a message to SQS. The worker claims the job, calls Bedrock, validates the output, and stores the results.

The interface displays queued, running, successful, or failed states. Because SQS can deliver a message more than once, the worker uses job-level safeguards and database constraints to prevent duplicate processing and duplicate writes.

*[Insert a screenshot of the generation job status here.]*

**Step 3 — Review generated questions**

AI-generated questions remain drafts. Teachers inspect the question text, answer options, correct answers, explanations, and mathematical notation.

Duplicate filtering automatically drops repeated questions within the generated batch and questions that match the existing bank for the same subject and chapter. The job page reports how many were removed, rather than displaying a warning on each question.

The teacher must explicitly select **“Đã rà soát” — “Reviewed”** before submitting an AI-generated question for approval.

An optional answer verification step calls the model again to solve the question independently, without showing the original answer. The system records whether the answers agree or disagree. This step applies to **multiple-choice, true/false, and short-answer questions**, and does not apply to essays. It provides an additional review signal rather than proof of correctness.

*[Insert a screenshot showing the review action, duplicate count, and verification result here.]*

**Step 4 — Approve questions within the department**

A department head approves or rejects submitted questions. Rejected questions return with feedback for revision.

Users cannot approve their own content. If the author is a department head, another head in the same department performs the review. When no other head is available, an administrator reviews it instead.

Approved questions become available for reuse within the department.

*[Insert a screenshot of the question approval interface here.]*

**Step 5 — Assemble and submit an exam version**

Teachers select questions from the bank and assemble an exam. Before an exam version can be submitted, **every included question must already be approved**. Exam approval therefore does not replace question approval.

Submission freezes the version’s content through snapshots. Later edits to source questions do not silently change the exam being reviewed.

A department head in the same department, or an administrator, then approves the version or returns it with feedback. Authors cannot review their own exams.

*[Insert a screenshot of exam assembly, approval checks, and version history here.]*

**Step 6 — Publish and export**

An administrator publishes an approved version. **Publication marks an approved version as the official one; each exam has at most one published version at a time.**

Only **submitted, approved, or published versions** can be exported, subject to access permissions. The MVP exports PDF through the browser’s print functionality, with KaTeX rendering mathematical formulas.

The student paper is constructed from an explicit whitelist of permitted fields. Answer and explanation fields are excluded from that representation. A separate answer document is available according to access permissions.

The application supports preparation and export of exam documents. Online exam delivery, student submissions, and automatic grading remain outside its scope.

*[Insert screenshots of the student paper and authorized answer document here.]*

## 4. Engineering Challenges & Design Trade-offs

**Keeping AI output under human control**

Output validation checks structure, automatic duplicate filtering removes repeated questions, and optional independent answer verification provides an additional review signal for supported question types.

Teachers must mark AI-generated questions as reviewed, and an independent reviewer approves them before use in submitted exams. These layers reduce unchecked use of generated content, but they do not guarantee academic correctness.

**Preserving exam integrity**

Question approval, exam approval, and publication are separate operations. Requiring approved questions before exam submission prevents an exam-level decision from bypassing question review.

Snapshots preserve the exact content under review, while the publication rule identifies one official version per exam.

**Protecting private content and answers**

Permissions depend on role, department, ownership, and content state. The API enforces these conditions for each operation.

Student export also applies data minimization: it copies only permitted fields into the printable representation, keeping answers out of the student document.

**Handling retries without duplicate content**

Background jobs must tolerate repeated messages, temporary service failures, and interrupted execution. Job claiming, database constraints, bounded retries, and failure tracking work together to keep processing recoverable.

These safeguards prevent repeated execution from writing the same results twice. Content-level duplicate filtering separately removes questions that repeat others in the generated batch or existing bank.

**Balancing inference access and data location**

The global Bedrock inference profile provides routing flexibility, so AI processing is not limited to Singapore.

The interface makes this trade-off visible and warns teachers against entering personal data or copyrighted material.

**Controlling cost within a small deployment**

Sharing EC2 between the API and worker reduces infrastructure overhead but creates a shared resource and failure boundary. Single-AZ RDS also limits availability.

The API restricts daily generation requests and questions per request. The worker checks token ceilings before each model call, including additional calls for repair or answer verification. AWS Budgets supplies spending alerts; it does not automatically stop services.

## 5. Key Takeaways for Cloud and Application Developers

AI Exam Maker illustrates several practical lessons:

1. **AI generation needs an accountable workflow.** Drafting, teacher review, independent approval, versioning, and publication each serve a different purpose.

2. **Asynchronous processing requires explicit recovery rules.** A queue separates generation from interactive requests, while duplicate delivery and retries require careful handling.

3. **Security includes both access control and output construction.** Resource-level permissions protect content, and whitelisted student exports prevent answer fields from entering the student paper.

4. **Infrastructure choices should expose their trade-offs.** A small demonstration deployment can simplify operations and reduce cost while accepting limits in availability and processing location.

The project takes a multiple-choice-first approach. Its data model, validation, and export logic also support true/false, short-answer, and essay questions. Independent AI answer verification is available for multiple-choice, true/false, and short-answer questions; essays require human assessment.

Future extensions include document-grounded generation, automatic exam assembly from blueprints, multiple exam variants, and DOCX export. Through this project, our team is exploring how AWS and generative AI can support exam preparation while keeping teachers responsible for academic quality and final decisions.

## References

- [AI Exam Bank project repository](https://github.com/flwndyy/new-ai-exam-maker.git)
- [Amazon SQS standard queue delivery](https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/standard-queues.html)
- [AWS Budgets alerts and actions](https://docs.aws.amazon.com/cost-management/latest/userguide/create-cost-budget.html)
