---
title : "Quản trị Cấu hình SSM Parameter Store"
weight : 6
chapter : false
pre : " <b> 5.6. </b> "
---

Parameter Store lưu cấu hình và secret của ứng dụng dưới `/exammaker/dev/*`; secret vận hành được tách dưới `/exammaker-ops/dev/*`. Dùng `String` cho cấu hình thường và `SecureString` cho mật khẩu hoặc connection string.

## 1. Tạo cấu hình Bedrock

Trong **Systems Manager → Parameter Store → Create parameter**, đặt tên `/exammaker/dev/Bedrock/ModelId`, tier `Standard`, type `String`, data type `text`. Giá trị dev là `global.anthropic.claude-haiku-4-5-20251001-v1:0`.

![Tạo tham số /exammaker/dev/Bedrock/ModelId ở Tier Standard]({{< relurl "images/5-workshop/5.5-SSM-Parameter-Store/11.png" >}})

![Cấu hình Type String và giá trị Bedrock ModelId]({{< relurl "images/5-workshop/5.5-SSM-Parameter-Store/11.2.png" >}})

Khi chuyển sang profile demo `global.anthropic.claude-sonnet-4-6`, cập nhật cấu hình rồi khởi động lại API/worker liên quan để nạp giá trị mới. Đổi SSM không đồng nghĩa tiến trình đang chạy tự reload. Profile `global.*` có thể xử lý prompt ngoài Singapore; không đưa dữ liệu cá nhân vào ghi chú.

## 2. Đối chiếu tên và giá trị tham số

Ảnh dưới ghi nhận danh sách tại thời điểm chụp. Số lượng 33 không phải điều kiện cố định cho mọi lần triển khai: cần đối chiếu tên, kiểu và giá trị với script đang dùng.

![Xác nhận tổng cộng 33 tham số trên SSM Parameter Store]({{< relurl "images/5-workshop/5.5-SSM-Parameter-Store/12.png" >}})

| Nhóm | Giá trị mặc định trong code/cấu hình |
| --- | --- |
| `AiQuota/JobsPerUserPerDay` | `10` |
| `AiQuota/MaxQuestionsPerJob` | `10` |
| `AiQuota/TokensPerUserPerDay` | `100000` |
| `AiQuota/SystemTokensPerDay` | `500000` |
| `AiQuota/MaxNoteLength` | `1000` |
| `AiQuota/MaxAttempts` | `3` |
| `AiRateLimit/PermitLimit`, `AiRateLimit/Window` | `5`, `00:01:00` |
| `AiGeneration/VerifyAnswers` | Bật/tắt bước kiểm tra đáp án theo môi trường |

API kiểm tra quyền, số job và rate limit; worker kiểm tra trần token trước mỗi lần gọi model. Không tự đổi tên key trong bảng vì .NET bind theo đúng tên cấu hình.

## 3. Kiểm chứng

Chạy từ repository bằng Bash/WSL hoặc CloudShell đã có AWS CLI, `jq` và quyền phù hợp:

```bash
./infra/ssm/verify-ssm.sh
aws ssm get-parameters-by-path \
  --path /exammaker/dev --recursive --region ap-southeast-1 \
  --query 'Parameters[].{Name:Name,Type:Type}' --output table
```

Lệnh liệt kê chỉ xuất tên/kiểu, không xuất giá trị secret. `aem-exammaker-ec2-role` chỉ đọc prefix ứng dụng và không được đọc secret admin DB trong prefix vận hành. Dùng `alias/aws/ssm` theo cấu hình dự án; chi phí phụ thuộc tier, KMS và mức sử dụng thực tế.

Script SSM ở revision đối chiếu vẫn kiểm tra key `Origin/VerifySecret` của thiết kế CloudFront cũ. Key này không có nghĩa CloudFront đang hoạt động; ghi riêng kiểm tra tương thích cũ và không bật lại kiến trúc cũ chỉ để đạt kiểm tra đó.

## Nguồn đối chiếu

- [infra/ssm/setup-ssm.sh](https://github.com/flwndyy/new-ai-exam-maker/blob/9d96699742b008daa1546ee4e8d4fd033068653a/infra/ssm/setup-ssm.sh)
- [infra/ssm/verify-ssm.sh](https://github.com/flwndyy/new-ai-exam-maker/blob/9d96699742b008daa1546ee4e8d4fd033068653a/infra/ssm/verify-ssm.sh)
- [backend/src/ExamMaker.Application/Ai/AiQuotaOptions.cs](https://github.com/flwndyy/new-ai-exam-maker/blob/9d96699742b008daa1546ee4e8d4fd033068653a/backend/src/ExamMaker.Application/Ai/AiQuotaOptions.cs)
