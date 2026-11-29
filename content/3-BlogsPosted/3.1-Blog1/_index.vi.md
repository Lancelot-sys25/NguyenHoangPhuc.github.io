---
title: "Blog 1: AWS Continuum về các lỗ hổng mã"
weight: 1
chapter: false
pre: "<b>3.1. </b>"
---

# AWS Continuum: Từ phát hiện lỗ hổng đến các bản sửa lỗi được đề xuất

## Thông tin bài viết

- **Chủ đề:** AWS Continuum về các lỗ hổng mã.
- **Thông báo về tính khả dụng rộng rãi của AWS:** Ngày 22 tháng 10 năm 2026.
- **Bài viết tham khảo:** [Blog tin tức AWS – AWS Continuum dành cho các lỗ hổng mã hiện đã có sẵn rộng rãi](https://aws.amazon.com/blogs/aws/aws-continuum-for-code-vulnerabilities-is-now-generally-available/).
- **Bài đăng cộng đồng:** [Nhóm nghiên cứu AWS trên Facebook](https://www.facebook.com/groups/awsstudygroupfcj/posts/2319591015472524/).

## Tại sao cần có một cách xử lý lỗ hổng khác?

Các công cụ mã hóa AI giúp nhóm phát triển làm việc nhanh hơn nhưng cũng tăng số lượng mã cần kiểm tra. Đồng thời, các công cụ quét bảo mật có thể trả về nhiều phát hiện. Vấn đề là nhãn **Nghiêm trọng** không trả lời được câu hỏi quan trọng nhất: lỗ hổng có thể bị khai thác trong môi trường đang chạy không?

Ví dụ: một lỗi nghiêm trọng trong một công cụ nội bộ không kết nối với Internet có thể ít nghiêm trọng hơn lỗi được xếp loại **Trung bình** trên API công khai liên quan đến dữ liệu thanh toán. Nếu chỉ nhìn vào mức độ nghiêm trọng của từng dòng cảnh báo, đội ngũ bảo mật và nhóm phát triển sẽ mất nhiều thời gian để tìm hiểu đường dẫn truy cập, các tài nguyên bị ảnh hưởng và thứ tự cần khắc phục.

Vào ngày 22 tháng 10 năm 2026, AWS đã công bố cung cấp rộng rãi **AWS Continuum dành cho các lỗ hổng mã**. Dịch vụ sử dụng ngữ cảnh từ mã nguồn và môi trường AWS để đánh giá các phát hiện bảo mật, sau đó đề xuất các bản sửa lỗi dưới dạng bản vá hoặc lấy yêu cầu để kỹ sư xem xét.

## AWS Continuum hoạt động như thế nào?

Theo [Thông báo của AWS](https://aws.amazon.com/blogs/aws/aws-continuum-for-code-vulnerabilities-is-now-generally-available/), quy trình làm việc có bốn bước chính:

1. **Kết nối nguồn mã.** Nhóm kết nối GitHub hoặc bộ chứa Amazon S3, tạo môi trường và chọn lịch quét.
2. **Thêm bối cảnh cơ sở hạ tầng.** Trình thu thập AWS Continuum tùy chọn thu thập cấu hình mạng và tài nguyên từ tài khoản và Khu vực nơi ứng dụng chạy. Điều này giúp dịch vụ xác định liệu thành phần dễ bị tấn công có thể truy cập được hay không và nó có thể ảnh hưởng đến hệ thống quan trọng nào.
3. **Xác thực và ưu tiên các phát hiện.** Continuum so sánh mã với bối cảnh môi trường để đánh giá khả năng khai thác, đường dẫn tấn công và tác động tiềm tàng. Một số phát hiện được chứng minh thông qua phân tích tĩnh. Khi một lỗ hổng có thể được tái tạo, dịch vụ sẽ chạy nó trong một hộp cát biệt lập và đính kèm bằng chứng.
4. **Đề xuất cách khắc phục.** Continuum có thể chuẩn bị bản vá mã, nâng cấp phần phụ thuộc hoặc thay đổi cấu hình và phân phối dưới dạng yêu cầu kéo. Một kỹ sư vẫn xem xét phần giải thích và sự khác biệt trước khi quyết định có nên hợp nhất nó hay không.

Điểm tôi thấy hữu ích là Continuum không chỉ nói *“có lỗi ở dòng này”*. Báo cáo cũng giải thích lý do tại sao lỗi lại được ưu tiên, đường dẫn tấn công có thể đi đến đâu và việc sửa lỗi sẽ tác động đến những phần nào của hệ thống. Collector giúp đánh giá môi trường AWS chặt chẽ hơn, tuy nhiên đây là thành phần **tùy chọn** chứ không phải là điều kiện bắt buộc để tạo môi trường.

## Xem thông tin trong Bảng điều khiển AWS

Trang **Tổng quan** thu thập trạng thái tích hợp mã, môi trường và bộ sưu tập. Nhờ đó, người dùng có thể kiểm tra nguồn mã nào được kết nối và môi trường nào đang được giám sát.

![Trang Tổng quan về AWS Continuum hiển thị tích hợp mã, môi trường và bộ thu thập](/images/3-blogsposted/continuum/continuum-overview.png)

*Hình 1. Trang tổng quan về AWS Continuum. Hình ảnh minh họa từ bài viết tham khảo.*

Trong mỗi môi trường, tab **Vấn đề** hiển thị các vấn đề đã được Continuum đánh giá và ưu tiên. Tab **Phát hiện** chứa các phát hiện ban đầu từ quá trình quét. Sự tách biệt này giúp người đọc chuyển từ danh sách các vấn đề cần giải quyết sang bằng chứng ban đầu khi xem xét sâu hơn.

![Danh sách sự cố trong môi trường AWS Continuum](/images/3-blogsposted/continuum/continuum-issues.png)

*Hình 2. Danh sách các vấn đề trong một môi trường. Hình ảnh minh họa từ bài viết tham khảo.*

Khi một vấn đề được mở ra, **Đánh giá rủi ro** sẽ hiển thị khả năng khai thác, khả năng xảy ra và tác động. Trong ví dụ của AWS, sự cố được đánh dấu **Có thể khai thác** với mức bằng chứng là **Đã được chứng minh tĩnh**. Điều sau có nghĩa là phân tích mã nguồn hỗ trợ cho kết luận; điều đó không có nghĩa là một cuộc khai thác đã được chạy trong hộp cát. Đối với các lỗ hổng có thể tái tạo, Continuum cũng có thể cung cấp bằng chứng về mã khái niệm và các bước tái tạo.

![Báo cáo đánh giá rủi ro và đề xuất sửa lỗi trong AWS Continuum](/images/3-blogsposted/continuum/continuum-risk-assessment.png)

*Hình 3. Báo cáo rủi ro kèm theo bằng chứng và tình trạng khắc phục. Hình ảnh minh họa từ bài viết tham khảo.*

Trong **Khắc phục**, các kỹ sư có thể kiểm tra bản vá và mở yêu cầu kéo GitHub của nó. Mô tả yêu cầu kéo bao gồm đánh giá rủi ro, bản tóm tắt cách khắc phục và bằng chứng hỗ trợ. **Đã gửi** có nghĩa là bản sửa lỗi được đề xuất đã được gửi; vấn đề không được giải quyết cho đến khi nhóm xem xét, hợp nhất và triển khai thay đổi.

![Bản vá do AWS Continuum đề xuất để nhà phát triển đánh giá](/images/3-blogsposted/continuum/continuum-pr-github.png)

*Hình 4. Chi tiết bản vá được gửi đến quá trình xem xét. Hình ảnh minh họa từ bài viết tham khảo.*

## Những gì tôi đã học được

Đối với tôi, giá trị lớn nhất của AWS Continuum là đưa **ngữ cảnh** vào quy trình xử lý lỗ hổng. Một danh sách dài các cảnh báo sẽ hữu ích hơn khi mỗi vấn đề đi kèm với câu trả lời về khả năng được truy cập, các nguồn lực liên quan và phạm vi tác động. Điều đó giúp các nhóm ưu tiên sửa lỗi theo rủi ro thực tế thay vì chỉ dựa vào nhãn mức độ nghiêm trọng.

Tôi cũng chú ý đến ranh giới giữa tự động hóa và trách nhiệm của con người. AI có thể hỗ trợ phân tích và phác thảo các bản sửa lỗi nhanh chóng, nhưng các kỹ sư vẫn phải xem những điểm khác biệt, chạy thử nghiệm thích hợp và đánh giá tác động trước khi hợp nhất. Yêu cầu kéo được tạo tự động là điểm bắt đầu của quá trình sửa lỗi, không phải là bằng chứng cho thấy hệ thống an toàn.

## Bản tóm tắt

AWS Continuum dành cho các lỗ hổng mã kết nối mã nguồn với bối cảnh AWS để xác định các vấn đề cần ưu tiên, cung cấp bằng chứng và đề xuất các bản vá trong quy trình làm việc quen thuộc của nhóm phát triển. Qua bài viết này, tôi hiểu rõ hơn về cách một công cụ bảo mật có thể hỗ trợ từ khâu phát hiện đến khâu sửa lỗi, trong khi quyết định cuối cùng vẫn thuộc về người chịu trách nhiệm về hệ thống.
