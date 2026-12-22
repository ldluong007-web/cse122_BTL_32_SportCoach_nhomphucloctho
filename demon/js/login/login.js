function showToast(msg) {
  const z = document.getElementById('toastZone');
  z.innerHTML = '<div class="toast">' + msg + '</div>';
  setTimeout(() => { z.innerHTML = ''; }, 2600);
}

function enterDemo(role, customName, username) {
  try {
    const key = 'sportcoach_db_v1';
    const raw = localStorage.getItem(key);
    const db = raw ? JSON.parse(raw) : { v: 1, users: {} };
    db.session = { role, username: username || '' };
    if (customName) {
      if (!db.users) db.users = {};
      if (!db.users[role]) db.users[role] = {};
      db.users[role].name = customName;
    }
    localStorage.setItem(key, JSON.stringify(db));
  } catch (e) {}
  window.location.href = 'sportcoach.html#/' + role + '/home';
}

document.getElementById('loginForm').addEventListener('submit', e => {
  e.preventDefault();
  const email = document.getElementById('email').value.trim();
  const pass = document.getElementById('password').value;
  let role = document.getElementById('role').value;
  const emailWrap = document.getElementById('emailWrap');
  const passWrap = document.getElementById('passWrap');

  let ok = true;
  if (email.length < 3) { emailWrap.classList.add('invalid'); ok = false; }
  else emailWrap.classList.remove('invalid');

  if (pass.length < 6) { passWrap.classList.add('invalid'); ok = false; }
  else passWrap.classList.remove('invalid');

  if (!ok) return;

  let customName = null;
  try {
    const acc = window.SportCoachDB ? SportCoachDB.findAccount(email) : null;
    if (acc) {
      if (acc.role === 'admin') {
        emailWrap.classList.add('invalid');
        emailWrap.querySelector('.err').textContent = 'Tài khoản quản trị vui lòng đăng nhập tại cổng admin.';
        return;
      }
      if (acc.status === 'locked') {
        passWrap.classList.add('invalid');
        passWrap.querySelector('.err').textContent = 'Tài khoản đã bị khóa.';
        if (window.SportCoachDB) SportCoachDB.logLogin({ username: acc.username, name: acc.name, role: acc.role, page: 'login.html', status: 'failed' });
        return;
      }
      if (acc.password && acc.password !== pass) {
        passWrap.classList.add('invalid');
        passWrap.querySelector('.err').textContent = 'Mật khẩu không chính xác.';
        if (window.SportCoachDB) SportCoachDB.logLogin({ username: acc.username, name: acc.name, role: acc.role, page: 'login.html', status: 'failed' });
        return;
      }
      role = acc.role;
      customName = acc.name;
    } else {
      const users = JSON.parse(localStorage.getItem('sportcoach_users') || '[]');
      const found = users.find(u => u.email.toLowerCase() === email.toLowerCase());
      if (found) {
        if (found.status === 'locked') {
          passWrap.classList.add('invalid');
          passWrap.querySelector('.err').textContent = 'Tài khoản đã bị khóa.';
          if (window.SportCoachDB) SportCoachDB.logLogin({ username: found.email, name: found.name, role: found.role || role, page: 'login.html', status: 'failed' });
          return;
        }
        if (found.password !== pass) {
          passWrap.classList.add('invalid');
          passWrap.querySelector('.err').textContent = 'Mật khẩu không chính xác.';
          if (window.SportCoachDB) SportCoachDB.logLogin({ username: found.email, name: found.name, role: found.role || role, page: 'login.html', status: 'failed' });
          return;
        }
        role = found.role;
        customName = found.name;
      }
    }
  } catch (err) {}

  if (window.SportCoachDB) {
    SportCoachDB.logLogin({
      username: email,
      name: customName || (role === 'teacher' ? 'Trần Minh Đức' : 'Nguyễn Thu Hà'),
      role,
      page: 'login.html',
      status: 'success'
    });
  }

  showToast('✔ Đăng nhập thành công! Đang chuyển hướng...');
  setTimeout(() => enterDemo(role, customName, email), 650);
});

document.querySelectorAll('[data-quick]').forEach(btn => {
  btn.addEventListener('click', () => {
    const role = btn.dataset.quick;
    const demoUser = role === 'teacher' ? 'duc.gv@school.edu.vn' : 'thuha.10a1@school.edu.vn';
    const demoName = role === 'teacher' ? 'Trần Minh Đức' : 'Nguyễn Thu Hà';
    if (window.SportCoachDB) {
      SportCoachDB.logLogin({ username: demoUser, name: demoName, role, page: 'login.html (Demo nhanh)', status: 'success' });
    }
    enterDemo(role, null, demoUser);
  });
});
