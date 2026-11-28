---
title: "Blog 3"
weight: 3
chapter: false
pre: "<b>3.3. </b>"
---

## AI Exam Bank: A Smart Question Bank by the AWS Hello World Team

While studying, we realized that preparing an exam involves more than selecting enough questions. The questions must match the subject, cover an appropriate range of difficulty, have correct answers, and meet the exam blueprint. When questions are scattered across files, finding and reviewing them becomes difficult.

To address this, the **AWS Hello World** team chose to develop [AI Exam Bank](https://github.com/Hungle2910/ai-exam-bank) during the AWS FCAJ 2026 Internship program. We want to manage questions in one place, assemble exams to a defined blueprint, and use AI to assist with drafting. A subject expert still decides which questions are approved for use.

![AI Exam Bank concept flow](/images/3-blogsposted/ai-exam-bank-flow.svg)

*The diagram shows the planned workflow, not a finished product interface.*

### 1. Start with a long-term manageable question bank

In the question bank section, the team plans to save content, answers, and classification information such as subjects, topics, and difficulty levels. Users can search, filter and reselect appropriate questions instead of having to search each document file. The team also plans to support importing questions from CSV and specify which data lines need editing.

One request we are especially interested in is **version history**. When an approved question needs editing, the system will create a new version to check again, instead of silently changing the old content. Thanks to that, the team can know which question version a test used and keep the content of the final questions intact.

### 2. Assemble exams from a blueprint

The exam author specifies how many questions each topic needs, their difficulty, and the total score. The system uses this **exam blueprint** to select questions. Only approved questions can appear in a final exam.

If the question bank cannot fill part of the blueprint, the system should say exactly what is missing. That is more useful than producing an exam that appears complete but fails to meet the requirements. Once reviewed and finalized, the exam will retain the exact versions of its questions.

### 3. AI drafts questions; people review them

To support the missing question bank sections, the team plans to use **Amazon Bedrock** combined with **RAG** technique. The system will find relevant information in documents that are allowed to be used, then use that information to suggest new questions. The draft needs to come with a source so the reviewer can compare, not just receive a question without knowing what document it is based on.

We define AI as a support tool, not a content approver. Newly created questions will be in draft status. The authorized person must read, check the answers and decide to approve or reject. This process helps take advantage of the speed of AI while still keeping the responsibility for academic quality in humans.

### 4. Build a system that can be operated and monitored

Alongside the teacher-facing features, the team needs a reliable technical foundation. The current design uses a **.NET** backend and AWS services including **Amazon S3**, **Amazon Bedrock**, **Amazon CloudWatch**, and **Amazon SNS** for storage, AI, monitoring, and notifications where appropriate. Access control, data protection, and an audit trail for question approval are also important requirements.

I am responsible for **background jobs, reliability, and monitoring**. A question-generation request may take time or fail partway through. Users need to see whether the job is queued, running, complete, or failed, while the team needs logs and metrics to investigate problems. I want retries to be safe and to avoid duplicate questions.

### 5. Current project status

The team has defined the scope, divided responsibilities among five members, prepared design documents, and planned work on GitHub. **AI Exam Bank is still in the foundational development stage.** Application features, AWS infrastructure, and end-to-end testing are being built in stages. The features described here are our goals, not a claim that the product is finished.

What I find most interesting about the project is that the parts must be closely coordinated: the AI-suggested questions need to have a clear and approved source and version; Exam questions need to be on the correct matrix; Processing jobs must be stateful and trackable. When each part is completed and connected together, we hope AI Exam Bank will make exam preparation more convenient while still ensuring the ability to check content.

### Summary

With AI Exam Bank, the AWS Hello World team wanted to solve a familiar task in education by combining data management, moderation, and supporting AI. This is also an opportunity for us to practice building a product as a team: from defining requirements, designing architecture to deploying, testing and operating on AWS. I will continue to update when the project has new practical results.
