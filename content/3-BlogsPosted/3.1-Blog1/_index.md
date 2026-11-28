---
title: "Blog 1: AWS Continuum for code vulnerabilities"
weight: 1
chapter: false
pre: "<b>3.1. </b>"
---

# AWS Continuum: From Vulnerability Findings to Proposed Fixes

## Article information

- **Topic:** AWS Continuum for code vulnerabilities.
- **AWS general availability announcement:** October 22, 2026.
- **Referenced article:** [AWS News Blog – AWS Continuum for code vulnerabilities is now generally available](https://aws.amazon.com/blogs/aws/aws-continuum-for-code-vulnerabilities-is-now-generally-available/).
- **Community post:** [AWS Study Group on Facebook](https://www.facebook.com/groups/awsstudygroupfcj/posts/2319591015472524/).

## Why is a different way of handling vulnerabilities needed?

AI coding tools help development teams work faster, but also increase the amount of code that needs to be tested. At the same time, security scanning tools can return many findings. The problem is that a **Critical** label does not answer the most important question: can the vulnerability be exploited in a running environment?

For example, a critical bug in an internal tool that doesn't connect to the Internet might be less urgent than a **Medium** graded bug on a public API related to payments data. If only looking at the severity of each warning line, the security team and development team will spend a lot of time understanding the access path, affected resources and the order in which they need to be fixed.

On October 22, 2026, AWS announced the general availability of **AWS Continuum for code vulnerabilities**. The service uses context from source code and the AWS environment to evaluate security findings, then proposes fixes as patches or pull requests for engineers to review.

## How does AWS Continuum work?

According to the [AWS announcement](https://aws.amazon.com/blogs/aws/aws-continuum-for-code-vulnerabilities-is-now-generally-available/), the workflow has four main steps:

1. **Connect the code source.** The team connects GitHub or an Amazon S3 bucket, creates an environment, and chooses a scan schedule.
2. **Add infrastructure context.** An optional AWS Continuum collector gathers resource and network configuration from the account and Region where the application runs. This helps the service determine whether a vulnerable component is reachable and which important systems it could affect.
3. **Validate and prioritize findings.** Continuum compares the code with the environment context to assess exploitability, the attack path, and the potential impact. Some findings are proven through static analysis. When an exploit can be reproduced, the service runs it in an isolated sandbox and attaches evidence.
4. **Propose a fix.** Continuum can prepare a code patch, dependency upgrade, or configuration change and deliver it as a pull request. An engineer still reviews the explanation and the diff before deciding whether to merge it.

The point I find useful is that Continuum doesn't just say *“there is an error in this line”*. The report also explains why the bug is a priority, where the attack path might go, and what parts of the system the fix will impact. Collector helps evaluate the AWS environment more closely, but this is an **optional** component, not a required condition to create an environment.

## View information in AWS Console

The **Overview** page collects code integration, environment and collector status. Thanks to this, users can check which code sources are connected and which environments are being monitored.

![AWS Continuum Overview page showing code integrations, environments, and collectors](/images/3-blogsposted/continuum/continuum-overview.png)

*Figure 1. Overview page of AWS Continuum. Illustration image from reference article.*

In each environment, the **Issues** tab displays issues that have been evaluated and prioritized by Continuum. The **Findings** tab holds the original findings from the scan. This separation helps the reader move from the list of problems to be addressed to the initial evidence when examining more deeply.

![List of Issues in an AWS Continuum environment](/images/3-blogsposted/continuum/continuum-issues.png)

*Figure 2. List of Issues in an environment. Illustration image from reference article.*

When an issue is opened, the **Risk assessment** shows exploitability, likelihood, and impact. In AWS's example, the issue is marked **Exploitable** with an evidence level of **Static proven**. The latter means that source code analysis supports the conclusion; it does not mean an exploit was run in a sandbox. For reproducible vulnerabilities, Continuum can also provide proof of concept code and reproduction steps.

![Risk assessment report and bug fix recommendations in AWS Continuum](/images/3-blogsposted/continuum/continuum-risk-assessment.png)

*Figure 3. Risk report with evidence and fix status. Illustration image from reference article.*

In **Remediation**, engineers can inspect the patch and open its GitHub pull request. The pull request description includes the risk assessment, a summary of the fix, and supporting evidence. **Delivered** means the proposed fix has been sent; the issue is not resolved until the team reviews, merges, and deploys the change.

![Patch proposed by AWS Continuum for developer review](/images/3-blogsposted/continuum/continuum-pr-github.png)

*Figure 4. Patch details submitted to the review process. Illustration image from reference article.*

## What I learned

For me, the greatest value of AWS Continuum is bringing **context** into the vulnerability handling process. A long list of alerts is more actionable when each issue is accompanied by answers about the likelihood of being accessed, the resources involved, and the scope of impact. That helps teams prioritize fixes according to actual risk instead of relying solely on a severity label.

I also pay attention to the boundary between automation and human responsibility. AI can assist with analysis and drafting quick fixes, but engineers must still view diffs, run appropriate tests, and evaluate the impact before merging. An automatically generated pull request is the starting point of the bug fixing process, not proof that the system is secure.

## Summary

AWS Continuum for code vulnerabilities connects source code to the AWS context to identify issues worth prioritizing, provide evidence, and recommend patches within the development team's familiar workflow. Through this article, I better understand how a security tool can support from the detection stage to the error correction stage, while the final decision still belongs to the person responsible for the system.
