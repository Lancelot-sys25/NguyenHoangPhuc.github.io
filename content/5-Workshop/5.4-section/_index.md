---
title: "Deployment sequence"
weight: 4
chapter: false
pre: "<b>5.4. </b>"
---

## Deploy in dependency order

Use the repository runbooks and scripts in the sequence below. Resource creation and live verification take place in the team's AWS environment.

| Stage | Work | Verification |
| --- | --- | --- |
| 1. Networking | Create the VPC, public EC2 subnet, private DB subnets, Internet Gateway and security groups. | EC2 allows 80/443; SSH stays closed. RDS accepts 5432 only from EC2. |
| 2. Host | Launch Amazon Linux ARM64, attach the instance role and Elastic IP, and prepare Nginx/systemd through SSM. | Session Manager connects; API and worker release paths and service units are ready. |
| 3. Dependencies | Configure Cognito, RDS, SQS/DLQ, Parameter Store, Bedrock access and private S3 release storage. | Run the corresponding verification scripts and confirm required application settings. |
| 4. Domain and TLS | Point DNS to the Elastic IP, serve the ACME challenge, obtain a Let's Encrypt certificate and enable the HTTPS configuration. | HTTP redirects to HTTPS; certificate and frontend routes are valid. |
| 5. Application | Build releases, apply database migrations and deploy API, worker and frontend through S3/SSM. | API health and both services are healthy; frontend assets load. |
| 6. Demo | Sign in, generate and review questions, approve them, submit an exam snapshot, approve/publish and export. | Record expected/actual results, including denied self-review and answer-key access. |

## Application setup

Migrations create the database structure and catalog seed. The initial catalog includes four departments, four subjects and 82 topics. Follow the account bootstrap runbook for the first administrator, then provision application users through the supported administration flow.

The API, Cognito and frontend callback URLs must use the configured environment values. Public frontend configuration is built into the static export; changing those values requires a new frontend build.

## Deployment record

For each stage, retain the source revision, release ID, verification result and any rollback performed. Use the latest setup/verification instructions from the linked runbooks rather than treating a task checkbox as proof of completion.

References: [AWS deployment order](https://github.com/flwndyy/new-ai-exam-maker/blob/6acd772e1a2206689afb78286a713ed7711c39e6/docs/aws-runbook.md), [frontend delivery](https://github.com/flwndyy/new-ai-exam-maker/blob/6acd772e1a2206689afb78286a713ed7711c39e6/docs/aws-o7-frontend-cicd.md), [backend delivery](https://github.com/flwndyy/new-ai-exam-maker/blob/6acd772e1a2206689afb78286a713ed7711c39e6/docs/runbooks/cd-backend.md).
