---
title: "Tổng quan workshop"
weight: 1
chapter: false
pre: "<b>5.1. </b>"
---

## Giới thiệu AI Exam Maker

**AI Exam Maker** là ứng dụng web hỗ trợ giáo viên THPT soạn câu hỏi và đề thi với AI. Giáo viên chọn môn học, khối lớp, chương, dạng câu và mức độ nhận thức; hệ thống tạo bản nháp để giáo viên rà soát trước khi đưa vào quy trình duyệt.

Dự án kết hợp **Next.js, ASP.NET Core .NET 10 và PostgreSQL** với các dịch vụ AWS. Mục tiêu là nối liền quá trình sinh câu hỏi, quản lý ngân hàng, ghép đề, duyệt và xuất đề, đồng thời giữ quyền quyết định chuyên môn ở người dùng.

Workshop này giới thiệu kiến trúc và luồng triển khai của dự án trong chương trình FCJ/FCAJ. Nội dung được đối chiếu với [mã nguồn tại commit `6acd772`](https://github.com/flwndyy/new-ai-exam-maker/blob/6acd772e1a2206689afb78286a713ed7711c39e6) và sơ đồ kiến trúc do nhóm cung cấp.

## Mục tiêu của workshop

Sau khi hoàn thành các phần thực hành, người đọc có thể:

- Giải thích cách frontend tĩnh, API và worker phối hợp trên cùng một EC2.
- Phân biệt luồng truy cập website, luồng xử lý AI bất đồng bộ và luồng triển khai.
- Hiểu cách dùng Cognito, Security Group, IAM và Parameter Store để bảo vệ ứng dụng.
- Theo dõi vòng đời câu hỏi và phiên bản đề, gồm duyệt bởi người dùng và snapshot nội dung.
- Kiểm tra release, log và giới hạn sử dụng AI trong ngân sách phát triển và demo.

## Kiến trúc tổng thể trên AWS

![Sơ đồ kiến trúc AWS của AI Exam Maker, đánh số 1–16: Cognito, Nginx, API và worker trên EC2, SQS, Bedrock, RDS PostgreSQL, Parameter Store, CloudWatch và CI/CD qua S3 cùng SSM.](/images/architecture/ai-exam-maker-aws-numbered.png)


*Sơ đồ kiến trúc AI Exam Maker do nhóm dự án cung cấp, phiên bản đánh số 1–16. EC2 t4g.small (ARM64) chạy frontend, API và worker; RDS PostgreSQL 16 dùng db.t4g.micro, Single-AZ. Bấm vào ảnh để xem kích thước lớn.*

Hạ tầng ứng dụng được bố trí tại **ap-southeast-1 (Singapore)**. EC2 nằm trong public subnet và sử dụng Elastic IP; RDS nằm trong private subnet. DNS của ứng dụng trỏ về Elastic IP, còn Nginx cung cấp HTTPS qua chứng chỉ Let's Encrypt.

| Thành phần | Vai trò trong hệ thống |
| --- | --- |
| VPC, subnet và Internet Gateway | Tách lớp truy cập công khai của EC2 khỏi lớp dữ liệu riêng của RDS. |
| EC2 `t4g.small`, ARM64 | Chạy Nginx, frontend tĩnh, .NET API và .NET Worker trên cùng một máy để phù hợp quy mô demo. |
| Nginx và Next.js | Nginx phục vụ bản static export của Next.js và chuyển tiếp `/api/*` tới API nội bộ. Port 80 phục vụ ACME challenge và chuyển hướng HTTPS; port 443 phục vụ ứng dụng. |
| ASP.NET Core API | Xác thực, phân quyền, quản lý câu hỏi/đề, kiểm quota yêu cầu và tạo job AI. |
| .NET Worker, SQS và DLQ | Nhận job, gọi AI ngoài vòng đời HTTP request, xử lý retry, phục hồi và lỗi hàng đợi. |
| Amazon Bedrock | Sinh câu hỏi và thực hiện bước kiểm chứng đáp án tùy cấu hình. |
| Amazon RDS PostgreSQL | Lưu tài khoản ứng dụng, danh mục, câu hỏi, phiên bản đề, snapshot, job và audit log. |
| Amazon Cognito | Đăng nhập bằng Authorization Code + PKCE. Tài khoản do quản trị viên cấp; tự đăng ký được tắt. |
| S3 và GitHub Actions | S3 lưu gói release; Actions build, đóng gói và khởi tạo triển khai bằng quyền IAM qua OIDC. |
| Systems Manager | Session Manager hỗ trợ quản trị máy không cần mở SSH; Run Command thực thi script triển khai trên EC2. |
| Parameter Store và AWS KMS | Lưu cấu hình và secret; KMS hỗ trợ mã hóa/giải mã tham số SecureString theo quyền IAM. |
| CloudWatch và SNS | Thu thập log, metric, alarm và gửi thông báo tới kênh được cấu hình. |

**RDS PostgreSQL 16 sử dụng `db.t4g.micro`, Single-AZ**, nằm trong private subnet và chỉ nhận kết nối PostgreSQL từ Security Group của EC2. Các số 1–16 trên sơ đồ định danh thành phần; luồng truy cập, xử lý AI và triển khai được phân biệt bằng các kết nối.

Kiến trúc hiện tại không sử dụng CloudFront, ALB, NAT Gateway hoặc RDS Multi-AZ. S3 là kho release cho CI/CD; người dùng tải website từ Nginx trên EC2. Đây là phương án tiết kiệm cho demo, với đánh đổi là một EC2 phục vụ cả web, API và worker.

Dữ liệu ứng dụng lưu tại Singapore, nhưng inference profile Bedrock dạng `global.*` có thể định tuyến xử lý AI sang region khác. Giáo viên cần tránh nhập dữ liệu cá nhân hoặc sao chép tài liệu có bản quyền vào ghi chú gửi cho AI.

## Luồng sử dụng chính

1. **Đăng nhập:** giáo viên xác thực qua Cognito. API kiểm access token và tài khoản nội bộ, sau đó áp quyền theo vai trò, tổ chuyên môn và người sở hữu.
2. **Yêu cầu sinh câu:** giáo viên chọn tiêu chí. API kiểm quyền và quota số lượt, tạo job ở trạng thái `Queued`, rồi gửi `jobId` vào SQS. Giao diện theo dõi tiến độ bằng polling.
3. **Xử lý AI:** worker claim job để tránh xử lý trùng, kiểm hạn mức token trước mỗi lần gọi Bedrock, rồi parse và kiểm tra cấu trúc đầu ra.
4. **Lọc trùng và kiểm chứng:** worker loại câu trùng trong lô hoặc với ngân hàng cùng môn/chương. Job ghi nhận tổng số câu bị loại. Khi được bật, kiểm chứng đáp án áp dụng cho trắc nghiệm, đúng/sai và trả lời ngắn; tự luận cần đánh giá của con người.
5. **Rà soát bản nháp:** câu hỏi AI được lưu ở trạng thái `Draft`. Giáo viên kiểm tra nội dung, đáp án, lời giải và đánh dấu đã rà soát trước khi gửi duyệt.
6. **Duyệt câu hỏi:** tổ trưởng cùng tổ hoặc quản trị viên chấp thuận hay trả lại kèm phản hồi. Tác giả không được tự duyệt nội dung của mình.
7. **Ghép và duyệt đề:** giáo viên chọn câu hỏi đã `Approved` để gửi phiên bản đề. Khi submit, hệ thống chụp snapshot nội dung và tạo hash; người có quyền duyệt kiểm tra phiên bản đó.
8. **Xuất bản và xuất đề:** quản trị viên publish phiên bản đã duyệt. Hệ thống tách bản đề học sinh khỏi bản đáp án/lời giải theo quyền truy cập; PDF được tạo qua chức năng in của trình duyệt.

Worker chỉ xóa message SQS sau khi kết quả được lưu thành công. Cơ chế idempotency, heartbeat và retry giúp hạn chế ghi trùng hoặc mất tiến độ khi message được giao lại hay worker gián đoạn.

## Luồng triển khai và vận hành

**GitHub Actions → S3 → SSM Run Command → EC2 → Nginx**

Khi thay đổi phù hợp được push vào `main`, workflow frontend build Next.js thành thư mục `out/`, đóng gói release kèm checksum SHA-256 và tải lên S3 private. SSM yêu cầu EC2 tải gói, kiểm checksum, giải nén và chuyển symlink `current` sang release mới. Script giữ tối đa **5 release frontend gần nhất** và có cơ chế quay lại release trước nếu kiểm tra triển khai thất bại.

Workflow backend tách riêng, publish API và Worker cho `linux-arm64`, đóng gói migration bundle và triển khai qua S3 + SSM. Cấu hình runtime lấy từ Parameter Store; EC2 dùng instance role, GitHub Actions dùng OIDC, không cần đặt AWS access key dài hạn trong mã nguồn.

Ngân sách dự án là **200 USD AWS credit cho phát triển và demo**, không phải mức chi hàng tháng. Quota trong ứng dụng và giới hạn token giúp kiểm soát sử dụng AI; thông báo AWS Budgets không tự ngắt dịch vụ.

## Phạm vi và trạng thái

Repo được kiểm tra đã có frontend, backend, worker, test và script/runbook triển khai. Vì vậy, workshop mô tả một hệ thống đã có mã nguồn triển khai, thay cho bản kế hoạch ban đầu. Tuy nhiên, sự có mặt của code hoặc workflow không tự xác nhận toàn bộ luồng đã chạy thành công trên AWS; kết quả demo cần đối chiếu thêm log và checklist thực tế.

Ứng dụng tập trung vào chuẩn bị và xuất đề. Tổ chức thi trực tuyến, nhận bài làm và tự động chấm bài học sinh nằm ngoài phạm vi workshop này.

## Tài liệu tham khảo

- [Project context: phạm vi, nghiệp vụ và kiến trúc](https://github.com/flwndyy/new-ai-exam-maker/blob/6acd772e1a2206689afb78286a713ed7711c39e6/docs/context.md).
- [AWS runbook: VPC, EC2, RDS, domain và HTTPS](https://github.com/flwndyy/new-ai-exam-maker/blob/6acd772e1a2206689afb78286a713ed7711c39e6/docs/aws-runbook.md).
- [Frontend CI/CD qua S3 + SSM + EC2](https://github.com/flwndyy/new-ai-exam-maker/blob/6acd772e1a2206689afb78286a713ed7711c39e6/docs/aws-o7-frontend-cicd.md).
- [Worker: sinh câu hỏi, lọc trùng và kiểm chứng đáp án](https://github.com/flwndyy/new-ai-exam-maker/blob/6acd772e1a2206689afb78286a713ed7711c39e6/backend/src/ExamMaker.Application/Ai/Worker/AiJobProcessor.cs).
- [Quy trình duyệt câu hỏi](https://github.com/flwndyy/new-ai-exam-maker/blob/6acd772e1a2206689afb78286a713ed7711c39e6/docs/a6-question-workflow.md) và [phiên bản đề, snapshot, publish](https://github.com/flwndyy/new-ai-exam-maker/blob/6acd772e1a2206689afb78286a713ed7711c39e6/docs/a7-exam-workflow.md).
