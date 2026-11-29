---
title: "Xử lý không đồng bộ"
weight: 6
chapter: false
pre: "<b>5.6. </b>"

---

## Xử lý không đồng bộ

### Tại sao yêu cầu AI là một công việc

Việc tạo câu hỏi bằng Amazon Bedrock có thể mất nhiều thời gian hơn yêu cầu tương tác và có thể tạm thời không thành công. API được thiết kế để kiểm tra sự cho phép và hạn ngạch của giáo viên, tạo `AIGenerationJob` trong PostgreSQL và gửi ID công việc của nó tới hàng đợi tiêu chuẩn Amazon SQS. Giao diện người dùng thăm dò điểm cuối trạng thái công việc và hiển thị `Queued`, `Running`, `Succeeded`, hoặc `Failed`.

Nhân viên đọc hàng đợi, xác nhận công việc, gọi Bedrock, xác thực cấu trúc được trả về và lưu trữ các câu hỏi dưới dạng **Bản nháp**. Kiểm tra cấu trúc có thể phát hiện các tùy chọn trả lời bị thiếu hoặc dữ liệu không đúng định dạng; họ không thể thiết lập tính đúng đắn trong học tập. Giáo viên phải xem xét các câu hỏi AI trước khi gửi chúng và một người được ủy quyền khác phải phê duyệt chúng.

### Phân phối và phục hồi trùng lặp

Hàng đợi tiêu chuẩn SQS có thể gửi cùng một tin nhắn nhiều lần. Do đó, thiết kế sử dụng ID công việc làm khóa tạm thời. Cập nhật cơ sở dữ liệu có điều kiện yêu cầu một công việc; một khóa duy nhất trên ID công việc và vị trí câu hỏi sẽ ngăn chặn các hàng câu hỏi trùng lặp. Viết câu hỏi và trạng thái thành công của công việc được cam kết trong một giao dịch. Nhân viên chỉ xóa tin nhắn SQS sau lần xác nhận đó.

Số lần thử lại bị giới hạn. Có thể thử lại thời gian chờ có thể phục hồi hoặc lỗi điều chỉnh; các tin nhắn vượt quá số lượng nhận được đã định cấu hình sẽ chuyển sang hàng đợi thư chết (DLQ). Kiểm tra định kỳ cũng phải tìm ra những việc làm bị mắc kẹt `Running` sau khi hợp đồng thuê của họ hết hạn và công việc còn lại `Queued` nếu enqueue thất bại. Đây là các biện pháp bảo vệ đã được lên kế hoạch, chứ không phải hành vi của người lao động được triển khai trong kho lưu trữ được xem xét.

### Các trường hợp xác minh

1. Gửi cùng một thông báo công việc hai lần và xác nhận chỉ lưu một bộ câu hỏi.
2. Dừng công nhân trước và sau khi xác nhận cơ sở dữ liệu; xác minh phục hồi an toàn.
3. Mô phỏng lỗi Bedrock có thể thử lại và phản hồi không hợp lệ vĩnh viễn.
4. Vượt quá hạn ngạch ứng dụng và xác nhận API từ chối yêu cầu trước khi xếp hàng.
5. Xác nhận bản nháp AI không thể được người tạo ra nó phê duyệt hoặc xuất bản mà không được xem xét.

Sử dụng bộ chuyển đổi Bedrock giả trong các thử nghiệm tự động. Ghi lại việc sử dụng mã thông báo cho mọi lệnh gọi mô hình, bao gồm cả số lần thử lại, vì các lệnh gọi lặp lại sẽ ảnh hưởng đến ngân sách demo.
