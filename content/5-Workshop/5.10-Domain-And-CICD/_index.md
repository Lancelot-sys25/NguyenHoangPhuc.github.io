---
title: "Domain, HTTPS Delivery (Nginx) & GitHub Actions CI/CD"
date: 2024-01-01
weight: 10
chapter: false
pre: " <b> 5.10. </b> "
aliases:
  - "/en/5-workshop/5.10-section/"
---

With **GitHub OIDC & the 2 S3 Artifact Buckets (`5.4`)**, **RDS (`5.5`)**, **SQS (`5.6`)**, **Cognito (`5.7`)**, **SSM Parameter Store (`5.8`)**, and the **online EC2 SSM runtime (`5.9`)** ready, this section (consolidating O4, O6, O7, and O15) configures Let's Encrypt HTTPS via **Certbot & Nginx** for `app.<your-domain>`, installs the 2 **systemd** services (`exammaker-api` & `exammaker-worker`), executes the **GitHub Actions CI/CD** workflows (including the **EF Core Migration Bundle** & **Catalog Seed**), and runs the **First Admin Bootstrap** CLI tool.

---

### 1. Active Delivery & CI/CD Architecture Overview

| Area | Active Deployed Configuration | Evidence & Runbook Reference |
| :--- | :--- | :--- |
| **HTTPS Entry Point** | `https://app.<your-domain>/` DNS `A` record pointing to Elastic IP `<ELASTIC_IP>` | Nginx + Let's Encrypt (Certbot HTTP-01) on `aem-exammaker-ec2` ([`docs/aws-o4-domain-https.md`](https://github.com/flwndyy/new-ai-exam-maker/blob/9d96699742b008daa1546ee4e8d4fd033068653a/docs/aws-o4-domain-https.md)) |
| **Artifact Storage (S3)** | `aem-dev-frontend-artifacts-<unique-suffix>` & `aem-dev-backend-artifacts-<unique-suffix>` | 2 private S3 buckets in `ap-southeast-1` ([`docs/aws-o7-frontend-cicd.md`](https://github.com/flwndyy/new-ai-exam-maker/blob/9d96699742b008daa1546ee4e8d4fd033068653a/docs/aws-o7-frontend-cicd.md)) |
| **CI/CD Automation** | `GitHub Actions → S3 → SSM Run Command → EC2` | Keyless OIDC federation assuming `aem-github-frontend-deploy-role` & `aem-github-backend-deploy-role` ([`docs/aws-o6-github-oidc.md`](https://github.com/flwndyy/new-ai-exam-maker/blob/9d96699742b008daa1546ee4e8d4fd033068653a/docs/aws-o6-github-oidc.md)) |
| **Migration, Seed & Rollback** | Runs `efbundle` before switching `current` symlink; verifies `/health` | Retains up to **5 recent releases** on EC2 for automatic rollback ([`docs/runbooks/cd-backend.md`](https://github.com/flwndyy/new-ai-exam-maker/blob/9d96699742b008daa1546ee4e8d4fd033068653a/docs/runbooks/cd-backend.md)) |
| **CloudFront Decision** | No CloudFront / ALB / Route 53 Hosted Zone in active deployment | Removed on 27 Nov 2026 to preserve the \$200 budget and streamline operations |

---

### 2. DNS, Let's Encrypt Certificate (Certbot) & Nginx HTTPS on EC2

#### Step 1: Point DNS & Issue Let's Encrypt Certificate via Certbot HTTP-01

1. At your domain registrar, create an `A` record for `app.<your-domain>` pointing to `<ELASTIC_IP>` and verify resolution with `nslookup app.<your-domain>`.
2. Open **Systems Manager → Session Manager → Start session** on `aem-exammaker-ec2`. After running the host bootstrap script ([`infra/bootstrap/user-data.sh.example`](https://github.com/flwndyy/new-ai-exam-maker/blob/9d96699742b008daa1546ee4e8d4fd033068653a/infra/bootstrap/user-data.sh.example)) to install Nginx and Certbot in `/opt/certbot`, enable the HTTP-only ACME config serving `/var/www/letsencrypt`, issue the certificate, and enable the automated renewal timer:

```bash
# 1. Request the Let's Encrypt certificate via HTTP-01 webroot challenge
sudo certbot certonly --webroot -w /var/www/letsencrypt \
  -d app.<your-domain> --email <team-email> --agree-tos --no-eff-email

# 2. Install the deploy hook (validates nginx -t before reload) and systemd renewal timer
sudo install -o root -g root -m 0750 \
  infra/certbot/renewal-hooks/deploy/10-reload-nginx.sh.example \
  /etc/letsencrypt/renewal-hooks/deploy/10-reload-nginx.sh
sudo install -o root -g root -m 0644 infra/systemd/certbot-renew.service.example \
  /etc/systemd/system/certbot-renew.service
sudo install -o root -g root -m 0644 infra/systemd/certbot-renew.timer.example \
  /etc/systemd/system/certbot-renew.timer
sudo systemctl daemon-reload
sudo systemctl enable --now certbot-renew.timer
```

#### Step 2: Install the Production Nginx HTTPS Configuration (`/etc/nginx/conf.d/exammaker.conf`)

Copy [`infra/nginx/exammaker.conf.example`](https://github.com/flwndyy/new-ai-exam-maker/blob/9d96699742b008daa1546ee4e8d4fd033068653a/infra/nginx/exammaker.conf.example) to `/etc/nginx/conf.d/exammaker.conf` (replacing `app.example.invalid` with `app.<your-domain>`), create `/var/www/exammaker-frontend`, and run `sudo nginx -t && sudo systemctl reload nginx`:

```nginx
upstream exammaker_api {
    server 127.0.0.1:5000;
    keepalive 16;
}

server {
    listen 80;
    listen [::]:80;
    server_name app.<your-domain>;

    location ^~ /.well-known/acme-challenge/ {
        root /var/www/letsencrypt;
        try_files $uri =404;
    }

    location / {
        return 301 https://$host$request_uri;
    }
}

server {
    listen 443 ssl http2;
    listen [::]:443 ssl http2;
    server_name app.<your-domain>;

    ssl_certificate /etc/letsencrypt/live/app.<your-domain>/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/app.<your-domain>/privkey.pem;

    add_header Strict-Transport-Security "max-age=31536000" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header Referrer-Policy "strict-origin-when-cross-origin" always;
    add_header Content-Security-Policy "frame-ancestors 'none'" always;

    root /var/www/exammaker-frontend/current;

    location /api/ {
        proxy_pass http://exammaker_api;
        proxy_http_version 1.1;
        proxy_set_header Connection "";
        proxy_set_header Host $host;
        # Overwrite (not append) so clients cannot spoof X-Forwarded-For
        proxy_set_header X-Forwarded-For $remote_addr;
        proxy_set_header X-Forwarded-Proto $scheme;
        add_header Cache-Control "no-store" always;
        add_header Strict-Transport-Security "max-age=31536000" always;
        add_header X-Content-Type-Options "nosniff" always;
    }

    location ^~ /_next/static/ {
        add_header Cache-Control "public, max-age=31536000, immutable" always;
        add_header Strict-Transport-Security "max-age=31536000" always;
        add_header X-Content-Type-Options "nosniff" always;
        try_files $uri =404;
    }

    location / {
        add_header Cache-Control "public, max-age=60" always;
        add_header Strict-Transport-Security "max-age=31536000" always;
        add_header X-Content-Type-Options "nosniff" always;
        add_header Referrer-Policy "strict-origin-when-cross-origin" always;
        add_header Content-Security-Policy "frame-ancestors 'none'" always;
        try_files $uri $uri/index.html $uri/ =404;
    }
}
```

> **Routing & Security Note:**
> - Nginx forwards `/api/*` to `127.0.0.1:5000` without stripping the `/api` prefix (all application REST routes live under `/api/v1/...`).
> - The Kestrel health probe `/health` (`http://127.0.0.1:5000/health`) is **bound strictly to loopback on EC2** for deployment/rollback verification and is **not exposed publicly through Nginx** (`docs/context.md` §5.3).

![EC2 host serving as the active HTTPS delivery origin]({{< relurl "images/bao-workshop/5.12_2-ec2-instance-overview.png" >}})

*Figure 5.10-1. The `aem-exammaker-ec2` instance serving as the active HTTPS delivery host.*

---

### 3. Configure Systemd Services (`exammaker-api` & `exammaker-worker`) on EC2

On the `t4g.small` (2 GiB RAM) host, the API and Worker run under the unprivileged `exammaker` system user with strict cgroup memory ceilings (`MemoryMax=512M` for API, `MemoryMax=1024M` for Worker) and load runtime configuration from SSM Parameter Store via `ParameterStore__Path=/exammaker/dev`:

```bash
# Write the environment files pointing to the SSM prefix (no secrets stored on disk)
printf 'ParameterStore__Path=/exammaker/dev\n' | sudo tee /etc/exammaker/api.env /etc/exammaker/worker.env >/dev/null
sudo chmod 0640 /etc/exammaker/api.env /etc/exammaker/worker.env
```

#### A. `/etc/systemd/system/exammaker-api.service` ([`infra/systemd/exammaker-api.service.example`](https://github.com/flwndyy/new-ai-exam-maker/blob/9d96699742b008daa1546ee4e8d4fd033068653a/infra/systemd/exammaker-api.service.example))

```ini
[Unit]
Description=AI Exam Maker API
After=network-online.target
Wants=network-online.target

[Service]
Type=exec
User=exammaker
Group=exammaker
WorkingDirectory=/opt/exammaker/current
EnvironmentFile=/etc/exammaker/api.env
ExecStart=/opt/exammaker/current/ExamMaker.Api --urls http://127.0.0.1:5000
Environment=ASPNETCORE_ENVIRONMENT=Production
Environment=DOTNET_GCHeapHardLimit=0x18000000
MemoryHigh=384M
MemoryMax=512M
Restart=on-failure
RestartSec=5
NoNewPrivileges=true
PrivateTmp=true
ProtectSystem=strict
ProtectHome=true
ReadWritePaths=/opt/exammaker

[Install]
WantedBy=multi-user.target
```

#### B. `/etc/systemd/system/exammaker-worker.service` ([`infra/systemd/exammaker-worker.service.example`](https://github.com/flwndyy/new-ai-exam-maker/blob/9d96699742b008daa1546ee4e8d4fd033068653a/infra/systemd/exammaker-worker.service.example))

```ini
[Unit]
Description=AI Exam Maker Worker
After=network-online.target
Wants=network-online.target

[Service]
Type=exec
User=exammaker
Group=exammaker
WorkingDirectory=/opt/exammaker/current
EnvironmentFile=/etc/exammaker/worker.env
ExecStart=/opt/exammaker/current/ExamMaker.Worker
Environment=DOTNET_GCHeapHardLimit=0x30000000
MemoryHigh=768M
MemoryMax=1024M
Restart=on-failure
RestartSec=5
NoNewPrivileges=true
PrivateTmp=true
ProtectSystem=strict
ProtectHome=true
ReadWritePaths=/opt/exammaker

[Install]
WantedBy=multi-user.target
```

---

### 4. GitHub Actions CI/CD Workflows (Frontend & Backend)

#### A. Frontend Deployment Workflow (`.github/workflows/deploy-frontend.yml`)

The [`deploy-frontend.yml`](https://github.com/flwndyy/new-ai-exam-maker/blob/9d96699742b008daa1546ee4e8d4fd033068653a/.github/workflows/deploy-frontend.yml) workflow authenticates via OIDC into `aem-github-frontend-deploy-role`, builds the Next.js static export (`out/`), injects CSP script hashes, packages the tarball with a SHA-256 checksum, uploads to S3, and invokes SSM Run Command to switch `/var/www/exammaker-frontend/current`:

```yaml
name: Deploy frontend

on:
  push:
    branches: [main]
    paths:
      - "frontend/**"
      - "docs/api/openapi.yaml"
      - ".github/workflows/deploy-frontend.yml"
      - "infra/deploy/deploy-frontend-on-ec2.sh"
      - "infra/iam/**"
  workflow_dispatch:

permissions:
  contents: read
  id-token: write

concurrency:
  group: deploy-frontend-main
  cancel-in-progress: false

env:
  AWS_REGION: ap-southeast-1
  AWS_ROLE_ARN: ${{ vars.AWS_ROLE_ARN }}
  FRONTEND_BUCKET_NAME: ${{ vars.FRONTEND_BUCKET_NAME }}
  EC2_INSTANCE_ID: ${{ vars.EC2_INSTANCE_ID }}
  FRONTEND_PUBLIC_URL: ${{ vars.FRONTEND_PUBLIC_URL }}
  NEXT_PUBLIC_COGNITO_DOMAIN: ${{ vars.NEXT_PUBLIC_COGNITO_DOMAIN }}
  NEXT_PUBLIC_COGNITO_CLIENT_ID: ${{ vars.NEXT_PUBLIC_COGNITO_CLIENT_ID }}
  NEXT_PUBLIC_SCHOOL_NAME: ${{ vars.NEXT_PUBLIC_SCHOOL_NAME }}

jobs:
  deploy:
    name: Deploy frontend
    if: github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    timeout-minutes: 20
    defaults:
      run:
        working-directory: frontend
    steps:
      - name: Check out source
        uses: actions/checkout@11d5960a326750d5838078e36cf38b85af677262 # v4
      - name: Set up Node.js
        uses: actions/setup-node@49933ea5288caeca8642d1e84afbd3f7d6820020 # v4
        with:
          node-version: "22"
          cache: npm
          cache-dependency-path: frontend/package-lock.json
      - name: Install dependencies
        run: npm ci
      - name: Build static frontend
        run: npm run build
      - name: Configure AWS credentials with OIDC
        uses: aws-actions/configure-aws-credentials@e3dd6a429d7300a6a4c196c26e071d42e0343502 # v4.0.2
        with:
          aws-region: ${{ env.AWS_REGION }}
          role-to-assume: ${{ vars.AWS_ROLE_ARN }}
          role-session-name: frontend-deploy-${{ github.run_id }}
      - name: Package & Upload release to S3
        run: |
          release_id="${GITHUB_SHA}-${GITHUB_RUN_ID}-${GITHUB_RUN_ATTEMPT}"
          archive="$RUNNER_TEMP/frontend.tar.gz"
          tar -C out -czf "$archive" .
          (cd "$(dirname "$archive")" && sha256sum "$(basename "$archive")" > "$archive.sha256")
          prefix="frontend/releases/$release_id"
          aws s3 cp "$archive" "s3://$FRONTEND_BUCKET_NAME/$prefix/frontend.tar.gz"
          aws s3 cp "$archive.sha256" "s3://$FRONTEND_BUCKET_NAME/$prefix/frontend.tar.gz.sha256"
          aws s3 cp ../infra/deploy/deploy-frontend-on-ec2.sh "s3://$FRONTEND_BUCKET_NAME/$prefix/deploy-frontend-on-ec2.sh"
      - name: Deploy release through SSM Run Command
        run: |
          # Invokes AWS-RunShellScript on EC2 to download from S3, verify SHA-256,
          # extract, switch /var/www/exammaker-frontend/current, and retain 5 releases
```

#### B. Backend Deployment Workflow, EF Core Migration Bundle & Auto-Rollback (`.github/workflows/deploy-backend.yml`)

The [`deploy-backend.yml`](https://github.com/flwndyy/new-ai-exam-maker/blob/9d96699742b008daa1546ee4e8d4fd033068653a/.github/workflows/deploy-backend.yml) workflow compiles `ExamMaker.Api`, `ExamMaker.Worker`, and the **`efbundle` (EF Core Migration Bundle)** as self-contained `linux-arm64` binaries, uploads them to S3, and triggers [`infra/deploy/deploy-on-ec2.sh`](https://github.com/flwndyy/new-ai-exam-maker/blob/9d96699742b008daa1546ee4e8d4fd033068653a/infra/deploy/deploy-on-ec2.sh) via SSM Run Command:

```yaml
name: Deploy backend

on:
  push:
    branches: [main]
    paths:
      - "backend/**"
      - "infra/deploy/**"
      - ".github/workflows/deploy-backend.yml"
  workflow_dispatch:
    inputs:
      create_rds_snapshot:
        description: "Take a manual RDS snapshot before running EF Core migrations"
        type: boolean
        default: false
      skip_migrations:
        description: "Skip EF Core migration bundle execution"
        type: boolean
        default: false

permissions:
  contents: read
  id-token: write

env:
  AWS_REGION: ap-southeast-1
  AWS_BACKEND_ROLE_ARN: ${{ vars.AWS_BACKEND_ROLE_ARN }}
  BACKEND_ARTIFACTS_BUCKET: ${{ vars.BACKEND_ARTIFACTS_BUCKET }}
  EC2_TAG_NAME: aem-exammaker-ec2
  RDS_INSTANCE_ID: exammaker-dev-pg
  SSM_PREFIX: /exammaker/dev
  KEEP_RELEASES: "5"

jobs:
  deploy:
    name: Deploy backend
    if: github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    timeout-minutes: 30
    steps:
      - uses: actions/checkout@11d5960a326750d5838078e36cf38b85af677262 # v4
      - uses: actions/setup-dotnet@67a3573c9a986a3f9c594539f4ab511d57bb3ce9 # v4
        with:
          global-json-file: backend/global.json
      - name: Publish API, Worker & EF Core migration bundle (linux-arm64)
        working-directory: backend
        run: |
          dotnet restore ExamMaker.slnx -r linux-arm64
          dotnet publish src/ExamMaker.Api/ExamMaker.Api.csproj -c Release -r linux-arm64 --self-contained true --no-restore -o dist/release
          dotnet publish src/ExamMaker.Worker/ExamMaker.Worker.csproj -c Release -r linux-arm64 --self-contained true --no-restore -o dist/release
          dotnet tool install --global dotnet-ef --version 10.0.4
          export PATH="$HOME/.dotnet/tools:$PATH"
          dotnet ef migrations bundle \
            --project src/ExamMaker.Infrastructure/ExamMaker.Infrastructure.csproj \
            --startup-project src/ExamMaker.Infrastructure/ExamMaker.Infrastructure.csproj \
            --configuration Release --self-contained --target-runtime linux-arm64 \
            --output dist/release/efbundle --force
      - name: Configure AWS credentials with OIDC
        uses: aws-actions/configure-aws-credentials@e3dd6a429d7300a6a4c196c26e071d42e0343502 # v4.0.2
        with:
          aws-region: ${{ env.AWS_REGION }}
          role-to-assume: ${{ vars.AWS_BACKEND_ROLE_ARN }}
          role-session-name: backend-deploy-${{ github.run_id }}
      - name: Upload tarball & sha256 to S3 and execute deploy-on-ec2.sh via SSM Run Command
        run: |
          # 1. Uploads exammaker-backend-<release-id>.tar.gz + .sha256 to s3://$BACKEND_ARTIFACTS_BUCKET/backend/releases/
          # 2. Invokes aws ssm send-command (AWS-RunShellScript) on EC2 to run deploy-on-ec2.sh
```

![Private S3 buckets storing frontend and backend release artifacts]({{< relurl "images/bao-workshop/5.13_1-s3-buckets.png" >}})

*Figure 5.10-2. Private S3 buckets storing versioned Frontend and Backend release archives.*

![GitHub Actions workflow run history]({{< relurl "images/bao-workshop/5.14_3-actions-runs.png" >}})

*Figure 5.10-3. GitHub Actions workflow history confirming successful CI, Backend, and Frontend deployments on `main`.*

---

### 5. Database Migrations, GDPT 2018 Catalog Seed & First Admin Bootstrap

#### A. Automated Schema Migration & Catalog Seeding via `efbundle`

During Backend deployment on EC2, `deploy-on-ec2.sh` reads `/exammaker/dev/ConnectionStrings/ExamMaker` from SSM Parameter Store into memory and executes `./efbundle` **before** flipping `/opt/exammaker/current`:
- Applies all **13 domain tables**, snapshot immutability triggers (`exam_version_questions`), composite foreign keys, and partial unique indexes.
- Automatically **seeds the GDPT 2018 curriculum catalog** ([`docs/catalog-seed-draft.md`](https://github.com/flwndyy/new-ai-exam-maker/blob/9d96699742b008daa1546ee4e8d4fd033068653a/docs/catalog-seed-draft.md)) comprising **4 academic departments**, **4 subjects** (*Mathematics, Physics, Chemistry, Biology*), and **82 curriculum topics** across grades 10–12.
- After `efbundle` succeeds and the symlink switches, the script restarts `exammaker-api` and `exammaker-worker` and probes `curl -fsS http://127.0.0.1:5000/health` for up to 30 seconds (automatically rolling back to the previous release if the health check fails).

#### B. Bootstrapping the First Administrator (`ExamMaker.Bootstrap` — `docs/context.md` §3.3)

Because Cognito self-registration is disabled (`AllowAdminCreateUserOnly = true`) and no public API endpoint permits privilege escalation, the **first Administrator account** is provisioned once via the dedicated CLI tool `tools/ExamMaker.Bootstrap` ([`docs/a4-user-management.md`](https://github.com/flwndyy/new-ai-exam-maker/blob/9d96699742b008daa1546ee4e8d4fd033068653a/docs/a4-user-management.md)):

```powershell
# Run once from an operator terminal (or on EC2) with DB & Cognito configuration loaded
$env:Bootstrap__Email = Read-Host "Admin email address able to receive invitation"
$env:Bootstrap__FullName = Read-Host "Admin full name"
dotnet run --project backend/tools/ExamMaker.Bootstrap
Remove-Item Env:Bootstrap__Email, Env:Bootstrap__FullName -ErrorAction SilentlyContinue
```

- Acquires the shared PostgreSQL advisory transaction lock and executes only when **zero admin records exist** in `users`.
- Calls Cognito `AdminCreateUser` (sending a temporary password invitation email), assigns the user to the `admin` group, and commits the corresponding `users` (`role = 'admin'`, `is_active = true`) and `audit_logs` records in a single transaction.
- The administrator signs in via Cognito Managed Login at `https://app.<your-domain>/`, changes the temporary password on first login, and provisions Department Heads (`head`) and Teachers (`teacher`) through `/admin/users`.

{{% notice tip %}}
**Section 5.10 Completion Checklist:**
1. `https://app.<your-domain>/` serves valid HTTPS through Nginx/Certbot with all 4 security headers and the `certbot-renew.timer` active.
2. Both `exammaker-api.service` (`127.0.0.1:5000`) and `exammaker-worker.service` run cleanly, loading parameters from `/exammaker/dev`.
3. `efbundle` has initialized all 13 tables + seeded 4 departments / 4 subjects / 82 topics, and the first Admin account has been bootstrapped.
{{% /notice %}}
