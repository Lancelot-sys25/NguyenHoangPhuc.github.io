---
title: "AWS architecture"
weight: 3
chapter: false
pre: "<b>5.3. </b>"
---

## Architecture of AI Exam Maker

![AI Exam Maker AWS architecture numbered 1–16, with EC2, Nginx, API, worker, private RDS, SQS, Bedrock and deployment services.](/images/architecture/ai-exam-maker-aws-numbered.png)

*Architecture diagram supplied by the project team. Numbers identify components; connections show request, AI and deployment paths.*

## Request and deployment paths

| Path | Flow |
| --- | --- |
| Website | Browser accesses the application's domain over HTTPS; Nginx on EC2 serves the Next.js static export. |
| API | Browser calls the same domain at `/api/v1/...`; Nginx forwards `/api/*` to the API on loopback port 5000. |
| Sign-in | Cognito performs Authorization Code + PKCE sign-in; the API validates access tokens and reads internal user permissions from PostgreSQL. |
| AI job | The API creates a job and sends its ID to SQS. The worker claims the job, calls Bedrock, validates results and saves draft questions. |
| Data | The API and worker connect to private RDS PostgreSQL 16. The RDS security group accepts port 5432 only from the EC2 security group. |
| Deployment | GitHub Actions assumes an IAM role through OIDC, uploads a release to private S3 and invokes SSM Run Command on EC2. |
| Operations | Parameter Store supplies configuration; CloudWatch receives logs/metrics and sends alarm notifications through SNS. |

## Network and compute decisions

Nginx, the static frontend, API and worker share one EC2 `t4g.small` ARM64 instance. RDS uses `db.t4g.micro`, Single-AZ. The DB subnet group spans private subnets in two Availability Zones while the database instance remains Single-AZ.

The application's DNS record points directly to the Elastic IP. The current deployment does not use CloudFront, ALB or NAT Gateway. S3 stores release packages rather than serving the public frontend.

Persistent application infrastructure is in Singapore. Bedrock's global inference profile can route AI processing elsewhere. The single host and Single-AZ database are choices for the demo budget and introduce availability limits.

References: [project architecture](https://github.com/flwndyy/new-ai-exam-maker/blob/6acd772e1a2206689afb78286a713ed7711c39e6/docs/context.md), [networking runbook](https://github.com/flwndyy/new-ai-exam-maker/blob/6acd772e1a2206689afb78286a713ed7711c39e6/docs/aws-o2-vpc-security-groups.md), [Nginx configuration](https://github.com/flwndyy/new-ai-exam-maker/blob/6acd772e1a2206689afb78286a713ed7711c39e6/infra/nginx/exammaker.conf.example).
