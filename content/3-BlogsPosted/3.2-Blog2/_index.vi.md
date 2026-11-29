---
title: "Blog 2: Giới thiệu AI Exam Maker"
weight: 2
chapter: false
pre: "<b>3.2. </b>"
---

# Giới thiệu AI Exam Maker: Tạo câu hỏi và quản lý bài kiểm tra được AI hỗ trợ trên AWS

## 1. Bối cảnh & Thử thách luyện thi

Chuẩn bị một bài kiểm tra không chỉ liên quan đến việc viết câu hỏi. Giáo viên phải lựa chọn chủ đề phù hợp, cân bằng trình độ nhận thức, xác minh câu trả lời và phối hợp đánh giá trong bộ môn của mình. Khi các câu hỏi và tài liệu thi nằm rải rác trên các tệp riêng biệt, việc sử dụng lại nội dung và xác định phiên bản đã được phê duyệt trở nên khó khăn.

AI sáng tạo có thể tăng tốc độ soạn thảo câu hỏi, nhưng đầu ra của nó vẫn cần được kiểm tra cẩn thận. Câu hỏi được tạo ra có thể chứa câu trả lời sai, lời giải thích không nhất quán hoặc nội dung không phù hợp với mục tiêu học tập được yêu cầu.

Nhóm của chúng tôi đang xây dựng **AI Exam Maker** để kết nối việc soạn thảo được hỗ trợ bởi AI với quy trình luyện thi được kiểm soát. Ứng dụng cung cấp khả năng tạo câu hỏi, ngân hàng câu hỏi có thể sử dụng lại, phê duyệt câu hỏi, phiên bản bài thi, xuất bản và xuất khẩu cho giáo viên trung học Việt Nam.

Dự án được phát triển trong khuôn khổ chương trình FCJ/FCAJ, với **ngân sách tín dụng AWS trị giá 200 USD để phát triển và trình diễn**. Hạn chế này ảnh hưởng đến cả kiến ​​trúc triển khai và các biện pháp kiểm soát xung quanh việc tiêu thụ AI.

## 2. Thiết kế kiến ​​trúc: Cách hoạt động của AI Exam Maker

AI Exam Maker kết hợp giao diện người dùng tĩnh, API .NET, trình chạy không đồng bộ và PostgreSQL. Màn hình giao diện người dùng và các dịch vụ phụ trợ của nó bao gồm quy trình làm việc từ tạo câu hỏi đến xuất bản và xuất bài kiểm tra.

![Sơ đồ kiến trúc AWS của AI Exam Maker, đánh số 1–16: Cognito, Nginx, API và worker trên EC2, SQS, Bedrock, RDS PostgreSQL, Parameter Store, CloudWatch và CI/CD qua S3 cùng SSM.](/images/architecture/ai-exam-maker-aws-numbered.png)

*Sơ đồ kiến trúc AI Exam Maker do nhóm dự án cung cấp, phiên bản đánh số 1–16. EC2 t4g.small (ARM64) chạy frontend, API và worker; RDS PostgreSQL 16 dùng db.t4g.micro, Single-AZ. Bấm vào ảnh để xem kích thước lớn.*

Kiến trúc bao gồm năm thành phần cốt lõi:

- **Phân phối giao diện người dùng tĩnh:** Giao diện người dùng sử dụng Bộ định tuyến ứng dụng Next.js, TypeScript và CSS Tailwind, được xây dựng dưới dạng xuất tĩnh. Nginx trên phiên bản EC2 phục vụ trực tiếp và chuyển tiếp các tệp này `/api/*` yêu cầu tới API .NET, vì vậy ứng dụng web và API chia sẻ một miền. Cửa hàng Amazon S3 phát hành các gói được sử dụng trong quá trình triển khai.

- **Xác thực và ủy quyền:** Amazon Cognito xử lý việc đăng nhập. API xác thực mã thông báo truy cập và kiểm tra vai trò, bộ phận và trạng thái hoạt động của người dùng trong PostgreSQL. Việc ủy ​​quyền cũng xem xét quyền sở hữu tài nguyên và trạng thái quy trình làm việc.

- **Lưu trữ phụ trợ và liên tục:** ASP.NET Core Web API trên .NET 10 triển khai các hoạt động kinh doanh với khả năng xử lý liên tục của Entity Framework Core. API và .NET Worker riêng biệt chia sẻ một phiên bản EC2. Amazon RDS cho PostgreSQL chạy Single-AZ trong mạng con riêng tư.

- **Tạo AI không đồng bộ:** API tạo công việc tạo và gửi mã định danh của nó tới Amazon SQS. Nhân viên gọi Amazon Bedrock, xác thực phản hồi và lưu các câu hỏi đã tạo dưới dạng bản nháp. Giao diện người dùng thăm dò API để hiển thị trạng thái công việc. Số lần thử lại có kiểm soát và hàng đợi thư chết hỗ trợ khôi phục lỗi.

- **Kiểm soát triển khai và vận hành:** Quy trình triển khai sử dụng Tác vụ GitHub với Lệnh chạy OIDC và SSM, tránh các khóa truy cập AWS tồn tại lâu dài và quyền truy cập SSH gửi đến. Parameter Store cung cấp cấu hình nhạy cảm, IAM giới hạn các quyền và CloudWatch hỗ trợ giám sát. Cảnh báo CloudWatch kết nối với Amazon SNS để nhận thông báo qua email.

Người dùng tiếp cận ứng dụng thông qua một miền trỏ tới IP đàn hồi của phiên bản EC2. Nginx chấm dứt HTTPS bằng chứng chỉ Let’s Encrypt.

Để phù hợp với ngân sách trình diễn, quá trình triển khai không sử dụng CDN, Cân bằng tải ứng dụng, Cổng NAT hoặc Multi-AZ. Những lựa chọn này hạn chế tính khả dụng và sẽ cần đánh giá lại để triển khai sản xuất lớn hơn.

## 3. Tham quan quy trình làm việc: Từ câu hỏi do AI tạo đến bài kiểm tra đã xuất bản

Ứng dụng kết nối việc tạo, đánh giá, phê duyệt, tập hợp bài kiểm tra và xuất bản thông qua các trạng thái quy trình làm việc rõ ràng.

**Bước 1 — Định cấu hình yêu cầu tạo**

Giáo viên chọn môn học, cấp lớp, chương, loại câu hỏi và trình độ nhận thức. Một ghi chú văn bản tự do cho phép hướng dẫn bổ sung.

Trước khi chấp nhận yêu cầu, API sẽ kiểm tra các quyền và hạn mức yêu cầu hàng ngày: **10 yêu cầu cho mỗi người dùng, với tối đa 10 câu hỏi cho mỗi yêu cầu**. Nhân viên này cũng thực thi mức trần mã thông báo cho mỗi người dùng và toàn hệ thống **trước mỗi lệnh gọi mô hình**.

Giao diện cảnh báo người dùng không nhập dữ liệu cá nhân hoặc tài liệu có bản quyền. Điều này quan trọng vì Bedrock được cấu hình `global.*` Hồ sơ suy luận có thể xử lý định tuyến bên ngoài Singapore.

*[Chèn ảnh chụp màn hình của biểu mẫu tạo và cảnh báo dữ liệu tại đây.]*

**Bước 2 — Xử lý yêu cầu ở chế độ nền**

API ghi lại công việc và gửi tin nhắn đến SQS. Công nhân xác nhận công việc, gọi Bedrock, xác thực đầu ra và lưu trữ kết quả.

Giao diện hiển thị các trạng thái hàng đợi, đang chạy, thành công hoặc thất bại. Vì SQS có thể gửi một tin nhắn nhiều lần nên nhân viên sử dụng các biện pháp bảo vệ ở cấp độ công việc và các ràng buộc về cơ sở dữ liệu để ngăn chặn việc xử lý trùng lặp và ghi trùng lặp.

*[Chèn ảnh chụp màn hình trạng thái công việc tạo tại đây.]*

**Bước 3 — Xem lại các câu hỏi đã tạo**

Các câu hỏi do AI tạo ra vẫn là bản nháp. Giáo viên kiểm tra nội dung câu hỏi, các phương án trả lời, đáp án đúng, giải thích và ký hiệu toán học.

Tính năng lọc trùng lặp tự động loại bỏ các câu hỏi lặp lại trong nhóm được tạo và các câu hỏi khớp với ngân hàng hiện có cho cùng chủ đề và chương. Trang việc làm báo cáo số lượng đã bị loại bỏ, thay vì hiển thị cảnh báo trên mỗi câu hỏi.

Giáo viên phải chọn rõ ràng **“Đã nhanh chóng” — “Đã đánh giá”** trước khi gửi câu hỏi do AI tạo ra để phê duyệt.

Bước xác minh câu trả lời tùy chọn sẽ gọi lại mô hình để giải quyết câu hỏi một cách độc lập mà không hiển thị câu trả lời ban đầu. Hệ thống ghi lại các câu trả lời đồng ý hay không đồng ý. Bước này áp dụng cho **câu hỏi trắc nghiệm, đúng/sai và câu trả lời ngắn** và không áp dụng cho bài luận. Nó cung cấp một tín hiệu đánh giá bổ sung hơn là bằng chứng về tính đúng đắn.

*[Chèn ảnh chụp màn hình hiển thị hành động xem xét, số lần trùng lặp và kết quả xác minh tại đây.]*

**Bước 4 - Phê duyệt các câu hỏi trong bộ phận**

Trưởng bộ phận phê duyệt hoặc từ chối các câu hỏi được gửi. Các câu hỏi bị từ chối sẽ quay lại với phản hồi để sửa đổi.

Người dùng không thể phê duyệt nội dung của riêng họ. Nếu tác giả là trưởng bộ phận thì một trưởng bộ phận khác cùng bộ phận thực hiện việc rà soát. Khi không có người đứng đầu nào khác, quản trị viên sẽ xem xét thay thế.

Các câu hỏi đã được phê duyệt sẽ có sẵn để sử dụng lại trong bộ phận.

*[Chèn ảnh chụp màn hình giao diện phê duyệt câu hỏi tại đây.]*

**Bước 5 - Tập hợp và gửi phiên bản bài thi**

Giáo viên chọn câu hỏi từ ngân hàng và tập hợp một bài kiểm tra. Trước khi có thể gửi phiên bản bài kiểm tra, **mọi câu hỏi đi kèm đều phải được phê duyệt**. Do đó, việc phê duyệt bài kiểm tra không thay thế việc phê duyệt câu hỏi.

Việc gửi sẽ đóng băng nội dung của phiên bản thông qua ảnh chụp nhanh. Các chỉnh sửa sau này đối với câu hỏi nguồn không âm thầm thay đổi bài kiểm tra đang được xem xét.

Sau đó, trưởng bộ phận trong cùng bộ phận hoặc quản trị viên sẽ phê duyệt phiên bản hoặc gửi lại kèm theo phản hồi. Tác giả không thể tự mình xem lại bài thi của mình.

*[Chèn ảnh chụp màn hình tập hợp bài kiểm tra, kiểm tra phê duyệt và lịch sử phiên bản tại đây.]*

**Bước 6 — Xuất bản và xuất**

Một quản trị viên xuất bản một phiên bản đã được phê duyệt. **Ấn phẩm đánh dấu phiên bản đã được phê duyệt là phiên bản chính thức; mỗi kỳ thi có nhiều nhất một phiên bản được xuất bản tại một thời điểm.**

Chỉ **các phiên bản đã gửi, phê duyệt hoặc xuất bản** mới có thể được xuất, tùy thuộc vào quyền truy cập. MVP xuất PDF thông qua chức năng in của trình duyệt, với các công thức toán học hiển thị KaTeX.

Bài viết của sinh viên được xây dựng từ danh sách trắng rõ ràng gồm các trường được phép. Các trường trả lời và giải thích được loại trừ khỏi phần trình bày đó. Một tài liệu trả lời riêng biệt có sẵn theo quyền truy cập.

Ứng dụng hỗ trợ chuẩn bị và xuất tài liệu thi. Cung cấp bài kiểm tra trực tuyến, bài nộp của sinh viên và chấm điểm tự động vẫn nằm ngoài phạm vi của nó.

*[Chèn ảnh chụp màn hình của bài viết của học sinh và tài liệu trả lời được ủy quyền tại đây.]*

## 4. Những thách thức về kỹ thuật và sự đánh đổi trong thiết kế

**Giữ đầu ra AI dưới sự kiểm soát của con người**

Cấu trúc kiểm tra xác thực đầu ra, tính năng lọc trùng lặp tự động sẽ loại bỏ các câu hỏi lặp lại và xác minh câu trả lời độc lập tùy chọn cung cấp tín hiệu đánh giá bổ sung cho các loại câu hỏi được hỗ trợ.

Giáo viên phải đánh dấu các câu hỏi do AI tạo là đã được xem xét và người đánh giá độc lập sẽ phê duyệt chúng trước khi sử dụng trong các bài kiểm tra đã gửi. Các lớp này làm giảm việc sử dụng nội dung được tạo không được kiểm soát nhưng chúng không đảm bảo tính chính xác về mặt học thuật.

**Bảo đảm tính toàn vẹn của bài kiểm tra**

Phê duyệt câu hỏi, phê duyệt bài kiểm tra và xuất bản là các hoạt động riêng biệt. Việc yêu cầu các câu hỏi được phê duyệt trước khi nộp bài thi sẽ ngăn cản quyết định ở cấp độ bài thi bỏ qua việc xem xét câu hỏi.

Ảnh chụp nhanh bảo tồn nội dung chính xác đang được xem xét, trong khi quy tắc xuất bản xác định một phiên bản chính thức cho mỗi bài kiểm tra.

**Bảo vệ nội dung và câu trả lời riêng tư**

Quyền phụ thuộc vào vai trò, bộ phận, quyền sở hữu và trạng thái nội dung. API thực thi các điều kiện này cho từng hoạt động.

Việc xuất của sinh viên cũng áp dụng giảm thiểu dữ liệu: nó chỉ sao chép các trường được phép vào phần trình bày có thể in được, loại bỏ các câu trả lời khỏi tài liệu của sinh viên.

**Xử lý các lần thử lại không có nội dung trùng lặp**

Các tác vụ nền phải chấp nhận các thông báo lặp lại, lỗi dịch vụ tạm thời và việc thực thi bị gián đoạn. Xác nhận công việc, ràng buộc cơ sở dữ liệu, số lần thử có giới hạn và theo dõi lỗi phối hợp với nhau để duy trì khả năng phục hồi quá trình.

Các biện pháp bảo vệ này ngăn chặn việc thực thi lặp lại việc ghi cùng một kết quả hai lần. Tính năng lọc trùng lặp ở cấp độ nội dung sẽ loại bỏ riêng các câu hỏi lặp lại các câu hỏi khác trong nhóm đã tạo hoặc ngân hàng hiện có.

**Cân bằng quyền truy cập suy luận và vị trí dữ liệu**

Cấu hình suy luận Bedrock toàn cầu cung cấp tính linh hoạt trong định tuyến, do đó việc xử lý AI không bị giới hạn ở Singapore.

Giao diện giúp hiển thị sự đánh đổi này và cảnh báo giáo viên không nhập dữ liệu cá nhân hoặc tài liệu có bản quyền.

**Kiểm soát chi phí trong quá trình triển khai quy mô nhỏ**

Việc chia sẻ EC2 giữa API và nhân viên giúp giảm chi phí cơ sở hạ tầng nhưng tạo ra ranh giới lỗi và tài nguyên dùng chung. RDS đơn AZ cũng hạn chế tính khả dụng.

API hạn chế các yêu cầu tạo hàng ngày và các câu hỏi cho mỗi yêu cầu. Nhân viên kiểm tra mức trần mã thông báo trước mỗi cuộc gọi mô hình, bao gồm các cuộc gọi bổ sung để sửa chữa hoặc xác minh câu trả lời. AWS Budgets cung cấp thông báo chi tiêu; nó không tự động dừng dịch vụ.

## 5. Những bài học quan trọng dành cho nhà phát triển ứng dụng và đám mây

AI Exam Maker minh họa một số bài học thực tế:

1. **Việc tạo ra AI cần một quy trình làm việc có trách nhiệm.** Việc soạn thảo, đánh giá của giáo viên, phê duyệt độc lập, lập phiên bản và xuất bản đều phục vụ một mục đích khác nhau.

2. **Xử lý không đồng bộ yêu cầu các quy tắc khôi phục rõ ràng.** Hàng đợi tách biệt việc tạo ra khỏi các yêu cầu tương tác, trong khi việc phân phối và thử lại trùng lặp yêu cầu xử lý cẩn thận.

3. **Bảo mật bao gồm cả kiểm soát truy cập và xây dựng đầu ra.** Quyền ở cấp độ tài nguyên bảo vệ nội dung và việc xuất học sinh vào danh sách trắng sẽ ngăn các trường câu trả lời nhập vào bài viết của học sinh.

4. **Các lựa chọn cơ sở hạ tầng sẽ bộc lộ sự đánh đổi của chúng.** Việc triển khai trình diễn nhỏ có thể đơn giản hóa hoạt động và giảm chi phí trong khi chấp nhận các giới hạn về tính khả dụng và vị trí xử lý.

Dự án sử dụng cách tiếp cận nhiều lựa chọn trước tiên. Mô hình dữ liệu, xác thực và logic xuất của nó cũng hỗ trợ các câu hỏi đúng/sai, câu trả lời ngắn và bài luận. Xác minh câu trả lời AI độc lập có sẵn cho các câu hỏi trắc nghiệm, đúng/sai và trả lời ngắn; bài luận đòi hỏi sự đánh giá của con người.

Các tiện ích mở rộng trong tương lai bao gồm tạo tài liệu dựa trên cơ sở, tập hợp bài kiểm tra tự động từ bản thiết kế, nhiều biến thể bài kiểm tra và xuất DOCX. Thông qua dự án này, nhóm của chúng tôi đang khám phá cách AWS và AI tổng hợp có thể hỗ trợ luyện thi trong khi vẫn đảm bảo giáo viên chịu trách nhiệm về chất lượng học tập và các quyết định cuối cùng.

## Tài liệu tham khảo

- [Kho dự án Ngân hàng thi AI](https://github.com/flwndyy/new-ai-exam-maker.git)
- [Phân phối hàng đợi tiêu chuẩn Amazon SQS](https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/standard-queues.html)
- [Cảnh báo và hành động của Ngân sách AWS](https://docs.aws.amazon.com/cost-management/latest/userguide/create-cost-budget.html)
