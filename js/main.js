/* ==========================================================================
   SportCoach — Shared Shell Script & Dashboard A-01 Interactions
   Owner: PHUNG VU QUYEN (theo docs/team-assignment.md)
   Lưu ý: Số liệu biểu đồ trên A-01 là dữ liệu minh họa theo ui-teacher-admin.svg,
   không phải số liệu vận hành thực tế.
   ========================================================================== */

(function () {
  "use strict";

  /* ---------- Dữ liệu minh họa khớp design/ui-design/ui-teacher-admin.svg ---------- */
  const ILLUSTRATIVE_GROWTH = [
    { label: "T05", value: 640 },
    { label: "T06", value: 740 },
    { label: "T07", value: 840 },
    { label: "T08", value: 800 },
    { label: "T09", value: 930 },
    { label: "T10", value: 1025 },
    { label: "T11", value: 1150 },
    { label: "T12", value: 1248 }
  ];

  const ILLUSTRATIVE_ROLES = [
    { label: "Học sinh", value: 1086, percent: "87%", color: "#0E7A3D" },
    { label: "Giáo viên", value: 142, percent: "11,4%", color: "#16A34A" },
    { label: "Quản trị", value: 20, percent: "1,6%", color: "#F59E0B" }
  ];

  /* ---------- Tiện ích ---------- */
  const $ = (selector, scope) => (scope || document).querySelector(selector);
  const $$ = (selector, scope) => Array.from((scope || document).querySelectorAll(selector));

  function formatNumberVI(n) {
    return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  }

  function showToast(message, type) {
    const region = $("#toastRegion");
    if (!region) return;

    const item = document.createElement("div");
    item.className = "toast" + (type === "warn" ? " warn" : "");
    item.setAttribute("role", "status");

    const dot = document.createElement("span");
    dot.className = "toast-dot";
    dot.setAttribute("aria-hidden", "true");

    const text = document.createElement("span");
    text.textContent = message;

    item.appendChild(dot);
    item.appendChild(text);
    region.appendChild(item);

    // Giữ tối đa 3 thông báo cùng lúc
    while (region.children.length > 3) {
      region.removeChild(region.firstChild);
    }

    window.setTimeout(() => {
      item.remove();
    }, 3200);
  }

  /* ---------- Tooltip dùng chung cho Canvas ---------- */
  const tooltipEl = $("#chartTooltip");

  function showTooltip(clientX, clientY, text) {
    if (!tooltipEl) return;
    tooltipEl.textContent = text;
    tooltipEl.style.left = clientX + "px";
    tooltipEl.style.top = clientY + "px";
    tooltipEl.classList.add("visible");
    tooltipEl.setAttribute("aria-hidden", "false");
  }

  function hideTooltip() {
    if (!tooltipEl) return;
    tooltipEl.classList.remove("visible");
    tooltipEl.setAttribute("aria-hidden", "true");
  }

  /* ---------- Điều hướng Sidebar trên Mobile ---------- */
  function initSidebar() {
    const sidebar = $("#sidebar");
    const toggle = $("#menuToggle");
    const scrim = $("#sideScrim");
    if (!sidebar || !toggle || !scrim) return;

    function setOpen(isOpen) {
      sidebar.classList.toggle("open", isOpen);
      scrim.classList.toggle("open", isOpen);
      toggle.setAttribute("aria-expanded", String(isOpen));
      toggle.setAttribute("aria-label", isOpen ? "Đóng menu điều hướng" : "Mở menu điều hướng");
      if (isOpen) {
        const firstLink = $(".nav-link", sidebar);
        if (firstLink) firstLink.focus();
      }
    }

    toggle.addEventListener("click", () => {
      setOpen(!sidebar.classList.contains("open"));
    });

    scrim.addEventListener("click", () => {
      setOpen(false);
      toggle.focus();
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && sidebar.classList.contains("open")) {
        setOpen(false);
        toggle.focus();
      }
    });

    // Tự đóng sidebar khi thu/phóng lên desktop
    window.addEventListener("resize", () => {
      if (window.innerWidth > 920 && sidebar.classList.contains("open")) {
        setOpen(false);
      }
    });
  }

  /* ---------- Xử lý nút quay lại trang trước an toàn (SH-08, SH-09) ---------- */
  function handleHistoryBack(backBtn) {
    let canGoBack = false;
    if (window.history.length > 1 && document.referrer) {
      try {
        const refUrl = new URL(document.referrer);
        const curUrl = new URL(window.location.href);
        const sameOrigin = curUrl.protocol === "file:"
          ? refUrl.protocol === "file:"
          : refUrl.origin === curUrl.origin;
        canGoBack = sameOrigin && refUrl.href !== curUrl.href;
      } catch (e) {
        canGoBack = false;
      }
    }

    if (canGoBack) {
      window.history.back();
      return;
    }

    const fallback = (backBtn.getAttribute("data-fallback") || "").trim();
    if (!fallback || /^javascript:/i.test(fallback)) {
      showToast("Không có lịch sử trang trước phù hợp để quay lại.", "warn");
      return;
    }

    const pendingFallback = Array.from(document.querySelectorAll("a[data-pending-page][href]"))
      .find((link) => link.getAttribute("href") === fallback);
    if (pendingFallback) {
      const label = pendingFallback.getAttribute("data-pending-page") || fallback;
      showToast("Không có lịch sử trước đó; trang dự phòng " + label + " chưa được triển khai.", "warn");
      return;
    }

    window.location.assign(fallback);
  }

  /* ---------- Xử lý an toàn liên kết trang chưa triển khai ---------- */
  function initPendingLinks() {
    document.addEventListener("click", (event) => {
      const clickedElement = event.target instanceof Element
        ? event.target
        : null;

      if (!clickedElement) return;

      const backBtn = clickedElement.closest('[data-action="history-back"]');
      if (backBtn) {
        event.preventDefault();
        handleHistoryBack(backBtn);
        return;
      }

      const target = clickedElement.closest("[data-pending-page]");
      if (target) {
        event.preventDefault();
        const label = target.getAttribute("data-pending-page") || "Trang này";
        showToast(label + " chưa được triển khai ở giai đoạn A-01.", "warn");
        return;
      }

      const logoutBtn = clickedElement.closest('[data-action="logout-notice"]');
      if (logoutBtn) {
        event.preventDefault();

        const confirmed = window.confirm(
          "Bạn có chắc chắn muốn đăng xuất khỏi SportCoach không?"
        );

        if (!confirmed) return;

        showToast("Đã xác nhận đăng xuất. Hệ thống sẽ chuyển về trang đăng nhập.");

        window.setTimeout(() => {
          window.location.assign("login.html");
        }, 300);
      }
    });
  }

  /* ---------- Chuẩn hóa Canvas HiDPI ---------- */
  function setupHiDPICanvas(canvas) {
    const rect = canvas.getBoundingClientRect();
    if (rect.width < 2 || rect.height < 2) return null;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(rect.width * dpr);
    canvas.height = Math.round(rect.height * dpr);
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx, width: rect.width, height: rect.height };
  }

  /* ---------- Biểu đồ đường: Tăng trưởng tài khoản T05–T12 ---------- */
  let growthPoints = [];

  function drawGrowthChart() {
    const canvas = $("#growthChart");
    if (!canvas) return;
    const info = setupHiDPICanvas(canvas);
    if (!info) return;

    const { ctx, width, height } = info;
    const padLeft = 18;
    const padRight = 18;
    const padTop = 18;
    const padBottom = 30;
    const plotW = width - padLeft - padRight;
    const plotH = height - padTop - padBottom;

    const values = ILLUSTRATIVE_GROWTH.map((d) => d.value);
    const minVal = Math.min.apply(null, values) - 160;
    const maxVal = Math.max.apply(null, values) + 90;
    const range = Math.max(maxVal - minVal, 1);

    const xAt = (i) => padLeft + (plotW * i) / (ILLUSTRATIVE_GROWTH.length - 1);
    const yAt = (v) => padTop + plotH * (1 - (v - minVal) / range);

    ctx.clearRect(0, 0, width, height);

    // 5 đường lưới ngang theo mockup
    ctx.strokeStyle = "#E2E6DA";
    ctx.lineWidth = 1;
    for (let i = 0; i < 5; i += 1) {
      const y = Math.round(padTop + (plotH * i) / 4) + 0.5;
      ctx.beginPath();
      ctx.moveTo(padLeft, y);
      ctx.lineTo(width - padRight, y);
      ctx.stroke();
    }

    // Tính tọa độ các điểm
    growthPoints = ILLUSTRATIVE_GROWTH.map((d, i) => ({
      x: xAt(i),
      y: yAt(d.value),
      label: d.label,
      value: d.value
    }));

    // Vùng tô dưới đường biểu đồ (#0E7A3D opacity 10%)
    ctx.beginPath();
    ctx.moveTo(growthPoints[0].x, padTop + plotH);
    growthPoints.forEach((p) => ctx.lineTo(p.x, p.y));
    ctx.lineTo(growthPoints[growthPoints.length - 1].x, padTop + plotH);
    ctx.closePath();
    ctx.fillStyle = "rgba(14, 122, 61, 0.10)";
    ctx.fill();

    // Đường chính (#0C2B18, 2.4px)
    ctx.beginPath();
    growthPoints.forEach((p, i) => {
      if (i === 0) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    });
    ctx.strokeStyle = "#0C2B18";
    ctx.lineWidth = 2.4;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.stroke();

    // Các điểm mốc
    growthPoints.forEach((p, i) => {
      const isLast = i === growthPoints.length - 1;
      ctx.beginPath();
      ctx.arc(p.x, p.y, isLast ? 4.6 : 3.6, 0, Math.PI * 2);
      ctx.fillStyle = isLast ? "#16A34A" : "#FFFFFF";
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = isLast ? "#FFFFFF" : "#0C2B18";
      ctx.stroke();
    });

    // Nhãn trục X (T05–T12)
    ctx.fillStyle = "#5C6B62";
    ctx.font = '500 10.5px "Be Vietnam Pro", system-ui, sans-serif';
    ctx.textAlign = "center";
    growthPoints.forEach((p) => {
      ctx.fillText(p.label, p.x, height - 8);
    });
  }

  function initGrowthTooltip() {
    const canvas = $("#growthChart");
    if (!canvas) return;

    canvas.addEventListener("mousemove", (event) => {
      if (!growthPoints.length) return;
      const rect = canvas.getBoundingClientRect();
      const mx = event.clientX - rect.left;
      let nearest = null;
      let minDist = Infinity;

      growthPoints.forEach((p) => {
        const dist = Math.abs(p.x - mx);
        if (dist < minDist) {
          minDist = dist;
          nearest = p;
        }
      });

      if (nearest && minDist < 42) {
        showTooltip(
          rect.left + nearest.x,
          rect.top + nearest.y,
          nearest.label + ": " + formatNumberVI(nearest.value) + " tài khoản (minh họa)"
        );
      } else {
        hideTooltip();
      }
    });

    canvas.addEventListener("mouseleave", hideTooltip);
  }

  /* ---------- Biểu đồ Donut: Phân bố vai trò ---------- */
  let donutSlices = [];

  function drawRoleDonutChart() {
    const canvas = $("#roleDonutChart");
    if (!canvas) return;
    const info = setupHiDPICanvas(canvas);
    if (!info) return;

    const { ctx, width, height } = info;
    const cx = width / 2;
    const cy = height / 2;
    const radius = Math.min(width, height) / 2 - 14;
    const lineWidth = 20;
    const total = ILLUSTRATIVE_ROLES.reduce((sum, item) => sum + item.value, 0);

    ctx.clearRect(0, 0, width, height);

    // Vòng nền
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.strokeStyle = "#E2E6DA";
    ctx.lineWidth = lineWidth;
    ctx.stroke();

    // Từng phần vai trò bắt đầu từ đỉnh (-90 độ)
    let startAngle = -Math.PI / 2;
    donutSlices = [];

    ILLUSTRATIVE_ROLES.forEach((role) => {
      const sweep = (role.value / total) * Math.PI * 2;
      const endAngle = startAngle + sweep;

      ctx.beginPath();
      ctx.arc(cx, cy, radius, startAngle, endAngle);
      ctx.strokeStyle = role.color;
      ctx.lineWidth = lineWidth;
      ctx.lineCap = "butt";
      ctx.stroke();

      donutSlices.push({
        start: startAngle,
        end: endAngle,
        role
      });

      startAngle = endAngle;
    });
  }

  function initDonutTooltip() {
    const canvas = $("#roleDonutChart");
    if (!canvas) return;

    canvas.addEventListener("mousemove", (event) => {
      const rect = canvas.getBoundingClientRect();
      const cx = rect.width / 2;
      const cy = rect.height / 2;
      const dx = event.clientX - rect.left - cx;
      const dy = event.clientY - rect.top - cy;
      const dist = Math.hypot(dx, dy);
      const outer = Math.min(rect.width, rect.height) / 2 - 4;
      const inner = outer - 20;

      if (dist < inner || dist > outer) {
        hideTooltip();
        return;
      }

      let angle = Math.atan2(dy, dx);
      if (angle < -Math.PI / 2) angle += Math.PI * 2;

      const hit = donutSlices.find((s) => angle >= s.start && angle <= s.end);
      if (hit) {
        showTooltip(
          event.clientX,
          event.clientY,
          hit.role.label + ": " + formatNumberVI(hit.role.value) + " (" + hit.role.percent + ")"
        );
      } else {
        hideTooltip();
      }
    });

    canvas.addEventListener("mouseleave", hideTooltip);
  }

  function drawAllCharts() {
    const readySection = $("#stateReady");
    if (readySection && readySection.classList.contains("is-hidden")) return;
    drawGrowthChart();
    drawRoleDonutChart();
  }

  /* ---------- Lọc nhanh bảng Tài khoản mới & Hoạt động từ ô tìm kiếm ---------- */
  function initSearch() {
    const input = $("#dashboardSearch");
    const clearBtn = $("#searchClear");
    const accountRows = $$("#accountsTableBody tr");
    const accountsEmpty = $("#accountsEmptyFilter");
    const activityItems = $$("#activityList .activity-item");
    const activityEmpty = $("#activityEmptyFilter");

    if (!input) return;

    function applyFilter() {
      const keyword = input.value.trim().toLowerCase();
      if (clearBtn) {
        clearBtn.classList.toggle("visible", keyword.length > 0);
      }

      let visibleAccounts = 0;
      accountRows.forEach((row) => {
        const haystack = (row.getAttribute("data-search") || row.textContent || "").toLowerCase();
        const match = !keyword || haystack.includes(keyword);
        row.classList.toggle("is-hidden", !match);
        if (match) visibleAccounts += 1;
      });
      if (accountsEmpty) {
        accountsEmpty.classList.toggle("is-hidden", visibleAccounts > 0);
      }

      let visibleActivities = 0;
      activityItems.forEach((item) => {
        const haystack = (item.getAttribute("data-search") || item.textContent || "").toLowerCase();
        const match = !keyword || haystack.includes(keyword);
        item.classList.toggle("is-hidden", !match);
        if (match) visibleActivities += 1;
      });
      if (activityEmpty) {
        activityEmpty.classList.toggle("is-hidden", visibleActivities > 0);
      }
    }

    input.addEventListener("input", applyFilter);

    if (clearBtn) {
      clearBtn.addEventListener("click", () => {
        input.value = "";
        applyFilter();
        input.focus();
      });
    }
  }

  /* ---------- Quản lý trạng thái Loading / Empty / Error / Ready ---------- */
  const STATE_IDS = {
    ready: "#stateReady",
    loading: "#stateLoading",
    empty: "#stateEmpty",
    error: "#stateError"
  };

  function setState(nextState) {
    if (!Object.prototype.hasOwnProperty.call(STATE_IDS, nextState)) return;

    Object.keys(STATE_IDS).forEach((key) => {
      const el = $(STATE_IDS[key]);
      if (el) el.classList.toggle("is-hidden", key !== nextState);
    });

    $$(".state-btn[data-state]").forEach((btn) => {
      const active = btn.getAttribute("data-state") === nextState;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-pressed", String(active));
    });

    hideTooltip();

    if (nextState === "ready") {
      window.requestAnimationFrame(drawAllCharts);
    }
  }

  function initStateControls() {
    document.addEventListener("click", (event) => {
      const clickedElement = event.target instanceof Element
        ? event.target
        : null;

      if (!clickedElement) return;

      const stateBtn = clickedElement.closest('[data-action="set-state"]');
      if (stateBtn) {
        const next = stateBtn.getAttribute("data-state");
        setState(next);
        return;
      }

      const retryBtn = clickedElement.closest('[data-action="retry-load"]');
      if (retryBtn) {
        setState("loading");
        window.setTimeout(() => {
          setState("ready");
          showToast("Đã tải lại dữ liệu minh họa A-01.");
        }, 500);
      }
    });
  }

  /* ---------- Vẽ lại biểu đồ khi thay đổi kích thước cửa sổ ---------- */
  let resizeTimer = null;
  function initResize() {
    window.addEventListener("resize", () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(drawAllCharts, 140);
    });
  }

  /* ---------- Quản lý tài khoản A-02 ---------- */

  function initUserManagement() {
    const page = document.body;

    // Chỉ chạy trên trang quản lý tài khoản.
    if (page.dataset.page !== "admin-user-management") return;

    const table = $("#userManagementTable");
    const searchInput = $("#accountSearch");
    const globalSearch = $("#accountGlobalSearch");
    const roleFilter = $("#roleFilter");
    const statusFilter = $("#statusFilter");
    const filterButton = $('[data-action="filter-accounts"]');

    if (!table || !searchInput || !roleFilter || !statusFilter) return;

    const rows = $$("tbody tr", table);
    const ACCOUNT_STORAGE_KEY = "sportcoach_admin_accounts";

    function saveAccounts() {
      const accounts = rows.map((row) => ({
        fullName: $(".cell-name", row)?.textContent.trim() || "",
        email: $(".cell-email", row)?.textContent.trim() || "",
        role: row.cells[2]?.textContent.trim() || "",
        createdAt: row.cells[3]?.textContent.trim() || "",
        status: $("span.chip", row.cells[4])?.textContent.trim() || ""
      }));

      try {
        localStorage.setItem(
          ACCOUNT_STORAGE_KEY,
          JSON.stringify(accounts)
        );
      } catch (error) {
        showToast("Không thể lưu dữ liệu tài khoản trên trình duyệt.", "error");
      }
    }

    function filterAccounts() {
      const keyword = searchInput.value.trim().toLowerCase();
      const selectedRole = roleFilter.value;
      const selectedStatus = statusFilter.value;

      let visibleCount = 0;

      rows.forEach((row) => {
        const name = $(".cell-name", row)?.textContent.trim().toLowerCase() || "";
        const email = $(".cell-email", row)?.textContent.trim().toLowerCase() || "";
        const role = row.cells[2]?.textContent.trim() || "";
        const status = row.cells[4]?.textContent.trim() || "";

        const matchesKeyword =
          !keyword || name.includes(keyword) || email.includes(keyword);

        const matchesRole =
          !selectedRole || selectedRole === "all" || role === selectedRole;

        const matchesStatus =
          !selectedStatus || selectedStatus === "all" || status === selectedStatus;

        const isVisible = matchesKeyword && matchesRole && matchesStatus;

        row.hidden = !isVisible;

        if (isVisible) visibleCount++;
      });

      const totalLabel = $(".account-filter-total");

      if (totalLabel) {
        totalLabel.textContent = `${formatNumberVI(visibleCount)} tài khoản`;
      }
    }

    function restoreAccounts() {
      try {
        const savedData = localStorage.getItem(ACCOUNT_STORAGE_KEY);

        // Chưa có dữ liệu đã lưu thì giữ nguyên danh sách ban đầu.
        if (!savedData) return;

        const accounts = JSON.parse(savedData);

        if (
          !Array.isArray(accounts) ||
          !accounts.every((account) =>
            account &&
            typeof account.fullName === "string" &&
            account.fullName.trim() &&
            typeof account.email === "string" &&
            /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(account.email) &&
            typeof account.role === "string" &&
            typeof account.createdAt === "string" &&
            ["Hoạt động", "Tạm khóa", "Chờ xác minh"].includes(account.status)
          )
        ) {
          throw new Error("Dữ liệu tài khoản không hợp lệ.");
        }

        const tbody = $("tbody", table);
        if (!tbody) return;

        tbody.replaceChildren();
        rows.length = 0;

        accounts.forEach((account) => {
          const row = document.createElement("tr");

          const nameCell = document.createElement("td");
          nameCell.className = "cell-name";
          nameCell.textContent = account.fullName || "";

          const emailCell = document.createElement("td");
          emailCell.className = "cell-email";
          emailCell.textContent = account.email || "";

          row.append(
            nameCell,
            emailCell,
            document.createElement("td"),
            document.createElement("td")
          );

          row.cells[2].textContent = account.role || "";
          row.cells[3].textContent = account.createdAt || "";

          const statusCell = document.createElement("td");
          const chip = document.createElement("span");
          chip.className =
            account.status === "Hoạt động"
              ? "chip chip-ok"
              : account.status === "Tạm khóa"
                ? "chip chip-warn"
                : "chip chip-neutral";

          chip.textContent = account.status || "";
          statusCell.appendChild(chip);
          row.appendChild(statusCell);

          const actionsCell = document.createElement("td");
          actionsCell.className = "account-actions";

          [
            ["view-account", "Xem tài khoản", "◉"],
            ["edit-account", "Sửa tài khoản", "✎"],
            [
              "toggle-account",
              account.status === "Tạm khóa" ? "Mở khóa tài khoản" : "Khóa tài khoản",
              "▣"
            ]
          ].forEach(([action, label, symbol]) => {
            const button = document.createElement("button");
            button.type = "button";
            button.className = "icon-btn";
            button.dataset.action = action;
            button.setAttribute("aria-label", label);
            button.textContent = symbol;
            actionsCell.appendChild(button);
          });

          row.appendChild(actionsCell);
          tbody.appendChild(row);
          rows.push(row);
        });

        filterAccounts();
      } catch (error) {
        showToast("Không thể khôi phục danh sách tài khoản đã lưu.", "error");
      }
    }

    restoreAccounts();
    searchInput.addEventListener("input", filterAccounts);
    roleFilter.addEventListener("change", filterAccounts);
    statusFilter.addEventListener("change", filterAccounts);

    filterButton?.addEventListener("click", filterAccounts);

    // Đồng bộ ô tìm kiếm trên thanh tiêu đề với ô tìm kiếm bảng.
    globalSearch?.addEventListener("input", () => {
      searchInput.value = globalSearch.value;
      filterAccounts();
    });

    // Gửi lại email xác minh (mô phỏng).
    const resendButton = $('[data-action="resend-verification"]');

    resendButton?.addEventListener("click", () => {
      showToast(
        "Đã mô phỏng thao tác gửi lại email xác minh. Chưa gửi email thật.",
        "info"
      );
    });

    // Khởi tạo danh sách.

    // Các trường trong bảng chỉnh sửa tài khoản.
    const editForm = $("#accountEditForm");
    const editFullName = $("#editFullName");
    const editEmail = $("#editEmail");
    const editRole = $("#editRole");
    const editStatus = $("#editStatus");

    let selectedRow = null;
    let isAdding = false;

    const editTitle = $("#editAccountTitle");
    const editSubtitle = $("#editAccountSubtitle");
    const submitButton = $("#accountSubmitButton");
    const resendVerificationButton = $("#resendVerificationButton");

    function updateAccountFormMode() {
      if (isAdding) {
        if (editTitle) editTitle.textContent = "Thêm tài khoản";
        if (editSubtitle) editSubtitle.textContent = "Nhập thông tin để tạo tài khoản mới.";
        if (submitButton) submitButton.textContent = "Tạo tài khoản";
        if (resendVerificationButton) resendVerificationButton.hidden = true;
      } else {
        if (editTitle) editTitle.textContent = "Chỉnh sửa tài khoản";
        if (editSubtitle) editSubtitle.textContent = "Cập nhật thông tin và quyền truy cập.";
        if (submitButton) submitButton.textContent = "Lưu thay đổi";
        if (resendVerificationButton) resendVerificationButton.hidden = false;
      }
    }

    // Điền thông tin tài khoản vào biểu mẫu bên phải.
    function loadAccount(row) {
      if (!editForm || !row) return;

      selectedRow = row;
      isAdding = false;
      updateAccountFormMode();

      editFullName.value = $(".cell-name", row)?.textContent.trim() || "";
      editEmail.value = $(".cell-email", row)?.textContent.trim() || "";

      const roleText = row.cells[2]?.textContent.trim() || "";
      const statusText = row.cells[4]?.textContent.trim() || "";

      const roleOption = Array.from(editRole.options).find(
        (option) => option.textContent.trim() === roleText
      );

      const statusOption = Array.from(editStatus.options).find(
        (option) => option.textContent.trim() === statusText
      );

      if (roleOption) editRole.value = roleOption.value;
      if (statusOption) editStatus.value = statusOption.value;
    }

    // Xử lý nút xem và chỉnh sửa trong bảng.
    table.addEventListener("click", (event) => {
      if (!(event.target instanceof Element)) return;

      const button = event.target.closest("button[data-action]");
      if (!button) return;

      const row = button.closest("tr");
      if (!row) return;

      const action = button.dataset.action;

      if (action === "view-account") {
        loadAccount(row);
        showToast("Đã hiển thị thông tin tài khoản.", "success");
      }

      if (action === "edit-account") {
        loadAccount(row);
        editFullName?.focus();
        showToast("Bạn có thể chỉnh sửa thông tin tài khoản.", "success");
      }

      if (action === "toggle-account") {
        const statusCell = row.cells[4];
        const statusChip = $("span.chip", statusCell);

        if (!statusChip) return;

        const isLocked = statusChip.textContent.trim() === "Tạm khóa";
        const nextStatus = isLocked ? "Hoạt động" : "Tạm khóa";

        statusChip.textContent = nextStatus;
        statusChip.className =
          nextStatus === "Hoạt động"
            ? "chip chip-ok"
            : "chip chip-warn";

        button.setAttribute(
          "aria-label",
          nextStatus === "Hoạt động"
            ? "Khóa tài khoản"
            : "Mở khóa tài khoản"
        );

        button.setAttribute(
          "aria-pressed",
          String(nextStatus === "Tạm khóa")
        );

        showToast(
          nextStatus === "Hoạt động"
            ? "Đã mở khóa tài khoản."
            : "Đã khóa tài khoản.",
          "success"
        );

        saveAccounts();
        filterAccounts();
      }
    });

    // Mở biểu mẫu để thêm tài khoản mới.
    const addButton = $('[data-action="add-account"]');

    addButton?.addEventListener("click", () => {
      isAdding = true;
      updateAccountFormMode();
      selectedRow = null;

      if (editFullName) editFullName.value = "";
      if (editEmail) editEmail.value = "";

      if (editRole) editRole.selectedIndex = 0;
      if (editStatus) editStatus.selectedIndex = 0;

      editFullName?.focus();

      showToast("Vui lòng nhập thông tin tài khoản mới.", "info");
    });


    // Lưu thông tin tài khoản vào bảng demo.
    editForm?.addEventListener("submit", (event) => {
      event.preventDefault();

      const fullName = editFullName.value.trim();
      const email = editEmail.value.trim();

      if (!fullName || !email) {
        showToast("Vui lòng nhập đầy đủ họ tên và email.", "warning");
        return;
      }

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        showToast("Địa chỉ email chưa hợp lệ.", "warning");
        return;
      }

      const emailExists = rows.some((row) => {
        if (row === selectedRow) return false;

        return (
          $(".cell-email", row)?.textContent.trim().toLowerCase() ===
          email.toLowerCase()
        );
      });

      if (emailExists) {
        showToast("Email này đã tồn tại trong danh sách.", "warning");
        return;
      }

      const roleText = editRole.selectedOptions[0]?.textContent.trim() || "";
      const statusText = editStatus.selectedOptions[0]?.textContent.trim() || "";

      if (isAdding) {
        const newRow = document.createElement("tr");

        newRow.innerHTML = `
          <td class="cell-name"></td>
          <td class="cell-email"></td>
          <td></td>
          <td></td>
          <td><span class="chip"></span></td>
          <td class="account-actions">
            <button type="button" class="icon-btn" aria-label="Xem tài khoản" data-action="view-account">◉</button>
            <button type="button" class="icon-btn" aria-label="Sửa tài khoản" data-action="edit-account">✎</button>
            <button type="button" class="icon-btn" aria-label="Khóa tài khoản" data-action="toggle-account">▣</button>
          </td>
        `;

        $(".cell-name", newRow).textContent = fullName;
        $(".cell-email", newRow).textContent = email;
        newRow.cells[2].textContent = roleText;
        newRow.cells[3].textContent = new Date().toLocaleDateString("vi-VN");

        const newChip = $("span.chip", newRow.cells[4]);
        newChip.textContent = statusText;
        newChip.className =
          statusText === "Hoạt động"
            ? "chip chip-ok"
            : statusText === "Tạm khóa"
              ? "chip chip-warn"
              : "chip chip-neutral";

        table.querySelector("tbody")?.appendChild(newRow);
        rows.push(newRow);

        selectedRow = newRow;
        isAdding = false;
        updateAccountFormMode();

        saveAccounts();
        showToast("Đã thêm tài khoản mới vào dữ liệu demo.", "success");
      } else {
        if (!selectedRow) {
          showToast("Vui lòng chọn tài khoản cần chỉnh sửa.", "warning");
          return;
        }

        $(".cell-name", selectedRow).textContent = fullName;
        $(".cell-email", selectedRow).textContent = email;
        selectedRow.cells[2].textContent = roleText;

        const statusChip = $("span.chip", selectedRow.cells[4]);

        if (statusChip) {
          statusChip.textContent = statusText;
          statusChip.className =
            statusText === "Hoạt động"
              ? "chip chip-ok"
              : statusText === "Tạm khóa"
                ? "chip chip-warn"
                : "chip chip-neutral";
        }

        saveAccounts();
        showToast("Đã cập nhật tài khoản trong dữ liệu demo.", "success");
      }

      filterAccounts();
    });

    // Hủy chỉnh sửa và khôi phục thông tin đang chọn.

    // Hủy thao tác thêm mới hoặc chỉnh sửa.
    editForm?.addEventListener("reset", (event) => {
      event.preventDefault();

      if (isAdding) {
        isAdding = false;
        updateAccountFormMode();
        selectedRow = null;
        editFullName.value = "";
        editEmail.value = "";
        editRole.selectedIndex = 0;
        editStatus.selectedIndex = 0;

        showToast("Đã hủy thêm tài khoản.", "info");
        return;
      }

      if (selectedRow) {
        loadAccount(selectedRow);
        showToast("Đã khôi phục thông tin tài khoản.", "info");
      }
    });
  }

  /* ---------- A-03: Quản lý môn thể thao ---------- */
  function initSportConfig() {
    if (document.body.dataset.page !== "admin-sport-config") return;

    const table = $("#sportManagementTable");
    const form = $("#sportForm");

    if (!table || !form) return;

    const tbody = $("tbody", table);
    const searchInput = $("#sportSearch");
    const statusFilter = $("#sportStatusFilter");
    const totalElement = $("#sportTotal");
    const visibleElement = $("#sportVisibleCount");
    const nameInput = $("#sportName");
    const descriptionInput = $("#sportDescription");
    const lessonsInput = $("#sportLessons");
    const statusInput = $("#sportStatus");
    const characterCount = $("#sportCharacterCount");
    const formTitle = $("#sportFormTitle");

    if (!tbody) return;

    let selectedRow = null;

    const getRows = () => Array.from(tbody.querySelectorAll("tr"));

    const SPORT_STORAGE_KEY = "sportcoach_admin_sports";

    function saveSports() {
      const sports = getRows().map((row) => ({
        name: getRowName(row),
        description: row.cells[1].textContent.trim(),
        lessons: row.cells[2].textContent.trim(),
        status: getRowStatus(row),
        icon: row.dataset.icon || "ball"
      }));

      try {
        localStorage.setItem(SPORT_STORAGE_KEY, JSON.stringify(sports));
      } catch (error) {
        showToast("Không thể lưu dữ liệu môn thể thao.", "error");
      }
    }
    function restoreSports() {
      try {
        const savedSports = localStorage.getItem(SPORT_STORAGE_KEY);

        if (!savedSports) return;

        const sports = JSON.parse(savedSports);

        if (!Array.isArray(sports)) return;

        const restoredNames = new Set();
        const restoredSports = [];

        sports.forEach((sport) => {
          if (
            !sport ||
            typeof sport.name !== "string" ||
            !sport.name.trim() ||
            typeof sport.description !== "string" ||
            !sport.description.trim() ||
            !["Đang hoạt động", "Tạm ẩn"].includes(sport.status)
          ) {
            return;
          }

          const normalizedName = sport.name.trim().toLocaleLowerCase("vi");

          if (restoredNames.has(normalizedName)) return;

          const lessons = String(sport.lessons ?? "").trim();

          const validLessons =
            lessons === "–" ||
            (/^\d+$/.test(lessons) && Number(lessons) >= 0);

          if (!validLessons) return;

          restoredNames.add(normalizedName);

          const icon = ["ball", "racket", "water", "flag"].includes(sport.icon)
            ? sport.icon
            : "ball";

          restoredSports.push({
            name: sport.name.trim(),
            description: sport.description.trim(),
            lessons: lessons || "–",
            status: sport.status,
            icon
          });
        });

        if (restoredSports.length === 0) return;

        tbody.replaceChildren();

        restoredSports.forEach((sport) => {
          tbody.append(createSportRow(sport));
        });
      } catch (error) {
        showToast("Không thể khôi phục dữ liệu môn thể thao.", "error");
      }
    }

    const getRowStatus = (row) => {
      const chip = $("td:nth-child(4) .chip", row);
      return chip ? chip.textContent.trim() : "";
    };

    const getRowName = (row) => {
      const cell = $(".sport-name", row);
      return cell ? cell.textContent.trim() : "";
    };

    function updateCount() {
      const rows = getRows();
      const visibleRows = rows.filter((row) => !row.hidden);
      const totalRows = rows.length;

      if (totalElement) {
        totalElement.textContent = `${totalRows} môn thể thao`;
      }

      if (visibleElement) {
        visibleElement.textContent =
          `Hiển thị ${visibleRows.length} / ${totalRows} môn thể thao`;
      }
    }

    function filterSports() {
      const keyword = searchInput.value.trim().toLocaleLowerCase("vi");
      const selectedStatus = statusFilter.value;

      getRows().forEach((row) => {
        const name = getRowName(row).toLocaleLowerCase("vi");
        const description = row.cells[1].textContent.toLocaleLowerCase("vi");
        const status = getRowStatus(row);

        const matchesKeyword =
          name.includes(keyword) || description.includes(keyword);

        const matchesStatus =
          !selectedStatus || status === selectedStatus;

        row.hidden = !(matchesKeyword && matchesStatus);
      });

      updateCount();
    }

    function resetForm() {
      selectedRow = null;

      nameInput.value = "";
      descriptionInput.value = "";
      lessonsInput.value = "";
      statusInput.selectedIndex = 0;

      const defaultIcon = form.querySelector(
        'input[name="sportIcon"][value="ball"]'
      );

      if (defaultIcon) {
        defaultIcon.checked = true;
      }

      formTitle.textContent = "Thêm môn thể thao";
      characterCount.textContent = "0/160";
    }

    function updateRowStatus(row, status) {
      const statusCell = row.cells[3];
      const chip = statusCell.querySelector(".chip");
      const name = getRowName(row);
      const toggleButton = $('[data-action="toggle-sport"]', row);

      chip.textContent = status;
      chip.classList.remove("chip-ok", "chip-warn");
      chip.classList.add(
        status === "Đang hoạt động" ? "chip-ok" : "chip-warn"
      );

      toggleButton.setAttribute(
        "aria-label",
        `${status === "Đang hoạt động" ? "Ẩn" : "Hiện"} ${name}`
      );

      filterSports();
    }

    function createCell(text, className) {
      const cell = document.createElement("td");
      cell.textContent = text;

      if (className) {
        cell.className = className;
      }

      return cell;
    }

    function createActionButton(action, label, symbol) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "icon-btn";
      button.dataset.action = action;
      button.setAttribute("aria-label", label);
      button.textContent = symbol;
      return button;
    }

    function createSportRow(data) {
      const row = document.createElement("tr");
      row.dataset.icon = data.icon;

      const nameCell = createCell(data.name, "sport-name");
      const descriptionCell = createCell(data.description);
      const lessonsCell = createCell(data.lessons || "–");
      const statusCell = document.createElement("td");

      const chip = document.createElement("span");
      chip.className =
        data.status === "Đang hoạt động" ? "chip chip-ok" : "chip chip-warn";
      chip.textContent = data.status;
      statusCell.append(chip);

      const actionsCell = document.createElement("td");
      actionsCell.className = "sport-actions";

      actionsCell.append(
        createActionButton("edit-sport", `Sửa ${data.name}`, "✎"),
        createActionButton(
          "toggle-sport",
          `${data.status === "Đang hoạt động" ? "Ẩn" : "Hiện"} ${data.name}`,
          "◉"
        )
      );

      row.append(
        nameCell,
        descriptionCell,
        lessonsCell,
        statusCell,
        actionsCell
      );

      return row;
    }

    function loadSport(row) {
      selectedRow = row;

      nameInput.value = row.cells[0].textContent.trim();
      descriptionInput.value = row.cells[1].textContent.trim();
      lessonsInput.value =
        row.cells[2].textContent.trim() === "–"
          ? ""
          : row.cells[2].textContent.trim();

      statusInput.value = getRowStatus(row);

      const icon = row.dataset.icon || "ball";
      const iconInput = form.querySelector(
        `input[name="sportIcon"][value="${icon}"]`
      );

      if (iconInput) iconInput.checked = true;

      formTitle.textContent = "Chỉnh sửa môn thể thao";
      characterCount.textContent = `${descriptionInput.value.length}/160`;

      form.scrollIntoView({ behavior: "smooth", block: "center" });
      nameInput.focus({ preventScroll: true });
    }

    searchInput.addEventListener("input", filterSports);
    statusFilter.addEventListener("change", filterSports);

    $('[data-action="filter-sports"]')?.addEventListener(
      "click",
      filterSports
    );

    $('[data-action="add-sport"]')?.addEventListener("click", () => {
      resetForm();
      form.scrollIntoView({ behavior: "smooth", block: "center" });
      nameInput.focus({ preventScroll: true });
    });

    tbody.addEventListener("click", (event) => {
      const button = event.target.closest("button[data-action]");
      if (!button) return;

      const row = button.closest("tr");
      if (!row) return;

      if (button.dataset.action === "edit-sport") {
        loadSport(row);
      }

      if (button.dataset.action === "toggle-sport") {
        const nextStatus =
          getRowStatus(row) === "Đang hoạt động"
            ? "Tạm ẩn"
            : "Đang hoạt động";

        updateRowStatus(row, nextStatus);
        saveSports();

        showToast(
          `${getRowName(row)} đã chuyển sang trạng thái "${nextStatus}".`,
          "success"
        );
      }
    });

    descriptionInput.addEventListener("input", () => {
      characterCount.textContent =
        `${descriptionInput.value.length}/160`;
    });

    form.addEventListener("submit", (event) => {
      event.preventDefault();

      const name = nameInput.value.trim();
      const description = descriptionInput.value.trim();
      const lessons = lessonsInput.value.trim();

      if (
        !name ||
        !description ||
        lessons === "" ||
        !Number.isInteger(Number(lessons)) ||
        Number(lessons) < 0
      ) {
        showToast("Vui lòng nhập đầy đủ thông tin hợp lệ.", "error");
        return;
      }

      const duplicate = getRows().some((row) => {
        if (row === selectedRow) return false;

        return getRowName(row).toLocaleLowerCase("vi") ===
          name.toLocaleLowerCase("vi");
      });

      if (duplicate) {
        showToast("Môn thể thao này đã tồn tại.", "error");
        nameInput.focus();
        return;
      }

      const iconInput = form.querySelector(
        'input[name="sportIcon"]:checked'
      );

      const data = {
        name,
        description,
        lessons: String(Number(lessons)),
        status: statusInput.value,
        icon: iconInput ? iconInput.value : "ball"
      };

      if (selectedRow) {
        selectedRow.cells[0].textContent = data.name;
        selectedRow.cells[1].textContent = data.description;
        selectedRow.cells[2].textContent = data.lessons;
        selectedRow.dataset.icon = data.icon;

        updateRowStatus(selectedRow, data.status);
        selectedRow.cells[4].querySelector(
          '[data-action="edit-sport"]'
        ).setAttribute("aria-label", `Sửa ${data.name}`);

        selectedRow.cells[4].querySelector(
          '[data-action="toggle-sport"]'
        ).setAttribute(
          "aria-label",
          `${data.status === "Đang hoạt động" ? "Ẩn" : "Hiện"} ${data.name}`
        );

        showToast("Đã cập nhật môn thể thao.", "success");
      } else {
        tbody.append(createSportRow(data));
        showToast("Đã thêm môn thể thao mới.", "success");
      }

      resetForm();
      saveSports();
      filterSports();
    });

    form.addEventListener("reset", (event) => {
      event.preventDefault();
      resetForm();
      showToast("Đã hủy thao tác.", "info");
    });

    $('[data-action="view-all-sports"]')?.addEventListener("click", () => {
      showToast(
        "Bản xem trước hiện có 7 môn theo thiết kế. Dữ liệu các môn còn lại chưa được cung cấp.",
        "info"
      );
    });

    restoreSports();
    filterSports();
  }

  /* ---------- A-04: Quản lý giải đấu ---------- */
  function initTournamentManagement() {
    if (document.body.dataset.page !== "admin-tournament-management") return;

    const table = $("#tournamentManagementTable");
    const tbody = $("#tournamentTableBody");
    const form = $("#tournamentForm");
    const formCard = $(".tournament-edit-card");

    if (!table || !tbody || !form) return;

    const STORAGE_KEY = "sportcoach_admin_tournaments";
    const SPORT_STORAGE_KEY = "sportcoach_admin_sports";

    const nameInput = $("#tournamentName");
    const sportInput = $("#tournamentSport");
    const startInput = $("#tournamentStartDate");
    const endInput = $("#tournamentEndDate");
    const venueInput = $("#tournamentVenue");
    const teamsInput = $("#tournamentTeams");
    const scopeInput = $("#tournamentScope");
    const targetInput = $("#tournamentTarget");
    const athleteLimitInput = $("#tournamentAthleteLimit");
    const cancelledInput = $("#tournamentCancelled");
    const idInput = $("#tournamentId");
    const formTitle = $("#tournamentFormTitle");

    const searchInput = $("#tournamentSearch");
    const sportFilter = $("#tournamentSportFilter");
    const statusFilter = $("#tournamentStatusFilter");

    const totalElement = $("#tournamentTotal");
    const upcomingElement = $("#tournamentUpcoming");
    const ongoingElement = $("#tournamentOngoing");
    const filterTotal = $("#tournamentFilterTotal");
    const visibleCount = $("#tournamentVisibleCount");

    let tournaments = [];
    let activeSports = [];

    function todayISO() {
      const now = new Date();
      const year = now.getFullYear();
      const month = String(now.getMonth() + 1).padStart(2, "0");
      const day = String(now.getDate()).padStart(2, "0");
      return `${year}-${month}-${day}`;
    }

    function createId() {
      return `tournament-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    }

    function getStatus(item) {
      if (item.cancelled) return "Đã hủy";

      const today = todayISO();

      if (today < item.startDate) return "Sắp diễn ra";
      if (today > item.endDate) return "Đã kết thúc";

      return "Đang diễn ra";
    }

    function getStatusClass(status) {
      const classes = {
        "Sắp diễn ra": "tournament-status--upcoming",
        "Đang diễn ra": "tournament-status--ongoing",
        "Đã kết thúc": "tournament-status--finished",
        "Đã hủy": "tournament-status--cancelled"
      };

      return classes[status] || "tournament-status--finished";
    }

    function formatDate(date) {
      if (!date) return "";
      const [year, month, day] = date.split("-");
      return `${day}/${month}/${year}`;
    }

    function loadSports() {
      try {
        const saved = localStorage.getItem(SPORT_STORAGE_KEY);
        const sports = saved ? JSON.parse(saved) : [];

        activeSports = Array.isArray(sports)
          ? sports.filter((sport) =>
              sport &&
              typeof sport.name === "string" &&
              sport.name.trim() &&
              sport.status === "Đang hoạt động"
            )
          : [];
      } catch (error) {
        activeSports = [];
        showToast("Không thể đọc danh sách môn thể thao.", "error");
      }
    }

    function populateSportOptions() {
      loadSports();

      sportInput.innerHTML = "";
      const placeholder = document.createElement("option");
      placeholder.value = "";
      placeholder.textContent = "Chọn môn thể thao";
      sportInput.append(placeholder);

      activeSports.forEach((sport) => {
        const option = document.createElement("option");
        option.value = sport.name.trim();
        option.textContent = sport.name.trim();
        sportInput.append(option);
      });

      const currentSport = tournaments.find(
        (item) => item.id === idInput.value
      )?.sport;

      if (
        currentSport &&
        !activeSports.some((sport) => sport.name.trim() === currentSport)
      ) {
        const option = document.createElement("option");
        option.value = currentSport;
        option.textContent = `${currentSport} (môn đã ẩn)`;
        sportInput.append(option);
      }

      const filterValues = new Set([
        ...activeSports.map((sport) => sport.name.trim()),
        ...tournaments.map((item) => item.sport)
      ]);

      const selectedFilter = sportFilter.value;
      sportFilter.innerHTML = "";

      const allOption = document.createElement("option");
      allOption.value = "";
      allOption.textContent = "Tất cả môn thể thao";
      sportFilter.append(allOption);

      [...filterValues].sort((a, b) => a.localeCompare(b, "vi")).forEach((name) => {
        const option = document.createElement("option");
        option.value = name;
        option.textContent = name;
        sportFilter.append(option);
      });

      sportFilter.value = filterValues.has(selectedFilter) ? selectedFilter : "";
    }

    function saveTournaments() {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(tournaments));
        return true;
      } catch (error) {
        showToast("Không thể lưu dữ liệu giải đấu.", "error");
        return false;
      }
    }

    function loadTournaments() {
      const samples = [
        {
          id: "sample-football",
          name: "Giải bóng đá mùa xuân",
          sport: "Bóng đá",
          startDate: "2027-01-01",
          endDate: "2027-01-10",
          venue: "Sân vận động trường",
          teams: 8,
          cancelled: false
        },
        {
          id: "sample-badminton",
          name: "Giải cầu lông học sinh",
          sport: "Cầu lông",
          startDate: "2026-12-20",
          endDate: "2027-01-05",
          venue: "Nhà thi đấu A",
          teams: 16,
          cancelled: false
        },
        {
          id: "sample-volleyball",
          name: "Hội thao bóng chuyền",
          sport: "Bóng chuyền",
          startDate: "2026-11-01",
          endDate: "2026-11-05",
          venue: "Sân trường",
          teams: 6,
          cancelled: false
        }
      ];

      try {
        const saved = localStorage.getItem(STORAGE_KEY);

        if (!saved) {
                  tournaments = samples.map((item) => ({
            ...item,
            scope: "school",
            target: "",
            athleteLimit: 0,
            registeredAthletes: 0,
            attendedAthletes: 0,
            pendingGrades: 0,
            gradedAthletes: 0
          }));
          saveTournaments();
          return;
        }

        const parsed = JSON.parse(saved);

        if (!Array.isArray(parsed)) throw new Error("Invalid data");

        tournaments = parsed.filter((item) =>
          item &&
          typeof item.id === "string" &&
          typeof item.name === "string" &&
          typeof item.sport === "string" &&
          /^\d{4}-\d{2}-\d{2}$/.test(item.startDate) &&
          /^\d{4}-\d{2}-\d{2}$/.test(item.endDate) &&
          item.endDate >= item.startDate &&
          typeof item.venue === "string" &&
          Number.isInteger(Number(item.teams)) &&
          Number(item.teams) >= 2 &&
          Number(item.teams) <= 128
        ).map((item) => ({
          ...item,
          teams: Number(item.teams),
          cancelled: item.cancelled === true,
          scope: ["school", "grade", "class"].includes(item.scope)
            ? item.scope
            : "school",
          target: typeof item.target === "string" ? item.target : "",
          athleteLimit: Number.isInteger(Number(item.athleteLimit)) &&
            Number(item.athleteLimit) >= 1 &&
            Number(item.athleteLimit) <= 1000
            ? Number(item.athleteLimit)
            : 0,
          registeredAthletes: Number.isInteger(Number(item.registeredAthletes)) &&
            Number(item.registeredAthletes) >= 0
            ? Number(item.registeredAthletes)
            : 0,
          attendedAthletes: Number.isInteger(Number(item.attendedAthletes)) &&
            Number(item.attendedAthletes) >= 0
            ? Number(item.attendedAthletes)
            : 0,
          pendingGrades: Number.isInteger(Number(item.pendingGrades)) &&
            Number(item.pendingGrades) >= 0
            ? Number(item.pendingGrades)
            : 0,
          gradedAthletes: Number.isInteger(Number(item.gradedAthletes)) &&
            Number(item.gradedAthletes) >= 0
            ? Number(item.gradedAthletes)
            : 0
        }));
      } catch (error) {
        tournaments = samples;
        saveTournaments();
        showToast("Dữ liệu giải đấu không hợp lệ, đã khôi phục dữ liệu mẫu.", "info");
      }
    }

    function createCell(value, className) {
      const cell = document.createElement("td");
      cell.textContent = value;

      if (className) cell.className = className;

      return cell;
    }

    function createTournamentRow(item) {
      const row = document.createElement("tr");
      row.dataset.id = item.id;

      row.append(createCell(item.name, "tournament-name"));
      row.append(createCell(item.sport));
      row.append(
        createCell(
          `${formatDate(item.startDate)} – ${formatDate(item.endDate)}`
        )
      );
      row.append(createCell(item.venue));
      row.append(createCell(String(item.teams)));

      const scopeLabels = {
        school: "Toàn trường",
        grade: "Theo khối",
        class: "Theo lớp"
      };

      row.append(
        createCell(scopeLabels[item.scope] || "Toàn trường")
      );
      row.append(createCell(item.target || "—"));
      row.append(
        createCell(
          item.athleteLimit > 0
            ? String(item.athleteLimit)
            : "Chưa đặt"
        )
      );

      const statusCell = document.createElement("td");
      const status = getStatus(item);
      const badge = document.createElement("span");

      badge.className = `tournament-status ${getStatusClass(status)}`;
      badge.textContent = status;
      statusCell.append(badge);
      row.append(statusCell);

      const actionCell = document.createElement("td");
      const actions = document.createElement("div");
      actions.className = "tournament-row-actions";

      const editButton = document.createElement("button");
      editButton.type = "button";
      editButton.dataset.action = "edit-tournament";
      editButton.textContent = "Sửa";
      editButton.setAttribute("aria-label", `Sửa ${item.name}`);

      const deleteButton = document.createElement("button");
      deleteButton.type = "button";
      deleteButton.dataset.action = "delete-tournament";
      deleteButton.textContent = "Xóa";
      deleteButton.setAttribute("aria-label", `Xóa ${item.name}`);

      actions.append(editButton, deleteButton);
      actionCell.append(actions);
      row.append(actionCell);

      return row;
    }

    function render() {
      tbody.innerHTML = "";

      const keyword = searchInput.value.trim().toLocaleLowerCase("vi");
      const selectedSport = sportFilter.value;
      const selectedStatus = statusFilter.value;

      const filtered = tournaments.filter((item) => {
        const matchesName = item.name.toLocaleLowerCase("vi").includes(keyword);
        const matchesSport = !selectedSport || item.sport === selectedSport;
        const matchesStatus = !selectedStatus || getStatus(item) === selectedStatus;

        return matchesName && matchesSport && matchesStatus;
      });

      filtered.forEach((item) => tbody.append(createTournamentRow(item)));

      totalElement.textContent = tournaments.length;
      upcomingElement.textContent = tournaments.filter(
        (item) => getStatus(item) === "Sắp diễn ra"
      ).length;
      ongoingElement.textContent = tournaments.filter(
        (item) => getStatus(item) === "Đang diễn ra"
      ).length;

      filterTotal.textContent = `${filtered.length} giải đấu`;
      visibleCount.textContent =
        `Hiển thị ${filtered.length} / ${tournaments.length} giải đấu`;
    }

    let isResetting = false;

    function resetForm() {
      isResetting = true;
      form.reset();
      isResetting = false;
      idInput.value = "";
      cancelledInput.checked = false;
      targetInput.required = false;
      updateTargetField();
      formTitle.textContent = "Thêm giải đấu";
      populateSportOptions();
    }

    function editTournament(item) {
      idInput.value = item.id;
      populateSportOptions();
      nameInput.value = item.name;
      sportInput.value = item.sport;
      startInput.value = item.startDate;
      endInput.value = item.endDate;
      venueInput.value = item.venue;
      teamsInput.value = item.teams;
      scopeInput.value = item.scope || "school";
      targetInput.value = item.target || "";
      athleteLimitInput.value = item.athleteLimit || "";
      updateTargetField();
      cancelledInput.checked = item.cancelled;

      formTitle.textContent = "Chỉnh sửa giải đấu";
      formCard.scrollIntoView({ behavior: "smooth", block: "start" });
      nameInput.focus({ preventScroll: true });
    }

    function updateTargetField() {
      const needsTarget = scopeInput.value !== "school";

      targetInput.required = needsTarget;
      targetInput.disabled = !needsTarget;

      targetInput.placeholder = scopeInput.value === "grade"
        ? "Ví dụ: Khối 10"
        : scopeInput.value === "class"
          ? "Ví dụ: Lớp 10A1"
          : "Không cần nhập đối tượng";

      if (!needsTarget) {
        targetInput.value = "";
      }
    }

    scopeInput.addEventListener("change", updateTargetField);

    function refresh() {
      populateSportOptions();
      render();
    }

    searchInput.addEventListener("input", render);
    sportFilter.addEventListener("change", render);
    statusFilter.addEventListener("change", render);

    $('[data-action="filter-tournaments"]')?.addEventListener("click", render);

    $('[data-action="add-tournament"]')?.addEventListener("click", () => {
      resetForm();

      if (activeSports.length === 0) {
        showToast("Chưa có môn thể thao đang hoạt động. Hãy bật môn ở A-03 trước.", "error");
        return;
      }

      formCard.scrollIntoView({ behavior: "smooth", block: "start" });
      nameInput.focus({ preventScroll: true });
    });

    tbody.addEventListener("click", (event) => {
      if (!(event.target instanceof Element)) return;

      const button = event.target.closest("button[data-action]");
      if (!button) return;

      const row = button.closest("tr");
      if (!row) return;

      const item = tournaments.find((entry) => entry.id === row.dataset.id);
      if (!item) return;

      if (button.dataset.action === "edit-tournament") {
        editTournament(item);
      }

      if (button.dataset.action === "delete-tournament") {
        const confirmed = window.confirm(
          `Bạn có chắc muốn xóa giải đấu "${item.name}" không?`
        );

        if (!confirmed) return;

        tournaments = tournaments.filter((entry) => entry.id !== item.id);

        if (saveTournaments()) {
          resetForm();
          refresh();
          showToast("Đã xóa giải đấu.", "success");
        }
      }
    });

    form.addEventListener("submit", (event) => {
      event.preventDefault();

      const name = nameInput.value.trim();
      const sport = sportInput.value;
      const startDate = startInput.value;
      const endDate = endInput.value;
      const venue = venueInput.value.trim();
      const teams = Number(teamsInput.value);
      const scope = scopeInput.value;
      const target = targetInput.value.trim();
      const athleteLimit = Number(athleteLimitInput.value);

      if (!["school", "grade", "class"].includes(scope)) {
        showToast("Phạm vi tổ chức không hợp lệ.", "error");
        scopeInput.focus();
        return;
      }

      if (scope !== "school" && !target) {
        showToast("Vui lòng nhập khối hoặc lớp tham gia.", "error");
        targetInput.focus();
        return;
      }

      if (
        !Number.isInteger(athleteLimit) ||
        athleteLimit < 1 ||
        athleteLimit > 1000
      ) {
        showToast("Sức chứa phải là số nguyên từ 1 đến 1000.", "error");
        athleteLimitInput.focus();
        return;
      }
      const editingId = idInput.value;

      if (!name || !sport || !startDate || !endDate || !venue) {
        showToast("Vui lòng nhập đầy đủ thông tin giải đấu.", "error");
        return;
      }

      if (endDate < startDate) {
        showToast("Ngày kết thúc phải bằng hoặc sau ngày bắt đầu.", "error");
        endInput.focus();
        return;
      }

      if (!Number.isInteger(teams) || teams < 2 || teams > 128) {
        showToast("Số đội tham gia phải là số nguyên từ 2 đến 128.", "error");
        teamsInput.focus();
        return;
      }

      const sportIsActive = activeSports.some(
        (item) => item.name.trim() === sport
      );

      const oldItem = tournaments.find((item) => item.id === editingId);

      if (!sportIsActive && (!oldItem || oldItem.sport !== sport)) {
        showToast("Vui lòng chọn môn thể thao đang hoạt động.", "error");
        return;
      }

      const duplicate = tournaments.some((item) =>
        item.id !== editingId &&
        item.name.toLocaleLowerCase("vi") === name.toLocaleLowerCase("vi")
      );

      if (duplicate) {
        showToast("Tên giải đấu này đã tồn tại.", "error");
        nameInput.focus();
        return;
      }

      const item = {
        ...(oldItem || {}),
        id: editingId || createId(),
        name,
        sport,
        startDate,
        endDate,
        venue,
        teams,
        scope,
        target: scope === "school" ? "" : target,
        athleteLimit,
        registeredAthletes: oldItem?.registeredAthletes || 0,
        attendedAthletes: oldItem?.attendedAthletes || 0,
        pendingGrades: oldItem?.pendingGrades || 0,
        gradedAthletes: oldItem?.gradedAthletes || 0,
        cancelled: cancelledInput.checked,
        participants: Array.isArray(oldItem?.participants) ? oldItem.participants : [],
        mediaBefore: Array.isArray(oldItem?.mediaBefore) ? oldItem.mediaBefore : [],
        mediaAfter: Array.isArray(oldItem?.mediaAfter) ? oldItem.mediaAfter : []
      };

      if (editingId) {
        tournaments = tournaments.map((entry) =>
          entry.id === editingId ? item : entry
        );
      } else {
        tournaments.push(item);
      }

      if (saveTournaments()) {
        resetForm();
        refresh();
        showToast(
          editingId ? "Đã cập nhật giải đấu." : "Đã thêm giải đấu mới.",
          "success"
        );
      }
    });

    form.addEventListener("reset", (event) => {
      if (isResetting) return;

      event.preventDefault();
      resetForm();
      showToast("Đã làm mới biểu mẫu.", "info");
    });

    loadTournaments();
    refresh();
  }

  /* ---------- SH-02: Trang Đăng nhập (pages/login.html) ---------- */
  function initLoginPage() {
    const form = $("#loginForm");
    if (!form) return;

    const emailInput = $("#loginEmail");
    const emailField = $("#loginEmailField");
    const emailErr = $("#loginEmailErr");
    const passInput = $("#loginPassword");
    const passField = $("#loginPassField");
    const passErr = $("#loginPassErr");
    const pwToggle = $("#loginPwToggle");
    const submitBtn = $("#loginSubmitBtn");
    const statusBox = $("#loginStatusBox");
    const statusTitle = $("#loginStatusTitle");
    const statusDesc = $("#loginStatusDesc");

    const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    let hasSubmitted = false;

    function validateEmail() {
      const val = (emailInput.value || "").trim();
      let msg = "";

    if (!val) {
      msg = "Vui lòng nhập địa chỉ email.";
    } else if (!EMAIL_REGEX.test(val)) {
      msg = "Địa chỉ email chưa đúng định dạng (vd: ten@school.edu.vn).";
    }

    emailField.classList.toggle("invalid", Boolean(msg));
    emailInput.setAttribute("aria-invalid", String(Boolean(msg)));

    if (emailErr) {
      emailErr.textContent = msg;
    }

    return !msg;
  }

    function validatePassword() {
      const val = passInput.value || "";
      let msg = "";

      if (!val) {
        msg = "Vui lòng nhập mật khẩu.";
      } else if (val.length < 6) {
        msg = "Mật khẩu phải có ít nhất 6 ký tự.";
      }

      passField.classList.toggle("invalid", Boolean(msg));
      passInput.setAttribute("aria-invalid", String(Boolean(msg)));

      if (passErr) {
        passErr.textContent = msg;
      }

      return !msg;
    }

    function setLoading(isLoading) {
      submitBtn.disabled = isLoading;
      emailInput.disabled = isLoading;
      passInput.disabled = isLoading;
      if (pwToggle) pwToggle.disabled = isLoading;
      form.setAttribute("aria-busy", String(isLoading));
      submitBtn.textContent = isLoading ? "Đang kiểm tra…" : "Đăng nhập →";
    }

    if (pwToggle) {
      pwToggle.addEventListener("click", () => {
        const show = passInput.type === "password";
        passInput.type = show ? "text" : "password";
        pwToggle.setAttribute("aria-pressed", String(show));
        pwToggle.setAttribute("aria-label", show ? "Ẩn mật khẩu" : "Hiện mật khẩu");
      });
    }

    emailInput.addEventListener("input", () => {
      if (hasSubmitted) validateEmail();
      if (statusBox) statusBox.classList.add("is-hidden");
    });

    passInput.addEventListener("input", () => {
      if (hasSubmitted) validatePassword();
      if (statusBox) statusBox.classList.add("is-hidden");
    });

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      hasSubmitted = true;

      const emailOk = validateEmail();
      const passOk = validatePassword();

      if (!emailOk || !passOk) {
        if (statusBox) statusBox.classList.add("is-hidden");
        (!emailOk ? emailInput : passInput).focus();
        return;
      }

      setLoading(true);
      if (statusBox) statusBox.classList.add("is-hidden");

      window.setTimeout(() => {
        setLoading(false);
        if (statusBox && statusTitle && statusDesc) {
          statusTitle.textContent = "Chưa có kết nối xác thực máy chủ";
          statusDesc.textContent =
            "Biểu mẫu hợp lệ, nhưng chức năng xác thực đăng nhập chưa được kết nối backend (js/api.js). Hệ thống không lưu mật khẩu trên trình duyệt.";
          statusBox.classList.remove("is-hidden");
        }
        showToast("Chưa kết nối dịch vụ xác thực — chưa thể đăng nhập thực tế.", "warn");
      }, 450);
    });
  }

  /* ---------- SH-03: Trang Đăng ký (pages/register.html) ---------- */
  function initRegisterPage() {
    const form = $("#registerForm");
    if (!form) return;

    const nameInput = $("#registerName");
    const nameField = $("#registerNameField");
    const nameErr = $("#registerNameErr");

    const emailInput = $("#registerEmail");
    const emailField = $("#registerEmailField");
    const emailErr = $("#registerEmailErr");

    const passwordInput = $("#registerPassword");
    const passwordField = $("#registerPasswordField");
    const passwordErr = $("#registerPasswordErr");
    const passwordToggle = $("#registerPasswordToggle");

    const confirmInput = $("#registerConfirm");
    const confirmField = $("#registerConfirmField");
    const confirmErr = $("#registerConfirmErr");
    const confirmToggle = $("#registerConfirmToggle");

    const termsInput = $("#registerTerms");
    const termsField = $("#registerTermsField");
    const termsErr = $("#registerTermsErr");

    const statusBox = $("#registerStatusBox");

    const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    let hasSubmitted = false;

    function setFieldError(field, input, errorElement, message) {
      field.classList.toggle("invalid", Boolean(message));
      input.setAttribute("aria-invalid", String(Boolean(message)));

      if (errorElement) {
        errorElement.textContent = message;
      }

      return !message;
    }

    function validateName() {
      const value = nameInput.value.trim();
      let message = "";

      if (!value) {
        message = "Vui lòng nhập họ tên.";
      } else if (value.length < 2) {
        message = "Họ tên cần có ít nhất 2 ký tự.";
      }

      return setFieldError(
        nameField,
        nameInput,
        nameErr,
        message
      );
    }

    function validateEmail() {
      const value = emailInput.value.trim();
      let message = "";

      if (!value) {
        message = "Vui lòng nhập địa chỉ email.";
      } else if (!EMAIL_REGEX.test(value)) {
        message = "Vui lòng nhập địa chỉ email hợp lệ.";
      }

      return setFieldError(
        emailField,
        emailInput,
        emailErr,
        message
      );
    }

    function validatePassword() {
      const value = passwordInput.value;
      let message = "";

      if (!value) {
        message = "Vui lòng nhập mật khẩu.";
      } else if (value.length < 8) {
        message = "Mật khẩu phải có ít nhất 8 ký tự.";
      }

      return setFieldError(
        passwordField,
        passwordInput,
        passwordErr,
        message
      );
    }

    function validateConfirm() {
      const value = confirmInput.value;
      let message = "";

      if (!value) {
        message = "Vui lòng xác nhận mật khẩu.";
      } else if (value !== passwordInput.value) {
        message = "Mật khẩu xác nhận không khớp.";
      }

      return setFieldError(
        confirmField,
        confirmInput,
        confirmErr,
        message
      );
    }

    function validateTerms() {
      const message = termsInput.checked
        ? ""
        : "Vui lòng đồng ý với điều khoản và chính sách bảo mật.";

      termsField.classList.toggle("invalid", Boolean(message));
      termsInput.setAttribute("aria-invalid", String(Boolean(message)));

      if (termsErr) {
        termsErr.textContent = message;
      }

      return !message;
    }

    function togglePassword(input, button, hiddenLabel, visibleLabel) {
      if (!button) return;

      button.addEventListener("click", () => {
        const show = input.type === "password";

        input.type = show ? "text" : "password";
        button.setAttribute("aria-pressed", String(show));
        button.setAttribute(
          "aria-label",
          show ? visibleLabel : hiddenLabel
        );
      });
    }

    togglePassword(
      passwordInput,
      passwordToggle,
      "Hiện mật khẩu",
      "Ẩn mật khẩu"
    );

    togglePassword(
      confirmInput,
      confirmToggle,
      "Hiện mật khẩu xác nhận",
      "Ẩn mật khẩu xác nhận"
    );

    function hideStatus() {
      if (statusBox) {
        statusBox.classList.add("is-hidden");
      }
    }

    nameInput.addEventListener("input", () => {
      if (hasSubmitted) validateName();
      hideStatus();
    });

    emailInput.addEventListener("input", () => {
      if (hasSubmitted) validateEmail();
      hideStatus();
    });

    passwordInput.addEventListener("input", () => {
      if (hasSubmitted) {
        validatePassword();

        if (confirmInput.value) {
          validateConfirm();
        }
      }

      hideStatus();
    });

    confirmInput.addEventListener("input", () => {
      if (hasSubmitted) validateConfirm();
      hideStatus();
    });

    termsInput.addEventListener("change", () => {
      if (hasSubmitted) validateTerms();
      hideStatus();
    });

    form.addEventListener("change", (event) => {
      if (event.target.name === "role") {
        hideStatus();
      }
    });

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      hasSubmitted = true;

      const nameOk = validateName();
      const emailOk = validateEmail();
      const passwordOk = validatePassword();
      const confirmOk = validateConfirm();
      const termsOk = validateTerms();

      if (
        !nameOk ||
        !emailOk ||
        !passwordOk ||
        !confirmOk ||
        !termsOk
      ) {
        hideStatus();

        if (!nameOk) {
          nameInput.focus();
        } else if (!emailOk) {
          emailInput.focus();
        } else if (!passwordOk) {
          passwordInput.focus();
        } else if (!confirmOk) {
          confirmInput.focus();
        } else {
          termsInput.focus();
        }

        return;
      }

      if (statusBox) {
        statusBox.classList.remove("is-hidden");
      }

      showToast(
        "Biểu mẫu hợp lệ, nhưng chức năng đăng ký chưa kết nối backend.",
        "warn"
      );
    });
  }

  /* ---------- SH-04: Trang Quên mật khẩu ---------- */
  function initForgotPasswordPage() {
    const form = $("#forgotPasswordForm");
    if (!form) return;

    const emailInput = $("#forgotEmail");
    const emailField = $("#forgotEmailField");
    const emailErr = $("#forgotEmailErr");
    const submitBtn = $("#forgotSubmitBtn");
    const statusBox = $("#forgotStatusBox");
    const resendHint = $("#forgotResendHint");

    const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    let hasSubmitted = false;
    let countdownTimer = null;
    let remainingSeconds = 0;

    function validateEmail() {
      const value = emailInput.value.trim();
      let message = "";

      if (!value) {
        message = "Vui lòng nhập địa chỉ email.";
      } else if (!EMAIL_REGEX.test(value)) {
        message = "Vui lòng nhập địa chỉ email hợp lệ.";
      }

      emailField.classList.toggle("invalid", Boolean(message));
      emailInput.setAttribute("aria-invalid", String(Boolean(message)));
      emailErr.textContent = message;

      return !message;
    }

    function hideStatus() {
      statusBox.classList.add("is-hidden");
    }

    function startCountdown() {
      if (countdownTimer) {
        window.clearInterval(countdownTimer);
      }

      remainingSeconds = 60;
      submitBtn.disabled = true;

      function updateCountdown() {
        resendHint.textContent =
          `Bạn có thể gửi lại yêu cầu sau ${remainingSeconds} giây.`;

        if (remainingSeconds <= 0) {
          window.clearInterval(countdownTimer);
          countdownTimer = null;

          submitBtn.disabled = false;
          resendHint.textContent =
            "Bạn có thể gửi lại yêu cầu nếu cần.";
          return;
        }

        remainingSeconds -= 1;
      }

      updateCountdown();
      countdownTimer = window.setInterval(updateCountdown, 1000);
    }

    emailInput.addEventListener("input", () => {
      if (hasSubmitted) {
        validateEmail();
      }

      hideStatus();
    });

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      hasSubmitted = true;

      if (!validateEmail()) {
        hideStatus();
        emailInput.focus();
        return;
      }

      if (remainingSeconds > 0) {
        return;
      }

      statusBox.classList.remove("is-hidden");

      showToast(
        "Đã ghi nhận yêu cầu demo. Chức năng gửi email chưa kết nối backend.",
        "warn"
      );

      startCountdown();
    });
  }

  /* ---------- A-01: Cập nhật tổng số môn thể thao ---------- */
function updateDashboardSportTotal() {
  const totalElement = $("#dashboardSportTotal");

  if (!totalElement) return;

  try {
    const savedSports = localStorage.getItem("sportcoach_admin_sports");

    // Chưa có dữ liệu lưu thì giữ số mặc định trong HTML.
    if (!savedSports) return;

    const sports = JSON.parse(savedSports);

    if (!Array.isArray(sports)) return;

    totalElement.textContent = sports.length;
  } catch (error) {
    console.warn("Không thể cập nhật tổng số môn thể thao.", error);
  }
}

  /* ---------- Khởi chạy ---------- */
  function boot() {
    updateDashboardSportTotal();
    initSidebar();
    initPendingLinks();
    initLoginPage();
    initRegisterPage();
    initForgotPasswordPage();
    initSearch();
    initUserManagement();
    initSportConfig();
    initTournamentManagement();
    initStateControls();
    initGrowthTooltip();
    initDonutTooltip();
    initResize();

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(drawAllCharts).catch(drawAllCharts);
    } else {
      drawAllCharts();
    }
  }

  window.SportCoachApp = {
    setState,
    showToast,
    redrawCharts: drawAllCharts
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
