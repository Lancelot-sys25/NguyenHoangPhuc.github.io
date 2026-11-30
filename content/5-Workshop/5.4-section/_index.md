---
title : "Amazon RDS PostgreSQL 16 Setup"
weight : 4
chapter : false
pre : " <b> 5.4. </b> "
---

In this section, we deploy an **Amazon RDS PostgreSQL 16** database (`exammaker-dev-pg`) isolated inside **2 Private Subnets** (`aem-private-a` and `aem-private-b`) of `aem-demo-vpc`, using the ARM64 Graviton `db.t4g.micro` instance class, `20 GiB gp3` storage, `aws/rds` encryption , and 3-day automated backups.

---

### 1. Create DB Subnet Group

#### Step 1: Create a DB Subnet Group Across 2 Availability Zones

1. Open **Aurora and RDS** → select **Subnet groups → Create DB subnet group**.
2. Configure the subnet group settings:
  * *Name:* `exammaker-dev-db-subnets`
  * *Description:* `Private DB subnet group for AI Exam Maker (dev)`
  * *VPC:* `aem-demo-vpc` (`10.20.0.0/16` — 3 Subnets, 3 Availability Zones)
  * *Availability Zones:* select 2 AZs (`ap-southeast-1b` and `ap-southeast-1c`).

![Create DB Subnet Group exammaker-dev-db-subnets]({{< relurl "images/5-workshop/5.3-RDS-PostgreSQL/4.png" >}})

#### Step 2: Attach Only the 2 Private Subnets (Isolated from Internet)

Select the two private subnets in the DB subnet group, without an Internet Gateway or NAT Gateway route:
* *Private Subnet 1 (`aem-private-a`):* AZ `ap-southeast-1b` · CIDR `10.20.11.0/24`
* *Private Subnet 2 (`aem-private-b`):* AZ `ap-southeast-1c` · CIDR `10.20.12.0/24`

Click **Create** to finish.

![Attach 2 Private Subnets 10.20.11.0/24 and 10.20.12.0/24]({{< relurl "images/5-workshop/5.3-RDS-PostgreSQL/4.2.png" >}})

---

### 2. Select PostgreSQL 16 Engine, Single-AZ & Credentials

#### Step 1: Choose Creation Method & Template

1. Open **Aurora and RDS → Databases → Create database**.
2. Select:
  * *Database creation method:* `Full configuration`
  * *Engine type:* `PostgreSQL`
  * *Templates:* `Dev/Test`

![Select Full configuration, PostgreSQL, and Dev/Test template]({{< relurl "images/5-workshop/5.3-RDS-PostgreSQL/5.png" >}})

#### Step 2: Select Single-AZ Deployment for Cost Efficiency

Select `Single-AZ DB instance deployment (1 instance)`, `MultiAZ=false`, for the demo scale. This is not a measured uptime result or a deployment SLA.

![Select Single-AZ DB instance deployment]({{< relurl "images/5-workshop/5.3-RDS-PostgreSQL/5.2.png" >}})

#### Step 3: Select PostgreSQL 16 Version & Master Credentials

* *Engine version:* `PostgreSQL 16` (Disable **RDS Extended Support** to avoid extra extended-support fees).
* *DB instance identifier:* `exammaker-dev-pg`
* *Master username:* `exammaker_admin`
* *Credentials management:* `Self managed` (master password stored securely as a `SecureString` in SSM Parameter Store).

![Configure PostgreSQL 16, exammaker-dev-pg, and exammaker_admin]({{< relurl "images/5-workshop/5.3-RDS-PostgreSQL/5.4.png" >}})

---

### 3. Configure db.t4g.micro, gp3 20 GiB & Private Network

#### Step 1: Select `db.t4g.micro` Instance Class & `gp3` Storage

1. **DB instance class:** select `Burstable classes` → `db.t4g.micro`; verify specifications and pricing for the deployment region.
2. **Storage type & capacity:** `gp3`, **Allocated storage = `20` GiB**. Check the console for IOPS/throughput applicable to the selected engine and capacity.
3. **Storage autoscaling:** `Enabled`, capped at **Maximum storage threshold = `40` GiB** to prevent runaway storage costs.

![Configure db.t4g.micro instance and gp3 20 GiB storage]({{< relurl "images/5-workshop/5.3-RDS-PostgreSQL/6.png" >}})

#### Step 2: Configure Private Connectivity & Security Group

* *VPC:* `aem-demo-vpc`
* *DB subnet group:* `exammaker-dev-db-subnets`
* *Public access:* `No` (never expose the database with a Public IP).
* *VPC security group:* select `aem-rds-sg` (allows TCP port `5432` strictly from the backend EC2 Security Group).

![Configure Private networking, Public access No, and Security Group aem-rds-sg]({{< relurl "images/5-workshop/5.3-RDS-PostgreSQL/6.2.png" >}})

---

### 4. Configure Database exammaker, Encryption & Backup

#### Configure Initial Database, KMS Encryption & Automated Backups

Expand **Additional configuration** and set the security and backup parameters:
* *Initial database name:* `exammaker`
* *DB parameter group:* `default.postgres16` (enforces encrypted connections via `rds.force_ssl = 1`).
* *Encryption:* `Enable encryption` using the AWS managed KMS key `(default) aws/rds` .
* *Automated Backup:* `Enabled`
  * *Backup retention period:* `3` days; verify actual backup and snapshot storage in Billing.
  * *Backup window:* `13:00` UTC (`20:00` Vietnam time), **Duration = `0.5` hours** (30 minutes).

Click **Create database** to launch `exammaker-dev-pg`.

![Configure exammaker database, aws/rds encryption, and 3-day automated backups]({{< relurl "images/5-workshop/5.3-RDS-PostgreSQL/7.png" >}})

---

### 5. Verification via AWS CLI

```bash
# Run the automated RDS PostgreSQL 16 verification script
./infra/rds/verify-rds.sh

# Or verify status, private access, and encryption via AWS CLI
aws rds describe-db-instances \
  --db-instance-identifier exammaker-dev-pg \
  --region ap-southeast-1 \
  --query 'DBInstances[0].{Status:DBInstanceStatus,Class:DBInstanceClass,Public:PubliclyAccessible,Encrypted:StorageEncrypted,MultiAZ:MultiAZ}'
```



## Cost and data checks

Private subnets and omitting NAT reduce exposure and avoid NAT charges; they do not make the deployment free. Use the estimate in `docs/context.md`, inspect Billing, and do not treat old console screenshots as current pricing. Verify encryption, `rds.force_ssl=1`, automated backups and a restore drill. Take a snapshot before major migrations; discard snapshots during final demo cleanup only after confirming the data is no longer required.

## Implementation references

- [infra/rds/setup-rds.sh](https://github.com/flwndyy/new-ai-exam-maker/blob/9d96699742b008daa1546ee4e8d4fd033068653a/infra/rds/setup-rds.sh)
- [infra/rds/restore-drill.sh](https://github.com/flwndyy/new-ai-exam-maker/blob/9d96699742b008daa1546ee4e8d4fd033068653a/infra/rds/restore-drill.sh)
- [docs/context.md](https://github.com/flwndyy/new-ai-exam-maker/blob/9d96699742b008daa1546ee4e8d4fd033068653a/docs/context.md)
