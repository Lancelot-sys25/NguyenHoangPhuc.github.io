---
title: "CI/CD"
weight: 8
chapter: false
pre: "<b>5.8. </b>"
aliases: ["/vi/5-workshop/5.8-section/"]

---

## CI/CD

The repository's task plan proposes GitHub Actions for continuous integration and deployment. At the revision reviewed for this workshop, `.github/` contains ownership and issue templates but no build or deployment workflow. The pipeline below is a **target design**.

### Pull-request checks

Every change should run the relevant frontend or backend lint, build, and tests. Business-rule tests must cover question and exam state transitions, department and ownership permissions, and denial of self-approval. Worker tests should use a fake Bedrock adapter and a real test PostgreSQL database to check transactions and duplicate SQS messages. A passing repository check alone would not prove the application works.

### Deployment paths

| Component | Proposed delivery | Check before completion |
|---|---|---|
| Frontend | Build the Next.js static export, synchronize the output to the private S3 bucket, then invalidate changed CloudFront paths. | Open several routes through CloudFront and confirm the API is called through `/api/*`. |
| Backend | Publish for the chosen `linux-x64` or `linux-arm64` target, place the artifact in a versioned release directory on EC2, switch the `current` symlink, and restart API and worker services. | Check health, logs, job processing, and database connectivity. |
| Database | Run an EF Core migration bundle before switching application code. Make schema changes backward compatible where rollback is needed. | Capture a manual RDS snapshot before a large migration and verify the migration result. |

The plan calls for GitHub OIDC to grant deployment access without storing long-lived AWS keys in repository secrets. A rollback should be rehearsed: restore a previous frontend artifact or point the backend symlink to the prior release. Rolling back application code does not automatically reverse a database migration.

**Evidence to add:** a real workflow run, test summary, deployment record, health result, and rollback exercise. These do not exist yet in the reviewed repository.
