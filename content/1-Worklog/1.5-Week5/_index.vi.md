---
title: "Nhật ký công việc tuần 5"
weight: 5
chapter: false
pre: "<b>1.5. </b>"
---

**Thời gian:** 12/10/2026 – 18/10/2026

**Trọng tâm:** Thực hành AWS CLI và Amazon DynamoDB thông qua Console, CloudShell và Python.

## Mục tiêu tuần 5

- Chuẩn bị cho người dùng IAM và EC2 thực hành AWS CLI.
- Cài đặt, đặt cấu hình và kiểm tra AWS CLI với nhiều cấu hình.
- Thao tác S3, SNS và IAM bằng dòng lệnh.
- Tạo VPC, mạng con, Cổng Internet, bảng định tuyến, nhóm bảo mật và EC2 bằng CLI; kiểm tra kết nối SSH.
- Tạo bảng DynamoDB, thao tác với các mục, truy vấn chỉ mục và thực hành Python boto3.
- Lỗi ghi, xử lý và dọn dẹp tài nguyên đã hoàn thành bài tập.

### Nhiệm vụ cần thực hiện trong tuần này

| Thứ hai | Công việc | Ngày bắt đầu | Ngày hoàn thành | Nguồn tài liệu |
|---|---|---|---|---|
| 4 | Thực hành AWS CLI: cài đặt và cấu hình hồ sơ; quản lý IAM, S3, SNS; tạo VPC, khởi chạy EC2 và kiểm tra SSH. | Ngày 14 tháng 10 năm 2026 | Ngày 14 tháng 10 năm 2026 | [AWS CLI](https://000011.awsfcaj.com/) |
| 5 | Thực hành Amazon DynamoDB: tạo bảng, thêm và cập nhật các mục, truy vấn dữ liệu và chỉ mục; Thao tác với bảng Phim bằng Python boto3. | Ngày 15 tháng 10 năm 2026 | Ngày 16 tháng 10 năm 2026 | [Amazon DynamoDB](https://000060.awsfcaj.com/) |

## Kết quả thực tập ngày 14/10/2026

### 1. Chuẩn bị quyền truy cập và máy tập

Tôi đã tạo nhóm IAM `aws-cli` và người dùng để phục vụ thực hành CLI. EC2 chạy Amazon Linux 2023 được sử dụng làm máy làm việc; Tôi kết nối với máy tính bằng SSH qua MobaXterm. Hình ảnh khóa truy cập chỉ dùng để so sánh quá trình thực hiện, không đưa vào nhật ký công việc vì chúng chứa thông tin xác thực.

![Phiên SSH tới Amazon Linux 2023](/images/1-worklog/week5/ec2-ssh-preparation.png)

*Hình 1. Kết nối SSH thành công với EC2 để chạy các lệnh AWS CLI.*

### 2. Cài đặt và cấu hình AWS CLI

Trên EC2, tôi đã tải xuống trình cài đặt AWS CLI v2, giải nén nó, chạy trình cài đặt và sử dụng `aws --version` để xác nhận rằng CLI đã hoạt động. Tôi đã cấu hình hồ sơ `default` Và `devops` với khu vực `ap-southeast-1`, định dạng kết quả `json`. Sau đó tôi đã sử dụng `aws configure get region --profile devops`, `aws configure list` Và `aws configure list-profiles` để kiểm tra cấu hình. Kết quả cho thấy có hai hồ sơ đã được tạo.

![Kiểm tra AWS CLI sau khi cài đặt](/images/1-worklog/week5/aws-cli-version.png)

*Hình 2. `aws --version` lệnh trả về thông tin AWS CLI trên Amazon Linux 2023.*

tôi đã cố gắng `aws ec2 describe-instances --profile devops` ở Singapore và nhận được `Reservations: []`. Kết quả này áp dụng cho hồ sơ và Khu vực hiện được chọn và không đại diện cho các Khu vực khác. các `aws s3 ls --profile devops` lệnh vẫn liệt kê các nhóm hiện có.

### 3. Làm việc với Amazon S3

Tôi đã tạo một nhóm thử nghiệm, thử nghiệm nó với `aws s3 ls`, tập tin đã tạo `text.txt` và tải nó lên với `aws s3 cp`. Lệnh đối tượng danh sách xác minh rằng tệp có trong nhóm. Khi xóa một nhóm, tôi gặp lỗi `BucketNotEmpty`; Sau khi xóa `text.txt`, lệnh xóa nhóm đã hoàn tất. Tên nhóm thử trước đó đã bị từ chối vì nó đã tồn tại trong không gian tên chung S3. Hình ảnh thiết bị đầu cuối ban đầu chứa tên của cá nhân trong tên nhóm nên không thể đăng được.

### 4. Gửi thông báo bằng Amazon SNS

Tôi đã tạo chủ đề SNS `aws-cli` ở Singapore, tôi đã đăng ký địa chỉ email của mình để nhận thông báo và xác nhận đăng ký qua email. Sau đó tôi đã xuất bản tin nhắn thử nghiệm `Hello`; hộp thư nhận được email thông báo. Bước xác nhận là cần thiết vì đăng ký ban đầu đang ở trạng thái `pending confirmation`.

![Trang xác nhận đăng ký SNS](/images/1-worklog/week5/sns-subscription-confirmed.png)

*Hình 3. Đăng ký email về chủ đề SNS đã được xác nhận.*

### 5. Quản lý IAM bằng CLI

tôi đã sử dụng `aws iam create-group` để tạo nhóm `dev`, `aws iam create-user` để tạo người dùng `dev-1`, sau đó sử dụng `aws iam add-user-to-group` để thêm người dùng vào nhóm. kết quả `aws iam get-group --group-name dev` xác nhận rằng nhóm có chứa `dev-1`. Tôi cũng thực hành tạo khóa truy cập cho người dùng và thử thao tác xóa; Hình ảnh ghi lại một lần nhập sai thông số và một lần báo không tìm thấy key. Vì vậy, tôi chỉ xác nhận việc tạo user/group đã thành công chứ không coi bước xóa key là xác minh.

![Tạo nhóm và người dùng IAM bằng AWS CLI](/images/1-worklog/week5/iam-cli-group-user.png)

*Hình 4. Lệnh `get-group` xác nhận người dùng `dev-1` thuộc về nhóm `dev`.*

### 6. Xây dựng VPC và truy cập Internet

Tôi đã tạo VPC `10.0.0.0/16`, sau đó tạo hai mạng con `10.0.1.0/24` Và `10.0.2.0/24`. Mình đã gắn Internet Gateway vào VPC, tạo bảng Route với Route mặc định `0.0.0.0/0` đi qua cổng và liên kết bảng định tuyến với mạng con `10.0.1.0/24`. Các lệnh `describe-vpcs` Và `describe-route-tables` được sử dụng để so sánh trạng thái tài nguyên.

![Tạo VPC bằng AWS CLI và kiểm tra CIDR](/images/1-worklog/week5/vpc-created.png)

*Hình 5. Trạng thái VPC mới `available` với CIDR `10.0.0.0/16`.*

![Lệnh gắn Internet Gateway vào VPC](/images/1-worklog/week5/internet-gateway-cli.png)

*Hình 6. Lệnh gắn Internet Gateway vào VPC đã hoàn tất mà không gặp lỗi.*

![Tạo bảng định tuyến, tuyến mặc định và liên kết mạng con](/images/1-worklog/week5/route-table-associated.png)

*Hình 7. Bảng định tuyến có một tuyến đến Internet và được liên kết với mạng con thử nghiệm.*

### 7. Khởi chạy EC2, kiểm tra SSH và dọn dẹp máy

Tôi đã tạo cặp khóa `MyKeyPair`, đã lưu khóa riêng trong tệp `.pem` với sự cho phép `chmod 400`, sau đó tạo nhóm bảo mật `SSHAccess`. Trong phòng thí nghiệm, tôi đã mở TCP/22 từ `0.0.0.0/0` để thử SSH; Sau khi thực hiện việc này, bạn cần thu hẹp nguồn truy cập hoặc loại bỏ quy tắc này. Tôi đã khởi chạy EC2 `t2.micro` trong mạng con `10.0.1.0/24`. Lệnh kiểm tra cho thấy instance đang ở trạng thái `running` nhưng không có IP công cộng. Sau khi cấp và gán IP Elastic, mình SSH vào máy thành công bằng cặp key. Vào cuối phiên, tôi chấm dứt thử nghiệm EC2 và kiểm tra trạng thái của `terminated`.

![Cấp IP đàn hồi và SSH cho EC2 trong VPC](/images/1-worklog/week5/ec2-elastic-ip-ssh.png)

*Hình 8. Sau khi gán IP đàn hồi, lệnh SSH sẽ mở phiên Amazon Linux 2023.*

![Xác nhận thử nghiệm EC2 đã kết thúc](/images/1-worklog/week5/ec2-terminated.png)

*Hình 9. CLI trả về trạng thái `terminated` cho thử nghiệm EC2.*

## Kết quả thực hành ngày 15/10/2026: Amazon DynamoDB

### 1. Tạo bảng Music và thao tác các mục

Tôi đã tạo bảng `Music` với phím phân vùng `Artist` và sắp xếp khóa `SongTitle`, sau đó thêm các mục có thuộc tính `AlbumTitle` Và `Awards`. Trên Bảng điều khiển DynamoDB, tôi xem danh sách mục, truy vấn theo `Artist`, kết hợp `SongTitle` để tìm một bài hát và cập nhật thuộc tính của mục đó. Tôi cũng đã sử dụng AWS CLI trong CloudShell để tạo bảng, kiểm tra trạng thái của `ACTIVE`, thêm bốn mục, đọc một mục, cập nhật `AlbumTitle`và truy vấn các bài hát của cùng một nghệ sĩ.

### 2. Tạo và truy vấn chỉ mục phụ

Tôi đã tạo một chỉ mục phụ toàn cầu `AlbumTitle-index` cho bảng `Music`, đã kiểm tra chỉ mục được chuyển đến `ACTIVE`, sau đó truy vấn mục theo `AlbumTitle`. Kết quả của Console và CloudShell cho thấy rằng việc truy vấn chỉ mục sẽ trả về các mục phù hợp.

### 3. Thực hành Python boto3 với bảng Movies

Trên máy Windows, tôi đã cài đặt `boto3` và chạy các tập lệnh cho bảng `Movies`: thêm, đọc, cập nhật và xóa phim có điều kiện. Tập lệnh tạo bảng được chạy lại khi bảng đã tồn tại nên nó báo cáo `ResourceInUseException`; yêu cầu `describe-table` xác nhận bảng trong `ACTIVE` trạng thái trước khi tiếp tục hoạt động.

![Thêm phim vào bảng Phim bằng Python boto3](/images/1-worklog/week5/dynamodb-movies-put-item.png)

*Hình 10. Kịch bản thêm một mục vào bảng `Movies` báo cáo thành công.*

![Cập nhật phim trong bảng Phim bằng Python boto3](/images/1-worklog/week5/dynamodb-movies-update-item.png)

*Hình 11. Tập lệnh cập nhật thông tin phim và trả về các thuộc tính mới.*

Tôi tiếp tục tải dữ liệu phim hàng loạt, sử dụng tập lệnh để quét các phim phát hành từ năm 1950 đến năm 1959; Kết quả là `Vertigo`, `East of Eden` Và `12 Angry Men`. Cuối bài có script xóa bảng `Movies` và báo cáo hoàn thành.

![Quét dữ liệu phim theo phạm vi năm bằng Python boto3](/images/1-worklog/week5/dynamodb-movies-scan.png)

*Hình 12. Tập lệnh quét bảng và in phim trong phạm vi năm đã chọn.*

![Thông báo xóa bảng Phim](/images/1-worklog/week5/dynamodb-movies-delete-table.png)

*Hình 13. Kịch bản vào bảng báo cáo `Movies` đã bị xóa.*

## Khó khăn và bài học

| Vấn đề | Cách xử lý hay bài học |
|---|---|
| Tên nhóm S3 đã tồn tại. | Chọn một tên duy nhất khác trước khi tạo nhóm. |
| Không thể xóa nhóm trong khi đối tượng vẫn còn. | Xóa đối tượng trước, sau đó chạy lại lệnh xóa nhóm. |
| EC2 trong mạng con mới không có IP công khai. | Cấp và gán IP đàn hồi, sau đó kiểm tra lại kết nối SSH. |
| Lệnh IAM để xóa khóa truy cập gặp lỗi. | So sánh ID khóa truy cập chính xác và xác minh trạng thái khóa; Những bức ảnh hiện có không chứng minh được rằng khóa đã bị xóa. |
| Chạy lại tập lệnh tạo bảng `Movies` khi bảng đã tồn tại. | Kiểm tra trạng thái bảng bằng cách sử dụng `describe-table`, sau đó tiếp tục hoạt động trên tàu `ACTIVE`. |
| Một số hình ảnh gốc hiển thị khóa truy cập/khóa bí mật. | Đừng đăng những bức ảnh như vậy; Bạn cần xoay hoặc tắt các phím lộ ra trước khi chia sẻ tài liệu. |

## Kế hoạch tiếp theo

- Kiểm tra và dọn sạch các tài nguyên phòng thí nghiệm còn lại như IP đàn hồi, VPC, mạng con, Cổng Internet, bảng định tuyến, nhóm bảo mật, chủ đề SNS, người dùng/khóa IAM và bảng DynamoDB `Music` sau khi lưu lại những bằng chứng cần thiết. Hình ảnh có sẵn xác nhận rằng nhóm thử nghiệm và phiên EC2 cuối cùng đã bị xóa; Tập lệnh Python báo cáo việc xóa bảng `Movies`.
- Tiếp tục bài tập DNS kết hợp với Bộ giải quyết Amazon Route 53 khi quyền tạo môi trường và tài nguyên đáp ứng yêu cầu; Ghi lại riêng biệt kết quả thử nghiệm và triển khai DNS thực tế.
