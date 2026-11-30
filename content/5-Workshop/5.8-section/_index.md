---
title : "Cost Control with AWS Budgets ($200)"
weight : 8
chapter : false
pre : " <b> 5.8. </b> "
---

The project has **USD 200 in AWS credit for development and demonstration**. The quarterly budget below tracks consumption; its recurring period does not replenish the awarded credit every quarter.

## 1. Create the budget

In **Billing and Cost Management → Budgets → Create budget**, choose `Customize (advanced)` and `Cost budget`.

![Select Customize advanced and Cost budget]({{< relurl "images/5-workshop/5.7-AWS-Budgets/16.png" >}})

Set name `exammaker-200usd-budget`, period `Quarterly`, renewal `Recurring`, method `Fixed`, and amount `USD 200`. Verify the selected period covers the team's demonstration window.

![Configure exammaker-200usd-budget with $200.00 quarterly ceiling]({{< relurl "images/5-workshop/5.7-AWS-Budgets/16.2.png" >}})

Choose the intended service scope and `Unblended costs`. Also verify `CostTypes.IncludeCredit=false` and `IncludeRefund=false`, as set by the project script: the aggregation label alone does not establish that credits are excluded.

![Select All AWS services scope and Unblended costs aggregation]({{< relurl "images/5-workshop/5.7-AWS-Budgets/16.3.png" >}})

## 2. Configure notifications

| Type | Threshold | Equivalent amount |
| --- | --- | --- |
| Actual | 50% | USD 100 |
| Actual | 80% | USD 160 |
| Actual | 100% | USD 200 |
| Forecasted | 80% | USD 160 |

Add notification recipients and verify the configuration. `Not exceeded` in the screenshot is a point-in-time observation, not a guaranteed future state.

![Verify 4 budget alert thresholds in Not exceeded state]({{< relurl "images/5-workshop/5.7-AWS-Budgets/17.png" >}})

## 3. Verify

```bash
./infra/budgets/verify-budgets.sh
ACCOUNT_ID="$(aws sts get-caller-identity --query Account --output text)"
aws budgets describe-budget --account-id "$ACCOUNT_ID" \
  --budget-name exammaker-200usd-budget
```

Verify period, limit, cost types and notification/subscriber settings against the script. Billing and forecasts have reporting delay; do not describe alerts as a real-time spending counter.

**This budget sends notifications; it does not stop services.** Job quotas, rate limits and token ceilings remain necessary in the API/worker. Inspect actual charges in Billing, retain a reserve, and follow section 5.16 after the demonstration is finished.

## Implementation references

- [infra/budgets/setup-budgets.sh](https://github.com/flwndyy/new-ai-exam-maker/blob/9d96699742b008daa1546ee4e8d4fd033068653a/infra/budgets/setup-budgets.sh)
- [infra/budgets/verify-budgets.sh](https://github.com/flwndyy/new-ai-exam-maker/blob/9d96699742b008daa1546ee4e8d4fd033068653a/infra/budgets/verify-budgets.sh)
- [docs/context.md](https://github.com/flwndyy/new-ai-exam-maker/blob/9d96699742b008daa1546ee4e8d4fd033068653a/docs/context.md)
