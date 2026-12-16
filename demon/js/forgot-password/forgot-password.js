let state = {
  role: 'student',
  email: '',
  otp: ''
};

function showToast(msg) {
  const z = document.getElementById('toastZone');
  z.innerHTML = '<div class="toast">' + msg + '</div>';
  setTimeout(() => { z.innerHTML = ''; }, 2800);
}

function genOtp() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

function setStep(step) {
  ['pane1', 'pane2', 'pane3', 'paneDone'].forEach(id => {
    document.getElementById(id).classList.add('hidden');
  });
  const stEls = [document.getElementById('st1'), document.getElementById('st2'), document.getElementById('st3')];
  stEls.forEach((el, idx) => {
    el.classList.remove('active', 'done');
    if (step === 'done' || idx + 1 < step) el.classList.add('done');
    else if (idx + 1 === step) el.classList.add('active');
  });
  if (step === 1) document.getElementById('pane1').classList.remove('hidden');
  if (step === 2) document.getElementById('pane2').classList.remove('hidden');
  if (step === 3) document.getElementById('pane3').classList.remove('hidden');
  if (step === 'done') document.getElementById('paneDone').classList.remove('hidden');
}

document.getElementById('step1Form').addEventListener('submit', e => {
  e.preventDefault();
  const role = document.getElementById('fpRole').value;
  const email = document.getElementById('fpEmail').value.trim();
  const wrap = document.getElementById('fpEmailWrap');

  if (email.length < 3) {
    wrap.classList.add('invalid');
    return;
  }
  wrap.classList.remove('invalid');

  state.role = role;
  state.email = email;
  state.otp = genOtp();

  const roleLabel = role === 'teacher' ? 'Giáo viên' : 'Học sinh';
  document.getElementById('otpTargetText').textContent =
    'Mã OTP gồm 6 chữ số đã được gửi tới tài khoản ' + roleLabel + ' (' + email + ').';
  document.getElementById('demoOtpCode').textContent = state.otp;
  document.getElementById('fpOtp').value = '';
  document.getElementById('fpOtpWrap').classList.remove('invalid');

  setStep(2);
  showToast('📩 Đã gửi mã OTP: ' + state.otp);
});

document.getElementById('resendOtpBtn').addEventListener('click', () => {
  state.otp = genOtp();
  document.getElementById('demoOtpCode').textContent = state.otp;
  showToast('↻ Đã gửi lại mã OTP mới: ' + state.otp);
});

document.getElementById('backTo1Btn').addEventListener('click', () => setStep(1));

document.getElementById('step2Form').addEventListener('submit', e => {
  e.preventDefault();
  const code = document.getElementById('fpOtp').value.trim();
  const wrap = document.getElementById('fpOtpWrap');
  if (code !== state.otp) {
    wrap.classList.add('invalid');
    return;
  }
  wrap.classList.remove('invalid');
  document.getElementById('resetEmailLabel').textContent = state.email;
  setStep(3);
});

document.getElementById('step3Form').addEventListener('submit', e => {
  e.preventDefault();
  const pass = document.getElementById('fpPass').value;
  const confirm = document.getElementById('fpConfirm').value;
  const passWrap = document.getElementById('fpPassWrap');
  const confirmWrap = document.getElementById('fpConfirmWrap');

  let ok = true;
  if (pass.length < 6) { passWrap.classList.add('invalid'); ok = false; }
  else passWrap.classList.remove('invalid');

  if (confirm !== pass || confirm.length < 6) { confirmWrap.classList.add('invalid'); ok = false; }
  else confirmWrap.classList.remove('invalid');

  if (!ok) return;

  let updatedUser = false;
  try {
    if (window.SportCoachDB) {
      updatedUser = SportCoachDB.updatePassword(state.email, pass);
    } else {
      const users = JSON.parse(localStorage.getItem('sportcoach_users') || '[]');
      const idx = users.findIndex(u => u.email.toLowerCase() === state.email.toLowerCase());
      if (idx >= 0) {
        users[idx].password = pass;
        localStorage.setItem('sportcoach_users', JSON.stringify(users));
        updatedUser = true;
      }
    }
  } catch (err) {}

  const roleLabel = state.role === 'teacher' ? 'Giáo viên' : 'Học sinh';
  document.getElementById('doneDesc').textContent = updatedUser
    ? 'Mật khẩu mới cho tài khoản ' + roleLabel + ' (' + state.email + ') đã được lưu. Bạn có thể đăng nhập bằng mật khẩu mới ngay.'
    : 'Đã xác nhận đặt lại mật khẩu cho ' + roleLabel + ' (' + state.email + '). Với tài khoản demo, bạn có thể đăng nhập lại bằng mật khẩu mới hoặc dùng nút Dùng thử nhanh.';

  setStep('done');
  showToast('✔ Đặt lại mật khẩu thành công!');
});
