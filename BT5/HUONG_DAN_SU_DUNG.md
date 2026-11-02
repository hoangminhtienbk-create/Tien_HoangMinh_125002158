# BÁO CÁO THIẾT KẾ VÀ HƯỚNG DẪN KỸ THUẬT - BÀI TẬP 5
**ĐỀ TÀI: BRAND SHOWCASE VỚI TÍNH NĂNG DYNAMIC THEME (CSS VARIABLES & LOCALSTORAGE)**

---

## 1. Cấu Trúc Thư Mục Dữ Liệu
```text
BT5/
├── index.html            # Cấu trúc HTML5 Semantic, Theme Toolbar, Hero Banner, Live CSS Inspector
├── css/
│   └── style.css         # Hệ thống CSS Variables (:root, .dark-theme), Transition 0.5s toàn trang
├── js/
│   └── app.js            # Dynamic Theme Engine, LocalStorage, System Auto Detect, Custom Color Picker
└── HUONG_DAN_SU_DUNG.md  # Tài liệu giải trình kỹ thuật và thuyết minh Prompt
```

---

## 2. Bảng Đối Soát Toàn Diện Yêu Cầu Đề Bài

| Hạng mục yêu cầu | Tình trạng | Chi tiết triển khai kỹ thuật |
| :--- | :---: | :--- |
| **Bắt buộc dùng CSS Variables** | Đạt chuẩn | Khai báo toàn bộ màu sắc và kiểu chữ qua `:root` (`--primary-color`, `--bg-color`, `--card-bg`, `--text-color`, `--font-heading`, `--font-main`). |
| **Sự kiện click đổi giao diện** | Đạt chuẩn | Tương tác 1-chạm mượt mà qua các nút Preset Theme, Switch Dark Mode và Color Picker. |
| **Ghi nhớ bằng `localStorage`** | Đạt chuẩn | Lưu đối tượng JSON `{ themeId, isDark, customPrimaryColor }` dưới key `brand_theme_config`. F5 không bị mất cấu hình. |
| **Responsive Mobile Toolbar** | Đạt chuẩn | Toolbar cố định trên cùng màn hình, co giãn linh hoạt trên điện thoại, nút bấm touch target $\ge 44\text{px}$. |
| **Tối thiểu 3 Theme thương hiệu** | Vượt chuẩn (4 Theme) | **Eco Living** (Xanh ngọc - Nunito), **Luxury Gold** (Vàng đồng - Playfair Display), **Cyberpunk 2077** (Neon Magenta - Orbitron), **Modern Tech** (Xanh dương - Plus Jakarta Sans). |
| **Đồng bộ hình ảnh & nội dung** | Đạt chuẩn | Ảnh Banner Hero, Logo, biểu tượng, sản phẩm và 3 thẻ giá trị cốt lõi tự động đổi đồng bộ 100% theo từng Theme. |
| **Custom Color Picker** | Điểm 9-10 | Tích hợp `<input type="color">` cho phép người dùng tự chọn bất kỳ màu HEX nào; cập nhật tức thì vào biến `--primary-color`. |
| **Hiệu ứng chuyển cảnh 0.5s** | Điểm 9-10 | Thiết lập `transition: background-color 0.5s ease, color 0.5s ease, border-color 0.5s ease` cho toàn bộ phần tử trên trang. |
| **Tự động nhận diện hệ thống** | Điểm 9-10 | Dùng `window.matchMedia('(prefers-color-scheme: dark)')` tự động áp dụng Dark/Light Mode phù hợp với cài đặt Windows/macOS của người dùng trong lần đầu truy cập. |
| **Live CSS Inspector Widget** | Điểm 9-10 | Bảng điều khiển minh bạch ngay trên trang, trực quan hóa giá trị thực tế của các biến CSS trong `:root` theo thời gian thực. |

---

## 3. Thuyết Minh Đoạn Prompt LocalStorage (Theo Lời Khuyên Bài Tập)
Dưới đây là cấu trúc Prompt kỹ thuật chuẩn mà sinh viên sử dụng để điều khiển việc lưu trữ và khôi phục trạng thái giao diện:

> *"Hãy viết một Theme Engine bằng JavaScript thuần quản lý trạng thái giao diện gồm 3 thuộc tính: themeId (chuỗi), isDark (boolean), và customPrimaryColor (chuỗi hex hoặc null).
> 1. Khi người dùng tải trang (DOMContentLoaded), đọc dữ liệu từ `localStorage.getItem('brand_theme_config')`. Nếu có, parse JSON và gọi hàm áp dụng; nếu chưa có, dùng `window.matchMedia('(prefers-color-scheme: dark)')` để tự động nhận diện chế độ hệ thống.
> 2. Khi người dùng bấm đổi Theme, gạt Dark Mode, hoặc chọn màu từ `<input type="color">`, cập nhật các biến CSS trong `:root` thông qua `document.documentElement.style.setProperty()` và ghi đè trạng thái mới nhất vào `localStorage` bằng `JSON.stringify()`.
> 3. Đảm bảo toàn bộ quá trình chuyển đổi giao diện có hiệu ứng transition 0.5s mượt mà và không gây giật lag (FOUC)."*
