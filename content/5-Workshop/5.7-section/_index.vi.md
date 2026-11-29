---
title: "CDN và bảo mật"
weight: 7
chapter: false
pre: "<b>5.7. </b>"

---

## CDN và bảo mật

### Định tuyến giao diện người dùng và API

Quá trình xuất tĩnh Next.js theo kế hoạch sẽ được lưu trữ trong **nhóm S3 riêng tư**. CloudFront sử dụng kiểm soát truy cập gốc (OAC) để đọc nó. Nội dung tĩnh có thể được lưu vào bộ nhớ đệm; HTML cần thời gian tồn tại của bộ nhớ đệm ngắn hơn hoặc bị vô hiệu hóa khi triển khai. Xuất tĩnh không thể dựa vào máy chủ Next.js cho Hành động máy chủ, phần mềm trung gian hoặc kết xuất phía máy chủ, vì vậy dữ liệu ứng dụng đến từ API .NET.

Một hành vi CloudFront riêng biệt dành cho `/api/*` chuyển tiếp yêu cầu tới Nginx trên EC2 qua HTTPS và sử dụng chính sách tắt bộ nhớ đệm. Tên máy chủ gốc và chứng chỉ phải khớp. Bối cảnh dự án đề xuất giới hạn cổng EC2 443 đối với danh sách tiền tố được quản lý đối diện với nguồn gốc của CloudFront và kiểm tra tiêu đề nguồn gốc tùy chỉnh bí mật trong Nginx. Điều này làm giảm quyền truy cập gốc trực tiếp, nhưng phương thức gia hạn chứng chỉ và tên miền chính xác vẫn cần xác nhận của nhóm.

### Truy cập danh tính và dữ liệu

Amazon Cognito được lên kế hoạch đăng nhập bằng Mã ủy quyền và PKCE. API xác thực mã thông báo và tra cứu người dùng trong PostgreSQL, đây vẫn là nguồn thông tin chính xác về vai trò, bộ phận và trạng thái hoạt động. Việc ủy ​​quyền phải xem xét quyền sở hữu và trạng thái nội dung cũng như vai trò. Trưởng bộ phận không thể phê duyệt câu hỏi hoặc bài kiểm tra của chính mình; nếu không có đầu nào khác, thiết kế sẽ cho phép quản trị viên xem xét.

Bài thi của học sinh phải loại trừ đáp án và giải thích. Việc xuất khóa trả lời yêu cầu kiểm tra quyền chặt chẽ hơn. Các phiên bản bài kiểm tra đã gửi sử dụng ảnh chụp nhanh nên những chỉnh sửa sau này đối với câu hỏi nguồn không thể thay đổi bài kiểm tra đã được phê duyệt.

**Kiểm tra bảo mật:** kiểm tra mã thông báo bị thiếu và hết hạn, quyền truy cập giữa các bộ phận, tự phê duyệt, yêu cầu nguồn gốc API trực tiếp, phản hồi API riêng tư được lưu trong bộ nhớ đệm và rò rỉ khóa trả lời. Giữ dữ liệu thực của giáo viên, tài liệu có bản quyền, bí mật, số nhận dạng tài khoản và địa chỉ gốc khỏi ảnh chụp màn hình công khai.
