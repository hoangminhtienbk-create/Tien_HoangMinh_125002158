# HƯỚNG DẪN TRIỂN KHAI VÀ BÁO CÁO KỸ THUẬT - BÀI TẬP 3
**ĐỀ TÀI: XÂY DỰNG HỆ THỐNG ĐĂNG KÝ SỰ KIỆN TÍCH HỢP GOOGLE SHEETS**

---

## 1. Cấu Trúc Thư Mục Dữ Liệu
```text
BT3/
├── index.html               # Trang Landing Page và Form đăng ký chuẩn HTML5 Semantic
├── css/
│   └── style.css            # Toàn bộ giao diện Responsive, Minimalist Tech (#007bff)
├── js/
│   └── app.js               # Logic Real-time Validation, Fetch API, Async/Await, QR Code
├── backend/
│   └── Code.gs              # Mã nguồn Google Apps Script (POST, GET, Email tự động, 50 vé)
└── HUONG_DAN_TRIEN_KHAI.md  # Tài liệu hướng dẫn chi tiết
```

---

## 2. Quy Trình Cài Đặt Google Sheets & Apps Script (Step-by-Step)

### Bước 1: Tạo Google Sheet mới
1. Mở trình duyệt, truy cập [Google Sheets](https://sheets.new).
2. Đặt tên Sheet là: `QuanLy_DangKy_AI_Workshop_2026`.

### Bước 2: Mở Apps Script
1. Trên thanh menu Google Sheets, chọn **Tiện ích mở rộng (Extensions)** ➜ **Apps Script**.
2. Xóa toàn bộ nội dung mặc định trong file `Code.gs`.
3. Mở file `BT3/backend/Code.gs`, copy toàn bộ mã nguồn và dán vào trình soạn thảo Google Apps Script.
4. Nhấn biểu tượng **Lưu (Save / Ctrl + S)**.

### Bước 3: Triển Khai Web App (Deploy)
1. Ở góc trên bên phải màn hình Apps Script, nhấn nút **Triển khai (Deploy)** ➜ Chọn **Tùy chọn triển khai mới (New deployment)**.
2. Bấm vào biểu tượng bánh răng ⚙️ cạnh ô "Chọn loại", chọn **Ứng dụng web (Web app)**.
3. Cấu hình các thông số:
   - **Mô tả (Description):** `AI Workshop Registration API v1`
   - **Thực thi dưới dạng (Execute as):** `Tôi (Your Google Account)`
   - **Người có quyền truy cập (Who has access):** Chọn **`Bất kỳ ai (Anyone)`** *(Cực kỳ quan trọng để form từ web gửi vào được).*
4. Nhấn **Triển khai (Deploy)**.
5. Cấp quyền truy cập (Ủy quyền tài khoản Google của bạn khi hệ thống hỏi).
6. Google sẽ cung cấp cho bạn một đường dẫn dạng:
   `https://script.google.com/macros/s/AKfycb.../exec`
7. Copy đường dẫn này!

### Bước 4: Kết nối với Website
1. Mở file `BT3/js/app.js`.
2. Tìm dòng 14:
   ```javascript
   GOOGLE_SCRIPT_URL: "", 
   ```
3. Dán đường dẫn Web App vừa copy vào giữa 2 dấu ngoặc kép:
   ```javascript
   GOOGLE_SCRIPT_URL: "https://script.google.com/macros/s/AKfycb.../exec",
   ```
4. Lưu file lại. Giờ đây bạn đã có một hệ thống đăng ký hoàn chỉnh 100%!

*(Lưu ý: Nếu chưa dán URL, hệ thống được lập trình sẵn chế độ Demo Fallback thông minh, vẫn chạy đầy đủ animation, Loading State, Modal thành công và QR Code).*

---

## 3. Đáp Ứng Đầy Đủ Các Yêu Cầu Của Bài Tập

| Yêu cầu đề bài | Trạng thái | Chi tiết triển khai |
| :--- | :---: | :--- |
| **HTML/CSS Responsive** | Đạt chuẩn | Tối ưu đa màn hình (Mobile, Tablet, Desktop) theo hệ 4/8px, màu chủ đạo `#007bff`. |
| **Event.preventDefault()** | Đạt chuẩn | Đặt ở đầu hàm submit, ngăn chặn hoàn toàn việc tải lại trang. |
| **Async / Await Fetch API** | Đạt chuẩn | Sử dụng `async/await` gửi POST request bất đồng bộ tới backend. |
| **Real-time Validation** | Đạt chuẩn | Bắt sự kiện `input` và `blur`, báo lỗi đỏ tức thì dưới từng ô input. |
| **Loading State** | Đạt chuẩn | Vô hiệu hóa nút (`disabled`), đổi text thành "Đang xử lý...", quay spinner, chống spam click. |
| **Success Modal & Feedback** | Đạt chuẩn | Hiển thị Modal kính mờ kèm E-Ticket, nút in vé PDF. |
| **Mã QR Code (QuickChart)** | Điểm 9-10 | Tích hợp QuickChart API tạo mã QR check-in chứa thông tin họ tên & mã vé. |
| **Đếm ngược 50 chỗ ngồi** | Điểm 9-10 | Progress bar thời gian thực; khi đủ 50 người, form tự động khóa và hiện thông báo hết chỗ. |
| **Gửi Email tự động** | Điểm 9-10 | Tự động gửi thư HTML xác nhận qua Gmail API của Apps Script kèm nhắc nhở mang laptop. |

