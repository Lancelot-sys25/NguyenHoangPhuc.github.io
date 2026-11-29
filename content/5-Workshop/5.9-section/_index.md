---
title: "Testing and monitoring"
weight: 9
chapter: false
pre: "<b>5.9. </b>"
---

## Verify the application workflow

Run the following scenario with demo accounts:

1. A teacher signs in and requests AI questions.
2. The job completes and generated questions appear as drafts.
3. The teacher reviews, edits and submits questions.
4. Another authorized reviewer approves them.
5. The teacher submits an exam version containing approved questions; submission captures a snapshot.
6. A reviewer approves the version and an administrator publishes it.
7. Users with the required permissions export the student sheet and answer key separately.

Also test denied self-review, private content access, inactive accounts, unapproved source questions and answer-key leakage. Worker cases include duplicate messages, interruption, retry and quota exhaustion.

## Automated checks

From the project repository root:

```powershell
dotnet test backend/ExamMaker.slnx -c Release -m:1
```

Database integration tests need `A2_TEST_PG_ADMIN` pointing to a disposable PostgreSQL server with permission to create test databases. CI supplies PostgreSQL 16. For local credentials and frontend commands, follow the project setup docs and CI workflow.

## Monitoring and recovery

| Signal | Check |
| --- | --- |
| API | 5xx responses, application logs and latency during the demo. |
| Worker and SQS | Heartbeat, expired leases, queue age and DLQ depth. |
| EC2/EBS | CPU pressure, service state and stalled I/O. |
| RDS | Free storage, connections, backups and a restore drill. |
| Delivery | Source/release ID, workflow outcome and rollback behavior. |

The CloudWatch runbook provides setup/verification scripts, seven-day log retention and SNS alarm notifications. Confirm subscriptions and test alarms with known events. Run the RDS restore drill using its runbook and record the outcome.

The USD 200 budget estimate includes a reserve. Budgets notifications complement application request/token quotas; they do not stop spend automatically. Report observed test and deployment results with dates rather than inferring them from code.

References: [CI checks](https://github.com/flwndyy/new-ai-exam-maker/blob/6acd772e1a2206689afb78286a713ed7711c39e6/.github/workflows/ci.yml), [CloudWatch](https://github.com/flwndyy/new-ai-exam-maker/blob/6acd772e1a2206689afb78286a713ed7711c39e6/docs/runbooks/cloudwatch.md), [RDS restore drill](https://github.com/flwndyy/new-ai-exam-maker/blob/6acd772e1a2206689afb78286a713ed7711c39e6/infra/rds/restore-drill.sh).
