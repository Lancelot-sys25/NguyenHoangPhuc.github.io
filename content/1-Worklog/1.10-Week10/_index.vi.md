---
title: "Nhật ký công việc tuần 10"
weight: 10
chapter: false
pre: "<b>1.10. </b>"
---

**Thời gian:** 16/11/2026 – 22/11/2026

**Trọng tâm:** Tìm hiểu về Định mức dịch vụ AWS và quy trình yêu cầu tăng định mức cho Phiên bản dùng ngay EC2.


## Mục tiêu tuần 10

- Xác định hạn mức chính xác của dịch vụ EC2 và Khu vực sẽ sử dụng.
- Hiểu cách nhập giá trị tăng hạn ngạch và kiểm tra tính hợp lệ của biểu mẫu.
- Theo dõi lịch sử yêu cầu, trạng thái trường hợp hỗ trợ và thông báo phê duyệt.
- Phân biệt giữa các giá trị được yêu cầu, giới hạn được phê duyệt và giới hạn hiệu quả.

### Nhiệm vụ cần thực hiện trong tuần này

| Thứ hai | Công việc | Ngày bắt đầu | Ngày hoàn thành | Nguồn tài liệu |
|---|---|---|---|---|
| 4 | Thực hành Hạn ngạch dịch vụ AWS: kiểm tra hạn ngạch Spot EC2, thử nhập giá trị tăng lên, theo dõi yêu cầu tới `64` và so sánh phản hồi của AWS Support. | Ngày 18 tháng 11 năm 2026 | Ngày 20 tháng 11 năm 2026 | [tăng hạn ngạch](https://000063.awsfcaj.com/)|

## Phòng thí nghiệm Định mức dịch vụ AWS

Trong phòng thí nghiệm, tôi đã sử dụng Định mức dịch vụ để xem giới hạn ở cấp tài khoản và Khu vực, sau đó theo dõi các yêu cầu tăng giới hạn đó. Phần quan trọng nhất là chọn đúng hạn ngạch trước khi gửi: tên hạn ngạch, đơn vị giới hạn và Khu vực đều xác định những tài nguyên mà yêu cầu sẽ tác động. Tôi đã ghi lại kết quả của từng màn hình riêng biệt vì biểu mẫu nhận giá trị, đóng trường hợp hỗ trợ và phê duyệt AWS là các trạng thái khác nhau.

### 1. Xác định hạn ngạch Spot EC2 cần điều chỉnh

Từ **Hạn ngạch dịch vụ → Dịch vụ AWS → Đám mây điện toán đàn hồi Amazon (Amazon EC2)**, tôi đã mở hạn ngạch **Tất cả các yêu cầu phiên bản Spot tiêu chuẩn (A, C, D, H, I, M, R, T, Z)** trong Khu vực `us-east-1` (Miền Đông Hoa Kỳ, Bắc Virginia). Mô tả trong biểu mẫu chỉ ra rằng hạn mức này giới hạn **số lượng vCPU tối đa** của các yêu cầu hoặc Tiêu chuẩn phiên bản Spot thuộc các dòng được liệt kê trong một Khu vực. Do đó, số hạn ngạch không phải là số lượng phiên bản; một máy có nhiều vCPU sẽ sử dụng nhiều đơn vị trong giới hạn đó.

Hình ảnh biểu mẫu cho thấy phạm vi yêu cầu là tài khoản AWS đang sử dụng và Khu vực `us-east-1`. Vui lòng kiểm tra lại hai trường này trước khi xử lý vì tên hạn ngạch giống nhau có thể xuất hiện ở các Khu vực khác nhau. Nếu chọn sai Khu vực, việc tăng giới hạn sẽ không giải quyết được nhu cầu chạy Phiên bản Spot ở Khu vực dự kiến. Bài tập này chỉ hiển thị yêu cầu về hạn ngạch EC2 Spot đã chọn chứ không hiển thị yêu cầu tăng giới hạn cho tất cả các loại EC2 hoặc toàn bộ Khu vực.

Trên trang chi tiết, phần biểu mẫu cũng hiển thị `0` sử dụng tại thời điểm chụp. Tôi hiểu rằng đây là dữ liệu của màn hình đang xem chứ không phải để kết luận tài khoản chưa từng sử dụng Spot hay mức độ sử dụng sẽ luôn bằng `0`. Khi chuẩn bị tăng hạn ngạch thực tế, bạn sẽ so sánh giới hạn hiện tại với nhu cầu vCPU dự kiến ​​và chỉ yêu cầu những gì cần thiết, thay vì sử dụng số lượng máy làm đơn vị tính toán.

### 2. Kiểm tra mẫu đơn yêu cầu tăng hạn mức

Mở **Yêu cầu tăng hạn ngạch** để nhập giới hạn mới. Trong hình ảnh hộp **Tăng giá trị hạn ngạch** có giá trị `32` và Bảng điều khiển báo lỗi: giá trị phải lớn hơn hạn mức hiện tại của `32`. Điểm khó hiểu ở đây là biểu mẫu yêu cầu **tổng giới hạn mong muốn** chứ không phải số lượng đơn vị bạn muốn thêm. Nhập lại `32` không thực hiện thay đổi nào nên không thể gửi yêu cầu tăng giá với giá trị đó.

![Giá trị báo cáo biểu mẫu 32 không hợp lệ](/images/1-worklog/week10/quota-validation-redacted.png)

*Hình 1. Hạn ngạch dịch vụ yêu cầu giá trị mới phải lớn hơn giới hạn hiện tại `32`.*

Thông báo kiểm tra xác thực giúp bạn xác nhận mức độ đang được áp dụng khi mở biểu mẫu là `32`. Sau đó, lịch sử Định mức dịch vụ sẽ ghi lại một yêu cầu có **Giá trị hạn ngạch được yêu cầu = 64** cho cùng hạn ngạch EC2 Spot này. Bộ ảnh không chứa thời điểm ô nhập liệu được chỉnh sửa thành `64` và nút **Yêu cầu** đã được nhấn nhưng hàng lịch sử cho thấy rằng yêu cầu về giá trị `64` đã được hệ thống công nhận. Tôi tách hai phần bằng chứng này ra để không làm sai lệch ý nghĩa của `32` màn hình lỗi như một yêu cầu được gửi thành công.

Chú thích biểu mẫu nêu rõ rằng một số yêu cầu nhỏ có thể được phê duyệt tự động, trong khi các yêu cầu lớn hơn có thể được chuyển đến AWS Support. Vì vậy, sau khi gửi yêu cầu, tôi không coi thao tác nhấn nút là kết quả cuối cùng. Bạn cần theo dõi lịch sử hoặc trường hợp hỗ trợ cho đến khi có kết luận rõ ràng, sau đó kiểm tra lại giá trị đã áp dụng trong Console.

### 3. Theo dõi lịch sử yêu cầu trên Service Quotas

Trên bảng thông tin Định mức dịch vụ, phần **Yêu cầu tăng hạn ngạch gần đây** hiển thị một hàng cho dịch vụ Amazon EC2 và hạn mức **Tất cả các yêu cầu phiên bản Spot tiêu chuẩn (A, C, D, H, I, M, R, T, Z)**. Hàng này ghi lại loại yêu cầu là **Người dùng**, giá trị yêu cầu là `64`, trạng thái là **Đã đóng trường hợp**, ngày yêu cầu và ngày cập nhật lần cuối là **Ngày 21 tháng 10 năm 2026**. Đây là nơi tôi xác minh rằng yêu cầu đã được ghi lại cho đúng dịch vụ và đúng hạn ngạch.

![Lịch sử yêu cầu hạn ngạch 64 trên trang tổng quan](/images/1-worklog/week10/quota-request-history-redacted.png)

*Hình 2. Trang tổng quan ghi lại yêu cầu tăng hạn ngạch Spot EC2 lên `64` và trường hợp hỗ trợ đã đóng.*

Trạng thái **Đã đóng trường hợp** chỉ cho biết trường hợp hỗ trợ đã kết thúc; Nếu chỉ nhìn vào hàng lịch sử, tôi không thể kết luận liệu AWS đã phê duyệt hay từ chối nó. Vì vậy, tôi đã mở phản hồi của AWS Support để đọc quyết định. Việc kiểm tra này cũng giúp tránh nhầm lẫn giữa **giá trị được yêu cầu** và **giá trị được áp dụng**: `64` trong bảng là giá trị được yêu cầu và giới hạn áp dụng cần được xác nhận trên trang hạn ngạch sau khi xử lý.

Trang tổng quan trong hình ảnh có một số hộp khác có nội dung **Đang tải tài nguyên**. Tôi không sử dụng các ô đó để đưa ra kết luận về việc sử dụng hạn ngạch hoặc mức giới hạn hiện tại. Đối với bài viết này, bằng chứng chắc chắn trên trang tổng quan là hàng lịch sử yêu cầu và trạng thái trường hợp.

### 4. Điều chỉnh các phản hồi của AWS Support

Trong Trung tâm hỗ trợ, AWS đã gửi phản hồi vào **ngày 21 tháng 10 năm 2026 lúc 15:49:28 GMT+07:00**. Nội dung xác nhận yêu cầu tăng hạn ngạch đã được **phê duyệt** cho Khu vực Miền Đông Hoa Kỳ (Bắc Virginia), với **Giới hạn mới = 64**. Phản hồi cũng nêu rõ rằng giới hạn mới sẽ có hiệu lực trong khoảng **30 phút** và có thể được xem xét trên Bảng điều khiển hạn ngạch dịch vụ. Bạn sử dụng thông báo này để xác định kết quả của vụ việc, thay vì chỉ suy ra sự chấp thuận từ trạng thái **Đã đóng vụ việc**.

![Hỗ trợ AWS xác nhận phê duyệt hạn chế 64](/images/1-worklog/week10/quota-support-approval-redacted.png)

*Hình 3. AWS Support thông báo phê duyệt hạn ngạch Spot EC2 với giới hạn mới `64`.*

Email trong bộ ảnh có nội dung phê duyệt tương tự nhưng trong ảnh còn hiển thị giao diện hộp thư và link riêng của trường hợp hỗ trợ. Tôi đã chọn ảnh Trung tâm hỗ trợ làm bằng chứng công khai vì thông tin phê duyệt, Khu vực và số `64` rõ ràng hơn. Ảnh đã được cắt tên tài khoản trên thanh điều hướng; Nội dung chính của câu trả lời vẫn được giữ nguyên để người đọc có thể kiểm tra kết luận.

Vì thông báo cho biết giới hạn mới cần có thời gian để có hiệu lực nên tôi không kết luận rằng `64` xuất hiện ngay lập tức trên mọi màn hình. Bộ hình ảnh không có trang chi tiết hạn ngạch sau 30 phút hiển thị **Giá trị hạn ngạch được áp dụng = 64**. Nếu tôi tiếp tục thử nghiệm, tôi sẽ mở lại hạn ngạch chính xác tại `us-east-1`, kiểm tra giá trị áp dụng và chỉ sau đó thử khối lượng công việc Spot cần giới hạn mới. Lab không có hình ảnh nào đang chạy Phiên bản dùng ngay sử dụng hạn ngạch mới được phê duyệt.

### 5. Tóm tắt kết quả

Qua bài tập, tôi đã xác định được hạn ngạch Spot EC2 chính xác theo Khu vực, thấy biểu mẫu từ chối giá trị không lớn hơn giới hạn hiện tại, theo dõi `64` yêu cầu trong lịch sử và đọc phản hồi phê duyệt từ AWS Support. Ba hình ảnh được chọn tượng trưng cho ba cột mốc quan trọng nhất: **kiểm tra đầu vào**, **ghi lại yêu cầu** và **quyết định phê duyệt**.

Bài học chính là luôn đọc chính xác các đơn vị hạn ngạch và kiểm tra trạng thái từ nhiều nguồn. Với hạn ngạch này, giới hạn được tính theo vCPU chứ không phải số lượng máy. giá trị `64` trong hàng lịch sử là giá trị yêu cầu; Phản hồi hỗ trợ xác nhận giá trị được phê duyệt; và giá trị được áp dụng sau khi hết thời gian chờ cần phải được kiểm tra thêm. Phương pháp ghi chép này giúp báo cáo phản ánh chính xác bằng chứng mà không cần kết hợp các bước thành một kết luận vượt quá phạm vi ảnh chụp nhanh.

## Khó khăn và bài học

| Vấn đề | Cách xử lý hay bài học |
|---|---|
| Form báo lỗi khi nhập `32`. | Giá trị mới phải lớn hơn hạn ngạch hiện tại `32`; Hộp đầu vào là tổng giới hạn mong muốn. |
| Tên hạn ngạch có thể dễ dàng được hiểu là số lượng Phiên bản Spot. | Đọc mô tả: giới hạn này dựa trên tổng vCPU của nhóm Phiên bản tiêu chuẩn Spot trong một Khu vực. |
| Trang tổng quan cho biết **Trường hợp đã đóng** nhưng không nêu quyết định ngay lập tức trong hàng lịch sử. | Mở Trung tâm hỗ trợ để đọc `64` phản hồi xác nhận phê duyệt. |
| Giá trị được phê duyệt có thể không có hiệu lực ngay lập tức. | Đợi thông báo AWS rồi kiểm tra **Giá trị hạn ngạch được áp dụng** ở đúng Khu vực. |
| Ảnh gốc hiển thị tên tài khoản hoặc liên kết trường hợp cá nhân. | Chọn một bức ảnh bao gồm tên tài khoản của bạn và chỉ đăng những thông tin cần thiết để chứng minh kết quả của bạn. |

## Kế hoạch tuần 11

- Mở lại hạn ngạch Spot EC2 tại `us-east-1` để xác nhận giới hạn sau phê duyệt và so sánh với `64` giá trị trong phản hồi Hỗ trợ.
- Tiếp tục theo dõi nhu cầu vCPU của các phòng thí nghiệm, chỉ định Khu vực và đơn vị của từng hạn ngạch trước khi tạo yêu cầu bổ sung.
