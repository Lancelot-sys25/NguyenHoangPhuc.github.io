---
title : "Cost Control with AWS Budgets ($200)"
date : 2024-01-01
weight : 8
chapter : false
pre : " <b> 5.8. </b> "
---

In this section, we configure an **AWS Budgets** cost budget (`exammaker-200usd-budget`) with a fixed **$200.00/Quarterly** ceiling aggregated by `Unblended costs` and **4 automated email alert thresholds** to keep total project spending strictly under control.

---

### 1. Create $200.00 Quarterly Cost Budget

#### Step 1: Choose Advanced Cost Budget Setup

1. Open **AWS Billing and Cost Management → Budgets → Create budget**.
2. Select `Customize (advanced)` → `Cost budget - Recommended`.

![Select Customize advanced and Cost budget]({{< relurl "images/5-workshop/5.7-AWS-Budgets/16.png" >}})

#### Step 2: Set Budget Name & $200.00 Quarterly Amount

* *Budget name:* `exammaker-200usd-budget`
* *Period:* `Quarterly`
* *Budget renewal type:* `Recurring budget`
* *Budgeting method:* `Fixed`
* *Budgeted amount:* `$200.00`

![Configure exammaker-200usd-budget with $200.00 quarterly ceiling]({{< relurl "images/5-workshop/5.7-AWS-Budgets/16.2.png" >}})

#### Step 3: Scope All AWS Services & Aggregate by `Unblended costs`

* *Budget scope:* `All AWS services (Recommended)`
* *Aggregate costs by:* `Unblended costs` (measures gross consumption before AWS Credits are applied, giving accurate visibility into real burn rate).

![Select All AWS services scope and Unblended costs aggregation]({{< relurl "images/5-workshop/5.7-AWS-Budgets/16.3.png" >}})

---

### 2. Configure 4 Budget Alert Thresholds

#### Configure & Verify 4 Email Alert Thresholds

Attach **4 automated email alerts** so the team receives early warnings before reaching the quarterly ceiling:

1. **Actual cost > `50%`** (`$100.00`) — `Not exceeded`
2. **Actual cost > `80%`** (`$160.00`) — `Not exceeded`
3. **Actual cost > `100%`** (`$200.00`) — `Not exceeded`
4. **Forecasted cost > `80%`** (`$160.00`) — `Not exceeded`

![Verify 4 budget alert thresholds in Not exceeded state]({{< relurl "images/5-workshop/5.7-AWS-Budgets/17.png" >}})
---

### 3. Verification via AWS CLI

```bash
# Run the automated verification script for the /Quarter AWS Budget
./infra/budgets/verify-budgets.sh

# Or inspect the budget directly via AWS CLI
aws budgets describe-budget \
  --account-id <YOUR_AWS_ACCOUNT_ID> \
  --budget-name exammaker-200usd-budget
```

{{% notice tip %}}
**FinOps Note — Why Unblended costs Matters:**
- On accounts funded by AWS Credits, tracking net post-credit costs reports $0 until credits are completely exhausted.
- Aggregating by **Unblended costs** tracks real gross burn rate immediately, firing early email warnings at **50% ()** actual and **80% ()** forecasted spend.
{{% /notice %}}
