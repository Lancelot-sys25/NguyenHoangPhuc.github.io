---
title: "Nhật ký công việc tuần 11"
weight: 11
chapter: false
pre: "<b>1.11. </b>"
---

**Thời gian tổng hợp:** 23/11/2026 - 29/11/2026

**Trọng tâm:** Các phương pháp nâng cao của Amazon CloudWatch: theo dõi số liệu, phân tích nhật ký, tạo bộ lọc số liệu và quan sát bảng thông tin.

## Mục tiêu tuần 11

- Kiểm tra môi trường phòng thí nghiệm được triển khai bằng AWS CloudFormation.
- Tìm hiểu số liệu CloudWatch, `SEARCH` biểu thức, Toán học số liệu và nhãn động khi xem số liệu trên nhiều phiên bản EC2.
- Giám sát nhật ký hệ thống từ EC2, tạo dữ liệu thử nghiệm và phân tích bằng CloudWatch Logs Insights.
- Tạo bộ lọc số liệu từ nhật ký lỗi, xem đăng ký SNS và tóm tắt số liệu trên trang tổng quan.
- Phân biệt kết quả Console đã được xác nhận với các bước vẫn cần thử nghiệm thêm.

### Nhiệm vụ trong tuần

| Thứ hai | Công việc | Ngày bắt đầu | Ngày hoàn thành | Nguồn tài liệu |
|---|---|---|---|---|
| 4 | Thực hành CloudWatch Advanced: triển khai ngăn xếp, xem số liệu, phân tích nhật ký, tạo bộ lọc số liệu và quan sát bảng thông tin. | Ngày 25 tháng 11 năm 2026 | Ngày 27 tháng 11 năm 2026 | [Lợi thế của CloudWatch](https://000036.awsfcaj.com/h) |

## Thực hành Amazon CloudWatch

### 1. Chuẩn bị môi trường với CloudFormation

Tôi đã mở **CloudFormation → Stacks** ở Khu vực **US East (N. Virginia)** để kiểm tra môi trường trước khi theo dõi CloudWatch. ngăn xếp `AwsWorkshopStack` hiển thị trạng thái `CREATE_COMPLETE`. Trong tab **Sự kiện**, sự kiện ngăn xếp và nhiều tài nguyên phiên bản cũng có trạng thái `CREATE_COMPLETE` vào ngày 1 tháng 11 năm 2026. Tôi cũng xem xét các sự kiện tài nguyên con vì trạng thái tổng thể của ngăn xếp không hiển thị từng bước đã được triển khai như thế nào. Khi tôi gặp lỗi khi tạo hoặc cập nhật ngăn xếp, tab này cũng là nơi đầu tiên tôi tìm ID logic và thông báo nguyên nhân.

![Ngăn xếp CloudFormation AwsWorkshopStack đã hoàn tất](/images/1-worklog/week11/cloudformation-stack-redacted.png)

*Hình 1. Cả ngăn xếp và tài nguyên trong tab Sự kiện đều hiển thị `CREATE_COMPLETE`.*

Môi trường lab có nhiều phiên bản và luồng nhật ký. Do đó, trong các bước sau, hãy chú ý so sánh **tên tài nguyên, Khu vực và khoảng thời gian** để không nhầm lẫn số liệu hoặc nhật ký của phiên bản này với phiên bản khác. Việc chọn đúng nguồn dữ liệu sẽ quyết định kết quả phân tích có ý nghĩa hay không.

### 2. Khám phá số liệu CloudWatch và số liệu toán học

Trong **CloudWatch → Số liệu → Số liệu cổ điển**, tôi xem nhiều chuỗi số liệu EC2 cùng một lúc. Hình ảnh thể hiện sự biểu cảm `SEARCH` được sử dụng để tìm số liệu theo vùng tên, tên chỉ số hoặc thứ nguyên; Các số liệu được hiển thị bao gồm `CPUUtilization`, `disk_used_percent` Và `used`. Tại thời điểm quan sát, Bảng điều khiển đặt **Thống kê = Trung bình** và **Thời gian = 5 phút**. Tôi hiểu rằng mỗi điểm dữ liệu là dữ liệu được tổng hợp trong khoảng thời gian 5 phút, do đó, đừng hiểu đó là phép đo tức thời.

Khi biểu đồ có nhiều đường, hãy thử bật tắt các biểu thức bạn đang vẽ, thay đổi khoảng thời gian và kiểu hiển thị để thấy sự khác biệt. Tôi sử dụng Metric Math với biểu thức `SORT(e1, SUM, DESC, 3)`: `e1` tìm chuỗi số liệu với `SEARCH`, Và `SORT` sắp xếp theo tổng giá trị theo thứ tự giảm dần và lấy ba chuỗi trên cùng trong cửa sổ dữ liệu hiện đang xem. Điều này giúp thu hẹp biểu đồ khi số lượng instance lớn nhưng kết quả xếp hạng vẫn phụ thuộc vào khoảng thời gian và số liệu thống kê được chọn.

Tôi cũng đã thử **nhãn động** với cú pháp `${PROP('Dim.DimName')}` để nhãn đường biểu đồ mang thông tin kích thước, thay vì tên chung như `Expression1`. Xóa nhãn giúp xác định dòng nào thuộc về tài nguyên nào. Một số biểu đồ có tỷ lệ rất khác nhau nên bạn cần đọc tên chỉ số, đơn vị và trục tung trước khi so sánh. Ảnh không hiển thị đầy đủ các biểu thức, đơn vị nên mình chỉ ghi lại các thao tác tìm kiếm, sắp xếp và đặt nhãn có dẫn chứng lên màn hình.

### 3. Kiểm tra nhật ký từ EC2 và tạo dữ liệu thử nghiệm

Trong **Quản lý nhật ký CloudWatch**, tôi đã mở nhóm nhật ký `/ec2/linux/var/log/messages`. Danh sách nhật ký sự kiện hiển thị dấu thời gian và thông báo của `amazon-ssm-agent`, `dhclient` và các tiến trình hệ thống khác. Bước này giúp bạn xác nhận dữ liệu đó từ `/var/log/messages` hiện diện trên CloudWatch trước khi sử dụng Logs Insights để tìm kiếm. Nếu truy vấn không trả về kết quả, tôi sẽ kiểm tra nhóm nhật ký và phát trực tuyến lại trước khi kết luận rằng hệ thống không tạo ra sự kiện.

Tiếp theo tôi chọn phiên bản EC2 `ssmStack/Instance-A/test-instance` và mở phiên Trình quản lý phiên. Loại phiên bản bản ghi hình ảnh EC2 `t4g.micro`, trạng thái **Đang chạy**, **3/3 lần kiểm tra trạng thái đã vượt qua**. Trong thiết bị đầu cuối, một nỗ lực tải `logger.py` từ S3 báo lỗi `404` bởi vì đối tượng không tồn tại; Đường dẫn nhóm ban đầu tôi đã thử cũng cho biết nó không tồn tại khi tôi sử dụng `aws s3 ls`. Tôi đã kiểm tra danh sách nhóm rồi tạo `logger.py` trực tiếp trên máy bằng cách sử dụng `nano`, được cấp quyền thực thi và chạy `python3 logger.py &`.

tôi sử dụng `ps -aux | grep logger` để xác nhận quá trình Python đang chạy, sau đó sử dụng `sudo tail -f /var/log/messages` để xem nhật ký ngay tại nguồn. Các dòng thử nghiệm được dán nhãn `AWS-Workshop-Test` xuất hiện với ba cấp độ `INFO`, `WARN` Và `ERROR`. Việc kiểm tra phiên bản trước giúp tôi phân biệt ba khả năng khi không thấy dữ liệu trên CloudWatch: chương trình chưa ghi nhật ký, nhật ký chưa được chuyển hoặc truy vấn chọn sai phạm vi.

### 4. Truy vấn và trực quan hóa bằng CloudWatch Logs Insights

Tôi đã chọn nhóm nhật ký `/ec2/linux/var/log/messages`, đặt khoảng thời gian **1 giờ** và chạy một truy vấn cơ bản lấy `@timestamp`, `@message`, sắp xếp bản ghi mới nhất trước tiên và giới hạn ở 20 dòng. Bảng điều khiển báo cáo việc hoàn thành truy vấn trên một nhóm nhật ký. Kết quả chứa cả nhật ký hệ thống và các dòng được tạo bởi tập lệnh kiểm tra. Tôi làm quen với cách kết hợp các bước thành một quy trình: chọn trường, lọc, sắp xếp và sau đó giới hạn kết quả.

Sau đó tôi thêm điều kiện lọc `ERROR`:

```text
fields @timestamp, @message
| filter @message like /ERROR/
| sort @timestamp desc
| limit 20
```

Tại thời điểm chụp, màn hình hiển thị **20 trên 63 bản ghi trùng khớp**. Số 20 là giới hạn về số dòng hiển thị chứ không phải tổng số bản ghi lỗi. tôi đã thay thế `ERROR` với `WARN` và tìm thấy 20 trong số 73 bản ghi phù hợp trong một lần chạy khác. Vì tập lệnh tiếp tục tạo nhật ký nên số lượng bản ghi có thể thay đổi khi chạy lại hoặc khi thay đổi khoảng thời gian; Tôi không coi những con số này là tổng cố định của hệ thống.

![Nhật ký các sự kiện lọc thông tin chi tiết LỖI](/images/1-worklog/week11/logs-insights-error-redacted.png)

*Hình 2. Bộ lọc truy vấn Logs Insights `ERROR` trên nhóm nhật ký đang được theo dõi.*

Tôi tiếp tục chuyển từ đọc từng dòng sang **thống kê**. Một truy vấn lọc `ERROR` và sau đó sử dụng `stats count(*) by @logStream` đếm lỗi theo luồng; Hình ảnh thu được ghi lại một luồng với `count(*) = 76` vào thời điểm đó. Một bộ lọc truy vấn khác cho các luồng có `eth0` và sau đó sử dụng `stats count(*) by bin(5m)` để đếm các sự kiện mạng cứ sau 5 phút. Trong tab **Trực quan hóa**, kết quả được vẽ dưới dạng biểu đồ đường để quan sát sự xuất hiện của các sự kiện theo thời gian. Hai truy vấn trả lời hai câu hỏi riêng biệt: lỗi xảy ra ở luồng nào và tần suất các thông báo mạng thay đổi. Tôi đã không sử dụng số sự kiện `eth0` để suy ra số lỗi `ERROR`.

Cuối cùng, tôi lưu truy vấn lọc lỗi dưới dạng `cloudwatch-workshop/ERROR`; Bảng điều khiển hiển thị thông báo rằng nó đã được tạo thành công. Các truy vấn đã lưu giúp tôi mở lại nhanh chóng khi cần kiểm tra lỗi mới mà không cần phải nhập lại toàn bộ quy trình.

### 5. Tạo bộ lọc số liệu và xem kênh thông báo

Từ nhóm nhật ký `/ec2/linux/var/log/messages`, hãy mở **Tạo bộ lọc số liệu** để xác định thông báo lỗi. Trong bước thử nghiệm với dữ liệu mẫu, Bảng điều khiển báo cáo **1 kết quả phù hợp cho mỗi sự kiện**. Sau khi hoàn tất, trang chi tiết nhóm nhật ký hiển thị thông báo **Bộ lọc số liệu `PythonAppErrors` đã được tạo** và số lượng bộ lọc số liệu là `1`. Nhóm nhật ký trong hình ảnh có thời gian lưu giữ **1 tuần**. Tôi hiểu rằng bộ lọc số liệu là một cách để chuyển đổi các sự kiện trong nhật ký khớp với các điều kiện thành dữ liệu số liệu để theo dõi; Kết quả thử nghiệm với một mẫu chỉ chứng minh rằng mẫu phù hợp, nó không chứng minh rằng bộ lọc bao gồm tất cả các định dạng lỗi có thể xảy ra.

![Bộ lọc số liệu PythonAppErrors được tạo](/images/1-worklog/week11/metric-filter-redacted.png)

*Hình 3. CloudWatch xác nhận bộ lọc số liệu đó `PythonAppErrors` đã được tạo.*

Bộ hình ảnh cũng bao gồm trang **Đã xác nhận đăng ký!** của Amazon SNS về các chủ đề liên quan đến cảnh báo CloudWatch. Mình lưu ý là việc đăng ký đã được xác nhận, đây là điều kiện để kênh email nhận được thông báo. Tuy nhiên, hình ảnh không có email cảnh báo vì báo thức được chuyển sang `ALARM`, vì vậy tôi không thể kết luận rằng luồng thông báo lỗi đã được kiểm tra hoàn toàn. Để xác minh đầy đủ, bạn cần tạo đủ sự kiện vượt quá ngưỡng, theo dõi trạng thái cảnh báo và so sánh các email nhận được thực tế.

### 6. Quan sát bảng điều khiển CloudWatch

Tôi mở bảng điều khiển môi trường SSM. Màn hình tập hợp ba biểu đồ `CommandsDeliveryTimedOut`, `CommandsFailed`, `CommandsSucceeded` với số liệu thống kê `Sum`và tiện ích báo thức `PythonApplicationErrorAlarm1`. Tại thời điểm chụp, biểu đồ thời gian chờ và lỗi gần bằng 0, trong khi biểu đồ thành công có điểm dữ liệu. Widget cảnh báo có biểu tượng màu xanh, hiển thị trạng thái bình thường khi quan sát. Đường ngưỡng màu đỏ có chú giải liên quan `ERROR > 10`, nhưng hình ảnh không thể hiện cảnh báo đã vượt quá ngưỡng.

![Bảng điều khiển CloudWatch tập hợp các số liệu và cảnh báo](/images/1-worklog/week11/cloudwatch-dashboard-redacted.png)

*Hình 4. Bảng điều khiển hiển thị số liệu lệnh SSM và tiện ích cảnh báo của ứng dụng Python.*

Giao diện cũng hiển thị **Tự động lưu: Tắt**, nút **Lưu** và thông báo để lưu trang tổng quan sau khi thêm tiện ích. Vì vậy, tôi chỉ ghi lại các widget đang hiển thị trong phiên này; Hình ảnh không chứng minh rằng tất cả các thay đổi đã được lưu. Khi sử dụng bảng điều khiển trong thực tế, tôi sẽ lưu và tải lại trang rồi kiểm tra lại bố cục, số liệu và trạng thái cảnh báo.

## Kết quả đạt được trong tuần 11

Thông qua phòng thí nghiệm, tôi đã kiểm tra ngăn xếp CloudFormation đã hoàn thiện, thực hành tìm kiếm và sắp xếp nhiều chuỗi số liệu, xác nhận tập lệnh kiểm tra ghi nhật ký trên EC2, sử dụng Logs Insights để lọc và tóm tắt dữ liệu, lưu truy vấn lỗi, tạo bộ lọc số liệu `PythonAppErrors`, xác nhận đăng ký SNS và quan sát bảng điều khiển. Bài học quan trọng nhất là xem xét từng bước của chuỗi giám sát: **nguồn nhật ký → nhóm nhật ký → truy vấn hoặc bộ lọc → số liệu và cảnh báo → bảng điều khiển hoặc thông báo**. Mỗi giai đoạn cần phải được kiểm tra riêng trước khi kết thúc toàn bộ quá trình vận hành.

## Khó khăn và bài học

| Vấn đề | Cách xử lý hay bài học |
|---|---|
| Con đường `logger.py` trên S3 trả về lỗi `404`. | Kiểm tra đồ vật và xô; Trong phòng thí nghiệm, tôi đã tạo một tập lệnh trên phiên bản sau đó xác nhận quy trình và đăng nhập bằng `ps` Và `tail`. |
| Biểu đồ Số liệu có nhiều đường với tỷ lệ khác nhau. | Sử dụng `SEARCH`, `SORT`, nhãn động và kiểm tra tên chỉ số, thống kê, khoảng thời gian và đơn vị trước khi so sánh. |
| `limit 20` dễ bị hiểu lầm là chỉ có tổng cộng 20 sự kiện. | Phân biệt số hàng trong bảng với tổng số bản ghi thích hợp được Logs Insights báo cáo. |
| Số nhật ký `ERROR` Và `WARN` khác nhau giữa các truy vấn. | Ghi lại thời gian, thời lượng và coi đó là kết quả của mỗi lần chạy. |
| Bộ lọc số liệu đã được tạo nhưng không có bằng chứng nào cho thấy cảnh báo gửi email cảnh báo. | Kiểm tra riêng biệt việc khớp mẫu, sự tồn tại của bộ lọc, cảnh báo chuyển trạng thái và email đang được nhận. |
| Bảng điều khiển tắt tính năng tự động lưu. | Nhấp vào lưu và sau đó tải lại để kiểm tra xem các thay đổi đã được giữ lại chưa. |

## Kế hoạch tuần 12

- Kiểm tra các số liệu được tạo bởi `PythonAppErrors`, so sánh số sự kiện lỗi trong nhật ký với số liệu trong cùng khoảng thời gian.
- Kiểm tra có kiểm soát để xác nhận trạng thái thay đổi cảnh báo khi vượt quá ngưỡng và SNS gửi thông báo đến đăng ký đã được xác nhận.
- Lưu trang tổng quan, tải lại và kiểm tra các tiện ích vẫn sử dụng số liệu, số liệu thống kê và khoảng thời gian chính xác.
- Tập hợp các truy vấn Thông tin chi tiết về nhật ký thường được sử dụng: lỗi mới nhất, số lỗi theo luồng nhật ký và số lượng sự kiện trong khoảng thời gian 5 phút.
