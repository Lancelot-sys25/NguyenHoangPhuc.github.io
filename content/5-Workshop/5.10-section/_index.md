---
title : "Testing, Validation & Demo"
weight : 10
chapter : false
pre : " <b> 5.10. </b> "
---

This is a test procedure aligned with the project code. Current AWS results were not revalidated during this documentation review. Mark a check as passed only after retaining its actual output, timestamp and commit/release.

## 1. Verify infrastructure

From the repository in Bash/WSL or CloudShell with AWS CLI, `jq` and appropriate permissions, run:

```bash
./infra/cognito/verify-cognito.sh && \
./infra/rds/verify-rds.sh && \
./infra/sqs/verify-sqs.sh && \
./infra/ssm/verify-ssm.sh && \
./infra/cloudwatch/verify-cloudwatch.sh && \
./infra/budgets/verify-budgets.sh && \
./infra/deploy/verify-backend-cd.sh
```

Retain output and exit codes. If SSM verification still requires the former CloudFront origin secret, consult section 5.6; do not re-enable CloudFront. These scripts do not replace browser or application workflow testing.

## 2. Health and authentication

Inside an SSM Session Manager session on EC2, check the API directly:

```bash
curl -fsS http://127.0.0.1:5000/health
systemctl is-active exammaker-api exammaker-worker
```

`/health` is on Kestrel and is not exposed through Nginx by the current configuration. From the tester's machine:

```bash
APP_URL="https://app.khaothiai.xyz"
curl -I "$APP_URL/"
curl -i "$APP_URL/api/v1/me"
```

Expect frontend HTTP 200 and an unauthenticated `/api/v1/me` response of 401. Substitute the actual deployment domain if it changes. Sign in through Cognito Authorization Code + PKCE, verify the HTTPS `/auth/callback/` path, then call `/api/v1/me` with an access token and expect 200 for an active internal user. Do not capture or publish the token.

## 3. End-to-end demonstration

1. A teacher selects subject, grade, chapter, question type and cognitive level, then requests five questions. Record HTTP 202 and the job ID.
2. Track the job in the UI and worker logs. Compare kept questions and duplicates dropped; do not assume exactly five survive deduplication and validation.
3. The teacher checks content, answers and explanations, marks drafts reviewed and submits them.
4. A same-department head or administrator reviews the content. Verify the author cannot approve their own work.
5. Compose an exam with approved questions, submit its version and inspect the snapshot. An administrator publishes the approved version.
6. Export/print the student sheet and answer key separately; check permissions, mathematical content and pagination.

## 4. Failure and alert tests

| Scenario | Expected observation |
| --- | --- |
| Configured rate limit exceeded | 429 and retry information; default five requests/minute/user |
| Job/token quota exhausted | API/worker handling depends on the quota; inspect actual job state and error code |
| Retryable model failure | Job retries/backoff within the attempt limit |
| Permanent failure or exhausted attempts | Worker can persist `Failed` and delete the message after the DB update succeeds |
| Message remains unprocessed/undeleted across redeliveries | SQS redrive to DLQ with `maxReceiveCount=3`; separately verify DLQ alarm/SNS |
| Worker stopped | Heartbeat can correctly enter `ALARM`; verify recovery after restart |

Three business attempts do not mean every failed job appears in the DLQ. Explain outcomes using job records, logs and queue state together. Use a controlled demo environment and protect data that must be retained.

## 5. Submission evidence

| Evidence | What to retain |
| --- | --- |
| Tested version | Commit/release, environment and timestamp |
| Authentication and workflow | Results from sections 2–3, job ID and redacted screenshots |
| Operations | Logs, alarm history, received SNS email and recovery results |
| Demonstration | Reachable application URL or the team's complete walkthrough video |

The project documentation uses [app.khaothiai.xyz](https://app.khaothiai.xyz/) as its demo URL; recheck availability and login when submitting. No new video or runtime logs were supplied in this documentation edit to establish that the full AWS workflow has passed.

## Implementation references

- [docs/aws-o4-domain-https.md](https://github.com/flwndyy/new-ai-exam-maker/blob/9d96699742b008daa1546ee4e8d4fd033068653a/docs/aws-o4-domain-https.md)
- [backend/src/ExamMaker.Application/Ai/Worker/AiJobProcessor.cs](https://github.com/flwndyy/new-ai-exam-maker/blob/9d96699742b008daa1546ee4e8d4fd033068653a/backend/src/ExamMaker.Application/Ai/Worker/AiJobProcessor.cs)
- [backend/src/ExamMaker.Application/Ai/Worker/AiJobMessageHandler.cs](https://github.com/flwndyy/new-ai-exam-maker/blob/9d96699742b008daa1546ee4e8d4fd033068653a/backend/src/ExamMaker.Application/Ai/Worker/AiJobMessageHandler.cs)
- [docs/context.md](https://github.com/flwndyy/new-ai-exam-maker/blob/9d96699742b008daa1546ee4e8d4fd033068653a/docs/context.md)
