---
title: "Feedback and suggestions"
weight: 7
chapter: false
pre: "<b>7. </b>"
---

## Reflections on the program

The First Cloud AI Journey program gave me an opportunity to learn AWS through labs and apply that learning in **AI Exam Maker**. The project connected backend development with authentication, databases, asynchronous AI processing and cloud deployment.

As a Software Engineering student at FPT University, I found the link between application code and infrastructure especially useful. A feature needs more than a working endpoint: it also needs permissions, configuration, data integrity, monitoring and a deployment path.

## What I value

### Learning through a shared project

The project made the services easier to understand in context. Cognito supports sign-in, PostgreSQL stores application data, SQS separates AI jobs from HTTP requests, and Bedrock generates draft content. EC2/Nginx serves the application while S3 and Systems Manager support release delivery.

The budget and service constraints also made architectural trade-offs concrete. Our current approach uses a single EC2 instance and Single-AZ RDS, with private S3 release storage and deployment through SSM. This helped me consider cost, availability and operational effort together.

### Technical feedback and teamwork

Code review encouraged me to look beyond the successful path. Discussions about permissions, self-review, database constraints and Cognito synchronization showed why small rules can affect the security and reliability of the whole application.

Working across backend, frontend and operations also highlighted the importance of a shared API contract, clear ownership and early communication about blockers. I value practical guidance and feedback that explain the reasoning behind a change.

## Suggestions for future cohorts

| Suggestion | Expected benefit |
| --- | --- |
| Provide an environment-readiness checklist early | Clarify IAM access, Bedrock availability, domain setup and resource quotas before dependent work starts. |
| Add an integration checkpoint midway through the project | Find sign-in, API contract and deployment mismatches before the final demo. |
| Include a failure-and-recovery lab | Practice queue redelivery, partial deployments, database restoration and rollback with expected results. |
| Use a shared evidence template | Record the source revision, command, expected result and actual result consistently. |
| Hold short architecture review sessions | Help teams explain decisions across cost, security, reliability and operations. |
| Include guided technical presentations | Give students practice explaining a diagram, a bug fix and a test result in English. |

These suggestions come from the dependencies and integration challenges encountered while working on AI Exam Maker. Their purpose is to make the learning process easier to follow and the final evidence easier to assess.

## How I will apply the experience

I want to keep improving backend testing, AWS integration and release verification. I will document work closer to when it happens, communicate blockers earlier and support technical claims with reproducible checks.

Thank you to the mentors, teaching assistants, organizers and teammates who supported the learning process. I hope to apply these lessons in future projects and continue developing cloud and software engineering skills.
