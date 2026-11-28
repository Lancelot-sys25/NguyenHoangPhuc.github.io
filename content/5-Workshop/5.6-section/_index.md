---
title: "Asynchronous processing"
weight: 6
chapter: false
pre: "<b>5.6. </b>"
aliases: ["/vi/5-workshop/5.6-section/"]

---

## Asynchronous processing

### Why the AI request is a job

Generating questions with Amazon Bedrock may take longer than an interactive request and may fail temporarily. The API is designed to check the teacher's permission and quota, create an `AIGenerationJob` in PostgreSQL, and send its job ID to an Amazon SQS standard queue. The frontend polls a job-status endpoint and shows `Queued`, `Running`, `Succeeded`, or `Failed`.

The worker reads the queue, claims the job, calls Bedrock, validates the returned structure, and stores questions as **Draft**. Structural checks can catch missing answer options or malformed data; they cannot establish academic correctness. The teacher must review AI questions before submitting them, and a different authorized person must approve them.

### Duplicate delivery and recovery

SQS standard queues can deliver the same message more than once. The design therefore uses the job ID as an idempotency key. A conditional database update claims a job; a unique key on the job ID and question position prevents duplicate question rows. Question writes and the job's success state are committed in one transaction. The worker deletes the SQS message only after that commit.

Retries are bounded. A recoverable timeout or throttling error can be retried; messages that exceed the configured receive count move to a dead-letter queue (DLQ). A periodic check must also find jobs stuck in `Running` after their lease expires and jobs left `Queued` if enqueue failed. These are planned safeguards, not implemented worker behavior in the reviewed repository.

### Verification cases

1. Deliver the same job message twice and confirm only one set of questions is saved.
2. Stop the worker before and after the database commit; verify safe recovery.
3. Simulate a retryable Bedrock error and a permanently invalid response.
4. Exceed the application quota and confirm the API rejects the request before enqueue.
5. Confirm an AI draft cannot be approved by its creator or published without review.

Use a fake Bedrock adapter in automated tests. Record token use for every model call, including retries, because repeated calls affect the demo budget.
