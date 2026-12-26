"use strict";

(function () {
  function getParams() {
    return new URLSearchParams(window.location.search);
  }

  function showToast(msg) {
    const z = document.getElementById("toastZone");
    if (!z) return;
    z.innerHTML = '<div class="toast">' + msg + "</div>";
    setTimeout(() => {
      z.innerHTML = "";
    }, 2600);
  }

  function getActiveSessionRole() {
    try {
      const raw = localStorage.getItem("sportcoach_db_v1");
      if (!raw) return null;
      const db = JSON.parse(raw);
      return db && db.session && db.session.role ? db.session.role : null;
    } catch (e) {
      return null;
    }
  }

  function goBackSafe() {
    if (window.history.length > 1) {
      window.history.back();
    } else {
      window.location.href = "index.html";
    }
  }

  function bindCommonActions() {
    const backBtn = document.getElementById("btnGoBack");
    if (backBtn) {
      backBtn.addEventListener("click", goBackSafe);
    }

    const timeEl = document.getElementById("errTime");
    if (timeEl) {
      const now = new Date();
      timeEl.textContent = now.toLocaleString("vi-VN");
    }

    const pathEl = document.getElementById("errPath");
    if (pathEl && !pathEl.dataset.locked) {
      const params = getParams();
      const from = params.get("from") || params.get("target");
      pathEl.textContent = from || window.location.pathname + window.location.hash;
    }
  }

  function init404() {
    const form = document.getElementById("quickJumpForm");
    const input = document.getElementById("quickJumpInput");
    if (!form || !input) return;

    const routes = [
      { keys: ["trang chủ", "home", "index", "khách"], url: "index.html" },
      { keys: ["đăng nhập", "login"], url: "login.html" },
      { keys: ["đăng ký", "register", "tạo tài khoản"], url: "register.html" },
      { keys: ["quên mật khẩu", "forgot", "otp"], url: "forgot-password.html" },
      { keys: ["học sinh", "student", "nhật ký", "tiến độ"], url: "sportcoach.html#/student/home" },
      { keys: ["giáo viên", "teacher", "giáo án", "chấm điểm"], url: "sportcoach.html#/teacher/home" },
      { keys: ["quản trị", "admin"], url: "admin.html" }
    ];

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const q = input.value.trim().toLowerCase();
      if (!q) {
        showToast("Vui lòng nhập từ khóa trang cần tìm.");
        return;
      }
      const match = routes.find((r) => r.keys.some((k) => q.includes(k) || k.includes(q)));
      if (match) {
        window.location.href = match.url;
      } else {
        showToast("Không tìm thấy trang khớp từ khóa. Hãy chọn lối tắt bên dưới.");
      }
    });
  }

  function init403() {
    const params = getParams();
    const reason = params.get("reason") || "role";
    const target = params.get("target") || "";
    const role = getActiveSessionRole();

    const reasonTitle = document.getElementById("reasonTitle");
    const reasonDesc = document.getElementById("reasonDesc");
    const reasonBadge = document.getElementById("reasonBadge");
    const roleBtn = document.getElementById("btnRoleHome");

    if (reason === "locked") {
      if (reasonBadge) reasonBadge.textContent = "Tài khoản bị tạm khóa";
      if (reasonTitle) reasonTitle.textContent = "Tài khoản của bạn đang bị khóa";
      if (reasonDesc) {
        reasonDesc.textContent =
          "Quản trị viên đã tạm khóa quyền truy cập của tài khoản này. Vui lòng liên hệ giáo viên phụ trách hoặc quản trị viên nhà trường để được mở lại.";
      }
    } else if (reason === "auth") {
      if (reasonBadge) reasonBadge.textContent = "Chưa xác thực phiên";
      if (reasonTitle) reasonTitle.textContent = "Bạn cần đăng nhập để tiếp tục";
      if (reasonDesc) {
        reasonDesc.textContent =
          "Phiên làm việc hiện tại đã hết hạn hoặc bạn chưa đăng nhập vào hệ thống SportCoach.";
      }
    } else {
      if (reasonBadge) reasonBadge.textContent = "Sai vai trò truy cập";
      if (reasonTitle) reasonTitle.textContent = "Bạn không có quyền mở trang này";
      if (reasonDesc) {
        const targetNote = target ? ' ("' + target + '")' : "";
        reasonDesc.textContent =
          "Khu vực" +
          targetNote +
          " chỉ dành cho vai trò được phân quyền. Hãy chuyển sang tài khoản phù hợp hoặc quay lại trang dành cho bạn.";
      }
    }

    if (roleBtn) {
      if (role === "teacher") {
        roleBtn.href = "sportcoach.html#/teacher/home";
        roleBtn.textContent = "Về không gian Giáo viên →";
      } else if (role === "student") {
        roleBtn.href = "sportcoach.html#/student/home";
        roleBtn.textContent = "Về không gian Học sinh →";
      } else {
        roleBtn.href = "login.html";
        roleBtn.textContent = "Đăng nhập tài khoản →";
      }
    }
  }

  function init500() {
    const params = getParams();
    const msg = params.get("msg");
    const errDetail = document.getElementById("errDetail");
    if (errDetail && msg) {
      errDetail.textContent = msg;
    }

    const reloadBtn = document.getElementById("btnReload");
    if (reloadBtn) {
      reloadBtn.addEventListener("click", () => {
        window.location.reload();
      });
    }

    const resetBtn = document.getElementById("btnResetCache");
    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        if (
          window.confirm(
            "Thao tác này sẽ khôi phục dữ liệu demo SportCoach về trạng thái mặc định để sửa lỗi dữ liệu cục bộ. Tiếp tục?"
          )
        ) {
          try {
            localStorage.removeItem("sportcoach_db_v1");
            showToast("✔ Đã đặt lại dữ liệu cục bộ an toàn. Đang chuyển về Trang chủ...");
            setTimeout(() => {
              window.location.href = "index.html";
            }, 900);
          } catch (e) {
            showToast("Không thể xóa dữ liệu trình duyệt. Hãy thử tải lại trang.");
          }
        }
      });
    }
  }

  function initOffline() {
    const params = getParams();
    const mode = params.get("mode");
    const statusBox = document.getElementById("netStatusBox");
    const statusText = document.getElementById("netStatusText");
    const retryBtn = document.getElementById("btnRetryConn");

    function updateOnlineState() {
      if (!statusBox || !statusText) return;
      if (mode === "maintenance") {
        statusBox.className = "net-status offline";
        statusText.textContent = "Hệ thống đang bảo trì định kỳ — vui lòng quay lại sau ít phút.";
        return;
      }
      if (navigator.onLine) {
        statusBox.className = "net-status online";
        statusText.textContent = "Đã có kết nối mạng trở lại! Bạn có thể tiếp tục sử dụng.";
      } else {
        statusBox.className = "net-status offline";
        statusText.textContent = "Trạng thái hiện tại: Đang ngoại tuyến (Offline)";
      }
    }

    updateOnlineState();
    window.addEventListener("online", updateOnlineState);
    window.addEventListener("offline", updateOnlineState);

    if (retryBtn) {
      retryBtn.addEventListener("click", () => {
        updateOnlineState();
        if (navigator.onLine && mode !== "maintenance") {
          showToast("✔ Kết nối ổn định! Đang quay lại...");
          setTimeout(goBackSafe, 650);
        } else {
          showToast("Vẫn chưa khôi phục kết nối. Vui lòng thử lại sau.");
        }
      });
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    bindCommonActions();
    const pageType = document.body.dataset.errorPage;
    if (pageType === "404") init404();
    else if (pageType === "403") init403();
    else if (pageType === "500") init500();
    else if (pageType === "offline") initOffline();
  });
})();
