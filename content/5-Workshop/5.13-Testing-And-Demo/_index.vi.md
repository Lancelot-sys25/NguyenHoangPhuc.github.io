---
title : "Kiểm thử, Đo lường & Minh chứng Vận hành"
date : 2024-01-01
weight : 13
chapter : false
pre : " <b> 5.13. </b> "
aliases:
  - "/vi/5-workshop/5.13-section/"
---

Sau khi đã hoàn tất toàn bộ 10 bước thiết lập hạ tầng AWS từ **`5.3` đến `5.12`**, phần này trình bày kết quả nghiệm thu tự động bằng bộ script CLI của dự án, kết quả kiểm thử HTTP/API thực tế (đã che thông tin định danh nhạy cảm), kết quả bộ test tự động trên CI/CD, minh chứng giám sát trên **CloudWatch / AWS Budgets**, và tổng hợp các bài học xử lý sự cố (*Troubleshooting*).

---

### 1. Nghiệm thu Tự động Toàn bộ Hạ tầng (`5.3` → `5.12`) qua Chuỗi lệnh CLI

Chạy bộ 7 script kiểm chứng tự động từ thư mục gốc mã nguồn (hoặc AWS CloudShell tại `ap-southeast-1`) để xác nhận toàn bộ các dịch vụ từ **VPC/SG (`5.3`), IAM/OIDC/S3 (`5.4`), RDS (`5.5`), SQS (`5.6`), Cognito (`5.7`), SSM (`5.8`), EC2/SSM (`5.9`), CI/CD (`5.10`), CloudWatch/SNS (`5.11`) đến AWS Budgets (`5.12`)** đều đạt **`ALL CHECKS PASSED`**:

```bash
./infra/cognito/verify-cognito.sh && \
./infra/rds/verify-rds.sh && \
./infra/sqs/verify-sqs.sh && \
./infra/ssm/verify-ssm.sh && \
./infra/cloudwatch/verify-cloudwatch.sh && \
./infra/budgets/verify-budgets.sh && \
./infra/deploy/verify-backend-cd.sh
```

Kết quả đầu ra nghiệm thu thực tế (đã tự động che Account ID và Resource IDs):

```text
==> Verifying Amazon Cognito User Pool, App Client & RBAC Groups (ap-southeast-1, env=dev)...
[PASS] SSM Cognito parameters exist under '/exammaker/dev/Cognito/' (5/5)
[PASS] User Pool 'exammaker-dev-users' exists (Tier=ESSENTIALS, AllowAdminCreateUserOnly=true, MFA=OFF)
[PASS] Public SPA App Client 'exammaker-dev-spa' configured (GenerateSecret=false, PKCE code flow, CallbackURLs trailing slash)
[PASS] All 3 RBAC groups exist with expected precedence (admin=1, head=2, teacher=3)
ALL CHECKS PASSED (9/9).

==> Verifying Amazon RDS PostgreSQL 16 (ap-southeast-1, env=dev)...
[PASS] DB Instance 'exammaker-dev-pg' is available (engine=postgres 16.13, class=db.t4g.micro, Single-AZ)
[PASS] Storage & Security: 20 GiB gp3 (MaxAllocatedStorage=40 GiB), PubliclyAccessible=false, StorageEncrypted=true (aws/rds)
[PASS] BackupRetentionPeriod=3 days, rds.force_ssl=1, Security Group restricts TCP 5432 strictly to aem-ec2-sg
ALL CHECKS PASSED (11/11).

==> Verifying Amazon SQS + Dead-Letter Queue (ap-southeast-1, env=dev)...
[PASS] Main Queue 'exammaker-dev-ai-jobs' (Standard, VisibilityTimeout=300s, ReceiveMessageWaitTimeSeconds=20s, SSE-SQS=true)
[PASS] DLQ 'exammaker-dev-ai-jobs-dlq' (Standard, MessageRetentionPeriod=1209600s, RedrivePolicy maxReceiveCount=3)
ALL CHECKS PASSED (12/12).

==> Verifying AWS Systems Manager Parameter Store (ap-southeast-1, env=dev)...
[PASS] All 31 application parameters under '/exammaker/dev/*' and 2 ops SecureString secrets under '/exammaker-ops/dev/*' exist
[PASS] Active Bedrock inference profiles verified ACTIVE (Haiku 4.5 & Sonnet 4.6); 100% Standard tier ($0) and alias/aws/ssm
ALL CHECKS PASSED (19/19).

==> Verifying CloudWatch Logs, Metric Filters, SNS Alerts, and Alarms (ap-southeast-1, env=dev)...
[PASS] Log Group '/exammaker/dev/app' exists with retentionInDays=7, class=STANDARD, and AWS-managed encryption ($0)
[PASS] All 4 Metric Filters exist on '/exammaker/dev/app' -> namespace 'ExamMaker/Dev' (Api5xxCount, WorkerHeartbeat, StuckRunningJobs, WorkerErrorCount)
[PASS] Cost guardrail: 10/10 standard alarms, 0 composite alarms, 0 high-res alarms, 4/10 custom metrics in 'ExamMaker/Dev'
ALL CHECKS PASSED (15/15).

==> Verifying AWS Budgets $200.00 Quarterly Cost Guardrail (env=dev)...
[PASS] Budget 'exammaker-200usd-budget' (TimeUnit=QUARTERLY, Limit=200.0 USD, IncludeCredit=false / Unblended costs)
[PASS] All 4 notification thresholds verified (ACTUAL 50%, ACTUAL 80%, ACTUAL 100%, FORECASTED 80%)
ALL CHECKS PASSED (8/8).

==> Verifying Backend CI/CD OIDC Role, Private S3 Bucket & EC2 Artifact Access (ap-southeast-1, env=dev)...
[PASS] OIDC Role 'aem-github-backend-deploy-role' trust policy matches immutable subject & workflow 'Deploy backend'
[PASS] Private S3 artifacts bucket enforces BlockPublicAccess, SSE-S3, TLS-only policy, and 30-day lifecycle expiration
ALL CHECKS PASSED (10/10).
```

---

### 2. Kiểm thử Endpoint HTTP, Bảo mật Nginx & Luồng Nghiệp vụ (`/health` & `/api/v1/*`)

#### A. Kiểm tra Health Check nội bộ của Kestrel trên EC2 (`127.0.0.1:5000/health`)

Theo thiết kế bảo mật tại `docs/context.md` §5.3 và [`docs/aws-o4-domain-https.md`](https://github.com/flwndyy/new-ai-exam-maker/blob/9d96699742b008daa1546ee4e8d4fd033068653a/docs/aws-o4-domain-https.md) §8, endpoint `/health` **chỉ mở ở giao diện loopback `127.0.0.1:5000` trên EC2** (cho script `deploy-on-ec2.sh` kiểm tra sau mỗi lần deploy) và không mở công khai qua Nginx:

```bash
# Chạy bên trong phiên EC2 SSM Session Manager
curl -i http://127.0.0.1:5000/health
```

Kết quả thực tế trên EC2:

```http
HTTP/1.1 200 OK
Content-Type: text/plain
Date: Mon, 30 Nov 2026 08:15:22 GMT
Server: Kestrel
Cache-Control: no-store, no-cache
Pragma: no-cache
Transfer-Encoding: chunked

Healthy
```

#### B. Kiểm tra Chuyển hướng HTTP → HTTPS, Security Headers & Deep Link trên Nginx

Từ máy trạm bên ngoài, kiểm tra chuyển hướng cổng `80 → 443`, bộ 4 security headers trên trang tĩnh Next.js và quy tắc `try_files` cho deep link:

```bash
# 1. Kiểm tra HTTP port 80 tự động redirect 301 sang HTTPS
curl -sI http://app.<your-domain>/exams/

# 2. Kiểm tra HTTPS port 443 trả về 200 OK kèm đủ 4 Security Headers
curl -sI https://app.<your-domain>/

# 3. Kiểm tra deep link có query string (trailingSlash: true)
curl -sI "https://app.<your-domain>/exams/view/?id=00000000-0000-0000-0000-000000000001"
```

Kết quả phản hồi thực tế:

```http
HTTP/1.1 301 Moved Permanently
Server: nginx
Date: Mon, 30 Nov 2026 08:16:05 GMT
Content-Type: text/html
Content-Length: 162
Connection: keep-alive
Location: https://app.<your-domain>/exams/

HTTP/2 200
server: nginx
date: Mon, 30 Nov 2026 08:16:06 GMT
content-type: text/html
content-length: 14820
cache-control: public, max-age=60
strict-transport-security: max-age=31536000
x-content-type-options: nosniff
referrer-policy: strict-origin-when-cross-origin
content-security-policy: frame-ancestors 'none'
```

#### C. Kiểm thử Xác thực JWT & Phân quyền RBAC trên `/api/v1/*`

Toàn bộ các REST endpoints của ứng dụng được đặt dưới tiền tố **`/api/v1/*`** (`docs/context.md` §9.1). Khi gọi `/api/v1/me` hoặc `/api/v1/exams` mà không đính kèm Cognito Access Token, API trả về đúng chuẩn `401 Unauthorized` dạng `application/problem+json` kèm header `WWW-Authenticate: Bearer` và `Cache-Control: no-store`:

```bash
# Kiểm thử truy cập /api/v1/me khi chưa đăng nhập (kỳ vọng HTTP 401 ProblemDetails)
curl -i https://app.<your-domain>/api/v1/me
```

Kết quả phản hồi thực tế:

```http
HTTP/2 401
server: nginx
date: Mon, 30 Nov 2026 08:17:10 GMT
content-type: application/problem+json; charset=utf-8
www-authenticate: Bearer
cache-control: no-store
strict-transport-security: max-age=31536000
x-content-type-options: nosniff

{
  "type": "https://tools.ietf.org/html/rfc9110#section-15.5.2",
  "title": "Unauthorized",
  "status": 401,
  "code": "Unauthorized",
  "traceId": "00-7f9a3e21b4c84d19a5e0123456789abc-1a2b3c4d5e6f7081-00"
}
```

#### D. Kiểm thử Luồng Sinh Câu hỏi AI Bất đồng bộ & Kịch bản Lỗi

1. **Luồng chuẩn (Happy Path):** Giáo viên đăng nhập qua Cognito PKCE và gửi `POST /api/v1/ai/generate` (5 câu hỏi trắc nghiệm) → API kiểm tra môn thuộc tổ của giáo viên, giữ quota ngày và trả về `202 Accepted` kèm `jobId` → message đi vào **`exammaker-dev-ai-jobs`** → Worker nhận job (Long Polling `20s`), kiểm tra trần token, gọi **Amazon Bedrock Converse API**, lọc câu trùng (`AiDuplicateFilter`), kiểm chứng đáp án độc lập (`AiAnswerVerifier`) rồi lưu câu hỏi trạng thái `Draft` vào **`exammaker-dev-pg`** trong cùng một transaction trước khi xóa message SQS.
2. **Kiểm thử kịch bản lỗi (Error & Quota Handling):**
   - Gửi quá **`5 requests/phút`** (`AiRateLimit:PermitLimit = 5`): API chặn ngay với mã **`429 Too Many Requests`** (`"code": "RateLimited"`).
   - Nếu một job AI gặp lỗi hạ tầng không phục hồi sau **`3` lần nhận**, SQS Redrive Policy chuyển message sang **`exammaker-dev-ai-jobs-dlq`** và CloudWatch Alarm **`exammaker-dev-sqs-dlq-depth`** kích hoạt cảnh báo email qua SNS Topic **`exammaker-dev-alerts`**.

---

### 3. Minh chứng Kiểm thử Tự động (CI/CD), Quản trị SSM & Giám sát CloudWatch / Budgets

- **Bộ kiểm thử tự động Backend & Frontend trên GitHub Actions CI:**
  - **Backend (.NET 10):** Đạt **135/135 bài test Release (`0` failed, `0` skipped)** bao gồm unit test cho state machine / RBAC policies, integration test trên PostgreSQL 16 thật (transaction, advisory lock, snapshot trigger, idempotency) và test adapter AWS/Bedrock bằng stub.
  - **Frontend (Next.js Static Export):** Toàn bộ bài test component, màn hình duyệt đề, kiểm tra KaTeX in PDF và inject CSP hash đều vượt qua trên workflow `CI` trước khi kích hoạt `Deploy frontend` và `Deploy backend`:

![Lịch sử thực thi thành công của các workflows CI, Deploy Backend và Deploy Frontend trên GitHub Actions]({{< relurl "images/bao-workshop/5.14_3-actions-runs.png" >}})

*Hình 5.13-1. Minh chứng các workflows CI, Deploy Backend và Deploy Frontend chạy thành công trên nhánh `main`.*

![Máy chủ EC2 aem-exammaker-ec2 hiển thị Online trong Systems Manager Fleet Manager]({{< relurl "images/bao-workshop/5.12_4-ssm-managed-node.png" >}})

*Hình 5.13-2. Máy chủ `aem-exammaker-ec2` vận hành ở trạng thái Online qua AWS Systems Manager (không mở cổng 22 SSH).*

![Xác nhận 10/10 CloudWatch Alarms ở trạng thái OK]({{< relurl "images/bao-workshop/5-Workshop/5.6-CloudWatch-And-SNS/15.png" >}})

*Hình 5.13-3. Toàn bộ 10/10 Standard CloudWatch Alarms giám sát tầng ứng dụng và hạ tầng ở trạng thái `OK`.*

![Xác nhận 4 ngưỡng cảnh báo trên exammaker-200usd-budget ở trạng thái Not exceeded]({{< relurl "images/bao-workshop/5-Workshop/5.7-AWS-Budgets/17.png" >}})

*Hình 5.13-4. Bảng theo dõi ngân sách `exammaker-200usd-budget` (\$200.00/Quý, `Unblended costs`) với 4 ngưỡng cảnh báo ở trạng thái `Not exceeded`.*

---

### 4. Khó khăn Gặp phải & Bài học Xử lý Sự cố (Troubleshooting & Reflection)

| Vấn đề gặp phải khi triển khai | Nguyên nhân gốc rễ | Giải pháp đã áp dụng |
| :--- | :--- | :--- |
| **Lỗi `Not authorized to perform sts:AssumeRoleWithWebIdentity` khi chạy GitHub Actions OIDC** | Repository bật định dạng **immutable subject** của GitHub OIDC (`repo:<owner>@<id>/<repo>@<id>:ref:refs/heads/main`), trong khi wizard mặc định của IAM Console sinh `sub` dạng tên cũ không có ID số. | Truy vấn prefix thực tế qua `gh api repos/.../actions/oidc/customization/sub` và cập nhật Trust Policy dùng `StringEquals` khóa chặt cả `aud`, `sub` (immutable), `workflow` và `ref` (Mục 5.4). |
| **Lỗi `redirect_mismatch` khi đăng nhập Cognito từ Next.js** | Next.js Static Export cấu hình `trailingSlash: true`, trong khi Callback URL ban đầu thiếu dấu `/` ở cuối. | Chuẩn hóa toàn bộ Callback URLs thành `.../auth/callback/` trên App Client `exammaker-dev-spa` (Mục 5.7). |
| **Các model Claude 3 / 3.5 in-region cũ bị EOL tại `ap-southeast-1`** | Kiểm tra `modelLifecycle` trên Bedrock cho thấy các foundation model Claude 3/3.5 in-region cũ đã ngừng hỗ trợ. | Chuyển sang 2 inference profiles `ACTIVE` (`global.anthropic.claude-haiku-4-5-20251001-v1:0` và `global.anthropic.claude-sonnet-4-6`) kèm điều kiện IAM `ArnEquals` trên `bedrock:InferenceProfileArn` (Mục 5.4 & 5.8). |
| **Job AI chạy lâu làm timeout kết nối HTTP** | Gọi trực tiếp Amazon Bedrock đồng bộ mất 15–45 giây gây nghẽn thread và timeout phía trình duyệt. | Chuyển sang kiến trúc bất đồng bộ với **Amazon SQS** (`Visibility timeout = 300s`, `Long Polling = 20s`) + **DLQ** (`maxReceiveCount = 3`) và cơ chế gia hạn heartbeat lease 60s (Mục 5.6). |
| **Chi phí AWS Budgets không nhảy số khi có Credit** | Chọn bộ lọc chi phí sau khi trừ Credit khiến báo cáo luôn hiện `\$0` cho tới khi cạn sạch Credit. | Chuyển sang tổng hợp theo **`Unblended costs`** với 4 ngưỡng cảnh báo (`50%`, `80%`, `100%`, `Forecasted 80%`) (Mục 5.12). |
