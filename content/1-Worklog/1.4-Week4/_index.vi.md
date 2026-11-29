---
title: "Nhật ký công việc tuần 4"
weight: 4
chapter: false
pre: "<b>1.4. </b>"
---

**Xem nhanh:** [Giám sát và mở rộng quy mô tự động EC2](#exercise-5-ec2-auto-scaling-and-monitoring) · [Số liệu và nhật ký của CloudWatch](#lab-6-amazon-cloudwatch-metrics-and-logs)

## Mục tiêu tuần 4

- Triển khai MySQL, WordPress và PrestaShop trên Amazon Lightsail.
- Định cấu hình IP tĩnh, giới hạn quyền truy cập SSH, tạo ảnh chụp nhanh và cảnh báo CPU Burst trên Lightsail.
- Triển khai Nginx trên Dịch vụ Container Lightsail, xây dựng hình ảnh tùy chỉnh và thử nghiệm các trang web thông qua miền công cộng.
- Triển khai ứng dụng trên EC2 kết nối RDS MySQL, sau đó tạo AMI và Launch Sample để chuẩn bị mở rộng số lượng máy.
- Định cấu hình Nhóm mục tiêu, Cân bằng tải ứng dụng, Nhóm tự động thay đổi quy mô và theo dõi các số liệu tùy chỉnh trên CloudWatch.
- Sử dụng CloudFormation để tạo môi trường giám sát; Phân tích số liệu EC2 và CloudWatch Agent, quản lý việc lưu giữ nhật ký và nhật ký truy vấn.
- Dọn dẹp tài nguyên sau phòng thí nghiệm để tránh chi phí bổ sung.

### Nhiệm vụ cần thực hiện trong tuần này

| Thứ hai | Công việc | Ngày bắt đầu | Ngày hoàn thành | Nguồn tài liệu |
|---|---|---|---|---|
| 2 | Amazon Lightsail: triển khai WordPress, PrestaShop, MySQL; Định cấu hình quyền truy cập tài nguyên, sao lưu, cảnh báo và dọn dẹp. | Ngày 5 tháng 10 năm 2026 | Ngày 5 tháng 10 năm 2026 | [Hội thảo về cánh buồm ánh sáng của Amazon](https://000045.awsstudygroup.com/) |
| 3 | Lightsail Container: triển khai Nginx và hình ảnh tùy chỉnh trên Dịch vụ Container. | Ngày 6 tháng 10 năm 2026 | Ngày 6 tháng 10 năm 2026 | [Thùng chứa ánh sáng của Amazon](https://000046.awsstudygroup.com/) |
| 3 | Tự động chia tỷ lệ EC2: tạo AMI, Mẫu khởi chạy, ALB, ASG và theo dõi hoạt động. | Ngày 6 tháng 10 năm 2026 | Ngày 6 tháng 10 năm 2026 | [Tự động chia tỷ lệ EC2](https://000006.awsstudygroup.com/) |
| 6 | Amazon CloudWatch: theo dõi số liệu, đặt cấu hình lưu giữ nhật ký và nhật ký truy vấn. | Ngày 9 tháng 10 năm 2026 | Ngày 9 tháng 10 năm 2026 | [Đồng hồ đám mây Amazon](https://000008.awsstudygroup.com/) |

## Kết quả đạt được trong tuần 4

### Ngày 5 tháng 10 năm 2026

#### Lab 1: Triển khai WordPress và PrestaShop trên Lightsail

Tôi đã triển khai Cơ sở dữ liệu MySQL trên Amazon Lightsail. Cơ sở dữ liệu `Workshop-DB-Instance` hiển thị trạng thái của `Available` ở Singapore, Khu A.

![Cơ sở dữ liệu MySQL Workshop-DB-Instance đang ở trạng thái khả dụng trên Lightsail](/images/1-worklog/week4/lightsail/mysql-database.png)

*Hình 1. Cơ sở dữ liệu MySQL của Lightsail đã sẵn sàng để sử dụng.*

Tôi đã tạo máy chủ Ubuntu `Workshop-WordPress` ở Singapore, Zone A, sau đó triển khai WordPress và kết nối với cơ sở dữ liệu từ xa.

![Phiên bản Ubuntu Workshop-WordPress đang chạy ở Singapore trên Lightsail](/images/1-worklog/week4/lightsail/wordpress-instance.png)

*Hình 2. Máy chủ dùng để triển khai WordPress đang ở trạng thái `Running`.*

Tôi đã mở trình cài đặt WordPress trong trình duyệt, chọn ngôn ngữ và hoàn thành các bước thiết lập.

![Màn hình lựa chọn ngôn ngữ trong trình cài đặt WordPress](/images/1-worklog/week4/lightsail/wordpress-installation.png)

*Hình 3. Truy cập trang cài đặt WordPress trên máy chủ Lightsail.*

Sau khi cài đặt, đăng nhập vào trang quản trị WordPress để kiểm tra xem ứng dụng có hoạt động không.

![Trang quản trị WordPress sau khi cài đặt và đăng nhập thành công](/images/1-worklog/week4/lightsail/wordpress-dashboard.png)

*Hình 4. Đăng nhập thành công vào trang quản trị WordPress.*

Tôi cũng đã triển khai và cấu hình PrestaShop và đăng nhập vào trang quản trị.

![Bảng điều khiển quản trị PrestaShop được triển khai trên Lightsail](/images/1-worklog/week4/lightsail/prestashop-dashboard.png)

*Hình 5. Trang Dashboard của PrestaShop sau khi đăng nhập; Thông tin mã thông báo trên thanh địa chỉ đã được che đậy.*

Sau đó tôi gán IP tĩnh cho WordPress và PrestaShop để sử dụng địa chỉ IP cố định cho ứng dụng.

Với WordPress, tôi thực hành kết nối máy chủ web với cơ sở dữ liệu từ xa. Tôi đã kiểm tra từng bước: phiên bản hoạt động, trang cài đặt có thể truy cập được, sau đó trang quản trị đăng nhập thành công. Sau khi thêm PrestaShop, IP tĩnh giúp tôi sử dụng một địa chỉ ổn định để truy cập lại hai ứng dụng trong quá trình thực hành.

#### Phòng thí nghiệm 2: Bảo mật, sao lưu và giám sát Lightsail

Tôi đã giới hạn quyền truy cập công khai vào cổng SSH, tạo ảnh chụp nhanh dự phòng cho phiên bản và cơ sở dữ liệu, đồng thời tạo cảnh báo CPU Burst ở ngưỡng 50% và 25%.

Tôi thực hiện sao lưu riêng cho máy chủ và cơ sở dữ liệu để có điểm khôi phục cho từng loại tài nguyên. Cảnh báo CPU Burst giúp giám sát việc sử dụng năng lượng xử lý phiên bản; Việc tạo cảnh báo không có nghĩa là hệ thống tự động nâng cấp thiết bị.

Việc triển khai và nâng cấp phiên bản bị bỏ qua do giới hạn vCPU; Tôi chưa ghi nhận việc hoàn thành hai nội dung này.

#### Bài tập 3: Dọn dẹp tài nguyên

Với Lightsail, tôi đã xóa phiên bản, cơ sở dữ liệu, IP tĩnh và ảnh chụp nhanh sau khi hoàn thành để tránh phát sinh thêm chi phí.

### Ngày 6 tháng 10 năm 2026

#### Bài 4: Triển khai ứng dụng trên Lightsail Container

Ngày 6 tháng 10 năm 2026, tôi cài đặt AWS CLI, Docker Engine và Lightsail Control Plugin để chuẩn bị môi trường thực hành. Sau đó, tôi tạo ra Dịch vụ Container Lightsail ở Singapore và triển khai hình ảnh công chúng `nginx:latest` qua cổng HTTP `80`.

![Chào mừng bạn đến với trang nginx được hiển thị qua miền công cộng của Dịch vụ Container Lightsail](/images/1-worklog/week4/lightsail-container/nginx-public-domain.png)

*Hình 6. Hình ảnh công khai của Nginx đang vận hành và hiển thị trang mặc định thông qua miền công cộng của Dịch vụ Container.*

Tiếp theo mình tạo server `Build-Instance` để xây dựng hình ảnh Nginx tùy chỉnh và kiểm tra vùng chứa trên cổng `8080`. Khi kiểm tra, kết nối ban đầu đã được đặt lại do Nginx chưa khởi động xong. Tôi kiểm tra trạng thái, đăng nhập vùng chứa và thử lại sau khi dịch vụ sẵn sàng.

![Lệnh Curl cổng localhost 8080 trả về lời chào tùy chỉnh trên Build-Instance](/images/1-worklog/week4/lightsail-container/custom-image-local-test.png)

*Hình 7. Kiểm tra thùng chứa tại `localhost:8080` trả về nội dung “Chào mừng đến với hội thảo Amazon Lightsail Container”.*

Sau khi thử nghiệm, tôi đã đẩy hình ảnh tùy chỉnh lên Lightsail bằng AWS CLI. Kết quả xác nhận hình ảnh đã được đăng ký tên `:lightsail-container.nginx-container-hello.1` để sử dụng trong việc triển khai.

![AWS CLI đã đẩy các lớp và đăng ký hình ảnh Nginx tùy chỉnh vào Lightsail thành công](/images/1-worklog/week4/lightsail-container/push-custom-image.png)

*Hình 8. Lệnh `aws lightsail push-container-image` hoàn thành và trả về tên hình ảnh đã đăng ký.*

Tôi đã triển khai hình ảnh này lên Dịch vụ Container và xác nhận rằng trang web hoạt động thông qua phạm vi công cộng. Thông qua bài thực hành, tôi đã có thể thực hiện quá trình xây dựng, thử nghiệm, đẩy hình ảnh và triển khai các ứng dụng container trên Lightsail.

![Dịch vụ container Lightsail đang ở trạng thái Đang chạy và được triển khai bằng hình ảnh nginx-container-hello.1](/images/1-worklog/week4/lightsail-container/custom-image-deployment.png)

*Hình 9. Trạng thái dịch vụ container `Running`; Triển khai hiện tại sử dụng hình ảnh tùy chỉnh đã đăng ký.*

Quy trình kiểm tra gồm hai bước giúp tôi xác định lỗi dễ dàng hơn: chạy hình ảnh trên `Build-Instance` và thử nghiệm trên `localhost:8080` trước tiên, sau đó đẩy hình ảnh lên Lightsail và kiểm tra quá trình triển khai. Dịch vụ container đang ở trạng thái `Running` xác nhận hình ảnh đã được triển khai; Hình ảnh trang web hiển thị nội dung tùy chỉnh qua miền công cộng vẫn cần được thêm vào ở lần kiểm tra tiếp theo.

#### Bài tập 5: EC2 Auto Scaling và giám sát

##### Chuẩn bị các mẫu mạng, ứng dụng và máy chủ

Tôi sử dụng VPC cho công việc trong phòng thí nghiệm ở N. Virginia; Danh sách mạng con có hai mạng con có tên `public` và hai mạng con có tên `private`. EC2 chạy các ứng dụng Node.js, trong khi RDS MySQL lưu trữ dữ liệu trong mạng riêng.

![Bốn mạng con VPC công khai và riêng tư được sử dụng cho bài tập Auto Scaling](/images/1-worklog/week4/ec2-auto-scaling/network-subnets.png)

*Hình 10. Danh sách bốn mạng con của VPC lab, có tên là hai mạng con `public` và hai `private`; Hình ảnh không hiển thị bảng định tuyến của từng mạng con.*

Tôi đã kết nối từ EC2 với cơ sở dữ liệu `fcaj`, đã tạo bảng `user`, thêm 18 bản ghi mẫu, sau đó cấu hình ứng dụng và PM2 để chạy qua cổng `5000`. Khi kết nối RDS không thành công do nhập sai điểm cuối, tôi xem nhật ký PM2 và sửa cấu hình trước khi kiểm tra lại ứng dụng trên trình duyệt.

![Ứng dụng AWS FCAJ Management hiển thị nhật ký khi truy cập trực tiếp EC2 qua cổng 5000](/images/1-worklog/week4/ec2-auto-scaling/application-on-ec2.png)

*Hình 11. Ứng dụng trên EC2 trả về danh sách người dùng thông qua `5000` cổng, xác nhận bước triển khai cơ bản trước khi chuyển nó tới ALB.*

Sau khi cấu hình ứng dụng, tôi tạo AMI và Launch Mẫu `fcaj-template`. ASG sử dụng mẫu này để tạo EC2 mới khi dung lượng mong muốn thay đổi; Những chiếc máy đã được `Terminated` sẽ không được khởi động lại.

![Khởi chạy Mẫu fcaj-template phiên bản 1 trong Amazon EC2](/images/1-worklog/week4/ec2-auto-scaling/launch-template.png)

*Hình 12. Mẫu khởi chạy `fcaj-template` phiên bản 1 được tạo để ASG sử dụng khi khởi chạy một máy mới.*

##### Cân bằng tải và kiểm tra ứng dụng

Tôi đã tạo Nhóm mục tiêu `fcaj-tg` cho ứng dụng trên cổng `5000`, sau đó tạo ALB `fcaj-alb` với cổng nghe HTTP `80` để chuyển yêu cầu đến Nhóm mục tiêu. Trên bản đồ tài nguyên ALB, mục tiêu hiển thị trạng thái `Healthy`.

![Bản đồ tài nguyên của ALB fcaj-alb với trình nghe HTTP 80, nhóm mục tiêu và mục tiêu Khỏe mạnh](/images/1-worklog/week4/ec2-auto-scaling/alb-target-healthy.png)

*Hình 13. Chuyển tiếp ALB từ cổng HTTP `80` thông qua `fcaj-tg` tới EC2 có kiểm tra sức khỏe `Healthy`.*

Khi mở miền DNS ALB, trang Quản lý AWS FCAJ hiển thị danh sách người dùng. Kết quả này xác nhận đường dẫn truy cập qua ALB tới ứng dụng đang hoạt động tại thời điểm chụp ảnh.

![Ứng dụng AWS FCAJ Management hiển thị qua miền Cân bằng tải ứng dụng](/images/1-worklog/week4/ec2-auto-scaling/application-via-alb.png)

*Hình 14. Trang ứng dụng mở ra bằng cách sử dụng `fcaj-alb`DNS của, thay vì truy cập trực tiếp vào địa chỉ IP EC2.*

Tôi đã so sánh hai tuyến truy cập: địa chỉ EC2 trên cổng `5000` đã kiểm tra ứng dụng trực tiếp, trong khi tên DNS ALB nhận được yêu cầu trên cổng `80` và chuyển tiếp chúng đến nhóm mục tiêu. Cả hai tuyến đều hiển thị danh sách các bản ghi, hỗ trợ rằng trình nghe, nhóm mục tiêu và ứng dụng đang hoạt động cùng nhau tại thời điểm thử nghiệm.

##### Tự động mở rộng quy mô và CloudWatch

Tôi đã tạo Nhóm chia tỷ lệ tự động `fcaj-asg` từ Mẫu khởi chạy, đã đính kèm vai trò IAM vào EC2 để gửi số liệu tùy chỉnh tới CloudWatch mà không lưu khóa truy cập trên máy. Hai số liệu `WSCustomCPUUTILIZATION` Và `WSCustomGroupInstances` đã xuất hiện trong CloudWatch. Tuy nhiên, hình ảnh số liệu hiển thị kích thước `AutoScalingGroupName` BẰNG `FCAJ-ASG`và tên ASG trong ảnh cấu hình là `fcaj-asg`. Cần kiểm tra, thống nhất chữ hoa, chữ thường trước khi sử dụng số liệu để theo dõi đúng nhóm.

![CloudWatch hiển thị số liệu tùy chỉnh về mức sử dụng CPU và số lượng phiên bản của Auto Scaling Group](/images/1-worklog/week4/ec2-auto-scaling/cloudwatch-custom-metrics.png)

*Hình 15. CloudWatch nhận được hai số liệu tùy chỉnh về CPU và số lượng phiên bản; Kích thước trong ảnh đang ghi `FCAJ-ASG` và cần được so sánh với tên ASG.*

Hãy thử giảm công suất mong muốn của ASG xuống `0`, sau đó tạo một hành động đã lên lịch `Rush hour` để thiết lập công suất mong muốn thành `1`, tối thiểu đến `1` và tối đa đến `3` theo múi giờ Châu Á/Bangkok. Ảnh xác nhận lịch đã được tạo; Chỉ riêng bức ảnh này không chứng minh được rằng hành động đã được thực hiện đúng lúc.

![Hành động theo lịch trình Giờ cao điểm của Auto Scaling Group với công suất mong muốn 1](/images/1-worklog/week4/ec2-auto-scaling/scheduled-action.png)

*Hình 16. Hành động theo lịch trình `Rush hour` đã được tạo ra cho `fcaj-asg`; Vào thời điểm quay, ASG có công suất mong muốn bằng `0`.*

Tôi tiếp tục tạo chính sách mở rộng động theo dõi mục tiêu có tên `Request Over 500 per target`, đặt mục tiêu 500 yêu cầu cho mỗi mục tiêu. Giao diện xác nhận chính sách đã được tạo và ở trạng thái `Enabled`. Không có ảnh nào cho thấy số lượng thiết bị tăng hoặc giảm do chính sách này.

![Chính sách chia tỷ lệ động Yêu cầu Trên 500 cho mỗi mục tiêu ở trạng thái Đã bật](/images/1-worklog/week4/ec2-auto-scaling/dynamic-scaling-policy.png)

*Hình 17. Chính sách theo dõi mục tiêu đã được tạo với mục tiêu 500 yêu cầu cho mỗi mục tiêu; Đây là bản minh họa cấu hình, không phải kết quả thử nghiệm mở rộng quy mô.*

Tôi cũng đã xem biểu đồ về chính sách mở rộng được dự đoán `PredictCPUUtilizationAt15Percent`. Giao diện hiển thị phụ tải quan trắc, phụ tải dự báo, công suất thực tế và công suất dự báo. Biểu đồ cho thấy dữ liệu dự báo có sẵn nhưng cần có thêm lịch sử hoạt động của ASG để xác nhận phân bổ dự báo.

![Biểu đồ tỷ lệ dự đoán so sánh tải và công suất thực tế với các giá trị dự đoán](/images/1-worklog/week4/ec2-auto-scaling/predictive-scaling-forecast.png)

*Hình 18. Biểu đồ dự báo phụ tải và công suất của chính sách mở rộng dự đoán; Biểu đồ này không thể được sử dụng để kết luận rằng ASG đã mở rộng thành công.*

Sau phòng thí nghiệm, theo ghi chú của tôi, tôi đã dọn dẹp ASG, ALB, EC2, RDS, AMI, ảnh chụp nhanh và VPC; Đồng thời kiểm tra dung lượng EBS, Elastic IP và Target Group để hạn chế phát sinh thêm chi phí.

### Ngày 9 tháng 10 năm 2026

#### Lab 6: Nhật ký và số liệu của Amazon CloudWatch

##### Tạo môi trường giám sát bằng CloudFormation

Tôi đã triển khai `FCJ-CloudWatch-Workshop` ngăn xếp ở vùng N. Virginia. Trên tab **Tài nguyên**, ngăn xếp ở trạng thái `CREATE_COMPLETE` và có 42 tài nguyên. Danh sách hiển thị các thông số cấu hình của Hiệp hội SSM, CloudWatch Agent, vai trò IAM, VPC và Internet Gateway. Các thành phần này tạo ra môi trường thực hành để thu thập số liệu và nhật ký từ EC2.

![Tab Stack FCJ-CloudWatch-Workshop CREATE_COMPLETE và Tài nguyên hiển thị 42 tài nguyên](/images/1-worklog/week4/cloudwatch/cloudformation-resources.png)

*Hình 19. CloudFormation đã tạo một ngăn xếp có 42 tài nguyên.*

##### Đọc và trình bày Số liệu CloudWatch

Tôi đã mở CloudWatch Metrics để theo dõi EC2 `CPUUtilization` Và `EBSWriteBytes`. Vì một số liệu là tỷ lệ phần trăm và số liệu còn lại tính số byte nên tôi đã kiểm tra đơn vị và trục Y trước khi so sánh chúng trên cùng một biểu đồ. Tôi đã thêm chú thích ngang tại `5` và chú thích **Bắt đầu công việc** dọc tại `02:40 UTC`. Những chú thích này giúp đọc biểu đồ; họ không tạo cảnh báo CloudWatch.

![Số liệu CloudWatch hiển thị CPUUtilization EBSWriteBytes với chú thích ngang và Bắt đầu công việc](/images/1-worklog/week4/cloudwatch/metrics-annotations.png)

*Hình 20. Biểu đồ số liệu có chú thích ngang và dòng thời gian `Job start`.*

Tiếp theo tôi sử dụng biểu thức `SEARCH` với số liệu thống kê `Average` và thời kỳ `300` giây để tìm nhiều chỉ số CloudWatch Agent cùng lúc. Biểu thức tìm kiếm từ khóa `used` trả về nhiều chuỗi EC2 `disk_used_percent`; Biểu đồ xếp chồng giúp quan sát chúng trên cùng một khung thời gian. Đây là tốc độ sử dụng đĩa, cần được đọc theo đơn vị phần trăm thay vì byte.

![Biểu thức tìm kiếm từ khóa được sử dụng và biểu đồ xếp chồng của disk_used_percent trên nhiều EC2](/images/1-worklog/week4/cloudwatch/disk-search.png)

*Hình 21. `SEARCH` hiển thị `disk_used_percent` chuỗi mà không cần phải chọn từng phiên bản theo cách thủ công.*

Tôi cũng đã lọc không gian tên `CWAgent` qua `exe = cloudwatch` và tên chỉ số `procstat_memory_rss`. Giao diện trả về 5 kết quả. Số liệu này theo dõi dung lượng bộ nhớ thường trú của quy trình CloudWatch Agent; nó khác với `disk_used_percent` và được hiển thị theo byte.

![Bộ lọc cloudwatch CWAgent exe và số liệu procstat_memory_rss trả về 5 kết quả](/images/1-worklog/week4/cloudwatch/procstat-memory.png)

*Hình 22. Tìm số liệu `procstat_memory_rss` của quy trình CloudWatch Agent.*

##### Quản lý và truy vấn Nhật ký CloudWatch

Tôi đã kiểm tra nhóm nhật ký `/ec2/linux/var/log/messages` trong Nhật ký CloudWatch và cập nhật **Lưu giữ** thành `1 week`. Giao diện xác nhận thay đổi thành công và cho thấy nhóm nhật ký có 5 luồng nhật ký tại thời điểm chụp. Khoảng thời gian lưu giữ một tuần sẽ giới hạn lượng dữ liệu nhật ký được lưu giữ trong quá trình thực hiện.

![Nhật ký CloudWatch xác nhận việc lưu giữ một tuần đối với thông báo nhật ký var linux của nhóm nhật ký](/images/1-worklog/week4/cloudwatch/log-retention.png)

*Hình 23. Nhóm nhật ký `/ec2/linux/var/log/messages` đã được thiết lập để giữ lại một tuần.*

Trong CloudWatch Log Analytics, tôi đã chạy truy vấn để nhận `@timestamp` Và `@message`, sắp xếp theo thời gian giảm dần và giới hạn ở `20` và kết quả là:

```text
fields @timestamp, @message
| sort @timestamp desc
| limit 20
```

Truy vấn trả về 20 bản ghi phù hợp trong số 1.798 bản ghi trong vòng một tuần. Những dòng đầu tiên hiển thị `WARN` Và `INFO` tin nhắn có dấu thời gian. Ảnh chụp màn hình xác nhận rằng truy vấn đã chạy thành công; nó không hiển thị bộ lọc riêng cho `ERROR` dòng.

![CloudWatch Log Analytics truy vấn thông báo dấu thời gian và hiển thị 20 trong số 1798 kết quả](/images/1-worklog/week4/cloudwatch/log-query.png)

*Hình 24. Kết quả truy vấn nhật ký được sắp xếp từ mới nhất đến cũ nhất và giới hạn ở 20 dòng.*

## Khó khăn gặp phải

| Vấn đề | Giải pháp |
|---|---|
| Ứng dụng trên EC2 ban đầu không kết nối được với RDS do cấu hình điểm cuối không chính xác. | Kiểm tra nhật ký PM2, chỉnh sửa điểm cuối trong tệp cấu hình và thử lại qua cổng `5000`. |
| Giới hạn vCPU ảnh hưởng đến việc triển khai Akaunting và nâng cấp phiên bản trên Lightsail. | Bỏ qua hai nội dung này trong quá trình thực hành và không ghi lại mức độ hoàn thành. |
| Kết nối với vùng chứa Docker trên cổng `8080` ban đầu được đặt lại vì Nginx chưa khởi động xong. | Hãy kiểm tra nhật ký và trạng thái vùng chứa, sau đó thử lại khi dịch vụ sẵn sàng. |
| Hình ảnh CloudWatch có sẵn không xác nhận bộ lọc số liệu, Cảnh báo, SNS và Trang tổng quan đang hoạt động. | Kiểm tra cấu hình, chạy thử và thêm hình ảnh kết quả trước khi ghi lại quá trình hoàn thành các phần này. |

## Kế hoạch tuần 5

Nội dung dự kiến ​​tiếp tục:

- Đã thêm hình ảnh trang web hiển thị nội dung tùy chỉnh thông qua miền công cộng của Dịch vụ Container Lightsail.
- Xem xét và dọn dẹp `Build-Instance`, Dịch vụ container sau khi thực hành container.
- Kiểm tra giới hạn vCPU trước khi tiếp tục với phiên bản Akaunting và nâng cấp.
- Kiểm tra lại danh sách tài nguyên và chi phí sau khi dọn dẹp phòng thí nghiệm.
- So sánh kích thước `FCAJ-ASG` trong CloudWatch với tên ASG `fcaj-asg` và sửa cấu hình gửi số liệu nếu hai giá trị trùng nhau.
- Đã thêm Lịch sử hoạt động để xác nhận các hành động đã lên lịch, chia tỷ lệ động và chia tỷ lệ dự đoán thực sự thay đổi số lượng EC2 theo cấu hình.
- Kiểm tra bộ lọc số liệu cho nhật ký lỗi, CloudWatch Alarm, SNS và Dashboard; Thêm kết quả thực tế nếu hoàn thành.
- Xem lại và dọn dẹp ngăn xếp CloudFormation cũng như tài nguyên CloudWatch sau khi thực hành.
