---
title: "Sự kiện 3"
weight: 3
chapter: false
pre: "<b>4.3. </b>"
---

## Thông tin sự kiện

- **Tên sự kiện:** Trò chuyện bên lò sưởi với Tiến sĩ Werner Vogels: Nhà phát triển & Tòa nhà thời Phục hưng ở quy mô lớn.
- **Thời gian:** 9:00 – 10:30, ngày 02/10/2026.
- **Địa điểm:** Văn phòng AWS Việt Nam, tầng 26, tòa nhà Bitexco, 02 Hải Triều, Phường Sài Gòn, Thành phố Hồ Chí Minh.
- **Khách:** Tiến sĩ Werner Vogels, Phó Chủ tịch kiêm Giám đốc Công nghệ (CTO) của Amazon.com.
- **Vai trò:** Người tham dự.

## Mục đích của sự kiện

Cuộc trò chuyện bên lề đã mang đến cho cộng đồng AWS tại Việt Nam cơ hội được nghe Tiến sĩ Werner Vogels suy ngẫm về việc xây dựng hệ thống trên quy mô lớn. Ông thảo luận về kinh nghiệm của Amazon với cơ sở dữ liệu, độ trễ và khả năng phục hồi cũng như các kỹ năng mà các kỹ sư phần mềm cần có khi AI trở nên phổ biến hơn.

Tôi quan tâm nhất đến những câu chuyện đằng sau những quyết định về kiến ​​trúc. Khi tôi nghiên cứu một dịch vụ AWS, tôi thường thấy sản phẩm hoàn chỉnh. Cuộc trò chuyện này đã giúp tôi hiểu một số vấn đề vận hành dẫn đến những giải pháp đó.

## Chủ đề chính

### Từ nút cổ chai cơ sở dữ liệu đến DynamoDB

Tiến sĩ Werner Vogels kể lại khoảng thời gian Amazon gặp khó khăn khi hệ thống cơ sở dữ liệu dùng chung phải chịu lượng truy cập cực lớn. Một sự cố xảy ra trong mùa mua sắm cao điểm đã khiến nhóm phải xem lại cách họ sử dụng cơ sở dữ liệu quan hệ. Sau khi xem xét các mẫu truy cập, họ nhận thấy rằng hầu hết các yêu cầu chỉ là tìm hoặc lưu trữ dữ liệu theo khóa mà không cần đến các phép nối bảng phức tạp.

Tôi rút ra một bài học đơn giản: công nghệ quen thuộc không tự động là lựa chọn đúng đắn. Các mẫu truy cập, tải trọng và các yêu cầu vận hành sẽ hướng dẫn thiết kế. Công việc đó đã đóng góp cho Dynamo và sau này là Amazon DynamoDB.

### Độ trễ và khả năng phục hồi của hệ thống

Một ý tưởng khác khiến tôi chú ý là cách đo lường hiệu suất. Nếu bạn chỉ nhìn vào thời gian phản hồi trung bình hoặc trung bình, một hệ thống có thể trông khá tốt mặc dù nhiều người dùng vẫn phải chờ một thời gian dài. Vì vậy, khi phục vụ số lượng lớn người dùng, cần phải chú ý đến cả những yêu cầu chậm nhất, chẳng hạn như độ trễ ở phân vị **P99.9**.

Anh ấy cũng mô tả **GameDays**: các cuộc diễn tập trong đó một nhóm cố tình phá vỡ một phần cơ sở hạ tầng của mình để kiểm tra khả năng chuyển đổi dự phòng. Bài học còn vượt xa việc sống sót sau khi mất điện. Khi thành phần bị ảnh hưởng quay trở lại, nhóm phải khôi phục nó một cách an toàn và đối chiếu dữ liệu của nó. Lập kế hoạch phục hồi cũng cần bao gồm cả bước cuối cùng đó.

### Suy nghĩ về việc xây dựng sản phẩm và làm việc với AI

Cuộc trò chuyện cũng đề cập đến cách Amazon bắt đầu từ nhu cầu của khách hàng, thường được gọi là **Làm việc ngược**. Trước khi viết mã, nhóm cần trình bày rõ ràng vấn đề mà sản phẩm sẽ giải quyết và trả lời các câu hỏi mà khách hàng có thể gặp phải. Tôi thấy cách tiếp cận này gần giống với bài học từ các sự kiện trước: hiểu chính xác nhu cầu và sau đó quyết định sử dụng công nghệ nào.

Khi nói về Generative AI, Tiến sĩ Werner Vogels coi đây là công cụ có thể giúp các lập trình viên thử nghiệm ý tưởng và viết mã nhanh hơn. Tuy nhiên, người tạo ra sản phẩm vẫn phải kiểm tra mã, đánh giá kết quả và chịu trách nhiệm về các lỗi. Tôi cho rằng đây là một lời nhắc nhở rất thiết thực, bởi một đoạn mã do AI tạo ra có thể trông hợp lý nhưng có thể không đáp ứng được yêu cầu hoặc không an toàn khi đưa vào sử dụng.

### “Nhà phát triển thời Phục hưng”

Theo những gì được chia sẻ tại sự kiện, một lập trình viên cần luôn tò mò và sẵn sàng tìm hiểu công nghệ mới cũng như hiểu hệ thống mà họ đang tham gia xây dựng ở cấp độ rộng hơn công việc cá nhân của họ. Kỹ năng giao tiếp cũng rất quan trọng: cần hỏi để hiểu vấn đề thực sự của người dùng, sau đó giải thích giải pháp cho người khác hiểu.

Tôi đặc biệt nhớ ý tưởng **“Bạn sở hữu những gì bạn xây dựng”**. Dù sử dụng thư viện, dịch vụ Cloud hay công cụ AI để thực hiện mọi việc nhanh hơn, nhà phát triển vẫn phải chịu trách nhiệm về chất lượng sản phẩm. Bên cạnh kiến ​​thức chuyên sâu về một lĩnh vực, việc hiểu thêm về các phần liên quan như dữ liệu, mạng và cách ứng dụng phục vụ người dùng sẽ giúp phối hợp với nhóm tốt hơn.

### Gặp gỡ cộng đồng AWS Việt Nam

Bầu không khí cũng ở lại với tôi. Đại diện cộng đồng tặng Tiến sĩ Werner Vogels một bộ lọc cà phê phin Việt Nam và cà phê địa phương. Đó là khoảnh khắc ấm áp giữa vị khách và những người thợ xây, và tôi cảm thấy tự hào khi được thấy cộng đồng người Việt gặp gỡ và trao đổi ý kiến ​​với anh ấy.

## Kiến thức và bài học rút ra

Sau sự kiện này, tôi nhớ ba điều. Đầu tiên, việc lựa chọn kiến ​​trúc phải dựa trên nhu cầu và cách hệ thống sẽ thực sự được sử dụng. Thứ hai, việc kiểm tra một hệ thống không chỉ để xem nó có chạy bình thường hay không mà còn để kiểm tra hiệu năng khi chịu tải cao, khả năng chịu lỗi và cách khắc phục sau lỗi. Thứ ba, các công cụ mới có thể thay đổi cách làm việc, nhưng sự tò mò, khả năng giao tiếp và trách nhiệm của người kỹ sư vẫn rất quan trọng.

## Tôi sẽ áp dụng những gì đã học được như thế nào

Trong các bài tập AWS, tôi muốn kiểm tra độ trễ phần trăm trong CloudWatch thay vì chỉ kiểm tra xem hệ thống có phản hồi hay không. Khi một phòng thí nghiệm có nhiều thành phần, tôi sẽ hỏi điều gì sẽ xảy ra nếu một thành phần ngừng hoạt động và làm cách nào để khôi phục trạng thái của nó sau đó.

Khi sử dụng AI để hỗ trợ viết mã hoặc tài liệu, tôi sẽ kiểm tra kỹ kết quả trước khi áp dụng. Em cũng muốn rèn luyện cách diễn đạt rõ ràng vấn đề, lý do lựa chọn giải pháp và những hạn chế còn tồn tại. Đó là cách tôi rèn luyện cả tư duy hệ thống lẫn kỹ năng giao tiếp kỹ thuật mà buổi chia sẻ nhấn mạnh.

## Hình ảnh sự kiện

Dưới đây là một vài hình ảnh tôi chụp được trong buổi trò chuyện với Tiến sĩ Werner Vogels tại văn phòng AWS Việt Nam.

<div class="event-photo-gallery">
  <figure>
<img src="/images/4-eventparticipated/event3/fireside-chat.jpg" alt="Dr. Werner Vogels chats with the host" loading="lazy">
<figcaption>Hình 1. Tiến sĩ Werner Vogels chia sẻ trong cuộc trò chuyện bên lò sưởi.</figcaption>
  </figure>
  <figure>
<img src="/images/4-eventparticipated/event3/community-photo.jpg" alt="Group photo of Dr. Werner Vogels and the AWS Vietnam community" loading="lazy">
<figcaption>Hình 2. Chụp ảnh nhóm với Tiến sĩ Werner Vogels và cộng đồng AWS Việt Nam.</figcaption>
  </figure>
  <figure>
<img src="/images/4-eventparticipated/event3/group-selfie.jpg" alt="Group of attendees taking photos at AWS office" loading="lazy">
<figcaption>Hình 3. Chụp ảnh cùng người tham dự sau buổi nói chuyện.</figcaption>
  </figure>
</div>

## Bản tóm tắt

Cuộc gặp với Tiến sĩ Werner Vogels đã giúp tôi hiểu rằng nhiều dịch vụ AWS ra đời từ những vấn đề vận hành rất cụ thể. Các câu chuyện về DynamoDB, GameDays và đo độ trễ giúp kiến ​​thức kiến ​​trúc dễ hình dung hơn. Tôi kết thúc sự kiện với một lời nhắc nhở cho bản thân: hãy tiếp tục học hỏi, nhìn xa hơn những gì bạn viết mã và chịu trách nhiệm về những sản phẩm bạn tạo ra.
