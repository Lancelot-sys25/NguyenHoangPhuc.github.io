---
title: "Kiểm tra và vận hành"
weight: 9
chapter: false
pre: "<b>5.9. </b>"

---

## Kiểm tra và vận hành

### Kiểm tra dòng chảy lõi

Kịch bản end-to-end tối thiểu là: giáo viên đăng nhập → yêu cầu một câu hỏi AI → kiểm tra bản nháp → gửi nó → người được ủy quyền khác phê duyệt → giáo viên tập hợp và gửi phiên bản bài kiểm tra → trưởng khoa phê duyệt → quản trị viên xuất bản → người dùng được phép xuất riêng bài viết của học sinh và đáp án. Sử dụng các câu hỏi tổng hợp và người dùng làm bằng chứng công khai.

Các bài kiểm tra cũng phải chứng minh rằng giáo viên không thể xem bản thảo riêng của bộ phận khác, người đứng đầu không thể phê duyệt nội dung của chính họ, không thể gửi bài kiểm tra với các câu hỏi không được phê duyệt và đáp án không xuất hiện trong kết xuất của sinh viên. Đối với các phiên bản bài thi, hãy thay đổi câu hỏi nguồn sau khi gửi và xác nhận rằng ảnh chụp nhanh vẫn không thay đổi.

### Quan sát hệ thống

Thiết kế yêu cầu nhật ký CloudWatch có thời gian lưu giữ ngắn và cảnh báo về phản hồi API 5xx, nhịp tim của nhân viên, thông báo DLQ, thông báo hàng đợi cũ, công việc vượt quá hợp đồng thuê, tình trạng EC2 và áp lực kết nối hoặc lưu trữ RDS. Đây là **kiểm tra theo kế hoạch**. Trang tổng quan chỉ hữu ích sau khi từng chỉ số và cảnh báo đã được kiểm tra với một sự kiện đã biết.

Ngân sách AWS nên cảnh báo nhóm khi mức chi tiêu gần đến mức **tín dụng demo và phát triển 200 USD**. Ứng dụng phải thực thi riêng các giới hạn yêu cầu AI, số lượng câu hỏi và mã thông báo. Bối cảnh dự án chưa có bảng Công cụ tính giá AWS được xác minh, vì vậy hội thảo này không khẳng định rằng khoản tín dụng sẽ bao gồm một thời gian chạy cụ thể.

### Bằng chứng phục hồi

Bật sao lưu RDS, chụp ảnh nhanh trước khi thay đổi sơ đồ chính và thực hiện ít nhất một thử nghiệm khôi phục trước bản demo. Ghi lại thời điểm thực hiện sao lưu, dữ liệu nào được khôi phục và liệu ứng dụng có thể kết nối sau đó hay không. Thiết kế EC2 và Single-AZ RDS theo kế hoạch chấp nhận thời gian ngừng hoạt động ngắn trong quá trình khởi động lại; nó không phải là yêu cầu sản xuất có tính sẵn sàng cao.

**Kết quả hiện tại:** không có kết quả kiểm tra ứng dụng, cảnh báo AWS hoặc kết quả khôi phục nào có thể được xác minh từ kho lưu trữ được liên kết tại bản sửa đổi này. Thêm bằng chứng ghi ngày tháng vào đây khi các bước đó thực sự được thực hiện.
