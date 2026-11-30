---
title : "Điều kiện tiên quyết"
weight : 2
chapter : false
pre : " <b> 5.2. </b> "
---

Trước khi tiến hành thiết lập từng dịch vụ AWS ở các mục `5.3` → `5.9`, cần đảm bảo đầy đủ các điều kiện tiên quyết về tài khoản, hạ tầng mạng nền, quyền IAM và bộ công cụ phát triển sau đây.

---

### 1. Tài khoản AWS, Region & Quyền hạn (IAM)

* *Tài khoản AWS:* Tài khoản AWS đã kích hoạt, ưu tiên có AWS Credits hoặc ngân sách quản trị riêng cho dự án (**trần ngân sách `$200.00/Quý`**).
* *AWS Region khuyến nghị:* `ap-southeast-1` (Asia Pacific — Singapore) nhằm tối ưu độ trễ cho người dùng tại Việt Nam.
* *Quyền IAM triển khai:* Tài khoản quản trị triển khai (hoặc IAM User/Role được cấp quyền trên Cognito, RDS, SQS, SSM, CloudWatch, SNS, Budgets, IAM, S3, EC2 và Bedrock). Tuyệt đối **không dùng Root Account** cho thao tác hằng ngày.
* *Amazon Bedrock Model Access:* Đã kích hoạt quyền gọi 2 inference profiles trên **Amazon Bedrock**:
  * `global.anthropic.claude-haiku-4-5-20251001-v1:0` (dùng cho môi trường dev/test tiết kiệm chi phí)
  * `global.anthropic.claude-sonnet-4-6` (dùng cho buổi demo chất lượng cao)

---

### 2. Hạ tầng Mạng nền & Máy chủ (VPC & EC2 Baseline)

Các thành phần mạng cốt lõi cần được chuẩn bị sẵn trong **`ap-southeast-1`**:
* *VPC:* `aem-demo-vpc` với dải địa chỉ `10.20.0.0/16` (3 Subnets trên 3 AZ, **0 NAT Gateway**, **0 Load Balancer**).
* *Private Subnets (dành cho RDS):*
  * `aem-private-a` (`ap-southeast-1b`, CIDR `10.20.11.0/24`)
  * `aem-private-b` (`ap-southeast-1c`, CIDR `10.20.12.0/24`)
* *Security Groups:*
  * `aem-rds-sg`: chỉ mở inbound TCP `5432` duy nhất từ Security Group của máy chủ EC2 backend.
  * EC2 Security Group: chỉ mở HTTP/HTTPS (80/443), **đóng hoàn toàn cổng 22 SSH** (quản trị qua SSM Session Manager).
* *Compute:* Máy chủ **`aem-exammaker-ec2`** (`t4g.small`, ARM64, ổ gốc `30 GiB gp3`) gắn địa chỉ tĩnh **`aem-exammaker-eip`** (`13.251.22.203`).

---

### 3. Công cụ dòng lệnh & Môi trường phát triển (Local Tools)

Cài đặt và kiểm tra phiên bản các công cụ sau trên máy trạm (hoặc AWS CloudShell):

```bash
# Kiểm tra AWS CLI v2 và thông tin định danh tài khoản
aws --version
aws sts get-caller-identity

# Kiểm tra Git, .NET 10 SDK (Backend), Node.js (Frontend Next.js)
git --version
dotnet --version
node -v
```

{{% notice info %}}
**Cấu hình AWS CLI mặc định:** Đảm bảo chạy `aws configure` (hoặc `aws login` / SSO) với default region `ap-southeast-1` và output format `json` trước khi chạy các script kiểm chứng `./infra/*/verify-*.sh`.
{{% /notice %}}

## Thứ tự thực hành

Chuẩn bị VPC/security group và EC2/SSM theo mục 5.11–5.12 cùng runbook trước khi tạo các dịch vụ phụ thuộc ở 5.3–5.9. Mục 5.11–5.15 cũng là các trang bằng chứng bổ sung, không có nghĩa mạng và compute chỉ được tạo sau bước kiểm thử. Lệnh `./infra/...sh` dùng Bash/WSL hoặc CloudShell, cần AWS CLI, `jq` và quyền phù hợp. Credit 200 USD là ngân sách phát triển/demo; recurring budget theo quý không cấp thêm credit.
