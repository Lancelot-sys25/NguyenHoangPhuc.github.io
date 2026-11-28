---
title: "Testing and operations"
weight: 9
chapter: false
pre: "<b>5.9. </b>"
aliases: ["/vi/5-workshop/5.9-section/"]

---

## Testing and operations

### Test the core flow

The minimum end-to-end scenario is: teacher signs in → requests an AI question → checks the draft → submits it → another authorized person approves it → teacher assembles and submits an exam version → department head approves → administrator publishes → permitted users export the student paper and answer key separately. Use synthetic questions and users for public evidence.

Tests should also prove that a teacher cannot view another department's private draft, a head cannot approve their own content, an exam cannot be submitted with unapproved questions, and an answer key does not appear in the student export. For exam versions, change a source question after submission and confirm that the snapshot remains unchanged.

### Observe the system

The design calls for CloudWatch logs with a short retention period and alarms for API 5xx responses, worker heartbeat, DLQ messages, old queue messages, jobs running beyond their lease, EC2 health, and RDS storage or connection pressure. These are **planned checks**. A dashboard is useful only after each metric and alarm has been tested with a known event.

AWS Budgets should warn the team as spending approaches the **USD 200 development and demo credit**. The application must separately enforce AI request, question-count, and token limits. The project context has no verified AWS Pricing Calculator table yet, so this workshop makes no claim that the credit will cover a particular runtime.

### Recovery evidence

Enable RDS backups, take a snapshot before major schema changes, and perform at least one restore test before the demo. Record when the backup was taken, what data was restored, and whether the application could connect afterward. The planned single EC2 and Single-AZ RDS design accepts short downtime during restarts; it is not a high-availability production claim.

**Current result:** no application test, AWS alarm, or restore result can be verified from the linked repository at this revision. Add dated evidence here when those steps are actually run.
