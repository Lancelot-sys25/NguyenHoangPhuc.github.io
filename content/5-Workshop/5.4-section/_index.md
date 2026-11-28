---
title: "Implementation steps"
weight: 4
chapter: false
pre: "<b>5.4. </b>"
aliases: ["/vi/5-workshop/5.4-section/"]

---

## Implementation steps

The team task plan divides implementation into foundations, platform setup, features, and demo validation. The sequence below records dependencies without claiming that these steps have been completed.

| Stage | Planned work | Evidence to capture |
|---|---|---|
| 1. Agree on contracts | Confirm the entity model, question and exam state transitions, role matrix, OpenAPI contract, AWS Region, domain, model, and cost estimate. | Reviewed ERD, API contract, architecture decision, and budget calculation. |
| 2. Prepare AWS foundations | Configure Cognito, VPC, security groups, EC2, private RDS, SQS and DLQ, Parameter Store, CloudFront, and S3. | Sanitized configuration screenshots or IaC output; no account ID, secret, or real user data. |
| 3. Build the application | Add the .NET API and worker, PostgreSQL migrations, Next.js static frontend, job status UI, question review, exam versions, and exports. | Working local build, migration result, API contract tests, and feature-level tests. |
| 4. Connect and deploy | Use CI/CD to publish frontend assets and versioned backend releases; configure HTTPS, health checks, and rollback. | Deployment record, reachable HTTPS routes, and a successful health check. |
| 5. Verify the demo flow | Run teacher → AI draft → review → approved question → submitted exam snapshot → approval → publication → separate exports. | A dated test log with expected and actual results, including negative permission cases. |

The team should finish the ERD and API contract before building dependent features. Cognito is needed for the real sign-in flow; RDS and SQS are needed for the integrated AI pipeline. Local tests can use a real local PostgreSQL instance and a fake Bedrock adapter without spending demo credit.

**Documentation rule:** after each stage, add the actual command, configuration, date, and sanitized result to the workshop. Do not treat an unchecked task in `docs/tasks.md` as evidence that a service is running.
