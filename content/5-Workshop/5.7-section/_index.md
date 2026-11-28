---
title: "CDN and Security"
weight: 7
chapter: false
pre: "<b>5.7. </b>"
aliases: ["/vi/5-workshop/5.7-section/"]

---

## CDN and Security

### Frontend and API routing

The planned Next.js static export is stored in a **private S3 bucket**. CloudFront uses origin access control (OAC) to read it. Static assets can be cached; HTML needs a shorter cache lifetime or invalidation on deployment. Static export cannot rely on a Next.js server for Server Actions, middleware, or server-side rendering, so application data comes from the .NET API.

A separate CloudFront behavior for `/api/*` forwards requests to Nginx on EC2 over HTTPS and uses a caching-disabled policy. The origin hostname and certificate must match. The project context proposes limiting EC2 port 443 to the CloudFront origin-facing managed prefix list and checking a secret custom origin header in Nginx. This reduces direct-origin access, but the exact domain and certificate renewal method still need team confirmation.

### Identity and data access

Amazon Cognito is planned for sign-in with Authorization Code and PKCE. The API validates the token and looks up the user in PostgreSQL, which remains the source of truth for role, department, and active status. Authorization must consider ownership and content state as well as role. A department head cannot approve their own question or exam; if no other head is available, the design allows an administrator to review it.

Student exam exports must exclude answers and explanations. The answer-key export requires stricter permission checks. Submitted exam versions use snapshots so later edits to source questions cannot change an approved exam.

**Security checks:** test missing and expired tokens, cross-department access, self-approval, direct API-origin requests, cached private API responses, and answer-key leakage. Keep real teacher data, copyrighted documents, secrets, account identifiers, and origin addresses out of public screenshots.
