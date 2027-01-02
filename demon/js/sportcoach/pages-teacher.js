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
  const pubWeeks=db.weeks.filter(w=>w.status==='published');
  const drafts=db.weeks.filter(w=>w.status==='draft');
  const graded=db.submissions.filter(s=>s.status==='graded').length;
  const pend=db.submissions.filter(s=>s.status==='pending');
  const pendPreview=pend.slice(0,5);
  const activeWeek=pubWeeks.slice(-1)[0]||null;
  const dp=dParts(todayISO());
  return '<div class="pagehead"><div><h2>TỔNG QUAN GIẢNG DẠY</h2><p class="sub">Hôm nay '+dp.dow+', '+dp.day+'/'+dp.mon.replace('Th','')+' · '+(activeWeek?'Đang giảng dạy <b>'+esc(activeWeek.label)+'</b> ('+esc(activeWeek.class)+')':'Chưa có giáo án xuất bản')+'.</p></div>'
  +'<div style="display:flex;gap:8px;flex-wrap:wrap"><a class="btn btn-o" href="#/teacher/grading">📝 Chấm bài ('+pend.length+')</a><button type="button" class="btn btn-p" data-action="new-video">'+I.plus+' Thêm video</button></div></div>'
  +'<div class="t-dash-strip">'
  +'<div class="t-dash-cell"><b style="color:'+(pend.length?'var(--orange-deep)':'var(--ok)')+'">'+pend.length+'</b><span>Bài kỹ thuật chờ chấm</span></div>'
  +'<div class="t-dash-cell"><b>'+pubWeeks.length+' / '+db.weeks.length+'</b><span>Giáo án đã xuất bản</span></div>'
  +'<div class="t-dash-cell"><b>'+db.videos.length+'</b><span>Video trong thư viện</span></div>'
  +'<div class="t-dash-cell"><b>'+graded+'</b><span>Bài đã chấm (TB '+avgGraded()+'/10)</span></div>'
  +'</div>'
  +'<div class="dash-grid">'
  +'<div>'
  +'<div class="card listcard" style="margin-bottom:18px"><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:12px"><h3 style="margin:0">⏳ Chờ chấm gần đây ('+pend.length+')</h3>'+(pend.length?'<a href="#/teacher/grading" style="font-size:12px;font-weight:800;color:var(--green)">Xem tất cả →</a>':'')+'</div>'
  +(pendPreview.length?pendPreview.map(s=>{const v=vid(s.videoId);return '<button type="button" class="quick-row" data-action="goto-grade" data-id="'+s.id+'"><span><b>'+esc(s.student)+' · '+esc(s.className||'10A1')+'</b><span>'+esc(v?v.title:'—')+' · '+dParts(s.date).day+'/'+dParts(s.date).mon+'</span></span><span class="qa">Chấm →</span></button>';}).join(''):'<div class="empty">🎉 Không còn bài chờ chấm!</div>')
  +'</div>'
  +'<div class="card chart-card"><h3>📈 Bật xa trung bình lớp 10A1 (8 tuần)</h3><div class="csub">Đơn vị cm — mục tiêu học kỳ: 190 cm</div><div class="chart-box"><canvas id="dashChart"></canvas></div></div>'
  +'</div>'
  +'<div>'
  +'<div class="card listcard" style="margin-bottom:18px"><h3>📅 Giáo án theo tuần</h3>'
  +(drafts.length?drafts.map(w=>'<button type="button" class="quick-row" data-action="open-week" data-id="'+w.id+'"><span><b>'+esc(w.label)+' ('+esc(w.class)+') · Bản nháp</b><span>'+esc(w.range)+' · '+weekItemCount(w)+' động tác</span></span><span class="qa">Soạn →</span></button>').join(''):'')
  +(activeWeek?'<button type="button" class="quick-row" data-action="open-week" data-id="'+activeWeek.id+'"><span><b>'+esc(activeWeek.label)+' ('+esc(activeWeek.class)+') · Đang dạy</b><span>'+esc(activeWeek.theme)+'</span></span><span class="qa">Mở →</span></button>':'')
  +'<a class="quick-row" href="#/teacher/plans"><span><b>Quản lý toàn bộ '+db.weeks.length+' tuần học</b><span>Xuất bản, chỉnh sửa khối vận động</span></span><span class="qa">→</span></a>'
  +'</div>'
  +'<div class="card listcard"><h3>⚡ Lối tắt giảng dạy</h3>'
  +'<a class="quick-row" href="#/teacher/library"><span><b>Thư viện động tác</b><span>Nhóm theo môn hoặc lớp đang học</span></span><span class="qa">→</span></a>'
  +'<a class="quick-row" href="#/teacher/tournaments"><span><b>Giải đấu &amp; Sự kiện</b><span>'+liveTournamentsCount()+' sự kiện đang diễn ra</span></span><span class="qa">→</span></a>'
  +'</div></div></div>';
 },
 mount(){const labels=db.fitness.map(f=>f.week);const vals=labels.map((_,i)=>db.classJump[Math.min(i,db.classJump.length-1)]);lineChart($('#dashChart'),labels,vals,{color:HUES[0],goal:190,unit:' cm',height:240});}
};
function avgGraded(){const g=db.submissions.filter(s=>s.status==='graded');if(!g.length)return '—';return (g.reduce((a,s)=>a+gradeTotal(s.scores),0)/g.length).toFixed(1);}

/* ================= TRANG: GIÁO ÁN GIÁO VIÊN ================= */
PAGES['teacher/plans']={
 html(){
  const st=ui.plans.status||'all';
  const weeks=db.weeks.filter(w=>st==='all'||w.status===st);
  const pubC=db.weeks.filter(w=>w.status==='published').length;
  const draftC=db.weeks.filter(w=>w.status==='draft').length;
  const archC=db.weeks.filter(w=>w.status==='archived').length;
  const cancC=db.weeks.filter(w=>w.status==='cancelled').length;
  return '<div class="pagehead"><div><h2>GIÁO ÁN THEO TUẦN <span class="lib-count-pill">'+weeks.length+' tuần</span></h2><p class="sub">Mỗi giáo án gồm 3 khối: Khởi động — Vận động chính — Thả lỏng. Bấm vào thẻ tuần để soạn, xuất bản hoặc lưu trữ.</p></div>'
  +'<button type="button" class="btn btn-p" data-action="new-week">'+I.plus+' Tạo tuần mới</button></div>'
  +'<div class="plan-toolbar">'
  +'<div class="filters">'
  +'<button type="button" class="fchip'+(st==='all'?' active':'')+'" data-action="plan-filter" data-f="all">Tất cả ('+db.weeks.length+')</button>'
  +'<button type="button" class="fchip'+(st==='published'?' active':'')+'" data-action="plan-filter" data-f="published">Đã xuất bản ('+pubC+')</button>'
  +'<button type="button" class="fchip'+(st==='draft'?' active':'')+'" data-action="plan-filter" data-f="draft">Bản nháp ('+draftC+')</button>'
  +'<button type="button" class="fchip'+(st==='archived'?' active':'')+'" data-action="plan-filter" data-f="archived">Lưu trữ ('+archC+')</button>'
  +'<button type="button" class="fchip'+(st==='cancelled'?' active':'')+'" data-action="plan-filter" data-f="cancelled">Đã hủy ('+cancC+')</button>'
  +'</div>'
  +'</div>'
  +(weeks.length?'<div class="weekgrid">'
  +weeks.map(w=>{const stMap={published:['ok','● Đã xuất bản'],draft:['warn','✎ Bản nháp'],archived:['mut','📦 Đã lưu trữ'],cancelled:['danger','⛔ Đã hủy']};const stInfo=stMap[w.status]||stMap.draft;return '<button type="button" class="wcard '+(w.status!=='published'?'draft':'')+'" data-action="open-week" data-id="'+w.id+'">'
   +'<div class="wtop"><h4>'+esc(w.label)+'</h4><span class="chip '+stInfo[0]+'">'+stInfo[1]+'</span></div>'
   +'<div class="wrange">🗓 '+esc(w.range)+' · Lớp '+esc(w.class)+'</div>'
   +'<div class="wtheme">'+esc(w.theme)+'</div>'
   +'<div class="wmeta"><span>🧩 '+weekItemCount(w)+' động tác</span><span>⏱ '+w.blocks.reduce((a,b)=>a+b.mins,0)+' phút</span><span>🎯 '+w.objectives.length+' mục tiêu</span></div>'
   +'</button>';}).join('')
  +'</div>':'<div class="empty"><div class="big">📅</div>Không có giáo án nào ở trạng thái này.</div>');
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
 +'<button class="btn btn-g" data-action="set-week-status" data-st="archived" data-id="'+w.id+'">📦 Lưu trữ</button>'
 +'<button class="btn btn-g" data-action="set-week-status" data-st="cancelled" data-id="'+w.id+'">⛔ Hủy tuần</button>'
 +'<button class="btn btn-d" data-action="del-week" data-id="'+w.id+'">'+I.trash+' Xoá tuần</button>'
 +'</div></div>';
}

/* ================= TRANG THƯ VIỆN (DÙNG CHUNG) ================= */
// Giao diện và bộ lọc thư viện được chia sẻ cho giáo viên và học sinh.
function libPageHTML(role){
 const grp=ui.lib.group||'cat';
 return '<div class="pagehead"><div><h2>THƯ VIỆN VIDEO ĐỘNG TÁC <span class="lib-count-pill" id="libCountPill">'+db.videos.length+' bài</span></h2><p class="sub">'+(role==='teacher'?'Nhóm bài tập theo môn hoặc theo lớp đang học — bấm thẻ để xem mô phỏng, sửa hoặc gắn vào giáo án.':'Chọn động tác để xem mô phỏng chuẩn, tua chậm từng nhịp và luyện theo đúng biên độ.')+'</p></div>'
 +(role==='teacher'?'<button type="button" class="btn btn-p" data-action="new-video">'+I.plus+' Thêm video</button>':'')+'</div>'
 +'<div class="toolbar">'
 +'<div class="searchbox">'+I.search+'<input data-input="lib-q" placeholder="Tìm động tác… (vd: squat, bật nhảy)" value="'+esc(ui.lib.q)+'"></div>'
 +'<div class="filters" id="catFilters">'
 +'<button type="button" class="fchip'+(ui.lib.cat==='all'?' active':'')+'" data-action="lib-cat" data-cat="all">Tất cả</button>'
 +Object.keys(CATS).map(c=>'<button type="button" class="fchip'+(ui.lib.cat===c?' active':'')+'" data-action="lib-cat" data-cat="'+esc(c)+'">'+CATS[c].emoji+' '+esc(c)+'</button>').join('')
 +'</div>'
 +'<select class="sortsel" data-input="lib-sort" aria-label="Sắp xếp">'
 +'<option value="new"'+(ui.lib.sort==='new'?' selected':'')+'>Mới nhất</option>'
 +'<option value="name"'+(ui.lib.sort==='name'?' selected':'')+'>Tên A → Z</option>'
 +'<option value="dur"'+(ui.lib.sort==='dur'?' selected':'')+'>Thời lượng</option>'
 +'<option value="views"'+(ui.lib.sort==='views'?' selected':'')+'>Xem nhiều</option>'
 +'</select></div>'
 +'<div class="lib-level-bar" style="justify-content:space-between;gap:10px">'
 +'<div class="lib-group-bar" id="lvlFilters"><span class="lbl">Mức độ:</span>'
 +['all','Cơ bản','Trung bình','Nâng cao'].map(lv=>'<button type="button" class="fchip'+((ui.lib.level||'all')===lv?' active':'')+'" style="padding:5px 11px;font-size:12px" data-action="lib-lvl" data-lvl="'+esc(lv)+'">'+(lv==='all'?'Tất cả mức độ':esc(lv))+'</button>').join('')
 +'</div>'
 +(role==='teacher'?'<div class="lib-group-bar" id="grpFilters"><span class="lbl">Nhóm theo:</span>'
  +[['cat','🏷️ Theo môn'],['class','🎓 Theo lớp đang học'],['none','📋 Lưới phẳng']].map(g=>'<button type="button" class="fchip'+(grp===g[0]?' active':'')+'" style="padding:5px 11px;font-size:12px" data-action="lib-group" data-g="'+g[0]+'">'+g[1]+'</button>').join('')
  +'</div>':'')
 +'</div>'
 +'<div id="vgrid"></div><div class="empty" id="vempty" style="display:none"><div class="big">🔍</div>Không tìm thấy động tác phù hợp — thử từ khoá hoặc mức độ khác xem.</div>';
}
function filteredVideos(){
 let arr=db.videos.slice();
 if(db&&db.session&&db.session.role==='student')arr=arr.filter(v=>!v.disabled);
 if(ui.lib.cat!=='all')arr=arr.filter(v=>v.cat===ui.lib.cat);
 if(ui.lib.level&&ui.lib.level!=='all')arr=arr.filter(v=>v.level===ui.lib.level);
 if(ui.lib.q){const q=ui.lib.q.toLowerCase();arr=arr.filter(v=>v.title.toLowerCase().includes(q)||v.cat.toLowerCase().includes(q)||ANIMS[v.anim].label.toLowerCase().includes(q));}
 if(ui.lib.sort==='name')arr.sort((a,b)=>a.title.localeCompare(b.title,'vi'));
 else if(ui.lib.sort==='dur')arr.sort((a,b)=>a.dur-b.dur);
 else if(ui.lib.sort==='views')arr.sort((a,b)=>b.views-a.views);
 else arr.sort((a,b)=>b.createdAt.localeCompare(a.createdAt));
 return arr;
}
function vcardHTML(v,role){
 const c=CATS[v.cat];
 return '<div class="vcard" data-action="open-video" data-id="'+v.id+'" role="button" tabindex="0" aria-label="Mở bài tập '+esc(v.title)+'">'
 +'<div class="vthumb"><img class="vthumb-img" src="assets/poses/'+esc(v.anim)+'.jpg" alt="'+esc(v.title)+'" loading="lazy">'
 +'<span class="chip '+LEVELS[v.level]+' lvl">'+esc(v.level)+'</span><span class="dur">▶ '+v.dur+'s</span>'
 +(role==='teacher'?'<span class="vtools"><button type="button" class="vtool" data-action="edit-video" data-id="'+v.id+'" title="Sửa" aria-label="Sửa video">'+I.pencil+'</button><button type="button" class="vtool del" data-action="del-video" data-id="'+v.id+'" title="Xoá" aria-label="Xoá video">'+I.trash+'</button></span>':'')
 +'</div>'
 +'<div class="vbody"><span class="chip '+c.cls+'">'+c.emoji+' '+esc(v.cat)+'</span>'+(v.disabled?' <span class="chip danger">⛔ Vô hiệu hóa</span>':'')+'<h4>'+esc(v.title)+'</h4>'
 +'<div class="vmeta"><span>⏱ '+v.tempo+'s/nhịp · 👁 '+v.views+'</span><span class="vgo">Xem &amp; Tập →</span></div></div></div>';
}
function vgridHTML(role,list){
 const items=list||filteredVideos();
 const grp=role==='teacher'?(ui.lib.group||'cat'):'none';
 if(grp==='none')return '<div class="vgrid">'+items.map(v=>vcardHTML(v,role)).join('')+'</div>';
 if(grp==='cat'){
  return Object.keys(CATS).map(cat=>{
   const sub=items.filter(v=>v.cat===cat);
   if(!sub.length)return '';
   return '<section class="lib-group-sec"><div class="lib-group-head"><b>'+CATS[cat].emoji+' '+esc(cat)+'</b><span>'+sub.length+' động tác</span></div><div class="vgrid">'+sub.map(v=>vcardHTML(v,role)).join('')+'</div></section>';
  }).join('');
 }
 // Nhóm theo lớp đang học dựa trên các tuần giáo án trong db.weeks
 const classBuckets={};
 const assignedIds=new Set();
 (db.weeks||[]).forEach(w=>{
  const cls='Lớp '+(w.class||'10A1');
  if(!classBuckets[cls])classBuckets[cls]=new Set();
  (w.blocks||[]).forEach(b=>(b.items||[]).forEach(it=>{
   classBuckets[cls].add(it.videoId);
   assignedIds.add(it.videoId);
  }));
 });
 let html=Object.keys(classBuckets).map(cls=>{
  const sub=items.filter(v=>classBuckets[cls].has(v.id));
  if(!sub.length)return '';
  return '<section class="lib-group-sec"><div class="lib-group-head"><b>🎓 '+esc(cls)+' (đang học trong giáo án)</b><span>'+sub.length+' động tác</span></div><div class="vgrid">'+sub.map(v=>vcardHTML(v,role)).join('')+'</div></section>';
 }).join('');
 const unassigned=items.filter(v=>!assignedIds.has(v.id));
 if(unassigned.length){
  html+='<section class="lib-group-sec"><div class="lib-group-head"><b>📦 Kho bổ trợ (chưa gắn lớp)</b><span>'+unassigned.length+' động tác</span></div><div class="vgrid">'+unassigned.map(v=>vcardHTML(v,role)).join('')+'</div></section>';
 }
 return html;
}
function refreshGrid(){
 const role=db.session.role;
 const g=$('#vgrid');if(!g)return;
 if(hoverP){hoverP.destroy();hoverP=null;hoverCv=null;}
 const list=filteredVideos();
 g.innerHTML=vgridHTML(role,list);
 $('#vempty').style.display=list.length?'none':'block';
 const cp=$('#libCountPill');if(cp)cp.textContent=list.length+' bài';
 mountThumbs(g);
}
function libMount(){refreshGrid();}
PAGES['teacher/library']={html:()=>libPageHTML('teacher'),mount:libMount};
PAGES['student/library']={html:()=>libPageHTML('student'),mount:libMount};
function videoDrawerHTML(v){
 const role=db.session.role;const c=CATS[v.cat];
 const vidSrc=v.minioUrl||v.videoUrl||'';
 return '<div class="drawer-head"><div><h3>'+esc(v.title)+'</h3><div class="dsub">'+c.emoji+' '+esc(v.cat)+' · '+esc(v.level)+' · '+Math.min(v.dur,10)+' giây · 👁 '+v.views+'</div></div><button class="xbtn" data-action="close-drawer">'+I.x+'</button></div>'
 +'<div class="drawer-body">'
 +(vidSrc?'<video src="'+esc(vidSrc)+'" controls autoplay loop playsinline style="width:100%;max-height:280px;border-radius:14px;background:#13161b;margin-bottom:10px"></video>':playerHTML('dv'))
 +'<div style="margin:16px 0 8px;font-weight:800;font-size:13px;color:var(--mut);text-transform:uppercase;letter-spacing:.08em">Hướng dẫn kỹ thuật</div>'
 +'<ul class="objlist">'+v.steps.map(s=>'<li>'+esc(s)+'</li>').join('')+'</ul>'
 +'<div style="display:flex;gap:10px;margin-top:20px;flex-wrap:wrap">'
 +(role==='teacher'
   ?'<button class="btn btn-g btn-sm" data-action="edit-video" data-id="'+v.id+'">'+I.pencil+' Sửa video</button><button class="btn btn-g btn-sm" data-action="toggle-video-disabled" data-id="'+v.id+'">'+(v.disabled?'▶️ Kích hoạt':'⏸️ Vô hiệu hóa')+'</button><button class="btn btn-d btn-sm" data-action="del-video" data-id="'+v.id+'">'+I.trash+' Xoá</button>'
   :'<button class="btn btn-p btn-sm" data-action="log-video" data-id="'+v.id+'">📔 Ghi vào nhật ký luyện tập</button>')
 +'</div></div>';
}

/* ================= TRANG CHẤM ĐIỂM ================= */
function normVN(s){return String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').replace(/Đ/g,'D').toLowerCase().trim();}
function fmtDateVN(iso){if(!iso)return '—';const p=iso.split('-');return p.length===3?p[2]+'/'+p[1]+'/'+p[0]:iso;}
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
 if(sameTask.length)reasons.push('Nộp trùng động tác này '+ (sameTask.length+1) +' lần trong cùng tuần.');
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
  plank:['Lưng dưới hơi võng nhẹ vào 10 giây cuối bài.','Đầu hơi ngẩng lên thay vì giữ thẳng trục cổ – cột sống.'],
  verticalJump:['Chưa khuỵu gối đủ sâu để lấy đà trước khi bật.','Tiếp đất chưa êm, cần khuỵu gối giảm chấn ngay khi chạm sàn.'],
  slowSquat:['Pha hạ trọng tâm (3 giây) chưa giữ đều tốc độ ở nhịp cuối.','Gót chân hơi nhấc nhẹ khi xuống sâu.'],
  fastHighKnees:['Nhịp bước giảm rõ rệt ở 1/3 thời gian cuối.','Biên độ nâng gối chưa đều giữa chân trái và chân phải.'],
  fastJacks:['Hai tay chưa duỗi thẳng hoàn toàn khi đưa lên cao.','Nhịp thở hơi gấp khi duy trì tốc độ cao.'],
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
function ensureBotThread(s,analysis){
 if(!ui.grade.botMsgs[s.id]){
  const v=vid(s.videoId);
  ui.grade.botMsgs[s.id]=[{
   from:'bot',
   text:'Đã phân tích bài «'+(v?v.title:'—')+'» của '+s.student+'.\n• Số lần thực hiện ước tính: ~'+analysis.reps+' nhịp ('+analysis.dur+'s).\n• Điểm cần lưu ý: '+analysis.issues[0]
  }];
 }
 return ui.grade.botMsgs[s.id];
}
function replyGradingBot(s,q,allSubs){
 const a=analyzeSubmission(s,allSubs);
 const nq=normVN(q);
 if(nq.includes('trung')||nq.includes('quy dinh')||nq.includes('vi pham')){
  return a.dup.isDup
   ?'⚠️ Phát hiện sai quy định nộp bài:\n- '+a.dup.reasons.join('\n- ')+'\nĐề xuất: Yêu cầu học sinh quay lại video mới trước khi tính điểm chính thức.'
   :'✔ Không phát hiện trùng tệp video hay nộp trùng động tác trong cùng tuần cho bài của '+s.student+'.';
 }
 if(nq.includes('diem')||nq.includes('tieu chi')||nq.includes('goi y')){
  const sc=a.suggested;
  return '🎯 Gợi ý điểm 4 tiêu chí ('+gradeTotal(sc).toFixed(1)+'/10):\n• Tư thế chuẩn bị: '+sc.posture+'\n• Biên độ động tác: '+sc.range+'\n• Nhịp độ & phối hợp: '+sc.rhythm+'\n• Độ chính xác kết thúc: '+sc.finish+(a.dup.isDup?'\n(Đã trừ điểm do nghi vấn trùng video)':'');
 }
 if(nq.includes('nhan xet')||nq.includes('soan')){
  return '✍️ Gợi ý nhận xét:\n"'+a.draftComment+'"';
 }
 return '📊 Tổng hợp video của '+s.student+':\n• Số lần thực hiện: ~'+a.reps+' nhịp (nhịp chuẩn '+a.tempo+'s/lần trong '+a.dur+'s).\n• Các điểm chưa tốt:\n- '+a.issues.join('\n- ');
}
// Giáo viên chọn bài nộp, tìm kiếm, sắp xếp, phát hiện trùng video và chấm điểm cùng chatbot hỗ trợ.
PAGES['teacher/grading']={
 html(){
  const g=ui.grade;
  const allSubs=db.submissions.slice();
  const dupMap={};
  allSubs.forEach(s=>{dupMap[s.id]=detectDuplicateSubmission(s,allSubs);});
  const dupCount=allSubs.filter(s=>dupMap[s.id].isDup).length;
  const byStatus=g.filter==='all'?allSubs:allSubs.filter(s=>s.status===g.filter);
  const subjects=[...new Set(db.submissions.map(s=>vid(s.videoId)?.cat).filter(Boolean))];
  const classes=[...new Set(db.submissions.map(s=>s.className||'10A1'))].sort();
  let list=byStatus.slice();
  if(g.subject!=='all')list=list.filter(s=>(vid(s.videoId)?.cat||'')===g.subject);
  if(g.className!=='all')list=list.filter(s=>(s.className||'10A1')===g.className);
  if(g.dupOnly)list=list.filter(s=>dupMap[s.id].isDup);
  if(g.q){
   const nq=normVN(g.q);
   list=list.filter(s=>{
    const v=vid(s.videoId);
    const hay=normVN([s.student,s.className||'10A1',v?v.cat:'',v?v.title:'',s.fileName||'',fmtDateVN(s.date)].join(' '));
    return hay.includes(nq);
   });
  }
  const sortMode=g.sort||'date-desc';
  list.sort((a,b)=>{
   if(sortMode==='dup-first'){
    const da=dupMap[a.id].isDup?0:1,dbp=dupMap[b.id].isDup?0:1;
    if(da!==dbp)return da-dbp;
   }
   if(sortMode==='name-asc')return a.student.localeCompare(b.student,'vi');
   if(sortMode==='date-asc')return a.date.localeCompare(b.date);
   if(sortMode==='score-desc'){
    const sa=a.status==='graded'?gradeTotal(a.scores):-1,sb=b.status==='graded'?gradeTotal(b.scores):-1;
    if(sb!==sa)return sb-sa;
   }
   return b.date.localeCompare(a.date);
  });
  if(!g.sel||!list.find(s=>s.id===g.sel))g.sel=list.length?list[0].id:null;
  const sel=list.find(s=>s.id===g.sel);
  const hasFilter=!!(g.q||g.subject!=='all'||g.className!=='all'||g.dupOnly||sortMode!=='date-desc');
  return '<div class="pagehead"><div><span class="kicker">Đánh giá học sinh · '+(g.className==='all'?'Tất cả lớp':'Lớp '+esc(g.className))+'</span><h2>CHẤM ĐIỂM KỸ THUẬT</h2><p class="sub">Danh sách bài nộp đơn giản hóa, cảnh báo trùng lặp video sai quy định và trợ lý AI hỗ trợ chấm điểm hoặc gọi Live trực tiếp.</p></div>'
  +'<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">'
  +(function(){const ls=loadLiveState();return '<button type="button" class="btn btn-o" data-action="live-open">'+(ls.active?'🟢 Phòng Live: '+esc(ls.roomCode):'📹 Tạo phòng Live')+'</button>';})()
  +'<div class="filters"><button class="fchip'+(g.filter==='pending'?' active':'')+'" data-action="grade-filter" data-f="pending">⏳ Chờ chấm ('+pendingCount()+')</button><button class="fchip'+(g.filter==='graded'?' active':'')+'" data-action="grade-filter" data-f="graded">✔ Đã chấm</button><button class="fchip'+(g.filter==='all'?' active':'')+'" data-action="grade-filter" data-f="all">Tất cả</button></div></div></div>'
  +'<div class="grade-layout">'
  +'<div><div class="searchbox" style="max-width:none;margin-bottom:8px">'+I.search+'<input data-input="grade-q" placeholder="Tìm tên HS, lớp, tên file…" value="'+esc(g.q)+'"></div>'
  +'<div class="grade-filters">'
  +'<select data-input="grade-sort" aria-label="Sắp xếp danh sách">'
  +'<option value="date-desc"'+(sortMode==='date-desc'?' selected':'')+'>Sắp xếp: Mới nhất</option>'
  +'<option value="date-asc"'+(sortMode==='date-asc'?' selected':'')+'>Sắp xếp: Cũ nhất</option>'
  +'<option value="name-asc"'+(sortMode==='name-asc'?' selected':'')+'>Sắp xếp: Tên A → Z</option>'
  +'<option value="score-desc"'+(sortMode==='score-desc'?' selected':'')+'>Sắp xếp: Điểm cao nhất</option>'
  +'<option value="dup-first"'+(sortMode==='dup-first'?' selected':'')+'>Ưu tiên: Trùng video</option>'
  +'</select>'
  +'<select data-input="grade-class" aria-label="Lọc theo lớp"><option value="all">Lớp: Tất cả</option>'+classes.map(c=>'<option value="'+esc(c)+'"'+(g.className===c?' selected':'')+'>Lớp '+esc(c)+'</option>').join('')+'</select>'
  +'<select data-input="grade-subject" aria-label="Lọc theo môn" style="grid-column:1 / -1"><option value="all">Môn: Tất cả</option>'+subjects.map(c=>'<option value="'+esc(c)+'"'+(g.subject===c?' selected':'')+'>'+esc(c)+'</option>').join('')+'</select>'
  +'<label class="grade-dup-toggle"><input type="checkbox" data-input="grade-dup-only"'+(g.dupOnly?' checked':'')+'> Chỉ hiện bài trùng video ('+dupCount+')</label>'
  +'</div>'
  +'<div class="grade-meta-bar"><span>'+list.length+' / '+byStatus.length+' học sinh</span>'+(hasFilter?'<button class="grade-reset-btn" type="button" data-action="grade-reset">✕ Đặt lại</button>':'')+'</div>'
  +'<div class="qlist" id="qlist">'
  +(list.length?list.map(s=>{const v=vid(s.videoId);const t=s.status==='graded'?gradeTotal(s.scores):null;const cls=s.className||'10A1';const isDup=dupMap[s.id].isDup;
    return '<button class="qitem'+(s.id===g.sel?' sel':'')+(isDup?' is-dup':'')+'" data-action="grade-sel" data-id="'+s.id+'"><span class="qav">'+esc(initials(s.student))+'</span><span style="min-width:0;flex:1"><b>'+esc(s.student)+'</b><span>Lớp '+esc(cls)+' · '+esc(v?v.title:'—')+' · '+fmtDateVN(s.date)+'</span></span><span class="qst"><span class="chip '+(s.status==='pending'?'warn':gradeLabel(t)[1])+'">'+(s.status==='pending'?'Chờ':t)+'</span>'+(isDup?'<span class="dup-tag">⚠️ Trùng video</span>':'')+'</span></button>';}).join('')
   :'<div class="empty"><div class="big">🗂</div>Không có bài nào phù hợp bộ lọc.</div>')
  +'</div></div>'
  +'<div class="card grade-panel" id="gradePanel">'+(sel?gradePanelHTML(sel,dupMap[sel.id]):'<div class="empty"><div class="big">👈</div>Chọn một học sinh bên trái để chấm.</div>')+'</div>'
  +'<aside class="card grade-bot" id="gradeBot">'+(sel?gradeBotHTML(sel,allSubs):'<div class="empty" style="padding:28px 12px"><div class="big">🤖</div>Chọn bài nộp để trợ lý AI phân tích số lần thực hiện và lỗi kỹ thuật.</div>')+'</aside>'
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
function gradePanelHTML(s,dupInfo){
 const v=vid(s.videoId);const w=week(s.weekId);
 const sc=s.status==='graded'?s.scores:ui.grade.scores;
 const total=gradeTotal(sc);const gl=gradeLabel(total);
 const dup=dupInfo||detectDuplicateSubmission(s,db.submissions);
 return '<div style="display:flex;gap:12px;align-items:center;margin-bottom:14px;flex-wrap:wrap">'
 +'<span class="qav" style="width:42px;height:42px;border-radius:50%;display:grid;place-items:center;font-weight:800;color:#fff;background:linear-gradient(140deg,var(--blue),var(--cyan))">'+esc(initials(s.student))+'</span>'
 +'<div><b style="font-size:15.5px">'+esc(s.student)+'</b><div style="font-size:12px;color:var(--mut)">Lớp '+esc(s.className||'10A1')+' · '+esc(v?v.title:'—')+' · '+esc(w?w.label:'')+' · '+fmtDateVN(s.date)+'</div>'+(s.fileName?'<div style="font-size:11.5px;color:var(--green-deep);margin-top:2px">📎 Tệp: <b>'+esc(s.fileName)+'</b></div>':'')+(s.studentNote?'<div style="font-size:11.5px;color:var(--mut);margin-top:2px">💬 '+esc(s.studentNote)+'</div>':'')+'</div>'
 +'<span class="chip '+(s.status==='pending'?'warn':'ok')+'" style="margin-left:auto">'+(s.status==='pending'?'⏳ Chờ chấm':'✔ Đã chấm')+'</span></div>'
 +(dup.isDup?'<div class="dup-alert"><div><b>⚠️ Phát hiện trùng lặp video (Sai quy định nộp bài)</b><div>'+esc(dup.reasons.join(' · '))+'</div></div><button type="button" class="btn btn-d btn-sm" data-action="bot-apply-comment" data-id="'+s.id+'">Chèn cảnh báo vào nhận xét</button></div>':'')
 +(function(){const src=s.minioUrl||(window.__localSubUrls&&window.__localSubUrls[s.id])||s.localDataUrl||'';return src?'<div class="grade-video-wrap"><video id="gradeSubVideo" src="'+esc(src)+'" controls playsinline preload="metadata" style="width:100%;max-height:240px;border-radius:14px;background:#0c2b18"></video></div>':(v?'<div class="grade-video-wrap">'+playerHTML('gp')+'</div>':'');})()
 +(typeof poseAiCardHTML==='function'?poseAiCardHTML(s,'teacher'):'')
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
function gradeBotHTML(s,allSubs){
 const a=analyzeSubmission(s,allSubs);
 const msgs=ensureBotThread(s,a);
 return '<div class="bot-head"><div class="bot-av">🤖</div><div style="flex:1;min-width:0"><b style="font-size:14px;color:var(--pine);display:block">Trợ lý AI hỗ trợ chấm điểm</b><span style="font-size:11.5px;color:var(--mut)">Phân tích bài của '+esc(s.student)+'</span></div></div>'
 +'<div class="bot-summary">'
 +'<span class="bot-rep-pill">🔁 Thực hiện trong video: ~'+a.reps+' lần ('+a.dur+'s)</span>'
 +'<div style="font-weight:800;font-size:11.5px;color:var(--orange-deep)">Các điểm chưa tốt còn mắc phải:</div>'
 +'<ul class="bot-flaws">'+a.issues.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>'
 +'<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:2px">'
 +'<button type="button" class="btn btn-sm btn-g" data-action="bot-apply-scores" data-id="'+s.id+'">🎯 Điền điểm gợi ý</button>'
 +'<button type="button" class="btn btn-sm btn-g" data-action="bot-apply-comment" data-id="'+s.id+'">✍️ Điền nhận xét</button>'
 +'</div></div>'
 +'<div class="bot-msgs" id="botMsgs">'+msgs.map(m=>'<div class="bot-msg '+m.from+'">'+esc(m.text)+'</div>').join('')+'</div>'
 +'<div class="bot-chips">'
 +'<button type="button" class="bot-chip" data-action="bot-ask" data-id="'+s.id+'" data-q="Tóm tắt số lần thực hiện và lỗi kỹ thuật">📊 Số lần &amp; lỗi</button>'
 +'<button type="button" class="bot-chip" data-action="bot-ask" data-id="'+s.id+'" data-q="Gợi ý điểm 4 tiêu chí">🎯 Gợi ý điểm</button>'
 +'<button type="button" class="bot-chip" data-action="bot-ask" data-id="'+s.id+'" data-q="Kiểm tra trùng lặp video">🔍 Trùng video</button>'
 +'</div>'
 +'<form class="bot-form" data-form="bot-chat" data-id="'+s.id+'"><input name="msg" placeholder="Hỏi trợ lý về bài nộp này…" autocomplete="off"><button class="btn btn-p btn-sm" type="submit">Gửi</button></form>';
}
function mountGradePlayer(s){
 const v=vid(s.videoId);
 if(v&&!$('#gradeSubVideo'))mountPlayer('gp',v.anim,{tempo:v.tempo,autoplay:true});
}
function updateGradeTotal(){
 const t=gradeTotal(ui.grade.scores);const gl=gradeLabel(t);
 const tn=$('#gTotal');if(tn)tn.textContent=t.toFixed(1);
 const lb=$('#gLabel');if(lb){lb.textContent=gl[0];lb.className='chip '+gl[1];lb.style.marginLeft='auto';lb.style.fontSize='13px';}
}
