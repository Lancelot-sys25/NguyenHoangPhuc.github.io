---
title: "Nhật ký công việc tuần 3"
weight: 3
chapter: false
pre: "<b>1.3. </b>"
---

## Mục tiêu tuần 3

- Tìm hiểu cách quản lý Ảnh chụp nhanh AMI và EBS.
- Cài đặt môi trường ứng dụng trên Amazon Linux 2023 và Windows Server.
- Triển khai ứng dụng Node.js kết nối MariaDB.
- Tạo và kiểm tra Chính sách IAM giới hạn quyền sử dụng EC2.
- Thực hành truy cập S3 bằng Access Key và IAM Role, sau đó cấu hình website tĩnh trên S3.
- Tìm hiểu về quyền truy cập đối tượng, Lập phiên bản và cách dọn dẹp tài nguyên phòng thí nghiệm.

- Triển khai ứng dụng Node.js trên EC2 kết nối với Amazon RDS MySQL trong VPC riêng.
- Thực hành sao lưu và khôi phục cơ sở dữ liệu bằng RDS Snapshot.

### Nhiệm vụ cần thực hiện trong tuần này

| Thứ hai | Công việc | Ngày bắt đầu | Ngày hoàn thành | Nguồn tài liệu |
|---|---|---|---|---|
| 4 | Kiến thức điện toán cơ bản của EC2: Quản lý AMI, EBS Snapshot và chuẩn bị ứng dụng trên Linux, Windows Server. | Ngày 30 tháng 9 năm 2026 | Ngày 30 tháng 9 năm 2026 | [Những kiến ​​thức điện toán cơ bản với Amazon EC2](https://000004.awsstudygroup.com/) |
| 4 | Vai trò IAM cho EC2: thử tải lên S3 bằng khóa truy cập, sau đó sử dụng vai trò và kiểm tra quyền qua STS. | Ngày 30 tháng 9 năm 2026 | Ngày 30 tháng 9 năm 2026 | [Lập hồ sơ phiên bản với vai trò IAM cho EC2](https://000048.awsstudygroup.com/) |
| 5 | Amazon S3: tạo trang web tĩnh, tìm hiểu quyền truy cập, Lập phiên bản, Sao chép và dọn dẹp nhóm thử nghiệm. | Ngày 1 tháng 10 năm 2026 | Ngày 1 tháng 10 năm 2026 | [Lưu trữ trang web tĩnh với Amazon S3](https://000057.awsstudygroup.com/) |
| 2 | Amazon RDS: xây dựng mạng, kết nối ứng dụng Node.js với MySQL, sao lưu và khôi phục cơ sở dữ liệu. | Ngày 5 tháng 10 năm 2026 | Ngày 5 tháng 10 năm 2026 | [Bắt đầu với Amazon RDS](https://000005.awsstudygroup.com/) |

### Kết quả đạt được trong tuần 3

#### Lab 1: Quản lý ảnh chụp nhanh AMI và EBS

Tôi đã học cách tạo, sử dụng và hủy đăng ký AMI, đồng thời xem hình ảnh máy chủ giúp quá trình triển khai EC2 có thể lặp lại như thế nào.

Tôi cũng thực hành tạo Ảnh chụp nhanh EBS và chuyển ảnh chụp nhanh sang lớp Lưu trữ để tìm hiểu cách tiết kiệm chi phí lưu trữ.

#### Bài 2: Cài đặt môi trường LAMP

Trên Amazon Linux 2023, tôi đã cài đặt Apache, PHP và MariaDB, đồng thời cài đặt phpMyAdmin để hỗ trợ quản lý cơ sở dữ liệu.

Bài tập này đã giới thiệu cho tôi các thành phần cần thiết để lưu trữ một ứng dụng web trên máy chủ Linux.

#### Bài tập 3: Triển khai ứng dụng Node.js

Tôi đã triển khai ứng dụng Node.js, định cấu hình kết nối tới cơ sở dữ liệu MariaDB và kiểm tra ứng dụng qua cổng `5000`.

Quá trình này đã giúp tôi hiểu cách ứng dụng, thời gian chạy, cơ sở dữ liệu và cấu hình mạng phối hợp với nhau.

#### Bài 4: Chuẩn bị môi trường Windows Server

Tôi đã cài đặt XAMPP, Git, Visual Studio Code và Node.js trên Windows Server để chuẩn bị môi trường triển khai ứng dụng.

Thực hành trên cả Linux và Windows giúp tôi làm quen với cách thiết lập các công cụ trên hai hệ điều hành.

#### Bài tập 5: Quản lý quyền truy cập EC2 bằng IAM

Tôi đã tạo Người dùng, Nhóm và Chính sách IAM để giới hạn quyền sử dụng EC2 theo khu vực, kiểu máy, loại phiên bản và loại ổ đĩa EBS.

Sau khi cấu hình, tôi kiểm tra các trường hợp được phép và bị từ chối. Qua đó tôi hiểu rõ hơn về cơ chế Allow và Explicit Deny trong IAM, cũng như tác động của các chính sách đến việc sử dụng tài nguyên.

#### Lab 6: Truy cập S3 từ EC2

Tôi đã kết nối EC2 bằng MobaXterm, sử dụng Python và `boto3` để tải tệp lên Amazon S3 bằng Access Key. Sau đó mình xóa test key và chuyển sang sử dụng IAM Role `EC2RoleS3Upload` gắn liền với EC2.

Tôi đã ghi lại quá trình tải lên thành công bằng cách sử dụng vai trò, kiểm tra danh tính thông qua Dịch vụ mã thông báo bảo mật AWS (STS) và kiểm tra danh sách nhóm bằng lệnh `aws s3 ls`. Thông qua hai phương pháp này, tôi hiểu rõ hơn sự khác biệt giữa Access Key và các quyền tạm thời được cấp thông qua IAM Role.

#### Bài 7: Tạo website tĩnh trên S3

Tôi đã tạo nhóm S3, tải mã nguồn trang web lên và định cấu hình Lưu trữ trang web tĩnh. Tôi tiếp tục thực hành các quyền truy cập đối tượng, ACL và Chặn quyền truy cập công cộng; Hồ sơ cho thấy 183 đối tượng đã được cấp phép thành công.

Phần này cho tôi thấy tại sao quyền truy cập lại quan trọng đối với nội dung trang web tĩnh. Tôi không ghi lại kết quả kiểm tra cuối cùng thông qua điểm cuối của trang web nên tôi chưa thể xác nhận rằng trang web hiển thị chính xác.

#### Bài tập 8: Tìm hiểu về phiên bản và nhân rộng

Tôi đã học Phiên bản nhóm, cách di chuyển các đối tượng giữa các nhóm và Sao chép giữa các khu vực giữa Singapore và N. Virginia. Kỷ lục mới hiện đã xác nhận nghiên cứu; Kết quả kiểm tra từng chức năng vẫn cần được bổ sung trước khi hoàn tất ghi.

#### Bài tập 9: Dọn dẹp tài nguyên

Tôi đã thực hiện các bước để dọn sạch dữ liệu, xóa nhóm lab và kiểm tra Vai trò IAM. Qua quá trình này, tôi hiểu rằng tôi cần phải làm trống nhóm trước khi xóa, ghi lại các phiên bản đối tượng và chỉ xóa các tài nguyên được xác định trong bài tập. Việc thùng không còn trong danh sách cần phải được kiểm tra lại để làm bằng chứng cuối cùng.

#### Bài tập 10: Chuẩn bị mạng cho EC2 và RDS

Tôi đã tạo một VPC riêng bao gồm mạng con công cộng và mạng con riêng tư, Cổng Internet và Nhóm bảo mật được định cấu hình cho EC2 và RDS. Tôi cũng đã tạo Nhóm mạng con DB để đặt cơ sở dữ liệu vào mạng riêng.

Phần này đã giúp tôi hiểu cách EC2 giao tiếp với RDS trong cùng một VPC và tại sao cấu hình mạng lại quan trọng đối với kết nối đó.

![Quá trình tạo VPC, subnet, Internet Gateway và bảng định tuyến đã hoàn tất thành công](/images/1-worklog/week3/rds/vpc-created.png)

*Hình 1. AWS xác nhận việc tạo thành công VPC và tài nguyên mạng của lab.*

![Nhóm bảo mật ec2-sg và rds-sg trong cùng một VPC](/images/1-worklog/week3/rds/security-groups.png)

*Hình 2. Hai nhóm bảo mật `ec2-sg` Và `rds-sg` đã được tạo cho máy chủ ứng dụng và cơ sở dữ liệu.*

![Chọn 2 mạng con riêng tại us-east-1a và us-east-1b cho DB Subnet Group](/images/1-worklog/week3/rds/private-subnets.png)

*Hình 3. Định cấu hình Nhóm mạng con DB với hai mạng con riêng tư trong hai Vùng sẵn sàng.*

#### Bài 11: Triển khai ứng dụng kết nối RDS MySQL

Tôi đã tạo RDS MySQL và thiết lập cơ sở dữ liệu `fcaj`. Phần Kết nối & bảo mật hiển thị điểm cuối, cổng `3306`, Nhóm bảo mật `rds-sg` và trạng thái có thể truy cập công khai `No`.

![Thông tin kết nối cho RDS MySQL với cơ sở dữ liệu fcaj, cổng 3306 và có thể truy cập công khai là Không](/images/1-worklog/week3/rds/rds-connectivity.png)

*Hình 4. Thông tin điểm cuối và cấu hình mạng của RDS được sử dụng để kết nối từ EC2.*

Tôi kết nối từ EC2 với RDS bằng MariaDB Client và sử dụng lệnh `SHOW DATABASES;` để kiểm tra cơ sở dữ liệu `fcaj`.

![MariaDB Client kết nối thành công với RDS và hiển thị cơ sở dữ liệu fcaj](/images/1-worklog/week3/rds/database-connection.png)

*Hình 5. Kết nối thành công sau khi chỉnh sửa tên máy chủ của RDS; Kết quả truy vấn có cơ sở dữ liệu `fcaj`.*

Sau đó, tôi đã tạo bảng `user` và thêm 18 bản ghi mẫu. Tôi kiểm tra dữ liệu bằng lệnh `SELECT * FROM user;`.

![Kết quả thêm 18 bản ghi và truy vấn bảng người dùng trong cơ sở dữ liệu fcaj](/images/1-worklog/week3/rds/sample-records.png)

*Hình 6. Bản ghi thiết bị đầu cuối `Records: 18`, không có bản ghi hoặc cảnh báo trùng lặp và hiển thị dữ liệu trong bảng `user`.*

Tôi đã tải xuống mã nguồn ứng dụng từ GitHub, tệp được định cấu hình `.env`, cài đặt Node.js và PM2 và triển khai ứng dụng trên EC2 qua cổng `5000`. Trong quá trình thực hành, tôi đã kiểm tra lỗi bằng cách sử dụng nhật ký PM2 và sửa lỗi cấu hình sai của điểm cuối RDS.

![Ứng dụng AWS FCAJ Management hiển thị danh sách người dùng trên trình duyệt qua cổng 5000](/images/1-worklog/week3/rds/fcaj-application.png)

*Hình 7. Ứng dụng AWS FCAJ Management hiển thị danh sách các bản ghi trong trình duyệt qua cổng `5000`.*

#### Phòng thí nghiệm 12: Sao lưu và khôi phục RDS

Tôi đã tạo ảnh chụp nhanh và khôi phục cơ sở dữ liệu về phiên bản RDS mới. Phiên bản được khôi phục có điểm cuối riêng, vì vậy tôi cần cập nhật cài đặt kết nối của ứng dụng trước khi sử dụng.

Tôi đã dọn dẹp EC2, RDS, ảnh chụp nhanh, Nhóm mạng con DB, Cổng Internet và VPC sau phòng thí nghiệm để tránh phát sinh thêm chi phí.

#### Khó khăn gặp phải

| Vấn đề | Giải pháp |
|---|---|
| Rất dễ nhầm lẫn AMI với EBS Snapshot vì cả hai đều liên quan đến việc tiết kiệm trạng thái tài nguyên. | Hãy so sánh mục đích sử dụng: AMI dùng để tạo EC2 từ image máy chủ, trong khi EBS Snapshot lưu trữ bản sao của ổ đĩa. |
| Khi triển khai Node.js để kết nối MariaDB, mình cần kiểm tra nhiều thành phần nên rất khó xác định nguyên nhân nếu ứng dụng không truy cập được. | Tôi kiểm tra trạng thái MariaDB, thông tin kết nối trong ứng dụng và cấu hình cổng `5000` từng cái một trước khi thử lại. |
| Các điều kiện trong Chính sách IAM khiến một số thao tác EC2 bị từ chối mặc dù tôi cho rằng chúng đã được cấp quyền. | Tôi so sánh từng điều kiện về Khu vực, kiểu thiết bị, loại phiên bản và EBS; Hãy thử lại các trường hợp Cho phép và Từ chối Rõ ràng để hiểu quy tắc nào được áp dụng. |
| CloudFront và CloudShell bị chặn do yêu cầu xác minh tài khoản. | Theo dõi các yêu cầu hỗ trợ AWS; Chưa có hoạt động triển khai CloudFront thành công nào được ghi lại. |
| Nhập sai chữ in hoa trong bước xác nhận để làm trống thùng. | Sửa chuỗi xác nhận thành `permanently delete` theo yêu cầu trên giao diện. |
| Không rõ vai trò nào có thể bị xóa. | Xem lại danh sách Vai trò IAM và giữ lại các vai trò không xác định mục đích sử dụng. |
| Ứng dụng trên EC2 gặp lỗi do cấu hình sai điểm cuối RDS. | Kiểm tra nhật ký PM2 và chỉnh sửa điểm cuối trong cấu hình kết nối. |

## Kế hoạch tuần 4

- Đã thêm phần trình diễn cho quá trình khôi phục ảnh chụp nhanh.
- Thêm bằng chứng để kiểm tra Phiên bản, Di chuyển đối tượng và Sao chép giữa các khu vực trước khi hoàn tất ghi.
- Xác nhận nhóm lab đã bị xóa và kiểm tra danh sách CloudFront.
- Tiếp tục sử dụng CloudFront sau khi tài khoản được xác minh.
