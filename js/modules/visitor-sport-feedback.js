/**
 * SportCoach — V-03 Sport Feedback (Trang gửi góp ý dành cho Khách)
 *
 * Cơ chế lưu trữ hiện có của dự án:
 *   - LocalStorage key: `sportcoach_guest_feedback`
 *     (dùng chung với `demon/index.html`, `pages/index.html` và được đọc tại `demon/admin.html`).
 *   - Cấu trúc mỗi bản ghi giữ tương thích hoàn toàn với Admin (`name`, `topic`, `msg`, `at`)
 *     và bổ sung trường theo yêu cầu V-03 (`id`, `email`, `rating`, `source`).
 *   - Không tạo khóa localStorage mới, không hiển thị góp ý riêng tư của người khác,
 *     và chỉ báo thành công sau khi lưu thành công thực sự vào localStorage.
 */
(() => {
  'use strict';

  const FEEDBACK_KEY = 'sportcoach_guest_feedback';
  const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const ALLOWED_TOPICS = new Set([
    'Góp ý về môn thể thao',
    'Góp ý về video hướng dẫn',
    'Góp ý về giao diện',
    'Báo lỗi hệ thống',
    'Góp ý khác'
  ]);
  const RATING_LABELS = {
    1: '1/5 · Rất chưa hài lòng',
    2: '2/5 · Chưa hài lòng',
    3: '3/5 · Bình thường',
    4: '4/5 · Hài lòng',
    5: '5/5 · Rất hài lòng'
  };

  const form = document.getElementById('visitorFeedbackForm');
  const alertBox = document.getElementById('fbAlert');
  const nameInput = document.getElementById('fbName');
  const emailInput = document.getElementById('fbEmail');
  const topicSelect = document.getElementById('fbTopic');
  const msgInput = document.getElementById('fbMsg');
  const charCountEl = document.getElementById('fbCharCount');
  const ratingTextEl = document.getElementById('fbRatingText');
  const starButtons = [...document.querySelectorAll('.fb-star')];
  const submitBtn = document.getElementById('fbSubmitBtn');
  const resetBtn = document.getElementById('fbResetBtn');

  const wraps = {
    name: document.getElementById('wrapName'),
    email: document.getElementById('wrapEmail'),
    topic: document.getElementById('wrapTopic'),
    rating: document.getElementById('wrapRating'),
    msg: document.getElementById('wrapMsg')
  };
  const errs = {
    name: document.getElementById('errName'),
    email: document.getElementById('errEmail'),
    topic: document.getElementById('errTopic'),
    rating: document.getElementById('errRating'),
    msg: document.getElementById('errMsg')
  };

  if (!form) return;

  let selectedRating = 0;
  let isSubmitting = false;

  /* ==================== TIỆN ÍCH DOM AN TOÀN ==================== */
  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = String(text);
    return node;
  }

  function makeFeedbackId() {
    return 'fb_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 7);
  }

  function setAlert(type, title, detail) {
    if (!alertBox) return;
    if (!type) {
      alertBox.hidden = true;
      alertBox.replaceChildren();
      return;
    }
    alertBox.className = 'fb-alert fb-alert--' + type;
    alertBox.setAttribute('role', type === 'err' ? 'alert' : 'status');

    const copy = el('div');
    copy.appendChild(el('strong', '', title));
    if (detail) {
      copy.appendChild(el('span', '', detail));
    }

    const closeBtn = el('button', 'fb-alert-close', '×');
    closeBtn.type = 'button';
    closeBtn.setAttribute('aria-label', 'Đóng thông báo');
    closeBtn.addEventListener('click', () => setAlert('', ''));

    alertBox.replaceChildren(copy, closeBtn);
    alertBox.hidden = false;
  }

  function clearError(field) {
    if (wraps[field]) wraps[field].classList.remove('is-invalid');
  }

  function setError(field, message) {
    if (wraps[field]) wraps[field].classList.add('is-invalid');
    if (errs[field] && message) errs[field].textContent = message;
  }

  function updateCharCount() {
    if (!charCountEl || !msgInput) return;
    charCountEl.textContent = `${msgInput.value.length} / 1000`;
  }

  function updateRatingUI(value, previewValue) {
    const shown = previewValue || value || 0;
    starButtons.forEach((btn) => {
      const n = Number(btn.dataset.rating);
      btn.classList.toggle('is-active', n <= shown);
      btn.setAttribute('aria-checked', String(n === value));
    });
    if (ratingTextEl) {
      if (shown >= 1 && shown <= 5) {
        ratingTextEl.textContent = RATING_LABELS[shown];
        ratingTextEl.classList.remove('is-empty');
      } else {
        ratingTextEl.textContent = 'Chưa chọn mức đánh giá';
        ratingTextEl.classList.add('is-empty');
      }
    }
  }

  function readExistingFeedbackList() {
    const raw = window.localStorage.getItem(FEEDBACK_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      throw new Error('Cấu trúc dữ liệu sportcoach_guest_feedback hiện tại không phải mảng hợp lệ.');
    }
    return parsed;
  }

  function saveFeedbackRecord(record) {
    try {
      const list = readExistingFeedbackList();
      list.unshift(record);
      window.localStorage.setItem(FEEDBACK_KEY, JSON.stringify(list));

      // Xác minh bản ghi thực sự đã được ghi xuống localStorage
      const verifyRaw = window.localStorage.getItem(FEEDBACK_KEY);
      const verifyList = verifyRaw ? JSON.parse(verifyRaw) : [];
      const savedOk = Array.isArray(verifyList) && verifyList.some((item) => item && item.id === record.id);
      if (!savedOk) {
        return {
          ok: false,
          message: 'Không thể xác nhận dữ liệu góp ý đã được lưu vào trình duyệt.'
        };
      }
      return { ok: true };
    } catch (err) {
      console.error('[V-03] Lỗi lưu góp ý vào sportcoach_guest_feedback:', err);
      return {
        ok: false,
        message: 'Trình duyệt không cho phép ghi dữ liệu vào localStorage hoặc bộ nhớ đã đầy. Góp ý chưa được lưu.'
      };
    }
  }

  /* ==================== VALIDATE & SUBMIT ==================== */
  function validateForm() {
    Object.keys(wraps).forEach(clearError);
    let ok = true;
    let firstInvalid = null;

    const name = nameInput.value.trim();
    const email = emailInput.value.trim();
    const topic = topicSelect.value.trim();
    const msg = msgInput.value.trim();

    if (name.length < 2) {
      setError('name', 'Vui lòng nhập họ và tên (tối thiểu 2 ký tự).');
      ok = false;
      firstInvalid = firstInvalid || nameInput;
    }

    if (email !== '' && !EMAIL_REGEX.test(email)) {
      setError('email', 'Địa chỉ email chưa đúng định dạng (ví dụ: ten@email.com).');
      ok = false;
      firstInvalid = firstInvalid || emailInput;
    }

    if (!topic || !ALLOWED_TOPICS.has(topic)) {
      setError('topic', 'Vui lòng chọn một chủ đề góp ý.');
      ok = false;
      firstInvalid = firstInvalid || topicSelect;
    }

    if (selectedRating < 1 || selectedRating > 5) {
      setError('rating', 'Vui lòng chọn mức đánh giá từ 1 đến 5 sao.');
      ok = false;
      firstInvalid = firstInvalid || starButtons[0];
    }

    if (!msg) {
      setError('msg', 'Vui lòng nhập nội dung góp ý.');
      ok = false;
      firstInvalid = firstInvalid || msgInput;
    } else if (msg.length < 10) {
      setError('msg', 'Nội dung góp ý cần tối thiểu 10 ký tự để chúng tôi dễ hỗ trợ.');
      ok = false;
      firstInvalid = firstInvalid || msgInput;
    }

    if (!ok && firstInvalid && typeof firstInvalid.focus === 'function') {
      firstInvalid.focus();
    }

    return { ok, data: { name, email, topic, rating: selectedRating, msg } };
  }

  function resetFormUI(keepAlert) {
    nameInput.value = '';
    emailInput.value = '';
    topicSelect.value = '';
    msgInput.value = '';
    selectedRating = 0;
    updateRatingUI(0, 0);
    updateCharCount();
    Object.keys(wraps).forEach(clearError);
    if (!keepAlert) setAlert('', '');
  }

  /* ==================== SỰ KIỆN TƯƠNG TÁC ==================== */
  starButtons.forEach((btn, idx) => {
    const val = Number(btn.dataset.rating);

    btn.addEventListener('click', () => {
      selectedRating = val;
      updateRatingUI(selectedRating, 0);
      clearError('rating');
    });

    btn.addEventListener('mouseenter', () => {
      updateRatingUI(selectedRating, val);
    });

    btn.addEventListener('mouseleave', () => {
      updateRatingUI(selectedRating, 0);
    });

    btn.addEventListener('keydown', (evt) => {
      if (evt.key === 'ArrowRight' || evt.key === 'ArrowUp') {
        evt.preventDefault();
        const next = Math.min(starButtons.length - 1, idx + 1);
        selectedRating = Number(starButtons[next].dataset.rating);
        updateRatingUI(selectedRating, 0);
        clearError('rating');
        starButtons[next].focus();
      } else if (evt.key === 'ArrowLeft' || evt.key === 'ArrowDown') {
        evt.preventDefault();
        const prev = Math.max(0, idx - 1);
        selectedRating = Number(starButtons[prev].dataset.rating);
        updateRatingUI(selectedRating, 0);
        clearError('rating');
        starButtons[prev].focus();
      }
    });
  });

  nameInput.addEventListener('input', () => clearError('name'));
  emailInput.addEventListener('input', () => clearError('email'));
  topicSelect.addEventListener('change', () => clearError('topic'));
  msgInput.addEventListener('input', () => {
    clearError('msg');
    updateCharCount();
  });

  form.addEventListener('reset', (evt) => {
    evt.preventDefault();
    resetFormUI(false);
    nameInput.focus();
  });

  form.addEventListener('submit', (evt) => {
    evt.preventDefault();
    if (isSubmitting) return;

    const result = validateForm();
    if (!result.ok) {
      setAlert('err', 'Chưa thể gửi góp ý', 'Vui lòng kiểm tra lại các thông tin bắt buộc được đánh dấu đỏ.');
      return;
    }

    isSubmitting = true;
    submitBtn.disabled = true;
    resetBtn.disabled = true;
    submitBtn.textContent = 'Đang gửi…';

    try {
      const record = {
        id: makeFeedbackId(),
        name: result.data.name,
        email: result.data.email,
        topic: result.data.topic,
        rating: result.data.rating,
        msg: result.data.msg,
        at: new Date().toISOString(),
        source: 'visitor-sport-feedback'
      };

      const saved = saveFeedbackRecord(record);
      if (!saved.ok) {
        setAlert('err', 'Lưu góp ý thất bại', saved.message);
        return;
      }

      resetFormUI(true);
      setAlert(
        'ok',
        'Cảm ơn bạn đã gửi góp ý!',
        `Phản hồi mã ${record.id} (đánh giá ${record.rating}/5 sao) đã được lưu thành công trên trình duyệt.`
      );
      alertBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    } finally {
      isSubmitting = false;
      submitBtn.disabled = false;
      resetBtn.disabled = false;
      submitBtn.textContent = 'Gửi góp ý';
    }
  });

  // Mobile menu toggle
  const hamBtn = document.getElementById('fbHamBtn');
  const navLinks = document.getElementById('fbNavLinks');
  if (hamBtn && navLinks) {
    hamBtn.addEventListener('click', () => {
      const open = navLinks.classList.toggle('open');
      hamBtn.setAttribute('aria-expanded', String(open));
    });
  }

  // Init state
  updateRatingUI(0, 0);
  updateCharCount();
})();
