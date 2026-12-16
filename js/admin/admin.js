const ADMIN_KEY = 'sportcoach_admin_v1';
const USERS_KEY = 'sportcoach_users';
const FB_KEY = 'sportcoach_guest_feedback';
const SESSION_KEY = 'sportcoach_admin_session';

function toast(msg) {
  const z = document.getElementById('toastZone');
  z.innerHTML = '<div class="toast">' + msg + '</div>';
  setTimeout(() => { z.innerHTML = ''; }, 2600);
}
function esc(s) {
  return String(s || '').replace(/[&<>"']/g, m => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[m]));
}

function defaultAdminData() {
  return {
    users: [
      { id: 'u1', name: 'Trần Minh Đức', email: 'duc.gv@school.edu.vn', role: 'teacher', unit: 'Tổ Thể chất', status: 'active' },
      { id: 'u2', name: 'Nguyễn Thu Hà', email: 'ha.10a1@school.edu.vn', role: 'student', unit: '10A1', status: 'active' },
      { id: 'u3', name: 'Lê Quốc Bảo', email: 'bao.10a1@school.edu.vn', role: 'student', unit: '10A1', status: 'active' },
      { id: 'u4', name: 'Phạm Ngọc Mai', email: 'mai.10a2@school.edu.vn', role: 'student', unit: '10A2', status: 'locked' }
    ],
    sports: [
      { id: 'sp1', name: 'Điền kinh', lessons: 12, level: 'Cơ bản – Nâng cao', active: true, desc: 'Chạy ngắn, nâng cao đùi, bật xa tại chỗ.' },
      { id: 'sp2', name: 'Bóng đá', lessons: 10, level: 'Trung bình', active: true, desc: 'Dẫn bóng, chuyền bóng và sơ đồ vị trí.' },
      { id: 'sp3', name: 'Bơi lội', lessons: 8, level: 'Cơ bản', active: true, desc: 'Thở nước, bơi ếch, quy tắc an toàn.' },
      { id: 'sp4', name: 'Thể dục nhịp điệu', lessons: 10, level: 'Cơ bản', active: true, desc: 'Jumping Jacks, Squat, Lunge, thả lỏng.' }
    ]
  };
}

function loadAdminData() {
  let data;
  try { data = JSON.parse(localStorage.getItem(ADMIN_KEY)); } catch (e) {}
  if (!data || !data.users || !data.sports) {
    data = defaultAdminData();
    localStorage.setItem(ADMIN_KEY, JSON.stringify(data));
  }
  // Đồng bộ tài khoản mới tạo từ register.html (sportcoach_users)
  try {
    const reg = JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
    let changed = false;
    reg.forEach((u, idx) => {
      if (!data.users.some(x => x.email.toLowerCase() === u.email.toLowerCase())) {
        data.users.unshift({
          id: 'reg_' + idx + '_' + Date.now(),
          name: u.name,
          email: u.email,
          role: u.role || 'student',
          unit: u.unit || 'Chưa phân lớp',
          status: 'active'
        });
        changed = true;
      }
    });
    if (changed) localStorage.setItem(ADMIN_KEY, JSON.stringify(data));
  } catch (e) {}
  return data;
}

function saveAdminData(data) {
  localStorage.setItem(ADMIN_KEY, JSON.stringify(data));
}

function loadFeedback() {
  try { return JSON.parse(localStorage.getItem(FB_KEY) || '[]'); } catch (e) { return []; }
}

let currentTab = 'dashboard';
let userSearch = '';
let userRoleFilter = 'all';
let dbLoginRoleFilter = 'all';
let dbActivityRoleFilter = 'all';
let dbShowPasswords = false;

function updateBadge() {
  document.getElementById('fbBadge').textContent = loadFeedback().length;
}

function render() {
  const data = loadAdminData();
  const feedbacks = loadFeedback();
  updateBadge();
  const page = document.getElementById('adminPage');
  const titleMap = {
    dashboard: 'Tổng quan hệ thống',
    users: 'Quản lý Tài khoản & Khối/Lớp',
    sports: 'Cấu hình Môn thể chất & Tiết học',
    database: 'Database Tài khoản & Nhật ký hoạt động',
    feedback: 'Góp ý từ Khách'
  };
  document.getElementById('pageTitle').textContent = titleMap[currentTab];

  if (currentTab === 'dashboard') {
    const teachers = data.users.filter(u => u.role === 'teacher').length;
    const students = data.users.filter(u => u.role === 'student').length;
    const activeSports = data.sports.filter(s => s.active).length;
    page.innerHTML = `
      <div class="pagehead">
        <div>
          <h2>Tổng quan hệ thống</h2>
          <p class="sub">Theo dõi tài khoản, môn thể chất đang bật và phản hồi từ người dùng Khách.</p>
        </div>
      </div>
      <div class="stats">
        <div class="stat-card sc-green"><div class="si">👥</div><b>${data.users.length}</b><span>Tổng tài khoản</span></div>
        <div class="stat-card sc-blue"><div class="si">🎓</div><b>${students}</b><span>Học sinh</span></div>
        <div class="stat-card sc-orange"><div class="si">🧑‍🏫</div><b>${teachers}</b><span>Giáo viên</span></div>
        <div class="stat-card sc-purple"><div class="si">🏅</div><b>${activeSports}/${data.sports.length}</b><span>Môn thể chất hoạt động</span></div>
      </div>
      <div class="grid-2">
        <div class="card">
          <h3 style="margin-bottom:12px;color:var(--pine)">Môn thể chất đang cấu hình</h3>
          <div class="table-wrap">
            <table>
              <thead><tr><th>Môn</th><th>Số tiết</th><th>Trạng thái</th></tr></thead>
              <tbody>
                ${data.sports.map(s => `
                  <tr>
                    <td><b>${esc(s.name)}</b></td>
                    <td>${s.lessons} tiết</td>
                    <td><span class="chip ${s.active ? 'ok' : 'danger'}">${s.active ? 'Đang bật' : 'Tạm ẩn'}</span></td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
        <div class="card">
          <h3 style="margin-bottom:12px;color:var(--pine)">Góp ý Khách mới nhất (${feedbacks.length})</h3>
          ${feedbacks.length ? feedbacks.slice(0, 4).map(f => `
            <div style="padding:10px 0;border-bottom:1px solid var(--line)">
              <b>${esc(f.name)}</b> <span class="chip blue">${esc(f.topic)}</span>
              <p style="font-size:13px;color:var(--mut);margin-top:4px">${esc(f.msg)}</p>
            </div>
          `).join('') : '<p style="color:var(--mut);font-size:13.5px">Chưa có góp ý nào từ trang Khách.</p>'}
        </div>
      </div>
    `;
  }

  if (currentTab === 'users') {
    const filtered = data.users.filter(u => {
      const mRole = userRoleFilter === 'all' || u.role === userRoleFilter;
      const q = userSearch.trim().toLowerCase();
      const mQ = !q || u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q) || u.unit.toLowerCase().includes(q);
      return mRole && mQ;
    });
    page.innerHTML = `
      <div class="pagehead">
        <div>
          <h2>Quản lý Tài khoản & Khối/Lớp</h2>
          <p class="sub">Thêm mới, khóa/mở khóa hoặc xóa tài khoản giáo viên và học sinh.</p>
        </div>
        <button class="btn btn-p" id="addUserBtn">+ Thêm tài khoản</button>
      </div>
      <div class="card">
        <div class="toolbar">
          <input class="search" id="userSearchInput" value="${esc(userSearch)}" placeholder="Tìm theo tên, email, lớp...">
          <select class="fsel" id="userRoleSel">
            <option value="all" ${userRoleFilter==='all'?'selected':''}>Tất cả vai trò</option>
            <option value="teacher" ${userRoleFilter==='teacher'?'selected':''}>Giáo viên</option>
            <option value="student" ${userRoleFilter==='student'?'selected':''}>Học sinh</option>
          </select>
        </div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Họ tên</th><th>Email</th><th>Vai trò</th><th>Lớp / Đơn vị</th><th>Trạng thái</th><th>Thao tác</th></tr></thead>
            <tbody>
              ${filtered.length ? filtered.map(u => `
                <tr>
                  <td><b>${esc(u.name)}</b></td>
                  <td>${esc(u.email)}</td>
                  <td><span class="chip ${u.role==='teacher'?'orange':'blue'}">${u.role==='teacher'?'Giáo viên':'Học sinh'}</span></td>
                  <td>${esc(u.unit)}</td>
                  <td><span class="chip ${u.status==='active'?'ok':'danger'}">${u.status==='active'?'Hoạt động':'Đã khóa'}</span></td>
                  <td style="display:flex;gap:6px;flex-wrap:wrap">
                    <button class="btn btn-g btn-sm" data-toggle-user="${u.id}">${u.status==='active'?'Khóa':'Mở'}</button>
                    <button class="btn btn-d btn-sm" data-del-user="${u.id}">Xóa</button>
                  </td>
                </tr>
              `).join('') : '<tr><td colspan="6" style="text-align:center;color:var(--mut);padding:24px">Không tìm thấy tài khoản phù hợp.</td></tr>'}
            </tbody>
          </table>
        </div>
      </div>
    `;
    document.getElementById('userSearchInput').addEventListener('input', e => { userSearch = e.target.value; render(); });
    document.getElementById('userRoleSel').addEventListener('change', e => { userRoleFilter = e.target.value; render(); });
    document.getElementById('addUserBtn').addEventListener('click', openAddUserModal);
    page.querySelectorAll('[data-toggle-user]').forEach(b => b.addEventListener('click', () => {
      const d = loadAdminData();
      const target = d.users.find(x => x.id === b.dataset.toggleUser);
      if (target) {
        target.status = target.status === 'active' ? 'locked' : 'active';
        saveAdminData(d);
        toast('Đã cập nhật trạng thái tài khoản.');
        render();
      }
    }));
    page.querySelectorAll('[data-del-user]').forEach(b => b.addEventListener('click', () => {
      const d = loadAdminData();
      d.users = d.users.filter(x => x.id !== b.dataset.delUser);
      saveAdminData(d);
      toast('Đã xóa tài khoản.');
      render();
    }));
  }

  if (currentTab === 'sports') {
    page.innerHTML = `
      <div class="pagehead">
        <div>
          <h2>Cấu hình Môn thể chất & Tiết học</h2>
          <p class="sub">Quản lý danh mục môn học, số tiết trong học kỳ và trạng thái hiển thị.</p>
        </div>
        <button class="btn btn-p" id="addSportBtn">+ Thêm môn thể chất</button>
      </div>
      <div class="card">
        <div class="table-wrap">
          <table>
            <thead><tr><th>Tên môn</th><th>Số tiết / HK</th><th>Mức độ</th><th>Mô tả</th><th>Trạng thái</th><th>Thao tác</th></tr></thead>
            <tbody>
              ${data.sports.map(s => `
                <tr>
                  <td><b>${esc(s.name)}</b></td>
                  <td>${s.lessons} tiết</td>
                  <td>${esc(s.level)}</td>
                  <td style="color:var(--mut)">${esc(s.desc)}</td>
                  <td><span class="chip ${s.active?'ok':'warn'}">${s.active?'Đang bật':'Tạm ẩn'}</span></td>
                  <td style="display:flex;gap:6px">
                    <button class="btn btn-g btn-sm" data-toggle-sport="${s.id}">${s.active?'Ẩn':'Bật'}</button>
                    <button class="btn btn-g btn-sm" data-inc-sport="${s.id}">+1 tiết</button>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
    document.getElementById('addSportBtn').addEventListener('click', openAddSportModal);
    page.querySelectorAll('[data-toggle-sport]').forEach(b => b.addEventListener('click', () => {
      const d = loadAdminData();
      const s = d.sports.find(x => x.id === b.dataset.toggleSport);
      if (s) { s.active = !s.active; saveAdminData(d); toast('Đã cập nhật trạng thái môn học.'); render(); }
    }));
    page.querySelectorAll('[data-inc-sport]').forEach(b => b.addEventListener('click', () => {
      const d = loadAdminData();
      const s = d.sports.find(x => x.id === b.dataset.incSport);
      if (s) { s.lessons += 1; saveAdminData(d); toast('Đã tăng số tiết môn ' + s.name); render(); }
    }));
  }

  if (currentTab === 'feedback') {
    page.innerHTML = `
      <div class="pagehead">
        <div>
          <h2>Góp ý từ Khách</h2>
          <p class="sub">Danh sách phản hồi được gửi từ trang chủ Khách (index.html).</p>
        </div>
        ${feedbacks.length ? '<button class="btn btn-d btn-sm" id="clearFbBtn">Xóa tất cả góp ý</button>' : ''}
      </div>
      <div class="card">
        ${feedbacks.length ? feedbacks.map(f => `
          <div style="padding:14px 0;border-bottom:1px solid var(--line)">
            <div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap">
              <div><b>${esc(f.name)}</b> <span class="chip blue">${esc(f.topic)}</span></div>
              <span style="font-size:12px;color:var(--mut)">${new Date(f.at).toLocaleString('vi-VN')}</span>
            </div>
            <p style="margin-top:6px;font-size:13.5px">${esc(f.msg)}</p>
          </div>
        `).join('') : '<p style="text-align:center;color:var(--mut);padding:28px">Chưa có góp ý nào.</p>'}
      </div>
    `;
    const clr = document.getElementById('clearFbBtn');
    if (clr) clr.addEventListener('click', () => { localStorage.removeItem(FB_KEY); toast('Đã xóa toàn bộ góp ý.'); render(); });
  }

  if (currentTab === 'database') {
    const accounts = window.SportCoachDB ? SportCoachDB.getAccounts('all') : [];
    const loginLogs = window.SportCoachDB ? SportCoachDB.getLoginLogs(dbLoginRoleFilter) : [];
    const activityLogs = window.SportCoachDB ? SportCoachDB.getActivityLogs(dbActivityRoleFilter) : [];
    const roleChip = r => r === 'admin' ? '<span class="chip purple">Quản trị viên</span>' : r === 'teacher' ? '<span class="chip orange">Giáo viên</span>' : '<span class="chip blue">Học sinh</span>';
    const fmtDT = iso => { try { return new Date(iso).toLocaleString('vi-VN'); } catch (e) { return iso; } };

    page.innerHTML = `
      <div class="pagehead">
        <div>
          <h2>Database Tài khoản &amp; Nhật ký</h2>
          <p class="sub">Lưu trữ tài khoản, mật khẩu, vai trò; nhật ký đăng nhập (gồm cả Quản trị viên) và hoạt động sử dụng web (chỉ Học sinh &amp; Giáo viên).</p>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <button class="btn btn-g btn-sm" id="togglePassBtn">${dbShowPasswords ? '🙈 Ẩn mật khẩu' : '👁️ Hiện mật khẩu'}</button>
          <button class="btn btn-p btn-sm" id="exportDbBtn">⬇️ Xuất JSON Database</button>
        </div>
      </div>

      <div class="card" style="margin-bottom:18px">
        <h3 style="margin-bottom:12px;color:var(--pine)">1. Bảng Tài khoản (${accounts.length})</h3>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Tên tài khoản</th><th>Họ tên</th><th>Mật khẩu</th><th>Vai trò</th><th>Đơn vị / Lớp</th><th>Trạng thái</th></tr></thead>
            <tbody>
              ${accounts.map(a => `
                <tr>
                  <td><b>${esc(a.username)}</b></td>
                  <td>${esc(a.name)}</td>
                  <td><code>${dbShowPasswords ? esc(a.password || '—') : '••••••'}</code></td>
                  <td>${roleChip(a.role)}</td>
                  <td>${esc(a.unit || '—')}</td>
                  <td><span class="chip ${a.status === 'active' ? 'ok' : 'danger'}">${a.status === 'active' ? 'Hoạt động' : 'Đã khóa'}</span></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>

      <div class="card" style="margin-bottom:18px">
        <div class="toolbar" style="justify-content:space-between">
          <h3 style="color:var(--pine)">2. Nhật ký Đăng nhập — gồm cả Quản trị viên (${loginLogs.length})</h3>
          <select class="fsel" id="dbLoginRoleSel">
            <option value="all" ${dbLoginRoleFilter === 'all' ? 'selected' : ''}>Tất cả vai trò</option>
            <option value="admin" ${dbLoginRoleFilter === 'admin' ? 'selected' : ''}>Quản trị viên</option>
            <option value="teacher" ${dbLoginRoleFilter === 'teacher' ? 'selected' : ''}>Giáo viên</option>
            <option value="student" ${dbLoginRoleFilter === 'student' ? 'selected' : ''}>Học sinh</option>
          </select>
        </div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Thời điểm</th><th>Tài khoản</th><th>Vai trò</th><th>Vị trí</th><th>Thiết bị / Cổng</th><th>Trạng thái</th></tr></thead>
            <tbody>
              ${loginLogs.length ? loginLogs.map(l => `
                <tr>
                  <td>${esc(fmtDT(l.timestamp))}</td>
                  <td><b>${esc(l.username)}</b><br><span style="font-size:11.5px;color:var(--mut)">${esc(l.name)}</span></td>
                  <td>${roleChip(l.role)}</td>
                  <td>${esc(l.location)}</td>
                  <td>${esc(l.device)} · <span style="color:var(--mut)">${esc(l.page)}</span></td>
                  <td><span class="chip ${l.status === 'success' ? 'ok' : 'danger'}">${l.status === 'success' ? 'Thành công' : 'Thất bại'}</span></td>
                </tr>
              `).join('') : '<tr><td colspan="6" style="text-align:center;color:var(--mut);padding:20px">Chưa có nhật ký đăng nhập.</td></tr>'}
            </tbody>
          </table>
        </div>
      </div>

      <div class="card">
        <div class="toolbar" style="justify-content:space-between">
          <h3 style="color:var(--pine)">3. Hoạt động sử dụng Web — chỉ Học sinh &amp; Giáo viên (${activityLogs.length})</h3>
          <select class="fsel" id="dbActRoleSel">
            <option value="all" ${dbActivityRoleFilter === 'all' ? 'selected' : ''}>Học sinh &amp; Giáo viên</option>
            <option value="student" ${dbActivityRoleFilter === 'student' ? 'selected' : ''}>Chỉ Học sinh</option>
            <option value="teacher" ${dbActivityRoleFilter === 'teacher' ? 'selected' : ''}>Chỉ Giáo viên</option>
          </select>
        </div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Thời điểm</th><th>Người dùng</th><th>Vai trò</th><th>Hoạt động</th><th>Chi tiết</th><th>Trang</th></tr></thead>
            <tbody>
              ${activityLogs.length ? activityLogs.map(a => `
                <tr>
                  <td>${esc(fmtDT(a.timestamp))}</td>
                  <td><b>${esc(a.name)}</b><br><span style="font-size:11.5px;color:var(--mut)">${esc(a.username)}</span></td>
                  <td>${roleChip(a.role)}</td>
                  <td><b>${esc(a.action)}</b></td>
                  <td>${esc(a.detail || '—')}</td>
                  <td><code>${esc(a.page)}</code></td>
                </tr>
              `).join('') : '<tr><td colspan="6" style="text-align:center;color:var(--mut);padding:20px">Chưa có hoạt động sử dụng web nào.</td></tr>'}
            </tbody>
          </table>
        </div>
      </div>
    `;

    document.getElementById('togglePassBtn').addEventListener('click', () => { dbShowPasswords = !dbShowPasswords; render(); });
    document.getElementById('dbLoginRoleSel').addEventListener('change', e => { dbLoginRoleFilter = e.target.value; render(); });
    document.getElementById('dbActRoleSel').addEventListener('change', e => { dbActivityRoleFilter = e.target.value; render(); });
    document.getElementById('exportDbBtn').addEventListener('click', () => {
      if (!window.SportCoachDB) return;
      const blob = new Blob([SportCoachDB.exportJSON()], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'sportcoach_database.json';
      a.click();
      URL.revokeObjectURL(url);
      toast('⬇️ Đã xuất file sportcoach_database.json');
    });
  }
}

function openModal(html) {
  document.getElementById('modalBox').innerHTML = html;
  document.getElementById('modalWrap').classList.add('open');
  document.getElementById('modalWrap').setAttribute('aria-hidden', 'false');
}
function closeModal() {
  document.getElementById('modalWrap').classList.remove('open');
  document.getElementById('modalWrap').setAttribute('aria-hidden', 'true');
}
document.getElementById('modalScrim').addEventListener('click', closeModal);

function openAddUserModal() {
  openModal(`
    <h3 style="margin-bottom:14px;color:var(--pine)">Thêm tài khoản mới</h3>
    <form id="mUserForm">
      <div class="field"><label>Họ tên *</label><input id="muName" required placeholder="Nguyễn Văn A"></div>
      <div class="field"><label>Email *</label><input id="muEmail" type="email" required placeholder="vana@school.edu.vn"></div>
      <div class="field"><label>Vai trò</label><select id="muRole"><option value="student">Học sinh</option><option value="teacher">Giáo viên</option></select></div>
      <div class="field"><label>Lớp / Đơn vị *</label><input id="muUnit" required placeholder="10A3"></div>
      <div style="display:flex;gap:10px;justify-content:flex-end">
        <button type="button" class="btn btn-g btn-sm" onclick="closeModal()">Hủy</button>
        <button type="submit" class="btn btn-p btn-sm">Lưu tài khoản</button>
      </div>
    </form>
  `);
  document.getElementById('mUserForm').addEventListener('submit', e => {
    e.preventDefault();
    const d = loadAdminData();
    d.users.unshift({
      id: 'u_' + Date.now(),
      name: document.getElementById('muName').value.trim(),
      email: document.getElementById('muEmail').value.trim(),
      role: document.getElementById('muRole').value,
      unit: document.getElementById('muUnit').value.trim(),
      status: 'active'
    });
    saveAdminData(d);
    closeModal();
    toast('✔ Đã thêm tài khoản mới.');
    render();
  });
}

function openAddSportModal() {
  openModal(`
    <h3 style="margin-bottom:14px;color:var(--pine)">Thêm môn thể chất</h3>
    <form id="mSportForm">
      <div class="field"><label>Tên môn *</label><input id="msName" required placeholder="Bóng chuyền"></div>
      <div class="field"><label>Số tiết / học kỳ *</label><input id="msLessons" type="number" min="1" value="8" required></div>
      <div class="field"><label>Mức độ</label><input id="msLevel" value="Cơ bản" required></div>
      <div class="field"><label>Mô tả ngắn</label><textarea id="msDesc" placeholder="Kỹ thuật đệm bóng, chuyền bóng..."></textarea></div>
      <div style="display:flex;gap:10px;justify-content:flex-end">
        <button type="button" class="btn btn-g btn-sm" onclick="closeModal()">Hủy</button>
        <button type="submit" class="btn btn-p btn-sm">Thêm môn</button>
      </div>
    </form>
  `);
  document.getElementById('mSportForm').addEventListener('submit', e => {
    e.preventDefault();
    const d = loadAdminData();
    d.sports.push({
      id: 'sp_' + Date.now(),
      name: document.getElementById('msName').value.trim(),
      lessons: parseInt(document.getElementById('msLessons').value, 10) || 8,
      level: document.getElementById('msLevel').value.trim(),
      desc: document.getElementById('msDesc').value.trim(),
      active: true
    });
    saveAdminData(d);
    closeModal();
    toast('✔ Đã thêm môn thể chất mới.');
    render();
  });
}

// Navigation tabs
document.querySelectorAll('.snav').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.snav').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentTab = btn.dataset.tab;
    document.getElementById('adminSide').classList.remove('open');
    document.getElementById('sideScrim').classList.remove('show');
    render();
  });
});

// Mobile sidebar
document.getElementById('hamBtn').addEventListener('click', () => {
  document.getElementById('adminSide').classList.toggle('open');
  document.getElementById('sideScrim').classList.toggle('show');
});
document.getElementById('sideCollapseBtn').addEventListener('click', () => {
  document.getElementById('adminShell').classList.toggle('side-collapsed');
});
document.getElementById('sideScrim').addEventListener('click', () => {
  document.getElementById('adminSide').classList.remove('open');
  document.getElementById('sideScrim').classList.remove('show');
});

// Auth Gate Logic
function unlockAdmin() {
  document.getElementById('adminGate').style.display = 'none';
  document.getElementById('adminShell').classList.add('active');
  render();
}
if (sessionStorage.getItem(SESSION_KEY) === 'ok') unlockAdmin();

document.getElementById('adminLoginForm').addEventListener('submit', e => {
  e.preventDefault();
  const em = document.getElementById('aEmail').value.trim().toLowerCase();
  const pw = document.getElementById('aPass').value;
  const eWrap = document.getElementById('aEmailWrap');
  const pWrap = document.getElementById('aPassWrap');
  eWrap.classList.remove('invalid');
  pWrap.classList.remove('invalid');

  const adminAcc = window.SportCoachDB ? SportCoachDB.findAccount(em) : null;
  const expectedEmail = adminAcc && adminAcc.role === 'admin' ? adminAcc.username.toLowerCase() : 'admin@sportcoach.edu.vn';
  const expectedPass = adminAcc && adminAcc.role === 'admin' ? adminAcc.password : 'admin123';

  if (em !== expectedEmail) {
    eWrap.classList.add('invalid');
    if (window.SportCoachDB) SportCoachDB.logLogin({ username: em || 'unknown', name: 'Quản trị viên', role: 'admin', page: 'admin.html', status: 'failed' });
    return;
  }
  if (pw !== expectedPass) {
    pWrap.classList.add('invalid');
    if (window.SportCoachDB) SportCoachDB.logLogin({ username: em, name: 'Quản trị viên', role: 'admin', page: 'admin.html', status: 'failed' });
    return;
  }

  if (window.SportCoachDB) {
    SportCoachDB.logLogin({ username: em, name: adminAcc ? adminAcc.name : 'Quản trị viên', role: 'admin', page: 'admin.html', status: 'success' });
  }
  sessionStorage.setItem(SESSION_KEY, 'ok');
  unlockAdmin();
  toast('✔ Đăng nhập Quản trị viên thành công.');
});

document.getElementById('adminLogoutBtn').addEventListener('click', () => {
  sessionStorage.removeItem(SESSION_KEY);
  document.getElementById('adminShell').classList.remove('active');
  document.getElementById('adminGate').style.display = 'grid';
});
