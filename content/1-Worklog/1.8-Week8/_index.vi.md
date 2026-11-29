---
title: "Nhật ký công việc tuần 8"
weight: 8
chapter: false
pre: "<b>1.8. </b>"
---

**Thời gian:** 02/11/2026 – 08/11/2026

**Tiêu điểm:** Triển khai Grafana trên Amazon EC2 và kết nối Amazon CloudWatch để xem số liệu giám sát.


## Mục tiêu tuần 8

- Chuẩn bị môi trường mạng và máy EC2 để chạy Grafana.
- Cài đặt Grafana, khởi động dịch vụ và truy cập giao diện web.
- Định cấu hình quyền AWS và kết nối Grafana với CloudWatch.
- Tạo truy vấn về số liệu CPU EC2, quan sát dữ liệu trên biểu đồ và ghi chú các điểm cần kiểm tra thêm.

### Nhiệm vụ cần thực hiện trong tuần này

| Thứ hai | Công việc | Ngày bắt đầu | Ngày hoàn thành | Nguồn tài liệu |
|---|---|---|---|---|
| 3 | Thực hành Grafana cơ bản: chuẩn bị VPC, EC2 và IAM; cài đặt Grafana; kiểm tra dịch vụ; Kết nối với CloudWatch và xây dựng biểu đồ CPU. | Ngày 3 tháng 11 năm 2026 | Ngày 5 tháng 11 năm 2026 | [Grafana cơ bản](https://000029.awsfcaj.com/) |

## Phòng thí nghiệm Grafana

Quá trình thực hiện tuân theo dòng chảy từ cơ sở hạ tầng đến dữ liệu. Đầu tiên, tôi tạo một mạng và EC2 làm máy chủ Grafana. Sau khi dịch vụ chạy, tôi truy cập vào giao diện web và định cấu hình CloudWatch làm nguồn dữ liệu. Cuối cùng, tôi đã thử truy vấn các số liệu của EC2 và hiển thị dữ liệu thành biểu đồ. Mình kiểm tra riêng từng bước để phân biệt lỗi mạng, lỗi dịch vụ và lỗi truy vấn dữ liệu.

### 1. Chuẩn bị VPC, EC2 và quyền truy cập

Tôi đã tạo VPC `Grafana-ASG-vpc` trong khu vực `us-east-1`, sau đó chuẩn bị mạng con công cộng để đặt máy chủ. Hình ảnh mạng con cho thấy rằng `Grafana-ASG-subnet-public1-us-east-1a` có phạm vi `10.0.0.0/20`, thuộc về VPC mới được tạo và đã bật **Tự động gán địa chỉ IPv4 công cộng**. Cài đặt này giúp EC2 trong subnet nhận IP public khi khởi chạy theo cấu hình của lab. Mình so sánh VPC, subnet và bảng định tuyến trên Console trước khi kết nối với máy.

Tôi đã tạo nhóm bảo mật `SG-PUB-Grafana-ASG` cho môi trường công cộng. Trang chi tiết hiển thị bốn quy tắc gửi đến và một quy tắc gửi đi; Trong danh sách, xem cổng quy tắc TCP `3000`, cổng mặc định của giao diện Grafana. Tôi kiểm tra quy tắc này với IP công cộng của EC2 để xác định tuyến truy cập từ trình duyệt đến dịch vụ. Hình ảnh không thể hiện đầy đủ nguồn truy cập của từng quy tắc nên tôi không thể kết luận rằng nhóm bảo mật bị giới hạn ở một dải IP cụ thể.

Máy móc `Grafana-Server` được khởi tạo với kiểu `t3.micro` trong Vùng sẵn sàng `us-east-1a`. Ban đầu instance ở trạng thái `Running` nhưng việc kiểm tra trạng thái là `Initializing`; Trong ảnh chụp màn hình sau, tất cả **3/3 bước kiểm tra** đều đã đạt. Việc chờ kiểm tra trạng thái hoàn tất giúp bạn tránh nhầm lẫn máy vừa khởi động với máy đã sẵn sàng cho phiên kết nối và cài đặt. EC2 có IPv4 công khai để mở Grafana trong trình duyệt và IPv4 riêng tư trong VPC để nhận dạng các máy trên mạng nội bộ.

Về quyền AWS, tôi đã tạo người dùng IAM `Grafana-user` và phím truy cập trong quá trình chuẩn bị. Tôi cũng đã tạo chính sách `GrafanaAccessPolicy`, vai trò `GrafanaAccessRole` và gắn liền vai trò với `Grafana-Server`; Bảng điều khiển hiển thị thông báo rằng vai trò đã được gắn thành công. Bước này tạo đường dẫn cấp phép cho ứng dụng trên EC2 khi truy vấn dịch vụ AWS. Bộ hình ảnh chỉ xác nhận việc tạo và đính kèm các đối tượng IAM và không hiển thị toàn bộ nội dung chính sách hoặc phương thức xác thực cuối cùng mà Grafana đã chọn. Do đó, tôi không suy ra danh sách API được ủy quyền từ tên chính sách.

Khi chọn ảnh bằng chứng để đăng, tôi đã bỏ qua màn hình tạo khóa truy cập và mật khẩu vì chúng chứa thông tin đăng nhập hoặc tên tài khoản. Các thông số cần thiết cho bài học được tóm tắt dưới dạng văn bản, trong khi hình ảnh công khai tập trung vào kết quả cài đặt và truy vấn.

### 2. Cài đặt Grafana và kiểm tra dịch vụ

Tôi kết nối với EC2 chạy Amazon Linux 2023 bằng tài khoản hệ thống `ec2-user`. Trên máy tính, tôi chạy cập nhật gói và tạo tệp kho lưu trữ `/etc/yum.repos.d/grafana.repo` chỉ vào `https://rpm.grafana.com`. Cấu hình repo cho phép kiểm tra GPG và khai báo khóa ký của Grafana. Sau khi lưu tập tin, tôi chạy `sudo yum install grafana`; terminal hiển thị gói Grafana đã được tải và cài đặt. Đây là bước đưa phần mềm lên EC2 không có nghĩa là truy cập được giao diện web.

![Quá trình cài đặt Grafana trên EC2](/images/1-worklog/week8/grafana-install.png)

*Hình 1. Terminal ghi lại lệnh cài đặt gói Grafana từ kho lưu trữ đã được cấu hình.*

Tôi tiếp tục chạy `sudo systemctl daemon-reload`, bắt đầu `grafana-server` và xem trạng thái với `systemctl status grafana-server`. Kết quả cho thấy `Active: active (running)`, chứng minh dịch vụ đang chạy tại thời điểm thử nghiệm. Trên cùng một màn hình, `Loaded` trường vẫn đọc `disabled`; Vì vậy, tôi chỉ kết luận rằng dịch vụ đã được khởi động trong buổi thực hành chứ không phải dịch vụ sẽ tự động chạy sau mỗi lần khởi động lại EC2. Nếu muốn đảm bảo điều đó bạn cần bật dịch vụ với `systemctl enable` và kiểm tra lại.

![dịch vụ máy chủ grafana đang hoạt động](/images/1-worklog/week8/grafana-service-running.png)

*Hình 2. `grafana-server` TRONG `active (running)` trạng thái sau khi khởi động.*

Sau khi service chạy xong mở giao diện tại địa chỉ public của EC2 trên port `3000`. Trang đăng nhập Grafana xuất hiện, cho thấy trình duyệt có sẵn trên mạng và Grafana đang phục vụ giao diện HTTP. Màn hình sau khi đăng nhập yêu cầu đổi mật khẩu mặc định; Hình ảnh ghi lại bước nhập mật khẩu mới nhưng không hiển thị kết quả sau khi gửi. Hình ảnh này có giá trị mật khẩu được hiển thị trực tiếp nên không thể đăng lên nhật ký công việc.

### 3. Kết nối Grafana với Amazon CloudWatch

Để đưa dữ liệu AWS vào Grafana, tôi đã thêm nguồn dữ liệu `cloudwatch` trong phần **Kết nối → Nguồn dữ liệu**. Tôi đã lưu cấu hình và sau đó sử dụng **Save & test** để thử kết nối. Thông báo màu xanh lục xác nhận rằng Grafana đã truy vấn thành công cả **API số liệu CloudWatch** và **API nhật ký CloudWatch**. Đây là bằng chứng cụ thể hơn là chỉ xem nguồn dữ liệu trong danh sách: Grafana đang gọi hai bộ API tại thời điểm thử nghiệm.

![Grafana kiểm tra kết nối CloudWatch thành công](/images/1-worklog/week8/cloudwatch-data-source-test.png)

*Hình 3. Nguồn dữ liệu `cloudwatch` có thể truy vấn API số liệu và API nhật ký.*

Kết quả **Lưu và kiểm tra** giúp bạn tách vấn đề về quyền hoặc kết nối khỏi vấn đề lựa chọn chỉ số. Nếu thử nghiệm thất bại, bạn cần xem lại các quyền của vai trò, Khu vực trong nguồn dữ liệu và cách EC2 truy xuất thông tin xác thực. Khi thử nghiệm thành công, tôi chuyển sang chọn vùng tên, số liệu và thứ nguyên để kiểm tra dữ liệu giám sát. Thông báo này xác nhận khả năng truy vấn API nhưng bản thân nó không chứng minh rằng tất cả số liệu đã được chọn chính xác hoặc trang tổng quan đã được lưu.

### 4. Xem mức sử dụng CPU trong Grafana

Trong Grafana, mở trình chỉnh sửa bảng điều khiển và chọn nguồn dữ liệu `cloudwatch`. Hình ảnh bảng điều khiển hiển thị một chuỗi `CPUUtilization` âm mưu theo thời gian; phần lớn các giá trị đều ở mức thấp, sau đó tăng mạnh ở gần cuối cửa sổ quan sát. Truy vấn bên dưới có thứ nguyên `InstanceId` chỉ vào EC2 của phòng thí nghiệm. Biểu đồ chuỗi thời gian giúp bạn xem các biến động thay vì chỉ đọc một giá trị CPU tại một thời điểm.

![Xem trước bảng điều khiển CPUUtilization trong Grafana](/images/1-worklog/week8/cpu-panel-preview.png)

*Hình 4. Hiển thị bản xem trước của bảng điều khiển `CPUUtilization` cấu hình truy vấn chuỗi và CloudWatch.*

Khi xem bảng điều khiển, tôi so sánh bốn thành phần: nguồn dữ liệu, Khu vực, tên chỉ số và `InstanceId`. Ảnh của bảng điều khiển ở chế độ **Chỉnh sửa bảng** và có nút **Lưu bảng điều khiển** nên tôi xác nhận đây là bản xem trước có dữ liệu chứ không xác nhận rằng bảng điều khiển cuối cùng đã được lưu. Trường truy vấn trong hình ảnh cũng hiển thị các nhãn Vùng và không gian tên không nhất quán; Trước khi sử dụng bảng điều khiển trong thời gian dài, bạn cần mở lại truy vấn, xác nhận rằng Vùng EC2 là `us-east-1`, không gian tên khớp với EC2 và chạy lại truy vấn. Tôi đã không sử dụng ảnh Khám phá khác làm bằng chứng cho cùng một thiết bị vì ảnh đó đã chọn một ảnh khác `InstanceId` và Khu vực.

Điểm tăng trên đường CPU biểu thị sự biến động trong khoảng thời gian đã chọn. Hình ảnh không có nhật ký tải CPU hoặc hoạt động ứng dụng liên quan nên tôi không quy nguyên nhân cho sự biến động đó. Để phân tích sâu hơn, tôi sẽ so sánh cùng lúc với các số liệu bổ sung như kiểm tra mạng, ổ đĩa và trạng thái, đồng thời kiểm tra thời gian lấy mẫu và số liệu thống kê đang được sử dụng trong CloudWatch.

### 5. Tóm tắt kết quả

Thông qua phòng thí nghiệm, tôi đã chuẩn bị EC2 và quyền truy cập, cài đặt và chạy Grafana, mở giao diện web, thêm nguồn dữ liệu CloudWatch và nhận được thông báo kiểm tra API Metrics và API nhật ký thành công. Bảng kiểm tra hiển thị trình tự CPU theo thời gian. Bốn hình ảnh đã được chọn để minh họa các cột mốc quan trọng nhất: cài đặt gói, chạy dịch vụ, kết nối nguồn dữ liệu và dữ liệu xuất hiện trên bảng điều khiển.

Các kết quả có sẵn đủ để xác thực quy trình thực hành cơ bản từ EC2 đến Grafana và CloudWatch. Hình ảnh không xác nhận rằng dịch vụ tự động khởi động sau khi khởi động lại, bảng thông tin đã được lưu hay cấu hình truy vấn cuối cùng đã được xem xét hoàn toàn. Tôi nêu rõ những giới hạn này để lần kiểm tra tiếp theo có thể tiếp tục từ trạng thái chính xác thay vì xem bản xem trước như một sản phẩm hoàn chỉnh.

## Khó khăn và bài học

| Vấn đề | Cách xử lý hay bài học |
|---|---|
| EC2 mới được tạo đang ở trạng thái `Running` nhưng việc kiểm tra trạng thái vẫn còn `Initializing`. | Đợi quá trình kiểm tra hoàn tất trước khi đánh giá mức độ sẵn sàng cài đặt và kiểm tra Grafana của máy. |
| Đã cài đặt gói thành công nhưng Grafana vẫn chưa phục vụ giao diện. | Bắt đầu `grafana-server`, Bài kiểm tra `active (running)` và thử mở cổng `3000` từ trình duyệt. |
| Hiển thị dịch vụ `disabled` mặc dù nó đang chạy. | Phân biệt trạng thái chạy hiện tại với cấu hình tự khởi động sau khi khởi động lại; Cần bật nó lên và kiểm tra lại nếu muốn bảo trì sau khi khởi động máy. |
| Nguồn dữ liệu có thể được kết nối nhưng bảng điều khiển vẫn ở màn hình chỉnh sửa. | Sử dụng **Save & test** cho CloudWatch, so sánh Khu vực/số liệu/InstanceId, sau đó lưu bảng thông tin và mở lại để xác nhận. |
| Ảnh gốc kèm theo key truy cập, mật khẩu hoặc tên cá nhân. | Chỉ chọn những ảnh không chứa thông tin đó để đăng trong workshop. |

## Kế hoạch tuần 9

- Xem lại truy vấn CloudWatch trên bảng điều khiển, xác nhận Khu vực, vùng tên, chỉ số và phiên bản mục tiêu; Lưu bảng điều khiển và mở lại để kiểm tra.
- Bật chế độ tự khởi động cho `grafana-server` nếu bạn tiếp tục sử dụng EC2 và xem lại `3000` phạm vi truy cập cổng và dọn sạch các tài nguyên kiểm tra không còn cần thiết.
