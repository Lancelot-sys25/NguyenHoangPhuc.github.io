---
title: "AI jobs with SQS and Bedrock"
weight: 6
chapter: false
pre: "<b>5.6. </b>"
---

## Asynchronous question generation

The API returns a job instead of holding the HTTP request open while Bedrock generates questions. The frontend polls job status: `Queued`, `Running`, `Succeeded` or `Failed`.

1. The API checks user permissions, input and request quota, creates a database job and sends its ID to SQS.
2. The worker claims the job with a conditional database update and maintains a lease/heartbeat.
3. Before each model call, it checks token limits; it records token usage for generation, retries and verification.
4. Generated output is parsed and validated. Duplicate questions are removed within the batch and against existing questions in the same subject/chapter; the job records the number dropped.
5. Optional answer verification produces `Agree`, `Disagree` or `NotChecked` for supported question types.
6. The worker commits draft questions and job completion in one transaction, then deletes the SQS message.

Independent verification supports multiple-choice, true/false and short-answer questions. Essays require human assessment. All generated questions remain drafts until the author reviews them and a different authorized reviewer approves them.

## Redelivery and recovery

SQS Standard can deliver messages more than once. Job claiming, attempt fencing and the unique job/question-position key prevent repeated deliveries from creating duplicate results. Heartbeats extend the job lease and message visibility.

Retryable failures use bounded backoff. The queue has a DLQ policy, while the worker also marks permanent failures explicitly. Recovery tasks handle expired running jobs and resend queued jobs left without a successful enqueue.

## Verification

Test duplicate delivery, interruption around commit, timeout, invalid model output, token exhaustion and expired leases. Use the existing fake model and PostgreSQL integration tests before consuming Bedrock credit.

References: [worker implementation](https://github.com/flwndyy/new-ai-exam-maker/blob/6acd772e1a2206689afb78286a713ed7711c39e6/backend/src/ExamMaker.Application/Ai/Worker/AiJobProcessor.cs), [SQS runbook](https://github.com/flwndyy/new-ai-exam-maker/blob/6acd772e1a2206689afb78286a713ed7711c39e6/docs/runbooks/sqs.md), [worker tests](https://github.com/flwndyy/new-ai-exam-maker/blob/6acd772e1a2206689afb78286a713ed7711c39e6/backend/tests/ExamMaker.Infrastructure.Tests/Ai).
