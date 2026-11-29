---
title: "HTTPS and access control"
weight: 7
chapter: false
pre: "<b>5.7. </b>"
---

## HTTPS through Nginx

The application's DNS record points to the EC2 Elastic IP. Nginx terminates TLS using Let's Encrypt and serves the static frontend directly. Port 80 handles HTTP-01 certificate challenges and redirects other traffic to HTTPS.

| Route | Handling |
| --- | --- |
| `/api/*` | Proxy to loopback API port 5000, preserve the API prefix and return `Cache-Control: no-store`. |
| `/_next/static/*` | Serve hashed frontend assets with long-lived immutable caching. |
| HTML and other static files | Short cache lifetime; resolve static-export paths and return 404 for missing resources. |
| `/.well-known/acme-challenge/*` on HTTP | Serve the challenge needed for certificate issuance and renewal. |

Nginx adds HSTS, `nosniff`, referrer and frame-ancestor headers. It overwrites `X-Forwarded-For`; the API trusts only its loopback proxy. A single domain serves web and API.

## Identity and content permissions

Cognito handles Authorization Code + PKCE. The API validates access tokens and uses PostgreSQL as the authority for active status, role and department. Accounts are administrator-provisioned; self-registration is disabled.

Teachers manage their own content. A department head in the same department or an administrator reviews submitted questions and exam versions; self-review is denied. Only administrators publish approved exam versions.

Student exports exclude answers and explanations. Answer-key endpoints apply separate permission checks. Submitted versions use snapshots so later changes to source questions do not alter frozen exam content.

## Configuration and checks

EC2 uses its IAM role; deployment workflows use OIDC. Secrets belong in Parameter Store, with SecureString values protected through KMS permissions.

Verify HTTP redirects, certificate renewal, expired/missing tokens, department boundaries, self-review denial, private API cache headers and answer-key isolation. Follow the current Nginx configuration rather than the retired CloudFront origin settings.

References: [HTTPS runbook](https://github.com/flwndyy/new-ai-exam-maker/blob/6acd772e1a2206689afb78286a713ed7711c39e6/docs/aws-o4-domain-https.md), [Nginx template](https://github.com/flwndyy/new-ai-exam-maker/blob/6acd772e1a2206689afb78286a713ed7711c39e6/infra/nginx/exammaker.conf.example), [authentication](https://github.com/flwndyy/new-ai-exam-maker/blob/6acd772e1a2206689afb78286a713ed7711c39e6/docs/a3-auth.md).
