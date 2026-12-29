/**
 * SportCoach — S-01 Student Dashboard
 * Đọc dữ liệu đã được ứng dụng SportCoach lưu tại localStorage,
 * không tạo một bộ dữ liệu học sinh/tiến độ riêng.
 */
(() => {
  'use strict';

  const DB_KEY = 'sportcoach_db_v1';
  const READ_KEY_PREFIX = 'sportcoach_student_notice_read_v1:';
  const PUBLISHED_KEY_PREFIX = 'sportcoach_student_published_weeks_v1:';
  const root = document.getElementById('studentDashboard');

  if (!root) return;

  const escapeHTML = (value) => String(value ?? '').replace(/[&<>"']/g, (char) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  })[char]);

  const asArray = (value) => Array.isArray(value) ? value : [];

  const formatDate = (value) => {
    if (!value) return 'Chưa có ngày';

    const date = new Date(`${value}T00:00:00`);

    if (Number.isNaN(date.getTime())) return 'Chưa có ngày';

    return new Intl.DateTimeFormat('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    }).format(date);
  };

  // Đọc dữ liệu SportCoach từ localStorage
  const getDatabase = () => {
    try {
      const raw = localStorage.getItem(DB_KEY);

      if (!raw) return null;

      const data = JSON.parse(raw);

      if (!data || data.v !== 1) return null;

      return data;
    } catch (error) {
      console.error('[S-01] Không đọc được dữ liệu SportCoach:', error);
      return null;
    }
  };

  // Lấy hồ sơ học sinh
  const getStudent = (db) => {
    const student = db?.users?.student;

    return student && typeof student === 'object'
      ? student
      : null;
  };

  // Lấy các giáo án đã được xuất bản
  const getPublishedWeeks = (db) => asArray(db.weeks)
    .filter((week) => week && week.status === 'published')
    .slice()
    .sort((a, b) =>
      String(a.id || '').localeCompare(
        String(b.id || ''),
        'vi',
        { numeric: true }
      )
    );

  // Tính số động tác và tiến độ hoàn thành
  const getWeekCounts = (week, progress) => {
    let total = 0;
    let done = 0;

    asArray(week.blocks).forEach((block) => {
      asArray(block.items).forEach((item) => {
        total += 1;

        if (progress?.[`${week.id}:${item.id}`]) {
          done += 1;
        }
      });
    });

    return {
      total,
      done,
      percent: total
        ? Math.round(done / total * 100)
        : 0
    };
  };

  // Thống kê nhật ký luyện tập
  const getDiaryStats = (db) => {
    const entries = asArray(db.diary);

    return {
      sessions: entries.length,

      minutes: entries.reduce((sum, entry) => {
        const minutes = Number(entry.minutes);

        return sum + (
          Number.isFinite(minutes) && minutes > 0
            ? minutes
            : 0
        );
      }, 0)
    };
  };

  // Phát hiện giáo án vừa được xuất bản
const getNewlyPublishedWeeks = (studentName, publishedWeeks) => {
  const key = PUBLISHED_KEY_PREFIX + studentName;

  const currentIds = publishedWeeks.map((week) => String(week.id));

  let previousIds;

  try {
    const raw = localStorage.getItem(key);

    // Lần đầu mở Dashboard: ghi nhận dữ liệu hiện có,
    // không thông báo nhầm các giáo án cũ là giáo án mới.
    if (raw === null) {
      localStorage.setItem(key, JSON.stringify(currentIds));
      return [];
    }

    const parsed = JSON.parse(raw);

    if (!Array.isArray(parsed)) {
      localStorage.setItem(key, JSON.stringify(currentIds));
      return [];
    }

    previousIds = parsed.map(String);
  } catch (error) {
    console.warn(
      '[S-01] Không đọc được danh sách giáo án đã ghi nhận:',
      error
    );
    return [];
  }

  const previousSet = new Set(previousIds);

  const newWeeks = publishedWeeks.filter(
    (week) => !previousSet.has(String(week.id))
  );

  try {
    localStorage.setItem(key, JSON.stringify(currentIds));
  } catch (error) {
    console.warn(
      '[S-01] Không lưu được danh sách giáo án đã ghi nhận:',
      error
    );
  }

  return newWeeks;
};
  // Tạo danh sách thông báo
  const makeNotifications = (db, studentName, publishedWeeks) => {
    const notices = [];

    // Thông báo khi giáo viên trả lời câu hỏi
    asArray(db.questions)
      .filter((question) =>
        question.student === studentName &&
        question.status === 'answered' &&
        String(question.reply || '').trim()
      )
      .forEach((question) => {
        notices.push({
          id: `question:${question.id}`,
          type: 'question',
          icon: '💬',
          title: 'Giáo viên đã trả lời câu hỏi',
          detail:
            question.topic ||
            question.question ||
            'Bạn có phản hồi mới từ giáo viên.',
          date: question.replyDate || question.date || '',
          route: '../demon/index.html#/student/supervision'
        });
      });

    // Thông báo khi bài tập được chấm
    asArray(db.submissions)
      .filter((submission) =>
        submission.student === studentName &&
        submission.status === 'graded'
      )
      .forEach((submission) => {
        notices.push({
          id: `submission:${submission.id}`,
          type: 'submission',
          icon: '🎯',
          title: 'Bài tập của bạn đã được chấm',
          detail:
            submission.comment ||
            'Giáo viên đã hoàn tất đánh giá bài nộp.',
          date: submission.date || '',
          route: '../demon/index.html#/student/supervision'
        });
      });

    // Thông báo những giáo án thực sự mới được xuất bản
const newWeeks = getNewlyPublishedWeeks(
  studentName,
  publishedWeeks
);

newWeeks.forEach((newWeek) => {
  notices.push({
    id: `week:${newWeek.id}`,
    type: 'week',
    icon: '📚',
    title: 'Giáo án mới đã được xuất bản',
    detail:
      `${newWeek.label || 'Giáo án'}` +
      `${newWeek.theme ? ` · ${newWeek.theme}` : ''}`,
    date: '',
    route: '../demon/index.html#/student/home'
  });
});

    return notices.sort((a, b) => {
      if (!a.date && !b.date) return 0;
      if (!a.date) return 1;
      if (!b.date) return -1;

      return String(b.date).localeCompare(String(a.date));
    });
  };

  // Lấy danh sách thông báo đã đọc
  const getReadIds = (studentName) => {
    try {
      const raw = localStorage.getItem(
        READ_KEY_PREFIX + studentName
      );

      const parsed = raw ? JSON.parse(raw) : [];

      return new Set(
        Array.isArray(parsed) ? parsed : []
      );
    } catch {
      return new Set();
    }
  };

  // Lưu trạng thái thông báo đã đọc
  const saveReadIds = (studentName, readIds) => {
    try {
      localStorage.setItem(
        READ_KEY_PREFIX + studentName,
        JSON.stringify([...readIds])
      );
    } catch (error) {
      console.warn(
        '[S-01] Không lưu được trạng thái thông báo:',
        error
      );
    }
  };

  // Hiển thị lịch tập và nội dung giáo án
  const renderSchedule = (week, progress, videos) => {
    if (!week) {
      return `
        <div class="empty">
          Hiện chưa có giáo án nào được xuất bản.
        </div>
      `;
    }

    const blocks = asArray(week.blocks);

    if (!blocks.length) {
      return `
        <div class="empty">
          Giáo án này chưa có nội dung tập.
        </div>
      `;
    }

    const blockIcons = {
      warm: '🌤️',
      main: '💪',
      cool: '🧘'
    };

    const rows = blocks.map((block) => {
      const items = asArray(block.items);

      const done = items.filter((item) =>
        progress?.[`${week.id}:${item.id}`]
      ).length;

      const itemText = items.length
        ? items.map((item) => {
            const isDone = Boolean(
              progress?.[`${week.id}:${item.id}`]
            );

            const video = asArray(videos).find(
              (entry) => entry.id === item.videoId
            );

            const itemName =
              item.title ||
              item.name ||
              video?.title ||
              item.videoId ||
              'Động tác';

            return `
              <li class="${isDone ? 'is-done' : ''}">
                <span class="task-check" aria-hidden="true">
                  ${isDone ? '✓' : '○'}
                </span>

                <span>${escapeHTML(itemName)}</span>

                <small>
                  ${escapeHTML(
                    item.sets ? `${item.sets} hiệp` : ''
                  )}
                  ${item.reps
                    ? ` · ${escapeHTML(item.reps)}`
                    : ''}
                </small>
              </li>
            `;
          }).join('')
        : `
          <li>
            <span class="muted">
              Chưa có động tác trong phần này.
            </span>
          </li>
        `;

      return `
        <section class="plan-block">

          <div class="plan-icon" aria-hidden="true">
            ${blockIcons[block.type] || '🏃'}
          </div>

          <div class="plan-content">
            <b>${escapeHTML(block.title || 'Nội dung tập')}</b>

            <small>
              ${items.length} động tác · ${done} hoàn thành
            </small>

            <ul class="task-list">
              ${itemText}
            </ul>
          </div>

          <span class="mins">
            ${
              Number(block.mins) > 0
                ? `${Number(block.mins)} phút`
                : ''
            }
          </span>

        </section>
      `;
    }).join('');

    const counts = getWeekCounts(week, progress);

    return `
      <div class="section-head week-summary">

        <div>
          <strong>
            ${escapeHTML(week.label || 'Giáo án hiện tại')}
          </strong>

          <div class="muted">
            ${escapeHTML(week.range || '')}
            ${week.theme ? `· ${escapeHTML(week.theme)}` : ''}
          </div>
        </div>

        <span class="profile-chip">
          ${counts.done}/${counts.total} động tác
        </span>

      </div>

      <div
        class="progressbar"
        role="progressbar"
        aria-valuemin="0"
        aria-valuemax="100"
        aria-valuenow="${counts.percent}"
        aria-label="Tiến độ giáo án"
      >
        <i style="width:${counts.percent}%"></i>
      </div>

      <p class="progress-note">
        ${counts.percent}% nội dung đã hoàn thành
      </p>

      <div class="plan-blocks">
        ${rows}
      </div>
    `;
  };

  // Hiển thị thông báo
  const renderNotifications = (notices, readIds) => {
    if (!notices.length) {
      return `
        <div class="empty">
          Chưa có thông báo dành cho bạn.
        </div>
      `;
    }

    return notices.map((notice) => {
      const isRead = readIds.has(notice.id);

      return `
        <a
          class="notice ${isRead ? '' : 'unread'}"
          href="${escapeHTML(notice.route)}"
          data-notice-id="${escapeHTML(notice.id)}"
          aria-label="${
            escapeHTML(notice.title)
          }${isRead ? ', đã đọc' : ', chưa đọc'}"
        >

          <span class="notice-mark" aria-hidden="true">
            ${isRead ? '✓' : notice.icon}
          </span>

          <span class="notice-copy">

            <b>${escapeHTML(notice.title)}</b>

            <p>${escapeHTML(notice.detail)}</p>

            <time>
              ${
                notice.date
                  ? formatDate(notice.date)
                  : 'Thông báo hệ thống'
              }
            </time>

          </span>

          ${
            isRead
              ? ''
              : '<span class="notice-new">Mới</span>'
          }

        </a>
      `;
    }).join('');
  };

  // Render toàn bộ Dashboard
  const render = () => {
    const db = getDatabase();

    if (!db) {
      root.innerHTML = `
        <div class="alert" role="alert">

          <strong>
            Chưa tìm thấy dữ liệu SportCoach.
          </strong>

          <p>
            Hãy mở ứng dụng chính tại
            <a
              class="text-link"
              href="../demon/index.html"
            >
              Trang SportCoach
            </a>
            trên cùng máy chủ/trình duyệt và đăng nhập
            hoặc khởi tạo dữ liệu trước.

            Sau đó tải lại trang Dashboard này.
          </p>

        </div>
      `;

      return;
    }

    const student = getStudent(db);

    if (!student) {
      root.innerHTML = `
        <div class="alert" role="alert">
          Không tìm thấy hồ sơ học sinh trong dữ liệu SportCoach.
        </div>
      `;

      return;
    }

    const studentName = String(
      student.name || 'Học sinh'
    );

    const weeks = getPublishedWeeks(db);

    const week = weeks[weeks.length - 1] || null;

    const progress =
      db.progress && typeof db.progress === 'object'
        ? db.progress
        : {};

    const counts = week
      ? getWeekCounts(week, progress)
      : {
          total: 0,
          done: 0,
          percent: 0
        };

    // Tính tiến độ trên tất cả giáo án đã xuất bản
    const allWeekCounts = weeks.reduce((sum, item) => {
      const itemCounts = getWeekCounts(item, progress);

      sum.total += itemCounts.total;
      sum.done += itemCounts.done;

      return sum;
    }, {
      total: 0,
      done: 0
    });

    const diaryStats = getDiaryStats(db);

    const notices = makeNotifications(
      db,
      studentName,
      weeks
    );

    const readIds = getReadIds(studentName);

    const unreadCount = notices.filter(
      (notice) => !readIds.has(notice.id)
    ).length;

    const profileLabel = [
      student.className,
      student.school
    ].filter(Boolean).join(' · ');

    const objectives = asArray(week?.objectives);

    const objectiveMarkup = objectives.length
      ? `
        <ul class="objective-list">
          ${
            objectives.map((objective) =>
              `<li>${escapeHTML(objective)}</li>`
            ).join('')
          }
        </ul>
      `
      : `
        <p class="muted">
          Giáo án hiện tại chưa có mục tiêu được mô tả.
        </p>
      `;

    root.innerHTML = `
      <section class="heading">

        <div>
          <span class="eyebrow">
            KHU VỰC HỌC SINH
          </span>

          <h1>
            Xin chào, ${escapeHTML(studentName)}!
          </h1>

          <p>
            ${escapeHTML(
              profileLabel ||
              'Chào mừng bạn quay lại SportCoach.'
            )}
          </p>
        </div>

        <div class="profile-chip">
          ${escapeHTML(student.title || 'Học sinh')}
        </div>

      </section>

      <section
        class="card hero"
        aria-labelledby="dashboardWelcome"
      >

        <span class="eyebrow">
          TIẾP TỤC HÀNH TRÌNH
        </span>

        <h2 id="dashboardWelcome">
          ${escapeHTML(
            week?.label || 'Sẵn sàng luyện tập?'
          )}
        </h2>

        <p>
          ${escapeHTML(
            week?.theme ||
            'Theo dõi bài học, ghi lại quá trình luyện tập và xem phản hồi từ giáo viên.'
          )}
        </p>

        <div class="hero-meta">

          <span class="pill">
            ${counts.done}/${counts.total} động tác hoàn thành
          </span>

          <span class="pill">
            ${counts.percent}% tiến độ giáo án
          </span>

          ${
            week?.range
              ? `<span class="pill">${escapeHTML(week.range)}</span>`
              : ''
          }

        </div>

      </section>

      <div class="grid" style="margin-top:18px">

        <div class="column">

          <!-- Khu vực lịch tập -->
          <section
            class="card"
            aria-labelledby="scheduleTitle"
          >

            <div class="section-head">

              <h2 id="scheduleTitle">
                🗓️ Lịch tập và giáo án
              </h2>

              <a
                class="text-link"
                href="../demon/index.html#/student/home"
              >
                Xem toàn bộ bài học →
              </a>

            </div>

            ${renderSchedule(week, progress, db.videos)}

            <div class="objective-wrap">

              <h3>Mục tiêu giáo án</h3>

              ${objectiveMarkup}

            </div>

          </section>

          <!-- Khu vực tiến độ tổng quan -->
          <section
            class="card"
            style="margin-top:18px"
            aria-labelledby="progressTitle"
          >

            <div class="section-head">

              <h2 id="progressTitle">
                📈 Tiến độ tất cả giáo án đã xuất bản
              </h2>

              <a
                class="text-link"
                href="../demon/index.html#/student/progress"
              >
                Chi tiết →
              </a>

            </div>

            <div class="stats">

              <div class="stat">
                <strong>
                  ${allWeekCounts.total}
                </strong>

                <span>
                  Động tác trong giáo án đã xuất bản
                </span>
              </div>

              <div class="stat">
                <strong>
                  ${allWeekCounts.done}
                </strong>

                <span>
                  Động tác đã hoàn thành
                </span>
              </div>

              <div class="stat">
                <strong>
                  ${diaryStats.sessions}
                </strong>

                <span>
                  Buổi tập đã ghi nhật ký
                </span>
              </div>

            </div>

            <div
              class="progressbar"
              role="progressbar"
              aria-valuemin="0"
              aria-valuemax="100"
              aria-valuenow="${
                allWeekCounts.total
                  ? Math.round(
                      allWeekCounts.done /
                      allWeekCounts.total * 100
                    )
                  : 0
              }"
              aria-label="Tổng tiến độ các giáo án đã xuất bản"
            >
              <i
                style="width:${
                  allWeekCounts.total
                    ? Math.round(
                        allWeekCounts.done /
                        allWeekCounts.total * 100
                      )
                    : 0
                }%"
              ></i>
            </div>

            <p class="progress-note">

              ${
                allWeekCounts.total
                  ? Math.round(
                      allWeekCounts.done /
                      allWeekCounts.total * 100
                    )
                  : 0
              }% động tác đã hoàn thành trên các giáo án đã xuất bản.

              Tổng thời gian nhật ký:
              <strong>${diaryStats.minutes} phút</strong>.

            </p>

          </section>

        </div>

        <aside class="column">

          <!-- Khu vực lối tắt -->
          <section
            class="card"
            aria-labelledby="shortcutTitle"
          >

            <h2 id="shortcutTitle">
              ⚡ Lối tắt
            </h2>

            <div class="shortcut-list">

              <a
                class="shortcut"
                href="../demon/index.html#/student/library"
              >

                <span class="shortcut-icon">📚</span>

                <span>
                  <b>Bài học</b>
                  <small>Thư viện động tác</small>
                </span>

                <span class="arrow">→</span>

              </a>

              <a
                class="shortcut"
                href="../demon/index.html#/student/diary"
              >

                <span class="shortcut-icon">📔</span>

                <span>
                  <b>Nhật ký luyện tập</b>

                  <small>
                    ${diaryStats.sessions} buổi đã ghi ·
                    ${diaryStats.minutes} phút
                  </small>
                </span>

                <span class="arrow">→</span>

              </a>

              <a
                class="shortcut"
                href="../demon/index.html#/student/progress"
              >

                <span class="shortcut-icon">📊</span>

                <span>
                  <b>Tiến độ thể lực</b>
                  <small>Theo dõi kết quả luyện tập</small>
                </span>

                <span class="arrow">→</span>

              </a>

              <a
                class="shortcut"
                href="../demon/index.html#/student/supervision"
              >

                <span class="shortcut-icon">🎬</span>

                <span>
                  <b>Giám sát và kiểm tra</b>
                  <small>Bài nộp và trao đổi với giáo viên</small>
                </span>

                <span class="arrow">→</span>

              </a>

            </div>

          </section>

          <!-- Khu vực thông báo -->
          <section
            class="card"
            style="margin-top:18px"
            aria-labelledby="noticeTitle"
          >

            <div class="section-head">

              <h2 id="noticeTitle">
                🔔 Thông báo
              </h2>

              <span
                class="profile-chip"
                aria-live="polite"
                data-unread-count
              >
              ${unreadCount} chưa đọc
              </span>

            </div>

            <div class="notice-list">
              ${renderNotifications(notices, readIds)}
            </div>

            ${
              notices.length
                ? `
                  <button
                    class="btn mark-all"
                    type="button"
                    data-action="mark-all-read"
                  >
                    Đánh dấu tất cả đã đọc
                  </button>
                `
                : ''
            }

          </section>

        </aside>

      </div>
    `;
            
        // Đánh dấu thông báo là đã đọc khi người dùng nhấn vào
    root.querySelectorAll('[data-notice-id]').forEach((link) => {
      link.addEventListener('click', () => {
        const id = link.getAttribute('data-notice-id');

        if (!id) return;

        const current = getReadIds(studentName);

        if (current.has(id)) return;

        current.add(id);
        saveReadIds(studentName, current);

        link.classList.remove('unread');

        link.setAttribute(
          'aria-label',
          `${link.querySelector('.notice-copy b')?.textContent || 'Thông báo'}, đã đọc`
        );
        const mark = link.querySelector('.notice-mark');

        if (mark) {
          mark.textContent = '✓';
        }

        link.querySelector('.notice-new')?.remove();

        // Cập nhật số thông báo chưa đọc
        const unreadBadge = root.querySelector('[data-unread-count]');

        if (unreadBadge) {
          const match = unreadBadge.textContent.match(/\d+/);
          const unread = match ? Number(match[0]) : 0;

          unreadBadge.textContent = `${Math.max(0, unread - 1)} chưa đọc`;
        }
      });
    });
    // Đánh dấu tất cả thông báo đã đọc
    const markAllButton = root.querySelector(
      '[data-action="mark-all-read"]'
    );

    if (markAllButton) {
      markAllButton.addEventListener('click', () => {
        const allRead = getReadIds(studentName);

        notices.forEach((notice) => {
          allRead.add(notice.id);
        });

        saveReadIds(studentName, allRead);

        render();
      });
    }
  };

  // Đồng bộ khi trang SportCoach ở tab khác cập nhật localStorage
  window.addEventListener('storage', (event) => {
    if (event.key === DB_KEY) {
      render();
    }
  });

  // Khởi chạy Dashboard
  render();

})();