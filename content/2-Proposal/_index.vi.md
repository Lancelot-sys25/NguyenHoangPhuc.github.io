---
title: "Đề xuất"
date: 2026-11-28
weight: 2
chapter: false
pre: "<b>2. </b>"
---

# AI EXAM MAKER – Nền tảng quản lý bài kiểm tra và tạo câu hỏi được hỗ trợ bởi AI

## Kiến trúc AWS được tối ưu hóa về mặt chi phí để tạo câu hỏi AI không đồng bộ và phê duyệt bài kiểm tra cấp khoa

---

### 1. Tóm tắt điều hành

#### 1.1. Giới thiệu

AI Exam Maker là ứng dụng web giúp giáo viên phổ thông Việt Nam chuẩn bị bài kiểm tra với sự hỗ trợ của Generative AI. Giáo viên chọn một môn học, cấp lớp, chương, loại câu hỏi và trình độ nhận thức, thêm một ghi chú ngắn tùy chọn và hệ thống tạo ra các câu hỏi nháp trong nền thông qua Amazon Bedrock. Các câu hỏi đã tạo sẽ được xác thực, lọc các bản sao, được xác minh tùy chọn bằng lệnh gọi mô hình thứ hai và được lưu dưới dạng bản nháp mà giáo viên phải xem xét trước khi gửi để phê duyệt.

Các câu hỏi được phê duyệt tạo thành một ngân hàng câu hỏi có thể sử dụng lại cho từng bộ môn. Giáo viên tập hợp các bài kiểm tra từ ngân hàng đó và mỗi bài kiểm tra được quản lý thông qua các phiên bản: việc gửi một phiên bản sẽ đóng băng nội dung của nó dưới dạng ảnh chụp nhanh, trưởng bộ phận xem xét nó và quản trị viên xuất bản phiên bản chính thức. Các phiên bản đã được phê duyệt có thể được xuất dưới dạng bài viết của học sinh và một tài liệu trả lời riêng. Toàn bộ quy trình làm việc chạy trên AWS với ngân sách tín dụng 200 USD để phát triển và trình diễn.

#### 1.2. Vai trò người dùng

- **Giáo viên:** Tạo câu hỏi bằng AI trong hạn mức hàng ngày, quản lý câu hỏi và bài kiểm tra của riêng họ rồi gửi chúng để xem xét.
- **Trưởng bộ môn:** Có tất cả các quyền của giáo viên và đánh giá các câu hỏi cũng như phiên bản bài thi do các thành viên khác trong cùng bộ phận tạo ra.
- **Quản trị viên:** Quản lý người dùng, phòng ban, chủ đề và chương; xuất bản và hủy xuất bản các phiên bản đề thi; xem nhật ký kiểm tra và việc sử dụng AI; xem xét nội dung khi không có trưởng bộ phận khác. Quản trị viên không tạo câu hỏi hoặc bài kiểm tra.

#### 1.3. Phạm vi chức năng

- Đăng nhập bằng Amazon Cognito (Mã ủy quyền + PKCE), ba vai trò, ủy quyền theo bộ phận
- Tài khoản người dùng do quản trị viên quản lý đã tắt tính năng tự đăng ký
- Tạo câu hỏi AI theo chủ đề, cấp lớp, chương, loại câu hỏi, trình độ nhận thức và ghi chú của giáo viên
- Tạo công việc không đồng bộ thông qua Amazon SQS và một nhân viên tận tâm, với tính năng thăm dò trạng thái công việc
- Xác thực cấu trúc, lọc trùng lặp và xác minh câu trả lời độc lập tùy chọn của đầu ra AI
- Ngân hàng câu hỏi với quy trình đánh giá (dự thảo, gửi, phê duyệt, từ chối, lưu trữ) và theo dõi sửa đổi
- Tập thi, các phiên bản thi có ảnh chụp nhanh nội dung, đánh giá phiên bản và xuất bản
- Xuất bài viết và đáp án của học sinh (PDF qua trình duyệt, KaTeX cho các công thức)
- Nhật ký kiểm tra cho mọi thay đổi trạng thái, hạn ngạch AI và theo dõi mã thông báo, báo cáo sử dụng AI và chi phí ước tính
- Triển khai trên AWS với CI/CD, giám sát, cảnh báo và cảnh báo ngân sách

#### 1.4. Giới hạn phạm vi đề xuất

Giai đoạn này cung cấp môi trường trình diễn được tối ưu hóa về chi phí trong một Khu vực AWS duy nhất. Việc tải tài liệu lên dưới dạng ngữ cảnh AI, tập hợp bài kiểm tra tự động từ kế hoạch chi tiết, nhiều biến thể bài kiểm tra, xuất DOCX, phân phối bài kiểm tra trực tuyến, bài nộp của học sinh và chấm điểm tự động đều nằm ngoài phạm vi. Quá trình triển khai sử dụng một phiên bản EC2 và cơ sở dữ liệu Single-AZ không có bộ cân bằng tải, NAT Gateway hoặc CDN, do đó, quá trình triển khai này không được thiết kế để đảm bảo tính khả dụng ở cấp độ sản xuất.

---

### 2. Mục tiêu dự án

#### 2.1. Mục tiêu chung

Xây dựng một ứng dụng web hoạt động trên AWS cho phép giáo viên soạn thảo các câu hỏi thi bằng AI, xem xét và phê duyệt chúng trong bộ phận của họ, tập hợp các bài kiểm tra theo phiên bản và xuất bài thi chính thức, đồng thời kiểm soát chi phí AI và xử lý dữ liệu trong phạm vi ngân sách 200 USD.

#### 2.2. Mục tiêu cụ thể

- Tạo câu hỏi nháp bằng Amazon Bedrock thông qua tác vụ không đồng bộ không chặn giao diện người dùng.
- Xác thực mọi câu trả lời AI dựa trên lược đồ của từng loại câu hỏi trước khi lưu nó.
- Loại bỏ các câu hỏi được tạo trùng lặp với các câu hỏi hiện có trong cùng chủ đề và chương.
- Yêu cầu giáo viên đánh dấu các câu hỏi do AI tạo là đã được xem xét trước khi gửi.
- Thực thi đánh giá cấp bộ phận trong đó không người dùng nào có thể phê duyệt nội dung của chính họ.
- Cố định nội dung bài kiểm tra khi gửi bằng ảnh chụp nhanh và hàm băm nội dung để các chỉnh sửa câu hỏi sau này không làm thay đổi phiên bản đã gửi.
- Cho phép tối đa một phiên bản được xuất bản cho mỗi bài kiểm tra vào bất kỳ lúc nào.
- Xuất bài viết của học sinh từ danh sách trắng gồm các trường được phép để câu trả lời không bao giờ xuất hiện trong đó.
- Thực thi hạn ngạch AI và trần mã thông báo cho mỗi người dùng và trên toàn hệ thống trước mỗi lệnh gọi mô hình.
- Triển khai với GitHub Actions bằng cách sử dụng OIDC và SSM Run Command mà không cần khóa truy cập lâu dài hoặc SSH.
- Giám sát hệ thống bằng cảnh báo CloudWatch, thông báo email SNS và cảnh báo Ngân sách AWS.

#### 2.3. Tiêu chí hoàn thành

| Danh mục tiêu chí | Mục tiêu có thể bàn giao |
| --- | --- |
| **Luồng kinh doanh** | Luồng demo chính chạy từ đầu đến cuối: giáo viên tạo câu hỏi, đánh giá và gửi chúng; người đứng đầu phê duyệt; giáo viên tập hợp và nộp bài thi; người đứng đầu phê duyệt nó; một quản trị viên xuất bản nó; bài viết của học sinh và tài liệu trả lời được xuất khẩu. |
| **Xử lý AI** | Công việc chuyển qua Đã xếp hàng, Đang chạy, Thành công hoặc Không thành công; các thông báo SQS lặp đi lặp lại không tạo ra các câu hỏi trùng lặp; hạn ngạch và trần token được thực thi. |
| **Ủy quyền** | Ba vai trò và phạm vi bộ phận tuân theo ma trận quyền; tự xem xét bị từ chối; tài liệu trả lời chỉ được hiển thị cho người dùng được ủy quyền. |
| **Tính trung thực của kỳ thi** | Các phiên bản đã gửi là không thay đổi được; mọi câu hỏi phải được phê duyệt trước khi gửi bài thi; chỉ có một phiên bản được xuất bản cho mỗi kỳ thi. |
| **Triển khai trên đám mây** | Cognito, EC2, RDS, SQS, Bedrock và Parameter Store chạy ở ap-đông nam-1; triển khai frontend và backend thông qua CI/CD; việc khôi phục cơ sở dữ liệu đã được thử nghiệm một lần. |
| **Hoạt động & chi phí** | 10 cảnh báo CloudWatch và cảnh báo ngân sách ở mức 50%, 80% và 100% đang hoạt động; tổng chi tiêu vẫn nằm trong khoảng 200 USD. |

---

### 3. Tuyên bố vấn đề

#### 3.1. Viết câu hỏi thủ công chậm

Viết câu hỏi phù hợp với một chương và trình độ nhận thức cần có thời gian đáng kể cho mỗi bài kiểm tra. AI Exam Maker tạo ra các câu hỏi nháp từ các tham số có cấu trúc để giáo viên có thể bắt đầu từ bản nháp thay vì một trang trống.

#### 3.2. Các câu hỏi và tập tin thi rải rác

Các câu hỏi và bài kiểm tra thường được lưu trữ trong các tài liệu riêng biệt, điều này gây khó khăn cho việc sử dụng lại và theo dõi phiên bản. AI Exam Maker lưu giữ các câu hỏi trong một ngân hàng dùng chung, có thể tìm kiếm và quản lý từng bài kiểm tra thông qua các phiên bản được đánh số.

#### 3.3. Đầu ra AI chưa được xác minh

Câu hỏi được tạo có thể chứa câu trả lời sai hoặc giải thích không phù hợp với câu hỏi. AI Exam Maker xác thực cấu trúc, có thể xác minh câu trả lời bằng lệnh gọi mô hình độc lập và luôn yêu cầu giáo viên xem xét cũng như phê duyệt của bộ phận.

#### 3.4. Trạng thái phê duyệt không rõ ràng

Nếu không có quy trình làm việc xác định, thật khó để biết câu hỏi và bài kiểm tra nào đã được phê duyệt và ai đã phê duyệt. AI Exam Maker sử dụng các máy trạng thái rõ ràng và ghi lại mọi chuyển đổi vào nhật ký kiểm tra.

#### 3.5. Nguy cơ rò rỉ câu trả lời

Hồ sơ bài thi chuẩn bị cho học sinh có thể vô tình chứa đáp án. AI Exam Maker chỉ xây dựng bài thi của học sinh từ các trường được phép và phân phát tài liệu đáp án thông qua một điểm cuối riêng biệt, được kiểm tra quyền.

#### 3.6. Yêu cầu AI chạy dài

Việc gọi một mô hình ngôn ngữ có thể mất hàng chục giây và có thể tạm thời bị lỗi. AI Exam Maker gửi các yêu cầu tạo tới Amazon SQS và xử lý chúng trong một công nhân có số lần thử lại, hàng đợi thư chết và khôi phục cho các công việc bị đình trệ.

#### 3.7. Chi phí AI thay đổi theo ngân sách cố định

Việc sử dụng AI tăng lên theo số lượng yêu cầu và được tính phí theo mã thông báo, trong khi dự án có tín dụng cố định. AWS Budgets chỉ gửi thông báo nên AI Exam Maker sẽ thực thi hạn ngạch yêu cầu và trần mã thông báo bên trong ứng dụng.

---

### 4. Kiến trúc giải pháp

AI Exam Maker sử dụng kiến ​​trúc AWS nhỏ gọn ở Khu vực ap-đông nam-1 ( Singapore). Một phiên bản EC2 duy nhất chạy Nginx, API .NET và trình chạy AI. Nginx phục vụ các yêu cầu API giao diện người dùng tĩnh và chuyển tiếp, Amazon RDS cho PostgreSQL lưu trữ dữ liệu trong mạng con riêng tư, Amazon SQS tách riêng các công việc AI và Amazon Bedrock tạo câu hỏi. Cân bằng tải, Cổng NAT, CDN và triển khai Multi-AZ được cố ý loại trừ để phù hợp với ngân sách.

#### 4.1. Nguyên tắc thiết kế

- Giao diện người dùng là một bản xuất tĩnh không có máy chủ Node.js; tất cả dữ liệu đều đi qua API REST.
- Việc ủy ​​quyền được quyết định bởi chương trình phụ trợ bằng cách sử dụng hồ sơ người dùng trong PostgreSQL (vai trò, bộ phận, trạng thái hoạt động), không chỉ các xác nhận quyền sở hữu mã thông báo.
- Mọi cuộc gọi AI đều thông qua SQS và một nhân viên bình thường; Đầu ra AI không đáng tin cậy và luôn được lưu dưới dạng bản nháp.
- Các phiên bản bài kiểm tra đã gửi không bao giờ được sửa đổi tại chỗ và chỉ xuất được đọc từ ảnh chụp nhanh.
- Không có khóa truy cập lâu dài và không có SSH gửi đến; dịch vụ sử dụng vai trò IAM với ít đặc quyền nhất.
- Chi phí là ưu tiên hàng đầu: các dịch vụ cấp miễn phí được quản lý được ưu tiên và sự đánh đổi về tính khả dụng được chấp nhận và ghi lại.

#### 4.2. Thành phần giải pháp

| Thành phần | Vai trò trong hệ thống |
| --- | --- |
| **Giao diện người dùng** | **Next.js** Bộ định tuyến ứng dụng với TypeScript, Tailwind CSS, TanStack Query và **KaTeX**, được xây dựng dưới dạng xuất tĩnh và được cung cấp bởi Nginx. |
| **DNS & Tên miền** | Bản ghi A tại các điểm cung cấp tên miền `app.<domain>` tới **IP đàn hồi** của phiên bản EC2; Đường 53 không được sử dụng. |
| **Mạng (VPC)** | Một **VPC** có mạng con công khai cho EC2 và mạng con riêng tư cho RDS, **Cổng Internet** và **Nhóm bảo mật**; không có Cổng NAT. |
| **Tính toán (EC2)** | **EC2 t4g.small** (ARM64) chạy **Nginx** với chứng chỉ **Let's Encrypt**, **.NET 10 API** và **.NET Worker** trong systemd. |
| **Xác thực** | **Amazon Cognito** Nhóm người dùng gồm ba nhóm, Đăng nhập được quản lý và tính năng tự đăng ký bị vô hiệu hóa. |
| **Cơ sở dữ liệu** | **Amazon RDS cho PostgreSQL 16** (db.t4g.micro, Single-AZ, được mã hóa, yêu cầu TLS, sao lưu tự động). |
| **Hàng đợi không đồng bộ** | **Hàng đợi tiêu chuẩn của Amazon SQS** dành cho các công việc AI có **hàng đợi thư chết** sau 3 lần nhận. |
| **Mô hình AI** | **Amazon Bedrock** Converse API với Claude Haiku 4.5 để phát triển và Claude Sonnet 4.6 cho bản demo, thông qua `global.*` hồ sơ suy luận. |
| **Cấu hình & Bí mật** | **Kho lưu trữ thông số SSM** với các khóa **KMS** do AWS quản lý dành cho chuỗi kết nối, ID mô hình, hạn ngạch và ID Cognito. |
| **Giám sát & Chi phí** | **Nhật ký của Amazon CloudWatch** (lưu giữ trong 7 ngày) và 10 cảnh báo, **thông báo qua email của Amazon SNS** và cảnh báo **Ngân sách AWS**. |
| **CI/CD & Quản trị** | **Tác vụ GitHub** với các vai trò OIDC, **Amazon S3** dành cho các gói phát hành, **SSM Run Command** để triển khai và **Session Manager** thay vì SSH. |

#### 4.3. Các bước quy trình làm việc chính

1. Một **người dùng** mở ra `https://app.<domain>`; miền phân giải thành IP đàn hồi và yêu cầu đi vào VPC thông qua **Cổng Internet**.
2. **Nginx** trên phiên bản EC2 chấm dứt HTTPS và trả về giao diện người dùng tĩnh.
3. Người dùng đăng nhập thông qua **Amazon Cognito** và nhận được mã thông báo truy cập.
4. Trình duyệt gọi `/api/*`; Nginx chuyển tiếp yêu cầu tới **.NET API**, xác thực mã thông báo và tải vai trò cũng như bộ phận của người dùng từ **RDS PostgreSQL**.
5. Khi giáo viên yêu cầu tạo câu hỏi, API sẽ kiểm tra quyền và hạn ngạch, tạo công việc trong cơ sở dữ liệu và gửi ID công việc tới **Amazon SQS**.
6. **.NET Worker** nhận được tin nhắn, yêu cầu công việc và gọi **Amazon Bedrock**; nó kiểm tra mức trần mã thông báo trước mỗi lệnh gọi mô hình.
7. Nhân viên xác thực phản hồi, loại bỏ các bản sao, xác minh câu trả lời tùy ý và lưu các câu hỏi nháp và kết quả công việc trong một giao dịch cơ sở dữ liệu. Giao diện người dùng thăm dò tình trạng công việc.
8. Xem xét, phê duyệt, tập hợp bài kiểm tra, xuất bản và xuất thông qua API và cơ sở dữ liệu.
9. API và nhân viên đọc cấu hình và bí mật từ **Parameter Store** được mã hóa bằng **AWS KMS** và gửi nhật ký đến **Amazon CloudWatch**, nơi cảnh báo của họ sẽ thông báo cho nhóm thông qua **Amazon SNS**.
10. Để triển khai, **GitHub Actions** đảm nhận vai trò **IAM** thông qua OIDC, tải bản dựng lên **Amazon S3** và kích hoạt **Lệnh chạy SSM**; phiên bản EC2 tải xuống bản phát hành, chạy di chuyển cơ sở dữ liệu, chuyển đổi bản phát hành đang hoạt động và khởi động lại dịch vụ. Quản trị viên truy cập phiên bản thông qua **Trình quản lý phiên**.

#### 4.4. Sơ đồ kiến ​​trúc tổng thể

![Sơ đồ kiến trúc AWS của AI Exam Maker, đánh số 1–16: Cognito, Nginx, API và worker trên EC2, SQS, Bedrock, RDS PostgreSQL, Parameter Store, CloudWatch và CI/CD qua S3 cùng SSM.](/images/architecture/ai-exam-maker-aws-numbered.png)

*Sơ đồ kiến trúc AI Exam Maker do nhóm dự án cung cấp, phiên bản đánh số 1–16. EC2 t4g.small (ARM64) chạy frontend, API và worker; RDS PostgreSQL 16 dùng db.t4g.micro, Single-AZ. Bấm vào ảnh để xem kích thước lớn.*

#### 4.5. Bảo mật, khả năng quan sát và kiểm soát chi phí

- HTTPS cho tất cả lưu lượng truy cập của người dùng, với TLS bị Nginx chấm dứt bằng chứng chỉ Let's Encrypt được gia hạn tự động.
- Nhóm bảo mật EC2 chỉ mở cổng 443 và 80 (80 để xác thực chứng chỉ); SSH bị đóng và quản trị sử dụng Trình quản lý phiên.
- RDS nằm trong mạng con riêng tư và chỉ chấp nhận các kết nối trên cổng 5432 từ nhóm bảo mật EC2, với mã hóa và TLS được thực thi.
- Các quyền được kiểm tra trong phần phụ trợ cho mọi yêu cầu dựa trên vai trò, bộ phận, quyền sở hữu và trạng thái nội dung.
- Đầu ra AI và ghi chú của giáo viên được coi là dữ liệu không đáng tin cậy: ghi chú được tách biệt trong lời nhắc, đầu ra được xác thực dựa trên lược đồ và nội dung được khử trùng trước khi hiển thị.
- Nền đá `global.*` hồ sơ suy luận có thể xử lý lời nhắc bên ngoài Singapore; giao diện cảnh báo giáo viên không nhập dữ liệu cá nhân hoặc tài liệu có bản quyền.
- Cảnh báo của CloudWatch bao gồm độ sâu DLQ, lỗi API 5xx, nhịp tim của nhân viên, công việc bị kẹt, EC2, EBS và RDS trong 10 cảnh báo miễn phí.
- Yêu cầu hạn ngạch, trần mã thông báo và cảnh báo Ngân sách AWS kiểm soát chi tiêu; EC2 và RDS bị dừng ngoài giờ làm việc.

---

### 5. Tiến độ dự án

Quá trình triển khai kéo dài trong hai tuần, từ ngày 17/11/2026 đến ngày 12/01/2026, với hai nhà phát triển và hai thành viên vận hành làm việc song song. Nếu lịch trình bị trượt, các mục tùy chọn sẽ bị cắt theo thứ tự xác định trước trong khi luồng demo chính vẫn được giữ nguyên.

| Thời gian | Tập trung | Nhiệm vụ cốt lõi | Sản phẩm bàn giao |
| --- | --- | --- | --- |
| **Giai đoạn 0 (17–19/11)** | Nền móng | Đồng ý về hợp đồng ERD và OpenAPI; thiết lập quy tắc kho lưu trữ và CI; dự toán ngân sách; hoàn thiện các quyết định của AWS | Hợp đồng ERD và API đã được phê duyệt; cành được bảo vệ; bảng ngân sách; nhật ký quyết định |
| **Giai đoạn 1 (20–24/11)** | Nền tảng | Giải pháp .NET, di chuyển EF Core và dữ liệu gốc, xác thực và quản lý người dùng, API danh mục; Giao diện người dùng tĩnh và đăng nhập Next.js; lõi thế hệ AI; VPC, EC2, Cognito, RDS, SQS, Lưu trữ thông số | Phần phụ trợ và giao diện người dùng chạy với đăng nhập thực sự; cơ sở dữ liệu được di chuyển và gieo hạt; tài nguyên AWS cốt lõi đã sẵn sàng |
| **Giai đoạn 2 (25–29/11)** | Đặc trưng | Máy trạng thái câu hỏi và bài thi, nhật ký kiểm tra, màn hình ôn tập; API công việc AI, nhân viên và màn hình công việc; soạn bài thi và xuất khẩu; Cảnh báo CloudWatch, Ngân sách, CI/CD cho giao diện người dùng và phụ trợ | Luồng demo chính hoạt động từ đầu đến cuối trên AWS; triển khai tự động |
| **Giai đoạn 3 (30/11–01/12)** | Hoàn thiện & Demo | Kiểm tra toàn diện luồng demo, sửa lỗi, kiểm tra khôi phục cơ sở dữ liệu, kiểm tra ngân sách, chuẩn bị demo; không có tính năng mới | Môi trường và bản trình bày sẵn sàng cho bản demo |

---

### 6. Dự toán ngân sách

Ước tính bao gồm hai tháng phát triển và trình diễn ở ap-đông nam-1, sử dụng giá Theo yêu cầu từ Công cụ tính giá AWS. Chỉ tính các khoản phụ cấp Luôn miễn phí; Bậc miễn phí 12 tháng không được áp dụng. Chi phí thực tế phụ thuộc vào mức sử dụng và giá AWS hiện tại.

#### 6.1. Giả định dự toán ngân sách

| tham số | Giả định |
| --- | --- |
| **Khu vực & Thời lượng** | ap-đông nam-1 ( Singapore), 2 tháng |
| **Lịch hoạt động** | EC2 và RDS chạy từ 07:00 đến 23:00 hàng ngày (khoảng 480 giờ mỗi tháng) và bị dừng qua đêm |
| **Người dùng** | Tối đa 20 người dùng đồng thời, khoảng 30 tài khoản giáo viên demo |
| **Hạn ngạch AI** | 10 yêu cầu tạo cho mỗi người dùng mỗi ngày, tối đa 10 câu hỏi cho mỗi yêu cầu, 100.000 mã thông báo cho mỗi người dùng mỗi ngày, 500.000 mã thông báo mỗi ngày cho hệ thống |
| **Khối lượng AI** | Khoảng 4.000 mã thông báo đầu vào và 4.000 mã thông báo đầu ra cho mỗi công việc; 500 công việc phát triển mỗi tháng trên Claude Haiku 4.5 và 100 công việc demo mỗi tháng trên Claude Sonnet 4.6 |
| **Kho** | RDS gp3 20 GB cộng với ảnh chụp nhanh thủ công 5 GB; S3 lên tới 5 GB gói phát hành |
| **Truy cập Internet bên ngoài** | Thông qua Cổng Internet có địa chỉ IPv4 công cộng; không có cổng NAT |
| **Loại trừ** | Đăng ký tên miền (khoảng 10 USD mỗi năm, trả cho nhà cung cấp tên miền), thuế |

#### 6.2. Ngân sách dự kiến ​​(2 tháng)

| # | Thành phần dịch vụ | Cơ sở ước tính | Chi phí (USD) |
| --- | --- | --- | --- |
| **1** | Amazon EC2 (t4g.small) | 0,0212 USD/giờ × 480 giờ × 2 tháng | 20.36 |
| **2** | Amazon EBS (gp3 30GB) | 30 GB × 0,096 USD/GB-tháng × 2 tháng | 5.76 |
| **3** | Địa chỉ IPv4 công cộng (IP đàn hồi) | 0,005 USD/giờ × 730 giờ × 2 tháng (được tính phí ngay cả khi ngừng EC2) | 7.30 |
| **4** | Amazon RDS cho PostgreSQL (db.t4g.micro) | 0,020 USD/giờ × 480 giờ × 2 tháng | 19.20 |
| **5** | Lưu trữ và ảnh chụp nhanh RDS | 20 GB × 0,138 USD + 5 GB × 0,095 USD mỗi tháng × 2 tháng | 6.48 |
| **6** | Amazon S3 | Lên tới 5 GB và khoảng 50.000 yêu cầu mỗi tháng | 0.80 |
| **7** | Đồng hồ đám mây Amazon | Nhật ký lưu giữ 7 ngày, 10 lần báo động; dự trữ dư thừa nhỏ | 3.00 |
| **8** | Đá nền Amazon | Haiku 4.5: 500 việc làm × 0,024 USD; Sonnet 4.6: 100 việc làm × 0,072 USD; mỗi tháng × 2 tháng | 38.40 |
| **9** | Cognito, SQS, SNS, Lưu trữ thông số, KMS | Trong giới hạn Luôn miễn phí; Tầng tiêu chuẩn lưu trữ tham số; Khóa KMS do AWS quản lý | 0.00 |
| | **Tổng phụ** | | **101.30** |
| | **Dự trữ (22,5% tín dụng)** | Bao gồm thời gian chạy dài hơn hoặc nhiều cuộc gọi AI hơn | **45.00** |
| | **Tổng cộng** | | **146.30 ≤ 200.00** |

Nếu EC2 và RDS chạy 24/7 trong suốt hai tháng, chi phí sẽ tăng khoảng 20,60 USD, nâng tổng chi phí lên khoảng 166,90 USD, vẫn nằm trong khoản tín dụng 200 USD.

#### 6.3. Các biện pháp kiểm soát chi phí

- AWS Budgets gửi thông báo qua email ở mức 50%, 80% và 100% của 200 USD, cộng với cảnh báo dự báo ở mức 80%.
- Ứng dụng giới hạn các yêu cầu tạo cho mỗi người dùng mỗi ngày và các câu hỏi cho mỗi yêu cầu, đồng thời từ chối các yêu cầu vượt quá hạn ngạch trước khi chúng được xếp hàng đợi.
- Nhân viên kiểm tra mức trần mã thông báo trên mỗi người dùng và trên toàn hệ thống trước mỗi cuộc gọi mô hình, bao gồm cả các cuộc gọi sửa chữa và xác minh.
- Claude Haiku 4.5 được sử dụng trong quá trình phát triển; Claude Sonnet 4.6 và xác minh câu trả lời chỉ được kích hoạt cho bản demo.
- EC2 và RDS bị dừng bên ngoài 07:00–23:00; RDS tự động khởi động lại sau 7 ngày dừng, do đó lịch trình được kiểm tra hàng tuần.
- Thời gian lưu giữ nhật ký của CloudWatch là 7 ngày và số lượng cảnh báo vẫn nằm trong bậc miễn phí; Hiện vật S3 hết hạn sau 30 ngày.
- Sau bản demo, ảnh chụp nhanh, khối EBS chưa được đính kèm và các địa chỉ IP đàn hồi không sử dụng sẽ bị xóa.

#### 6.4. Giá tham khảo

Các số liệu trên là ước tính quy hoạch. Giá chính xác phải được xác nhận bằng Công cụ tính giá AWS trước khi triển khai.

- Giá theo yêu cầu của Amazon EC2: https://aws.amazon.com/ec2/pricing/on-demand/
- Giá Amazon EBS: https://aws.amazon.com/ebs/pricing/
- Giá Amazon VPC (địa chỉ IPv4 công khai): https://aws.amazon.com/vpc/pricing/
- Giá Amazon RDS cho PostgreSQL: https://aws.amazon.com/rds/postgresql/pricing/
- Giá Amazon Bedrock: https://aws.amazon.com/bedrock/pricing/
- Giá Amazon S3: https://aws.amazon.com/s3/pricing/
- Giá Amazon SQS: https://aws.amazon.com/sqs/pricing/
- Giá Amazon Cognito: https://aws.amazon.com/cognito/pricing/
- Giá Amazon CloudWatch: https://aws.amazon.com/cloudwatch/pricing/
- Giá của Trình quản lý hệ thống AWS: https://aws.amazon.com/systems-manager/pricing/

---

### 7. Đánh giá và giảm thiểu rủi ro

| # | Mô tả rủi ro | Sự va chạm | Xác suất | Mức độ nghiêm trọng | Chiến lược giảm nhẹ và dự phòng |
| --- | --- | --- | --- | --- | --- |
| **1** | AI tạo ra câu trả lời hoặc giải thích không chính xác | Nội dung sai có thể đạt điểm thi | Trung bình | **Cao** | Chỉ lưu đầu ra AI dưới dạng bản nháp; xác nhận lược đồ; xác minh câu trả lời độc lập tùy chọn; yêu cầu giáo viên chấm điểm “xem xét”; phê duyệt của bộ phận với danh sách kiểm tra của người đánh giá |
| **2** | Việc sử dụng AI vượt quá ngân sách | Tín dụng hết trước khi demo | Trung bình | **Cao** | Yêu cầu hạn ngạch và trần mã thông báo được kiểm tra trước mỗi lệnh gọi mô hình; mô hình rẻ hơn trong quá trình phát triển; xác minh tắt trong quá trình phát triển; cảnh báo ngân sách |
| **3** | Giao hàng SQS trùng lặp hoặc sự cố của nhân viên trong khi thực hiện công việc | Câu hỏi trùng lặp hoặc công việc bị mắc kẹt | Trung bình | **Trung bình** | Yêu cầu công việc bình thường; khóa duy nhất cho mỗi công việc và thứ tự câu hỏi; kết quả được lưu trong một giao dịch; thuê và nhịp tim; phục hồi định kỳ; DLQ có báo động |
| **4** | Truy cập trái phép vào các bản nháp riêng tư hoặc các tài liệu trả lời | Nội dung bài kiểm tra hoặc câu trả lời bị rò rỉ | Thấp | **Phê bình** | Ủy quyền phụ trợ từ cơ sở dữ liệu theo mọi yêu cầu; kiểm tra cấp độ tài nguyên; xuất khẩu sinh viên dựa trên danh sách trắng; kiểm tra tự động cho ma trận quyền |
| **5** | Giáo viên nhập dữ liệu cá nhân hoặc văn bản có bản quyền vào ghi chú AI | Dữ liệu được xử lý bên ngoài Singapore bởi `global.*` hồ sơ | Trung bình | **Trung bình** | Đã sửa lỗi cảnh báo trong trường ghi chú; lời nhắc không chứa dữ liệu tài khoản; ghi nhật ký lệnh gọi mô hình bị vô hiệu hóa; quy tắc sử dụng được truyền đạt tới giáo viên |
| **6** | Nhắc nhở tiêm qua ghi chú của giáo viên | Mô hình bỏ qua hướng dẫn hoặc trả về nội dung không an toàn | Trung bình | **Trung bình** | Ghi chú được mã hóa dưới dạng dữ liệu trong khối nhắc nhở riêng biệt; lược đồ đầu ra nghiêm ngặt; đầu ra chỉ được lưu dưới dạng bản nháp và được làm sạch trước khi hiển thị |
| **7** | Lỗi phiên bản EC2 đơn lẻ hoặc RDS đơn AZ | Dịch vụ không khả dụng trong thời gian demo | Thấp | **Cao** | Chấp nhận đánh đổi cho bản demo; systemd khởi động lại dịch vụ; sao lưu RDS tự động và khôi phục đã được thử nghiệm; 5 bản phát hành được giữ lại để khôi phục |
| **8** | EC2 tiếp xúc trực tiếp với internet mà không cần CDN hoặc WAF | Mức độ tiếp xúc cao hơn với việc quét và lưu lượng truy cập lạm dụng | Trung bình | **Trung bình** | Chỉ mở cổng 443 và 80; SSH đã đóng; Chỉ HTTPS; giới hạn tỷ lệ và hạn ngạch đối với các điểm cuối AI; Cảnh báo CloudWatch 5xx |
| **9** | Lịch trình hai tuần chặt chẽ | Các tính năng chưa sẵn sàng cho bản demo | Cao | **Cao** | Làm việc song song bởi bốn thành viên; thứ tự xác định trước để cắt các mục tùy chọn; luồng demo chính được ưu tiên; không có tính năng mới trong giai đoạn cuối |
| **10** | Mô hình Bedrock không còn khả dụng hoặc đã hết tuổi thọ | Thế hệ AI ngừng hoạt động | Thấp | **Trung bình** | ID mẫu được lưu trữ trong Cửa hàng tham số; tập lệnh xác minh kiểm tra xem hồ sơ suy luận có đang hoạt động hay không; chuyển đổi mô hình bằng cách thay đổi cấu hình, không thay đổi mã |

---

### 8. Kết luận & Kết quả mong đợi

AI Exam Maker kết hợp việc soạn thảo câu hỏi được AI hỗ trợ với quy trình đánh giá có trách nhiệm. Các câu hỏi do Amazon Bedrock tạo ra sẽ được xác thực và kiểm tra trước khi giáo viên xem xét, trưởng bộ phận phê duyệt và các bài kiểm tra sẽ được đóng băng dưới dạng ảnh chụp nhanh được phiên bản hóa trước khi xuất bản. Kiến trúc giúp quá trình xử lý AI không đồng bộ và có thể phục hồi, thực thi các quyền trong phần phụ trợ và kiểm soát chi phí thông qua hạn ngạch, trần mã thông báo và triển khai nhỏ gọn.

Khi kết thúc giai đoạn triển khai, nhóm dự kiến ​​sẽ cung cấp bản trình diễn hoạt động trên AWS bao gồm toàn bộ quy trình từ tạo câu hỏi AI đến xuất bản và xuất bài kiểm tra, cùng với các tập lệnh triển khai, sổ tay, giám sát và ngân sách nằm trong khoản tín dụng 200 USD.

| Danh mục có thể giao được | Kết quả mục tiêu |
| --- | --- |
| **Sản phẩm** | Ứng dụng web tiếng Việt bao gồm tạo câu hỏi, ngân hàng câu hỏi, ôn tập, phiên bản thi, xuất bản và xuất khẩu với ba vai trò |
| **Kỹ thuật** | .NET 10 API và Worker, giao diện tĩnh Next.js, lược đồ PostgreSQL với các lần di chuyển, kiểm tra tự động cho quy trình công việc và quyền |
| **Hoạt động** | CI/CD thông qua GitHub Actions, OIDC và SSM; Cảnh báo CloudWatch bằng email SNS; cảnh báo ngân sách; runbooks và khôi phục cơ sở dữ liệu đã được thử nghiệm |
| **Phát triển trong tương lai** | Tạo dựa trên tài liệu, kế hoạch thi và nhiều biến thể, xuất DOCX; Tính khả dụng cao hơn (cân bằng tải, Multi-AZ) nếu hệ thống chuyển sang sản xuất |
