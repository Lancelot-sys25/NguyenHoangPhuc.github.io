---
title: "Blogs Posted"
weight: 3
chapter: false
pre: "<b>3. </b>"
---

This section brings together the technical articles and project updates I shared during my internship, including an AWS announcement analysis, the AI Exam Maker project, and a frontend deployment fallback.

---

### [3.1. AWS Continuum: From Vulnerability Findings to Proposed Fixes](3.1-blog1/)

- **Original source:** [AWS News Blog, October 22, 2026](https://aws.amazon.com/blogs/aws/aws-continuum-for-code-vulnerabilities-is-now-generally-available/).
- **Author of the original article:** Esra Kayabali, Principal Solutions Architect at AWS.
- **Community post:** [AWS Study Group on Facebook](https://www.facebook.com/groups/awsstudygroupfcj/posts/2319591015472524/).
- **Summary:** This article explains how AWS Continuum combines source code with AWS infrastructure context to prioritize code vulnerabilities. It provides evidence about exploitability, proposes fixes, and delivers pull requests for engineers to review before merging. I also distinguish findings proven through static analysis from exploits reproduced in an isolated sandbox.

---

### [3.2. Introducing AI Exam Maker](3.2-blog2/)

- **Topic:** AI-assisted question generation and exam management for Vietnamese high school teachers.
- **Summary:** An introduction to the proposed AWS architecture, human review workflow, exam version snapshots, background AI jobs, access control, and cost limits. The article distinguishes planned features from completed implementation.

---

### [3.3. When CloudFront Is Not Available: A Fallback with S3, Systems Manager, and EC2](3.3-blog3/)

- **Topic:** Deploying a static frontend when CloudFront is not yet available.
- **Summary:** GitHub Actions builds a versioned release, S3 stores the artifact, Systems Manager sends the deployment command to EC2, and Nginx serves the active release. The article covers OIDC permissions, checksum checks, symlink-based rollback, common failures, and the trade-offs of this interim design.
