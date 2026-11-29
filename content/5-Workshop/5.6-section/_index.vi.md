---
title: "Xử lý AI với SQS và Bedrock"
weight: 6
chapter: false
pre: "<b>5.6. </b>"
---

## Sinh câu hỏi bất đồng bộ

API trả về một job thay vì giữ HTTP request chờ Bedrock sinh câu hỏi. Frontend polling trạng thái `Queued`, `Running`, `Succeeded` hoặc `Failed`.

1. API kiểm quyền người dùng, đầu vào và quota yêu cầu; tạo job trong database rồi gửi ID vào SQS.
2. Worker claim job bằng cập nhật database có điều kiện và duy trì lease/heartbeat.
3. Trước mỗi lần gọi model, worker kiểm giới hạn token; ghi nhận token cho sinh câu hỏi, retry và kiểm chứng.
4. Kết quả được parse và kiểm tra cấu trúc. Câu trùng trong lô hoặc với ngân hàng cùng môn/chương bị loại; job ghi tổng số câu đã loại.
5. Kiểm chứng đáp án tùy chọn tạo kết quả `Agree`, `Disagree` hoặc `NotChecked` cho dạng câu được hỗ trợ.
6. Worker lưu câu hỏi nháp và trạng thái hoàn tất job trong cùng transaction, rồi mới xóa message SQS.

Kiểm chứng độc lập áp dụng cho trắc nghiệm, đúng/sai và trả lời ngắn. Câu tự luận cần con người đánh giá. Câu hỏi AI vẫn là bản nháp cho đến khi tác giả rà soát và một người có quyền khác phê duyệt.

## Giao lại message và phục hồi

SQS Standard có thể giao một message nhiều lần. Cơ chế claim job, kiểm attempt và khóa duy nhất theo job/vị trí câu ngăn việc ghi kết quả lặp. Heartbeat gia hạn lease của job và thời gian ẩn message.

Lỗi tạm thời được retry với backoff có giới hạn. Hàng đợi có chính sách DLQ; worker cũng đánh dấu rõ các lỗi kết thúc xử lý. Tác vụ phục hồi xử lý job đang chạy nhưng hết lease và gửi lại job còn Queued do enqueue chưa thành công.

## Kiểm tra

Thử giao message trùng, dừng worker quanh thời điểm commit, timeout, đầu ra AI sai cấu trúc, hết token và hết lease. Dùng fake model cùng kiểm thử tích hợp PostgreSQL trong repo trước khi tiêu credit Bedrock.

Tham khảo: [mã nguồn worker](https://github.com/flwndyy/new-ai-exam-maker/blob/6acd772e1a2206689afb78286a713ed7711c39e6/backend/src/ExamMaker.Application/Ai/Worker/AiJobProcessor.cs), [runbook SQS](https://github.com/flwndyy/new-ai-exam-maker/blob/6acd772e1a2206689afb78286a713ed7711c39e6/docs/runbooks/sqs.md), [test worker](https://github.com/flwndyy/new-ai-exam-maker/blob/6acd772e1a2206689afb78286a713ed7711c39e6/backend/tests/ExamMaker.Infrastructure.Tests/Ai).
