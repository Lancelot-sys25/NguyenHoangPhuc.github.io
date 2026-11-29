---
title: "Blog 3: When CloudFront Is Not Available"
weight: 3
chapter: false
pre: "<b>3.3. </b>"
---

# When CloudFront Is Not Available: A Fallback with S3, Systems Manager, and EC2

CloudFront is often used to deliver static frontends quickly and reliably. In a new environment, however, a distribution may be delayed by access permissions, DNS and HTTPS setup, account limits, or the need to test an application quickly. An alternative deployment path is:

**GitHub Actions → Amazon S3 → AWS Systems Manager → Amazon EC2 → Nginx → users**

S3 stores versioned release packages. EC2 downloads the selected package and serves the website through Nginx; it is not the only place where the build is stored.

![Frontend deployment fallback diagram showing GitHub Actions, S3, Systems Manager, EC2, and HTTPS](/images/3-blogsposted/cloudfront-fallback/architecture.jpg)

*Figure 1. Build, artifact storage, and frontend deployment through S3, Systems Manager, and EC2. HTTPS must be configured at the user-facing entry point.*

## 1. Why have a fallback?

CloudFront provides edge caching that reduces latency and origin load. Its adoption can nevertheless be delayed when:

- The team cannot yet create or update a distribution.
- DNS or the HTTPS certificate is not ready.
- Access between CloudFront and the S3 origin has not been configured.
- A quick test is needed within the current budget or account limits.

EC2 and Nginx can provide an interim route. The frontend can still be built automatically, served over HTTPS once the certificate is configured, and rolled back if a new release fails.

## 2. What each component does

| Component | Responsibility |
|---|---|
| GitHub Actions | Builds the frontend and creates a release package. |
| Amazon S3 | Stores each release artifact in a private bucket. |
| GitHub OIDC and IAM | Grants the workflow temporary AWS credentials instead of a long-lived access key. |
| AWS Systems Manager Run Command | Sends deployment commands to EC2 without opening SSH to GitHub Actions. |
| EC2 and its IAM instance profile | Downloads, verifies, extracts, and activates the release. |
| Nginx | Serves the active release's HTML, CSS, and JavaScript. |
| The `current` symlink | Points to the release being served. |

End users do not need access to the S3 bucket. EC2 needs read access only to the relevant artifact prefix. If the instance is in a private subnet, users still need an appropriate public entry point, such as a load balancer or reverse proxy. Systems Manager handles the management and deployment path, not public website access.

## 3. Frontend deployment flow

**Step 1 — Build.** GitHub Actions installs dependencies and runs the build to produce a static output directory, such as `out/`.

**Step 2 — Package.** Archive the output as `frontend.tar.gz` and create `frontend.tar.gz.sha256`. The checksum lets EC2 detect an incomplete or changed download.

**Step 3 — Upload to S3.** Store both files under a unique release ID:

```text
frontend/releases/<release-id>/frontend.tar.gz
frontend/releases/<release-id>/frontend.tar.gz.sha256
```

The ID can combine the commit SHA, GitHub Run ID, and Run Attempt so rerunning a workflow does not overwrite an earlier release.

**Step 4 — Call Systems Manager.** The workflow obtains temporary permissions through GitHub OIDC, then uses Run Command to target the intended EC2 instance. GitHub needs neither a long-lived AWS access key nor an Internet-facing SSH port.

**Step 5 — Activate on EC2.** The deployment script downloads both files, runs `sha256sum -c`, extracts the archive into a new release directory, and gives Nginx read permission. Once the release is complete, it creates `current.next`, switches the `current` symlink, checks the Nginx configuration, reloads Nginx, and tests the home page and a JavaScript or CSS asset. For a Next.js static export, checking an asset under `_next/` is useful as well.

## 4. Why use the `current` symlink?

Extracting directly over the directory currently served can expose an incomplete frontend during deployment. Keep each version in its own directory instead:

```text
releases/release-1/
releases/release-2/
releases/release-3/
current -> releases/release-3/
```

Nginx always serves from `current`. Switch the symlink only after the new release has been downloaded, checked, and prepared. If the post-switch check fails, point `current` back to the previous release, reload Nginx, and test again. Never delete the release currently targeted by `current`.

## 5. Managing EC2 with Systems Manager

Systems Manager can send commands to EC2 without an SSH key or inbound port 22. The instance needs a running SSM Agent, a suitable IAM instance profile, and outbound HTTPS connectivity to Systems Manager endpoints. It also needs permission to read the S3 artifacts.

For a private subnet, the network design can use NAT or the required VPC endpoints for Systems Manager and S3. Confirm that the instance is *Online* in Systems Manager before sending a command. [AWS's VPC endpoint guidance](https://docs.aws.amazon.com/systems-manager/latest/userguide/setup-create-vpc.html) describes the connectivity requirements.

## 6. Securing deployment with GitHub OIDC

GitHub Actions can use OIDC to obtain temporary AWS credentials. The IAM trust policy should limit the repository and allowed branch or environment. The role should have only the S3 release-prefix and Systems Manager target permissions it needs. GitHub can further restrict the workflow and deployment environment.

This avoids storing long-lived AWS access keys in the repository. The [GitHub guide to OIDC with AWS](https://docs.github.com/en/actions/how-tos/secure-your-work/security-harden-deployments/oidc-in-aws) covers role and trust-policy configuration.

## 7. Common failures

| Symptom | What to check |
|---|---|
| CSS or JavaScript returns 404 | Whether `_next/` and other assets are in the artifact, Nginx points to `current`, and Nginx can read the files. |
| Checksum mismatch | Whether the `.sha256` filename, archive, and release ID come from the same build. |
| Run Command cannot reach EC2 | The instance's *Online* status, SSM Agent, instance profile, and endpoint connectivity. |
| `AssumeRoleWithWebIdentity` fails | OIDC audience, repository, branch or environment, and IAM trust-policy conditions. |

## 8. Rolling back a failed deployment

If deployment fails **before** the symlink switch, leave the existing website untouched. If it fails **after** the switch, the script should identify the previous release, point `current` back to it, reload Nginx, and retest the home page and an asset. Keep releases required for rollback, and use a unique ID for every run.

## 9. Trade-offs compared with CloudFront

This fallback is easy to inspect on EC2, needs no CloudFront distribution, supports automated deployment, and makes rollback explicit. GitHub Actions also needs no SSH access to the instance.

In return, EC2 must stay running, and the team manages Nginx, HTTPS, logs, and performance. Capacity depends on the EC2 layer, and there is no global edge caching. Treat this as a **fallback or interim architecture**. Once CloudFront is available, it can be added as the delivery layer while retaining the build and S3 release process.

## 10. Pre-deployment checklist

- [ ] The S3 bucket is private, and EC2 can read only the required artifacts.
- [ ] The GitHub OIDC role is limited to the correct repository and branch or environment.
- [ ] EC2 appears *Online* in Systems Manager.
- [ ] Nginx can read the directory targeted by `current`.
- [ ] Archive and checksum belong to the same release, with a unique ID.
- [ ] The workflow tests the home page and at least one asset after deployment.
- [ ] Rollback has been tested in a safe environment.
- [ ] The user-facing HTTPS path is configured and verified.

## Conclusion

When CloudFront is unavailable, S3, GitHub OIDC, Systems Manager, EC2, and Nginx can still provide a controlled frontend deployment path. S3 retains artifacts, GitHub Actions builds and publishes them, OIDC grants temporary permissions, Systems Manager controls EC2, and checksums and symlinks protect the release switch. This is an architectural fallback; its steps need to be tested in the actual environment before production use.

### References

- [AWS: Uploading objects to Amazon S3](https://docs.aws.amazon.com/AmazonS3/latest/userguide/upload-objects.html)
- [AWS: Systems Manager Run Command](https://docs.aws.amazon.com/systems-manager/latest/userguide/run-command.html)
- [AWS: Configure instance permissions for Systems Manager](https://docs.aws.amazon.com/systems-manager/latest/userguide/setup-instance-permissions.html)
- [AWS: Create VPC endpoints for Systems Manager](https://docs.aws.amazon.com/systems-manager/latest/userguide/setup-create-vpc.html)
- [GitHub: Configuring OIDC in Amazon Web Services](https://docs.github.com/en/actions/how-tos/secure-your-work/security-harden-deployments/oidc-in-aws)
