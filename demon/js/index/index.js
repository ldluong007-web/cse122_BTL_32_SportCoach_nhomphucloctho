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

// 6. Canvas Stick-Figure Preview Player (tái sử dụng từ sportcoach.html)
const BASE={head:[100,36],neck:[100,50],hip:[100,104],le:[83,77],lh:[77,104],re:[117,77],rh:[123,104],lk:[93,140],lf:[89,176],rk:[107,140],rf:[111,176]};
const PKEYS=Object.keys(BASE);
const P=o=>Object.assign({},BASE,o);
const JACK=P({head:[100,30],neck:[100,44],hip:[100,98],le:[72,36],lh:[54,14],re:[128,36],rh:[146,14],lk:[80,138],lf:[64,176],rk:[120,138],rf:[136,176]});
const SQ_UP=P({le:[80,68],lh:[58,64],re:[120,68],rh:[142,64]});
const SQ_DN=P({head:[100,72],neck:[100,86],hip:[100,136],le:[79,90],lh:[57,84],re:[121,90],rh:[143,84],lk:[79,150],lf:[85,176],rk:[121,150],rf:[115,176]});
const KNEE_L=P({head:[100,34],neck:[100,48],hip:[100,102],le:[78,72],lh:[64,90],re:[118,66],rh:[132,52],lk:[94,112],lf:[86,134],rk:[107,142],rf:[111,176]});
const KNEE_R=P({head:[100,34],neck:[100,48],hip:[100,102],le:[82,66],lh:[68,52],re:[122,72],rh:[136,90],lk:[93,142],lf:[89,176],rk:[106,112],rf:[114,134]});
const JUMP=P({head:[100,22],neck:[100,36],hip:[100,84],le:[76,52],lh:[60,34],re:[124,52],rh:[140,34],lk:[88,112],lf:[80,136],rk:[112,112],rf:[120,136]});

const MOVES = {
  jumpingJacks: { frames: [BASE, JACK], tempo: 1.1, desc: 'Bật tách chân kết hợp vỗ tay qua đầu — Khởi động toàn thân.' },
  squat:        { frames: [SQ_UP, SQ_DN], tempo: 2.2, desc: 'Đứng lên ngồi xuống giữ lưng thẳng, gối không vượt mũi chân.' },
  highKnees:    { frames: [BASE, KNEE_L, BASE, KNEE_R], tempo: 0.9, desc: 'Chạy tại chỗ nâng đùi vuông góc ngang hông, đánh tay nhịp nhàng.' },
  verticalJump: { frames: [BASE, SQ_DN, JUMP, BASE], tempo: 1.2, desc: 'Khuỵu gối lấy đà bật cao, tiếp đất êm giảm chấn.' }
};

const cv = document.getElementById('previewCanvas');
const ctx = cv.getContext('2d');
let curMove = MOVES.jumpingJacks;
let playing = true, speed = 1, t = 0, last = performance.now();

const easeIO = x => x < .5 ? 2*x*x : 1 - Math.pow(-2*x+2, 2)/2;
function lerpPose(a, b, f) {
  const o = {};
  for (const k of PKEYS) o[k] = [a[k][0] + (b[k][0]-a[k][0])*f, a[k][1] + (b[k][1]-a[k][1])*f];
  return o;
}

function resizeCanvas() {
  const r = cv.getBoundingClientRect();
  if (r.width < 2) return;
  const d = Math.min(window.devicePixelRatio || 1, 2);
  cv.width = Math.round(r.width * d);
  cv.height = Math.round(r.height * d);
  ctx.setTransform(d, 0, 0, d, 0, 0);
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

function drawLoop(now) {
  const dt = Math.min((now - last) / 1000, .1);
  last = now;
  if (playing) t += dt * speed;

  const r = cv.getBoundingClientRect();
  const w = r.width, h = r.height;
  if (w > 2) {
    const p = (t % curMove.tempo) / curMove.tempo;
    const n = curMove.frames.length;
    const segIdx = Math.floor(p * n) % n;
    const pose = lerpPose(curMove.frames[segIdx], curMove.frames[(segIdx + 1) % n], easeIO(p * n - Math.floor(p * n)));
    const s = Math.min(w, h) / 215, ox = (w - 200*s)/2, oy = (h - 200*s)/2;
    const X = pt => [ox + pt[0]*s, oy + pt[1]*s];

    ctx.clearRect(0, 0, w, h);
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#f0f7e8'); g.addColorStop(1, '#dcead2');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = 'rgba(14,122,61,.16)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(ox + 100*s, oy + 186*s, 70*s, Math.PI, 0); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, oy + 186*s); ctx.lineTo(w, oy + 186*s); ctx.stroke();
    ctx.fillStyle = 'rgba(18,36,24,.16)';
    ctx.beginPath(); ctx.ellipse(ox + 100*s, oy + 184*s, 44*s, 7*s, 0, 0, Math.PI*2); ctx.fill();

    const drawSeg = (a, b, cw, col) => {
      ctx.strokeStyle = col; ctx.lineWidth = cw*s; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.beginPath(); const A = X(a); ctx.moveTo(A[0], A[1]);
      for (const pt of b) { const B = X(pt); ctx.lineTo(B[0], B[1]); }
      ctx.stroke();
    };
    drawSeg(pose.hip, [pose.lk, pose.lf], 7, '#0e7a3d');
    drawSeg(pose.hip, [pose.rk, pose.rf], 7, '#0e7a3d');
    drawSeg(pose.neck, [pose.hip], 8.5, '#123524');
    drawSeg(pose.neck, [pose.le, pose.lh], 6.5, '#0e7a3d');
    drawSeg(pose.neck, [pose.re, pose.rh], 6.5, '#0e7a3d');

    const H = X(pose.head);
    ctx.fillStyle = '#123524'; ctx.beginPath(); ctx.arc(H[0], H[1], 11.5*s, 0, Math.PI*2); ctx.fill();
    ctx.strokeStyle = '#a3e635'; ctx.lineWidth = 3.4*s; ctx.beginPath(); ctx.arc(H[0], H[1], 11.5*s, -2.4, -0.7); ctx.stroke();
    const HIP = X(pose.hip);
    ctx.fillStyle = '#f4632e'; ctx.beginPath(); ctx.arc(HIP[0], HIP[1], 3.6*s, 0, Math.PI*2); ctx.fill();

    document.getElementById('repCounter').textContent = Math.floor(t / curMove.tempo) + ' nhịp';
  }
  requestAnimationFrame(drawLoop);
}
requestAnimationFrame(drawLoop);

document.getElementById('playBtn').addEventListener('click', e => {
  playing = !playing;
  e.target.textContent = playing ? '❚❚' : '▶';
});
document.getElementById('speedSel').addEventListener('change', e => {
  speed = parseFloat(e.target.value) || 1;
});
document.querySelectorAll('#moveTabs .ptab').forEach(tab => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('#moveTabs .ptab').forEach(x => x.classList.remove('active'));
    tab.classList.add('active');
    curMove = MOVES[tab.dataset.move];
    t = 0;
    document.getElementById('moveDesc').textContent = curMove.desc;
  });
});
