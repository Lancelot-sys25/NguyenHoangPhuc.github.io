---
title: "Kiến trúc Phân phối Domain HTTPS (Nginx) & Pipeline CI/CD"
date: 2024-01-01
weight: 10
chapter: false
pre: " <b> 5.10. </b> "
aliases:
  - "/vi/5-workshop/5.10-section/"
---

Sau khi đã có **GitHub OIDC & 2 S3 Artifact Buckets (`5.4`)**, **RDS (`5.5`)**, **SQS (`5.6`)**, **Cognito (`5.7`)**, **SSM Parameter Store (`5.8`)** và **máy chủ EC2 `aem-exammaker-ec2` đã Online trên SSM (`5.9`)**, trong phần này (hợp nhất O4, O6, O7, O15) chúng ta thiết lập chứng chỉ HTTPS qua **Certbot & Nginx** cho tên miền `app.<your-domain>`, cài đặt 2 dịch vụ **systemd** (`exammaker-api` & `exammaker-worker`), thực thi pipeline **GitHub Actions CI/CD** (kèm **EF Core Migration Bundle** & **Catalog Seed**) và chạy công cụ **Bootstrap Admin đầu tiên**.

---

### 1. Tổng quan Kiến trúc Phân phối & CI/CD Đang Vận hành

| Hạng mục | Cấu hình thực tế đang chạy | Minh chứng & Tài liệu Runbook |
| :--- | :--- | :--- |
| **Điểm vào HTTPS (Entry Point)** | `https://app.<your-domain>/` trỏ DNS `A` về Elastic IP `<ELASTIC_IP>` | Nginx + Let's Encrypt (Certbot HTTP-01) trên `aem-exammaker-ec2` ([`docs/aws-o4-domain-https.md`](https://github.com/flwndyy/new-ai-exam-maker/blob/9d96699742b008daa1546ee4e8d4fd033068653a/docs/aws-o4-domain-https.md)) |
| **Kho lưu trữ gói cài đặt (S3)** | `aem-dev-frontend-artifacts-<unique-suffix>` & `aem-dev-backend-artifacts-<unique-suffix>` | 2 S3 Buckets riêng tư tại `ap-southeast-1` ([`docs/aws-o7-frontend-cicd.md`](https://github.com/flwndyy/new-ai-exam-maker/blob/9d96699742b008daa1546ee4e8d4fd033068653a/docs/aws-o7-frontend-cicd.md)) |
| **Tự động hóa CI/CD** | `GitHub Actions → S3 → SSM Run Command → EC2` | Xác thực OIDC qua `aem-github-frontend-deploy-role` & `aem-github-backend-deploy-role` ([`docs/aws-o6-github-oidc.md`](https://github.com/flwndyy/new-ai-exam-maker/blob/9d96699742b008daa1546ee4e8d4fd033068653a/docs/aws-o6-github-oidc.md)) |
| **Migration, Seed & Rollback** | Chạy `efbundle` trước khi trỏ symlink `current`; kiểm tra `/health` | Giữ tối đa **5 bản release** gần nhất trên EC2 để auto-rollback ([`docs/runbooks/cd-backend.md`](https://github.com/flwndyy/new-ai-exam-maker/blob/9d96699742b008daa1546ee4e8d4fd033068653a/docs/runbooks/cd-backend.md)) |
| **Quyết định bỏ CloudFront** | Không dùng CloudFront / ALB / Route 53 Hosted Zone | Đã lược bỏ ngày 27/11/2026 để tối ưu ngân sách \$200 và đơn giản hóa vận hành |

---

### 2. Cấu hình DNS, Xin Chứng chỉ Let's Encrypt (Certbot) & Nginx HTTPS trên EC2

#### Bước 1: Trỏ DNS & Cấp chứng chỉ Let's Encrypt bằng Certbot HTTP-01

1. Tại nhà cung cấp tên miền, tạo bản ghi `A` cho `app.<your-domain>` trỏ về `<ELASTIC_IP>` và kiểm tra bằng `nslookup app.<your-domain>`.
2. Mở **Systems Manager → Session Manager → Start session** vào máy chủ `aem-exammaker-ec2`. Sau khi chạy bootstrap ([`infra/bootstrap/user-data.sh.example`](https://github.com/flwndyy/new-ai-exam-maker/blob/9d96699742b008daa1546ee4e8d4fd033068653a/infra/bootstrap/user-data.sh.example)) để cài Nginx và Certbot vào `/opt/certbot`, bật cấu hình HTTP-only phục vụ ACME challenge tại `/var/www/letsencrypt`, sau đó xin chứng chỉ Let's Encrypt và cài timer tự động gia hạn:

```bash
# 1. Xin chứng chỉ Let's Encrypt qua HTTP-01 challenge
sudo certbot certonly --webroot -w /var/www/letsencrypt \
  -d app.<your-domain> --email <team-email> --agree-tos --no-eff-email

# 2. Cài deploy hook (kiểm tra nginx -t trước khi reload) và systemd timer gia hạn tự động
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

#### Bước 2: Cài đặt Cấu hình Nginx HTTPS (`/etc/nginx/conf.d/exammaker.conf`)

Chép mẫu [`infra/nginx/exammaker.conf.example`](https://github.com/flwndyy/new-ai-exam-maker/blob/9d96699742b008daa1546ee4e8d4fd033068653a/infra/nginx/exammaker.conf.example) vào `/etc/nginx/conf.d/exammaker.conf` (thay `app.example.invalid` bằng `app.<your-domain>`), tạo thư mục `/var/www/exammaker-frontend` rồi chạy `sudo nginx -t && sudo systemctl reload nginx`:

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
        # Ghi đè (không nối thêm) để client không giả mạo được X-Forwarded-For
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

> **Lưu ý kiến trúc bảo mật đường dẫn:**
> - Nginx giữ nguyên tiền tố `/api/` khi chuyển tiếp vào `127.0.0.1:5000` (các REST endpoints thực tế của ứng dụng nằm dưới `/api/v1/...`).
> - Endpoint kiểm tra sức khỏe nội bộ `/health` trên Kestrel (`http://127.0.0.1:5000/health`) **chỉ mở ở loopback trên EC2** cho script deploy/rollback kiểm tra, **không mở ra Internet qua Nginx** (`docs/context.md` §5.3).

![Máy chủ EC2 aem-exammaker-ec2 đóng vai trò Delivery Host phục vụ HTTPS qua Nginx]({{< relurl "images/bao-workshop/5.12_2-ec2-instance-overview.png" >}})

*Hình 5.10-1. Máy chủ `aem-exammaker-ec2` đóng vai trò Origin & HTTPS Delivery Host hiện tại.*

---

### 3. Thiết lập 2 Dịch vụ Systemd (`exammaker-api` & `exammaker-worker`) trên EC2

Trên EC2 (`t4g.small`, 2 GiB RAM), API và Worker chạy dưới user hệ thống không đặc quyền `exammaker`, có khóa trần bộ nhớ (`MemoryMax=512M` cho API, `MemoryMax=1024M` cho Worker) và nạp cấu hình từ SSM Parameter Store thông qua biến môi trường `ParameterStore__Path=/exammaker/dev`:

```bash
# Tạo file biến môi trường chỉ chứa đường dẫn prefix SSM (không chứa secret trên đĩa)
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

### 4. Vận hành Pipeline GitHub Actions CI/CD (Frontend & Backend)

#### A. Workflow Triển khai Frontend (`.github/workflows/deploy-frontend.yml`)

Workflow [`deploy-frontend.yml`](https://github.com/flwndyy/new-ai-exam-maker/blob/9d96699742b008daa1546ee4e8d4fd033068653a/.github/workflows/deploy-frontend.yml) xác thực OIDC với role `aem-github-frontend-deploy-role`, build bản tĩnh Next.js (`out/`), chèn meta CSP hash, đóng gói kèm mã băm SHA-256, đẩy lên S3 và gọi SSM Run Command cập nhật symlink `/var/www/exammaker-frontend/current`:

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
          # Gửi lệnh AWS-RunShellScript xuống EC2 tải gói từ S3, kiểm tra SHA-256,
          # giải nén, trỏ symlink /var/www/exammaker-frontend/current và giữ 5 bản gần nhất
```

#### B. Workflow Triển khai Backend, EF Core Migration Bundle & Auto-Rollback (`.github/workflows/deploy-backend.yml`)

Workflow [`deploy-backend.yml`](https://github.com/flwndyy/new-ai-exam-maker/blob/9d96699742b008daa1546ee4e8d4fd033068653a/.github/workflows/deploy-backend.yml) biên dịch `ExamMaker.Api`, `ExamMaker.Worker` và **`efbundle` (EF Core Migration Bundle)** ở chế độ self-contained `linux-arm64`, đẩy lên S3 và kích hoạt [`infra/deploy/deploy-on-ec2.sh`](https://github.com/flwndyy/new-ai-exam-maker/blob/9d96699742b008daa1546ee4e8d4fd033068653a/infra/deploy/deploy-on-ec2.sh) qua SSM Run Command:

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
          # 1. Tải exammaker-backend-<release-id>.tar.gz + .sha256 lên s3://$BACKEND_ARTIFACTS_BUCKET/backend/releases/
          # 2. Gọi aws ssm send-command (AWS-RunShellScript) xuống EC2 chạy deploy-on-ec2.sh
```

![Hai kho S3 Buckets lưu trữ gói phát hành Frontend và Backend]({{< relurl "images/bao-workshop/5.13_1-s3-buckets.png" >}})

*Hình 5.10-2. Hai S3 Buckets riêng tư lưu trữ các gói release có đánh phiên bản của Frontend và Backend.*

![Lịch sử thực thi thành công của các workflows CI/CD trên GitHub Actions]({{< relurl "images/bao-workshop/5.14_3-actions-runs.png" >}})

*Hình 5.10-3. Lịch sử GitHub Actions xác nhận các workflows CI, Deploy Backend và Deploy Frontend chạy thành công trên nhánh `main`.*

---

### 5. Khởi tạo Schema, Dữ liệu Danh mục (Catalog Seed) & Bootstrap Admin Đầu tiên

#### A. Tự động chạy Migration & Seed Danh mục GDPT 2018 qua `efbundle`

Trong bước triển khai Backend trên EC2, script `deploy-on-ec2.sh` đọc chuỗi kết nối `/exammaker/dev/ConnectionStrings/ExamMaker` từ SSM Parameter Store vào biến môi trường trong bộ nhớ và chạy `./efbundle` **trước khi** chuyển symlink `/opt/exammaker/current`:
- Khởi tạo đầy đủ **13 bảng nghiệp vụ** cùng các trigger đóng băng snapshot đề thi (`exam_version_questions`), composite FK và partial unique index.
- Tự động **seed danh mục chuẩn GDPT 2018** (từ [`docs/catalog-seed-draft.md`](https://github.com/flwndyy/new-ai-exam-maker/blob/9d96699742b008daa1546ee4e8d4fd033068653a/docs/catalog-seed-draft.md)) gồm **4 tổ chuyên môn**, **4 môn học** (*Toán, Vật lí, Hóa học, Sinh học*) và **82 chương** từ khối 10 đến khối 12.
- Sau khi `efbundle` hoàn tất và đổi symlink, script khởi động lại `exammaker-api` & `exammaker-worker`, đồng thời kiểm tra `curl -fsS http://127.0.0.1:5000/health` trong 30 giây (nếu thất bại sẽ tự động rollback symlink về bản liền trước).

#### B. Tạo Tài khoản Quản trị viên Đầu tiên (`ExamMaker.Bootstrap` — `docs/context.md` §3.3)

Vì Cognito User Pool đã tắt tự đăng ký (`AllowAdminCreateUserOnly = true`) và không có API công khai nào cho phép tự nâng quyền, tài khoản **Admin đầu tiên** được khởi tạo một lần duy nhất bằng công cụ CLI chuyên biệt `tools/ExamMaker.Bootstrap` ([`docs/a4-user-management.md`](https://github.com/flwndyy/new-ai-exam-maker/blob/9d96699742b008daa1546ee4e8d4fd033068653a/docs/a4-user-management.md)):

```powershell
# Chạy một lần từ máy người triển khai (hoặc trên EC2) đã cấu hình kết nối DB & Cognito
$env:Bootstrap__Email = Read-Host "Email admin co the nhan thu"
$env:Bootstrap__FullName = Read-Host "Ho ten admin"
dotnet run --project backend/tools/ExamMaker.Bootstrap
Remove-Item Env:Bootstrap__Email, Env:Bootstrap__FullName -ErrorAction SilentlyContinue
```

- Công cụ kiểm tra khóa advisory PostgreSQL và chỉ cho phép chạy khi trong bảng `users` **chưa có bất kỳ admin nào**.
- Tự động gọi `AdminCreateUser` trên Cognito (gửi mật khẩu tạm qua email), gán user vào group `admin`, đồng thời ghi bản ghi `users` (`role = 'admin'`, `is_active = true`) và `audit_logs` trong cùng một transaction.
- Admin đăng nhập lần đầu qua Cognito Managed Login tại `https://app.<your-domain>/`, đổi mật khẩu tạm, sau đó sử dụng giao diện `/admin/users` để tạo tài khoản cho các Tổ trưởng chuyên môn (`head`) và Giáo viên (`teacher`).

{{% notice tip %}}
**Checklist hoàn tất Bước 5.10:**
1. Tên miền `https://app.<your-domain>/` phản hồi HTTPS hợp lệ qua Nginx/Certbot kèm đầy đủ 4 security headers và timer gia hạn tự động `certbot-renew.timer`.
2. Hai dịch vụ `exammaker-api.service` (`127.0.0.1:5000`) và `exammaker-worker.service` chạy ổn định, nạp cấu hình từ `/exammaker/dev`.
3. `efbundle` đã khởi tạo 13 bảng + seed 4 tổ / 4 môn / 82 chương, và tài khoản Admin đầu tiên đã được bootstrap thành công.
{{% /notice %}}
