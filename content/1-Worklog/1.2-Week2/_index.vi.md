---
title: "Nhật ký công việc tuần 2"
weight: 2
chapter: false
pre: "<b>1.2. </b>"
---

## Mục tiêu tuần 2

- Thực hành xây dựng hệ thống mạng với EC2 Public và EC2 Private.
- Định cấu hình NAT Gateway và kiểm tra kết nối từ máy chủ riêng.
- Làm quen với Trình quản lý hệ thống và điểm cuối kết nối phiên bản EC2.
- Thiết lập giám sát và bắt đầu cấu hình VPN Site-to-Site.

### Nhiệm vụ cần thực hiện trong tuần này

| Thứ hai | Công việc | Ngày bắt đầu | Ngày hoàn thành | Nguồn tài liệu |
|---|---|---|---|---|
| 2 | Triển khai EC2 Công cộng và Riêng tư; kiểm tra quyền truy cập thông qua SSH, Visual Studio Code và Session Manager. | Ngày 21 tháng 9 năm 2026 | Ngày 21 tháng 9 năm 2026 | [Amazon VPC](https://000003.awsstudygroup.com/), [Trình quản lý phiên](https://000058.awsstudygroup.com/) |
| 3 | Cấu hình NAT Gateway và bảng định tuyến cho máy chủ riêng. | Ngày 22 tháng 9 năm 2026 | Ngày 22 tháng 9 năm 2026 | [Những kiến ​​thức cơ bản về mạng với Amazon VPC](https://000003.awsstudygroup.com/) |
| 4 | Giám sát bằng CloudWatch: cảnh báo, SNS, bộ lọc số liệu và Trang tổng quan. | Ngày 23 tháng 9 năm 2026 | Ngày 23 tháng 9 năm 2026 | [Giám sát bằng Amazon CloudWatch](https://000008.awsstudygroup.com/) |
| 5 | Chuẩn bị kết nối VPN Site-to-Site với các cổng cần thiết. | Ngày 24 tháng 9 năm 2026 | Ngày 24 tháng 9 năm 2026 | [Những kiến ​​thức cơ bản về mạng với Amazon VPC](https://000003.awsstudygroup.com/) |

### Kết quả đạt được trong tuần 2

#### Lab 1: Triển khai và truy cập EC2

Tôi đã tạo EC2 Public và EC2 Private, sử dụng SSH và Visual Studio Code để kết nối với máy chủ. Trong quá trình thực hành, tôi đã học được cách điều chỉnh quyền truy cập vào `.pem` key và kiểm tra dịch vụ SSH khi gặp sự cố kết nối.

Tôi cũng thực hành sử dụng Điểm cuối kết nối phiên bản EC2 để truy cập EC2 Private mà không cần sử dụng trực tiếp địa chỉ IP công cộng. Ngoài ra, tôi đã làm quen với AWS Systems Manager và tìm hiểu về khả năng quản lý máy chủ thông qua Session Manager.

#### Bài thực hành 2: Cấu hình NAT Gateway

Tôi đã tạo NAT Gateway và định cấu hình bảng định tuyến cho EC2 Private để kết nối Internet. Sau khi cấu hình xong mình test kết nối bằng lệnh `ping 8.8.8.8` và lưu ý rằng không có mất gói.

Qua bài viết này tôi hiểu rõ hơn về mối quan hệ giữa subnet, bảng định tuyến và NAT Gateway khi triển khai các máy chủ trong Private Subnet.

#### Lab 3: Giám sát tài nguyên AWS

Tôi đã tạo cảnh báo cho NAT Gateway và định cấu hình SNS để nhận thông báo qua email. Tôi đã tạo bộ lọc số liệu từ VPC Flow Logs và xây dựng Bảng thông tin CloudWatch để theo dõi `PacketsDropCount` Và `CPUUtilization`.

Phòng thí nghiệm đã giới thiệu cho tôi nhật ký, số liệu và cảnh báo như những cách để giám sát hệ thống đang chạy.

#### Bài thực hành 4: Chuẩn bị VPN Site-to-Site

Tôi đã tạo EC2 làm Cổng khách hàng, đặt cấu hình Nhóm bảo mật cho SSH, ICMP và IPsec, đồng thời tắt Kiểm tra nguồn/đích.

Tiếp theo, tôi tạo Cổng riêng ảo, Cổng khách hàng và Kết nối VPN trên AWS, sau đó bật Tuyên truyền tuyến đường cho các bảng định tuyến Công cộng và Riêng tư. Phần VPN mới hoàn tất bước chuẩn bị; Công việc tiếp theo là cài đặt và cấu hình Libreswan để thiết lập đường hầm VPN.

#### Khó khăn gặp phải

| Vấn đề | Cách giải quyết hoặc bước tiếp theo |
|---|---|
| `.pem` lỗi cấp phép truy cập tệp chính khi kết nối với SSH. | Kiểm tra và điều chỉnh quyền truy cập tệp khóa; kiểm tra dịch vụ SSH. |
| Cấu hình VPN chưa hoàn tất. | Tiếp tục cài đặt và cấu hình Libreswan để thiết lập đường hầm. |

## Kế hoạch tuần 3

- Thực hành quản lý ảnh chụp nhanh AMI và EBS.
- Chuẩn bị môi trường ứng dụng trên Linux và Windows Server.
- Triển khai Node.js kết nối MariaDB và kiểm tra quyền IAM.
- Tiếp tục cấu hình VPN còn dang dở.
