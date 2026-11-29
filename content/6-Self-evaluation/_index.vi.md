---
title: "Tự đánh giá"
weight: 6
chapter: false
pre: "<b>6. </b>"
---

## Nhìn lại sự tiến bộ của tôi

Chương trình AWS FCAJ đã cho tôi cơ hội làm việc trực tiếp với các dịch vụ AWS: triển khai tài nguyên, đặt cấu hình và kiểm tra xem chúng có hoạt động như mong đợi hay không. Bây giờ tôi đã có được bức tranh rõ ràng hơn về cách các thành phần đám mây khớp với nhau. IAM kiểm soát quyền truy cập, kết nối mạng xác định cách các tài nguyên kết nối, điện toán và dịch vụ dữ liệu chạy ứng dụng, đồng thời nhật ký và số liệu giúp tôi hiểu điều gì xảy ra sau khi triển khai.

Nhật ký công việc của tôi bao gồm quản lý chi phí, IAM, VPC, EC2, S3, cơ sở dữ liệu, AWS CLI, Lambda, ElastiCache, Grafana và CloudWatch. Tôi cũng đã thực hành sử dụng thẻ, Nhóm tài nguyên và Hạn ngạch dịch vụ để sắp xếp tài nguyên và hiểu giới hạn tài khoản. Phần hữu ích nhất của mỗi phòng thí nghiệm là xem kết quả trong Bảng điều khiển hoặc thiết bị đầu cuối, sau đó xử lý mọi lỗi và so sánh kết quả với mục tiêu ban đầu của tôi.

## Những gì tôi đã làm tốt

### Thực hành và kiểm tra kết quả

Tôi đã cố gắng hoàn thành từng phòng thí nghiệm theo một trình tự đầy đủ thay vì dừng lại ngay khi tài nguyên được tạo. Sau khi định cấu hình thứ gì đó, tôi kiểm tra trạng thái của nó, đọc bất kỳ lỗi nào và kiểm tra đầu ra. Ví dụ: trong phòng thí nghiệm CloudWatch của tôi, tôi đã kiểm tra nhật ký ứng dụng trên EC2 rồi truy vấn dữ liệu tương tự trong CloudWatch Logs Insights. Đối với Định mức dịch vụ, tôi đã so sánh biểu mẫu yêu cầu, lịch sử yêu cầu và phản hồi của AWS Support trước khi mô tả kết quả.

Điều này dạy tôi rằng thông báo thành công không phải lúc nào cũng chứng tỏ toàn bộ quy trình làm việc đã hoàn tất. Việc tạo bộ lọc số liệu không chứng tỏ cảnh báo qua email đã được gửi. Yêu cầu hạn ngạch đã được phê duyệt vẫn cần kiểm tra tiếp theo để xác nhận giới hạn mới đã có hiệu lực.

### Sử dụng nhiều nguồn để khắc phục sự cố

Tôi đã sử dụng Bảng điều khiển AWS, AWS CLI, thiết bị đầu cuối Linux và tài liệu kỹ thuật để so sánh những gì mỗi công cụ hiển thị. Khi tải xuống S3 không thành công do không tìm thấy nhóm hoặc đối tượng, tôi đã kiểm tra đường dẫn và nguồn trước khi thử lại. Tôi trở nên cẩn thận hơn khi đọc thông báo lỗi thực tế thay vì thay đổi cài đặt một cách ngẫu nhiên.

Tôi cũng học cách chú ý đến Khu vực, tên tài nguyên, quyền và phạm vi thời gian. Việc chọn sai Khu vực có thể khiến một phiên bản dường như bị thiếu; việc chọn sai nhóm nhật ký hoặc khoảng thời gian có thể khiến truy vấn không trả về kết quả gì.

### Ghi lại những gì tôi đã học được

Viết nhật ký công việc hàng tuần đã giúp tôi biến mỗi bài tập thành một bản tường trình rõ ràng về mục tiêu, các bước, kết quả và bài học của nó. Tôi đã thực hành lựa chọn bằng chứng hữu ích, giải thích nội dung mà mỗi ảnh chụp màn hình hiển thị và tránh những tuyên bố mà bằng chứng đó không thể chứng minh được. Điều này cũng giúp tôi giải thích các khái niệm kỹ thuật bằng ngôn ngữ mà người khác có thể làm theo.

## Những gì tôi cần cải thiện

### Kết nối dịch vụ thành hệ thống hoàn chỉnh

Tôi đã thực hành nhiều dịch vụ riêng lẻ, nhưng tôi cần thêm kinh nghiệm thiết kế một đường dẫn hoàn chỉnh từ kết nối mạng và kiểm soát truy cập thông qua các ứng dụng, dữ liệu, giám sát và phục hồi. Tôi muốn có thể giải thích lý do tại sao tôi chọn một dịch vụ, những lựa chọn thay thế mà tôi đã cân nhắc, chi phí có thể là bao nhiêu và cách tôi sẽ kiểm tra dịch vụ đó theo yêu cầu thực tế.

### Khắc phục sự cố một cách có hệ thống hơn

Tôi có thể làm theo hướng dẫn trong phòng thí nghiệm và giải quyết các lỗi quen thuộc nhưng các vấn đề mới trên nhiều lớp vẫn khiến tôi mất nhiều thời gian hơn để chẩn đoán. Tôi dự định sử dụng một phương pháp nhất quán: xác nhận các triệu chứng, thu hẹp thành phần bị ảnh hưởng, kiểm tra nhật ký hoặc sự kiện, thực hiện một thay đổi nhỏ và kiểm tra lại. Đối với các phòng thí nghiệm mạng, tôi cần thực hành nhiều hơn với các quy tắc bảo mật, định tuyến và luồng gói trước khi thực hiện thay đổi cấu hình.

### Ghi lại bằng chứng gần hơn với công việc

Một số ảnh chụp màn hình được chụp vào một thời điểm khác với tuần mà tôi ghi lại sau đó. Điều đó khiến việc mô tả sự tiến bộ một cách chính xác trở nên khó khăn hơn. Tôi sẽ ghi lại ngày, Vùng, các lệnh hoặc cài đặt quan trọng và kết quả kiểm tra khi tôi làm việc. Tôi cũng sẽ tách biệt các nhiệm vụ đã hoàn thành khỏi những quan sát vẫn cần xác nhận.

## Kế hoạch phát triển của tôi

1. **Tìm hiểu thông qua quy trình làm việc hoàn chỉnh:** xây dựng một ứng dụng nhỏ và ánh xạ đường dẫn từ yêu cầu của người dùng đến ứng dụng, dữ liệu, nhật ký và cảnh báo trên AWS.
2. **Xác định các bước kiểm tra trước khi thay đổi cài đặt:** quyết định thành công sẽ như thế nào và cách phát hiện lỗi hoặc thiếu quyền.
3. **Cải thiện khả năng tự động hóa:** sử dụng CLI và các tệp cấu hình để giúp tái tạo môi trường phòng thí nghiệm dễ dàng hơn.
4. **Theo dõi chi phí và bảo mật:** xem xét Khu vực, hạn ngạch, tài nguyên đang chạy, quyền IAM và dữ liệu nhạy cảm trước khi kết thúc phòng thí nghiệm.
5. **Ghi chú tốt hơn:** cập nhật nhật ký công việc ngay sau mỗi bài tập và giải thích các giới hạn của bằng chứng.

## Đánh giá tổng thể

Tôi đã trở nên tự tin hơn khi sử dụng các dịch vụ AWS, đọc kết quả trong Bảng điều khiển và trình bày những gì mình đã làm. Tôi cũng sẵn sàng điều tra các lỗi và xác minh kết quả thay vì chỉ hoàn thành danh sách các bước. Hoàn thiện phòng thí nghiệm vẫn khác với việc thiết kế hoặc vận hành hệ thống sản xuất một cách độc lập, vì vậy tôi cần đào sâu các nguyên tắc cơ bản của mình và thực hành kết nối các dịch vụ trong các giải pháp lớn hơn.

Mục tiêu của tôi là chuyển từ **làm theo các bước** sang **hiểu lý do tại sao mỗi bước lại quan trọng, cách kiểm tra bước đó và cách giải thích các lựa chọn của tôi**. Tôi sẽ tiếp tục thực hành, ghi lại công việc của mình một cách trung thực và sử dụng phản hồi để cải thiện.
