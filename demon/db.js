(function (global) {
  'use strict';

  const DB_KEY = 'sportcoach_database_v1';
  const LEGACY_USERS_KEY = 'sportcoach_users';

  function isoOffset(minutesAgo) {
    return new Date(Date.now() - minutesAgo * 60000).toISOString();
  }

  function detectDevice() {
    const ua = navigator.userAgent || '';
    let browser = 'Trình duyệt';
    if (ua.includes('Edg/')) browser = 'Edge';
    else if (ua.includes('Chrome/')) browser = 'Chrome';
    else if (ua.includes('Firefox/')) browser = 'Firefox';
    else if (ua.includes('Safari/')) browser = 'Safari';

    let os = 'Thiết bị';
    if (ua.includes('Windows')) os = 'Windows';
    else if (ua.includes('Mac OS')) os = 'macOS';
    else if (ua.includes('Android')) os = 'Android';
    else if (ua.includes('iPhone') || ua.includes('iPad')) os = 'iOS';
    else if (ua.includes('Linux')) os = 'Linux';

    return browser + ' · ' + os;
  }

  function detectBaseLocation() {
    let tz = 'Asia/Ho_Chi_Minh';
    try {
      tz = Intl.DateTimeFormat().resolvedOptions().timeZone || tz;
    } catch (e) {}
    const lang = navigator.language || 'vi-VN';
    return tz + ' (' + lang + ')';
  }

  function seedDB() {
    return {
      version: 1,
      accounts: [
        {
          id: 'acc_admin',
          username: 'admin@sportcoach.edu.vn',
          name: 'Quản trị viên',
          password: 'admin123',
          role: 'admin',
          unit: 'Hệ thống',
          status: 'active',
          createdAt: isoOffset(43200)
        },
        {
          id: 'acc_teacher',
          username: 'duc.gv@school.edu.vn',
          name: 'Trần Minh Đức',
          password: 'teacher123',
          role: 'teacher',
          unit: 'Tổ Thể chất',
          status: 'active',
          createdAt: isoOffset(40000)
        },
        {
          id: 'acc_student1',
          username: 'thuha.10a1@school.edu.vn',
          name: 'Nguyễn Thu Hà',
          password: 'student123',
          role: 'student',
          unit: '10A1',
          status: 'active',
          createdAt: isoOffset(38000)
        },
        {
          id: 'acc_student2',
          username: 'bao.10a1@school.edu.vn',
          name: 'Lê Quốc Bảo',
          password: 'student123',
          role: 'student',
          unit: '10A1',
          status: 'active',
          createdAt: isoOffset(36000)
        }
      ],
      // Lưu mọi hoạt động đăng nhập (bao gồm cả Quản trị viên)
      loginLogs: [
        {
          id: 'log_in_1',
          accountId: 'acc_admin',
          username: 'admin@sportcoach.edu.vn',
          name: 'Quản trị viên',
          role: 'admin',
          timestamp: isoOffset(180),
          location: detectBaseLocation(),
          device: detectDevice(),
          page: 'admin.html',
          status: 'success'
        },
        {
          id: 'log_in_2',
          accountId: 'acc_teacher',
          username: 'duc.gv@school.edu.vn',
          name: 'Trần Minh Đức',
          role: 'teacher',
          timestamp: isoOffset(95),
          location: detectBaseLocation(),
          device: detectDevice(),
          page: 'login.html',
          status: 'success'
        },
        {
          id: 'log_in_3',
          accountId: 'acc_student1',
          username: 'thuha.10a1@school.edu.vn',
          name: 'Nguyễn Thu Hà',
          role: 'student',
          timestamp: isoOffset(35),
          location: detectBaseLocation(),
          device: detectDevice(),
          page: 'login.html',
          status: 'success'
        }
      ],
      // Chỉ lưu hoạt động sử dụng web của Học sinh và Giáo viên (không lưu Quản trị viên)
      activityLogs: [
        {
          id: 'act_1',
          username: 'duc.gv@school.edu.vn',
          name: 'Trần Minh Đức',
          role: 'teacher',
          action: 'Chấm điểm kỹ thuật',
          detail: 'Chấm bài Squat chuẩn của Nguyễn Thu Hà (8.1/10)',
          page: '#/teacher/grading',
          timestamp: isoOffset(80)
        },
        {
          id: 'act_2',
          username: 'thuha.10a1@school.edu.vn',
          name: 'Nguyễn Thu Hà',
          role: 'student',
          action: 'Ghi nhật ký luyện tập',
          detail: 'Bật nhảy tại chỗ + chống đẩy (25 phút)',
          page: '#/student/diary',
          timestamp: isoOffset(25)
        },
        {
          id: 'act_3',
          username: 'thuha.10a1@school.edu.vn',
          name: 'Nguyễn Thu Hà',
          role: 'student',
          action: 'Hỏi giáo viên',
          detail: 'Chủ đề: Quy định quay & nộp video',
          page: '#/student/supervision',
          timestamp: isoOffset(12)
        }
      ]
    };
  }

  function load() {
    let db = null;
    try {
      const raw = localStorage.getItem(DB_KEY);
      if (raw) db = JSON.parse(raw);
    } catch (e) {}

    if (!db || !Array.isArray(db.accounts)) {
      db = seedDB();
    }
    if (!Array.isArray(db.loginLogs)) db.loginLogs = [];
    if (!Array.isArray(db.activityLogs)) db.activityLogs = [];

    // Đồng bộ từ danh sách đăng ký cũ (sportcoach_users) nếu có
    try {
      const legacy = JSON.parse(localStorage.getItem(LEGACY_USERS_KEY) || '[]');
      let changed = false;
      legacy.forEach((u, i) => {
        if (!u || !u.email) return;
        const exists = db.accounts.some(a => a.username.toLowerCase() === u.email.toLowerCase());
        if (!exists) {
          db.accounts.push({
            id: 'acc_reg_' + i + '_' + Date.now(),
            username: u.email,
            name: u.name || u.email,
            password: u.password || '',
            role: u.role || 'student',
            unit: u.unit || 'Chưa phân lớp',
            status: 'active',
            createdAt: u.createdAt || new Date().toISOString()
          });
          changed = true;
        }
      });
      if (changed) save(db);
    } catch (e) {}

    return db;
  }

  function save(db) {
    try {
      localStorage.setItem(DB_KEY, JSON.stringify(db));
    } catch (e) {}
  }

  function syncLegacyUsers(db) {
    try {
      const nonAdmins = db.accounts
        .filter(a => a.role === 'student' || a.role === 'teacher')
        .map(a => ({
          name: a.name,
          email: a.username,
          role: a.role,
          unit: a.unit || '',
          password: a.password,
          status: a.status || 'active',
          createdAt: a.createdAt
        }));
      localStorage.setItem(LEGACY_USERS_KEY, JSON.stringify(nonAdmins));
    } catch (e) {}
  }

  const SportCoachDB = {
    KEY: DB_KEY,

    load,
    save,

    getAccounts(roleFilter) {
      const db = load();
      if (!roleFilter || roleFilter === 'all') return db.accounts;
      return db.accounts.filter(a => a.role === roleFilter);
    },

    findAccount(username) {
      if (!username) return null;
      const target = String(username).trim().toLowerCase();
      return load().accounts.find(a => a.username.toLowerCase() === target) || null;
    },

    upsertAccount(acc) {
      const db = load();
      const uname = String(acc.username || '').trim();
      if (!uname) return null;
      const idx = db.accounts.findIndex(a => a.username.toLowerCase() === uname.toLowerCase());
      const now = new Date().toISOString();
      if (idx >= 0) {
        db.accounts[idx] = Object.assign({}, db.accounts[idx], acc, { username: uname, updatedAt: now });
      } else {
        db.accounts.unshift({
          id: 'acc_' + Math.random().toString(36).slice(2, 9),
          username: uname,
          name: acc.name || uname,
          password: acc.password || '',
          role: acc.role || 'student',
          unit: acc.unit || 'Chưa phân lớp',
          status: acc.status || 'active',
          createdAt: now,
          updatedAt: now
        });
      }
      save(db);
      syncLegacyUsers(db);
      return this.findAccount(uname);
    },

    updatePassword(username, newPassword) {
      const db = load();
      const target = String(username || '').trim().toLowerCase();
      const idx = db.accounts.findIndex(a => a.username.toLowerCase() === target);
      if (idx < 0) return false;
      db.accounts[idx].password = newPassword;
      db.accounts[idx].updatedAt = new Date().toISOString();
      save(db);
      syncLegacyUsers(db);
      return true;
    },

    setAccountStatus(username, status) {
      const db = load();
      const target = String(username || '').trim().toLowerCase();
      const acc = db.accounts.find(a => a.username.toLowerCase() === target);
      if (!acc) return false;
      acc.status = status;
      acc.updatedAt = new Date().toISOString();
      save(db);
      syncLegacyUsers(db);
      return true;
    },

    deleteAccount(usernameOrId) {
      const db = load();
      const key = String(usernameOrId || '').toLowerCase();
      const before = db.accounts.length;
      db.accounts = db.accounts.filter(a => a.id !== usernameOrId && a.username.toLowerCase() !== key);
      if (db.accounts.length !== before) {
        save(db);
        syncLegacyUsers(db);
        return true;
      }
      return false;
    },

    // Ghi nhận mọi hoạt động đăng nhập (bao gồm cả học sinh, giáo viên và quản trị viên)
    logLogin(entry) {
      const db = load();
      const acc = this.findAccount(entry.username);
      const id = 'log_in_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6);
      const record = {
        id,
        accountId: acc ? acc.id : '',
        username: entry.username || 'unknown',
        name: entry.name || (acc ? acc.name : entry.username || 'Người dùng'),
        role: entry.role || (acc ? acc.role : 'student'),
        timestamp: new Date().toISOString(),
        location: entry.location || detectBaseLocation(),
        device: detectDevice(),
        page: entry.page || location.pathname.split('/').pop() || 'login.html',
        status: entry.status || 'success'
      };
      db.loginLogs.unshift(record);
      if (db.loginLogs.length > 300) db.loginLogs.length = 300;
      save(db);

      // Cập nhật tọa độ chính xác nếu trình duyệt đã cấp quyền vị trí (không làm gián đoạn luồng đăng nhập)
      if (navigator.geolocation && navigator.permissions) {
        try {
          navigator.permissions.query({ name: 'geolocation' }).then(res => {
            if (res.state === 'granted') {
              navigator.geolocation.getCurrentPosition(pos => {
                const latest = load();
                const target = latest.loginLogs.find(l => l.id === id);
                if (target) {
                  target.location = pos.coords.latitude.toFixed(4) + ', ' + pos.coords.longitude.toFixed(4) + ' · ' + detectBaseLocation();
                  save(latest);
                }
              }, () => {}, { timeout: 2000 });
            }
          }).catch(() => {});
        } catch (e) {}
      }
      return record;
    },

    // Chỉ lưu hoạt động sử dụng web của Học sinh và Giáo viên (bỏ qua Quản trị viên)
    logActivity(entry) {
      if (!entry || (entry.role !== 'student' && entry.role !== 'teacher')) {
        return null;
      }
      const db = load();
      const record = {
        id: 'act_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
        username: entry.username || '',
        name: entry.name || (entry.role === 'teacher' ? 'Giáo viên' : 'Học sinh'),
        role: entry.role,
        action: entry.action || 'Thao tác trên web',
        detail: entry.detail || '',
        page: entry.page || location.hash || '#/home',
        timestamp: new Date().toISOString()
      };
      db.activityLogs.unshift(record);
      if (db.activityLogs.length > 500) db.activityLogs.length = 500;
      save(db);
      return record;
    },

    getLoginLogs(roleFilter) {
      const logs = load().loginLogs;
      if (!roleFilter || roleFilter === 'all') return logs;
      return logs.filter(l => l.role === roleFilter);
    },

    getActivityLogs(roleFilter) {
      const logs = load().activityLogs.filter(l => l.role === 'student' || l.role === 'teacher');
      if (!roleFilter || roleFilter === 'all') return logs;
      return logs.filter(l => l.role === roleFilter);
    },

    exportJSON() {
      return JSON.stringify(load(), null, 2);
    }
  };

  global.SportCoachDB = SportCoachDB;
})(window);
