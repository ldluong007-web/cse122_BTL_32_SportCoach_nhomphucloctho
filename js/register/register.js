function showToast(msg) {
  const z = document.getElementById('toastZone');
  z.innerHTML = '<div class="toast">' + msg + '</div>';
  setTimeout(() => { z.innerHTML = ''; }, 2800);
}

document.getElementById('registerForm').addEventListener('submit', e => {
  e.preventDefault();
  const name = document.getElementById('fullName').value.trim();
  const email = document.getElementById('email').value.trim();
  const role = document.getElementById('role').value;
  const unit = document.getElementById('unit').value.trim();
  const password = document.getElementById('password').value;
  const confirm = document.getElementById('confirmPassword').value;

  const nameWrap = document.getElementById('nameWrap');
  const emailWrap = document.getElementById('emailWrap');
  const passWrap = document.getElementById('passWrap');
  const confirmWrap = document.getElementById('confirmWrap');

  let ok = true;
  if (name.length < 2) { nameWrap.classList.add('invalid'); ok = false; }
  else nameWrap.classList.remove('invalid');

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { emailWrap.classList.add('invalid'); ok = false; }
  else emailWrap.classList.remove('invalid');

  if (password.length < 6) { passWrap.classList.add('invalid'); ok = false; }
  else passWrap.classList.remove('invalid');

  if (confirm !== password || confirm.length < 6) { confirmWrap.classList.add('invalid'); ok = false; }
  else confirmWrap.classList.remove('invalid');

  if (!ok) return;

  try {
    if (window.SportCoachDB && SportCoachDB.findAccount(email)) {
      emailWrap.classList.add('invalid');
      emailWrap.querySelector('.err').textContent = 'Email này đã được đăng ký.';
      return;
    }
    if (window.SportCoachDB) {
      SportCoachDB.upsertAccount({ username: email, name, password, role, unit, status: 'active' });
    } else {
      const users = JSON.parse(localStorage.getItem('sportcoach_users') || '[]');
      if (users.some(u => u.email.toLowerCase() === email.toLowerCase())) {
        emailWrap.classList.add('invalid');
        emailWrap.querySelector('.err').textContent = 'Email này đã được đăng ký.';
        return;
      }
      users.push({ name, email, role, unit, password, createdAt: new Date().toISOString() });
      localStorage.setItem('sportcoach_users', JSON.stringify(users));
    }
  } catch (err) {}

  showToast('✔ Tạo tài khoản thành công! Đang chuyển sang trang Đăng nhập...');
  setTimeout(() => { window.location.href = 'login.html'; }, 1000);
});
