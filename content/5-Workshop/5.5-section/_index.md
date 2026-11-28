---
title: "Compute"
weight: 5
chapter: false
pre: "<b>5.5. </b>"
aliases: ["/vi/5-workshop/5.5-section/"]

---

## Compute

### Planned network and host

The proposed deployment uses a public subnet for one EC2 instance and private subnets for Amazon RDS PostgreSQL. Nginx, the ASP.NET Core API, and the .NET worker are separate processes on the EC2 host. This saves demo cost but creates a single compute failure point. The team has not yet chosen between `t3.small` and `t4g.small`; an ARM instance requires a matching `linux-arm64` build.

| Component | Design check |
|---|---|
| EC2 | Attach a small EBS volume, an Elastic IP for the named origin, and an instance profile with only required SQS, Bedrock, Systems Manager, and Cognito administration permissions. |
| Access | Use Systems Manager Session Manager for administration. Keep SSH closed. Allow origin HTTPS only from the CloudFront origin-facing managed prefix list, subject to security-group quota. |
| API origin | Configure Nginx on port 443 with a valid certificate for the chosen origin hostname. Forward requests to the local API and preserve forwarding headers safely. |
| Database | Place RDS PostgreSQL in private subnets. Its security group accepts database connections only from the EC2 security group. Enable backups and verify a restore before the demo. |
| Processes | Run API and worker as independently restartable services. A healthy Nginx page alone does not prove the API, worker, or database is healthy. |

The design uses no NAT Gateway. Before implementation, the team must verify how the instance reaches the AWS APIs it needs and how package updates are performed. That network path is a design decision, not a tested result in the repository.

**Evidence to add after deployment:** sanitized VPC and security-group diagrams, instance type and status, SSM connection, API health response, worker service status, RDS connection test, and a successful restore record. Do not publish an Elastic IP, account ID, certificate private key, or database credentials.
