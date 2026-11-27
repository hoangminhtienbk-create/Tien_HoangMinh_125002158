/**
 * ==============================================================================
 * PHÂN HỆ: QUẢN LÝ TÀI CHÍNH & THU CHI NỘI BỘ (INTERNAL FINANCE)
 * Lập trình: Senior Front-end Developer (10+ năm kinh nghiệm)
 * Công nghệ: JavaScript thuần (ES6+ Vanilla JS, không thư viện/framework)
 * ==============================================================================
 */

"use strict";

(function () {
  // ----------------------------------------------------------------------------
  // 1. DỮ LIỆU KHỞI TẠO BAN ĐẦU (SEED DATA CHỨNG TỪ KẾ TOÁN NỘI BỘ)
  // ----------------------------------------------------------------------------
  const INITIAL_TRANSACTIONS = [
    {
      id: "PT-2026-001",
      date: "2026-11-20",
      type: "Thu",
      category: "Doanh thu dịch vụ",
      description: "Thanh toán giai đoạn 1 hợp đồng tư vấn kiến trúc phần mềm Cloud Enterprise",
      party: "Công ty Cổ phần Công nghệ Alpha Việt Nam",
      amount: 185000000,
      method: "Chuyển khoản"
    },
    {
      id: "PC-2026-001",
      date: "2026-11-21",
      type: "Chi",
      category: "Thuê văn phòng & Cơ sở",
      description: "Thanh toán tiền thuê mặt bằng văn phòng Trụ sở chính Tháng 11/2026",
      party: "Tập đoàn Quản lý Bất động sản Landmark Center",
      amount: 45000000,
      method: "Chuyển khoản"
    },
    {
      id: "PC-2026-002",
      date: "2026-11-22",
      type: "Chi",
      category: "Hạ tầng Cloud & Bản quyền",
      description: "Chi phí thuê cụm máy chủ AWS Kubernetes & hạ tầng Cloud Hosting",
      party: "Amazon Web Services Inc.",
      amount: 28500000,
      method: "Chuyển khoản"
    },
    {
      id: "PT-2026-002",
      date: "2026-11-23",
      type: "Thu",
      category: "Lãi tiền gửi & Đầu tư",
      description: "Nhận tiền lãi định kỳ tài khoản tiền gửi có kỳ hạn 6 tháng tại Vietcombank",
      party: "Ngân hàng TMCP Ngoại thương Việt Nam",
      amount: 12400000,
      method: "Chuyển khoản"
    },
    {
      id: "PC-2026-003",
      date: "2026-11-24",
      type: "Chi",
      category: "Lương & Phúc lợi",
      description: "Chi trả đợt 1 tạm ứng lương kỹ sư và phụ cấp dự án trọng điểm",
      party: "Phòng Nhân sự & Đội ngũ Kỹ thuật Nội bộ",
      amount: 92000000,
      method: "Chuyển khoản"
    },
    {
      id: "PC-2026-004",
      date: "2026-11-25",
      type: "Chi",
      category: "Công tác phí & Sự kiện",
      description: "Chi phí vé máy bay và khách sạn đoàn công tác bảo vệ đề án tại Đà Nẵng",
      party: "Công ty Lữ hành & Dịch vụ Vé Hàng không Nội Bài",
      amount: 14600000,
      method: "Chuyển khoản"
    },
    {
      id: "PC-2026-005",
      date: "2026-11-26",
      type: "Chi",
      category: "Văn phòng phẩm & Tiện ích",
      description: "Mua bổ sung giấy in chứng từ, nước uống và vật tư tiếp khách phòng họp",
      party: "Nhà sách & Vật tư Văn phòng Phẩm Hà Nội",
      amount: 3200000,
      method: "Tiền mặt"
    },
    {
      id: "PT-2026-003",
      date: "2026-11-27",
      type: "Thu",
      category: "Doanh thu dịch vụ",
      description: "Nghiệm thu gói bảo trì hệ thống và chuyển giao bản quyền ứng dụng Quý 4",
      party: "Ngân hàng TMCP Quốc tế Chi nhánh TP.HCM",
      amount: 140000000,
      method: "Chuyển khoản"
    }
  ];

  // ----------------------------------------------------------------------------
  // 2. BIẾN TRẠNG THÁI TOÀN CỤC & ĐỒNG BỘ LOCALSTORAGE
  // ----------------------------------------------------------------------------
  const STORAGE_KEY = "internal_finance_ledger_v1";

  /**
   * Đọc danh sách giao dịch từ localStorage của trình duyệt, tự động nạp dữ liệu mẫu nếu chưa có
   * @returns {Array}
   */
  function loadTransactionsFromStorage() {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch (e) {
      console.warn("Không thể truy cập localStorage, sử dụng dữ liệu mặc định ban đầu:", e);
    }
    return [...INITIAL_TRANSACTIONS];
  }

  /**
   * Lưu mảng giao dịch hiện tại vào localStorage để tránh mất dữ liệu khi F5/tải lại trang
   */
  function saveTransactionsToStorage() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(transactionsState));
    } catch (e) {
      console.warn("Không thể lưu chứng từ vào localStorage:", e);
    }
  }

  /**
   * Khôi phục toàn bộ giao dịch về dữ liệu mẫu gốc ban đầu
   */
  function restoreSeedTransactions() {
    const isConfirmed = confirm("Bạn có chắc chắn muốn khôi phục sổ kế toán về dữ liệu mẫu ban đầu? Mọi chứng từ mới thêm sẽ bị làm mới.");
    if (isConfirmed) {
      transactionsState = [...INITIAL_TRANSACTIONS];
      saveTransactionsToStorage();
      updateOverviewDashboard();
      applyTransactionFilters();
      renderCashFlowReport();
      alert("Đã khôi phục thành công 8 chứng từ giao dịch mẫu ban đầu.");
    }
  }

  /**
   * Xóa một chứng từ giao dịch cụ thể khỏi sổ sách và cập nhật bộ nhớ
   * @param {string} voucherId - Mã chứng từ cần xóa
   */
  function deleteTransaction(voucherId) {
    if (!voucherId) return;
    const target = transactionsState.find((t) => t.id === voucherId);
    if (!target) return;

    const isConfirmed = confirm(`Xác nhận xóa chứng từ [${target.id}] - ${target.type}: ${formatVND(target.amount)}?\nDiễn giải: ${target.description}`);
    if (isConfirmed) {
      transactionsState = transactionsState.filter((t) => t.id !== voucherId);
      saveTransactionsToStorage();
      updateOverviewDashboard();
      applyTransactionFilters();
      renderCashFlowReport();
    }
  }

  // Khởi tạo trạng thái ứng dụng đồng bộ cùng LocalStorage
  let transactionsState = loadTransactionsFromStorage();

  // Tiêu đề tương ứng cho từng phân hệ (đảm bảo đúng 1 thẻ H1 duy nhất trên màn hình)
  const VIEW_TITLES = {
    "tong-quan": "Tổng Quan Tài Chính & Thu Chi",
    "nhat-ky": "Nhật Ký Giao Dịch & Sổ Kế Toán",
    "phieu-thu-chi": "Lập Phiếu Thu / Chi Tiền Tệ",
    "bao-cao": "Báo Cáo Dòng Tiền & Tổng Hợp"
  };

  // ----------------------------------------------------------------------------
  // 3. TIỆN ÍCH ĐỊNH DẠNG & TÍNH TOÁN TÀI CHÍNH (FINANCIAL UTILITIES)
  // ----------------------------------------------------------------------------
  
  /**
   * Định dạng số thành tiền tệ Việt Nam Đồng chuẩn kế toán
   * @param {number} amount - Số tiền cần định dạng
   * @returns {string} Chuỗi định dạng (ví dụ: "185.000.000 ₫")
   */
  function formatVND(amount) {
    if (isNaN(amount) || amount === null) return "0 ₫";
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
      maximumFractionDigits: 0
    }).format(amount);
  }

  /**
   * Định dạng ngày YYYY-MM-DD sang DD/MM/YYYY chuẩn chứng từ kế toán Việt Nam
   * @param {string} dateString - Chuỗi ngày định dạng ISO
   * @returns {string} Chuỗi hiển thị thân thiện
   */
  function formatDateVN(dateString) {
    if (!dateString) return "";
    const parts = dateString.split("-");
    if (parts.length === 3) {
      return `${parts[2]}/${parts[1]}/${parts[0]}`;
    }
    return dateString;
  }

  /**
   * Tính tổng thu từ danh sách giao dịch
   * @param {Array} list - Danh sách giao dịch
   * @returns {number}
   */
  function calculateTotalIncome(list = transactionsState) {
    return list
      .filter((t) => t.type === "Thu")
      .reduce((sum, item) => sum + item.amount, 0);
  }

  /**
   * Tính tổng chi từ danh sách giao dịch
   * @param {Array} list - Danh sách giao dịch
   * @returns {number}
   */
  function calculateTotalExpense(list = transactionsState) {
    return list
      .filter((t) => t.type === "Chi")
      .reduce((sum, item) => sum + item.amount, 0);
  }

  /**
   * Tính số dư quỹ khả dụng tức thời
   * @param {Array} list - Danh sách giao dịch
   * @returns {number}
   */
  function calculateCurrentBalance(list = transactionsState) {
    return calculateTotalIncome(list) - calculateTotalExpense(list);
  }

  /**
   * Lấy danh sách Top N khoản chi lớn nhất
   * @param {number} limit - Số lượng khoản chi cần lấy
   * @param {Array} list - Danh sách giao dịch
   * @returns {Array}
   */
  function getTopExpenses(limit = 5, list = transactionsState) {
    return list
      .filter((t) => t.type === "Chi")
      .sort((a, b) => b.amount - a.amount)
      .slice(0, limit);
  }

  /**
   * Thống kê tổng chi phí phân bổ theo từng hạng mục
   * @param {Array} list - Danh sách giao dịch
   * @returns {Array}
   */
  function getCategoryExpenseBreakdown(list = transactionsState) {
    const totalExp = calculateTotalExpense(list);
    if (totalExp === 0) return [];

    const map = {};
    list.filter((t) => t.type === "Chi").forEach((item) => {
      map[item.category] = (map[item.category] || 0) + item.amount;
    });

    return Object.keys(map)
      .map((cat) => ({
        category: cat,
        total: map[cat],
        percent: ((map[cat] / totalExp) * 100).toFixed(1)
      }))
      .sort((a, b) => b.total - a.total);
  }

  // ----------------------------------------------------------------------------
  // 4. KHOI PHỤC VÀ KÍCH HOẠT GIAO DIỆN CHUYỂN PHÂN HỆ (ROUTING / TAB NAVIGATION)
  // ----------------------------------------------------------------------------
  
  function initNavigation() {
    // Đánh dấu thân trang đã bật JavaScript (hỗ trợ Progressive Enhancement)
    document.body.classList.add("js-enabled");

    const navLinks = document.querySelectorAll(".nav-link, .footer-link, [data-target]");
    const sections = document.querySelectorAll(".content-section");
    const mainHeading = document.getElementById("app-main-heading");

    function switchView(targetViewId, optionalFilter = null) {
      if (!targetViewId) return;

      // Cập nhật trạng thái active trên các liên kết điều hướng
      document.querySelectorAll(".nav-link").forEach((link) => {
        if (link.getAttribute("data-view") === targetViewId) {
          link.classList.add("is-active");
          link.setAttribute("aria-current", "page");
        } else {
          link.classList.remove("is-active");
          link.removeAttribute("aria-current");
        }
      });

      // Ẩn/hiện phân hệ tương ứng
      sections.forEach((sec) => {
        if (sec.id === targetViewId) {
          sec.classList.add("is-active");
        } else {
          sec.classList.remove("is-active");
        }
      });

      // Cập nhật tiêu đề H1 duy nhất trên trang
      if (mainHeading && VIEW_TITLES[targetViewId]) {
        mainHeading.textContent = VIEW_TITLES[targetViewId];
        document.title = `${VIEW_TITLES[targetViewId]} - Quản Lý Tài Chính Nội Bộ`;
      }

      // Xử lý bộ lọc nếu có tham số truyền tới
      if (optionalFilter && targetViewId === "nhat-ky") {
        const filterTypeSelect = document.getElementById("filter-type");
        if (filterTypeSelect) {
          filterTypeSelect.value = optionalFilter;
          applyTransactionFilters();
        }
      }

      // Tự động đồng bộ và tính toán lại nếu chuyển sang trang Báo cáo
      if (targetViewId === "bao-cao") {
        renderCashFlowReport();
      }

      // Cuộn êm lên đầu nội dung phân hệ
      window.scrollTo({ top: 0, behavior: "smooth" });
    }

    // Đăng ký sự kiện click cho các nút và liên kết
    navLinks.forEach((elem) => {
      elem.addEventListener("click", function (event) {
        const viewId = this.getAttribute("data-view") || this.getAttribute("data-target");
        const filter = this.getAttribute("data-filter");

        if (viewId) {
          event.preventDefault();
          switchView(viewId, filter);
          history.replaceState(null, "", `#${viewId}`);
        }
      });
    });

    // Bắt hash từ URL nếu người dùng tải trực tiếp liên kết
    const initialHash = window.location.hash.replace("#", "");
    if (initialHash && document.getElementById(initialHash)) {
      switchView(initialHash);
    } else {
      switchView("tong-quan");
    }
  }

  // ----------------------------------------------------------------------------
  // 5. CẬP NHẬT TRANG TỔNG QUAN (KPI CARDS, TOP CHI & BIỂU ĐỒ DONUT SVG)
  // ----------------------------------------------------------------------------
  
  /**
   * Hiển thị danh sách Top khoản chi lớn nhất theo số lượng lựa chọn
   * @param {number} limit - Số lượng khoản chi hiển thị (3, 5, 10)
   */
  function renderTopExpenses(limit = 5) {
    const topExpensesList = document.getElementById("top-expenses-list");
    if (!topExpensesList) return;

    const totalExpense = calculateTotalExpense();
    const topList = getTopExpenses(limit);

    if (topList.length === 0) {
      topExpensesList.innerHTML = `<li class="ranked-item-placeholder">Chưa ghi nhận khoản chi nào trong sổ kế toán.</li>`;
      return;
    }

    const maxExpenseAmount = topList[0].amount || 1;

    topExpensesList.innerHTML = topList
      .map((item, index) => {
        const rank = index + 1;
        let badgeClass = "";
        if (rank === 1) badgeClass = "badge-top1";
        else if (rank === 2) badgeClass = "badge-top2";

        const weightOfTotal = totalExpense > 0 ? ((item.amount / totalExpense) * 100).toFixed(1) : 0;
        const relativeWidth = ((item.amount / maxExpenseAmount) * 100).toFixed(1);

        return `
          <li class="ranked-item">
            <div class="ranked-item-header">
              <div class="ranked-item-left">
                <span class="ranked-badge ${badgeClass}">#${rank}</span>
                <div class="ranked-info">
                  <span class="ranked-title">${item.category}</span>
                  <span class="ranked-meta">${item.party} &bull; ${item.id} &bull; ${formatDateVN(item.date)}</span>
                </div>
              </div>
              <div class="ranked-amount-block">
                <span class="ranked-amount">-${formatVND(item.amount)}</span>
                <span class="ranked-weight">Chiếm ${weightOfTotal}% tổng chi</span>
              </div>
            </div>
            <div class="ranked-progress-bg" title="Tỷ trọng so với khoản chi cao nhất: ${relativeWidth}%">
              <div class="ranked-progress-fill" style="--progress-pct: ${relativeWidth}%;"></div>
            </div>
          </li>
        `;
      })
      .join("");
  }

  /**
   * Hiển thị biểu đồ phân bổ chi phí theo danh mục (Category Breakdown)
   */
  function renderCategoryBreakdown() {
    const container = document.getElementById("category-bars-container");
    if (!container) return;

    const breakdown = getCategoryExpenseBreakdown();
    if (breakdown.length === 0) {
      container.innerHTML = `<p class="text-muted">Chưa có phát sinh chi phí theo hạng mục.</p>`;
      return;
    }

    container.innerHTML = breakdown.slice(0, 4).map((item) => {
      return `
        <div class="cat-bar-item">
          <div class="cat-bar-header">
            <span class="cat-bar-name">${item.category}</span>
            <span class="cat-bar-amount">${formatVND(item.total)} (${item.percent}%)</span>
          </div>
          <div class="cat-progress-track">
            <div class="cat-progress-bar" style="--cat-pct: ${item.percent}%;"></div>
          </div>
        </div>
      `;
    }).join("");
  }

  /**
   * Cập nhật toàn bộ các chỉ số dòng tiền, biểu đồ tròn và danh sách xếp hạng
   */
  function updateOverviewDashboard() {
    const totalIncome = calculateTotalIncome();
    const totalExpense = calculateTotalExpense();
    const currentBalance = calculateCurrentBalance();

    const incomeCount = transactionsState.filter((t) => t.type === "Thu").length;
    const expenseCount = transactionsState.filter((t) => t.type === "Chi").length;

    // 1. Cập nhật số liệu trên các thẻ KPI
    const elBalance = document.getElementById("kpi-current-balance");
    const elIncome = document.getElementById("kpi-total-income");
    const elExpense = document.getElementById("kpi-total-expense");
    const elRatio = document.getElementById("kpi-expense-ratio");
    const elIncomeCount = document.getElementById("kpi-income-count");
    const elExpenseCount = document.getElementById("kpi-expense-count");
    const elBalanceStatus = document.getElementById("kpi-balance-status");
    const elBalanceDesc = document.getElementById("kpi-balance-desc");

    if (elBalance) elBalance.textContent = formatVND(currentBalance);
    if (elIncome) elIncome.textContent = formatVND(totalIncome);
    if (elExpense) elExpense.textContent = formatVND(totalExpense);
    if (elIncomeCount) elIncomeCount.textContent = `${incomeCount} phiếu thu`;
    if (elExpenseCount) elExpenseCount.textContent = `${expenseCount} phiếu chi`;

    if (elBalanceStatus) {
      if (currentBalance >= 0) {
        elBalanceStatus.textContent = "Thanh khoản an toàn";
        elBalanceStatus.className = "card-tag card-tag-income";
        if (elBalanceDesc) elBalanceDesc.textContent = "Dòng tiền dương, quỹ nội bộ sẵn sàng chi trả vận hành.";
      } else {
        elBalanceStatus.textContent = "Cảnh báo thâm hụt";
        elBalanceStatus.className = "card-tag card-tag-expense";
        if (elBalanceDesc) elBalanceDesc.textContent = "Cần bổ sung nguồn thu hoặc kiểm soát cắt giảm chi phí.";
      }
    }

    // Tính tỷ lệ chi phí / doanh thu
    const expenseRatio = totalIncome > 0 ? (totalExpense / totalIncome) * 100 : 0;
    if (elRatio) {
      elRatio.textContent = `${expenseRatio.toFixed(1)}%`;
      elRatio.className = `metric-value ${expenseRatio > 85 ? 'text-expense' : ''}`;
    }

    // 2. Cập nhật Biểu đồ Donut SVG thuần & Thanh Conic Bar
    const totalFlow = totalIncome + totalExpense;
    let incomePercent = 50;
    let expensePercent = 50;

    if (totalFlow > 0) {
      incomePercent = (totalIncome / totalFlow) * 100;
      expensePercent = (totalExpense / totalFlow) * 100;
    }

    const segIncome = document.getElementById("donut-segment-income");
    const segExpense = document.getElementById("donut-segment-expense");
    const chartBalanceSummary = document.getElementById("chart-balance-summary");
    const legendIncome = document.getElementById("legend-income-val");
    const legendExpense = document.getElementById("legend-expense-val");
    const legendBalance = document.getElementById("legend-balance-val");
    const conicBar = document.getElementById("css-conic-bar");
    const chartRatioBadge = document.getElementById("chart-ratio-badge");

    if (segIncome && segExpense) {
      // Chu vi hình tròn SVG r=15.9155 xấp xỉ 100 đơn vị
      const incomeStroke = `${incomePercent.toFixed(2)} ${(100 - incomePercent).toFixed(2)}`;
      const expenseStroke = `${expensePercent.toFixed(2)} ${(100 - expensePercent).toFixed(2)}`;
      
      segIncome.setAttribute("stroke-dasharray", incomeStroke);
      segExpense.setAttribute("stroke-dasharray", expenseStroke);
      
      // Xoay góc bù offset tương ứng
      const expenseOffset = (25 - incomePercent).toFixed(2);
      segExpense.setAttribute("stroke-dashoffset", expenseOffset);
    }

    if (conicBar) {
      conicBar.style.setProperty("--income-ratio", `${incomePercent.toFixed(1)}%`);
    }

    if (chartRatioBadge) {
      chartRatioBadge.textContent = currentBalance >= 0 ? "Thặng dư" : "Thâm hụt";
      chartRatioBadge.className = currentBalance >= 0 ? "card-tag card-tag-income" : "card-tag card-tag-expense";
    }

    if (chartBalanceSummary) {
      chartBalanceSummary.textContent = formatVND(currentBalance);
      chartBalanceSummary.className = `center-value ${currentBalance >= 0 ? 'text-income' : 'text-expense'}`;
    }

    if (legendIncome) {
      legendIncome.textContent = `${formatVND(totalIncome)} (${incomePercent.toFixed(1)}%)`;
    }
    if (legendExpense) {
      legendExpense.textContent = `${formatVND(totalExpense)} (${expensePercent.toFixed(1)}%)`;
    }
    if (legendBalance) {
      const prefix = currentBalance >= 0 ? "+" : "";
      legendBalance.textContent = `${prefix}${formatVND(currentBalance)}`;
      legendBalance.className = `legend-val ${currentBalance >= 0 ? 'text-income' : 'text-expense'}`;
    }

    // 3. Cập nhật danh sách Top khoản chi lớn nhất
    const limitSelect = document.getElementById("top-expenses-limit-select");
    const limit = limitSelect ? parseInt(limitSelect.value, 10) : 5;
    renderTopExpenses(limit);

    // 4. Cập nhật phân bổ danh mục chi phí
    renderCategoryBreakdown();
  }

  /**
   * Khởi tạo các sự kiện tương tác trên Widget Trang chủ
   */
  function initOverviewWidgetControls() {
    const limitSelect = document.getElementById("top-expenses-limit-select");
    if (limitSelect) {
      limitSelect.addEventListener("change", function () {
        const limit = parseInt(this.value, 10) || 5;
        renderTopExpenses(limit);
      });
    }
  }

  // ----------------------------------------------------------------------------
  // 6. XỬ LÝ NHẬT KÝ GIAO DỊCH & BỘ LỌC ĐA TIÊU CHÍ (TRANSACTION FILTERS)
  // ----------------------------------------------------------------------------

  /**
   * Hiển thị bảng số liệu nhật ký giao dịch, phân loại màu sắc và thống kê chân bảng
   * @param {Array} list - Danh sách giao dịch sau khi áp dụng bộ lọc
   */
  function renderTransactionsTable(list) {
    const tableBody = document.getElementById("transactions-table-body");
    const countDisplay = document.getElementById("filter-results-count");
    const metricsChip = document.getElementById("filter-metrics-summary");
    const sumIncomeElem = document.getElementById("table-filtered-income");
    const sumExpenseElem = document.getElementById("table-filtered-expense");
    const netTotalElem = document.getElementById("table-filtered-total");

    if (!tableBody) return;

    if (list.length === 0) {
      tableBody.innerHTML = `
        <tr>
          <td colspan="9" class="text-center empty-state-cell">
            <p>Không tìm thấy chứng từ nào phù hợp với bộ lọc hiện tại.</p>
            <button type="button" class="btn btn-secondary empty-state-btn" id="btn-empty-reset">Xóa bộ lọc để xem lại tất cả</button>
          </td>
        </tr>
      `;

      const emptyResetBtn = document.getElementById("btn-empty-reset");
      if (emptyResetBtn) {
        emptyResetBtn.addEventListener("click", resetAllFilters);
      }

      if (countDisplay) countDisplay.textContent = `Hiển thị 0 / ${transactionsState.length} chứng từ`;
      if (metricsChip) metricsChip.textContent = "";
      if (sumIncomeElem) sumIncomeElem.textContent = "+0 ₫";
      if (sumExpenseElem) sumExpenseElem.textContent = "-0 ₫";
      if (netTotalElem) {
        netTotalElem.textContent = "0 ₫";
        netTotalElem.className = "text-right font-bold";
      }
      return;
    }

    let filteredIncome = 0;
    let filteredExpense = 0;

    const rowsHtml = list.map((item) => {
      const isIncome = item.type === "Thu";
      if (isIncome) {
        filteredIncome += item.amount;
      } else {
        filteredExpense += item.amount;
      }

      const rowClass = isIncome ? "row-income" : "row-expense";
      const badgeClass = isIncome ? "badge-income" : "badge-expense";
      const sign = isIncome ? "+" : "-";
      const amountColor = isIncome ? "text-income" : "text-expense";

      return `
        <tr class="${rowClass}">
          <td class="font-bold col-code">${item.id}</td>
          <td class="col-date">${formatDateVN(item.date)}</td>
          <td class="col-type text-center">
            <span class="badge ${badgeClass}">${isIncome ? '+ THU' : '&minus; CHI'}</span>
          </td>
          <td class="font-bold col-category">${item.category}</td>
          <td class="col-desc">${item.description}</td>
          <td class="col-party">${item.party}</td>
          <td class="text-right font-bold col-amount ${amountColor}">
            ${sign}${formatVND(item.amount)}
          </td>
          <td class="text-center col-method">${item.method}</td>
          <td class="text-center col-action">
            <button type="button" class="btn-table-del" data-id="${item.id}" title="Xóa chứng từ ${item.id}">Xóa</button>
          </td>
        </tr>
      `;
    }).join("");

    tableBody.innerHTML = rowsHtml;

    // Cập nhật các chỉ số thống kê của tập dữ liệu lọc
    const netFilteredTotal = filteredIncome - filteredExpense;

    if (countDisplay) {
      countDisplay.textContent = `Hiển thị ${list.length} / ${transactionsState.length} chứng từ`;
    }

    if (metricsChip) {
      metricsChip.textContent = `(Thu: +${formatVND(filteredIncome)} | Chi: -${formatVND(filteredExpense)})`;
    }

    if (sumIncomeElem) sumIncomeElem.textContent = `+${formatVND(filteredIncome)}`;
    if (sumExpenseElem) sumExpenseElem.textContent = `-${formatVND(filteredExpense)}`;

    if (netTotalElem) {
      const prefix = netFilteredTotal >= 0 ? "+" : "";
      netTotalElem.textContent = `${prefix}${formatVND(netFilteredTotal)}`;
      netTotalElem.className = `text-right font-bold ${netFilteredTotal >= 0 ? 'text-income' : 'text-expense'}`;
    }
  }

  /**
   * Áp dụng toàn bộ tiêu chí lọc: khoảng ngày, loại nghiệp vụ, danh mục và từ khóa
   */
  function applyTransactionFilters() {
    const typeValue = document.getElementById("filter-type").value;
    const categoryValue = document.getElementById("filter-category").value;
    const startDateValue = document.getElementById("filter-start-date").value;
    const endDateValue = document.getElementById("filter-end-date").value;
    const keywordValue = document.getElementById("filter-keyword").value.trim().toLowerCase();

    const filtered = transactionsState.filter((item) => {
      // 1. Lọc theo Loại (Thu / Chi / Tất cả)
      if (typeValue !== "ALL" && item.type !== typeValue) {
        return false;
      }

      // 2. Lọc theo Hạng mục
      if (categoryValue !== "ALL" && item.category !== categoryValue) {
        return false;
      }

      // 3. Lọc theo Ngày bắt đầu
      if (startDateValue && item.date < startDateValue) {
        return false;
      }

      // 4. Lọc theo Ngày kết thúc
      if (endDateValue && item.date > endDateValue) {
        return false;
      }

      // 5. Lọc theo Từ khóa tìm kiếm (Mã phiếu, Diễn giải, Đối tác, Phương thức)
      if (keywordValue) {
        const matchDesc = item.description.toLowerCase().includes(keywordValue);
        const matchParty = item.party.toLowerCase().includes(keywordValue);
        const matchId = item.id.toLowerCase().includes(keywordValue);
        const matchMethod = item.method.toLowerCase().includes(keywordValue);
        if (!matchDesc && !matchParty && !matchId && !matchMethod) {
          return false;
        }
      }

      return true;
    });

    renderTransactionsTable(filtered);
  }

  /**
   * Đặt lại toàn bộ giá trị bộ lọc về mặc định
   */
  function resetAllFilters() {
    const elType = document.getElementById("filter-type");
    const elCat = document.getElementById("filter-category");
    const elStart = document.getElementById("filter-start-date");
    const elEnd = document.getElementById("filter-end-date");
    const elKeyword = document.getElementById("filter-keyword");

    if (elType) elType.value = "ALL";
    if (elCat) elCat.value = "ALL";
    if (elStart) elStart.value = "";
    if (elEnd) elEnd.value = "";
    if (elKeyword) elKeyword.value = "";

    // Đặt lại nút mốc nhanh về ALL
    document.querySelectorAll(".btn-preset").forEach((btn) => {
      if (btn.getAttribute("data-date-preset") === "ALL") {
        btn.classList.add("is-active");
      } else {
        btn.classList.remove("is-active");
      }
    });

    applyTransactionFilters();
  }

  /**
   * Khởi tạo các sự kiện lọc, mốc thời gian nhanh và ủy thác sự kiện xóa trên bảng
   */
  function initTransactionFilters() {
    const filterInputs = [
      "filter-type",
      "filter-category",
      "filter-start-date",
      "filter-end-date",
      "filter-keyword"
    ];

    filterInputs.forEach((id) => {
      const el = document.getElementById(id);
      if (el) {
        el.addEventListener("input", function () {
          // Khi người dùng tự nhập ngày, bỏ chọn nút mốc nhanh
          if (id === "filter-start-date" || id === "filter-end-date") {
            document.querySelectorAll(".btn-preset").forEach((b) => b.classList.remove("is-active"));
          }
          applyTransactionFilters();
        });
        el.addEventListener("change", applyTransactionFilters);
      }
    });

    // Xử lý các nút mốc thời gian nhanh (Presets)
    const presetButtons = document.querySelectorAll(".btn-preset");
    presetButtons.forEach((btn) => {
      btn.addEventListener("click", function () {
        presetButtons.forEach((b) => b.classList.remove("is-active"));
        this.classList.add("is-active");

        const preset = this.getAttribute("data-date-preset");
        const startDateInput = document.getElementById("filter-start-date");
        const endDateInput = document.getElementById("filter-end-date");
        const now = new Date();
        const todayStr = now.toISOString().split("T")[0];

        if (preset === "ALL") {
          startDateInput.value = "";
          endDateInput.value = "";
        } else if (preset === "TODAY") {
          startDateInput.value = todayStr;
          endDateInput.value = todayStr;
        } else if (preset === "7DAYS") {
          const sevenDaysAgo = new Date();
          sevenDaysAgo.setDate(now.getDate() - 7);
          startDateInput.value = sevenDaysAgo.toISOString().split("T")[0];
          endDateInput.value = todayStr;
        } else if (preset === "THIS_MONTH") {
          const y = now.getFullYear();
          const m = String(now.getMonth() + 1).padStart(2, "0");
          const firstDay = `${y}-${m}-01`;
          const lastDate = new Date(y, now.getMonth() + 1, 0).getDate();
          const lastDay = `${y}-${m}-${String(lastDate).padStart(2, "0")}`;
          startDateInput.value = firstDay;
          endDateInput.value = lastDay;
        }

        applyTransactionFilters();
      });
    });

    // Nút đặt lại bộ lọc
    const btnReset = document.getElementById("btn-reset-filter");
    if (btnReset) {
      btnReset.addEventListener("click", resetAllFilters);
    }

    // Nút khôi phục dữ liệu mẫu ban đầu
    const btnRestore = document.getElementById("btn-restore-seed");
    if (btnRestore) {
      btnRestore.addEventListener("click", restoreSeedTransactions);
    }

    // Ủy thác sự kiện (Event Delegation) xóa chứng từ trên bảng
    const tableBody = document.getElementById("transactions-table-body");
    if (tableBody) {
      tableBody.addEventListener("click", function (event) {
        const delBtn = event.target.closest(".btn-table-del");
        if (delBtn) {
          const voucherId = delBtn.getAttribute("data-id");
          deleteTransaction(voucherId);
        }
      });
    }
  }

  // ----------------------------------------------------------------------------
  // 7. LẬP PHIẾU THU / CHI & KIỂM TRA TÍNH HỢP LỆ (FORM VALIDATION & DISPATCH)
  // ----------------------------------------------------------------------------

  function initVoucherForm() {
    const voucherForm = document.getElementById("voucher-form");
    const amountInput = document.getElementById("voucher-amount");
    const livePreview = document.getElementById("amount-live-preview");
    const dateInput = document.getElementById("voucher-date");
    const alertBox = document.getElementById("form-alert-message");
    const categorySelect = document.getElementById("voucher-category");
    const typeRadios = document.querySelectorAll('input[name="voucherType"]');

    // Tự động gán ngày hôm nay vào ô chọn ngày
    function setDefaultDate() {
      if (dateInput) {
        const today = new Date().toISOString().split("T")[0];
        dateInput.value = today;
      }
    }
    setDefaultDate();

    // Đồng bộ danh mục khi chuyển loại Thu / Chi
    typeRadios.forEach((radio) => {
      radio.addEventListener("change", function () {
        if (!categorySelect) return;
        const selectedType = this.value;
        if (selectedType === "Thu") {
          categorySelect.value = "Doanh thu dịch vụ";
        } else if (selectedType === "Chi") {
          categorySelect.value = "Lương & Phúc lợi";
        }
        categorySelect.classList.remove("is-invalid");
        const catErr = document.getElementById("error-category");
        if (catErr) catErr.textContent = "";
      });
    });

    // Kiểm tra tính hợp lệ tức thời (Real-time Validation) của số tiền
    if (amountInput && livePreview) {
      amountInput.addEventListener("input", function () {
        const raw = this.value.trim();
        const errSpan = document.getElementById("error-amount");

        if (!raw) {
          livePreview.textContent = "Quy đổi: 0 VNĐ";
          livePreview.classList.remove("preview-error");
          this.classList.remove("is-invalid");
          if (errSpan) errSpan.textContent = "";
          return;
        }

        const val = parseFloat(raw);
        if (isNaN(val) || val <= 0) {
          livePreview.textContent = "Cảnh báo: Số tiền phải là số dương lớn hơn 0 VNĐ";
          livePreview.classList.add("preview-error");
          this.classList.add("is-invalid");
          if (errSpan) errSpan.textContent = "Số tiền không được nhập số âm, bằng 0 hoặc chữ cái.";
        } else if (val < 1000) {
          livePreview.textContent = `Quy đổi: ${formatVND(val)} (Tối thiểu 1.000 VNĐ)`;
          livePreview.classList.remove("preview-error");
          this.classList.add("is-invalid");
          if (errSpan) errSpan.textContent = "Số tiền giao dịch tối thiểu là 1.000 VNĐ.";
        } else {
          livePreview.textContent = `Quy đổi: ${formatVND(val)}`;
          livePreview.classList.remove("preview-error");
          this.classList.remove("is-invalid");
          if (errSpan) errSpan.textContent = "";
        }
      });
    }

    // Xử lý gửi biểu mẫu
    if (voucherForm) {
      voucherForm.addEventListener("submit", function (event) {
        event.preventDefault();

        // Xóa thông báo lỗi cũ
        clearFormErrors();

        // Lấy dữ liệu các trường
        const typeElem = document.querySelector('input[name="voucherType"]:checked');
        const voucherType = typeElem ? typeElem.value : "Thu";
        const categoryElem = document.getElementById("voucher-category");
        const category = categoryElem ? categoryElem.value : "";
        const date = dateInput ? dateInput.value : "";
        const rawAmountVal = amountInput ? amountInput.value.trim() : "";
        const rawAmount = parseFloat(rawAmountVal);
        const methodElem = document.getElementById("voucher-method");
        const method = methodElem ? methodElem.value : "Chuyển khoản";
        const partyElem = document.getElementById("voucher-party");
        const party = partyElem ? partyElem.value.trim() : "";
        const descElem = document.getElementById("voucher-desc");
        const desc = descElem ? descElem.value.trim() : "";

        // Kiểm tra tính hợp lệ toàn diện
        let isValid = true;
        let firstInvalidElem = null;

        // 1. Kiểm tra số tiền nghiêm ngặt
        if (!rawAmountVal) {
          showFieldError("error-amount", amountInput, "Số tiền giao dịch không được để trống.");
          if (!firstInvalidElem) firstInvalidElem = amountInput;
          isValid = false;
        } else if (isNaN(rawAmount) || rawAmount <= 0) {
          showFieldError("error-amount", amountInput, "Số tiền giao dịch phải là số dương lớn hơn 0 (không được là số âm hoặc bằng 0).");
          if (!firstInvalidElem) firstInvalidElem = amountInput;
          isValid = false;
        } else if (rawAmount < 1000) {
          showFieldError("error-amount", amountInput, "Số tiền tối thiểu của một chứng từ kế toán là 1.000 VNĐ.");
          if (!firstInvalidElem) firstInvalidElem = amountInput;
          isValid = false;
        }

        // 2. Kiểm tra hạng mục
        if (!category) {
          showFieldError("error-category", categoryElem, "Vui lòng chọn hạng mục kế toán phù hợp.");
          if (!firstInvalidElem) firstInvalidElem = categoryElem;
          isValid = false;
        }

        // 3. Kiểm tra ngày
        if (!date) {
          showFieldError("error-date", dateInput, "Vui lòng chọn ngày phát sinh chứng từ.");
          if (!firstInvalidElem) firstInvalidElem = dateInput;
          isValid = false;
        }

        // 4. Kiểm tra đối tác
        if (!party) {
          showFieldError("error-party", partyElem, "Vui lòng nhập họ tên hoặc đơn vị đối tác liên quan.");
          if (!firstInvalidElem) firstInvalidElem = partyElem;
          isValid = false;
        }

        // 5. Kiểm tra diễn giải
        if (!desc) {
          showFieldError("error-desc", descElem, "Vui lòng ghi rõ nội dung diễn giải chứng từ.");
          if (!firstInvalidElem) firstInvalidElem = descElem;
          isValid = false;
        }

        // Chặn lưu nếu không hợp lệ
        if (!isValid) {
          showAlert("Không thể lưu chứng từ: Vui lòng kiểm tra và sửa các thông tin chưa hợp lệ (được đánh dấu đỏ) phía dưới.", "error");
          if (firstInvalidElem) {
            firstInvalidElem.focus();
          }
          return;
        }

        // Tạo mã phiếu tự động theo chuẩn
        const prefix = voucherType === "Thu" ? "PT" : "PC";
        const year = new Date().getFullYear();
        const randId = Math.floor(100 + Math.random() * 900);
        const voucherCode = `${prefix}-${year}-${randId}`;

        // Tạo đối tượng giao dịch mới
        const newTransaction = {
          id: voucherCode,
          date: date,
          type: voucherType,
          category: category,
          description: desc,
          party: party,
          amount: rawAmount,
          method: method
        };

        // Đẩy lên đầu danh sách giao dịch và đồng bộ localStorage
        transactionsState.unshift(newTransaction);
        saveTransactionsToStorage();

        // Đồng bộ lại toàn bộ giao diện Trang chủ, Nhật ký giao dịch và Báo cáo
        updateOverviewDashboard();
        applyTransactionFilters();
        renderCashFlowReport();

        // Hiển thị thông báo thành công
        showAlert(
          `Đã ghi sổ thành công ${voucherType === "Thu" ? "Phiếu Thu" : "Phiếu Chi"} [${voucherCode}] với số tiền ${formatVND(rawAmount)} vào sổ kế toán nội bộ. Dữ liệu đã được lưu trữ vĩnh viễn trên trình duyệt.`,
          "success"
        );

        // Reset form về trạng thái chuẩn gọn gàng
        voucherForm.reset();
        setDefaultDate();
        if (livePreview) {
          livePreview.textContent = "Quy đổi: 0 VNĐ";
          livePreview.classList.remove("preview-error");
        }
      });

      // Xử lý sự kiện làm mới biểu mẫu (Reset)
      voucherForm.addEventListener("reset", function () {
        clearFormErrors();
        setTimeout(() => {
          setDefaultDate();
          if (livePreview) {
            livePreview.textContent = "Quy đổi: 0 VNĐ";
            livePreview.classList.remove("preview-error");
          }
        }, 10);
      });
    }

    function showFieldError(errorElemId, inputElem, message) {
      const errSpan = document.getElementById(errorElemId);
      if (errSpan) errSpan.textContent = message;
      if (inputElem) inputElem.classList.add("is-invalid");
    }

    function clearFormErrors() {
      document.querySelectorAll(".field-error-msg").forEach((span) => (span.textContent = ""));
      document.querySelectorAll(".form-control").forEach((ctrl) => ctrl.classList.remove("is-invalid"));
      if (alertBox) {
        alertBox.textContent = "";
        alertBox.className = "form-alert is-hidden";
      }
    }

    function showAlert(msg, type) {
      if (!alertBox) return;
      alertBox.textContent = msg;
      alertBox.className = type === "success" ? "form-alert form-alert-success" : "form-alert form-alert-error";
      alertBox.classList.remove("is-hidden");
      alertBox.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }

  // ----------------------------------------------------------------------------
  // 8. BÁO CÁO DÒNG TIỀN / TỔNG HỢP (CASH FLOW REPORT & SUMMARY)
  // ----------------------------------------------------------------------------

  /**
   * Lọc danh sách giao dịch theo kỳ kế toán đã chọn
   * @returns {Array}
   */
  function getReportTransactions() {
    const periodSelect = document.getElementById("report-period-select");
    const period = periodSelect ? periodSelect.value : "CURRENT_MONTH";

    return transactionsState.filter((item) => {
      if (!item.date) return false;

      if (period === "ALL") {
        return true;
      }

      if (period === "CURRENT_MONTH") {
        return item.date.startsWith("2026-11");
      }

      if (period === "PREV_MONTH") {
        return item.date.startsWith("2026-10");
      }

      if (period === "Q4_2026") {
        return item.date >= "2026-10-01" && item.date <= "2026-12-31";
      }

      if (period === "YEAR_2026") {
        return item.date.startsWith("2026");
      }

      if (period === "CUSTOM") {
        const fromDate = document.getElementById("report-from-date").value;
        const toDate = document.getElementById("report-to-date").value;
        if (fromDate && item.date < fromDate) return false;
        if (toDate && item.date > toDate) return false;
        return true;
      }

      return true;
    });
  }

  /**
   * Tính toán và hiển thị toàn bộ trang Báo Cáo Dòng Tiền
   */
  function renderCashFlowReport() {
    const list = getReportTransactions();
    const repIncome = calculateTotalIncome(list);
    const repExpense = calculateTotalExpense(list);
    const repNet = repIncome - repExpense;
    const repMargin = repIncome > 0 ? (repNet / repIncome) * 100 : 0;

    // 1. Cập nhật nhóm 4 thẻ KPI Báo cáo
    const elIncome = document.getElementById("rep-total-income");
    const elExpense = document.getElementById("rep-total-expense");
    const elNet = document.getElementById("rep-net-cashflow");
    const elNetTag = document.getElementById("rep-net-tag");
    const elNetNote = document.getElementById("rep-net-note");
    const elMargin = document.getElementById("rep-margin-ratio");

    if (elIncome) elIncome.textContent = `+${formatVND(repIncome)}`;
    if (elExpense) elExpense.textContent = `-${formatVND(repExpense)}`;

    if (elNet) {
      const prefix = repNet >= 0 ? "+" : "";
      elNet.textContent = `${prefix}${formatVND(repNet)}`;
      elNet.className = `metric-value font-bold ${repNet >= 0 ? 'text-income' : 'text-expense'}`;
    }

    if (elNetTag) {
      elNetTag.textContent = repNet >= 0 ? "Thặng dư ròng" : "Thâm hụt ròng";
      elNetTag.className = `card-tag ${repNet >= 0 ? 'card-tag-income' : 'card-tag-expense'}`;
    }

    if (elNetNote) {
      elNetNote.textContent = repNet >= 0
        ? "Dòng tiền kinh doanh thặng dư, quỹ nội bộ tăng trưởng an toàn."
        : "Cảnh báo: Dòng tiền thuần âm trong kỳ, cần điều chỉnh cân đối chi trả.";
    }

    if (elMargin) {
      elMargin.textContent = `${repMargin.toFixed(1)}%`;
      elMargin.className = `metric-value font-bold ${repMargin >= 0 ? 'text-income' : 'text-expense'}`;
    }

    // 2. Cập nhật Biểu đồ Donut Cân đối nguồn vốn
    const totalFlow = repIncome + repExpense;
    let incomePercent = 50;
    let expensePercent = 50;

    if (totalFlow > 0) {
      incomePercent = (repIncome / totalFlow) * 100;
      expensePercent = (repExpense / totalFlow) * 100;
    }

    const segIncome = document.getElementById("rep-donut-income");
    const segExpense = document.getElementById("rep-donut-expense");
    const centerMargin = document.getElementById("rep-center-margin");
    const legIncome = document.getElementById("rep-legend-income");
    const legExpense = document.getElementById("rep-legend-expense");
    const legNet = document.getElementById("rep-legend-net");
    const chartTag = document.getElementById("rep-chart-tag");

    if (segIncome && segExpense) {
      const incomeStroke = `${incomePercent.toFixed(2)} ${(100 - incomePercent).toFixed(2)}`;
      const expenseStroke = `${expensePercent.toFixed(2)} ${(100 - expensePercent).toFixed(2)}`;
      segIncome.setAttribute("stroke-dasharray", incomeStroke);
      segExpense.setAttribute("stroke-dasharray", expenseStroke);

      const expenseOffset = (25 - incomePercent).toFixed(2);
      segExpense.setAttribute("stroke-dashoffset", expenseOffset);
    }

    if (centerMargin) {
      centerMargin.textContent = `${repMargin >= 0 ? '+' : ''}${repMargin.toFixed(0)}%`;
      centerMargin.className = `center-value ${repMargin >= 0 ? 'text-income' : 'text-expense'}`;
    }

    if (chartTag) {
      chartTag.textContent = repNet >= 0 ? "Thặng dư" : "Thâm hụt";
      chartTag.className = `card-tag ${repNet >= 0 ? 'card-tag-income' : 'card-tag-expense'}`;
    }

    if (legIncome) legIncome.textContent = `+${formatVND(repIncome)} (${incomePercent.toFixed(1)}%)`;
    if (legExpense) legExpense.textContent = `-${formatVND(repExpense)} (${expensePercent.toFixed(1)}%)`;
    if (legNet) {
      const prefix = repNet >= 0 ? "+" : "";
      legNet.textContent = `${prefix}${formatVND(repNet)}`;
      legNet.className = `legend-val font-bold ${repNet >= 0 ? 'text-income' : 'text-expense'}`;
    }

    // 3. Phân bổ chi phí theo danh mục (Cột phải)
    const categoryBarsContainer = document.getElementById("rep-category-bars");
    if (categoryBarsContainer) {
      const expenseList = list.filter((t) => t.type === "Chi");
      const catMap = {};
      expenseList.forEach((t) => {
        catMap[t.category] = (catMap[t.category] || 0) + t.amount;
      });

      const catArray = Object.keys(catMap).map((cat) => ({
        category: cat,
        total: catMap[cat],
        percent: repExpense > 0 ? ((catMap[cat] / repExpense) * 100).toFixed(1) : 0
      })).sort((a, b) => b.total - a.total);

      if (catArray.length === 0) {
        categoryBarsContainer.innerHTML = `<p class="text-muted">Không có phát sinh chi phí nào trong kỳ báo cáo này.</p>`;
      } else {
        categoryBarsContainer.innerHTML = catArray.slice(0, 4).map((item) => {
          return `
            <div class="cat-bar-item">
              <div class="cat-bar-header">
                <span class="cat-bar-name">${item.category}</span>
                <span class="cat-bar-amount">${formatVND(item.total)} (${item.percent}%)</span>
              </div>
              <div class="cat-progress-track">
                <div class="cat-progress-bar" style="--cat-pct: ${item.percent}%;"></div>
              </div>
            </div>
          `;
        }).join("");
      }
    }

    // 4. Bảng tổng hợp chi tiết theo danh mục kế toán
    const tbody = document.getElementById("report-category-tbody");
    if (tbody) {
      if (list.length === 0) {
        tbody.innerHTML = `
          <tr>
            <td colspan="7" class="text-center empty-state-cell">
              Không tìm thấy chứng từ phát sinh nào trong kỳ kế toán đã chọn.
            </td>
          </tr>
        `;
      } else {
        // Gom nhóm theo danh mục
        const summaryMap = {};
        list.forEach((item) => {
          if (!summaryMap[item.category]) {
            summaryMap[item.category] = {
              category: item.category,
              type: item.type,
              count: 0,
              total: 0
            };
          }
          summaryMap[item.category].count += 1;
          summaryMap[item.category].total += item.amount;
        });

        // Chuyển thành mảng, sắp xếp Thu trước rồi tới Chi, sau đó theo số tiền giảm dần
        const summaryRows = Object.values(summaryMap).map((cat) => {
          const isIncome = cat.type === "Thu";
          const baseTotal = isIncome ? repIncome : repExpense;
          const share = baseTotal > 0 ? ((cat.total / baseTotal) * 100).toFixed(1) : 0;
          return {
            ...cat,
            share: parseFloat(share)
          };
        }).sort((a, b) => {
          if (a.type !== b.type) {
            return a.type === "Thu" ? -1 : 1;
          }
          return b.total - a.total;
        });

        tbody.innerHTML = summaryRows.map((cat, idx) => {
          const isIncome = cat.type === "Thu";
          const rowClass = isIncome ? "row-income" : "row-expense";
          const badgeClass = isIncome ? "badge-income" : "badge-expense";
          const sign = isIncome ? "+" : "-";
          const amountColor = isIncome ? "text-income" : "text-expense";
          const shareLabel = isIncome ? `${cat.share}% tổng thu` : `${cat.share}% tổng chi`;

          return `
            <tr class="${rowClass}">
              <td class="text-center font-bold col-stt">${idx + 1}</td>
              <td class="font-bold col-cat-name">${cat.category}</td>
              <td class="text-center col-cat-type">
                <span class="badge ${badgeClass}">${isIncome ? '+ THU' : '&minus; CHI'}</span>
              </td>
              <td class="text-center col-cat-count">${cat.count} phiếu</td>
              <td class="text-right font-bold col-cat-amount ${amountColor}">
                ${sign}${formatVND(cat.total)}
              </td>
              <td class="text-center font-bold col-cat-share">${shareLabel}</td>
              <td class="col-cat-bar">
                <div class="cat-progress-track" title="Tỷ trọng: ${cat.share}%">
                  <div class="cat-progress-bar" style="--cat-pct: ${cat.share}%;"></div>
                </div>
              </td>
            </tr>
          `;
        }).join("");
      }

      // Cập nhật tfoot
      const tfIncome = document.getElementById("rep-tfoot-income");
      const tfExpense = document.getElementById("rep-tfoot-expense");
      const tfNet = document.getElementById("rep-tfoot-net");
      const tfMargin = document.getElementById("rep-tfoot-margin");

      if (tfIncome) tfIncome.textContent = `+${formatVND(repIncome)}`;
      if (tfExpense) tfExpense.textContent = `-${formatVND(repExpense)}`;
      if (tfNet) {
        const prefix = repNet >= 0 ? "+" : "";
        tfNet.textContent = `${prefix}${formatVND(repNet)}`;
        tfNet.className = `text-right font-bold ${repNet >= 0 ? 'text-income' : 'text-expense'}`;
      }
      if (tfMargin) {
        tfMargin.textContent = `${repMargin >= 0 ? '+' : ''}${repMargin.toFixed(1)}% Biên`;
        tfMargin.className = `text-center font-bold ${repMargin >= 0 ? 'text-income' : 'text-expense'}`;
      }
    }
  }

  /**
   * Khởi tạo bộ lọc và sự kiện trang Báo Cáo Dòng Tiền
   */
  function initCashFlowReport() {
    const periodSelect = document.getElementById("report-period-select");
    const customDatesBox = document.getElementById("report-custom-dates");
    const periodLabel = document.getElementById("report-active-period-label");
    const btnApplyDates = document.getElementById("btn-apply-report-dates");
    const btnRefresh = document.getElementById("btn-refresh-report");

    if (periodSelect) {
      periodSelect.addEventListener("change", function () {
        if (this.value === "CUSTOM") {
          if (customDatesBox) customDatesBox.classList.remove("is-hidden");
        } else {
          if (customDatesBox) customDatesBox.classList.add("is-hidden");
        }

        const selectedText = this.options[this.selectedIndex].text;
        if (periodLabel) periodLabel.textContent = `Kỳ: ${selectedText}`;

        renderCashFlowReport();
      });
    }

    if (btnApplyDates) {
      btnApplyDates.addEventListener("click", function () {
        renderCashFlowReport();
      });
    }

    if (btnRefresh) {
      btnRefresh.addEventListener("click", function () {
        renderCashFlowReport();
      });
    }
  }

  // ----------------------------------------------------------------------------
  // 9. ĐIỂM KHỞI CHẠY CHÍNH CỦA ỨNG DỤNG (ENTRY POINT)
  // ----------------------------------------------------------------------------
  document.addEventListener("DOMContentLoaded", function () {
    initNavigation();
    initTransactionFilters();
    initVoucherForm();
    initOverviewWidgetControls();
    initCashFlowReport();
    updateOverviewDashboard();
    applyTransactionFilters();
    renderCashFlowReport();
  });
})();

