---
title : "SSM Parameter Store Configuration"
weight : 6
chapter : false
pre : " <b> 5.6. </b> "
---

Parameter Store holds application settings under `/exammaker/dev/*` and separates operational secrets under `/exammaker-ops/dev/*`. Use `String` for ordinary configuration and `SecureString` for passwords and connection strings.

## 1. Create the Bedrock setting

In **Systems Manager → Parameter Store → Create parameter**, set the name to `/exammaker/dev/Bedrock/ModelId`, tier to `Standard`, type to `String`, and data type to `text`. The development value is `global.anthropic.claude-haiku-4-5-20251001-v1:0`.

![Create parameter /exammaker/dev/Bedrock/ModelId on Standard Tier]({{< relurl "images/5-workshop/5.5-SSM-Parameter-Store/11.png" >}})

![Configure String type and Bedrock ModelId value]({{< relurl "images/5-workshop/5.5-SSM-Parameter-Store/11.2.png" >}})

To switch to the demo profile `global.anthropic.claude-sonnet-4-6`, update configuration and restart the affected API/worker processes to load it. An SSM edit does not imply automatic reload in a running process. Global profiles may process prompts outside Singapore; omit personal information from notes.

## 2. Verify parameter names and values

The screenshot is a point-in-time inventory. Its count of 33 is not a permanent deployment requirement; compare names, types and values with the scripts used for that deployment.

![Verify all 33 parameters in SSM Parameter Store]({{< relurl "images/5-workshop/5.5-SSM-Parameter-Store/12.png" >}})

| Setting | Code/configuration default |
| --- | --- |
| `AiQuota/JobsPerUserPerDay` | `10` |
| `AiQuota/MaxQuestionsPerJob` | `10` |
| `AiQuota/TokensPerUserPerDay` | `100000` |
| `AiQuota/SystemTokensPerDay` | `500000` |
| `AiQuota/MaxNoteLength` | `1000` |
| `AiQuota/MaxAttempts` | `3` |
| `AiRateLimit/PermitLimit`, `AiRateLimit/Window` | `5`, `00:01:00` |
| `AiGeneration/VerifyAnswers` | Environment-specific answer verification toggle |

The API checks permissions, job quota and rate limits; the worker checks token ceilings before each model call. Preserve the exact key names used by .NET configuration binding.

## 3. Verify the configuration

Run from the repository in Bash/WSL or CloudShell with AWS CLI, `jq` and suitable permissions:

```bash
./infra/ssm/verify-ssm.sh
aws ssm get-parameters-by-path \
  --path /exammaker/dev --recursive --region ap-southeast-1 \
  --query 'Parameters[].{Name:Name,Type:Type}' --output table
```

The listing prints names/types, not secret values. Restrict `aem-exammaker-ec2-role` to the application prefix and deny access to operational DB administrator secrets. Use `alias/aws/ssm` as configured; charges depend on tier, KMS and actual usage.

At the reviewed revision, the SSM scripts still check the legacy CloudFront `Origin/VerifySecret` key. This does not mean CloudFront is active. Record legacy compatibility checks separately; do not re-enable the former architecture merely to satisfy one.

## Implementation references

- [infra/ssm/setup-ssm.sh](https://github.com/flwndyy/new-ai-exam-maker/blob/9d96699742b008daa1546ee4e8d4fd033068653a/infra/ssm/setup-ssm.sh)
- [infra/ssm/verify-ssm.sh](https://github.com/flwndyy/new-ai-exam-maker/blob/9d96699742b008daa1546ee4e8d4fd033068653a/infra/ssm/verify-ssm.sh)
- [backend/src/ExamMaker.Application/Ai/AiQuotaOptions.cs](https://github.com/flwndyy/new-ai-exam-maker/blob/9d96699742b008daa1546ee4e8d4fd033068653a/backend/src/ExamMaker.Application/Ai/AiQuotaOptions.cs)
