// 1. Mobile Menu Toggle
const hamBtn = document.getElementById('hamBtn');
const navLinks = document.getElementById('navLinks');
hamBtn.addEventListener('click', () => navLinks.classList.toggle('open'));
navLinks.querySelectorAll('a').forEach(a => a.addEventListener('click', () => navLinks.classList.remove('open')));

// 2. Toast helper
function showToast(msg) {
  const z = document.getElementById('toastZone');
  const t = document.createElement('div');
  t.className = 'toast';
  t.textContent = msg;
  z.appendChild(t);
  setTimeout(() => t.remove(), 2800);
}

// 3. Billing cycle toggle (Học kỳ / Năm học)
const cycleBtns = document.querySelectorAll('.btog');
const prices = document.querySelectorAll('.plan-price');
cycleBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    cycleBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const c = btn.dataset.cycle;
    prices.forEach(p => { p.textContent = p.dataset[c]; });
    document.getElementById('subSchool').textContent =
      c === 'year' ? 'Mỗi lớp / năm học · Tiết kiệm 20%' : 'Mỗi lớp / học kỳ · Tối đa 50 học sinh';
    document.getElementById('subPro').textContent =
      c === 'year' ? 'Không giới hạn lớp / năm học · Hỗ trợ Admin' : 'Không giới hạn lớp · Hỗ trợ quản trị viên';
  });
});

// 4. Plan Modal
const planModal = document.getElementById('planModal');
const modalPlanName = document.getElementById('modalPlanName');
document.querySelectorAll('[data-plan]').forEach(btn => {
  btn.addEventListener('click', () => {
    modalPlanName.textContent = 'Gói đã chọn: ' + btn.dataset.plan;
    planModal.classList.add('open');
    planModal.setAttribute('aria-hidden', 'false');
  });
});
function closeModal() {
  planModal.classList.remove('open');
  planModal.setAttribute('aria-hidden', 'true');
}
document.getElementById('closeModalBtn').addEventListener('click', closeModal);
document.getElementById('modalScrim').addEventListener('click', closeModal);

// 5. Feedback Form Validation
document.getElementById('feedbackForm').addEventListener('submit', e => {
  e.preventDefault();
  const nameEl = document.getElementById('fName');
  const msgEl = document.getElementById('fMsg');
  const topicEl = document.getElementById('fTopic');
  const nameWrap = document.getElementById('fNameWrap');
  const msgWrap = document.getElementById('fMsgWrap');

  let ok = true;
  if (nameEl.value.trim().length < 2) { nameWrap.classList.add('invalid'); ok = false; }
  else nameWrap.classList.remove('invalid');

  if (msgEl.value.trim().length < 10) { msgWrap.classList.add('invalid'); ok = false; }
  else msgWrap.classList.remove('invalid');

  if (!ok) return;

  try {
    const list = JSON.parse(localStorage.getItem('sportcoach_guest_feedback') || '[]');
    list.unshift({ name: nameEl.value.trim(), topic: topicEl.value, msg: msgEl.value.trim(), at: new Date().toISOString() });
    localStorage.setItem('sportcoach_guest_feedback', JSON.stringify(list));
  } catch (err) {}

  e.target.reset();
  showToast('✔ Cảm ơn bạn! Góp ý của Khách đã được ghi nhận.');
});

// 6. Preview Video Player (sử dụng video MP4 3D <= 10s)
const MOVES = {
  jumpingJacks: { src: 'assets/videos/v1.mp4', poster: 'assets/poses/jumpingJacks.jpg', desc: 'Bật tách chân kết hợp vỗ tay qua đầu — Khởi động toàn thân (8s).' },
  squat:        { src: 'assets/videos/v2.mp4', poster: 'assets/poses/squat.jpg',        desc: 'Đứng lên ngồi xuống giữ lưng thẳng, gối không vượt mũi chân (9s).' },
  highKnees:    { src: 'assets/videos/v4.mp4', poster: 'assets/poses/highKnees.jpg',    desc: 'Chạy tại chỗ nâng đùi vuông góc ngang hông, đánh tay nhịp nhàng (8s).' },
  verticalJump: { src: 'assets/videos/v8.mp4', poster: 'assets/poses/verticalJump.jpg', desc: 'Khuỵu gối lấy đà bật cao, tiếp đất êm giảm chấn (8s).' }
};

const pv = document.getElementById('previewVideo');
const playBtn = document.getElementById('playBtn');
const speedSel = document.getElementById('speedSel');
const repCounter = document.getElementById('repCounter');

function fmtT(sec) {
  const s = Math.max(0, Math.floor(sec || 0));
  return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
}

if (pv) {
  const updateTime = () => {
    if (repCounter) repCounter.textContent = fmtT(pv.currentTime) + ' / ' + fmtT(pv.duration || 8);
  };
  pv.addEventListener('timeupdate', updateTime);
  pv.addEventListener('loadedmetadata', updateTime);
  pv.addEventListener('play', () => { if (playBtn) playBtn.textContent = '❚❚'; });
  pv.addEventListener('pause', () => { if (playBtn) playBtn.textContent = '▶'; });

  if (playBtn) {
    playBtn.addEventListener('click', () => {
      if (pv.paused) pv.play().catch(() => {});
      else pv.pause();
    });
  }
  if (speedSel) {
    speedSel.addEventListener('change', e => {
      pv.playbackRate = parseFloat(e.target.value) || 1;
    });
  }
  document.querySelectorAll('#moveTabs .ptab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('#moveTabs .ptab').forEach(x => x.classList.remove('active'));
      tab.classList.add('active');
      const m = MOVES[tab.dataset.move];
      if (!m) return;
      pv.poster = m.poster;
      pv.src = m.src;
      pv.playbackRate = parseFloat(speedSel ? speedSel.value : '1') || 1;
      pv.play().catch(() => {});
      const descEl = document.getElementById('moveDesc');
      if (descEl) descEl.textContent = m.desc;
    });
  });
}
