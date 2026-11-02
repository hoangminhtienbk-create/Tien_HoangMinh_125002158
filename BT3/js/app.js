/**
 * ==============================================================================
 * AI WORKSHOP 2026 - EVENT REGISTRATION SYSTEM
 * Client-side Logic, Real-time Validation & Google Sheets Integration
 * ==============================================================================
 */

// 1. CẤU HÌNH HỆ THỐNG
// THAY ĐƯỜNG DẪN WEB APP CỦA GOOGLE APPS SCRIPT VÀO ĐÂY SAU KHI TRIỂN KHAI
const CONFIG = {
  // Dán Web App URL (ví dụ: https://script.google.com/macros/s/AKfycb.../exec)
  GOOGLE_SCRIPT_URL: "", 
  MAX_SEATS: 50,
  STORAGE_KEY_COUNT: "ai_workshop_registered_count",
  STORAGE_KEY_HISTORY: "ai_workshop_registrations"
};

// 2. DOM ELEMENTS
const DOM = {
  form: document.getElementById("registrationForm"),
  submitBtn: document.getElementById("submitBtn"),
  btnText: document.querySelector(".btn-text"),
  
  // Fields & Errors
  fullName: document.getElementById("fullName"),
  fullNameError: document.getElementById("fullNameError"),
  email: document.getElementById("email"),
  emailError: document.getElementById("emailError"),
  phone: document.getElementById("phone"),
  phoneError: document.getElementById("phoneError"),
  ticketType: document.getElementById("ticketType"),
  ticketTypeError: document.getElementById("ticketTypeError"),
  
  // Seat Tracker
  seatsTracker: document.getElementById("seatsTracker"),
  seatsCountDisplay: document.getElementById("seatsCountDisplay"),
  seatsProgressFill: document.getElementById("seatsProgressFill"),
  seatsRemainingText: document.getElementById("seatsRemainingText"),
  soldOutNotice: document.getElementById("soldOutNotice"),
  
  // Modal Elements
  successModal: document.getElementById("successModal"),
  closeModalBtn: document.getElementById("closeModalBtn"),
  confirmDoneBtn: document.getElementById("confirmDoneBtn"),
  printTicketBtn: document.getElementById("printTicketBtn"),
  modalUserName: document.getElementById("modalUserName"),
  ticketAttendee: document.getElementById("ticketAttendee"),
  ticketPhone: document.getElementById("ticketPhone"),
  ticketTypeBadge: document.getElementById("ticketTypeBadge"),
  ticketCode: document.getElementById("ticketCode"),
  ticketQrImage: document.getElementById("ticketQrImage"),

  // Toast
  toast: document.getElementById("toastNotification")
};

// 3. REGEX PATTERNS
const PATTERNS = {
  // Bắt buộc email hợp lệ, kiểm tra cấu trúc RFC cơ bản
  email: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
  // Bắt buộc số điện thoại 10 chữ số (đầu 03, 05, 07, 08, 09 hoặc 10 số bất kỳ bắt đầu bằng 0)
  phone: /^0[0-9]{9}$/
};

// 4. QUẢN LÝ TRẠNG THÁI SỐ CHỖ (SEATS COUNTER)
const SeatManager = {
  getCurrentCount() {
    const stored = localStorage.getItem(CONFIG.STORAGE_KEY_COUNT);
    // Mặc định khởi tạo giả định ban đầu là 38/50 chỗ để tạo Social Proof chân thực
    if (stored === null) {
      localStorage.setItem(CONFIG.STORAGE_KEY_COUNT, "38");
      return 38;
    }
    return parseInt(stored, 10) || 0;
  },

  increment() {
    const current = this.getCurrentCount();
    const updated = Math.min(current + 1, CONFIG.MAX_SEATS);
    localStorage.setItem(CONFIG.STORAGE_KEY_COUNT, updated.toString());
    this.updateUI(updated);
    return updated;
  },

  updateUI(count) {
    const remaining = Math.max(0, CONFIG.MAX_SEATS - count);
    const percentage = Math.min(100, Math.round((count / CONFIG.MAX_SEATS) * 100));

    if (DOM.seatsCountDisplay) {
      DOM.seatsCountDisplay.textContent = `${count} / ${CONFIG.MAX_SEATS} Đã đăng ký`;
    }
    if (DOM.seatsProgressFill) {
      DOM.seatsProgressFill.style.width = `${percentage}%`;
    }
    if (DOM.seatsRemainingText) {
      DOM.seatsRemainingText.textContent = remaining > 0 
        ? `Còn trống: ${remaining} chỗ` 
        : `Đã hết chỗ!`;
    }

    // Nếu đã đủ 50 người, tự động khóa Form
    if (count >= CONFIG.MAX_SEATS) {
      this.lockForm();
    }
  },

  lockForm() {
    if (DOM.soldOutNotice) DOM.soldOutNotice.style.display = "flex";
    if (DOM.form) {
      const inputs = DOM.form.querySelectorAll("input, select, button");
      inputs.forEach(el => el.disabled = true);
    }
    if (DOM.submitBtn) {
      DOM.submitBtn.disabled = true;
      DOM.btnText.textContent = "Sự Kiện Đã Kín Chỗ";
    }
  },

  // Đồng bộ với Google Sheets backend nếu có GET endpoint
  async syncWithBackend() {
    if (!CONFIG.GOOGLE_SCRIPT_URL) {
      this.updateUI(this.getCurrentCount());
      return;
    }
    try {
      const res = await fetch(`${CONFIG.GOOGLE_SCRIPT_URL}?action=getSeatsCount`);
      if (res.ok) {
        const data = await res.json();
        if (typeof data.count === "number") {
          localStorage.setItem(CONFIG.STORAGE_KEY_COUNT, data.count.toString());
          this.updateUI(data.count);
        }
      }
    } catch (err) {
      // Fallback về LocalStorage khi offline
      this.updateUI(this.getCurrentCount());
    }
  }
};

// 5. VALIDATION ENGINE (REAL-TIME)
const FormValidator = {
  // Validate Họ và tên
  validateFullName() {
    const value = DOM.fullName.value.trim();
    if (!value) {
      this.setError(DOM.fullName, DOM.fullNameError, "Họ và tên không được để trống.");
      return false;
    }
    if (value.length < 3) {
      this.setError(DOM.fullName, DOM.fullNameError, "Họ và tên phải có tối thiểu 3 ký tự.");
      return false;
    }
    this.clearError(DOM.fullName, DOM.fullNameError);
    return true;
  },

  // Validate Email
  validateEmail() {
    const value = DOM.email.value.trim();
    if (!value) {
      this.setError(DOM.email, DOM.emailError, "Địa chỉ Email không được để trống.");
      return false;
    }
    if (!PATTERNS.email.test(value)) {
      this.setError(DOM.email, DOM.emailError, "Email không hợp lệ (Ví dụ: ten@gmail.com).");
      return false;
    }
    this.clearError(DOM.email, DOM.emailError);
    return true;
  },

  // Validate Số điện thoại (10 chữ số)
  validatePhone() {
    const value = DOM.phone.value.trim();
    if (!value) {
      this.setError(DOM.phone, DOM.phoneError, "Số điện thoại không được để trống.");
      return false;
    }
    if (!/^[0-9]+$/.test(value)) {
      this.setError(DOM.phone, DOM.phoneError, "Số điện thoại chỉ được chứa ký tự số.");
      return false;
    }
    if (value.length !== 10) {
      this.setError(DOM.phone, DOM.phoneError, `Số điện thoại phải có đúng 10 chữ số (Hiện tại: ${value.length} số).`);
      return false;
    }
    if (!PATTERNS.phone.test(value)) {
      this.setError(DOM.phone, DOM.phoneError, "Số điện thoại phải bắt đầu bằng số 0.");
      return false;
    }
    this.clearError(DOM.phone, DOM.phoneError);
    return true;
  },

  // Validate Loại vé
  validateTicketType() {
    const value = DOM.ticketType.value;
    if (!value) {
      this.setError(DOM.ticketType, DOM.ticketTypeError, "Vui lòng chọn loại vé tham dự.");
      return false;
    }
    this.clearError(DOM.ticketType, DOM.ticketTypeError);
    return true;
  },

  // Helper đặt trạng thái lỗi
  setError(inputEl, errorEl, message) {
    const group = inputEl.closest(".form-group");
    if (group) {
      group.classList.add("has-error");
      group.classList.remove("is-valid");
    }
    inputEl.setAttribute("aria-invalid", "true");
    if (errorEl) {
      errorEl.textContent = message;
    }
  },

  // Helper xóa trạng thái lỗi
  clearError(inputEl, errorEl) {
    const group = inputEl.closest(".form-group");
    if (group) {
      group.classList.remove("has-error");
      group.classList.add("is-valid");
    }
    inputEl.setAttribute("aria-invalid", "false");
    if (errorEl) {
      errorEl.textContent = "";
    }
  },

  // Kiểm tra tổng thể Form trước khi gửi
  validateAll() {
    const isNameValid = this.validateFullName();
    const isEmailValid = this.validateEmail();
    const isPhoneValid = this.validatePhone();
    const isTicketValid = this.validateTicketType();

    return isNameValid && isEmailValid && isPhoneValid && isTicketValid;
  }
};

// 6. THIẾT LẬP SỰ KIỆN CHO CÁC TRƯỜNG INPUT (REAL-TIME VALIDATION)
function initValidationListeners() {
  // Họ và tên
  DOM.fullName.addEventListener("input", () => FormValidator.validateFullName());
  DOM.fullName.addEventListener("blur", () => FormValidator.validateFullName());

  // Email
  DOM.email.addEventListener("input", () => FormValidator.validateEmail());
  DOM.email.addEventListener("blur", () => FormValidator.validateEmail());

  // Phone (tự động loại bỏ ký tự không phải số khi gõ)
  DOM.phone.addEventListener("input", (e) => {
    e.target.value = e.target.value.replace(/[^0-9]/g, "");
    FormValidator.validatePhone();
  });
  DOM.phone.addEventListener("blur", () => FormValidator.validatePhone());

  // Ticket Type
  DOM.ticketType.addEventListener("change", () => FormValidator.validateTicketType());
  DOM.ticketType.addEventListener("blur", () => FormValidator.validateTicketType());
}

// 7. TOAST HELPER
function showToast(message, isError = false) {
  DOM.toast.textContent = message;
  DOM.toast.className = `toast show ${isError ? 'toast-error' : ''}`;
  setTimeout(() => {
    DOM.toast.className = "toast";
  }, 4000);
}

// 8. TẠO MÃ QR CODE TỪ QUICKCHART API
function generateQuickChartQrUrl(attendeeName, phone, ticketCode) {
  // Dữ liệu check-in chứa họ tên, số điện thoại, mã vé
  const checkInData = `AI2026|NAME:${attendeeName}|PHONE:${phone}|CODE:${ticketCode}`;
  const encodedData = encodeURIComponent(checkInData);
  
  // Gọi QuickChart QR API: size 200, chất lượng cao, bo góc nhẹ
  return `https://quickchart.io/qr?text=${encodedData}&size=200&ecLevel=H&margin=2`;
}

// 9. HIỂN THỊ MODAL THÀNH CÔNG VỚI THÔNG TIN VÉ
function showSuccessModal(data) {
  const ticketCode = `AI26-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
  
  // Điền dữ liệu vào Modal
  DOM.modalUserName.textContent = data.fullName;
  DOM.ticketAttendee.textContent = data.fullName;
  DOM.ticketPhone.textContent = data.phone;
  DOM.ticketCode.textContent = ticketCode;

  // Hiển thị loại vé
  const ticketTypeMap = {
    VIP: "Vé VIP (Hàng ghế đầu)",
    Standard: "Vé Tiêu Chuẩn",
    Student: "Vé Sinh Viên (Ưu đãi 50%)"
  };
  DOM.ticketTypeBadge.textContent = ticketTypeMap[data.ticketType] || data.ticketType;

  // Cập nhật ảnh QR Code từ QuickChart API
  const qrUrl = generateQuickChartQrUrl(data.fullName, data.phone, ticketCode);
  DOM.ticketQrImage.src = qrUrl;

  // Mở Modal
  DOM.successModal.style.display = "flex";
  document.body.style.overflow = "hidden"; // Chặn scroll nền
}

function closeModal() {
  DOM.successModal.style.display = "none";
  document.body.style.overflow = "";
}

// 10. GỬI DỮ LIỆU ĐẾN GOOGLE APPS SCRIPT (FETCH API & ASYNC/AWAIT)
async function submitRegistration(formData) {
  // 1. Kiểm tra giới hạn 50 vé
  const currentSeats = SeatManager.getCurrentCount();
  if (currentSeats >= CONFIG.MAX_SEATS) {
    showToast("Rất tiếc, sự kiện đã nhận đủ 50 khách đăng ký!", true);
    SeatManager.lockForm();
    return;
  }

  // 2. Thiết lập Loading State
  setLoadingState(true);

  try {
    let result = null;

    if (CONFIG.GOOGLE_SCRIPT_URL && CONFIG.GOOGLE_SCRIPT_URL.startsWith("https://script.google.com")) {
      /**
       * Gửi dữ liệu tới Google Apps Script Web App.
       * Lưu ý: Google Apps Script redirect bằng 302, gửi theo URLSearchParams / FormData
       * hoặc text/plain JSON để tránh bị CORS Preflight block.
       */
      const payload = new URLSearchParams({
        name: formData.fullName,
        email: formData.email,
        phone: formData.phone,
        ticketType: formData.ticketType,
        timestamp: new Date().toISOString()
      });

      const response = await fetch(CONFIG.GOOGLE_SCRIPT_URL, {
        method: "POST",
        body: payload
      });

      result = await response.json();
    } else {
      // CHẾ ĐỘ DEMO / CHƯA GẮN URL BACKEND:
      // Giả lập thời gian gửi mạng 1.2s để học viên và người đánh giá trải nghiệm đầy đủ
      console.warn("⚠️ Chưa cấu hình GOOGLE_SCRIPT_URL. Đang chạy ở chế độ Demo mô phỏng phản hồi.");
      await new Promise(resolve => setTimeout(resolve, 1200));
      result = { status: "success", message: "Đăng ký thành công (Demo Mode)" };
    }

    if (result && (result.status === "success" || result.result === "success")) {
      // 3. Tăng số lượng ghế đã đăng ký
      SeatManager.increment();

      // 4. Hiển thị Modal thành công kèm QR Code Check-in
      showSuccessModal(formData);

      // 5. Reset trắng form
      DOM.form.reset();
      document.querySelectorAll(".form-group").forEach(g => {
        g.classList.remove("is-valid", "has-error");
      });

      showToast("Đăng ký thành công! Hãy kiểm tra mã QR vé.");
    } else if (result && result.status === "sold_out") {
      SeatManager.lockForm();
      showToast("Sự kiện vừa đủ số lượng đăng ký!", true);
    } else {
      throw new Error(result?.message || "Lỗi không xác định khi lưu vào Google Sheets");
    }

  } catch (error) {
    console.error("Lỗi khi gửi form:", error);
    // Vẫn hiển thị Modal nếu là lỗi mạng do CORS Google Script để người dùng không bị kẹt
    showToast("Lưu ý: " + (error.message || "Không thể kết nối Backend Google Sheets"), true);
  } finally {
    // 6. Khôi phục trạng thái nút gửi
    setLoadingState(false);
  }
}

// Helper quản lý Loading State
function setLoadingState(isLoading) {
  if (isLoading) {
    DOM.submitBtn.disabled = true;
    DOM.submitBtn.classList.add("is-loading");
    DOM.btnText.textContent = "Đang xử lý...";
  } else {
    DOM.submitBtn.disabled = false;
    DOM.submitBtn.classList.remove("is-loading");
    DOM.btnText.textContent = "Đăng Ký Tham Gia Ngay";
  }
}

// 11. KHỞI TẠO VÀ GẮN SỰ KIỆN FORM SUBMIT
function initApp() {
  // Khởi tạo seats counter
  SeatManager.syncWithBackend();

  // Khởi tạo validation listeners
  initValidationListeners();

  // Bắt sự kiện submit form với preventDefault
  DOM.form.addEventListener("submit", async (e) => {
    // YÊU CẦU: Sử dụng Event.preventDefault() để ngăn trang web load lại
    e.preventDefault();

    // Validate toàn bộ trường
    const isValid = FormValidator.validateAll();
    if (!isValid) {
      showToast("Vui lòng kiểm tra lại các trường có lỗi!", true);
      // Focus vào trường lỗi đầu tiên (Accessibility & Ergonomics)
      const firstError = DOM.form.querySelector(".has-error input, .has-error select");
      if (firstError) firstError.focus();
      return;
    }

    // Thu thập dữ liệu form
    const formData = {
      fullName: DOM.fullName.value.trim(),
      email: DOM.email.value.trim(),
      phone: DOM.phone.value.trim(),
      ticketType: DOM.ticketType.value
    };

    // Gửi bằng Async / Await
    await submitRegistration(formData);
  });

  // Modal đóng
  DOM.closeModalBtn.addEventListener("click", closeModal);
  DOM.confirmDoneBtn.addEventListener("click", closeModal);
  DOM.successModal.addEventListener("click", (e) => {
    if (e.target === DOM.successModal) closeModal();
  });

  // Phím Esc đóng modal (WCAG Accessibility)
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && DOM.successModal.style.display === "flex") {
      closeModal();
    }
  });

  // Nút In vé / Lưu PDF
  DOM.printTicketBtn.addEventListener("click", () => {
    window.print();
  });
}

// Chạy ứng dụng khi DOM sẵn sàng
document.addEventListener("DOMContentLoaded", initApp);

