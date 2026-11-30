---
title: "Cognito Authentication & Verification"
weight: 15
chapter: false
pre: " <b> 5.15. </b> "
---

Cognito screenshots establish the settings observed at capture time. Code and resource screenshots alone do not establish current production login; run a browser test against the final domain.

## 1. User pool

In Cognito, inspect `exammaker-dev-users` in `ap-southeast-1`, the project's configured feature plan, email sign-in and disabled self-registration.

![Cognito user pool]({{< relurl "images/5-workshop/huuphuoc/5.15_1-cognito-user-pool.png" >}})

## 2. Groups and application authorization

Verify `admin`, `head` and `teacher` groups with the precedence specified by the setup script.

![Cognito groups]({{< relurl "images/5-workshop/huuphuoc/5.15_3-cognito-groups.png" >}})

Cognito membership does not replace internal user validation: the account must be synchronized into the DB and active. The API also checks role, department and ownership. Test inactive accounts and operations outside each role's permitted scope.

## 3. Public SPA app client

Verify `exammaker-dev-spa` has no client secret and uses Authorization Code + PKCE, with scopes and token lifetimes matching the runbook.

![Cognito app client]({{< relurl "images/5-workshop/huuphuoc/5.15_2-cognito-app-client.png" >}})

Register `https://app.khaothiai.xyz/auth/callback/` and the logout URL for the actual deployment domain. Preserve trailing slashes for the static export. A localhost callback supports local tests; it does not establish working production login. The script supports `APP_DOMAIN` for HTTPS URLs; inspect actual values before running it.

## 4. Acceptance on the real domain

1. Confirm `/api/v1/me` without a token returns 401.
2. Sign in as a test user; verify the redirect returns to the HTTPS callback and the UI receives the session.
3. Call `/api/v1/me` using an access token; expect 200 and correct details for an active internal user.
4. Test teacher/head/admin permissions, inactive-account handling and logout according to the authentication runbook.
5. Record the date, release, outcomes and screenshots with tokens/sensitive information removed.

**Evidence status:** no new production browser/API test results were supplied during this documentation edit to mark these checks passed. Update the status when runtime evidence is available; do not infer that production still has only a localhost callback from a historical screenshot.

## Implementation references

- [infra/cognito/setup-cognito.sh](https://github.com/flwndyy/new-ai-exam-maker/blob/9d96699742b008daa1546ee4e8d4fd033068653a/infra/cognito/setup-cognito.sh)
- [docs/runbooks/cognito.md](https://github.com/flwndyy/new-ai-exam-maker/blob/9d96699742b008daa1546ee4e8d4fd033068653a/docs/runbooks/cognito.md)
- [docs/a3-auth.md](https://github.com/flwndyy/new-ai-exam-maker/blob/9d96699742b008daa1546ee4e8d4fd033068653a/docs/a3-auth.md)
