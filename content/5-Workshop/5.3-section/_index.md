---
title: "Architecture"
weight: 3
chapter: false
pre: "<b>5.3. </b>"
aliases: ["/vi/5-workshop/5.3-section/"]

---

## Architecture

![Proposed AI Exam Maker architecture](/images/5-workshop/ai-exam-maker-architecture.svg)

*Proposed architecture from the team's design document. This is not a diagram of deployed resources.*

### Request paths

| Path | Planned flow |
|---|---|
| Website | Browser → CloudFront → private S3 bucket through origin access control (OAC). Next.js is statically exported; browser-side code calls the API. |
| API | Browser → CloudFront `/api/*` behavior → HTTPS Nginx origin on EC2 → ASP.NET Core API → private RDS PostgreSQL. API caching is disabled. |
| Authentication | Browser signs in with Amazon Cognito using Authorization Code with PKCE. The API validates the token, then reads the user's role, department, and active status from PostgreSQL. |
| AI generation | API → SQS job queue → .NET worker on EC2 → Amazon Bedrock → Draft question in PostgreSQL. Failed messages may reach a dead-letter queue. |
| Operations | The EC2 instance profile grants limited AWS access; Parameter Store holds configuration; CloudWatch receives logs, metrics, and alarms. |

The proposed baseline places the API and worker on the same EC2 instance and RDS in a private subnet. It intentionally omits an Application Load Balancer, NAT Gateway, and Multi-AZ to stay within the demo budget. That makes a single instance and a single database Availability Zone potential failure points, so the design must be reassessed before production use.

Static export means the frontend cannot depend on Next.js features that require a running Next.js server, such as Server Actions. Dynamic business data comes from the .NET API.

**Architecture check:** verify that static pages load, `/api/*` reaches the intended origin over HTTPS without caching private responses, and the database is unreachable from the public internet. The diagram and checks are targets, not completed test results.
