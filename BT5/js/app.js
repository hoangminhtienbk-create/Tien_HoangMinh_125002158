/**
 * ==============================================================================
 * BRAND SHOWCASE - DYNAMIC THEME ENGINE
 * Quản lý CSS Variables, Dark/Light Mode, Custom Color Picker & LocalStorage
 * ==============================================================================
 */

// 1. CẤU HÌNH CÁC THEME THƯƠNG HIỆU (BRAND THEMES PRESETS)
const THEME_PRESETS = {
  // Theme 1: Eco Living (Sống Xanh Tự Nhiên)
  eco: {
    id: "eco",
    name: "Eco Living",
    logoText: "VERDANT",
    logoSymbol: "🌿",
    primaryColor: "#10b981",
    primaryGlow: "rgba(16, 185, 129, 0.28)",
    primaryContrast: "#ffffff",
    fontHeading: "'Nunito', sans-serif",
    fontMain: "'Nunito', sans-serif",
    // Palette Light
    light: {
      bg: "#f4fdf8",
      bgSecondary: "#e6f7ef",
      cardBg: "#ffffff",
      textColor: "#064e3b",
      textMuted: "#37725e",
      borderColor: "rgba(16, 185, 129, 0.22)"
    },
    // Palette Dark
    dark: {
      bg: "#0c1512",
      bgSecondary: "#12221c",
      cardBg: "#182e26",
      textColor: "#ecfdf5",
      textMuted: "#9cd8be",
      borderColor: "rgba(16, 185, 129, 0.28)"
    },
    // Nội dung đồng bộ
    content: {
      badge: "PHONG CÁCH BẢO VỆ MÔI TRƯỜNG",
      title: "Sống Xanh Tự Nhiên • Kiến Tạo Tương Lai Bền Vững",
      description: "Đồng hành cùng hành trình bảo vệ hành tinh bằng các giải pháp sinh thái thuần tự nhiên, tuần hoàn và tôn vinh vẻ đẹp nguyên bản của mẹ thiên nhiên.",
      heroBtn: "Khám Phá Bộ Sưu Tập",
      bannerImg: "https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=1600&q=80",
      features: [
        { icon: "🍃", title: "Vật Liệu Thuần Sinh Thái", desc: "100% nguồn gốc hữu cơ có thể phân hủy sinh học, không để lại dấu chân carbon." },
        { icon: "💧", title: "Tiết Kiệm Nguồn Nước", desc: "Quy trình sản xuất khép kín tái sử dụng 95% lượng nước tiêu thụ tự nhiên." },
        { icon: "🌱", title: "Tái Sinh Rừng Tự Nhiên", desc: "Mỗi đơn hàng đóng góp trồng 1 cây xanh bản địa tại các khu bảo tồn quốc gia." }
      ],
      product: {
        badge: "ECO SIGNATURE",
        title: "Verdant Botanical Flask",
        desc: "Bình giữ nhiệt sinh thái chế tác từ sợi tre ép chân không và thép không gỉ tái chế, đồng hành cùng bạn trên mọi nẻo đường sống xanh.",
        price: "650.000 VNĐ",
        img: "https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=800&q=80"
      }
    }
  },

  // Theme 2: Luxury Gold (Đẳng Cấp Hoàng Gia)
  luxury: {
    id: "luxury",
    name: "Luxury Gold",
    logoText: "AURELIA",
    logoSymbol: "👑",
    primaryColor: "#d4af37",
    primaryGlow: "rgba(212, 175, 55, 0.3)",
    primaryContrast: "#0b0c10",
    fontHeading: "'Playfair Display', Georgia, serif",
    fontMain: "'Plus Jakarta Sans', sans-serif",
    // Palette Light
    light: {
      bg: "#faf8f2",
      bgSecondary: "#f4ede0",
      cardBg: "#ffffff",
      textColor: "#1f1b13",
      textMuted: "#6b5d49",
      borderColor: "rgba(212, 175, 55, 0.28)"
    },
    // Palette Dark
    dark: {
      bg: "#0d0c0a",
      bgSecondary: "#171510",
      cardBg: "#1f1c16",
      textColor: "#faf7f0",
      textMuted: "#c5b699",
      borderColor: "rgba(212, 175, 55, 0.32)"
    },
    // Nội dung đồng bộ
    content: {
      badge: "TUYỆT TÁC THƯỢNG LƯU • GIỚI HẠN",
      title: "Đẳng Cấp Thượng Lưu • Tinh Hoa Chế Tác Độc Bản",
      description: "Chạm tới đỉnh cao của sự hoàn mỹ với những thiết kế giới hạn, kết hợp tinh tế giữa di sản hoàng kim và chất lượng thủ công bậc thầy.",
      heroBtn: "Xem Bộ Sưu Tập Hoàng Gia",
      bannerImg: "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=1600&q=80",
      features: [
        { icon: "⚜️", title: "Chế Tác Thủ Công", desc: "Mỗi chi tiết đều được tôi luyện bởi các nghệ nhân kim hoàn trên 30 năm kinh nghiệm." },
        { icon: "💎", title: "Kim Cương Tự Nhiên", desc: "Chứng nhận quốc tế GIA với độ tinh khiết hoàn mỹ và đường cắt chuẩn hoàng gia." },
        { icon: "🏛️", title: "Đặc Quyền Hội Viên VIP", desc: "Thư mời riêng tư tham dự các buổi dạ tiệc đấu giá kín tại Paris và Monaco." }
      ],
      product: {
        badge: "ROYAL LIMITED EDITION",
        title: "Aurelia Chronograph Chrono-Tourbillon",
        desc: "Đồng hồ cơ học lộ cơ mạ vàng 18K nguyên khối, mặt kính sapphire chống lóa và dây da cá sấu Louisiana nhập khẩu.",
        price: "185.000.000 VNĐ",
        img: "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=800&q=80"
      }
    }
  },

  // Theme 3: Cyberpunk Neon (Tương Lai 2077)
  cyberpunk: {
    id: "cyberpunk",
    name: "Cyberpunk 2077",
    logoText: "NEXUS-7",
    logoSymbol: "⚡",
    primaryColor: "#ff007f", // Neon Magenta
    primaryGlow: "rgba(255, 0, 127, 0.35)",
    primaryContrast: "#ffffff",
    fontHeading: "'Orbitron', monospace",
    fontMain: "'Plus Jakarta Sans', sans-serif",
    // Palette Light
    light: {
      bg: "#fcf0f7",
      bgSecondary: "#fae0f0",
      cardBg: "#ffffff",
      textColor: "#2b001a",
      textMuted: "#7a2856",
      borderColor: "rgba(255, 0, 127, 0.25)"
    },
    // Palette Dark
    dark: {
      bg: "#0a000e",
      bgSecondary: "#15021f",
      cardBg: "#1c032a",
      textColor: "#ffecf8",
      textMuted: "#e090cb",
      borderColor: "rgba(255, 0, 127, 0.4)"
    },
    // Nội dung đồng bộ
    content: {
      badge: "KỶ NGUYÊN SỐ 2077 • SYNTHWAVE",
      title: "Đột Phá Tương Lai • Giao Thoa Công Nghệ & Trí Tuệ Nhân Tạo",
      description: "Bước vào thế giới của mạng lưới lượng tử, giao diện thần kinh nhân tạo và ánh sáng neon rực rỡ thách thức mọi giới hạn của thời gian.",
      heroBtn: "Truy Cập Mạng Lưới Neural",
      bannerImg: "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=1600&q=80",
      features: [
        { icon: "🤖", title: "AI Neural Core", desc: "Tích hợp vi xử lý nơ-ron bán dẫn sinh học phản hồi với tốc độ lượng tử micro-giây." },
        { icon: "🔮", title: "Giao Diện Holo-Vision", desc: "Chiếu hình ba chiều tương tác không chạm với độ phân giải siêu mật độ 16K." },
        { icon: "🛸", title: "Mã Hóa Lượng Tử", desc: "Bảo mật tuyệt đối thông tin cá nhân khỏi mọi cuộc tấn công số trong không gian ảo." }
      ],
      product: {
        badge: "CYBER HYPERGEAR",
        title: "Nexus Neural Cyber-Visor v4",
        desc: "Kính thực tế tăng cường AR tương tác sóng não, khung titan siêu nhẹ phủ sơn huỳnh quang tự phát sáng trong bóng đêm.",
        price: "42.500.000 VNĐ",
        img: "https://images.unsplash.com/photo-1535223289827-42f1e9919769?auto=format&fit=crop&w=800&q=80"
      }
    }
  },

  // Theme 4: Modern Tech (Công Nghệ Chuyên Nghiệp)
  tech: {
    id: "tech",
    name: "Modern Tech",
    logoText: "SYNAPSE",
    logoSymbol: "💠",
    primaryColor: "#0284c7",
    primaryGlow: "rgba(2, 132, 199, 0.28)",
    primaryContrast: "#ffffff",
    fontHeading: "'Plus Jakarta Sans', sans-serif",
    fontMain: "'Plus Jakarta Sans', sans-serif",
    // Palette Light
    light: {
      bg: "#f0f9ff",
      bgSecondary: "#e0f2fe",
      cardBg: "#ffffff",
      textColor: "#082f49",
      textMuted: "#365c7a",
      borderColor: "rgba(2, 132, 199, 0.2)"
    },
    // Palette Dark
    dark: {
      bg: "#041019",
      bgSecondary: "#081d2e",
      cardBg: "#0f273d",
      textColor: "#f0f9ff",
      textMuted: "#7dd3fc",
      borderColor: "rgba(2, 132, 199, 0.3)"
    },
    // Nội dung đồng bộ
    content: {
      badge: "NỀN TẢNG ĐÁM MÂY THẾ HỆ MỚI",
      title: "Hạ Tầng Tối Tân • Tối Ưu Năng Suất Kỹ Thuật Số",
      description: "Kiến trúc microservices hiện đại, tối giản, tin cậy cao và tốc độ vận hành thần tốc cho các doanh nghiệp quy mô toàn cầu.",
      heroBtn: "Bắt Đầu Miễn Phí",
      bannerImg: "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&w=1600&q=80",
      features: [
        { icon: "⚡", title: "Độ Trễ Siêu Thấp", desc: "Thời gian phản hồi mạng dưới 5ms với mạng lưới Edge Server đặt tại 120 quốc gia." },
        { icon: "🛡️", title: "Bảo Mật Zero-Trust", desc: "Xác thực danh tính đa lớp và mã hóa dữ liệu end-to-end tiêu chuẩn ngân hàng." },
        { icon: "📊", title: "Phân Tích Realtime", desc: "Bảng điều khiển trực quan hóa hàng tỷ sự kiện dữ liệu mỗi giây không độ trễ." }
      ],
      product: {
        badge: "ENTERPRISE CLOUD",
        title: "Synapse Quantum Developer Pod",
        desc: "Thiết bị phần cứng chuyên dụng tích hợp cụm gia tốc AI và lưu trữ SSD NVMe Gen 5 mã hóa phần cứng.",
        price: "18.900.000 VNĐ",
        img: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80"
      }
    }
  }
};

// 2. QUẢN LÝ TRẠNG THÁI (STATE ENGINE)
const ThemeEngine = {
  // Key lưu trữ trong LocalStorage
  STORAGE_KEY: "brand_theme_config",

  state: {
    themeId: "eco",
    isDark: false,
    customPrimaryColor: null // Khi người dùng tự chọn mã màu qua color picker
  },

  // Khởi tạo hệ thống
  init() {
    this.loadStateFromStorage();
    this.applyTheme(this.state.themeId, false);
    this.applyMode(this.state.isDark, false);
    this.setupListeners();
    this.setupSystemModeDetection();
    this.updateInspector();
  },

  // 1. Tự động nhận diện Dark/Light từ Hệ điều hành (Yêu cầu mở rộng)
  setupSystemModeDetection() {
    // Nếu trong LocalStorage chưa từng lưu cấu hình, kiểm tra tùy chọn OS của người dùng
    const savedConfig = localStorage.getItem(this.STORAGE_KEY);
    if (!savedConfig && window.matchMedia) {
      const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
      this.state.isDark = prefersDark;
      this.applyMode(prefersDark, true);
    }

    // Lắng nghe thay đổi chế độ của OS thời gian thực
    if (window.matchMedia) {
      window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", (e) => {
        // Chỉ tự đổi nếu người dùng chưa can thiệp thủ công gần đây
        console.log("Phát hiện thay đổi chế độ hệ thống:", e.matches ? "Dark" : "Light");
      });
    }
  },

  // 2. Tải cấu hình từ LocalStorage
  loadStateFromStorage() {
    try {
      const saved = localStorage.getItem(this.STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.themeId && THEME_PRESETS[parsed.themeId]) {
          this.state.themeId = parsed.themeId;
        }
        if (typeof parsed.isDark === "boolean") {
          this.state.isDark = parsed.isDark;
        }
        if (parsed.customPrimaryColor) {
          this.state.customPrimaryColor = parsed.customPrimaryColor;
        }
      }
    } catch (err) {
      console.warn("Không thể đọc LocalStorage:", err);
    }
  },

  // 3. Lưu cấu hình vào LocalStorage
  saveStateToStorage() {
    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.state));
    } catch (err) {
      console.warn("Không thể ghi vào LocalStorage:", err);
    }
  },

  // 4. Áp dụng Theme thương hiệu (Thay đổi CSS Variables & Content)
  applyTheme(themeId, shouldSave = true) {
    const theme = THEME_PRESETS[themeId];
    if (!theme) return;

    this.state.themeId = themeId;
    const isDark = this.state.isDark;
    const palette = isDark ? theme.dark : theme.light;

    const root = document.documentElement;

    // Gán các biến CSS cốt lõi vào :root
    const primary = this.state.customPrimaryColor || theme.primaryColor;
    root.style.setProperty("--primary-color", primary);
    root.style.setProperty("--primary-glow", theme.primaryGlow);
    root.style.setProperty("--primary-contrast", theme.primaryContrast);

    root.style.setProperty("--bg-color", palette.bg);
    root.style.setProperty("--bg-secondary", palette.bgSecondary);
    root.style.setProperty("--card-bg", palette.cardBg);
    root.style.setProperty("--text-color", palette.textColor);
    root.style.setProperty("--text-muted", palette.textMuted);
    root.style.setProperty("--border-color", palette.borderColor);

    root.style.setProperty("--font-heading", theme.fontHeading);
    root.style.setProperty("--font-main", theme.fontMain);

    // Đồng bộ nội dung và hình ảnh Banner
    this.updateBrandContent(theme);

    // Cập nhật giao diện nút Toolbar
    document.querySelectorAll(".theme-preset-btn").forEach(btn => {
      const isCurrent = btn.getAttribute("data-theme") === themeId;
      btn.classList.toggle("active", isCurrent);
      btn.setAttribute("aria-checked", isCurrent.toString());
    });

    const labelEl = document.getElementById("currentThemeLabel");
    if (labelEl) labelEl.textContent = theme.name;

    // Cập nhật Color Picker input
    const colorInput = document.getElementById("customColorInput");
    const colorHex = document.getElementById("colorHexDisplay");
    if (colorInput) colorInput.value = primary;
    if (colorHex) colorHex.textContent = primary.toUpperCase();

    if (shouldSave) this.saveStateToStorage();
    this.updateInspector();
  },

  // 5. Áp dụng Dark / Light Mode
  applyMode(isDark, shouldSave = true) {
    this.state.isDark = isDark;
    document.body.classList.toggle("dark-theme", isDark);

    // Áp dụng lại palette tương ứng của theme hiện tại
    const theme = THEME_PRESETS[this.state.themeId];
    if (theme) {
      const palette = isDark ? theme.dark : theme.light;
      const root = document.documentElement;

      root.style.setProperty("--bg-color", palette.bg);
      root.style.setProperty("--bg-secondary", palette.bgSecondary);
      root.style.setProperty("--card-bg", palette.cardBg);
      root.style.setProperty("--text-color", palette.textColor);
      root.style.setProperty("--text-muted", palette.textMuted);
      root.style.setProperty("--border-color", palette.borderColor);
    }

    if (shouldSave) this.saveStateToStorage();
    this.updateInspector();
  },

  // 6. Áp dụng Custom Color từ Color Picker
  applyCustomPrimary(hexColor) {
    this.state.customPrimaryColor = hexColor;
    document.documentElement.style.setProperty("--primary-color", hexColor);
    
    // Tính toán glow mờ
    document.documentElement.style.setProperty("--primary-glow", `${hexColor}44`);

    const colorHex = document.getElementById("colorHexDisplay");
    if (colorHex) colorHex.textContent = hexColor.toUpperCase();

    this.saveStateToStorage();
    this.updateInspector();
  },

  // 7. Đồng bộ hình ảnh Banner & Nội dung tương ứng theo Theme
  updateBrandContent(theme) {
    const c = theme.content;

    // Logo & Biểu tượng
    const logoSymbol = document.getElementById("brandLogoSymbol");
    const logoText = document.getElementById("brandLogoText");
    const footerLogo = document.getElementById("footerLogo");
    if (logoSymbol) logoSymbol.textContent = theme.logoSymbol;
    if (logoText) logoText.textContent = theme.logoText;
    if (footerLogo) footerLogo.textContent = `${theme.logoText} BRAND`;

    // Hero Section
    const badge = document.getElementById("heroBadge");
    const title = document.getElementById("heroTitle");
    const desc = document.getElementById("heroDescription");
    const heroBtn = document.getElementById("heroPrimaryBtn");
    const bannerImg = document.getElementById("heroBannerImg");

    if (badge) badge.textContent = c.badge;
    if (title) title.textContent = c.title;
    if (desc) desc.textContent = c.description;
    if (heroBtn) heroBtn.textContent = c.heroBtn;

    // Hiệu ứng mượt khi đổi ảnh Banner
    if (bannerImg) {
      bannerImg.style.opacity = "0.3";
      setTimeout(() => {
        bannerImg.src = c.bannerImg;
        bannerImg.onload = () => { bannerImg.style.opacity = "1"; };
      }, 150);
    }

    // 3 Cards Đặc Điểm Triết Lý
    c.features.forEach((feat, index) => {
      const icon = document.getElementById(`cardIcon${index + 1}`);
      const titleEl = document.getElementById(`cardTitle${index + 1}`);
      const descEl = document.getElementById(`cardDesc${index + 1}`);
      if (icon) icon.textContent = feat.icon;
      if (titleEl) titleEl.textContent = feat.title;
      if (descEl) descEl.textContent = feat.desc;
    });

    // Sản phẩm Showcase
    const prodBadge = document.getElementById("productBadge");
    const prodTitle = document.getElementById("productTitle");
    const prodDesc = document.getElementById("productDesc");
    const prodPrice = document.getElementById("productPrice");
    const prodImg = document.getElementById("productImg");

    if (prodBadge) prodBadge.textContent = c.product.badge;
    if (prodTitle) prodTitle.textContent = c.product.title;
    if (prodDesc) prodDesc.textContent = c.product.desc;
    if (prodPrice) prodPrice.textContent = c.product.price;
    if (prodImg) {
      prodImg.style.opacity = "0.3";
      setTimeout(() => {
        prodImg.src = c.product.img;
        prodImg.onload = () => { prodImg.style.opacity = "1"; };
      }, 150);
    }
  },

  // 8. Cập nhật bảng kiểm tra CSS Variables thời gian thực (Inspector)
  updateInspector() {
    const rootStyles = getComputedStyle(document.documentElement);

    const primary = rootStyles.getPropertyValue("--primary-color").trim();
    const bg = rootStyles.getPropertyValue("--bg-color").trim();
    const card = rootStyles.getPropertyValue("--card-bg").trim();
    const text = rootStyles.getPropertyValue("--text-color").trim();
    const fontHeading = rootStyles.getPropertyValue("--font-heading").trim();
    const fontMain = rootStyles.getPropertyValue("--font-main").trim();

    // DOM Elements
    const codePrimary = document.getElementById("codePrimary");
    const pvPrimary = document.getElementById("pvPrimary");
    const codeBg = document.getElementById("codeBg");
    const pvBg = document.getElementById("pvBg");
    const codeCard = document.getElementById("codeCard");
    const pvCard = document.getElementById("pvCard");
    const codeText = document.getElementById("codeText");
    const pvText = document.getElementById("pvText");
    const codeFontHeading = document.getElementById("codeFontHeading");
    const codeFontMain = document.getElementById("codeFontMain");
    const modeTag = document.getElementById("inspectorModeTag");

    if (codePrimary) codePrimary.textContent = primary;
    if (pvPrimary) pvPrimary.style.backgroundColor = primary;

    if (codeBg) codeBg.textContent = bg;
    if (pvBg) pvBg.style.backgroundColor = bg;

    if (codeCard) codeCard.textContent = card;
    if (pvCard) pvCard.style.backgroundColor = card;

    if (codeText) codeText.textContent = text;
    if (pvText) pvText.style.backgroundColor = text;

    if (codeFontHeading) codeFontHeading.textContent = fontHeading;
    if (codeFontMain) codeFontMain.textContent = fontMain;

    if (modeTag) {
      modeTag.textContent = this.state.isDark ? "MODE: DARK THEME" : "MODE: LIGHT THEME";
    }
  },

  // 9. Lắng nghe các sự kiện click / change
  setupListeners() {
    // Nút chọn Preset Theme
    document.querySelectorAll(".theme-preset-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        const themeId = btn.getAttribute("data-theme");
        // Reset custom color khi người dùng chọn preset có chủ đích
        this.state.customPrimaryColor = null;
        this.applyTheme(themeId, true);
      });
    });

    // Nút chuyển Dark/Light Mode
    const modeBtn = document.getElementById("modeToggleBtn");
    if (modeBtn) {
      modeBtn.addEventListener("click", () => {
        this.applyMode(!this.state.isDark, true);
      });
    }

    // Custom Color Picker (<input type="color">)
    const colorPicker = document.getElementById("customColorInput");
    if (colorPicker) {
      colorPicker.addEventListener("input", (e) => {
        this.applyCustomPrimary(e.target.value);
      });
    }
  }
};

// Khởi chạy khi DOM sẵn sàng
document.addEventListener("DOMContentLoaded", () => {
  ThemeEngine.init();
});
