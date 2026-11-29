---
title: "Self-assessment"
weight: 6
chapter: false
pre: "<b>6. </b>"
---

## My progress through AI Exam Maker

The First Cloud AI Journey program helped me connect university subjects such as programming, databases and networking with a team project on AWS. Building **AI Exam Maker** showed me how application rules, identity, data, deployment and monitoring depend on one another.

My main contribution is in the core backend and review workflows. I also used the worklogs, technical articles and workshop pages to explain what the team built and the reasons behind its architecture.

## My contributions and lessons

| Area | Work and learning |
| --- | --- |
| Database foundation | Worked on EF Core/PostgreSQL schema, migrations, constraints and catalog seed: four departments, four subjects and 82 topics. I learned to protect data consistency in both application code and the database. |
| Authentication | Worked with Cognito access-token validation and internal user lookup. The sign-in checks included an active account receiving access and a disabled account being rejected. |
| User administration | Worked on administrator endpoints, Cognito synchronization and reconciliation. I learned why partial failures, compensation and concurrent changes require careful handling. |
| Question and exam workflows | Developed my understanding of department/ownership permissions, denied self-review, exam versions and snapshots. These rules keep approved content traceable. |
| Review and documentation | Used pull-request feedback, tests and project documentation to check behavior and explain changes. Updated the report to match the team's EC2/Nginx and S3/SSM deployment approach. |

The frontend, AI pipeline and AWS operations are shared team work with assigned owners. Understanding those components helped me integrate my backend work and communicate dependencies.

## What I did well

I became more careful about checking behavior beyond the successful request. For example, authentication also needs inactive-user checks; user synchronization needs a recovery path when Cognito and PostgreSQL do not complete together; an exam needs a stable snapshot after submission.

I also improved how I handle feedback. Reviewing permissions, transaction boundaries and failure cases taught me to explain a concrete problem, make a focused change and verify the result. Writing the report helped me distinguish implemented code from evidence of a working AWS deployment.

## What I need to improve

- **End-to-end troubleshooting:** trace a failure across Nginx, the API, PostgreSQL, SQS and the worker more quickly.
- **Failure and concurrency testing:** design realistic cases for timeouts, retries, conflicting changes and uncertain transaction outcomes.
- **Deployment and recovery:** gain more hands-on experience with release verification, rollback and database restoration.
- **Technical communication:** explain architecture and test results clearly in both English and Vietnamese.
- **Work planning:** identify dependencies earlier and record progress while doing the work.

## My next steps

1. Complete and record the integrated demo from sign-in to question review, exam approval and export.
2. Verify denied access as carefully as successful workflows, especially self-review and answer-key permissions.
3. Practice rollback and restore checks with the team and document their results.
4. Keep source code, architecture diagrams and the report consistent after changes.
5. Continue learning AWS, backend engineering and automated testing through small, reproducible tasks.

## Overall assessment

I am more confident working with backend rules, database design and AWS identity integration. I still need more experience operating a complete system, particularly under failure and recovery conditions. My goal is to deliver changes that I can explain, test and maintain together with the team.

Related work: [AI Exam Maker repository](https://github.com/flwndyy/new-ai-exam-maker), [workshop](../5-workshop/) and [technical articles](../3-blogsposted/).
