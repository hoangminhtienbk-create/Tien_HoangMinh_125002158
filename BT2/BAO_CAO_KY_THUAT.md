# BÁO CÁO KỸ THUẬT: DỰ ÁN "WEATHER & TRAVEL PLANNER"

## 1. Tổng quan Kiến trúc Dự án
- **Tech Stack:** HTML5 Semantic, CSS3 (Custom Properties, Flexbox, Grid, Animations), JavaScript ES6+ thuần (Vanilla JS).
- **Cấu trúc thư mục chuẩn hóa:**
  ```text
  BT2/
  ├── .skill/
  │   └── skill.md          # Bộ quy tắc phát triển dự án
  ├── css/
  │   └── style.css         # Toàn bộ mã nguồn giao diện Glassmorphism
  ├── js/
  │   └── script.js         # Toàn bộ mã nguồn logic, LocalStorage & tương tác
  ├── images/               # Tài nguyên hình ảnh phong cảnh
  ├── index.html            # Khung cấu trúc ngữ nghĩa HTML5
  └── BAO_CAO_KY_THUAT.md   # Tài liệu báo cáo kỹ thuật nộp bài
  ```

---

## 2. Tổ chức Dữ liệu (Object & Array)

### 2.1. Quản lý Thời tiết & Địa điểm (Mock Data)
Dữ liệu thời tiết được lưu trong mảng các đối tượng `CITIES_DATA`:
```javascript
const CITIES_DATA = [
  {
    id: "bien-hoa",
    name: "Biên Hòa (Đồng Nai)",
    temp: 33,
    humidity: 65,
    wind: "14 km/h",
    condition: "Nắng nóng rực rỡ",
    conditionType: "sunny",
    themeColor: "#f59e0b",
    themeGlow: "rgba(245, 158, 11, 0.4)",
    suggestion: "Nhiệt độ cao trên 30°C...",
    spotlight: {
      title: "Thác Giang Điền (Đồng Nai)",
      desc: "Dòng thác sinh thái tuyệt đẹp..."
    }
  },
  // Đà Lạt, Vũng Tàu, Sa Pa, Hà Nội...
];
```

### 2.2. Quản lý Lịch trình Du lịch (Itinerary Items)
Mỗi mục lịch trình là một JavaScript Object nằm trong mảng `state.itinerary`:
```javascript
{
  id: "item-1718000000000",
  title: "Ghé thăm Thác Giang Điền chụp ảnh check-in",
  time: "08:30 AM",
  visited: false,
  createdAt: 1718000000000
}
```

---

## 3. Cơ chế Lưu trữ Bền vững (LocalStorage Persistence)

### 3.1. Phân biệt `localStorage.setItem` và `localStorage.getItem`
- `localStorage.setItem(key, value)`:
  - Dùng để ghi hoặc cập nhật dữ liệu vào bộ nhớ cục bộ của trình duyệt.
  - Do `LocalStorage` chỉ hỗ trợ kiểu dữ liệu chuỗi (String), các mảng (Array) hoặc đối tượng (Object) trước khi lưu phải được chuyển đổi thành chuỗi JSON qua hàm `JSON.stringify(object)`.
  - Dữ liệu tồn tại vĩnh viễn cho đến khi bị xóa chủ động bởi người dùng hoặc qua code (`localStorage.removeItem` / `localStorage.clear`).
- `localStorage.getItem(key)`:
  - Dùng để đọc dữ liệu từ `LocalStorage` dựa trên khóa `key`.
  - Trả về chuỗi `String` hoặc `null` nếu khóa không tồn tại.
  - Sau khi lấy chuỗi JSON về, ta sử dụng `JSON.parse(string)` để chuyển ngược lại thành Object/Array trong JavaScript.

### 3.2. Quá trình Đồng bộ 2 chiều (Data Sync Workflow)
1. **Khởi động ứng dụng (`loadStorage`):**
   - Đọc `travel_planner_selected_city` &rarr; Cập nhật thành phố đã chọn trước đó.
   - Đọc `travel_planner_itinerary_items` &rarr; Chuyển qua `JSON.parse()` và gán vào `state.itinerary`.
   - Đọc `travel_planner_countdown_target` &rarr; Khôi phục thời gian đếm ngược.
2. **Khi có thay đổi dữ liệu (`saveStorage`):**
   - Thêm địa điểm mới &rarr; `state.itinerary.unshift(newItem)` &rarr; `saveStorage()`.
   - Đánh dấu đã đến (`toggleVisited`) &rarr; Cập nhật thuộc tính `visited` &rarr; `saveStorage()`.
   - Xóa địa điểm (`deleteItem`) &rarr; Lọc phần tử &rarr; `saveStorage()`.
   - Chọn thành phố khác &rarr; Cập nhật `state.selectedCityId` &rarr; `saveStorage()`.

---

## 4. Các tính năng Nâng cao (Điểm 9 - 10)

1. **Smart Suggestions (Gợi ý trang phục theo nhiệt độ & thời tiết):**
   - Tự động đánh giá nhiệt độ: Dưới 18°C khuyên mặc áo len/khoác gió; trên 30°C khuyên mang mũ rộng vành, kính râm và nước lọc; trời mưa khuyên mang dù gấp và áo mưa.
2. **Export to Text (Xuất file lịch trình .txt):**
   - Định dạng văn bản chi tiết kèm trạng thái check `[X] ĐÃ ĐẾN` / `[ ] CHƯA ĐẾN`.
   - Tạo file trực tiếp trên trình duyệt bằng `new Blob([content], { type: 'text/plain;charset=utf-8' })` và `URL.createObjectURL()`.
3. **Countdown Timer (Đồng hồ đếm ngược chuyến đi):**
   - Cho phép chọn thời điểm khởi hành bằng `<input type="datetime-local">`.
   - Cập nhật thời gian thực từng giây (Ngày : Giờ : Phút : Giây) qua hàm `setInterval()`.
4. **Bộ công cụ danh sách chuẩn UX (.skill rule):**
   - Tìm kiếm tức thời (Search), Lọc theo trạng thái (Tất cả / Đã đến / Chưa đến), Sắp xếp theo tên và thời gian, Phân trang linh hoạt (10, 20, 50, Tất cả).

---

## 5. Kịch bản Video Demo (Dành cho sinh viên)
1. **Bước 1:** Mở file `index.html` trên trình duyệt. Giới thiệu giao diện Glassmorphism với 2 cột (Thời tiết bên trái, Lịch trình bên phải).
2. **Bước 2:** Chọn lần lượt các thành phố (Đà Lạt &rarr; Vũng Tàu &rarr; Biên Hòa), chỉ ra màu sắc chủ đạo và icon thời tiết thay đổi tức thì, kèm gợi ý trang phục và review của Travel Blogger.
3. **Bước 3:** Nhập "Tên địa điểm" và "Thời gian", bấm "Thêm Địa Điểm" &rarr; Địa điểm xuất hiện với animation mượt mà.
4. **Bước 4:** Bấm nút tích xanh để chuyển trạng thái "Đã đến" (gạch ngang chữ). Thử bấm xóa một địa điểm.
5. **Bước 5 (Quan trọng - Chứng minh LocalStorage):** Nhấn phím `F5` hoặc đóng tab mở lại &rarr; Thành phố đang chọn và toàn bộ lịch trình vẫn còn nguyên vẹn.
6. **Bước 6:** Bấm nút "Xuất File .txt" và mở file tải về để minh họa tính năng điểm 10.

