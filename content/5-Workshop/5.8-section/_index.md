---
title: "CI/CD with S3 and SSM"
weight: 8
chapter: false
pre: "<b>5.8. </b>"
---

## GitHub Actions pipelines

The repository contains three workflows: **CI**, **Deploy frontend** and **Deploy backend**. CI runs on pull requests into `dev` and `main`, and pushes to `main`. Deployment workflows run for matching changes on `main` or by manual dispatch.

CI includes a gitleaks secret scan, .NET formatting/build/tests with PostgreSQL 16, and frontend validation/build/tests. Worker tests use a fake model to exercise database and queue behavior without a real Bedrock call.

## Frontend deployment

1. Build the Next.js static export into `frontend/out`.
2. Package a versioned release and SHA-256 checksum.
3. Assume the frontend IAM role using GitHub OIDC and upload to private S3.
4. Invoke SSM Run Command so EC2 downloads and verifies the package.
5. Extract to `/var/www/exammaker-frontend/releases/<release-id>`, switch `current`, test/reload Nginx and check assets.

The frontend script keeps up to five releases and restores the previous symlink when deployment checks fail. There is no CloudFront invalidation step.

## Backend deployment

Publish the API and Worker as self-contained `linux-arm64` binaries and include the EF Core migration bundle. Upload the release/checksum to S3, then deploy through SSM.

Run migrations before switching the backend symlink. Restart both systemd services and check API health plus service status. Failed health checks trigger code rollback. A manual pre-migration RDS snapshot is available as an optional workflow input.

Rolling back application binaries does not reverse a database migration; compatible schema changes and a restore plan remain necessary.

## Release checks

Confirm the source SHA, artifact checksum, SSM result, active release and frontend/API behavior. Keep IAM trust restricted to the intended repository and branch; use separate frontend/backend deployment roles.

References: [CI workflow](https://github.com/flwndyy/new-ai-exam-maker/blob/6acd772e1a2206689afb78286a713ed7711c39e6/.github/workflows/ci.yml), [frontend pipeline](https://github.com/flwndyy/new-ai-exam-maker/blob/6acd772e1a2206689afb78286a713ed7711c39e6/docs/aws-o7-frontend-cicd.md), [backend deployment and rollback](https://github.com/flwndyy/new-ai-exam-maker/blob/6acd772e1a2206689afb78286a713ed7711c39e6/docs/runbooks/cd-backend.md).
