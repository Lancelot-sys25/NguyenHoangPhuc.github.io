---
title: "Blog 3"
weight: 3
chapter: false
pre: "<b>3.3. </b>"
---

## Ngân hàng đề thi AI: Ngân hàng câu hỏi thông minh của Nhóm AWS Hello World

Trong quá trình học, chúng tôi nhận ra rằng việc chuẩn bị một bài kiểm tra không chỉ bao gồm việc chọn đủ câu hỏi. Các câu hỏi phải phù hợp với chủ đề, có độ khó phù hợp, có câu trả lời đúng và đáp ứng đề cương bài thi. Khi các câu hỏi nằm rải rác trên các tập tin, việc tìm kiếm và xem xét chúng trở nên khó khăn.

Để giải quyết vấn đề này, nhóm **AWS Hello World** đã chọn phát triển [Ngân hàng đề thi AI](https://github.com/Hungle2910/ai-exam-bank) trong chương trình Thực tập AWS FCAJ 2026. Chúng tôi muốn quản lý các câu hỏi ở một nơi, tập hợp các bài kiểm tra theo một kế hoạch chi tiết xác định và sử dụng AI để hỗ trợ soạn thảo. Chuyên gia về chủ đề vẫn quyết định những câu hỏi nào được chấp thuận sử dụng.

![Luồng khái niệm Ngân hàng đề thi AI](/images/3-blogsposted/ai-exam-bank-flow.svg)

*Sơ đồ hiển thị quy trình làm việc theo kế hoạch, không phải giao diện thành phẩm.*

### 1. Bắt đầu với ngân hàng câu hỏi có thể quản lý lâu dài

Trong phần ngân hàng câu hỏi, nhóm dự định lưu lại nội dung, đáp án và các thông tin phân loại như chủ đề, chủ đề, độ khó. Người dùng có thể tìm kiếm, lọc và chọn lại câu hỏi phù hợp thay vì phải tìm kiếm từng file tài liệu. Nhóm cũng có kế hoạch hỗ trợ nhập câu hỏi từ CSV và chỉ định dòng dữ liệu nào cần chỉnh sửa.

Một yêu cầu mà chúng tôi đặc biệt quan tâm là **lịch sử phiên bản**. Khi câu hỏi đã duyệt cần chỉnh sửa, hệ thống sẽ tạo bản mới để kiểm tra lại, thay vì âm thầm thay đổi nội dung cũ. Nhờ đó, nhóm có thể biết bài kiểm tra được sử dụng phiên bản câu hỏi nào và giữ nguyên nội dung của các câu hỏi cuối cùng.

### 2. Tập hợp các bài kiểm tra từ bản thiết kế

Tác giả bài thi nêu rõ mỗi chủ đề cần bao nhiêu câu hỏi, độ khó và tổng điểm. Hệ thống sử dụng **bản kế hoạch bài thi** này để chọn câu hỏi. Chỉ những câu hỏi được phê duyệt mới có thể xuất hiện trong bài kiểm tra cuối kỳ.

Nếu ngân hàng câu hỏi không thể điền được một phần của bản thiết kế, hệ thống sẽ cho biết chính xác phần nào còn thiếu. Điều đó hữu ích hơn việc tạo ra một bài kiểm tra có vẻ hoàn chỉnh nhưng lại không đáp ứng được yêu cầu. Sau khi được xem xét và hoàn thiện, bài kiểm tra sẽ giữ lại phiên bản chính xác của các câu hỏi.

### 3. AI soạn thảo câu hỏi; mọi người xem xét chúng

Để hỗ trợ các phần ngân hàng câu hỏi còn thiếu, nhóm dự định sử dụng kỹ thuật **Amazon Bedrock** kết hợp với **RAG**. Hệ thống sẽ tìm những thông tin liên quan trong các tài liệu được phép sử dụng, sau đó sử dụng thông tin đó để gợi ý những câu hỏi mới. Bản thảo cần phải có nguồn để người phản biện có thể so sánh chứ không phải chỉ nhận câu hỏi mà không biết căn cứ vào tài liệu nào.

Chúng tôi xác định AI là một công cụ hỗ trợ chứ không phải là người phê duyệt nội dung. Các câu hỏi mới tạo sẽ ở trạng thái nháp. Người có thẩm quyền phải đọc, kiểm tra các câu trả lời và quyết định phê duyệt hay từ chối. Quá trình này giúp tận dụng tốc độ của AI mà vẫn giữ được trách nhiệm về chất lượng học thuật ở con người.

### 4. Xây dựng hệ thống có thể vận hành và giám sát

Bên cạnh các tính năng hướng tới giáo viên, nhóm cần có nền tảng kỹ thuật đáng tin cậy. Thiết kế hiện tại sử dụng chương trình phụ trợ **.NET** và các dịch vụ AWS bao gồm **Amazon S3**, **Amazon Bedrock**, **Amazon CloudWatch** và **Amazon SNS** để lưu trữ, AI, giám sát và thông báo khi thích hợp. Kiểm soát quyền truy cập, bảo vệ dữ liệu và quy trình kiểm tra để phê duyệt câu hỏi cũng là những yêu cầu quan trọng.

Tôi chịu trách nhiệm về **các công việc nền tảng, độ tin cậy và giám sát**. Yêu cầu tạo câu hỏi có thể mất thời gian hoặc không thực hiện được giữa chừng. Người dùng cần xem liệu công việc đang được xếp hàng, đang chạy, hoàn thành hay không thành công, trong khi nhóm cần nhật ký và số liệu để điều tra vấn đề. Tôi muốn việc thử lại được an toàn và tránh các câu hỏi trùng lặp.

### 5. Hiện trạng dự án

Nhóm đã xác định phạm vi, phân chia trách nhiệm giữa năm thành viên, chuẩn bị tài liệu thiết kế và lập kế hoạch công việc trên GitHub. **Ngân hàng thi AI vẫn đang trong giai đoạn phát triển nền tảng.** Các tính năng ứng dụng, cơ sở hạ tầng AWS và thử nghiệm toàn diện đang được xây dựng theo từng giai đoạn. Các tính năng được mô tả ở đây là mục tiêu của chúng tôi chứ không phải tuyên bố rằng sản phẩm đã hoàn thiện.

Điều tôi thấy thú vị nhất ở dự án là các phần phải được phối hợp chặt chẽ với nhau: các câu hỏi do AI gợi ý cần có nguồn và phiên bản rõ ràng, được phê duyệt; Các câu hỏi thi cần phải đúng ma trận; Công việc xử lý phải có trạng thái và có thể theo dõi được. Khi mỗi phần được hoàn thiện và kết nối với nhau, chúng tôi hy vọng AI Exam Bank sẽ giúp việc ôn thi thuận tiện hơn mà vẫn đảm bảo khả năng kiểm tra nội dung.

### Bản tóm tắt

Với AI Exam Bank, nhóm AWS Hello World muốn giải quyết một nhiệm vụ quen thuộc trong giáo dục bằng cách kết hợp quản lý, kiểm duyệt dữ liệu và hỗ trợ AI. Đây cũng là cơ hội để chúng ta thực hành xây dựng sản phẩm theo nhóm: từ xác định yêu cầu, thiết kế kiến ​​trúc đến triển khai, thử nghiệm và vận hành trên AWS. Mình sẽ tiếp tục cập nhật khi dự án có kết quả thực tế mới.
