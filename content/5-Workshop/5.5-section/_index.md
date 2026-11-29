---
title: "EC2 and PostgreSQL"
weight: 5
chapter: false
pre: "<b>5.5. </b>"
---

## EC2 host

The runbook specifies **Amazon Linux 2023 ARM64, EC2 `t4g.small`, a 30 GB gp3 root volume and an Elastic IP**. Nginx, the static frontend, API and worker share this instance. Publish .NET applications as self-contained `linux-arm64` releases.

| Component | Configuration |
| --- | --- |
| Public entry | Nginx on 443; port 80 handles ACME challenges and redirects to HTTPS. |
| API | Kestrel on `127.0.0.1:5000`, reached through Nginx at `/api/*`. |
| Frontend | Nginx serves `/var/www/exammaker-frontend/current`, a symlink to a release. |
| Backend releases | `/opt/exammaker/releases/<release-id>`, selected by `/opt/exammaker/current`. |
| Processes | Separate `exammaker-api` and `exammaker-worker` systemd services with resource limits. |
| Administration | Systems Manager Session Manager; no inbound SSH rule. |

## Private PostgreSQL

Use RDS PostgreSQL 16 on `db.t4g.micro`, Single-AZ, with public access disabled. Its security group permits PostgreSQL traffic only from the EC2 security group. The DB subnet group uses two private subnets in different Availability Zones; this does not turn the instance into Multi-AZ.

The runbook configures encrypted storage, TLS database connections, a 20 GB gp3 volume and an autoscaling limit of 40 GB. Store the connection string as a SecureString in Parameter Store. Apply migrations through the deployment bundle and verify backups and restoration separately.

## Checks on EC2

Run these read-only checks through Session Manager:

```bash
systemctl is-active exammaker-api exammaker-worker
curl --fail http://127.0.0.1:5000/health
sudo nginx -t
```

Check worker logs and a test job as well; a healthy API endpoint does not establish that queue processing or database access works.

References: [EC2 setup](https://github.com/flwndyy/new-ai-exam-maker/blob/6acd772e1a2206689afb78286a713ed7711c39e6/docs/aws-o3-ec2-ssm.md), [RDS runbook](https://github.com/flwndyy/new-ai-exam-maker/blob/6acd772e1a2206689afb78286a713ed7711c39e6/docs/runbooks/rds.md), [systemd templates](https://github.com/flwndyy/new-ai-exam-maker/blob/6acd772e1a2206689afb78286a713ed7711c39e6/infra/systemd).
