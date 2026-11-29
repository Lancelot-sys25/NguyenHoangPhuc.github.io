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
| [5.2. Tools and AWS prerequisites](5.2-section/) | Prepare development tools, AWS access, domain configuration and Bedrock access. |
| [5.3. AWS architecture](5.3-section/) | Follow website traffic, AI jobs, database connections and deployment paths. |
| [5.4. Deployment sequence](5.4-section/) | Set up networking and dependent services before deploying the application. |
| [5.5. EC2 and PostgreSQL](5.5-section/) | Configure the ARM64 host, independent API/worker services and private database. |
| [5.6. AI jobs with SQS and Bedrock](5.6-section/) | Track queued jobs, retries, duplicate filtering and human review. |
| [5.7. HTTPS and access control](5.7-section/) | Configure Nginx HTTPS, Cognito sign-in and permissions for questions and exams. |
| [5.8. CI/CD with S3 and SSM](5.8-section/) | Build versioned releases and deploy through private S3 and Systems Manager. |
| [5.9. Testing and monitoring](5.9-section/) | Validate the exam workflow, access controls, monitoring and recovery. |
| [5.10. Resource cleanup](5.10-section/) | Retain required backups and remove demo resources when they are no longer needed. |

## Expected outcome

A deployment that serves the frontend and API over HTTPS, processes AI jobs asynchronously and supports the workflow from reviewed questions to published exam exports. Validate that outcome with application checks, workflow logs and a demo run; the linked runbooks provide the setup and verification steps.

**Start with [Workshop overview](5.1-section/), then follow the sections in order.**

Source: [AI Exam Maker repository](https://github.com/flwndyy/new-ai-exam-maker), [project context](https://github.com/flwndyy/new-ai-exam-maker/blob/6acd772e1a2206689afb78286a713ed7711c39e6/docs/context.md) and [AWS deployment runbook](https://github.com/flwndyy/new-ai-exam-maker/blob/6acd772e1a2206689afb78286a713ed7711c39e6/docs/aws-runbook.md).
