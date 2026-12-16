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

  /* ---------- Xử lý an toàn liên kết trang chưa triển khai ---------- */
  function initPendingLinks() {
    document.addEventListener("click", (event) => {
      const target = event.target.closest("[data-pending-page]");
      if (target) {
        event.preventDefault();
        const label = target.getAttribute("data-pending-page") || "Trang này";
        showToast(label + " chưa được triển khai ở giai đoạn A-01.", "warn");
        return;
      }

      const logoutBtn = event.target.closest('[data-action="logout-notice"]');
      if (logoutBtn) {
        event.preventDefault();
        showToast("Chức năng đăng xuất sẽ được kết nối khi hoàn thiện luồng xác thực (Mốc 3).");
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
      const outer = Math.min(rect.width, rect.height) / 2 - 2;
      const inner = outer - 26;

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
      const stateBtn = event.target.closest('[data-action="set-state"]');
      if (stateBtn) {
        const next = stateBtn.getAttribute("data-state");
        setState(next);
        return;
      }

      const retryBtn = event.target.closest('[data-action="retry-load"]');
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

  /* ---------- Khởi chạy ---------- */
  function boot() {
    initSidebar();
    initPendingLinks();
    initSearch();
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
