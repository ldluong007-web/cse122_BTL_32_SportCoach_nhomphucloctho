"use strict";
/* ================= TRANG: ĐĂNG NHẬP ================= */
PAGES.login={
 html(){
  return '<div class="login">'
  +'<svg class="login-court" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice"><g stroke="#a3e635" stroke-width="2" fill="none"><circle cx="720" cy="450" r="200"/><line x1="720" y1="0" x2="720" y2="900"/><rect x="30" y="250" width="170" height="400" rx="6"/><rect x="1240" y="250" width="170" height="400" rx="6"/><circle cx="720" cy="450" r="8" fill="#a3e635"/></g></svg>'
  +'<div class="login-left">'
  +'<div class="brandline"><div class="brandmark">🏅</div><div><div class="bt">SPORTCOACH</div><div class="bs">Hệ thống GDTC số</div></div></div>'
  +'<h1>DẠY CHUẨN ĐỘNG TÁC,<br><span class="hl">HỌC VUI THỂ CHẤT.</span></h1>'
  +'<p class="lead">Giáo viên dựng giáo án theo tuần, quản lý thư viện video động tác và chấm điểm kỹ thuật. Học sinh ôn tập trực quan, ghi nhật ký và theo dõi thể lực bằng biểu đồ.</p>'
  +'<div class="login-figure"><canvas id="loginCv"></canvas><span class="cap">▶ Mô phỏng động tác: Jumping Jacks — thư viện 12 bài mẫu</span></div>'
  +'</div>'
  +'<div class="login-right">'
  +'<span class="pick">Chọn vai trò để bắt đầu</span>'
  +'<button class="role-card teacher" data-action="login" data-role="teacher"><span class="ric">🧑‍🏫</span><span><b>Giáo viên thể dục</b><span>Trần Minh Đức · Soạn giáo án tuần, quản lý 12 video động tác, chấm 5 bài đang chờ.</span></span><span class="go">→</span></button>'
  +'<button class="role-card student" data-action="login" data-role="student"><span class="ric">🎓</span><span><b>Học sinh</b><span>Nguyễn Thu Hà · Lớp 10A1 · Học tuần 13, ghi nhật ký và xem biểu đồ thể lực 8 tuần.</span></span><span class="go">→</span></button>'
  +'<div class="login-feats"><span>📅 Giáo án tuần</span><span>🎬 Video động tác</span><span>📝 Chấm kỹ thuật</span><span>📔 Nhật ký</span><span>📈 Biểu đồ thể lực</span></div>'
  +'<div class="login-note"><span class="dot"></span> Dữ liệu demo qua mock API · tự lưu trên trình duyệt của bạn</div>'
  +'<div style="margin-top:8px"><a href="index.html" style="color:var(--lime);font-weight:700;font-size:12.5px">← Quay lại Trang chủ</a></div>'
  +'</div></div>';
 },
 mount(){
  const cv=$('#loginCv');
  const p=new Player(cv,'jumpingJacks',{autoplay:true});
  const onR=()=>p.resize();window.addEventListener('resize',onR);
 }
};

/* ================= TRANG: TỔNG QUAN GIÁO VIÊN ================= */
// Trang tổng quan của giáo viên: thống kê, lịch tuần và bài chờ chấm.
PAGES['teacher/home']={
 html(){
  const pub=db.weeks.filter(w=>w.status==='published').length;
  const graded=db.submissions.filter(s=>s.status==='graded').length;
  const last=db.fitness[db.fitness.length-1];
  const pend=db.submissions.filter(s=>s.status==='pending').slice(0,4);
  const drafts=db.weeks.filter(w=>w.status==='draft');
  return '<div class="hero-strip"><span class="hs-date">📅 Hôm nay '+dParts(todayISO()).dow+', '+dParts(todayISO()).day+'/'+dParts(todayISO()).mon.replace('Th','')+'</span>'
  +'<h2>CHÀO THẦY ĐỨC! 👋</h2><p>Lớp 10A1 đang học <b>'+esc((db.weeks.filter(w=>w.status==='published').slice(-1)[0]||{label:'—'}).label)+'</b>. Có '+pendingCount()+' bài kỹ thuật chờ chấm'+(drafts.length?' và '+drafts.length+' giáo án còn ở bản nháp':'')+'.</p></div>'
  +'<div class="stats">'
  +'<div class="stat-card sc-green"><div class="si">📅</div><b>'+pub+'</b><span>Giáo án đã xuất bản</span></div>'
  +'<div class="stat-card sc-blue"><div class="si">🎬</div><b>'+db.videos.length+'</b><span>Video động tác trong thư viện</span></div>'
  +'<div class="stat-card sc-orange"><div class="si">📝</div><b>'+pendingCount()+'</b><span>Bài kỹ thuật chờ chấm</span></div>'
  +'<div class="stat-card sc-gold"><div class="si">🎓</div><b>32</b><span>Học sinh lớp 10A1</span></div>'
  +'</div>'
  +'<div class="dash-grid">'
  +'<div class="card chart-card"><h3>📈 Bật xa trung bình lớp 10A1 (8 tuần)</h3><div class="csub">Đơn vị cm — mục tiêu học kỳ: 190 cm</div><div class="chart-box"><canvas id="dashChart"></canvas></div></div>'
  +'<div>'
  +'<div class="card listcard" style="margin-bottom:18px"><h3>⏳ Chờ chấm gần đây</h3>'
  +(pend.length?pend.map(s=>{const v=vid(s.videoId);return '<button class="quick-row" data-action="goto-grade" data-id="'+s.id+'"><span class="qi" style="background:#fdeee6">📝</span><span><b>'+esc(s.student)+'</b><span>'+esc(v?v.title:'')+' · '+dParts(s.date).day+'/'+dParts(s.date).mon+'</span></span><span class="qa">Chấm →</span></button>';}).join(''):'<div class="empty">🎉 Không còn bài chờ chấm!</div>')
  +'</div>'
  +'<div class="card listcard"><h3>⚡ Thao tác nhanh</h3>'
  +'<a class="quick-row" href="#/teacher/plans"><span class="qi" style="background:#e9f4e2">📅</span><span><b>Soạn giáo án tuần 14</b><span>Bản nháp · 01–06/12</span></span><span class="qa">→</span></a>'
  +'<button class="quick-row" data-action="new-video"><span class="qi" style="background:#e7eefc">🎬</span><span><b>Thêm video động tác mới</b><span>Chọn mẫu chuyển động có sẵn</span></span><span class="qa">→</span></button>'
  +'<a class="quick-row" href="#/teacher/grading"><span class="qi" style="background:#fdf6dd">🏅</span><span><b>Xem '+graded+' bài đã chấm</b><span>Điểm trung bình: '+avgGraded()+'/10</span></span><span class="qa">→</span></a>'
  +'</div></div></div>';
 },
 mount(){const labels=db.fitness.map(f=>f.week);const vals=labels.map((_,i)=>db.classJump[Math.min(i,db.classJump.length-1)]);lineChart($('#dashChart'),labels,vals,{color:HUES[0],goal:190,unit:' cm',height:250});}
};
function avgGraded(){const g=db.submissions.filter(s=>s.status==='graded');if(!g.length)return '—';return (g.reduce((a,s)=>a+gradeTotal(s.scores),0)/g.length).toFixed(1);}

/* ================= TRANG: GIÁO ÁN GIÁO VIÊN ================= */
PAGES['teacher/plans']={
 html(){
  return '<div class="pagehead"><div><span class="kicker">Soạn giảng · Lớp 10A1</span><h2>GIÁO ÁN THEO TUẦN</h2><p class="sub">Mỗi giáo án gồm 3 khối: Khởi động — Vận động chính — Thả lỏng. Xuất bản để học sinh nhìn thấy và ôn tập.</p></div>'
  +'<button class="btn btn-p" data-action="new-week">'+I.plus+' Tạo tuần mới</button></div>'
  +'<div class="weekgrid">'
  +db.weeks.map(w=>'<button class="wcard '+(w.status==='draft'?'draft':'')+'" data-action="open-week" data-id="'+w.id+'">'
   +'<div class="wtop"><h4>'+esc(w.label)+'</h4><span class="chip '+(w.status==='published'?'ok':'warn')+'">'+(w.status==='published'?'● Đã xuất bản':'✎ Bản nháp')+'</span></div>'
   +'<div class="wrange">🗓 '+esc(w.range)+' · '+esc(w.class)+'</div>'
   +'<div class="wtheme">'+esc(w.theme)+'</div>'
   +'<div class="wmeta"><span>🧩 '+weekItemCount(w)+' động tác</span><span>⏱ '+w.blocks.reduce((a,b)=>a+b.mins,0)+' phút</span><span>🎯 '+w.objectives.length+' mục tiêu</span></div>'
   +'</button>').join('')
  +'</div>';
 },
 mount(){}
};
function weekEditorHTML(w){
 const blocks=w.blocks.map(b=>{
  const meta=BLOCK_META[b.type];
  return '<div class="blockbox"><div class="bhead"><span class="bdot" style="background:'+meta.color+'"></span>'+meta.emoji+' '+esc(b.title)+'<span class="btime">'+b.mins+' phút</span></div>'
  +(b.items.length?b.items.map(i=>{const v=vid(i.videoId);const c=v?CATS[v.cat]:{emoji:'❓'};
    return '<div class="itemrow"><span class="iemoji">'+c.emoji+'</span><span><b>'+esc(v?v.title:'(video đã xoá)')+'</b><span>'+esc(i.note||'Không ghi chú')+'</span></span><span class="sets">'+i.sets+' × '+esc(i.reps)+'</span><button class="rm" data-action="rm-item" data-w="'+w.id+'" data-b="'+b.id+'" data-i="'+i.id+'" title="Bỏ động tác">'+I.trash+'</button></div>';}).join('')
   :'<div class="itemrow" style="color:var(--mut);font-size:12.5px">Chưa có động tác nào trong khối này.</div>')
  +'<button class="additem" data-action="add-item" data-w="'+w.id+'" data-b="'+b.id+'">'+I.plus+' Thêm động tác từ thư viện</button></div>';
 }).join('');
 return '<div class="drawer-head"><div><h3>'+esc(w.label)+' — '+esc(w.class)+'</h3><div class="dsub">'+esc(w.range)+' · '+(w.status==='published'?'Đã xuất bản cho học sinh':'Bản nháp, học sinh chưa thấy')+'</div></div><button class="xbtn" data-action="close-drawer">'+I.x+'</button></div>'
 +'<div class="drawer-body">'
 +'<form data-form="week-meta" data-id="'+w.id+'">'
 +'<div class="frow"><div class="field"><label>Tên tuần</label><input name="label" value="'+esc(w.label)+'"></div><div class="field"><label>Thời gian</label><input name="range" value="'+esc(w.range)+'"></div></div>'
 +'<div class="field"><label>Chủ đề</label><input name="theme" value="'+esc(w.theme)+'"></div>'
 +'<div class="field"><label>Mục tiêu bài học (mỗi dòng một mục tiêu)</label><textarea name="objectives">'+esc(w.objectives.join('\n'))+'</textarea></div>'
 +'<button class="btn btn-g btn-sm" type="submit">💾 Lưu thông tin tuần</button>'
 +'</form>'
 +'<div style="margin:20px 0 12px;font-weight:800;font-size:13px;color:var(--mut);text-transform:uppercase;letter-spacing:.08em">Cấu trúc buổi học</div>'
 +blocks
 +'<div style="display:flex;gap:10px;margin-top:18px;flex-wrap:wrap">'
 +'<button class="btn '+(w.status==='published'?'btn-g':'btn-p')+'" data-action="toggle-publish" data-id="'+w.id+'">'+(w.status==='published'?'⬇ Gỡ xuất bản':'🚀 Xuất bản cho học sinh')+'</button>'
 +'<button class="btn btn-d" data-action="del-week" data-id="'+w.id+'">'+I.trash+' Xoá tuần</button>'
 +'</div></div>';
}

/* ================= TRANG THƯ VIỆN (DÙNG CHUNG) ================= */
// Giao diện và bộ lọc thư viện được chia sẻ cho giáo viên và học sinh.
function libPageHTML(role){
 return '<div class="pagehead"><div><span class="kicker">'+(role==='teacher'?'Tư liệu giảng dạy':'Ôn tập động tác')+'</span><h2>THƯ VIỆN VIDEO ĐỘNG TÁC</h2><p class="sub">'+(role==='teacher'?'Mỗi video là một mô phỏng chuyển động chuẩn — thêm, sửa, xoá và gắn vào giáo án.':'Xem mô phỏng động tác chuẩn, tua chậm từng nhịp và luyện theo đúng biên độ.')+'</p></div>'
 +(role==='teacher'?'<button class="btn btn-p" data-action="new-video">'+I.plus+' Thêm video</button>':'')+'</div>'
 +'<div class="toolbar">'
 +'<div class="searchbox">'+I.search+'<input data-input="lib-q" placeholder="Tìm động tác… (vd: squat, bật nhảy)" value="'+esc(ui.lib.q)+'"></div>'
 +'<div class="filters" id="catFilters">'
 +'<button class="fchip'+(ui.lib.cat==='all'?' active':'')+'" data-action="lib-cat" data-cat="all">Tất cả</button>'
 +Object.keys(CATS).map(c=>'<button class="fchip'+(ui.lib.cat===c?' active':'')+'" data-action="lib-cat" data-cat="'+esc(c)+'">'+CATS[c].emoji+' '+esc(c)+'</button>').join('')
 +'</div>'
 +'<select class="sortsel" data-input="lib-sort" aria-label="Sắp xếp">'
 +'<option value="new"'+(ui.lib.sort==='new'?' selected':'')+'>Mới nhất</option>'
 +'<option value="name"'+(ui.lib.sort==='name'?' selected':'')+'>Tên A → Z</option>'
 +'<option value="dur"'+(ui.lib.sort==='dur'?' selected':'')+'>Thời lượng</option>'
 +'<option value="views"'+(ui.lib.sort==='views'?' selected':'')+'>Xem nhiều</option>'
 +'</select></div>'
 +'<div class="vgrid" id="vgrid"></div><div class="empty" id="vempty" style="display:none"><div class="big">🔍</div>Không tìm thấy động tác phù hợp — thử từ khoá khác xem.</div>';
}
function filteredVideos(){
 let arr=db.videos.slice();
 if(ui.lib.cat!=='all')arr=arr.filter(v=>v.cat===ui.lib.cat);
 if(ui.lib.q){const q=ui.lib.q.toLowerCase();arr=arr.filter(v=>v.title.toLowerCase().includes(q)||v.cat.toLowerCase().includes(q)||ANIMS[v.anim].label.toLowerCase().includes(q));}
 if(ui.lib.sort==='name')arr.sort((a,b)=>a.title.localeCompare(b.title,'vi'));
 else if(ui.lib.sort==='dur')arr.sort((a,b)=>a.dur-b.dur);
 else if(ui.lib.sort==='views')arr.sort((a,b)=>b.views-a.views);
 else arr.sort((a,b)=>b.createdAt.localeCompare(a.createdAt));
 return arr;
}
function vgridHTML(role){
 return filteredVideos().map(v=>{
  const c=CATS[v.cat];
  return '<div class="vcard" data-action="open-video" data-id="'+v.id+'" role="button" tabindex="0">'
  +'<div class="vthumb"><canvas data-anim="'+v.anim+'" data-tempo="'+v.tempo+'"></canvas>'
  +'<span class="chip '+LEVELS[v.level]+' lvl">'+esc(v.level)+'</span><span class="dur">▶ '+v.dur+'s</span>'
  +(role==='teacher'?'<span class="vtools"><button class="vtool" data-action="edit-video" data-id="'+v.id+'" title="Sửa">'+I.pencil+'</button><button class="vtool del" data-action="del-video" data-id="'+v.id+'" title="Xoá">'+I.trash+'</button></span>':'')
  +'</div>'
  +'<div class="vbody"><span class="chip '+c.cls+'">'+c.emoji+' '+esc(v.cat)+'</span><h4>'+esc(v.title)+'</h4>'
  +'<div class="vmeta"><span>👁 '+v.views+' lượt xem</span><span>⏱ '+v.tempo+'s/nhịp</span></div></div></div>';
 }).join('');
}
function refreshGrid(){
 const role=db.session.role;
 const g=$('#vgrid');if(!g)return;
 if(hoverP){hoverP.destroy();hoverP=null;hoverCv=null;}
 g.innerHTML=vgridHTML(role);
 $('#vempty').style.display=filteredVideos().length?'none':'block';
 mountThumbs(g);
}
function libMount(){refreshGrid();}
PAGES['teacher/library']={html:()=>libPageHTML('teacher'),mount:libMount};
PAGES['student/library']={html:()=>libPageHTML('student'),mount:libMount};
function videoDrawerHTML(v){
 const role=db.session.role;const c=CATS[v.cat];
 return '<div class="drawer-head"><div><h3>'+esc(v.title)+'</h3><div class="dsub">'+c.emoji+' '+esc(v.cat)+' · '+esc(v.level)+' · '+v.dur+' giây · 👁 '+v.views+'</div></div><button class="xbtn" data-action="close-drawer">'+I.x+'</button></div>'
 +'<div class="drawer-body">'
 +playerHTML('dv')
 +'<div style="margin:16px 0 8px;font-weight:800;font-size:13px;color:var(--mut);text-transform:uppercase;letter-spacing:.08em">Hướng dẫn kỹ thuật</div>'
 +'<ul class="objlist">'+v.steps.map(s=>'<li>'+esc(s)+'</li>').join('')+'</ul>'
 +'<div style="display:flex;gap:10px;margin-top:20px;flex-wrap:wrap">'
 +(role==='teacher'
   ?'<button class="btn btn-g btn-sm" data-action="edit-video" data-id="'+v.id+'">'+I.pencil+' Sửa video</button><button class="btn btn-d btn-sm" data-action="del-video" data-id="'+v.id+'">'+I.trash+' Xoá</button>'
   :'<button class="btn btn-p btn-sm" data-action="log-video" data-id="'+v.id+'">📔 Ghi vào nhật ký luyện tập</button>')
 +'</div></div>';
}

/* ================= TRANG CHẤM ĐIỂM ================= */
function normVN(s){return String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').replace(/Đ/g,'D').toLowerCase().trim();}
function fmtDateVN(iso){if(!iso)return '—';const p=iso.split('-');return p.length===3?p[2]+'/'+p[1]+'/'+p[0]:iso;}
// Giáo viên chọn bài nộp, tìm kiếm theo tên học sinh, môn đang học, lớp, ngày up video và chấm điểm.
PAGES['teacher/grading']={
 html(){
  const g=ui.grade;
  const allSubs=db.submissions.slice().sort((a,b)=>b.date.localeCompare(a.date));
  const byStatus=g.filter==='all'?allSubs:allSubs.filter(s=>s.status===g.filter);
  const subjects=[...new Set(db.submissions.map(s=>vid(s.videoId)?.cat).filter(Boolean))];
  const classes=[...new Set(db.submissions.map(s=>s.className||'10A1'))].sort();
  let list=byStatus;
  if(g.subject!=='all')list=list.filter(s=>(vid(s.videoId)?.cat||'')===g.subject);
  if(g.className!=='all')list=list.filter(s=>(s.className||'10A1')===g.className);
  if(g.date)list=list.filter(s=>s.date===g.date);
  if(g.q){
   const nq=normVN(g.q);
   list=list.filter(s=>{
    const v=vid(s.videoId);
    const hay=normVN([s.student,s.className||'10A1',v?v.cat:'',v?v.title:'',fmtDateVN(s.date),s.date].join(' '));
    return hay.includes(nq);
   });
  }
  if(!g.sel||!list.find(s=>s.id===g.sel))g.sel=list.length?list[0].id:null;
  const sel=list.find(s=>s.id===g.sel);
  const hasFilter=!!(g.q||g.subject!=='all'||g.className!=='all'||g.date);
  return '<div class="pagehead"><div><span class="kicker">Đánh giá học sinh · '+(g.className==='all'?'Tất cả lớp':'Lớp '+esc(g.className))+'</span><h2>CHẤM ĐIỂM KỸ THUẬT</h2><p class="sub">Tìm kiếm học sinh theo tên, môn đang học, lớp, ngày upload video và chấm theo rubric 4 tiêu chí.</p></div>'
  +'<div class="filters"><button class="fchip'+(g.filter==='pending'?' active':'')+'" data-action="grade-filter" data-f="pending">⏳ Chờ chấm ('+pendingCount()+')</button><button class="fchip'+(g.filter==='graded'?' active':'')+'" data-action="grade-filter" data-f="graded">✔ Đã chấm</button><button class="fchip'+(g.filter==='all'?' active':'')+'" data-action="grade-filter" data-f="all">Tất cả</button></div></div>'
  +'<div class="grade-layout">'
  +'<div><div class="searchbox" style="max-width:none;margin-bottom:8px">'+I.search+'<input data-input="grade-q" placeholder="Tìm tên học sinh, môn, lớp, ngày…" value="'+esc(g.q)+'"></div>'
  +'<div class="grade-filters">'
  +'<select data-input="grade-subject" aria-label="Lọc theo môn đang học"><option value="all">Môn: Tất cả</option>'+subjects.map(c=>'<option value="'+esc(c)+'"'+(g.subject===c?' selected':'')+'>'+esc(c)+'</option>').join('')+'</select>'
  +'<select data-input="grade-class" aria-label="Lọc theo lớp"><option value="all">Lớp: Tất cả</option>'+classes.map(c=>'<option value="'+esc(c)+'"'+(g.className===c?' selected':'')+'>Lớp '+esc(c)+'</option>').join('')+'</select>'
  +'<div class="grade-filter-date"><label for="gradeDate">Ngày up:</label><input id="gradeDate" type="date" data-input="grade-date" value="'+esc(g.date)+'"></div>'
  +'</div>'
  +'<div class="grade-meta-bar"><span>Hiển thị '+list.length+' / '+byStatus.length+' bài</span>'+(hasFilter?'<button class="grade-reset-btn" type="button" data-action="grade-reset">✕ Xóa bộ lọc</button>':'')+'</div>'
  +'<div class="qlist" id="qlist">'
  +(list.length?list.map(s=>{const v=vid(s.videoId);const t=s.status==='graded'?gradeTotal(s.scores):null;const cls=s.className||'10A1';
    return '<button class="qitem'+(s.id===g.sel?' sel':'')+'" data-action="grade-sel" data-id="'+s.id+'"><span class="qav">'+esc(initials(s.student))+'</span><span style="min-width:0"><b>'+esc(s.student)+'</b><span>'+esc(v?v.title:'—')+'</span><span>Lớp '+esc(cls)+' · '+esc(v?v.cat:'—')+' · '+fmtDateVN(s.date)+'</span></span><span class="qst chip '+(s.status==='pending'?'warn':gradeLabel(t)[1])+'">'+(s.status==='pending'?'Chờ':t)+'</span></button>';}).join('')
   :'<div class="empty"><div class="big">🗂</div>Không có bài nào phù hợp bộ lọc.</div>')
  +'</div></div>'
  +'<div class="card grade-panel" id="gradePanel">'+(sel?gradePanelHTML(sel):'<div class="empty"><div class="big">👈</div>Chọn một bài bên trái để bắt đầu chấm.</div>')+'</div>'
  +'</div>';
 },
 mount(){const sel=db.submissions.find(s=>s.id===ui.grade.sel);if(sel)mountGradePlayer(sel);}
};
const RUBRIC=[
 ['posture','Tư thế chuẩn bị',30],
 ['range','Biên độ động tác',30],
 ['rhythm','Nhịp độ & phối hợp',20],
 ['finish','Độ chính xác kết thúc',20]
];
function detectDuplicateSubmission(s,allSubs){
 const reasons=[];
 const fn=(s.fileName||'').trim().toLowerCase();
 if(fn){
  const sameFile=allSubs.filter(x=>x.id!==s.id&&(x.fileName||'').trim().toLowerCase()===fn);
  if(sameFile.length){
   const names=sameFile.map(x=>x.student+' ('+(x.className||'10A1')+')').join(', ');
   reasons.push('Trùng tệp video «'+s.fileName+'» với: '+names);
  }
 }
 if(s.fileHash){
  const sameHash=allSubs.filter(x=>x.id!==s.id&&x.fileHash&&x.fileHash===s.fileHash);
  if(sameHash.length){
   const names=sameHash.map(x=>x.student+' ('+(x.className||'10A1')+')').join(', ');
   reasons.push('Trùng mã SHA-256 trên MinIO với bài của: '+names);
  }
 }
 const sameTask=allSubs.filter(x=>x.id!==s.id&&x.student===s.student&&x.videoId===s.videoId&&x.weekId===s.weekId);
 if(sameTask.length)reasons.push('Nộp trùng động tác này '+(sameTask.length+1)+' lần trong cùng tuần.');
 return {isDup:reasons.length>0,reasons};
}
function analyzeSubmission(s,allSubs){
 const v=vid(s.videoId);
 const dup=detectDuplicateSubmission(s,allSubs);
 const dur=v?v.dur:24;
 const tempo=v?v.tempo:1.8;
 const reps=Math.max(1,Math.round(dur/tempo));
 const FLAWS={
  jumpingJacks:['Biên độ vung tay qua đầu ở 3 nhịp cuối chưa chạm hết tầm.','Nhịp tiếp đất đôi lúc hơi nặng gót, cần giữ nhịp 2-2 đều hơn.'],
  squat:['Đùi xuống chưa đạt song song sàn ở một số lần lặp cuối.','Gối có xu hướng hơi chụm vào trong khi đẩy người đứng lên.'],
  lunge:['Bước chân chưa đủ dài, thân trên hơi đổ về trước khi hạ gối.','Chưa giữ ổn định thăng bằng hông ở bên chân không thuận.'],
  highKnees:['Đùi nâng chưa đạt 90° ngang hông khi tăng tốc nửa sau bài.','Tay đánh chưa đồng bộ với nhịp nâng gối ở giây cuối.'],
  armCircles:['Vòng xoay vai chưa mở hết biên độ ra phía sau.','Tốc độ xoay hơi nhanh ở lượt đảo chiều.'],
  pushUp:['Hông hơi võng nhẹ xuống sàn ở 2 lần chống đẩy cuối.','Khuỷu tay mở hơi rộng (>60°), cần khép gần thân hơn.'],
  verticalJump:['Chưa khuỵu gối đủ sâu để lấy đà trước khi bật.','Tiếp đất chưa êm, cần khuỵu gối giảm chấn ngay khi chạm sàn.'],
  torsoTwist:['Xoay thân trên hơi nhanh, chưa giữ căng nhẹ ở điểm cuối mỗi bên.','Hông còn xoay theo thân trên thay vì cố định hướng về trước.']
 };
 const issues=(v&&FLAWS[v.anim])?FLAWS[v.anim].slice():['Cần giữ ổn định tư thế chuẩn bị ở đầu mỗi hiệp.','Chú ý hoàn thành trọn vẹn biên độ động tác.'];
 if(dup.isDup)issues.unshift('⚠️ Vi phạm quy định nộp bài: '+dup.reasons[0]);
 const suggested=dup.isDup
  ?{posture:5,range:5,rhythm:5,finish:4}
  :(s.status==='graded'&&s.scores?Object.assign({},s.scores):{posture:8,range:7.5,rhythm:8,finish:7.5});
 const draftComment=dup.isDup
  ?'Cảnh báo sai quy định nộp bài ('+dup.reasons.join('; ')+'). Em cần tự quay và nộp lại video thực hành cá nhân mới.'
  :'Hoàn thành khoảng '+reps+' lần thực hiện ('+dur+'s). Lưu ý khắc phục: '+issues.join(' ');
 return {reps,dur,tempo,issues,dup,suggested,draftComment};
}
function gradePanelHTML(s){
 const v=vid(s.videoId);const w=week(s.weekId);
 const sc=s.status==='graded'?s.scores:ui.grade.scores;
 const total=gradeTotal(sc);const gl=gradeLabel(total);
 const dup=detectDuplicateSubmission(s,db.submissions);
 return '<div style="display:flex;gap:14px;align-items:center;margin-bottom:16px;flex-wrap:wrap">'
 +'<span class="qav" style="width:46px;height:46px;border-radius:50%;display:grid;place-items:center;font-weight:800;color:#fff;background:linear-gradient(140deg,var(--blue),var(--cyan))">'+esc(initials(s.student))+'</span>'
 +'<div><b style="font-size:16px">'+esc(s.student)+'</b><div style="font-size:12.5px;color:var(--mut)">Lớp '+esc(s.className||'10A1')+' · Môn '+esc(v?v.cat:'—')+' · '+esc(v?v.title:'—')+' · '+esc(w?w.label:'')+' · up '+fmtDateVN(s.date)+'</div>'+(s.fileName?'<div style="font-size:12px;color:var(--green-deep);margin-top:3px">📎 Video nộp: <b>'+esc(s.fileName)+'</b></div>':'')+(s.studentNote?'<div style="font-size:12px;color:var(--mut);margin-top:2px">💬 Ghi chú HS: '+esc(s.studentNote)+'</div>':'')+'</div>'
 +'<span class="chip '+(s.status==='pending'?'warn':'ok')+'" style="margin-left:auto">'+(s.status==='pending'?'⏳ Chờ chấm':'✔ Đã chấm')+'</span></div>'
 +(dup.isDup?'<div class="sup-reply" style="margin-bottom:14px;border-left-color:var(--danger);background:#fff1f2"><b>⚠️ Cảnh báo trùng lặp:</b>'+esc(dup.reasons.join(' · '))+'</div>':'')
 +(s.minioUrl?'<div class="grade-video-wrap"><video src="'+esc(s.minioUrl)+'" controls preload="metadata" style="width:100%;max-height:240px;border-radius:14px;background:#0c2b18"></video></div>':(v?playerHTML('gp'):''))
 +'<div class="rubric">'
 +RUBRIC.map(r=>'<div class="rrow"><div class="rlab"><span>'+r[1]+' <span class="rweight">('+r[2]+'%)</span></span><span class="rval" data-rv="'+r[0]+'">'+sc[r[0]].toFixed(1)+'</span></div>'
  +'<input type="range" min="0" max="10" step="0.5" value="'+sc[r[0]]+'" data-input="rubric" data-k="'+r[0]+'" style="--fill:'+(sc[r[0]]*10)+'%"></div>').join('')
 +'</div>'
 +'<div class="totalbox"><span class="tnum" id="gTotal">'+total.toFixed(1)+'</span><span class="tmax">/ 10<br>điểm quy đổi</span><span class="chip '+gl[1]+'" id="gLabel" style="margin-left:auto;font-size:13px">'+gl[0]+'</span></div>'
 +'<div class="field"><label>Nhận xét của giáo viên</label><textarea id="gComment" placeholder="Chỉ rõ lỗi kỹ thuật và cách khắc phục…">'+esc(s.status==='graded'?s.comment:'')+'</textarea></div>'
 +'<div style="display:flex;gap:10px;flex-wrap:wrap">'
 +'<button class="btn btn-o" data-action="save-grade" data-id="'+s.id+'">🏅 '+(s.status==='graded'?'Cập nhật điểm':'Lưu điểm & gửi học sinh')+'</button>'
 +(s.status==='graded'?'<button class="btn btn-g" data-action="ungrade" data-id="'+s.id+'">↩ Chấm lại</button>':'')
 +'</div>';
}
function mountGradePlayer(s){const v=vid(s.videoId);if(v)mountPlayer('gp',v.anim,{tempo:v.tempo,autoplay:true});}
function updateGradeTotal(){
 const t=gradeTotal(ui.grade.scores);const gl=gradeLabel(t);
 const tn=$('#gTotal');if(tn)tn.textContent=t.toFixed(1);
 const lb=$('#gLabel');if(lb){lb.textContent=gl[0];lb.className='chip '+gl[1];lb.style.marginLeft='auto';lb.style.fontSize='13px';}
}

