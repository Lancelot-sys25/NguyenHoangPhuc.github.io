---
title: "Workshop"
weight: 5
chapter: false
pre: "<b>5. </b>"
---

This workshop follows **AI Exam Maker on AWS**, from teacher sign-in and asynchronous question generation to human review, exam publication, deployment and operations. The updated [Workshop overview](5.1-section/) explains the team's architecture diagram and the code at [revision `6acd772`](https://github.com/flwndyy/new-ai-exam-maker/blob/6acd772e1a2206689afb78286a713ed7711c39e6).

**Current implementation:** The repository contains Next.js frontend code, a .NET API and worker, tests, deployment scripts and AWS runbooks. The current deployment serves the static frontend and proxies the API through Nginx on EC2; S3 stores release packages for CI/CD through Systems Manager. The presence of code does not by itself verify a complete live AWS demo.

The application covers a question bank, exam composition, version snapshots, role-based review and separate student/answer-key exports. Online exams and automatic grading of student submissions are outside its scope.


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
