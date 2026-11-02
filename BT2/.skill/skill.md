# QUY TẮC PHÁT TRIỂN DỰ ÁN (PROJECT SKILLS & RULES)

## 1. Công nghệ & Kiến trúc
- **Tech Stack:** HTML5 (Semantic), CSS3 (Flexbox/Grid), JavaScript thuần (Vanilla JS, ES6+). Tuyệt đối không dùng framework bên ngoài.
- **Cấu trúc thư mục:**
  - `css/`: Chứa file style tách biệt (`style.css`).
  - `js/`: Chứa file logic tách biệt (`script.js`).
  - `images/`: Chứa tài nguyên hình ảnh chất lượng cao.
  - `.skill/`: Chứa tài liệu quy chuẩn (`skill.md`).
  - `index.html`: File HTML gốc tại thư mục root.

## 2. Tiêu chuẩn Giao diện (UI/UX)
- **Phong cách:** Glassmorphism (giao diện kính mờ, `backdrop-filter: blur()`, viền sáng bán trong suốt, đổ bóng mềm, hình nền phong cảnh thiên nhiên/du lịch sắc nét).
- **Hệ thống Spacing & Grid:** Hệ 4/8px, đảm bảo tính phân cấp thị giác (Visual Hierarchy).
- **Trạng thái tương tác:** Đầy đủ `default`, `hover`, `active`, `focus-visible`, `empty`, `loading`.
- **Độ tương phản & Trợ năng:** Tuân thủ tiêu chuẩn WCAG 2.2 AA (đặc biệt chú ý độ tương phản chữ trên nền kính mờ).

## 3. Quy tắc cho Danh sách (List Rules)
Bắt buộc tích hợp 4 tính năng chuẩn UX cho mọi danh sách dữ liệu:
1. **Tìm kiếm (Search):** Tìm kiếm tức thời theo từ khóa tên địa điểm.
2. **Lọc (Filter):** Lọc theo trạng thái (Tất cả / Đã đến / Chưa đến).
3. **Sắp xếp (Sort):** Sắp xếp theo Tiêu đề (A-Z, Z-A) hoặc Thời gian ghé thăm.
4. **Phân trang (Pagination):** Hỗ trợ chọn số lượng hiển thị (10, 20, 50, All) kèm điều hướng trang trực quan.

## 4. Quản lý Dữ liệu & Lưu trữ
- Quản lý trạng thái bằng JavaScript Object và Array.
- Đồng bộ hóa hai chiều với `LocalStorage` (danh sách lịch trình, thành phố đang chọn, ngày đếm ngược).
- Tự động phục hồi trạng thái khi người dùng tải lại trang (F5) hoặc mở lại trình duyệt.

## 5. Quy trình Làm việc & Tương tác
- **Lập kế hoạch trước khi code:** Luôn phân tích, lập kế hoạch chi tiết trước khi tạo hoặc sửa đổi mã nguồn.
- **Tôn trọng quyền quyết định của người dùng:** Khi có bất kỳ thay đổi kiến trúc, tính năng hoặc giải pháp đánh đổi nào, phải trình bày các lựa chọn để người dùng phê duyệt trước khi thực hiện.

