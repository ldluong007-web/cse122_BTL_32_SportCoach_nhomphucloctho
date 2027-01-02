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

const VALID_ADMIN_TABS = ['dashboard', 'users', 'sports', 'tournaments', 'storage', 'ai', 'database', 'feedback'];
const reqTab = new URLSearchParams(location.search).get('tab');
let currentTab = VALID_ADMIN_TABS.includes(reqTab) ? reqTab : 'dashboard';
document.querySelectorAll('.snav').forEach(b => b.classList.toggle('active', b.dataset.tab === currentTab));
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
    tournaments: 'Giám sát Giải đấu & Dữ liệu sự kiện',
    storage: 'Quản lý Tài nguyên đã tải lên & MinIO',
    ai: 'Trợ lý AI & Cấu hình API (Chỉ Admin)',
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

  if (currentTab === 'tournaments') {
    let scDb = null;
    try { scDb = JSON.parse(localStorage.getItem('sportcoach_db_v1') || 'null'); } catch (e) {}
    if (!scDb || typeof scDb !== 'object') scDb = { v: 1, tournaments: [], nationalEvents: [] };
    if (!Array.isArray(scDb.tournaments)) scDb.tournaments = [];
    const tours = scDb.tournaments;
    const natEvents = Array.isArray(scDb.nationalEvents) ? scDb.nationalEvents : [];
    const actLogs = window.SportCoachDB
      ? SportCoachDB.getActivityLogs('all').filter(a => (a.page || '').includes('tournament') || (a.action || '').toLowerCase().includes('giải') || (a.action || '').toLowerCase().includes('sự kiện'))
      : [];
    const fmtDT = iso => { try { return new Date(iso).toLocaleString('vi-VN'); } catch (e) { return iso || '—'; } };
    const stOf = t => {
      if (t.cancelled) return { label: '⛔ Đã hủy', cls: 'danger' };
      const now = Date.now(), s = new Date(t.startTime).getTime(), e = new Date(t.endTime).getTime();
      if (now >= s && now <= e) return { label: '🔴 Đang diễn ra', cls: 'danger' };
      if (now < s) return { label: '🟡 Sắp diễn ra', cls: 'warn' };
      return { label: '⚪ Đã kết thúc', cls: 'ok' };
    };
    const totalMedia = tours.reduce((acc, t) => acc + (t.mediaBefore ? t.mediaBefore.length : 0) + (t.mediaAfter ? t.mediaAfter.length : 0), 0);
    const totalParts = tours.reduce((acc, t) => acc + (t.participants ? t.participants.length : 0), 0);

    page.innerHTML = `
      <div class="pagehead">
        <div>
          <h2>Quản lý &amp; Giám sát Giải đấu</h2>
          <p class="sub">Tạo, chỉnh sửa, hủy giải đấu (phạm vi, đối tượng, địa điểm, số đội, sức chứa VĐV) và theo dõi tư liệu, nhật ký sự kiện.</p>
        </div>
        <button class="btn btn-g btn-sm" id="refreshTourAdminBtn">🔄 Làm mới dữ liệu</button>
      </div>
      <div class="stats">
        <div class="stat-card sc-orange"><div class="si">🏆</div><b>${tours.length}</b><span>Giải đấu cấp trường</span></div>
        <div class="stat-card sc-blue"><div class="si">👥</div><b>${totalParts}</b><span>Lượt VĐV tham gia</span></div>
        <div class="stat-card sc-green"><div class="si">📸</div><b>${totalMedia}</b><span>Ảnh / Video đã tải lên</span></div>
        <div class="stat-card sc-purple"><div class="si">🇻🇳</div><b>${natEvents.length}</b><span>Sự kiện cả nước</span></div>
      </div>

      <div class="card" style="margin-bottom:18px">
        <h3 style="margin-bottom:12px;color:var(--pine)" id="tourFormTitle">➕ Tạo / Cập nhật Giải đấu</h3>
        <form id="adminTourForm">
          <input type="hidden" id="tEditId" value="">
          <div class="form-row">
            <div class="field"><label for="tTitle">Tên giải đấu *</label><input id="tTitle" required placeholder="VD: Hội khỏe Phù Đổng cấp trường"></div>
            <div class="field"><label for="tSport">Môn thể thao *</label><select id="tSport">${data.sports.map(s => `<option value="${esc(s.name)}">${esc(s.name)}</option>`).join('')}</select></div>
          </div>
          <div class="form-row">
            <div class="field"><label for="tScope">Phạm vi tổ chức *</label><select id="tScope"><option value="Toàn trường">Toàn trường</option><option value="Theo khối">Theo khối</option><option value="Theo lớp">Theo lớp</option></select></div>
            <div class="field"><label for="tTarget">Đối tượng tham gia</label><input id="tTarget" maxlength="80" placeholder="VD: Khối 10 hoặc lớp 10A1"></div>
          </div>
          <div class="form-row">
            <div class="field"><label for="tStart">Bắt đầu *</label><input id="tStart" type="datetime-local" required></div>
            <div class="field"><label for="tEnd">Kết thúc *</label><input id="tEnd" type="datetime-local" required></div>
          </div>
          <div class="form-row">
            <div class="field"><label for="tVenue">Địa điểm *</label><input id="tVenue" maxlength="120" placeholder="VD: Sân vận động trường" required></div>
            <div class="field"><label for="tTeams">Số đội tham gia *</label><input id="tTeams" type="number" min="2" max="128" value="8" required></div>
          </div>
          <div class="form-row">
            <div class="field"><label for="tMax">Sức chứa VĐV *</label><input id="tMax" type="number" min="1" max="1000" value="40" required></div>
            <div class="field"><label for="tDesc">Mô tả / Thể lệ</label><input id="tDesc" placeholder="Ghi chú thể lệ giải đấu..."></div>
          </div>
          <label style="display:inline-flex;align-items:center;gap:8px;font-size:13px;font-weight:700;margin-bottom:12px;cursor:pointer">
            <input type="checkbox" id="tCancelled"> Đánh dấu hủy giải đấu
          </label>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <button type="submit" class="btn btn-p btn-sm">💾 Lưu giải đấu</button>
            <button type="button" class="btn btn-g btn-sm" id="tResetBtn">🔄 Làm mới form</button>
          </div>
        </form>
      </div>

      <div class="card" style="margin-bottom:18px">
        <h3 style="margin-bottom:12px;color:var(--pine)">1. Danh sách Giải đấu cấp trường &amp; Tư liệu lưu trữ (${tours.length})</h3>
        ${tours.length ? tours.map(t => {
          const st = stOf(t);
          const parts = t.participants || [];
          const mb = t.mediaBefore || [], ma = t.mediaAfter || [];
          return `
            <div style="border:1px solid var(--line);border-radius:14px;padding:15px;margin-bottom:12px;background:#fbfcf8">
              <div style="display:flex;justify-content:space-between;gap:10px;align-items:center;flex-wrap:wrap">
                <div>
                  <b style="font-size:15px;color:var(--pine)">${esc(t.title)}</b>
                  <div style="font-size:12px;color:var(--mut);margin-top:2px">
                    Môn: <b>${esc(t.sport)}</b> · Phạm vi: <b>${esc(t.scope || 'Toàn trường')}</b>
                    ${t.targetGroup ? ` · Đối tượng: <b>${esc(t.targetGroup)}</b>` : ''}
                    ${t.venue ? ` · Địa điểm: <b>${esc(t.venue)}</b>` : ''}
                    ${t.teamCount ? ` · Số đội: <b>${esc(t.teamCount)}</b>` : ''}
                    · GV tạo: <b>${esc(t.creator || 'Admin')}</b> · ⏱ ${esc(fmtDT(t.startTime))} → ${esc(fmtDT(t.endTime))}
                  </div>
                </div>
                <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap">
                  <span class="chip ${st.cls}">${st.label}</span>
                  <button class="btn btn-g btn-sm" data-tour-edit="${esc(t.id)}">✏️ Sửa</button>
                  <button class="btn btn-g btn-sm" data-tour-toggle="${esc(t.id)}">${t.cancelled ? '♻️ Mở lại' : '⛔ Hủy'}</button>
                  <button class="btn btn-d btn-sm" data-tour-del="${esc(t.id)}">🗑️ Xóa</button>
                </div>
              </div>
              ${t.description ? `<p style="font-size:13px;color:var(--ink);margin-top:8px;background:#f1f6ec;padding:8px 11px;border-radius:9px">${esc(t.description)}</p>` : ''}
              <div style="display:flex;gap:14px;flex-wrap:wrap;margin-top:10px;font-size:12.5px">
                <span>👥 <b>${parts.length}/${t.maxParticipants}</b> VĐV: ${parts.map(p => esc(p.name) + (p.prize ? ' (' + esc(p.prize) + ')' : '')).join(', ') || 'Chưa có'}</span>
              </div>
              <div style="display:flex;gap:16px;flex-wrap:wrap;margin-top:10px;font-size:12px;color:var(--mut)">
                <span>📸 Trước thi: <b>${mb.length}</b> tệp</span>
                <span>🎬 Sau thi: <b>${ma.length}</b> tệp</span>
              </div>
              ${(mb.length || ma.length) ? `
                <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:10px">
                  ${mb.concat(ma).map(m => `
                    <div style="width:140px;border:1px solid var(--line);border-radius:10px;overflow:hidden;background:#fff">
                      ${m.type === 'video' ? `<video src="${esc(m.url)}" controls style="width:100%;height:80px;object-fit:cover;background:#0c2b18"></video>` : `<img src="${esc(m.url)}" alt="${esc(m.note || m.name)}" style="width:100%;height:80px;object-fit:cover;display:block">`}
                      <div style="padding:4px 7px;font-size:11px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(m.note || m.name)}</div>
                    </div>
                  `).join('')}
                </div>
              ` : ''}
            </div>
          `;
        }).join('') : '<p style="color:var(--mut);font-size:13.5px">Chưa có giải đấu nào. Hãy tạo giải đấu mới bằng biểu mẫu phía trên.</p>'}
      </div>

      <div class="card">
        <h3 style="margin-bottom:12px;color:var(--pine)">2. Nhật ký Hoạt động Giải đấu &amp; Sự kiện (${actLogs.length})</h3>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Thời điểm</th><th>Người thực hiện</th><th>Vai trò</th><th>Hoạt động</th><th>Chi tiết</th></tr></thead>
            <tbody>
              ${actLogs.length ? actLogs.map(a => `
                <tr>
                  <td>${esc(fmtDT(a.timestamp))}</td>
                  <td><b>${esc(a.name)}</b></td>
                  <td><span class="chip ${a.role === 'teacher' ? 'orange' : 'blue'}">${a.role === 'teacher' ? 'Giáo viên' : 'Học sinh'}</span></td>
                  <td><b>${esc(a.action)}</b></td>
                  <td>${esc(a.detail || '—')}</td>
                </tr>
              `).join('') : '<tr><td colspan="5" style="text-align:center;color:var(--mut);padding:20px">Chưa có hoạt động giải đấu nào được ghi nhận.</td></tr>'}
            </tbody>
          </table>
        </div>
      </div>
    `;

    const saveScTours = () => { localStorage.setItem('sportcoach_db_v1', JSON.stringify(scDb)); };
    const toLocalInput = iso => { try { const d = new Date(iso); return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16); } catch (e) { return ''; } };

    document.getElementById('refreshTourAdminBtn').addEventListener('click', () => { toast('🔄 Đã làm mới dữ liệu giải đấu.'); render(); });
    document.getElementById('tResetBtn').addEventListener('click', () => {
      document.getElementById('adminTourForm').reset();
      document.getElementById('tEditId').value = '';
      document.getElementById('tourFormTitle').textContent = '➕ Tạo / Cập nhật Giải đấu';
    });

    document.getElementById('adminTourForm').addEventListener('submit', e => {
      e.preventDefault();
      const editId = document.getElementById('tEditId').value;
      const startVal = document.getElementById('tStart').value;
      const endVal = document.getElementById('tEnd').value;
      if (new Date(endVal).getTime() <= new Date(startVal).getTime()) {
        toast('⚠️ Thời gian kết thúc phải sau thời gian bắt đầu.');
        return;
      }
      const payload = {
        title: document.getElementById('tTitle').value.trim(),
        sport: document.getElementById('tSport').value,
        scope: document.getElementById('tScope').value,
        targetGroup: document.getElementById('tTarget').value.trim(),
        startTime: new Date(startVal).toISOString(),
        endTime: new Date(endVal).toISOString(),
        venue: document.getElementById('tVenue').value.trim(),
        teamCount: Number(document.getElementById('tTeams').value || 8),
        maxParticipants: Number(document.getElementById('tMax').value || 40),
        description: document.getElementById('tDesc').value.trim(),
        cancelled: document.getElementById('tCancelled').checked
      };
      if (editId) {
        const idx = scDb.tournaments.findIndex(x => x.id === editId);
        if (idx >= 0) scDb.tournaments[idx] = { ...scDb.tournaments[idx], ...payload };
        toast('✅ Đã cập nhật giải đấu: ' + payload.title);
      } else {
        scDb.tournaments.unshift({
          id: 'tour_' + Date.now(),
          ...payload,
          creator: 'Quản trị viên',
          participants: [],
          mediaBefore: [],
          mediaAfter: []
        });
        toast('✅ Đã tạo giải đấu mới: ' + payload.title);
      }
      saveScTours();
      render();
    });

    page.querySelectorAll('[data-tour-edit]').forEach(btn => {
      btn.addEventListener('click', () => {
        const t = scDb.tournaments.find(x => x.id === btn.dataset.tourEdit);
        if (!t) return;
        document.getElementById('tEditId').value = t.id;
        document.getElementById('tourFormTitle').textContent = '✏️ Đang chỉnh sửa: ' + t.title;
        document.getElementById('tTitle').value = t.title || '';
        document.getElementById('tSport').value = t.sport || data.sports[0]?.name || '';
        document.getElementById('tScope').value = t.scope || 'Toàn trường';
        document.getElementById('tTarget').value = t.targetGroup || '';
        document.getElementById('tStart').value = toLocalInput(t.startTime);
        document.getElementById('tEnd').value = toLocalInput(t.endTime);
        document.getElementById('tVenue').value = t.venue || '';
        document.getElementById('tTeams').value = t.teamCount || 8;
        document.getElementById('tMax').value = t.maxParticipants || 40;
        document.getElementById('tDesc').value = t.description || '';
        document.getElementById('tCancelled').checked = !!t.cancelled;
        document.getElementById('tTitle').focus();
      });
    });

    page.querySelectorAll('[data-tour-toggle]').forEach(btn => {
      btn.addEventListener('click', () => {
        const t = scDb.tournaments.find(x => x.id === btn.dataset.tourToggle);
        if (!t) return;
        t.cancelled = !t.cancelled;
        saveScTours();
        toast(t.cancelled ? '⛔ Đã đánh dấu hủy giải đấu.' : '♻️ Đã mở lại giải đấu.');
        render();
      });
    });

    page.querySelectorAll('[data-tour-del]').forEach(btn => {
      btn.addEventListener('click', () => {
        scDb.tournaments = scDb.tournaments.filter(x => x.id !== btn.dataset.tourDel);
        saveScTours();
        toast('🗑️ Đã xóa giải đấu.');
        render();
      });
    });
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
  } else if (currentTab === 'storage') {
    renderStorageTab(page);
  } else if (currentTab === 'ai') {
    renderAITab(page, data, feedbacks);
  }
}

const MINIO_API = 'http://localhost:8080/api';
const RETENTION_KEY = 'sportcoach_minio_retention_v1';
const APP_DB_KEY = 'sportcoach_db_v1';
let storageBucketFilter = 'all';
let storageSearch = '';
let storageCache = null;

function fmtBytes(bytes) {
  const b = Number(bytes || 0);
  if (b < 1024) return b + ' B';
  if (b < 1048576) return (b / 1024).toFixed(1) + ' KB';
  return (b / 1048576).toFixed(2) + ' MB';
}
function loadLocalRetention() {
  try {
    const r = JSON.parse(localStorage.getItem(RETENTION_KEY) || 'null');
    if (r) return r;
  } catch (e) {}
  return { enabled: false, retention_days: 30, delete_video_too: true, updated_at: null };
}
function saveLocalRetention(pol) {
  localStorage.setItem(RETENTION_KEY, JSON.stringify(pol));
}
function loadLocalAppDB() {
  try { return JSON.parse(localStorage.getItem(APP_DB_KEY) || 'null'); } catch (e) { return null; }
}
function saveLocalAppDB(d) {
  try { localStorage.setItem(APP_DB_KEY, JSON.stringify(d)); } catch (e) {}
}
function cleanupLocalGraded(days) {
  const appDb = loadLocalAppDB();
  if (!appDb || !Array.isArray(appDb.submissions)) return 0;
  const cutoff = Date.now() - days * 86400000;
  const before = appDb.submissions.length;
  appDb.submissions = appDb.submissions.filter(s => {
    if (s.status !== 'graded') return true;
    const t = new Date(s.date + 'T00:00:00').getTime();
    return Number.isNaN(t) || t >= cutoff;
  });
  const removed = before - appDb.submissions.length;
  if (removed > 0) saveLocalAppDB(appDb);
  return removed;
}

async function fetchStorageData() {
  let online = false;
  let overview = null;
  let items = [];
  let policy = loadLocalRetention();

  const isLocalHost = /^(localhost|127\.0\.0\.1)$/i.test(location.hostname);
  try {
    const h = isLocalHost ? await fetch(MINIO_API + '/health', { signal: AbortSignal.timeout(1500) }) : { ok: false };
    if (h.ok) {
      online = true;
      const [ov, lecs, subs, ress] = await Promise.all([
        fetch(MINIO_API + '/admin/overview').then(r => r.json()),
        fetch(MINIO_API + '/lectures').then(r => r.json()),
        fetch(MINIO_API + '/submissions').then(r => r.json()),
        fetch(MINIO_API + '/results').then(r => r.json())
      ]);
      overview = ov;
      if (ov && ov.policy) { policy = ov.policy; saveLocalRetention(policy); }
      lecs.forEach(x => items.push({
        id: x.key, bucket: 'sportcoach-lectures', bucketLabel: 'Video bài giảng',
        title: x.title || x.fileName, owner: x.teacher || 'Giáo viên',
        size: x.size || 0, date: (x.uploadedAt || '').slice(0, 10),
        url: x.url || '', status: 'Bài giảng', source: 'minio', key: x.key
      }));
      subs.forEach(x => items.push({
        id: x.key, bucket: 'sportcoach-submissions', bucketLabel: 'Bài tập học sinh',
        title: x.fileName || x.key, owner: (x.student || 'Học sinh') + ' (' + (x.className || '10A1') + ')',
        size: x.size || 0, date: (x.uploadedAt || '').slice(0, 10),
        url: x.url || '', status: x.isDuplicate ? '⚠️ Trùng video' : 'Bài nộp HS', source: 'minio', key: x.key
      }));
      ress.forEach(x => items.push({
        id: x.key, bucket: 'sportcoach-results', bucketLabel: 'Kết quả chấm điểm',
        title: 'Kết quả: ' + (x.student || x.submission_id) + ' (' + (x.total ?? '—') + '/10)',
        owner: x.teacher || 'Giáo viên', size: 0, date: (x.savedAt || '').slice(0, 10),
        url: '', status: x.grade_label || 'Đã chấm', source: 'minio', key: x.key
      }));
    }
  } catch (e) { online = false; }

  if (!online) {
    const appDb = loadLocalAppDB() || { videos: [], submissions: [] };
    (appDb.videos || []).forEach(v => items.push({
      id: v.id, bucket: 'sportcoach-lectures', bucketLabel: 'Video bài giảng',
      title: v.title, owner: 'Giáo viên (Demo)', size: 0, date: v.createdAt || '—',
      url: v.minioUrl || '', status: v.cat || 'Bài giảng', source: 'local', localType: 'video'
    }));
    (appDb.submissions || []).forEach(s => {
      items.push({
        id: s.id, bucket: 'sportcoach-submissions', bucketLabel: 'Bài tập học sinh',
        title: s.fileName || ('bai_nop_' + s.id + '.mp4'), owner: s.student + ' (' + (s.className || '10A1') + ')',
        size: 0, date: s.date || '—', url: s.minioUrl || '',
        status: s.status === 'graded' ? '✔ Đã chấm' : '⏳ Chờ chấm', source: 'local', localType: 'submission'
      });
      if (s.status === 'graded') {
        items.push({
          id: s.id + '_res', bucket: 'sportcoach-results', bucketLabel: 'Kết quả chấm điểm',
          title: 'Kết quả: ' + s.student + ' · ' + (s.comment ? s.comment.slice(0, 42) + '…' : 'Đã chấm'),
          owner: 'Giáo viên', size: 0, date: s.date || '—', url: '',
          status: 'Đã chấm', source: 'local', localType: 'result', subId: s.id
        });
      }
    });
  }
  storageCache = { online, overview, items, policy };
  return storageCache;
}

async function renderStorageTab(page) {
  page.innerHTML = '<div class="card"><p style="color:var(--mut)">⏳ Đang tải thông tin không gian lưu trữ MinIO…</p></div>';
  const st = await fetchStorageData();
  if (currentTab !== 'storage') return;

  const pol = st.policy || loadLocalRetention();
  const ov = st.overview;
  const lecCount = ov ? (ov.buckets['sportcoach-lectures']?.count || 0) : st.items.filter(i => i.bucket === 'sportcoach-lectures').length;
  const subCount = ov ? (ov.buckets['sportcoach-submissions']?.count || 0) : st.items.filter(i => i.bucket === 'sportcoach-submissions').length;
  const resCount = ov ? (ov.buckets['sportcoach-results']?.count || 0) : st.items.filter(i => i.bucket === 'sportcoach-results').length;
  const totalBytes = ov ? ov.totalBytes : 0;

  const q = storageSearch.trim().toLowerCase();
  const filtered = st.items.filter(it => {
    if (storageBucketFilter !== 'all' && it.bucket !== storageBucketFilter) return false;
    if (q && !(it.title + ' ' + it.owner + ' ' + it.bucketLabel).toLowerCase().includes(q)) return false;
    return true;
  });

  page.innerHTML = `
    <div class="pagehead">
      <div>
        <h2>Tài nguyên đã tải lên &amp; MinIO</h2>
        <p class="sub">Quản lý 3 bucket lưu trữ (Bài giảng · Bài tập học sinh · Kết quả chấm) và chính sách tự động xóa bài tập đã chấm quá hạn.</p>
      </div>
      <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">
        <span class="chip ${st.online ? 'ok' : 'warn'}">${st.online ? '🟢 MinIO Online (' + esc(ov.endpoint) + ')' : '🟡 Demo cục bộ (Chưa bật MinIO API)'}</span>
        <a class="btn btn-g btn-sm" href="http://localhost:9001" target="_blank" rel="noopener">🖥️ Mở MinIO Console</a>
        <button class="btn btn-p btn-sm" id="refreshStorageBtn">🔄 Làm mới</button>
      </div>
    </div>

    <div class="stats">
      <div class="stat-card sc-green"><div class="si">💾</div><b>${st.online ? fmtBytes(totalBytes) : st.items.length + ' mục'}</b><span>${st.online ? 'Tổng dung lượng MinIO' : 'Tài nguyên trong bộ nhớ cục bộ'}</span></div>
      <div class="stat-card sc-blue"><div class="si">🎬</div><b>${lecCount}</b><span>Video bài giảng (lectures)</span></div>
      <div class="stat-card sc-orange"><div class="si">📤</div><b>${subCount}</b><span>Bài tập học sinh (submissions)</span></div>
      <div class="stat-card sc-purple"><div class="si">🏅</div><b>${resCount}</b><span>Kết quả đã chấm (results)</span></div>
    </div>

    <div class="card" style="margin-bottom:20px">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:14px">
        <div>
          <h3 style="margin:0">⏱️ Cài đặt tự động xóa bài tập đã chấm</h3>
          <p style="font-size:12.5px;color:var(--mut);margin-top:3px">Hệ thống tự động dọn dẹp kết quả chấm điểm (và video bài nộp kèm theo) sau khoảng thời gian lưu trữ đã cấu hình.</p>
        </div>
        <span class="chip ${pol.enabled ? 'ok' : 'mut'}">${pol.enabled ? '✔ Đang bật (' + pol.retention_days + ' ngày)' : '⏸ Đang tắt'}</span>
      </div>
      <form id="retentionForm" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:14px;align-items:end">
        <div class="field" style="margin:0">
          <label for="retDays">Thời gian giữ bài đã chấm (ngày)</label>
          <input id="retDays" type="number" min="1" max="3650" value="${pol.retention_days || 30}">
        </div>
        <div class="field" style="margin:0">
          <label style="display:flex;align-items:center;gap:8px;text-transform:none;font-size:13px;color:var(--ink);cursor:pointer;padding:10px 12px;border:1.5px solid var(--line);border-radius:11px;background:#fbfcf8">
            <input id="retEnabled" type="checkbox" ${pol.enabled ? 'checked' : ''} style="width:16px;height:16px;accent-color:var(--green)">
            Bật tự động xóa theo lịch
          </label>
        </div>
        <div class="field" style="margin:0">
          <label style="display:flex;align-items:center;gap:8px;text-transform:none;font-size:13px;color:var(--ink);cursor:pointer;padding:10px 12px;border:1.5px solid var(--line);border-radius:11px;background:#fbfcf8">
            <input id="retDelVideo" type="checkbox" ${pol.delete_video_too !== false ? 'checked' : ''} style="width:16px;height:16px;accent-color:var(--orange)">
            Xóa kèm video bài nộp trên MinIO
          </label>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <button type="submit" class="btn btn-p btn-sm">💾 Lưu cấu hình</button>
          <button type="button" class="btn btn-d btn-sm" id="runCleanupBtn">🧹 Dọn dẹp ngay</button>
        </div>
      </form>
    </div>

    <div class="card">
      <div class="toolbar">
        <h3 style="margin:0">🗂️ Danh sách tài nguyên đã tải lên (${filtered.length})</h3>
        <div class="search" style="flex:1;min-width:200px">
          <input id="storageSearchInput" placeholder="Tìm theo tên tệp, bài giảng, học sinh…" value="${esc(storageSearch)}">
        </div>
        <select id="storageBucketSel" aria-label="Lọc theo bucket" style="padding:9px 12px;border-radius:11px;border:1.5px solid var(--line);font-size:13px">
          <option value="all" ${storageBucketFilter === 'all' ? 'selected' : ''}>Tất cả bucket</option>
          <option value="sportcoach-lectures" ${storageBucketFilter === 'sportcoach-lectures' ? 'selected' : ''}>🎬 Video bài giảng</option>
          <option value="sportcoach-submissions" ${storageBucketFilter === 'sportcoach-submissions' ? 'selected' : ''}>📤 Bài tập học sinh</option>
          <option value="sportcoach-results" ${storageBucketFilter === 'sportcoach-results' ? 'selected' : ''}>🏅 Kết quả chấm điểm</option>
        </select>
      </div>
      <div class="tbl-wrap">
        <table>
          <thead><tr><th>Tài nguyên / Tiêu đề</th><th>Bucket</th><th>Người tải / HS</th><th>Dung lượng</th><th>Ngày</th><th>Trạng thái</th><th>Thao tác</th></tr></thead>
          <tbody>
            ${filtered.length ? filtered.map(it => `
              <tr>
                <td><b>${esc(it.title)}</b></td>
                <td><span class="chip mut">${esc(it.bucketLabel)}</span></td>
                <td>${esc(it.owner)}</td>
                <td>${it.size ? fmtBytes(it.size) : '—'}</td>
                <td>${esc(it.date)}</td>
                <td><span class="chip ${String(it.status).includes('Trùng') ? 'danger' : 'ok'}">${esc(it.status)}</span></td>
                <td style="display:flex;gap:6px;flex-wrap:wrap">
                  ${it.url ? `<a class="btn btn-g btn-sm" href="${esc(it.url)}" target="_blank" rel="noopener">▶ Xem</a>` : ''}
                  <button class="btn btn-d btn-sm" data-del-res="${esc(it.id)}" data-bucket="${esc(it.bucket)}" data-source="${esc(it.source)}" data-ltype="${esc(it.localType || '')}" data-subid="${esc(it.subId || '')}">🗑️ Xóa</button>
                </td>
              </tr>
            `).join('') : '<tr><td colspan="7" style="text-align:center;color:var(--mut);padding:24px">Không có tài nguyên nào phù hợp bộ lọc.</td></tr>'}
          </tbody>
        </table>
      </div>
    </div>
  `;

  document.getElementById('refreshStorageBtn').addEventListener('click', () => renderStorageTab(page));
  document.getElementById('storageSearchInput').addEventListener('input', e => {
    storageSearch = e.target.value;
    renderStorageTab(page);
  });
  document.getElementById('storageBucketSel').addEventListener('change', e => {
    storageBucketFilter = e.target.value;
    renderStorageTab(page);
  });

  document.getElementById('retentionForm').addEventListener('submit', async e => {
    e.preventDefault();
    const nextPol = {
      enabled: document.getElementById('retEnabled').checked,
      retention_days: Math.max(1, Math.min(3650, parseInt(document.getElementById('retDays').value, 10) || 30)),
      delete_video_too: document.getElementById('retDelVideo').checked,
      updated_at: new Date().toISOString()
    };
    saveLocalRetention(nextPol);
    if (st.online) {
      try {
        await fetch(MINIO_API + '/admin/retention', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(nextPol)
        });
      } catch (err) {}
    }
    toast('💾 Đã lưu cấu hình tự động xóa sau ' + nextPol.retention_days + ' ngày.');
    renderStorageTab(page);
  });

  document.getElementById('runCleanupBtn').addEventListener('click', async () => {
    const days = Math.max(1, parseInt(document.getElementById('retDays').value, 10) || 30);
    const delVid = document.getElementById('retDelVideo').checked;
    if (!confirm('Xóa toàn bộ bài tập đã chấm cũ hơn ' + days + ' ngày?')) return;
    let totalDeleted = cleanupLocalGraded(days);
    if (st.online) {
      try {
        const res = await fetch(MINIO_API + '/admin/cleanup?days=' + days + '&delete_video_too=' + delVid, { method: 'POST' });
        if (res.ok) {
          const j = await res.json();
          totalDeleted = Math.max(totalDeleted, j.deleted_count || 0);
        }
      } catch (err) {}
    }
    toast(totalDeleted > 0 ? '🧹 Đã dọn dẹp ' + totalDeleted + ' bài tập đã chấm quá hạn.' : '✔ Không có bài tập đã chấm nào quá hạn ' + days + ' ngày.');
    renderStorageTab(page);
  });

  page.querySelectorAll('[data-del-res]').forEach(btn => {
    btn.addEventListener('click', async () => {
      if (!confirm('Xóa tài nguyên này khỏi hệ thống?')) return;
      const id = btn.dataset.delRes;
      const bucket = btn.dataset.bucket;
      const source = btn.dataset.source;
      if (source === 'minio') {
        try {
          await fetch(MINIO_API + '/objects?bucket=' + encodeURIComponent(bucket) + '&key=' + encodeURIComponent(id), { method: 'DELETE' });
        } catch (err) {}
      } else {
        const appDb = loadLocalAppDB();
        if (appDb) {
          if (btn.dataset.ltype === 'video') appDb.videos = (appDb.videos || []).filter(v => v.id !== id);
          if (btn.dataset.ltype === 'submission') appDb.submissions = (appDb.submissions || []).filter(s => s.id !== id);
          if (btn.dataset.ltype === 'result') {
            const sub = (appDb.submissions || []).find(s => s.id === btn.dataset.subid);
            if (sub) { sub.status = 'pending'; sub.scores = null; sub.comment = ''; }
          }
          saveLocalAppDB(appDb);
        }
      }
      toast('🗑️ Đã xóa tài nguyên.');
      renderStorageTab(page);
    });
  });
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

// === ADMIN-ONLY AI API & CHATBOT ===
const ADMIN_AI_KEY = 'sportcoach_admin_ai_cfg_v1';
const adminAiMsgs = [
  { role: 'assistant', text: 'Xin chào Quản trị viên! Chỉ riêng tài khoản Admin mới có quyền gọi API AI. Bạn có thể hỏi nhanh về tình trạng tài khoản, môn học, bài nộp hoặc kiểm tra kết nối API ở bên trái.' }
];

function loadAdminAIConfig() {
  const def = (typeof window !== 'undefined' && window.SPORTCOACH_AI_DEFAULT) ? window.SPORTCOACH_AI_DEFAULT : {};
  const base = Object.assign({ provider: 'gemini', apiKey: '', model: 'gemini-2.5-flash', baseUrl: '' }, def);
  try {
    const raw = localStorage.getItem(ADMIN_AI_KEY);
    if (raw) {
      const c = JSON.parse(raw);
      if (c && typeof c === 'object') {
        if (!c.apiKey && base.apiKey) c.apiKey = base.apiKey;
        return Object.assign(base, c);
      }
    }
  } catch (e) {}
  return base;
}

function saveAdminAIConfig(cfg) {
  try { localStorage.setItem(ADMIN_AI_KEY, JSON.stringify(cfg)); } catch (e) {}
}

async function callAdminAI(cfg, { system, message, history }) {
  if (cfg.provider === 'openai') {
    const base = (cfg.baseUrl || 'https://api.openai.com/v1').replace(/\/$/, '');
    const model = cfg.model || 'gpt-4o-mini';
    const msgs = [{ role: 'system', content: system }];
    (history || []).slice(-6).forEach(h => { if (h.text) msgs.push({ role: h.role === 'user' ? 'user' : 'assistant', content: h.text }); });
    msgs.push({ role: 'user', content: message });
    const res = await fetch(base + '/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + cfg.apiKey },
      body: JSON.stringify({ model, messages: msgs, temperature: 0.6, max_tokens: 600 })
    });
    const data = await res.json();
    if (!res.ok) throw new Error((data.error && data.error.message) || ('HTTP ' + res.status));
    return data.choices[0].message.content.trim();
  }
  const model = cfg.model || 'gemini-2.5-flash';
  const contents = [];
  (history || []).slice(-6).forEach(h => { if (h.text) contents.push({ role: h.role === 'user' ? 'user' : 'model', parts: [{ text: h.text }] }); });
  contents.push({ role: 'user', parts: [{ text: message }] });
  const payload = JSON.stringify({ systemInstruction: { parts: [{ text: system }] }, contents, generationConfig: { temperature: 0.6, maxOutputTokens: 600 } });
  const endpoints = [
    'https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(model) + ':generateContent?key=' + encodeURIComponent(cfg.apiKey),
    'https://aiplatform.googleapis.com/v1/publishers/google/models/' + encodeURIComponent(model) + ':generateContent?key=' + encodeURIComponent(cfg.apiKey)
  ];
  let lastErr = null;
  for (const url of endpoints) {
    try {
      const res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: payload });
      const data = await res.json();
      if (res.ok && data && data.candidates && data.candidates[0]) {
        return data.candidates[0].content.parts[0].text.trim();
      }
      lastErr = new Error((data.error && data.error.message) || ('HTTP ' + res.status));
    } catch (e) { lastErr = e; }
  }
  throw lastErr || new Error('Không gọi được Gemini API');
}

function renderAITab(page, data, feedbacks) {
  const cfg = loadAdminAIConfig();
  const sysSummary = `Bạn là Trợ lý AI nội bộ dành riêng cho Quản trị viên (Admin) hệ thống SportCoach. Dữ liệu hiện tại: ${data.users.length} tài khoản (${data.users.filter(u => u.role === 'teacher').length} GV, ${data.users.filter(u => u.role === 'student').length} HS), ${data.sports.length} môn thể chất, ${feedbacks.length} góp ý từ Khách. Trả lời ngắn gọn bằng tiếng Việt.`;

  page.innerHTML = `
    <div class="pagehead">
      <div>
        <h2>🤖 Trợ lý AI &amp; API Quản trị viên</h2>
        <p class="sub">Quyền gọi API AI chỉ được cấp cho <b>Admin</b>. Tài khoản Giáo viên và Học sinh chỉ dùng phản hồi ngoại tuyến, không có quyền truy cập API Key.</p>
      </div>
      <span class="chip c-green">🛡️ Chỉ Admin có quyền API</span>
    </div>
    <div class="grid-2">
      <div class="card">
        <h3 style="margin-bottom:12px;color:var(--pine)">🔑 Cấu hình API Key (Admin-only)</h3>
        <form id="adminAiCfgForm">
          <div class="field">
            <label for="aAiProvider">Nhà cung cấp AI</label>
            <select id="aAiProvider">
              <option value="gemini" ${cfg.provider === 'gemini' ? 'selected' : ''}>Google Gemini / Vertex AI</option>
              <option value="openai" ${cfg.provider === 'openai' ? 'selected' : ''}>OpenAI / Tương thích OpenAI</option>
            </select>
          </div>
          <div class="field">
            <label for="aAiModel">Model</label>
            <input id="aAiModel" value="${esc(cfg.model || 'gemini-2.5-flash')}" placeholder="gemini-2.5-flash">
          </div>
          <div class="field">
            <label for="aAiKey">API Key</label>
            <input id="aAiKey" type="password" value="${esc(cfg.apiKey || '')}" placeholder="Dán API Key (AQ... / AIza... / sk-...)" autocomplete="off">
          </div>
          <div class="field">
            <label for="aAiBase">Base URL (tuỳ chọn cho OpenAI-compatible)</label>
            <input id="aAiBase" value="${esc(cfg.baseUrl || '')}" placeholder="https://api.openai.com/v1">
          </div>
          <div id="adminAiStatus" style="font-size:12.5px;font-weight:700;color:var(--pine);margin-bottom:12px">
            ${cfg.apiKey ? '🔑 Đã nạp API Key Admin (' + esc(cfg.provider) + ').' : '⚠️ Chưa có API Key Admin.'}
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <button type="submit" class="btn btn-p btn-sm">💾 Lưu &amp; Kiểm tra API</button>
            <button type="button" class="btn btn-g btn-sm" id="adminAiClearBtn">🗑️ Xoá Key</button>
          </div>
        </form>
      </div>
      <div class="card" style="display:flex;flex-direction:column;gap:10px">
        <h3 style="color:var(--pine)">💬 Chatbot Quản trị viên (Admin AI)</h3>
        <div id="adminAiMsgs" style="flex:1;min-height:240px;max-height:360px;overflow-y:auto;display:flex;flex-direction:column;gap:8px;padding:10px;background:#f8faf4;border:1px solid var(--line);border-radius:12px">
          ${adminAiMsgs.map(m => `<div style="align-self:${m.role === 'user' ? 'flex-end' : 'flex-start'};max-width:86%;padding:9px 12px;border-radius:12px;font-size:13px;line-height:1.45;white-space:pre-wrap;background:${m.role === 'user' ? 'var(--pine)' : '#fff'};color:${m.role === 'user' ? '#fff' : 'var(--ink)'};border:1px solid var(--line)">${esc(m.text)}</div>`).join('')}
        </div>
        <form id="adminAiChatForm" style="display:flex;gap:8px">
          <input id="adminAiInput" style="flex:1;padding:10px 12px;border-radius:10px;border:1.5px solid var(--line)" placeholder="Hỏi trợ lý AI quản trị hệ thống…" autocomplete="off">
          <button type="submit" class="btn btn-p btn-sm">Gửi</button>
        </form>
      </div>
    </div>
  `;

  const msgsBox = document.getElementById('adminAiMsgs');
  if (msgsBox) msgsBox.scrollTop = msgsBox.scrollHeight;

  document.getElementById('adminAiClearBtn').addEventListener('click', () => {
    saveAdminAIConfig({ provider: 'gemini', apiKey: '', model: 'gemini-2.5-flash', baseUrl: '' });
    toast('🗑️ Đã xoá API Key của Admin.');
    render();
  });

  document.getElementById('adminAiCfgForm').addEventListener('submit', async e => {
    e.preventDefault();
    const next = {
      provider: document.getElementById('aAiProvider').value,
      model: document.getElementById('aAiModel').value.trim() || 'gemini-2.5-flash',
      apiKey: document.getElementById('aAiKey').value.trim(),
      baseUrl: document.getElementById('aAiBase').value.trim()
    };
    saveAdminAIConfig(next);
    const st = document.getElementById('adminAiStatus');
    if (!next.apiKey) {
      if (st) st.textContent = '⚠️ Chưa nhập API Key.';
      return;
    }
    if (st) st.textContent = '⏳ Đang kiểm tra kết nối API AI…';
    try {
      const reply = await callAdminAI(next, { system: sysSummary, message: 'Xin chào, xác nhận kết nối Admin AI thành công trong 1 câu ngắn.', history: [] });
      if (st) st.textContent = '✅ Kết nối thành công: ' + reply;
      toast('✅ API AI Admin hoạt động!');
    } catch (err) {
      if (st) st.textContent = '❌ Lỗi API: ' + (err && err.message ? err.message : 'Không gọi được API');
      toast('⚠️ Kiểm tra lại API Key hoặc quyền Google Cloud.');
    }
  });

  document.getElementById('adminAiChatForm').addEventListener('submit', async e => {
    e.preventDefault();
    const inp = document.getElementById('adminAiInput');
    const q = (inp.value || '').trim();
    if (!q) return;
    inp.value = '';
    adminAiMsgs.push({ role: 'user', text: q });
    const pending = { role: 'assistant', text: '⏳ Đang phân tích…' };
    adminAiMsgs.push(pending);
    render();
    const cur = loadAdminAIConfig();
    try {
      if (cur.apiKey) {
        pending.text = await callAdminAI(cur, { system: sysSummary, message: q, history: adminAiMsgs.slice(0, -2) });
      } else {
        const res = await fetch(MINIO_API + '/ai/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'X-SportCoach-Role': 'admin' },
          body: JSON.stringify({ message: q, system: sysSummary, history: adminAiMsgs.slice(0, -2) })
        });
        if (res.ok) {
          const d = await res.json();
          pending.text = d.reply || 'Không có phản hồi.';
        } else {
          pending.text = '⚠️ Chưa có API Key Admin hoặc server chưa cấu hình.';
        }
      }
    } catch (err) {
      pending.text = '❌ Lỗi gọi API AI: ' + (err && err.message ? err.message : 'Không kết nối được');
    }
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
async function autoCleanupIfEnabled() {
  const pol = loadLocalRetention();
  if (!pol.enabled) return;
  const localDeleted = cleanupLocalGraded(pol.retention_days || 30);
  let minioDeleted = 0;
  try {
    const res = await fetch(MINIO_API + '/admin/cleanup', { method: 'POST', signal: AbortSignal.timeout(1500) });
    if (res.ok) { const j = await res.json(); minioDeleted = j.deleted_count || 0; }
  } catch (e) {}
  const total = Math.max(localDeleted, minioDeleted);
  if (total > 0) toast('🧹 Tự động dọn dẹp ' + total + ' bài tập đã chấm quá hạn (' + pol.retention_days + ' ngày).');
}
function unlockAdmin() {
  document.getElementById('adminGate').style.display = 'none';
  document.getElementById('adminShell').classList.add('active');
  autoCleanupIfEnabled();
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
