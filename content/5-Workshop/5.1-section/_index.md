---
title: "Workshop overview"
weight: 1
chapter: false
pre: "<b>5.1. </b>"
aliases: ["/vi/5-workshop/5.1-section/"]

---

## Workshop overview

### The problem

Teachers need to prepare questions that fit a subject, grade, chapter, question type, and cognitive level. They also need to review answers, reuse approved questions, and know which exam version was authorized. AI can help draft content, but it cannot replace a teacher's academic judgment.

### Proposed end-to-end flow

1. A teacher signs in and requests AI-generated questions.
2. The API checks authorization and quota, records a job, and places its ID on Amazon SQS.
3. A worker calls Amazon Bedrock and saves structurally valid results as **Draft** questions.
4. The teacher checks and edits each draft, marks AI content as reviewed, and submits it.
5. A department head approves or rejects the question. No one may approve their own work.
6. The teacher assembles an exam from approved questions and submits an exam version. Submission creates a content snapshot.
7. A department head approves the version; an administrator publishes it. Student and answer-key views have different access rules.

### What this workshop covers

The design uses a statically exported Next.js frontend on private Amazon S3 behind CloudFront. An HTTPS API origin runs Nginx, an ASP.NET Core API, and a .NET worker on EC2. PostgreSQL on Amazon RDS stores application data; SQS and a dead-letter queue handle AI jobs; Cognito, IAM, Parameter Store, and CloudWatch support identity, permissions, configuration, and monitoring.

The team has **USD 200 in AWS credit for development and demo**, not a fixed monthly operating budget. Application quotas and token limits are required because a budget alert alone does not stop AI requests.

> **Status:** The linked repository currently contains the design and task plan, but no runnable application in its frontend, backend, or infrastructure folders. The following sections describe intended implementation and checks.
