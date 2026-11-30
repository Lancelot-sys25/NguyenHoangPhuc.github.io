---
title : "Prerequisites"
weight : 2
chapter : false
pre : " <b> 5.2. </b> "
---

Before provisioning each AWS service in sections `5.3` → `5.9`, verify that the following account, baseline networking, IAM permission, and tooling prerequisites are in place.

---

### 1. AWS Account, Region & IAM Permissions

* *AWS Account:* Active AWS account with dedicated project budget tracking (**`$200.00/Quarterly`** ceiling).
* *Target AWS Region:* `ap-southeast-1` (Asia Pacific — Singapore) as selected by the project.
* *Deployment Permissions:* IAM User/Role with permissions across Cognito, RDS, SQS, SSM, CloudWatch, SNS, Budgets, IAM, S3, EC2, and Bedrock. **Never use the AWS Root Account** for daily operations.
* *Amazon Bedrock Model Access:* Enabled access to the 2 inference profiles on **Amazon Bedrock**:
  * `global.anthropic.claude-haiku-4-5-20251001-v1:0` (cost-effective dev/test model)
  * `global.anthropic.claude-sonnet-4-6` (high-accuracy live demo model)

---

### 2. Baseline VPC & Compute Infrastructure

Ensure the foundational network resources exist in **`ap-southeast-1`**:
* *VPC:* `aem-demo-vpc` with CIDR `10.20.0.0/16` (3 Subnets across 3 AZs, **0 NAT Gateways**, **0 Load Balancers**).
* *Private Subnets (for RDS):*
  * `aem-private-a` (`ap-southeast-1b`, CIDR `10.20.11.0/24`)
  * `aem-private-b` (`ap-southeast-1c`, CIDR `10.20.12.0/24`)
* *Security Groups:*
  * `aem-rds-sg`: allows inbound TCP `5432` strictly from the backend EC2 Security Group.
  * EC2 Security Group: allows HTTP/HTTPS (80/443) only, **SSH port 22 closed** (managed via SSM Session Manager).
* *Compute:* Instance **`aem-exammaker-ec2`** (`t4g.small`, ARM64, `30 GiB gp3` root volume) associated with Elastic IP **`aem-exammaker-eip`** (`13.251.22.203`).

---

### 3. CLI & Local Development Tooling

Install and verify the following tools locally (or use AWS CloudShell):

```bash
# Verify AWS CLI v2 and active AWS identity
aws --version
aws sts get-caller-identity

# Verify Git, .NET 10 SDK (Backend), and Node.js (Next.js Frontend)
git --version
dotnet --version
node -v
```

{{% notice info %}}
**Default AWS CLI Profile:** Configure `aws configure` (or `aws login` / SSO) with default region `ap-southeast-1` and output format `json` before running the automated verification scripts `./infra/*/verify-*.sh`.
{{% /notice %}}

## Practical order

Prepare VPC/security groups and EC2/SSM using sections 5.11–5.12 and the runbook before dependent services in 5.3–5.9. Sections 5.11–5.15 also serve as supporting evidence; their numbering does not mean networking and compute are created after testing. Run `./infra/...sh` in Bash/WSL or CloudShell with AWS CLI, `jq` and suitable permissions. The USD 200 credit is for development/demo; a recurring quarterly budget does not grant new credit.
