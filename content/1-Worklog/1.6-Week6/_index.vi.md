---
title: "Nhật ký công việc tuần 6"
weight: 6
chapter: false
pre: "<b>1.6. </b>"
---

**Thời gian:** 19/10/2026 – 25/10/2026

**Trọng tâm:** Thực hành Amazon ElastiCache dành cho Redis và kết nối các ứng dụng Python.

## Mục tiêu tuần 6

- Chuẩn bị nhóm mạng con, quyền truy cập và mạng cho ElastiCache.
- Tạo cụm Redis với chế độ tắt và bật cụm; kiểm tra nút, phân đoạn và điểm cuối.
- Sử dụng Python để kết nối với Redis, thử thao tác dữ liệu, Pub/Sub và RBAC.

### Nhiệm vụ cần thực hiện trong tuần này

| Thứ hai | Công việc | Ngày bắt đầu | Ngày hoàn thành | Nguồn tài liệu |
|---|---|---|---|---|
| 2 | Thực hành Amazon ElastiCache: tạo nhóm mạng con và cụm Redis, kiểm tra khả năng kết nối từ EC2, thao tác dữ liệu bằng Python và đặt cấu hình RBAC. | Ngày 20 tháng 10 năm 2026 | Ngày 21 tháng 10 năm 2026 | [Amazon ElastiCache - Redis](https://000061.awsfcaj.com/) |

## Kết quả thực tập ngày 19/10/2026

Bài tập được chia thành hai phần liên tiếp: chuẩn bị và quan sát các cụm Redis trên AWS Console, sau đó sử dụng Python làm máy khách để kiểm tra khả năng kết nối và xử lý dữ liệu. Tôi ghi lại trạng thái tài nguyên sau mỗi bước vì ElastiCache cần thời gian để chuyển từ `creating` ĐẾN `Available`.

### 1. Chuẩn bị mạng và tạo cụm Redis

Tôi đã tạo người dùng IAM `ElastiCache` để thực hành, đã cài đặt AWS CLI trên Windows và thử nghiệm với `aws --version`. Tài nguyên ElastiCache của bài viết được thao tác trong Khu vực `us-east-1`; Khi kiểm tra bằng CLI thì mình chỉ định Vùng này trong lệnh để tránh đọc nhầm tài nguyên ở Vùng mặc định của máy.

Trước khi tạo cluster, tôi đã tạo nhóm mạng con bộ đệm `subnet-group` với mô tả `test ElastiCache` trong VPC được sử dụng cho phòng thí nghiệm. Lệnh `aws elasticache describe-cache-subnet-groups --cache-subnet-group-name subnet-group --region us-east-1` trả về tên nhóm, VPC và mạng con trong Vùng sẵn sàng `us-east-1a`. Đây là bước giúp xác định vị trí các nút bộ đệm sẽ được đặt trong mạng.

Khi so sánh Console và CLI, tôi thấy nhóm subnet đã được tạo thành công và lệnh mô tả trả về đúng nhóm vừa sử dụng cho bài viết. Mình tách bước kiểm tra này khỏi bước tạo cluster để nếu cluster không khởi tạo được thì chúng ta có thể xác định nguyên nhân là ở cấu hình mạng hay ở cấu hình Redis. Hình ảnh cài đặt AWS CLI và cấu hình thông tin xác thực được lưu giữ trong bộ tài liệu gốc do thông tin đăng nhập.

![Nhóm mạng con đã được tạo](/images/1-worklog/week6/elasticache-subnet-group.png)

*Hình 1. ElastiCache báo cáo việc tạo thành công nhóm mạng con bộ đệm `subnet-group`.*

Trên Bảng điều khiển ElastiCache, tôi đã tạo cụm Redis OSS `my-cluster-disable` với chế độ cụm đã tắt. Ảnh chi tiết cho thấy cụm có một phân đoạn, ba nút bao gồm một chính và hai bản sao, có bật Multi-AZ và tự động chuyển đổi dự phòng. Khi cụm ở trạng thái `Available`, bạn ghi lại điểm cuối chính cho kết nối ghi dữ liệu và điểm cuối của trình đọc để truy cập đọc.

Ở chế độ này, tất cả dữ liệu cụm nằm trong một phân đoạn. Việc có hai bản sao cho phép bạn quan sát sự khác biệt giữa vai trò chính và bản sao trong danh sách nút. Trên trang chi tiết, cả ba nút đều hiển thị `Available` và có điểm cuối riêng. Tôi sử dụng điểm cuối chính trong tập lệnh kết nối thông thường; Hình ảnh không ghi lại lần thử chuyển đổi chính thực tế, vì vậy tôi chỉ xác nhận rằng tính năng tự động chuyển đổi dự phòng đã được bật trong cấu hình.

Tôi tiếp tục tạo ra `my-cluster-enable` với chế độ cụm được bật. Cụm này có ba phân đoạn và tổng cộng chín nút; Giao diện cung cấp điểm cuối cấu hình để máy khách Redis Cluster nhận dạng cấu trúc phân đoạn. Tôi xem danh sách nút và sử dụng AWS CLI để kiểm tra thông tin, trạng thái, thành viên và điểm cuối của nhóm sao chép. Để máy khách EC2 có thể kết nối, tôi đã thêm quy tắc cổng TCP `6379` đối với nhóm bảo mật được sử dụng trong bài viết rồi so sánh cấu hình mạng.

Kết quả `describe-replication-groups` liệt kê các thành viên cụm thuộc ba nhóm nút; Thông tin này khớp với số phân đoạn và nút được hiển thị trên Bảng điều khiển. Tôi sử dụng sự khác biệt giữa điểm cuối chính của cụm có chế độ cụm bị tắt và điểm cuối cấu hình của cụm có chế độ cụm được bật để chọn đúng loại máy khách Python trong phần sau. Quy tắc cổng `6379` chỉ là một phần của kết nối; EC2 và bộ đệm cũng phải nằm trong phạm vi mạng để liên lạc với nhau.

### 2. Tạo một cụm bằng Python và thử RBAC

Tôi đã chạy các tập lệnh Python bằng boto3 để tạo một nhóm sao chép có bật và tắt chế độ cụm, sau đó xem phản hồi API. Phản hồi trả về trạng thái `creating`, nghĩa là yêu cầu đã được chấp nhận và cụm vẫn cần thời gian để khởi tạo; Tôi không coi trạng thái này là bằng chứng cho thấy cụm đã sẵn sàng.

Các tập lệnh SDK giúp tôi thực hiện lại tác vụ tạo tài nguyên bằng mã thay vì chỉ nhấp chuột vào Console. Tôi đọc các trường chính trong phản hồi như ID nhóm sao chép, công cụ, chế độ cụm, số lượng thành viên và trạng thái. Chế độ cụm ngoài cụm và chế độ cụm trên cụm được tạo theo cách này; hình ảnh phản hồi chưa hiển thị toàn bộ vòng đời của chúng nên kết quả được ghi lại chính xác ở cấp API đã nhận được yêu cầu tạo.

Tại phần RBAC khi chạy script tắt cluster mode thì báo `UserGroupNotFound`: nhóm người dùng `mygroup` được tham chiếu nhưng không tồn tại. Tôi đã chạy tập lệnh để tạo người dùng ElastiCache và hai nhóm người dùng `mygroup`, `mygroup2`, sau đó thử lại các tập lệnh để tạo cụm bằng RBAC. Lần chạy tiếp theo trả về nhóm sao chép dưới dạng `creating` và cấu hình để yêu cầu mã hóa khi truyền dữ liệu. Qua lỗi này, tôi hiểu rằng thứ tự chuẩn bị người dùng, nhóm người dùng và cụm bộ đệm phải khớp với các tham chiếu trong cấu hình.

Sau khi tạo nhóm người dùng, tôi nhìn lại nhật ký để xác nhận rằng tập lệnh đã tạo những người dùng cần thiết trước khi tạo nhóm. Cách giải quyết này giải quyết chính xác nguyên nhân gây ra lỗi ban đầu: tên nhóm trong yêu cầu tạo cụm phải tồn tại trước khi ElastiCache nhận được cấu hình RBAC. Tôi cũng phân biệt RBAC của cụm SDK với hai cụm được tạo trên Bảng điều khiển, vì hình ảnh Bảng điều khiển hiển thị cấu hình mã hóa khác; Cài đặt của một cụm không thể được sử dụng để mô tả cụm khác.

![Tạo người dùng và nhóm người dùng ElastiCache](/images/1-worklog/week6/elasticache-user-groups.png)

*Hình 2. Tập lệnh tạo người dùng và nhóm người dùng cần thiết cho RBAC.*

![Tạo cụm Redis với chế độ cụm được bật bằng boto3](/images/1-worklog/week6/elasticache-cluster-enabled-sdk.png)

*Hình 3. API chấp nhận yêu cầu tạo nhóm sao chép có bật chế độ cụm.*

### 3. Kết nối và thao tác dữ liệu từ EC2

Tôi sử dụng EC2 chạy Amazon Linux 2023 làm máy khách trong VPC. Lệnh `pip3` ban đầu không có sẵn nên tôi đã cài đặt `python3-pip` sử dụng `dnf`, sau đó cài đặt thư viện Python `redis`. Kịch bản sử dụng `Redis` để kết nối với điểm cuối chính của cụm bằng RBAC thông qua TLS và xác thực với người dùng; yêu cầu `PING` trả về thông báo kết nối thành công. Với cụm được bật ở chế độ cụm, tôi sử dụng `RedisCluster` và điểm cuối cấu hình; Kịch bản cũng ghi lại kết nối thành công.

Hai thử nghiệm kết nối sử dụng hai cấu hình máy khách khác nhau. Đối với các cụm có RBAC, tập lệnh chuyển thông tin người dùng và bật TLS trước khi gọi `PING`. Khi bật chế độ cụm, tập lệnh sẽ sử dụng `RedisCluster` lớp để làm việc với các cấu trúc nhiều phân đoạn. Thông báo thành công của hai tập lệnh chứng minh rằng máy khách EC2 đã truy cập vào các điểm cuối tương ứng tại thời điểm thử nghiệm nhưng không thay thế việc thử nghiệm hiệu năng hoặc chuyển đổi dự phòng.

Sau khi kết nối, hãy thử các loại dữ liệu và tính năng cơ bản. Đối với chuỗi, tập lệnh ghi khóa `mykey` với TTL là 60 giây, đợi 5 giây rồi đọc lại; log hiển thị giá trị vẫn còn đó và TTL còn lại khoảng 55 giây. Với hàm băm, tôi lưu hai trường `datetime` Và `epochtime`, đọc lại nội dung và theo dõi TTL. Cuối cùng, tập lệnh Pub/Sub đăng ký kênh `mychannel`, xuất bản tin nhắn đầu tiên và tin nhắn thời gian tiếp theo; Nhật ký thuê bao hiển thị tin nhắn đã nhận.

Thử nghiệm TTL cho thấy tuổi thọ của khóa giảm dần sau khi ghi, phù hợp với cách bộ đệm tự động hết hạn dữ liệu. Hash cho phép bạn thu thập nhiều trường thuộc cùng một khóa, vì vậy tôi kiểm tra giá trị đã đọc thay vì chỉ nhìn vào thông báo rằng tập lệnh đã chạy xong. Với Pub/Sub, dòng nhật ký cho thấy người đăng ký đang nghe kênh và nhận tin nhắn đã đăng trong phiên dùng thử; Bài viết này chưa kiểm tra việc lưu trữ thư của người nhận kết nối muộn.

### 4. Tóm tắt kết quả

Tôi đã hoàn thành việc tạo nhóm mạng con, quan sát hai mô hình Redis và kết nối Python từ EC2. Các kết quả có thể được so sánh trực tiếp bao gồm `Available` trạng thái của hai cụm Console, `creating` phản hồi của các bản dựng SDK, `PING` thông báo thành công, giá trị TTL giảm dần và thông báo Pub/Sub xuất hiện cho người đăng ký. Hình ảnh chưa ghi lại các thử nghiệm chuyển đổi dự phòng, đo độ trễ hoặc xác nhận xóa tất cả tài nguyên sau phòng thí nghiệm; Tôi để lại những mục đó trong bài kiểm tra tiếp theo.

## Khó khăn và bài học

| Vấn đề | Cách xử lý hay bài học |
|---|---|
| Tập lệnh tạo báo cáo cụm RBAC `UserGroupNotFound`. | Trước tiên, hãy tạo người dùng và nhóm người dùng ElastiCache, sau đó chạy lại tập lệnh tạo cụm. |
| EC2 ban đầu không có `pip3`. | Cài đặt `python3-pip` sử dụng `dnf`, sau đó cài đặt `redis` thư viện. |
| Lệnh tạo nhóm nhân rộng trả về `creating`. | Đợi tài nguyên chuyển sang `Available` và kiểm tra điểm cuối trước khi kết nối từ máy khách. |
| Hình ảnh cấu hình CLI và kết nối với thông tin đăng nhập. | Chỉ đưa ảnh chứng minh không hiển thị tên cá nhân, khóa truy cập hoặc mật khẩu vào nhật ký làm việc. |

## Kế hoạch tuần 7

- Kiểm tra và làm sạch các cụm ElastiCache, EC2, nhóm mạng con, quy tắc nhóm bảo mật và người dùng/khóa IAM của lab sau khi hoàn thành. Những bức ảnh hiện tại không xác nhận những tài nguyên này đã bị xóa.
