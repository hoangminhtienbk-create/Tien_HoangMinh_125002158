/**
 * ==============================================================================
 * BÀI TẬP 3: GOOGLE APPS SCRIPT BACKEND
 * Hệ thống tiếp nhận đăng ký sự kiện "AI Workshop 2026" & Tích hợp Google Sheets
 * 
 * Tính năng chính & Mở rộng (Điểm 9-10):
 * 1. doPost(e): Nhận dữ liệu POST từ website, ghi vào hàng mới nhất của Sheet.
 * 2. doGet(e): Trả về số lượng người đã đăng ký để hiển thị đếm ngược thời gian thực.
 * 3. Giới hạn 50 chỗ: Kiểm tra nếu đủ 50 khách sẽ từ chối và báo sold_out.
 * 4. Gửi Email tự động: Tự động gửi Email xác nhận kèm mã vé & lời nhắc chuẩn bị Laptop.
 * ==============================================================================
 */

// Cấu hình sự kiện
var CONFIG = {
  MAX_SEATS: 50,
  EVENT_NAME: "AI Workshop 2026: Kiến Tạo Tương Lai Cùng Generative AI",
  EVENT_DATE: "08:30 - 12:00, Thứ Bảy, 15/11/2026",
  EVENT_LOCATION: "Trung tâm Đổi Mới Sáng Tạo TechHub, Q.1, TP.HCM"
};

/**
 * Xử lý yêu cầu GET: Lấy số lượng đăng ký hiện tại
 */
function doGet(e) {
  var lock = LockService.getScriptLock();
  lock.tryLock(10000);

  try {
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
    var lastRow = sheet.getLastRow();
    // Trừ 1 hàng tiêu đề (Header row)
    var registeredCount = Math.max(0, lastRow - 1);

    var response = {
      status: "success",
      count: registeredCount,
      maxSeats: CONFIG.MAX_SEATS,
      remaining: Math.max(0, CONFIG.MAX_SEATS - registeredCount),
      isSoldOut: registeredCount >= CONFIG.MAX_SEATS
    };

    return ContentService.createTextOutput(JSON.stringify(response))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({ status: "error", message: err.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  } finally {
    lock.releaseLock();
  }
}

/**
 * Xử lý yêu cầu POST: Ghi dữ liệu đăng ký mới vào Google Sheets
 */
function doPost(e) {
  var lock = LockService.getScriptLock();
  // Khóa 30 giây để xử lý tuần tự, chống race condition khi nhiều người cùng bấm
  lock.tryLock(30000);

  try {
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
    
    // Tự động khởi tạo Header nếu sheet còn trống
    if (sheet.getLastRow() === 0) {
      sheet.appendRow([
        "Thời Gian Đăng Ký",
        "Họ và Tên",
        "Email",
        "Số Điện Thoại",
        "Loại Vé",
        "Mã Check-in",
        "Trạng Thái Check-in"
      ]);
      // Format header
      var headerRange = sheet.getRange(1, 1, 1, 7);
      headerRange.setFontWeight("bold");
      headerRange.setBackground("#007bff");
      headerRange.setFontColor("#ffffff");
    }

    var currentCount = Math.max(0, sheet.getLastRow() - 1);

    // KIỂM TRA GIỚI HẠN 50 CHỖ NGỒI (YÊU CẦU MỞ RỘNG)
    if (currentCount >= CONFIG.MAX_SEATS) {
      var fullResponse = {
        status: "sold_out",
        message: "Sự kiện đã kín chỗ (50/50). Cổng đăng ký đã đóng."
      };
      return ContentService.createTextOutput(JSON.stringify(fullResponse))
        .setMimeType(ContentService.MimeType.JSON);
    }

    // Parse dữ liệu từ POST parameter
    var params = e.parameter;
    var name = params.name || params.fullName || "Khách tham dự";
    var email = params.email || "";
    var phone = params.phone || "";
    var ticketType = params.ticketType || "Standard";
    var timestamp = Utilities.formatDate(new Date(), "Asia/Ho_Chi_Minh", "dd/MM/yyyy HH:mm:ss");
    var ticketCode = "AI26-" + Utilities.getUuid().substring(0, 6).toUpperCase();

    // Ghi vào hàng mới nhất của Google Sheet
    sheet.appendRow([
      timestamp,
      name,
      email,
      phone,
      ticketType,
      ticketCode,
      "Chưa Check-in"
    ]);

    // GỬI EMAIL TỰ ĐỘNG XÁC NHẬN (YÊU CẦU MỞ RỘNG)
    if (email) {
      sendConfirmationEmail(email, name, ticketType, ticketCode);
    }

    // Phản hồi JSON Success cho Website
    var successResponse = {
      status: "success",
      message: "Đăng ký thành công!",
      ticketCode: ticketCode,
      seatsRemaining: Math.max(0, CONFIG.MAX_SEATS - (currentCount + 1))
    };

    return ContentService.createTextOutput(JSON.stringify(successResponse))
      .setMimeType(ContentService.MimeType.JSON);

  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({
      status: "error",
      message: err.toString()
    })).setMimeType(ContentService.MimeType.JSON);

  } finally {
    lock.releaseLock();
  }
}

/**
 * Hàm gửi Email cảm ơn & thông tin vé tự động (Gmail Service)
 */
function sendConfirmationEmail(recipientEmail, userName, ticketType, ticketCode) {
  try {
    var subject = "[AI Workshop 2026] Xác Nhận Đăng Ký Thành Công - Vé Tham Dự Của Bạn";
    
    // Nội dung HTML chuyên nghiệp theo chuẩn Content Marketing
    var htmlBody = 
      '<div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden;">' +
        '<div style="background-color: #007bff; color: #ffffff; padding: 24px; text-align: center;">' +
          '<h2 style="margin: 0; font-size: 22px;">AI WORKSHOP 2026</h2>' +
          '<p style="margin: 8px 0 0; font-size: 14px; opacity: 0.9;">Xác Nhận Giữ Chỗ Thành Công</p>' +
        '</div>' +

        '<div style="padding: 24px; color: #334155; line-height: 1.6;">' +
          '<p>Xin chào <strong>' + userName + '</strong>,</p>' +
          '<p>Cảm ơn bạn đã đăng ký tham gia buổi hội thảo <strong>' + CONFIG.EVENT_NAME + '</strong>. Chúng tôi rất hào hứng được chào đón bạn vào sự kiện sắp tới!</p>' +

          '<div style="background-color: #f8fafc; border-left: 4px solid #007bff; padding: 16px; margin: 20px 0; border-radius: 4px;">' +
            '<p style="margin: 4px 0;"><strong>Thời gian:</strong> ' + CONFIG.EVENT_DATE + '</p>' +
            '<p style="margin: 4px 0;"><strong>Địa điểm:</strong> ' + CONFIG.EVENT_LOCATION + '</p>' +
            '<p style="margin: 4px 0;"><strong>Loại vé:</strong> ' + ticketType + '</p>' +
            '<p style="margin: 4px 0;"><strong>Mã vé Check-in:</strong> <span style="font-family: monospace; color: #007bff; font-weight: bold; font-size: 16px;">' + ticketCode + '</span></p>' +
          '</div>' +

          '<div style="background-color: #fffbeb; border: 1px solid #fef3c7; border-radius: 8px; padding: 14px; margin: 20px 0;">' +
            '<p style="margin: 0; color: #92400e; font-size: 14px;">' +
              '💻 <strong>LƯU Ý QUAN TRỌNG:</strong> Đây là buổi workshop có phiên thực hành lập trình và ứng dụng AI thực chiến. Bạn vui lòng <strong>chuẩn bị sẵn Laptop cá nhân đã sạc đầy pin</strong> để có trải nghiệm tốt nhất.' +
            '</p>' +
          '</div>' +

          '<p>Khi đến nơi, bạn chỉ cần xuất trình mã vé này hoặc mã QR đã tạo trên màn hình điện thoại tại bàn Check-in.</p>' +
          '<p style="margin-top: 24px;">Trân trọng,<br><strong>Ban Tổ Chức AI Workshop 2026</strong></p>' +
        '</div>' +

        '<div style="background-color: #f1f5f9; text-align: center; padding: 12px; font-size: 12px; color: #64748b;">' +
          'Email này được gửi tự động từ hệ thống đăng ký Google Sheets của sự kiện.' +
        '</div>' +
      '</div>';

    MailApp.sendEmail({
      to: recipientEmail,
      subject: subject,
      htmlBody: htmlBody
    });
    
  } catch (emailError) {
    Logger.log("Lỗi gửi email: " + emailError.toString());
  }
}

