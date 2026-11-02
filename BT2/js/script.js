/**
 * WEATHER & TRAVEL PLANNER - JAVASCRIPT CORE MODULE
 * Features:
 * - Weather Dashboard with Dynamic Reactive Theming
 * - Itinerary CRUD with CSS Animations & Transitions
 * - Advanced List Controls: Instant Search, Filter, Sort, Pagination (10, 20, 50, All)
 * - LocalStorage Persistence (Auto restore state on page load / refresh)
 * - Smart Outfit / Activity Suggestion based on Temperature & Weather Condition
 * - Export Itinerary to Plain Text (.txt) using Blob & URL.createObjectURL
 * - Real-time Countdown Timer with setInterval
 */

(function () {
  "use strict";

  /* ==========================================================================
     1. MOCK DATA & CONSTANTS
     ========================================================================== */
  const STORAGE_KEYS = {
    SELECTED_CITY: "travel_planner_selected_city",
    ITINERARY: "travel_planner_itinerary_items",
    COUNTDOWN: "travel_planner_countdown_target"
  };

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
      suggestion: "Nhiệt độ cao trên 30°C! Hãy ưu tiên trang phục mỏng nhẹ, thoáng mát, bôi kem chống nắng và luôn mang theo nước khoáng cùng mũ rộng vành.",
      spotlight: {
        title: "Thác Giang Điền (Đồng Nai)",
        desc: "Dòng thác sinh thái tuyệt đẹp với những mỏm đá tự nhiên trải rộng giữa rừng cây xanh biếc. Rất lý tưởng cho hoạt động cắm trại dã ngoại cuối tuần, chụp ảnh check-in và mở tiệc nướng BBQ ngoài trời."
      }
    },
    {
      id: "da-lat",
      name: "Đà Lạt (Lâm Đồng)",
      temp: 16,
      humidity: 86,
      wind: "9 km/h",
      condition: "Se lạnh nhiều mây",
      conditionType: "cloudy",
      themeColor: "#818cf8",
      themeGlow: "rgba(129, 140, 248, 0.4)",
      suggestion: "Nhiệt độ dưới 18°C mát mẻ và se lạnh! Nên chuẩn bị áo len ấm, áo khoác gió dày dặn cùng một chiếc khăn quàng cổ nhẹ để tự tin dạo phố đêm.",
      spotlight: {
        title: "Hồ Xuân Hương (Đà Lạt)",
        desc: "Trái tim lãng mạn của thành phố mù sương với mặt nước phẳng lặng soi bóng rặng thông cổ thụ. Tuyệt vời nhất khi bạn đạp xe đôi vòng quanh hồ vào sáng sớm hoặc thưởng thức ly cà phê nóng ngắm hoàng hôn buông."
      }
    },
    {
      id: "vung-tau",
      name: "Vũng Tàu (Bà Rịa)",
      temp: 29,
      humidity: 82,
      wind: "22 km/h",
      condition: "Mưa rào từng đợt",
      conditionType: "rainy",
      themeColor: "#38bdf8",
      themeGlow: "rgba(56, 189, 248, 0.4)",
      suggestion: "Thời tiết ven biển có mưa rào rải rác! Bạn nên chuẩn bị dù gấp nhỏ gọn, áo mưa cá nhân và đi giày chống trơn trượt khi di chuyển ngoài trời.",
      spotlight: {
        title: "Bãi Sau (Vũng Tàu)",
        desc: "Bờ biển thoai thoải trải dài với bãi cát vàng óng ả và từng đợt sóng biển êm đềm vỗ bờ. Nơi hoàn hảo để thỏa sức đắm mình trong làn nước biển trong lành, chơi thể thao bãi biển và thưởng thức hải sản tươi ngon."
      }
    },
    {
      id: "sa-pa",
      name: "Sa Pa (Lào Cai)",
      temp: 12,
      humidity: 90,
      wind: "11 km/h",
      condition: "Sương mù & Rét buốt",
      conditionType: "rainy",
      themeColor: "#a855f7",
      themeGlow: "rgba(168, 85, 247, 0.4)",
      suggestion: "Thời tiết rét đậm dưới 15°C kèm sương mù dày! Hãy trang bị áo phao lông vũ, găng tay giữ nhiệt, mũ len ấm và giày đi bộ có độ bám cao.",
      spotlight: {
        title: "Đỉnh Fansipan - Nóc Nhà Đông Dương",
        desc: "Đỉnh núi thiêng liêng sừng sững giữa biển mây trắng bồng bềnh kỳ vĩ. Cơ hội trải nghiệm săn mây đỉnh cao tại cột mốc 3.143m và chiêm ngưỡng quần thể tâm linh tráng lệ."
      }
    },
    {
      id: "ha-noi",
      name: "Hà Nội",
      temp: 25,
      humidity: 68,
      wind: "13 km/h",
      condition: "Nắng thu dịu nhẹ",
      conditionType: "sunny",
      themeColor: "#10b981",
      themeGlow: "rgba(16, 185, 129, 0.4)",
      suggestion: "Thời tiết mùa thu mát dịu lý tưởng (22°C - 26°C)! Thích hợp với mọi trang phục thường ngày thanh lịch, áo sơ mi hoặc blazer nhẹ dạo quanh phố cổ.",
      spotlight: {
        title: "Hồ Hoàn Kiếm & Phố Cổ",
        desc: "Không gian trầm mặc cổ kính với Tháp Rùa huyền thoại nép mình bên mặt nước xanh biếc. Tản bộ quanh phố đi bộ, ngắm lá vàng rơi và thưởng thức hương vị kem Tràng Tiền trứ danh."
      }
    }
  ];

  const DEFAULT_ITINERARY = [
    {
      id: "item-1",
      title: "Ghé thăm Thác Giang Điền chụp ảnh check-in",
      time: "08:30 AM",
      visited: false,
      createdAt: Date.now() - 3600000 * 2
    },
    {
      id: "item-2",
      title: "Thưởng thức ẩm thực đặc sản địa phương",
      time: "12:00 PM",
      visited: true,
      createdAt: Date.now() - 3600000
    },
    {
      id: "item-3",
      title: "Dạo quanh quảng trường & uống cà phê hoàng hôn",
      time: "04:30 PM",
      visited: false,
      createdAt: Date.now()
    }
  ];

  /* ==========================================================================
     2. APPLICATION STATE
     ========================================================================== */
  const state = {
    selectedCityId: "bien-hoa",
    itinerary: [],
    countdownDate: "",
    searchQuery: "",
    filterStatus: "all", // 'all' | 'visited' | 'pending'
    sortBy: "time-asc", // 'time-asc' | 'time-desc' | 'title-asc' | 'title-desc'
    pageSize: 10, // 10 | 20 | 50 | 'all'
    currentPage: 1
  };

  let countdownInterval = null;

  /* ==========================================================================
     3. DOM ELEMENTS
     ========================================================================== */
  const elements = {
    // Weather Module
    citySelect: document.getElementById("citySelect"),
    cityName: document.getElementById("cityNameDisplay"),
    weatherConditionTag: document.getElementById("weatherConditionTag"),
    tempDisplay: document.getElementById("tempDisplay"),
    weatherIconWrapper: document.getElementById("weatherIconWrapper"),
    humidityDisplay: document.getElementById("humidityDisplay"),
    windDisplay: document.getElementById("windDisplay"),
    suggestionTitle: document.getElementById("suggestionTitle"),
    suggestionText: document.getElementById("suggestionText"),
    spotlightTitle: document.getElementById("spotlightTitle"),
    spotlightDesc: document.getElementById("spotlightDesc"),

    // Countdown
    countdownInput: document.getElementById("countdownInput"),
    countdownDays: document.getElementById("countdownDays"),
    countdownHours: document.getElementById("countdownHours"),
    countdownMinutes: document.getElementById("countdownMinutes"),
    countdownSeconds: document.getElementById("countdownSeconds"),
    btnSaveCountdown: document.getElementById("btnSaveCountdown"),

    // Itinerary Form
    itineraryForm: document.getElementById("itineraryForm"),
    inputPlaceName: document.getElementById("inputPlaceName"),
    inputVisitTime: document.getElementById("inputVisitTime"),

    // List Controls (Search / Filter / Sort / PageSize)
    searchInput: document.getElementById("searchInput"),
    filterStatus: document.getElementById("filterStatus"),
    sortOrder: document.getElementById("sortOrder"),
    pageSizeSelect: document.getElementById("pageSizeSelect"),

    // List & Pagination
    itineraryList: document.getElementById("itineraryList"),
    emptyState: document.getElementById("emptyState"),
    itemCounter: document.getElementById("itemCounter"),
    paginationControls: document.getElementById("paginationControls"),

    // Export Action
    btnExportTxt: document.getElementById("btnExportTxt"),
    btnClearAll: document.getElementById("btnClearAll")
  };

  /* ==========================================================================
     4. SVG ICONS REPOSITORY (Crisp, Offline-first)
     ========================================================================== */
  const ICONS = {
    sunny: `
      <svg viewBox="0 0 24 24" fill="none" stroke="#f59e0b" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="12" cy="12" r="5"></circle>
        <line x1="12" y1="1" x2="12" y2="3"></line>
        <line x1="12" y1="21" x2="12" y2="23"></line>
        <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line>
        <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line>
        <line x1="1" y1="12" x2="3" y2="12"></line>
        <line x1="21" y1="12" x2="23" y2="12"></line>
        <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line>
        <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line>
      </svg>
    `,
    rainy: `
      <svg viewBox="0 0 24 24" fill="none" stroke="#38bdf8" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <line x1="16" y1="13" x2="16" y2="21"></line>
        <line x1="8" y1="13" x2="8" y2="21"></line>
        <line x1="12" y1="15" x2="12" y2="23"></line>
        <path d="M20 16.58A5 5 0 0 0 18 7h-1.26A8 8 0 1 0 4 15.25"></path>
      </svg>
    `,
    cloudy: `
      <svg viewBox="0 0 24 24" fill="none" stroke="#cbd5e1" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z"></path>
      </svg>
    `,
    check: `
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
        <polyline points="20 6 9 17 4 12"></polyline>
      </svg>
    `,
    trash: `
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <polyline points="3 6 5 6 21 6"></polyline>
        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
      </svg>
    `,
    clock: `
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="12" cy="12" r="10"></circle>
        <polyline points="12 6 12 12 16 14"></polyline>
      </svg>
    `
  };

  /* ==========================================================================
     5. STORAGE MODULE (Persistence Layer)
     ========================================================================== */
  function loadStorage() {
    try {
      const savedCity = localStorage.getItem(STORAGE_KEYS.SELECTED_CITY);
      if (savedCity && CITIES_DATA.some((c) => c.id === savedCity)) {
        state.selectedCityId = savedCity;
      }

      const savedItinerary = localStorage.getItem(STORAGE_KEYS.ITINERARY);
      if (savedItinerary) {
        state.itinerary = JSON.parse(savedItinerary);
      } else {
        state.itinerary = [...DEFAULT_ITINERARY];
        saveStorage(STORAGE_KEYS.ITINERARY, state.itinerary);
      }

      const savedCountdown = localStorage.getItem(STORAGE_KEYS.COUNTDOWN);
      if (savedCountdown) {
        state.countdownDate = savedCountdown;
      } else {
        // Set default to 7 days from now
        const defaultDate = new Date();
        defaultDate.setDate(defaultDate.getDate() + 7);
        defaultDate.setHours(9, 0, 0, 0);
        state.countdownDate = defaultDate.toISOString().slice(0, 16);
      }
    } catch (e) {
      console.warn("LocalStorage access error:", e);
      state.itinerary = [...DEFAULT_ITINERARY];
    }
  }

  function saveStorage(key, value) {
    try {
      if (typeof value === "object") {
        localStorage.setItem(key, JSON.stringify(value));
      } else {
        localStorage.setItem(key, value);
      }
    } catch (e) {
      console.error("Failed to save to LocalStorage:", e);
    }
  }

  /* ==========================================================================
     6. WEATHER MODULE LOGIC & RENDERING
     ========================================================================== */
  function populateCitySelector() {
    elements.citySelect.innerHTML = "";
    CITIES_DATA.forEach((city) => {
      const option = document.createElement("option");
      option.value = city.id;
      option.textContent = city.name;
      if (city.id === state.selectedCityId) {
        option.selected = true;
      }
      elements.citySelect.appendChild(option);
    });
  }

  function updateWeatherUI(cityId) {
    const city = CITIES_DATA.find((c) => c.id === cityId) || CITIES_DATA[0];
    state.selectedCityId = city.id;
    saveStorage(STORAGE_KEYS.SELECTED_CITY, city.id);

    // Update CSS custom properties for dynamic theme tinting
    document.documentElement.style.setProperty("--weather-theme", city.themeColor);
    document.documentElement.style.setProperty("--weather-theme-glow", city.themeGlow);

    // Populate texts
    elements.cityName.textContent = city.name;
    elements.weatherConditionTag.textContent = city.condition;
    elements.tempDisplay.textContent = `${city.temp}°C`;
    elements.humidityDisplay.textContent = `${city.humidity}%`;
    elements.windDisplay.textContent = city.wind;

    // Weather icon injection
    elements.weatherIconWrapper.innerHTML = ICONS[city.conditionType] || ICONS.sunny;

    // Smart Suggestion (Requirement 4.1)
    elements.suggestionTitle.textContent = `Khuyên dùng cho ${city.name} (${city.temp}°C)`;
    elements.suggestionText.textContent = city.suggestion;

    // Travel Blogger Spotlight
    elements.spotlightTitle.textContent = city.spotlight.title;
    elements.spotlightDesc.textContent = city.spotlight.desc;
  }

  /* ==========================================================================
     7. COUNTDOWN TIMER MODULE (Requirement 4.3)
     ========================================================================== */
  function initCountdown() {
    if (state.countdownDate) {
      elements.countdownInput.value = state.countdownDate;
    }

    function calculateTime() {
      if (!state.countdownDate) return;

      const targetTime = new Date(state.countdownDate).getTime();
      const now = new Date().getTime();
      const difference = targetTime - now;

      if (difference <= 0) {
        elements.countdownDays.textContent = "00";
        elements.countdownHours.textContent = "00";
        elements.countdownMinutes.textContent = "00";
        elements.countdownSeconds.textContent = "00";
        return;
      }

      const days = Math.floor(difference / (1000 * 60 * 60 * 24));
      const hours = Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((difference % (1000 * 60)) / 1000);

      elements.countdownDays.textContent = String(days).padStart(2, "0");
      elements.countdownHours.textContent = String(hours).padStart(2, "0");
      elements.countdownMinutes.textContent = String(minutes).padStart(2, "0");
      elements.countdownSeconds.textContent = String(seconds).padStart(2, "0");
    }

    calculateTime();
    if (countdownInterval) clearInterval(countdownInterval);
    countdownInterval = setInterval(calculateTime, 1000);
  }

  function handleSaveCountdown() {
    const val = elements.countdownInput.value;
    if (!val) {
      alert("Vui lòng chọn ngày và giờ khởi hành hợp lệ.");
      return;
    }
    state.countdownDate = val;
    saveStorage(STORAGE_KEYS.COUNTDOWN, val);
    initCountdown();
  }

  /* ==========================================================================
     8. ITINERARY LIST CONTROLS: SEARCH, FILTER, SORT & PAGINATION
     ========================================================================== */
  function getFilteredAndSortedList() {
    let result = [...state.itinerary];

    // 1. Search Query Filter
    if (state.searchQuery.trim() !== "") {
      const q = state.searchQuery.trim().toLowerCase();
      result = result.filter(
        (item) => item.title.toLowerCase().includes(q) || item.time.toLowerCase().includes(q)
      );
    }

    // 2. Status Filter
    if (state.filterStatus === "visited") {
      result = result.filter((item) => item.visited);
    } else if (state.filterStatus === "pending") {
      result = result.filter((item) => !item.visited);
    }

    // 3. Sorting
    result.sort((a, b) => {
      switch (state.sortBy) {
        case "title-asc":
          return a.title.localeCompare(b.title, "vi");
        case "title-desc":
          return b.title.localeCompare(a.title, "vi");
        case "time-asc":
          return a.time.localeCompare(b.time);
        case "time-desc":
          return b.time.localeCompare(a.time);
        default:
          return b.createdAt - a.createdAt;
      }
    });

    return result;
  }

  function renderItinerary() {
    const processedList = getFilteredAndSortedList();
    const totalItems = processedList.length;

    // Pagination calculations
    const itemsPerPage = state.pageSize === "all" ? totalItems : parseInt(state.pageSize, 10);
    const totalPages = itemsPerPage > 0 ? Math.ceil(totalItems / itemsPerPage) : 1;

    // Sanitize current page
    if (state.currentPage > totalPages) {
      state.currentPage = totalPages || 1;
    }
    if (state.currentPage < 1) {
      state.currentPage = 1;
    }

    // Slice items for current page
    let pageItems = processedList;
    if (state.pageSize !== "all" && totalItems > 0) {
      const startIndex = (state.currentPage - 1) * itemsPerPage;
      pageItems = processedList.slice(startIndex, startIndex + itemsPerPage);
    }

    // Update Counter
    elements.itemCounter.textContent = `Hiển thị ${pageItems.length} / ${state.itinerary.length} địa điểm`;

    // Empty State Handling
    if (totalItems === 0) {
      elements.itineraryList.innerHTML = "";
      elements.emptyState.style.display = "flex";
      elements.paginationControls.innerHTML = "";
      return;
    }

    elements.emptyState.style.display = "none";
    elements.itineraryList.innerHTML = "";

    // Render Items
    pageItems.forEach((item, index) => {
      const li = document.createElement("li");
      li.className = `itinerary-item ${item.visited ? "visited" : ""}`;
      li.dataset.id = item.id;

      const itemNumber = (state.pageSize === "all" ? 0 : (state.currentPage - 1) * itemsPerPage) + index + 1;

      li.innerHTML = `
        <div class="item-left-content">
          <div class="item-badge-index">${itemNumber}</div>
          <div class="item-details">
            <h3 class="item-title">${escapeHTML(item.title)}</h3>
            <div class="item-meta">
              <span class="item-time-pill">
                ${ICONS.clock}
                ${escapeHTML(item.time)}
              </span>
              <span>${item.visited ? "• Đã hoàn thành" : "• Kế hoạch sắp tới"}</span>
            </div>
          </div>
        </div>
        <div class="item-actions">
          <button type="button" class="btn-action-icon btn-action-check" title="${item.visited ? "Đánh dấu chưa đến" : "Đánh dấu đã đến"}" data-action="toggle" data-id="${item.id}">
            ${ICONS.check}
          </button>
          <button type="button" class="btn-action-icon btn-action-delete" title="Xóa địa điểm này" data-action="delete" data-id="${item.id}">
            ${ICONS.trash}
          </button>
        </div>
      `;

      elements.itineraryList.appendChild(li);
    });

    renderPagination(totalPages);
  }

  function renderPagination(totalPages) {
    if (totalPages <= 1 || state.pageSize === "all") {
      elements.paginationControls.innerHTML = "";
      return;
    }

    let html = `
      <button class="btn-page" data-page="prev" ${state.currentPage === 1 ? "disabled" : ""}>&laquo;</button>
    `;

    for (let i = 1; i <= totalPages; i++) {
      html += `
        <button class="btn-page ${i === state.currentPage ? "active" : ""}" data-page="${i}">${i}</button>
      `;
    }

    html += `
      <button class="btn-page" data-page="next" ${state.currentPage === totalPages ? "disabled" : ""}>&raquo;</button>
    `;

    elements.paginationControls.innerHTML = html;
  }

  /* ==========================================================================
     9. ACTIONS & CRUD OPERATIONS
     ========================================================================== */
  function handleAddItem(e) {
    e.preventDefault();

    const titleInput = elements.inputPlaceName;
    const timeInput = elements.inputVisitTime;

    const title = titleInput.value.trim();
    const time = timeInput.value.trim();

    let hasError = false;

    if (!title) {
      titleInput.classList.add("error");
      setTimeout(() => titleInput.classList.remove("error"), 600);
      hasError = true;
    }

    if (!time) {
      timeInput.classList.add("error");
      setTimeout(() => timeInput.classList.remove("error"), 600);
      hasError = true;
    }

    if (hasError) return;

    const newItem = {
      id: "item-" + Date.now(),
      title: title,
      time: time,
      visited: false,
      createdAt: Date.now()
    };

    state.itinerary.unshift(newItem);
    saveStorage(STORAGE_KEYS.ITINERARY, state.itinerary);

    // Reset inputs
    titleInput.value = "";
    timeInput.value = "";
    titleInput.focus();

    // Rerender list
    renderItinerary();
  }

  function handleListClick(e) {
    const btn = e.target.closest("button[data-action]");
    if (!btn) return;

    const action = btn.dataset.action;
    const id = btn.dataset.id;
    const itemElement = btn.closest(".itinerary-item");

    if (action === "toggle") {
      const item = state.itinerary.find((it) => it.id === id);
      if (item) {
        item.visited = !item.visited;
        saveStorage(STORAGE_KEYS.ITINERARY, state.itinerary);
        renderItinerary();
      }
    } else if (action === "delete") {
      if (itemElement) {
        // Smooth CSS exit transition
        itemElement.classList.add("removing");
        setTimeout(() => {
          state.itinerary = state.itinerary.filter((it) => it.id !== id);
          saveStorage(STORAGE_KEYS.ITINERARY, state.itinerary);
          renderItinerary();
        }, 220);
      }
    }
  }

  function handleClearAll() {
    if (state.itinerary.length === 0) return;
    if (confirm("Bạn có chắc chắn muốn xóa toàn bộ danh sách lịch trình?")) {
      state.itinerary = [];
      saveStorage(STORAGE_KEYS.ITINERARY, state.itinerary);
      renderItinerary();
    }
  }

  /* ==========================================================================
     10. EXPORT DATA TO TEXT FILE (Requirement 4.2)
     ========================================================================== */
  function exportToTxt() {
    if (state.itinerary.length === 0) {
      alert("Lịch trình hiện đang trống, chưa có dữ liệu để xuất file!");
      return;
    }

    const currentCity = CITIES_DATA.find((c) => c.id === state.selectedCityId) || CITIES_DATA[0];
    const dateFormatted = new Date().toLocaleDateString("vi-VN", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });

    let content = `==========================================================\n`;
    content += `        KẾ HOẠCH DU LỊCH & THỜI TIẾT (TRAVEL PLANNER)     \n`;
    content += `==========================================================\n\n`;
    content += `Thời gian xuất: ${dateFormatted}\n`;
    content += `Điểm đến hiện tại: ${currentCity.name}\n`;
    content += `Thời tiết: ${currentCity.temp}°C - ${currentCity.condition} (Độ ẩm: ${currentCity.humidity}%)\n`;
    content += `Gợi ý trang phục: ${currentCity.suggestion}\n`;
    if (state.countdownDate) {
      content += `Thời gian khởi hành dự kiến: ${state.countdownDate}\n`;
    }
    content += `\n----------------------------------------------------------\n`;
    content += `DANH SÁCH LỊCH TRÌNH CHI TIẾT (${state.itinerary.length} ĐỊA ĐIỂM)\n`;
    content += `----------------------------------------------------------\n\n`;

    state.itinerary.forEach((item, index) => {
      const status = item.visited ? "[X] ĐÃ ĐẾN" : "[ ] CHƯA ĐẾN";
      content += `${index + 1}. ${status} | ${item.time} - ${item.title}\n`;
    });

    content += `\n==========================================================\n`;
    content += `Chúc bạn có một chuyến đi an toàn và tràn ngập niềm vui!\n`;
    content += `==========================================================\n`;

    // Generate Blob and download
    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const downloadUrl = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = downloadUrl;
    link.download = `Lich-Trinh-${currentCity.id}-${Date.now()}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(downloadUrl);
  }

  /* ==========================================================================
     11. HELPER UTILITIES
     ========================================================================== */
  function escapeHTML(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  /* ==========================================================================
     12. EVENT LISTENERS & INITIALIZATION
     ========================================================================== */
  function attachEventListeners() {
    // City change
    elements.citySelect.addEventListener("change", (e) => {
      updateWeatherUI(e.target.value);
    });

    // Itinerary Form submission
    elements.itineraryForm.addEventListener("submit", handleAddItem);

    // List item events (delegated for toggle & delete)
    elements.itineraryList.addEventListener("click", handleListClick);

    // Clear all
    if (elements.btnClearAll) {
      elements.btnClearAll.addEventListener("click", handleClearAll);
    }

    // Export TXT
    elements.btnExportTxt.addEventListener("click", exportToTxt);

    // Countdown button
    elements.btnSaveCountdown.addEventListener("click", handleSaveCountdown);

    // Search input (Instant filter)
    elements.searchInput.addEventListener("input", (e) => {
      state.searchQuery = e.target.value;
      state.currentPage = 1;
      renderItinerary();
    });

    // Filter status change
    elements.filterStatus.addEventListener("change", (e) => {
      state.filterStatus = e.target.value;
      state.currentPage = 1;
      renderItinerary();
    });

    // Sort order change
    elements.sortOrder.addEventListener("change", (e) => {
      state.sortBy = e.target.value;
      renderItinerary();
    });

    // Page size change
    elements.pageSizeSelect.addEventListener("change", (e) => {
      state.pageSize = e.target.value;
      state.currentPage = 1;
      renderItinerary();
    });

    // Pagination buttons (delegation)
    elements.paginationControls.addEventListener("click", (e) => {
      const btn = e.target.closest(".btn-page");
      if (!btn || btn.disabled) return;

      const pageAttr = btn.dataset.page;
      const totalPages =
        state.pageSize === "all"
          ? 1
          : Math.ceil(getFilteredAndSortedList().length / parseInt(state.pageSize, 10));

      if (pageAttr === "prev") {
        if (state.currentPage > 1) state.currentPage--;
      } else if (pageAttr === "next") {
        if (state.currentPage < totalPages) state.currentPage++;
      } else {
        state.currentPage = parseInt(pageAttr, 10);
      }

      renderItinerary();
    });
  }

  function initApp() {
    loadStorage();
    populateCitySelector();
    updateWeatherUI(state.selectedCityId);
    initCountdown();
    renderItinerary();
    attachEventListeners();
  }

  // DOM Ready
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initApp);
  } else {
    initApp();
  }
})();

