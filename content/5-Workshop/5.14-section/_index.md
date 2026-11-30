---
title: "GitHub OIDC & CI/CD Evidence"
weight: 14
chapter: false
pre: " <b> 5.14. </b> "
---

GitHub Actions uses OIDC for short-lived credentials. Separate backend/frontend deployment roles are restricted to the repository and `main`. The active release path is **S3 → SSM Run Command → EC2**, with Nginx serving the frontend.

## 1. Trust policy and roles

In IAM, verify provider `token.actions.githubusercontent.com`, audience `sts.amazonaws.com`, and the correct repository/branch trust condition. Compare the templates in `infra/iam/`; role names alone do not prove permissions.

![GitHub OIDC provider]({{< relurl "images/5-workshop/huuphuoc/5.14_1-oidc-provider.png" >}})

Separate `aem-github-backend-deploy-role` and `aem-github-frontend-deploy-role` scope artifact uploads and SSM calls to the intended instance. The runtime downloads releases using its instance role. Workflows use no long-lived AWS access keys.

![GitHub deployment roles]({{< relurl "images/5-workshop/huuphuoc/5.14_2-iam-roles.png" >}})

## 2. Frontend workflow configuration

Verify repository variables `AWS_ROLE_ARN`, `FRONTEND_BUCKET_NAME`, `EC2_INSTANCE_ID`, `FRONTEND_PUBLIC_URL`, `NEXT_PUBLIC_COGNITO_DOMAIN` and `NEXT_PUBLIC_COGNITO_CLIENT_ID`. The `NEXT_PUBLIC_*` values are public build configuration; changing them requires rebuilding the frontend.

## 3. Follow the actual deployment

1. The workflow runs `npm ci`, builds Next.js `out/`, saves the artifact and packages a release with a SHA-256 checksum.
2. It uploads the archive, checksum and deployment script to private S3 under a release ID.
3. It invokes SSM Run Command on EC2 and waits for completion. Verification does not end at the S3 upload.
4. EC2 downloads and verifies the checksum, extracts under `/var/www/exammaker-frontend/releases/`, then switches the `current` symlink.
5. The script checks frontend serving. Also verify HTTPS, deep links and `/api/v1/me` as described in section 5.10.

![GitHub Actions workflow history]({{< relurl "images/5-workshop/huuphuoc/5.14_3-actions-runs.png" >}})

The Actions screenshot is historical evidence. For acceptance, record the run URL, commit/release ID, SSM outcome and application checks for that deployment.

## 4. Rollback and backend deployment

The frontend script retains up to five releases and restores the previous symlink on deployment failure when a valid previous release exists. Retaining S3/GitHub artifacts supports redeployment, but does not replace checking symlink rollback on EC2.

The backend workflow packages the API/worker for `linux-arm64` with an EF migration bundle. The bundle runs before switching the symlink; the script then restarts both systemd services and checks `http://127.0.0.1:5000/health`. Code rollback does not reverse migrations: use backward-compatible schema changes and a snapshot before major migrations as documented in the runbook.

## Implementation references

- [.github/workflows/deploy-frontend.yml](https://github.com/flwndyy/new-ai-exam-maker/blob/9d96699742b008daa1546ee4e8d4fd033068653a/.github/workflows/deploy-frontend.yml)
- [infra/deploy/deploy-frontend-on-ec2.sh](https://github.com/flwndyy/new-ai-exam-maker/blob/9d96699742b008daa1546ee4e8d4fd033068653a/infra/deploy/deploy-frontend-on-ec2.sh)
- [infra/deploy/deploy-on-ec2.sh](https://github.com/flwndyy/new-ai-exam-maker/blob/9d96699742b008daa1546ee4e8d4fd033068653a/infra/deploy/deploy-on-ec2.sh)
- [docs/aws-o7-frontend-cicd.md](https://github.com/flwndyy/new-ai-exam-maker/blob/9d96699742b008daa1546ee4e8d4fd033068653a/docs/aws-o7-frontend-cicd.md)
