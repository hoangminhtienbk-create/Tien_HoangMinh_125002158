# BÁO CÁO THIẾT KẾ VÀ HƯỚNG DẪN KỸ THUẬT - BÀI TẬP 4
**ĐỀ TÀI: THIẾT KẾ LANDING PAGE QUẢNG BÁ THƯƠNG HIỆU CAO CẤP (AURA GRAND COUPE 2026)**

---

## 1. Cấu Trúc Thư Mục Dữ Liệu
```text
BT4/
├── index.html            # Cấu trúc HTML5 Semantic, Hero Video, Showroom, Specs Tabs, Promo Modal
├── css/
│   └── style.css         # Hệ thống Design Tokens, Obsidian & Champagne Gold, Responsive, Animations
├── js/
│   └── app.js            # I18n Đa ngôn ngữ, Sticky Header, IntersectionObserver, Color Switcher, Modal
└── HUONG_DAN_SU_DUNG.md  # Tài liệu giải trình thiết kế & hướng dẫn kiểm thử
```

---

## 2. Bảng Đối Soát Toàn Diện Yêu Cầu Đề Bài

| Hạng mục yêu cầu | Tình trạng | Giải pháp kỹ thuật đã triển khai |
| :--- | :---: | :--- |
| **Brand Guidelines (Màu sắc)** | Đạt chuẩn | Tông màu Obsidian Deep (`#0a0b0e`) & Champagne Gold (`#d4af37`), tạo cảm giác sang trọng, độc bản và huyền bí. |
| **Typography Google Fonts** | Đạt chuẩn | Kết hợp font tiêu đề Serif cổ điển **Cinzel** và font nội dung hiện đại **Plus Jakarta Sans**. |
| **Responsive Mobile** | Đạt chuẩn | Menu Hamburger trượt mượt mà; các cột xe và thông số tự động chuyển từ lưới ngang sang dọc; touch target $\ge 44\text{px}$. |
| **Sticky Header** | Đạt chuẩn | Header tự động gắn dính trên cùng và đổi sang nền kính mờ (`backdrop-filter: blur(14px)`) khi cuộn trang $> 60\text{px}$. |
| **Tabs / Accordion** | Đạt chuẩn | Tabs tương tác 4 mục kỹ thuật (Động cơ, Pin, An toàn AI, Nội thất) chuyển đổi mượt mà không reload trang. |
| **Tối ưu hóa (`loading="lazy"`)** | Đạt chuẩn | Áp dụng thuộc tính `loading="lazy"` cho toàn bộ ảnh sản phẩm, tối ưu điểm Lighthouse. |
| **Video Background** | Điểm 9-10 | Hero Section tích hợp Video HTML5 Autoplay, Muted, Loop kèm lớp phủ Cinematic Gradient mờ ảo. |
| **Scroll Reveal (`IntersectionObserver`)** | Điểm 9-10 | Tối ưu hóa hiệu năng render với `IntersectionObserver API` thay vì lắng nghe sự kiện scroll liên tục. |
| **Showroom Tương tác (Color Switcher)** | Điểm 9-10 | Bộ chọn 3 màu ngoại thất (Đen, Đỏ, Trắng) kèm hiệu ứng cross-fade và cập nhật mô tả sơn Ceramic. |
| **Đa ngôn ngữ (I18n VI / EN)** | Điểm 9-10 | Nút chuyển đổi tức thì giữa Tiếng Việt và Tiếng Anh sử dụng từ điển đối tượng JavaScript (`I18N`). |
| **Popup Khuyến mãi (Timed Modal)** | Điểm 9-10 | Tự động xuất hiện sau đúng 10 giây trên trang, tặng voucher giảm 10% kèm tính năng 1-click Copy to Clipboard. |
| **Nút Chat Zalo Cố định** | Điểm 9-10 | Nút nổi góc dưới phải màn hình với hiệu ứng rung nhẹ (`shakePulse`) chu kỳ 5 giây để thu hút khách hàng. |

