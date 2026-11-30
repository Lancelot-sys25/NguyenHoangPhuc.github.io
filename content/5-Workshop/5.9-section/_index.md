---
title : "IAM Roles & S3 Artifact Bucket Setup"
weight : 9
chapter : false
pre : " <b> 5.9. </b> "
---

The active delivery path is **GitHub Actions → private S3 → SSM Run Command → EC2 → Nginx**. S3 stores releases; Nginx serves visitors. This pipeline needs no CloudFront invalidation.

## 1. Verify the three IAM roles

In **IAM → Roles**, inspect trust and effective permissions, not just role names:

| Role | Trust and required permissions |
| --- | --- |
| `aem-exammaker-ec2-role` | EC2 service; `AmazonSSMManagedInstanceCore`; scoped runtime SQS, Bedrock, Cognito, application SSM prefix and S3 artifact downloads |
| `aem-github-backend-deploy-role` | GitHub OIDC restricted to the repository and `main`; backend artifact uploads and SSM deployment to the target instance |
| `aem-github-frontend-deploy-role` | GitHub OIDC restricted to the repository and `main`; scoped `s3:PutObject`, `ssm:SendCommand`, `ssm:GetCommandInvocation` from the policy template |

![Verify all 3 aem-* IAM Roles in AWS IAM]({{< relurl "images/5-workshop/5.8-IAM-And-S3-CD/18.png" >}})

Check `aud=sts.amazonaws.com` and the corresponding `sub=repo:flwndyy/new-ai-exam-maker:ref:refs/heads/main` trust condition. Keep operational DB administrator secrets outside runtime permissions. Substitute actual account/resource ARNs for template values.

## 2. Private artifact buckets

Create the backend release bucket in Singapore; the screenshot uses `aem-dev-backend-artifacts-9d07a0f131`. The bucket name must be unique and match the actual deployment configuration.

![Create S3 bucket aem-dev-backend-artifacts-9d07a0f131 in ap-southeast-1]({{< relurl "images/5-workshop/5.8-IAM-And-S3-CD/19.png" >}})

Enable Block All Public Access, disable ACLs (`Bucket owner enforced`) and use SSE-S3. Verify artifact lifecycle against the runbook, for example expiration after 30 days; storage and requests can still incur charges.

![Configure ACLs disabled, Block all public access, and SSE-S3]({{< relurl "images/5-workshop/5.8-IAM-And-S3-CD/19.2.png" >}})

The frontend bucket is also a private release store. EC2 downloads the archive/checksum, verifies SHA-256 and switches the website symlink. Do not configure public S3 website hosting for this architecture.

## 3. Verify

```bash
./infra/deploy/verify-backend-cd.sh
aws iam list-roles \
  --query "Roles[?starts_with(RoleName, 'aem-')].RoleName" \
  --output table
```

Also verify frontend deployment and its SSM result in section 5.14; the backend verifier does not replace a frontend test. Runtime administration needs no inbound SSH. Retain the target commit/release and deployment logs as evidence.

## Implementation references

- [infra/iam/github-actions-frontend-deploy-policy.example.json](https://github.com/flwndyy/new-ai-exam-maker/blob/9d96699742b008daa1546ee4e8d4fd033068653a/infra/iam/github-actions-frontend-deploy-policy.example.json)
- [.github/workflows/deploy-frontend.yml](https://github.com/flwndyy/new-ai-exam-maker/blob/9d96699742b008daa1546ee4e8d4fd033068653a/.github/workflows/deploy-frontend.yml)
- [docs/aws-o7-frontend-cicd.md](https://github.com/flwndyy/new-ai-exam-maker/blob/9d96699742b008daa1546ee4e8d4fd033068653a/docs/aws-o7-frontend-cicd.md)
