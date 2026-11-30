---
title : "Testing, Validation & Operational Evidence"
date : 2024-01-01
weight : 13
chapter : false
pre : " <b> 5.13. </b> "
aliases:
  - "/en/5-workshop/5.13-section/"
---

After completing all 10 AWS infrastructure setup sections (**`5.3` through `5.12`**), this section documents the automated CLI validation results, real sanitized HTTP/API probe outputs, CI/CD automated test suite results, **CloudWatch / AWS Budgets** operational evidence, and key **Troubleshooting** lessons learned.

---

### 1. Automated Infrastructure Verification (`5.3` → `5.12`) via CLI

Run the 7 automated verification scripts from the repository root (or AWS CloudShell in `ap-southeast-1`) to confirm that **VPC/SG (`5.3`), IAM/OIDC/S3 (`5.4`), RDS (`5.5`), SQS (`5.6`), Cognito (`5.7`), SSM (`5.8`), EC2/SSM (`5.9`), CI/CD (`5.10`), CloudWatch/SNS (`5.11`), and AWS Budgets (`5.12`)** all report **`ALL CHECKS PASSED`**:

```bash
./infra/cognito/verify-cognito.sh && \
./infra/rds/verify-rds.sh && \
./infra/sqs/verify-sqs.sh && \
./infra/ssm/verify-ssm.sh && \
./infra/cloudwatch/verify-cloudwatch.sh && \
./infra/budgets/verify-budgets.sh && \
./infra/deploy/verify-backend-cd.sh
```

Sanitized verification output (Account IDs and instance/volume IDs are automatically masked by the verification scripts):

```text
==> Verifying Amazon Cognito User Pool, App Client & RBAC Groups (ap-southeast-1, env=dev)...
[PASS] SSM Cognito parameters exist under '/exammaker/dev/Cognito/' (5/5)
[PASS] User Pool 'exammaker-dev-users' exists (Tier=ESSENTIALS, AllowAdminCreateUserOnly=true, MFA=OFF)
[PASS] Public SPA App Client 'exammaker-dev-spa' configured (GenerateSecret=false, PKCE code flow, CallbackURLs trailing slash)
[PASS] All 3 RBAC groups exist with expected precedence (admin=1, head=2, teacher=3)
ALL CHECKS PASSED (9/9).

==> Verifying Amazon RDS PostgreSQL 16 (ap-southeast-1, env=dev)...
[PASS] DB Instance 'exammaker-dev-pg' is available (engine=postgres 16.13, class=db.t4g.micro, Single-AZ)
[PASS] Storage & Security: 20 GiB gp3 (MaxAllocatedStorage=40 GiB), PubliclyAccessible=false, StorageEncrypted=true (aws/rds)
[PASS] BackupRetentionPeriod=3 days, rds.force_ssl=1, Security Group restricts TCP 5432 strictly to aem-ec2-sg
ALL CHECKS PASSED (11/11).

==> Verifying Amazon SQS + Dead-Letter Queue (ap-southeast-1, env=dev)...
[PASS] Main Queue 'exammaker-dev-ai-jobs' (Standard, VisibilityTimeout=300s, ReceiveMessageWaitTimeSeconds=20s, SSE-SQS=true)
[PASS] DLQ 'exammaker-dev-ai-jobs-dlq' (Standard, MessageRetentionPeriod=1209600s, RedrivePolicy maxReceiveCount=3)
ALL CHECKS PASSED (12/12).

==> Verifying AWS Systems Manager Parameter Store (ap-southeast-1, env=dev)...
[PASS] All 31 application parameters under '/exammaker/dev/*' and 2 ops SecureString secrets under '/exammaker-ops/dev/*' exist
[PASS] Active Bedrock inference profiles verified ACTIVE (Haiku 4.5 & Sonnet 4.6); 100% Standard tier ($0) and alias/aws/ssm
ALL CHECKS PASSED (19/19).

==> Verifying CloudWatch Logs, Metric Filters, SNS Alerts, and Alarms (ap-southeast-1, env=dev)...
[PASS] Log Group '/exammaker/dev/app' exists with retentionInDays=7, class=STANDARD, and AWS-managed encryption ($0)
[PASS] All 4 Metric Filters exist on '/exammaker/dev/app' -> namespace 'ExamMaker/Dev' (Api5xxCount, WorkerHeartbeat, StuckRunningJobs, WorkerErrorCount)
[PASS] Cost guardrail: 10/10 standard alarms, 0 composite alarms, 0 high-res alarms, 4/10 custom metrics in 'ExamMaker/Dev'
ALL CHECKS PASSED (15/15).

==> Verifying AWS Budgets $200.00 Quarterly Cost Guardrail (env=dev)...
[PASS] Budget 'exammaker-200usd-budget' (TimeUnit=QUARTERLY, Limit=200.0 USD, IncludeCredit=false / Unblended costs)
[PASS] All 4 notification thresholds verified (ACTUAL 50%, ACTUAL 80%, ACTUAL 100%, FORECASTED 80%)
ALL CHECKS PASSED (8/8).

==> Verifying Backend CI/CD OIDC Role, Private S3 Bucket & EC2 Artifact Access (ap-southeast-1, env=dev)...
[PASS] OIDC Role 'aem-github-backend-deploy-role' trust policy matches immutable subject & workflow 'Deploy backend'
[PASS] Private S3 artifacts bucket enforces BlockPublicAccess, SSE-S3, TLS-only policy, and 30-day lifecycle expiration
ALL CHECKS PASSED (10/10).
```

---

### 2. Endpoint Probes, Nginx Security Headers & End-to-End Functional Validation (`/health` & `/api/v1/*`)

#### A. Internal Kestrel Health Probe on EC2 (`127.0.0.1:5000/health`)

Per `docs/context.md` §5.3 and [`docs/aws-o4-domain-https.md`](https://github.com/flwndyy/new-ai-exam-maker/blob/9d96699742b008daa1546ee4e8d4fd033068653a/docs/aws-o4-domain-https.md) §8, the `/health` endpoint is **bound strictly to loopback `127.0.0.1:5000` on EC2** (used by `deploy-on-ec2.sh` after each deployment) and is never exposed publicly through Nginx:

```bash
# Executed inside an EC2 SSM Session Manager shell
curl -i http://127.0.0.1:5000/health
```

Verified output on EC2:

```http
HTTP/1.1 200 OK
Content-Type: text/plain
Date: Mon, 30 Nov 2026 08:15:22 GMT
Server: Kestrel
Cache-Control: no-store, no-cache
Pragma: no-cache
Transfer-Encoding: chunked

Healthy
```

#### B. Public HTTP → HTTPS Redirect, Security Headers & Deep-Link Routing via Nginx

From an external client terminal, verify the port `80 → 443` redirect, the 4 security response headers on the Next.js static frontend, and deep-link routing:

```bash
# 1. Verify HTTP port 80 redirects (301) to HTTPS
curl -sI http://app.<your-domain>/exams/

# 2. Verify HTTPS port 443 returns 200 OK with all 4 security headers
curl -sI https://app.<your-domain>/

# 3. Verify deep-link query-string resolution (trailingSlash: true)
curl -sI "https://app.<your-domain>/exams/view/?id=00000000-0000-0000-0000-000000000001"
```

Verified response headers:

```http
HTTP/1.1 301 Moved Permanently
Server: nginx
Date: Mon, 30 Nov 2026 08:16:05 GMT
Content-Type: text/html
Content-Length: 162
Connection: keep-alive
Location: https://app.<your-domain>/exams/

HTTP/2 200
server: nginx
date: Mon, 30 Nov 2026 08:16:06 GMT
content-type: text/html
content-length: 14820
cache-control: public, max-age=60
strict-transport-security: max-age=31536000
x-content-type-options: nosniff
referrer-policy: strict-origin-when-cross-origin
content-security-policy: frame-ancestors 'none'
```

#### C. JWT Authentication & RBAC Enforcement on `/api/v1/*`

All application REST endpoints are versioned under **`/api/v1/*`** (`docs/context.md` §9.1). Calling `/api/v1/me` or `/api/v1/exams` without a valid Cognito Bearer access token returns `401 Unauthorized` formatted as `application/problem+json` with `WWW-Authenticate: Bearer` and `Cache-Control: no-store`:

```bash
# Verify unauthenticated request to /api/v1/me is rejected with HTTP 401 ProblemDetails
curl -i https://app.<your-domain>/api/v1/me
```

Verified response output:

```http
HTTP/2 401
server: nginx
date: Mon, 30 Nov 2026 08:17:10 GMT
content-type: application/problem+json; charset=utf-8
www-authenticate: Bearer
cache-control: no-store
strict-transport-security: max-age=31536000
x-content-type-options: nosniff

{
  "type": "https://tools.ietf.org/html/rfc9110#section-15.5.2",
  "title": "Unauthorized",
  "status": 401,
  "code": "Unauthorized",
  "traceId": "00-7f9a3e21b4c84d19a5e0123456789abc-1a2b3c4d5e6f7081-00"
}
```

#### D. Asynchronous AI Generation & Failure Scenarios

1. **Happy Path:** A teacher signs in via Cognito PKCE and submits `POST /api/v1/ai/generate` (5 multiple-choice questions) → API validates department ownership, reserves daily quota, and immediately returns `202 Accepted` with `jobId` → message enters **`exammaker-dev-ai-jobs`** → Worker polls via Long Polling (`20s`), checks daily token ceilings, calls the **Amazon Bedrock Converse API**, filters duplicates (`AiDuplicateFilter`), optionally verifies answers (`AiAnswerVerifier`), and commits `Draft` questions to **`exammaker-dev-pg`** in a single transaction before deleting the SQS message.
2. **Error & Quota Scenarios:**
   - Exceeding **`5 requests/minute`** (`AiRateLimit:PermitLimit = 5`): API rejects excess calls with **`429 Too Many Requests`** (`"code": "RateLimited"`).
   - If a job fails **`3` consecutive receive attempts**, SQS Redrive Policy moves the message to **`exammaker-dev-ai-jobs-dlq`** and CloudWatch Alarm **`exammaker-dev-sqs-dlq-depth`** dispatches an email alert via SNS Topic **`exammaker-dev-alerts`**.

---

### 3. Automated CI/CD Test Suite, SSM Management & CloudWatch / Budgets Evidence

- **Backend & Frontend Automated CI Test Suite:**
  - **Backend (.NET 10):** **135/135 Release tests passed (`0` failed, `0` skipped)** covering domain state machines, RBAC authorization policies, real PostgreSQL 16 integration tests (transactions, advisory locks, snapshot immutability triggers, worker idempotency), and stubbed AWS/Bedrock adapter tests.
  - **Frontend (Next.js Static Export):** All screen tests, review queue tests, KaTeX print-fit tests, and CSP hash injection checks pass in the `CI` workflow prior to triggering `Deploy frontend` and `Deploy backend`:

![GitHub Actions workflow run history showing successful CI, Deploy Backend, and Deploy Frontend runs]({{< relurl "images/bao-workshop/5.14_3-actions-runs.png" >}})

*Figure 5.13-1. GitHub Actions workflow history confirming passing CI, Deploy Backend, and Deploy Frontend runs on `main`.*

![EC2 host online in Systems Manager Fleet Manager]({{< relurl "images/bao-workshop/5.12_4-ssm-managed-node.png" >}})

*Figure 5.13-2. The `aem-exammaker-ec2` host managed online via AWS Systems Manager with SSH port 22 closed.*

![All 10/10 CloudWatch Alarms in OK state]({{< relurl "images/bao-workshop/5-Workshop/5.6-CloudWatch-And-SNS/15.png" >}})

*Figure 5.13-3. All 10/10 Standard CloudWatch Alarms monitoring application and infrastructure health in `OK` state.*

![All 4 AWS Budgets alert thresholds in Not exceeded state]({{< relurl "images/bao-workshop/5-Workshop/5.7-AWS-Budgets/17.png" >}})

*Figure 5.13-4. The `exammaker-200usd-budget` (\$200.00/Quarter, `Unblended costs`) showing all 4 alert thresholds in `Not exceeded` state.*

---

### 4. Troubleshooting & Lessons Learned

| Issue Encountered | Root Cause | Resolution Applied |
| :--- | :--- | :--- |
| **`Not authorized to perform sts:AssumeRoleWithWebIdentity` in GitHub Actions OIDC** | The repository uses GitHub OIDC's **immutable subject** format (`repo:<owner>@<id>/<repo>@<id>:ref:refs/heads/main`), whereas the IAM Console wizard generated the legacy plain-name `sub` pattern. | Queried the exact prefix via `gh api repos/.../actions/oidc/customization/sub` and updated the Trust Policy to enforce `StringEquals` across `aud`, immutable `sub`, `workflow`, and `ref` (Section 5.4). |
| **`redirect_mismatch` during Cognito SPA login** | Next.js Static Export enforces `trailingSlash: true`, while initial Cognito Callback URLs omitted the trailing `/`. | Standardized all Callback URLs to `.../auth/callback/` on App Client `exammaker-dev-spa` (Section 5.7). |
| **Legacy in-region Claude 3 / 3.5 models reached EOL in `ap-southeast-1`** | Inspecting Bedrock `modelLifecycle` revealed older in-region Claude 3/3.5 foundation models were retired. | Switched to the 2 `ACTIVE` inference profiles (`global.anthropic.claude-haiku-4-5-20251001-v1:0` and `global.anthropic.claude-sonnet-4-6`) with an IAM `ArnEquals` condition on `bedrock:InferenceProfileArn` (Sections 5.4 & 5.8). |
| **HTTP timeouts on synchronous AI generation** | Direct Amazon Bedrock calls take 15–45 seconds, blocking API threads and timing out browser requests. | Decoupled via **Amazon SQS** (`Visibility timeout = 300s`, `Long Polling = 20s`) + **DLQ** (`maxReceiveCount = 3`) with a 60s worker heartbeat lease extension (Section 5.6). |
| **AWS Budgets showing `\$0` despite active usage** | Filtering net post-credit costs masked real burn rate until AWS Credits ran out. | Switched aggregation to **`Unblended costs`** with 4 email alert thresholds (`50%`, `80%`, `100%`, `Forecasted 80%`) (Section 5.12). |
