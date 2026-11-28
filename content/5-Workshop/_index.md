---
title: "Workshop"
weight: 5
chapter: false
pre: "<b>5. </b>"
aliases: ["/vi/5-workshop/"]

---

This workshop documents the **proposed AI Exam Maker deployment on AWS**, based on the team's [project context](https://github.com/flwndyy/new-ai-exam-maker/blob/d042e91/docs/context.md) and [task plan](https://github.com/flwndyy/new-ai-exam-maker/blob/d042e91/docs/tasks.md). It follows the path from a teacher's browser to question generation, human review, exam publication, monitoring, and cleanup.

**Project status:** At the repository revision reviewed here, `frontend/`, `backend/`, and `infra/` contain no application or infrastructure implementation. The pages below are a design and verification guide. They do not claim that an AWS environment, CI/CD pipeline, or end-to-end demo is already running.

The planned MVP covers one-answer multiple-choice questions, an approved question bank, exam versions and snapshots, role-based review, and separate student and answer-key exports. Document upload and RAG, automatic exam-blueprint generation, multiple shuffled versions, and DOCX export are later work. The system does not run online exams or grade student submissions.

## Workshop sections

1. [Workshop overview](5.1-section/)
2. [Prerequisites](5.2-section/)
3. [Architecture](5.3-section/)
4. [Implementation steps](5.4-section/)
5. [Compute](5.5-section/)
6. [Asynchronous processing](5.6-section/)
7. [CDN and Security](5.7-section/)
8. [CI/CD](5.8-section/)
9. [Testing and operations](5.9-section/)
10. [Resource cleanup](5.10-section/)
