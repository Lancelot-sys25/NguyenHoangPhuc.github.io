---
title: "Nhật ký công việc tuần 9"
weight: 9
chapter: false
pre: "<b>1.9. </b>"
---

**Thời gian:** 9/11/2026 – 15/11/2026

**Trọng tâm:** Sử dụng thẻ AWS để phân loại EC2, lọc tài nguyên bằng Console và CLI, sau đó tạo Nhóm tài nguyên AWS dựa trên thẻ.


## Mục tiêu tuần 9

- Hiểu cách tổ chức tài nguyên AWS bằng cặp thẻ `Key=Value`.
- Gắn thẻ EC2 thông qua giao diện Console và các lệnh AWS CLI.
- Hãy thử lọc danh sách phiên bản theo các thẻ đính kèm để kiểm tra kết quả.
- Tạo nhóm tài nguyên dựa trên thẻ `Environment=Test` và xem EC2 nào được chọn vào nhóm.

### Nhiệm vụ cần thực hiện trong tuần này

| Thứ hai | Công việc | Ngày bắt đầu | Ngày hoàn thành | Nguồn tài liệu |
|---|---|---|---|---|
| 3 | Thực hành Thẻ AWS và Nhóm tài nguyên: tạo EC2, đính kèm và lọc thẻ bằng Console/CLI, tạo nhóm tài nguyên dựa trên `Environment=Test`. | Ngày 10 tháng 11 năm 2026 | Ngày 12 tháng 11 năm 2026 | [Thẻ và nhóm tài nguyên](https://000027.awsfcaj.com/) |

## Làm việc với thẻ và nhóm tài nguyên

Trong lab, tôi đã tạo một số EC2 để có bộ tài nguyên thử nghiệm, gắn thẻ với các mục đích khác nhau rồi thử nghiệm thẻ theo hai cách: trên AWS Console và qua AWS CLI. Sau đó, tôi tạo Nhóm tài nguyên để thu thập các phiên bản của cùng một môi trường `Test`. Cách tiếp cận này giúp bạn thấy được mối liên hệ giữa bước thiết lập siêu dữ liệu cho từng tài nguyên với bước tìm kiếm và quản lý tài nguyên theo một tiêu chí chung.

### 1. Chuẩn bị EC2 và xác định bộ thẻ

Ban đầu Console hiển thị hai trường hợp `ec2-instance-1` Và `ec2-instance-2`, cả hai loại `t3.micro` trong Vùng sẵn sàng `us-east-1a`. Bức ảnh đầu tiên cho thấy cả hai đang ở trong `Running` trạng thái, nhưng việc kiểm tra trạng thái vẫn `Initializing`. Tôi đã sử dụng chúng làm hai trường hợp so sánh: một máy gắn thẻ môi trường theo mẫu của Nhóm tài nguyên, máy còn lại thử gắn thẻ bằng CLI bằng một khóa khác. Khi so sánh kết quả, tôi phân biệt giữa trạng thái đang chạy của EC2 và thực tế là máy đã hoàn tất mọi kiểm tra trạng thái.

tôi bắt đầu với `ec2-instance-1`, hãy mở tab **Thẻ** rồi chuyển tới **Quản lý thẻ**. Danh sách các thẻ trong hình ảnh bao gồm `Environment=Test`, `Service=YourService`, `Name=ec2-instance-1`, `Owner=YourName` Và `OS=Amazon Linux`. Các cặp này mô tả các khía cạnh khác nhau của cùng một phiên bản: môi trường triển khai, dịch vụ, mã định danh, chủ sở hữu và hệ điều hành. Thẻ là siêu dữ liệu để tìm kiếm và quản lý; Việc thêm thẻ không làm thay đổi cấu hình CPU, RAM hay trạng thái hoạt động của máy.

Hình ảnh **Quản lý thẻ** là màn hình trước khi nhấp vào **Lưu**, vì vậy tôi không coi tất cả năm dòng trong biểu mẫu là bằng chứng cho thấy tất cả chúng đều đã được lưu. Sau đó, hình ảnh tab **Thẻ** xác nhận rằng ít nhất `Environment=Test` Và `Service=YourService` xuất hiện trên `ec2-instance-1`. tôi đã sử dụng `Environment=Test` làm tiêu chí xuyên suốt bài viết vì thẻ này được sử dụng lại trong phần lọc và tạo Nhóm tài nguyên. Đối với các Tag còn lại mình note lại trong form cấu hình và cần mở tab Tags sau khi lưu để xác nhận từng giá trị nếu sử dụng trong quản lý thực tế.

![Thẻ được nhập cho EC2 đầu tiên](/images/1-worklog/week9/ec2-tags-redacted.png)

*Hình 1. Quản lý dạng tag của `ec2-instance-1`, bao gồm `Environment=Test`.*

Để thử tìm kiếm trên Console, tôi mở tag filter của danh sách EC2. Hình ảnh hiển thị menu gợi ý của phím `Owner`, bao gồm các tùy chọn như không có giá trị, không được gắn thẻ và giá trị `YourName`. Màn hình này thể hiện Console có thể xây dựng bộ lọc từ tag nhưng chưa hiển thị kết quả cuối cùng sau khi chọn `Owner=YourName`. Vì vậy, tôi sử dụng hình ảnh được lọc `Project=AWS` trong bước tiếp theo như một ví dụ rõ ràng hơn về kết quả thực tế.

### 2. Đính kèm và kiểm tra thẻ bằng AWS CLI

Tôi đã định cấu hình AWS CLI trên máy Windows và đặt Vùng mặc định thành `us-east-1` để hoạt động chính xác ở nơi EC2 của bài viết đang chạy. Ảnh cấu hình CLI có thông tin key truy cập và tên thư mục người dùng nên tôi chỉ ghi Region và các lệnh liên quan đến tag chứ không đăng ảnh gốc lên trang Worklog.

Với `ec2-instance-2`, tôi chạy `aws ec2 create-tags --resources <instance-id> --tags Key=Project,Value=AWS`. Lệnh kết thúc mà không in ra thông báo lỗi; Sau đó mình mở lại danh sách EC2 trên Console và áp dụng bộ lọc `Project=AWS`. Kết quả là, chỉ `ec2-instance-2` vẫn còn trong danh sách. Việc kiểm tra chéo này rất quan trọng vì lệnh thẻ không có đầu ra sẽ không tự động cho biết rằng thẻ chính xác đã được sử dụng trong màn hình tìm kiếm.

Tôi tiếp tục sử dụng `create-tags` để bổ sung `Env=Test` Và `Project=AWS` cho trường hợp thứ hai. Đây là chìa khóa `Env` là một chuỗi khác với `Environment`, mặc dù giá trị là `Test`. Bộ lọc và nhóm tài nguyên dựa trên `Environment=Test` sẽ không tự động xem xét `Env=Test` như cùng một tiêu chí. Do đó, phòng thí nghiệm cho thấy rằng việc thống nhất các tên khóa cũng quan trọng không kém giá trị của các thẻ: nếu mỗi nhóm có một tên khác nhau thì kết quả tìm kiếm và phân cụm sẽ thiếu tài nguyên như mong đợi.

Về phía đọc dữ liệu, tôi sử dụng `aws ec2 describe-instances --filters Name=tag:Environment,Values=Test` để truy vấn EC2 bằng các thẻ phù hợp. Hình ảnh đầu cuối hiển thị lệnh trả về `Reservations` thông tin về cấu trúc và thể hiện. Vì hình ảnh chỉ ghi lại phần đầu tiên của JSON nên mình không thể dùng nó để kết luận chính xác tổng số thiết bị trong kết quả. Bạn có thể kiểm tra đầy đủ hơn bằng cách sử dụng `--query` chỉ để có được `InstanceId` Và `Tags`, giúp dễ dàng so sánh với Console.

Trong bài tập CLI, phản hồi tạo EC2 cũng hiển thị ID phiên bản mới ở trạng thái `pending`. Hình ảnh Console tiếp theo có `ec2-instance-3` TRONG `Running` tình trạng và `Initializing` trạng thái, bên cạnh 2 máy gốc đã đạt trạng thái kiểm tra. Ảnh không hiển thị toàn bộ lệnh tạo máy và mọi thông số đi kèm nên mình chỉ lưu ý hình dáng bên ngoài của máy thứ 3 chứ không suy ra các tùy chọn AMI, subnet hay network từ phần JSON bị cắt bỏ.

### 3. Tạo Nhóm tài nguyên theo `Environment=Test`

Sau khi có nhiều EC2 và nhiều bộ thẻ, tôi vào **Nhóm tài nguyên AWS** để tạo nhóm `EnvTest`. Trong phần tiêu chí, tôi chọn kiểu **Dựa trên thẻ**, giới hạn loại tài nguyên ở `AWS::EC2::Instance` và đặt thẻ `Environment: Test`. Do đó, nhóm có tiêu chí rõ ràng: chỉ các phiên bản EC2 trong Khu vực và mang cặp thẻ chính xác này mới được liệt kê. Nhóm tài nguyên giúp bạn xem và quản lý một tập hợp các tài nguyên liên quan; nó không tạo một VPC riêng biệt hoặc di chuyển máy sang cơ sở hạ tầng mới.

Trước khi tạo nhóm, hãy sử dụng **Xem trước tài nguyên nhóm**. Bản xem trước hiển thị hai điều kiện phù hợp với EC2: `ec2-instance-1` Và `ec2-instance-3`, cả hai tại `us-east-1`. Đây là bước kiểm tra hữu ích vì nếu kết quả trống hoặc có thiết bị không mong muốn, bạn cũng có thể chỉnh sửa thẻ hoặc điều kiện lọc trước khi lưu nhóm. `ec2-instance-2` xuất hiện khi lọc `Project=AWS` nhưng không có trong bản xem trước này; Điều đó phù hợp với hình ảnh CLI sử dụng phím `Env` thay vì `Environment` trên máy thứ hai.

![Xem trước nhóm tài nguyên với hai EC2](/images/1-worklog/week9/resource-group-preview-redacted.png)

*Hình 2. `Environment: Test` tiêu chí tìm thấy hai EC2 trong bản xem trước Nhóm tài nguyên.*

Sau khi kiểm tra tôi đã tạo nhóm `EnvTest`. Console hiển thị thông báo tạo thành công ở Region `us-east-1`; Trang chi tiết cho biết loại nhóm là `Tag based` và loại tài nguyên là `AWS::EC2::Instance`. Đây là bằng chứng cho thấy nhóm đã được lưu, khác với màn hình xem trước ở bước trước. Ảnh chi tiết sau khi tạo không hiển thị danh sách thành viên nên mình ghi 2 máy là **kết quả xem trước lúc test** chứ không khẳng định số lượng thành viên sẽ luôn cố định.

![Nhóm tài nguyên EnvTest đã được tạo thành công](/images/1-worklog/week9/resource-group-created-redacted.png)

*Hình 3. Nhóm `EnvTest` đã được tạo với loại Thẻ dựa trên tài nguyên Phiên bản EC2.*

Khi quản lý tài nguyên thực, bạn cần giữ một quy ước thẻ chung cho cả nhóm: cùng cách viết các khóa, cùng cách viết giá trị và cùng ý nghĩa của từng trường. Một phiên bản mới chỉ nên vào nhóm nếu nó đáp ứng đúng các điều kiện; Các phiên bản không còn thuộc môi trường thử nghiệm cần phải cập nhật thẻ của chúng. Bộ ảnh chưa ghi lại thao tác chỉnh sửa tag sau khi tạo nhóm để tự kiểm tra cập nhật nhóm nên đây là bước mình sẽ thử vào lần sau.

### 4. Tóm tắt kết quả

Phòng thí nghiệm đã minh họa cả ba bước chính của quy trình quản lý thẻ: **thẻ**, **lọc theo thẻ** và **nhóm theo thẻ**. Xác nhận hình ảnh bảng điều khiển `Environment=Test` trên EC2 đầu tiên; lọc `Project=AWS` trả về EC2 thứ hai; Bản xem trước Nhóm tài nguyên chọn chính xác hai máy theo `Environment=Test`; Cuối cùng, Console xác nhận rằng `EnvTest` đã được tạo thành công. Tôi đã sử dụng ba bức ảnh có che tên tài khoản để minh họa cấu hình thẻ, kết quả xem trước và trạng thái nhóm sau khi lưu.

Điều tôi học được là thẻ chỉ hữu ích khi được đặt nhất quán và được kiểm tra sau khi ghi. Một sự khác biệt nhỏ giữa `Env` Và `Environment` là đủ để khiến hai truy vấn trả về các tập tài nguyên khác nhau. Tôi cũng phân biệt kết quả xem trước tạm thời với trạng thái của nhóm đã tạo và không suy luận những thông tin mà hình ảnh không hiển thị như mọi quyền truy cập, mọi thẻ đã lưu hay số lượng thành viên nhóm sau này.

## Khó khăn và bài học

| Vấn đề | Cách xử lý hay bài học |
|---|---|
| `Env=Test` Và `Environment=Test` có thể dễ dàng được coi là giống nhau. | Thống nhất quy ước đặt tên khóa; Xác minh `Key=Value` là chính xác trước khi sử dụng bộ lọc hoặc Nhóm tài nguyên. |
| các `create-tags` lệnh kết thúc mà không in ra kết quả, gây khó khăn cho việc xác minh. | Lọc lại trên Console hoặc sử dụng `describe-instances` để so sánh các thẻ đã ghi. |
| EC2 mới được tạo có thể `Running` khi kiểm tra trạng thái được thực hiện `Initializing`. | Đợi quá trình kiểm tra trạng thái hoàn tất nếu bước tiếp theo yêu cầu thiết bị thực sự sẵn sàng; Hoạt động thẻ có thể được kiểm tra riêng biệt. |
| Bản xem trước Nhóm tài nguyên chỉ phản ánh kết quả tại thời điểm trang được mở. | Kiểm tra tiêu chí trước khi tạo và mở lại nhóm sau khi thay đổi thẻ. |
| Hình ảnh CLI và IAM có tên người dùng, khóa truy cập hoặc đường dẫn khóa bí mật. | Không đăng ảnh gốc; Vô hiệu hóa hoặc thay thế các phím hiển thị trong hình ảnh trước khi tiếp tục sử dụng. |

## Kế hoạch tuần 10

- Kiểm tra lại nhóm `EnvTest` sau khi thêm, chỉnh sửa hoặc xóa thẻ `Environment` trên EC2 để quan sát các thay đổi thành viên.
- Chuẩn hóa bộ thẻ cho tài nguyên của các phòng thí nghiệm tiếp theo và xem xét các khóa truy cập thử nghiệm và EC2 hiện có.
