/* ================= TRANG CHỦ HỌC SINH ================= */
const WEEK_SUBJECTS=[
 {id:'sub_dk',name:'Điền kinh',emoji:'🏃',tag:'Trọng tâm',desc:'Bật nhảy tại chỗ, nâng cao đùi & chạy bước ngắn.',tasks:[
  'Thực hiện bật nhảy tại chỗ 4 hiệp × 8 lần, tiếp đất khuỵu gối giảm chấn.',
  'Chạy nâng cao đùi tại chỗ 3 hiệp × 30 giây giữ lưng thẳng.',
  'Quay video 1 tổ động tác bật nhảy nộp vào mục Giám sát & Kiểm tra.'
 ]},
 {id:'sub_tl',name:'Thể lực',emoji:'💪',tag:'Bắt buộc',desc:'Chống đẩy, Squat & phát triển sức mạnh cơ lõi.',tasks:[
  'Hoàn thành chống đẩy đúng tư thế 3 hiệp × 5 lần (không võng lưng).',
  'Thực hiện Squat chuẩn 3 hiệp × 12 lần, gối không vượt mũi chân.',
  'Ghi nhận cường độ buổi tập vào Nhật ký luyện tập hôm nay.'
 ]},
 {id:'sub_td',name:'Thể dục cơ bản',emoji:'🤸',tag:'Nhịp điệu',desc:'Jumping Jacks, phối hợp nhịp tay chân đều đặn.',tasks:[
  'Tập Jumping Jacks chạm gối biến thể 2 hiệp × 30 giây.',
  'Duy trì nhịp thở 2-2 đều đặn trong suốt bài tập.',
  'Tự kiểm tra độ đồng đều nhịp tay – chân trước gương hoặc qua video.'
 ]},
 {id:'sub_kd',name:'Khởi động',emoji:'🔆',tag:'Nền tảng',desc:'Xoay khớp vai, cổ tay, cổ chân trước vận động.',tasks:[
  'Xoay khớp vai 2 hiệp × 10 vòng (ra trước và ra sau).',
  'Khởi động kỹ cổ chân, đầu gối tối thiểu 5 phút trước khi tập chính.'
 ]},
 {id:'sub_bd',name:'Bóng đá',emoji:'⚽',tag:'Tự chọn',desc:'Cảm giác bóng, chuyền bóng ngắn & di chuyển linh hoạt.',tasks:[
  'Tâng bóng bằng mu bàn chân tối thiểu 20 lần liên tiếp.',
  'Ôn kỹ thuật dẫn bóng đổi hướng giữa các cọc tiêu trong 15 phút.'
 ]},
 {id:'sub_bl',name:'Bơi lội',emoji:'🏊',tag:'An toàn',desc:'Kỹ thuật thở nước, đạp chân ếch & an toàn dưới nước.',tasks:[
  'Ôn lại quy tắc an toàn hồ bơi và khởi động làm nóng trước khi xuống nước.',
  'Thực hành nhịp thở dưới nước (hít bằng miệng, thở ra đều bằng mũi) 10 lần.'
 ]},
 {id:'sub_th',name:'Thả lỏng',emoji:'🧘',tag:'Hồi phục',desc:'Vặn mình biên độ chậm & hít thở sâu sau buổi tập.',tasks:[
  'Vặn mình thả lỏng 1 hiệp × 10 nhịp, hít sâu 4s – thở ra 6s.',
  'Giãn cơ đùi và bắp chân 5 phút để tránh căng cơ sau buổi tập.'
 ]}
];
function wtTasksHTML(sub){
 if(!sub)return '';
 return '<div class="wt-tasks">'
 +'<div class="wt-tasks-head"><div><b style="font-size:15px;color:var(--pine)">📋 Nhiệm vụ phải làm — Môn '+esc(sub.name)+'</b><div style="font-size:12px;color:var(--mut)">'+esc(sub.desc)+'</div></div>'
 +'<button type="button" class="btn btn-sm btn-g" data-action="clear-subject">✕ Bỏ chọn (tiếp tục quay)</button></div>'
 +'<ul class="wt-tasks-list">'+sub.tasks.map(t=>'<li><span>'+esc(t)+'</span></li>').join('')+'</ul>'
 +'</div>';
}
// Dựng một hoạt động trong khối (chỉ hiển thị, không phát video).
function lessonItemHTML(w,i){
 const v=vid(i.videoId);if(!v)return '';
 const c=CATS[v.cat];const dn=!!db.progress[w.id+':'+i.id];
 return '<div class="wb-act">'
 +'<span class="wb-act-em">'+c.emoji+'</span>'
 +'<div class="wb-act-info"><b>'+esc(v.title)+'</b><span>'+i.sets+' hiệp × '+esc(i.reps)+'</span></div>'
 +'<button class="li-check'+(dn?' done':'')+'" data-action="complete-item" data-w="'+w.id+'" data-i="'+i.id+'" title="Đánh dấu hoàn thành" aria-label="Đánh dấu hoàn thành">'+I.check+'</button>'
 +'</div>';
}
// Dựng một slide khối (Khởi động / Vận động chính / Thả lỏng).
function lessonSlideHTML(w,b,idx){
 const meta=BLOCK_META[b.type];
 const items=b.items.map(i=>lessonItemHTML(w,i)).join('');
 return '<div class="wb-slide '+b.type+'" data-i="'+idx+'">'
 +'<div class="wb-slide-head"><span class="wb-em">'+meta.emoji+'</span><h4>'+esc(b.title)+'</h4><span class="chip mut">⏱ '+b.mins+' phút</span></div>'
 +(items||'<div class="wb-empty">Khối này chưa có động tác.</div>')
 +'</div>';
}
// Carousel tự chuyển các khối lịch tập, mỗi khối hiển thị 5 giây.
function weekBlocksHTML(w){
 if(!w.blocks.length)return '';
 return '<section class="wb-wrap" aria-label="Lịch tập tuần này">'
 +'<div class="wb-head"><h3>🗓️ Lịch tập tuần này</h3>'
 +'<div class="wb-ctrl">'
 +'<button type="button" class="wb-nav" data-action="wb-prev" aria-label="Khối trước">‹</button>'
 +'<div class="wb-dots">'+w.blocks.map((b,k)=>'<button type="button" class="wb-dot'+(k===0?' active':'')+'" data-action="wb-dot" data-i="'+k+'" aria-label="Xem khối '+esc(b.title)+'"></button>').join('')+'</div>'
 +'<button type="button" class="wb-nav" data-action="wb-next" aria-label="Khối sau">›</button>'
 +'<span class="wb-hint">Tự chuyển 5 giây</span>'
 +'</div></div>'
 +'<div class="wb-viewport" id="wbViewport"><div class="wb-track" id="wbTrack">'+w.blocks.map((b,k)=>lessonSlideHTML(w,b,k)).join('')+'</div></div>'
 +'</section>';
}
// Hiển thị giáo án tuần, tiến độ hoàn thành và danh sách động tác.
PAGES['student/home']={
 html(){
  const published=db.weeks.filter(w=>w.status==='published');
  let w=week(ui.studentWeek);
  if(!w||w.status!=='published'){w=published[published.length-1];ui.studentWeek=w?w.id:null;}
  if(!w)return '<div class="empty"><div class="big">📭</div>Chưa có giáo án nào được xuất bản.</div>';
  const total=weekItemCount(w),done=weekDoneCount(w);
  const pct=total?Math.round(done/total*100):0;
  const C=2*Math.PI*34;
  const st=streak();
  const selSub=WEEK_SUBJECTS.find(s=>s.id===ui.selectedSubject)||null;
  const cardHTML=s=>'<button type="button" class="wt-card'+(ui.selectedSubject===s.id?' active':'')+'" data-action="select-subject" data-id="'+s.id+'"><div class="wt-top"><span class="wt-em">'+s.emoji+'</span><span class="chip green">'+esc(s.tag)+'</span></div><b>'+esc(s.name)+'</b><span>'+esc(s.desc)+'</span></button>';
  return '<div class="pagehead"><div><span class="kicker">Lớp 10A1 · Giáo án trực quan</span><h2>BÀI HỌC '+esc(w.label.toUpperCase())+'</h2><p class="sub">'+esc(w.theme)+'</p></div>'
  +'<select class="sortsel" data-input="student-week" aria-label="Chọn tuần">'
  +published.map(x=>'<option value="'+x.id+'"'+(x.id===w.id?' selected':'')+'>'+esc(x.label)+' · '+esc(x.range)+'</option>').join('')
  +'</select></div>'
  +weekBlocksHTML(w)
  +'<div class="home-cards">'
  +'<div class="card listcard">'
  +'<div class="ringwrap"><svg viewBox="0 0 86 86"><circle cx="43" cy="43" r="34" fill="none" stroke="#e6e9dd" stroke-width="9"/><circle cx="43" cy="43" r="34" fill="none" stroke="url(#rg)" stroke-width="9" stroke-linecap="round" stroke-dasharray="'+C+'" stroke-dashoffset="'+(C*(1-pct/100))+'" transform="rotate(-90 43 43)"/><defs><linearGradient id="rg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#a3e635"/><stop offset="1" stop-color="#0e7a3d"/></linearGradient></defs><text x="43" y="48" text-anchor="middle" font-family="Bungee" font-size="17" fill="#0a5c2e">'+pct+'%</text></svg>'
  +'<div><span class="rpct">'+done+'/'+total+'</span><span>động tác đã hoàn thành</span><span style="margin-top:6px">🔥 Chuỗi luyện tập: <b style="color:var(--orange-deep)">'+st+' ngày</b></span></div></div>'
  +'<div style="font-weight:800;font-size:12px;color:var(--mut);text-transform:uppercase;letter-spacing:.08em;margin-bottom:9px">🎯 Mục tiêu tuần</div>'
  +'<ul class="objlist">'+w.objectives.map(o=>'<li>'+esc(o)+'</li>').join('')+'</ul>'
  +'</div>'
  +'<div class="card listcard"><h3>⚡ Luyện tiếp</h3>'
  +'<a class="quick-row" href="#/student/diary"><span class="qi" style="background:#e9f4e2">📔</span><span><b>Ghi nhật ký hôm nay</b><span>'+db.diary.filter(e=>e.date===todayISO()).length+' mục đã ghi</span></span><span class="qa">→</span></a>'
  +'<a class="quick-row" href="#/student/supervision"><span class="qi" style="background:#fff2eb">🎬</span><span><b>Giám sát & Kiểm tra</b><span>Nộp video bài tập & hỏi giáo viên</span></span><span class="qa">→</span></a>'
  +'<a class="quick-row" href="#/student/progress"><span class="qi" style="background:#e7eefc">📈</span><span><b>Xem tiến độ thể lực</b><span>Bật xa '+db.fitness[db.fitness.length-1].jump+' cm</span></span><span class="qa">→</span></a>'
  +'</div>'
  +'<div class="wt-wrap" style="margin-bottom:0">'
  +'<div class="wt-head"><h3>🗓️ Tuần này tập gì</h3><span class="wt-hint" id="wtHint">'+(selSub?'Đang dừng để xem nhiệm vụ môn '+esc(selSub.name):'Các môn đang xoay chậm — bấm vào một môn để dừng &amp; xem nhiệm vụ phải làm')+'</span></div>'
  +'<div class="wt-marquee'+(selSub?' paused':'')+'" id="wtMarquee"><div class="wt-track">'+WEEK_SUBJECTS.map(cardHTML).join('')+WEEK_SUBJECTS.map(cardHTML).join('')+'</div></div>'
  +'<div id="wtTaskPanel">'+(selSub?wtTasksHTML(selSub):'')+'</div>'
  +'</div>'
  +'</div>';
 },
 mount(){
  if(wbTimer){clearInterval(wbTimer);wbTimer=null;}
  const track=$('#wbTrack');if(!track)return;
  const slides=Array.prototype.slice.call(track.children);
  wbCount=slides.length;if(!wbCount)return;
  const idx=Math.max(0,Math.min(wbCount-1,wbIdx));
  wbGo=function(i){
   wbIdx=((i%wbCount)+wbCount)%wbCount;
   track.style.transform='translateX(-'+(wbIdx*100)+'%)';
   $$('.wb-dot').forEach((d,k)=>d.classList.toggle('active',k===wbIdx));
  };
  wbGo(idx);
  const vp=$('#wbViewport');let paused=false;
  if(vp){vp.addEventListener('mouseenter',()=>{paused=true;});vp.addEventListener('mouseleave',()=>{paused=false;});}
  wbTimer=setInterval(()=>{if(paused)return;wbGo(wbIdx+1);},5000);
 }
};

/* ================= TRANG NHẬT KÝ ================= */
// Học sinh ghi buổi tập, cường độ, cảm nhận và xem lịch sử luyện tập.
const FEELS={good:'😄',ok:'🙂',tired:'😮‍💨'};
const FEEL_LABELS={good:'Khoẻ',ok:'Bình thường',tired:'Mỏi'};
PAGES['student/diary']={
 html(){
  const wk=last7();const totalMin=wk.reduce((a,x)=>a+x.mins,0);
  const goalPct=Math.min(100,Math.round(totalMin/150*100));
  const dq=(ui.diary.q||'').trim().toLowerCase();
  const allEntries=db.diary.slice().sort((a,b)=>b.date.localeCompare(a.date));
  const entries=dq?allEntries.filter(e=>(e.activity+' '+(e.note||'')).toLowerCase().includes(dq)):allEntries;
  return '<div class="pagehead"><div><h2>NHẬT KÝ LUYỆN TẬP</h2><p class="sub">Ghi nhanh mỗi buổi tập để theo dõi khối lượng tuần và nuôi biểu đồ tiến độ thể lực.</p></div></div>'
  +'<div class="diary-summary">'
  +'<div class="ds-goal"><b>'+totalMin+' / 150 phút</b><span>Mục tiêu tuần ('+goalPct+'%)</span><div class="ds-bar"><i style="width:'+goalPct+'%"></i></div></div>'
  +'<div class="ds-item"><b>'+db.diary.length+'</b><span>Buổi tập đã ghi</span></div>'
  +'<div class="ds-item"><b>'+streak()+' ngày</b><span>Chuỗi liên tiếp</span></div>'
  +'<div class="ds-item"><b>'+Math.round(totalMin/7)+' phút</b><span>Trung bình / ngày</span></div>'
  +'</div>'
  +'<div class="diary-layout">'
  +'<div>'
  +'<div class="card listcard" style="margin-bottom:16px"><h3>✍️ Ghi buổi tập mới</h3>'
  +'<form data-form="diary">'
  +'<div class="frow"><div class="field"><label>Ngày tập</label><input type="date" name="date" value="'+todayISO()+'" max="'+todayISO()+'"></div>'
  +'<div class="field"><label>Số phút</label><input type="number" id="diaryMinsInput" name="minutes" min="1" max="300" value="25">'
  +'<div class="preset-row"><button type="button" class="preset-btn" data-action="diary-preset" data-m="15">15p</button><button type="button" class="preset-btn" data-action="diary-preset" data-m="30">30p</button><button type="button" class="preset-btn" data-action="diary-preset" data-m="45">45p</button></div></div></div>'
  +'<div class="field" id="dAct"><label>Nội dung tập *</label><input name="activity" placeholder="VD: Squat + bật nhảy theo tuần 13"><span class="err">Nhập nội dung buổi tập (≥ 3 ký tự).</span></div>'
  +'<div class="frow"><div class="field"><label>Quãng chạy (m)</label><input type="number" name="distance" min="0" max="50000" placeholder="VD: 800"></div><div class="field"><label>Số vòng</label><input type="number" name="laps" min="0" max="200" placeholder="VD: 2"></div></div>'
  +'<div class="field"><label>Động tác chính (tuỳ chọn)</label><select name="videoId"><option value="">— Không gắn video —</option>'+db.videos.map(v=>'<option value="'+v.id+'">'+esc(v.title)+'</option>').join('')+'</select></div>'
  +'<div class="field"><label>Cường độ (1 nhẹ → 5 tối đa)</label><div class="seg" id="intSeg">'+[1,2,3,4,5].map(n=>'<button type="button" data-action="diary-int" data-v="'+n+'" class="'+(ui.diary.intensity===n?'on':'')+'">'+n+'</button>').join('')+'</div></div>'
  +'<div class="field"><label>Cảm nhận cơ thể</label><div class="feels">'+Object.keys(FEELS).map(f=>'<button type="button" data-action="diary-feel" data-v="'+f+'" class="'+(ui.diary.feel===f?'on':'')+'"><span>'+FEELS[f]+'</span><span>'+FEEL_LABELS[f]+'</span></button>').join('')+'</div></div>'
  +'<div class="field"><label>Ghi chú</label><textarea name="note" placeholder="Động tác nào còn khó? Cảm giác sau buổi tập?"></textarea></div>'
  +'<button class="btn btn-p" type="submit" style="width:100%">📔 Lưu vào nhật ký</button>'
  +'</form></div>'
  +'<div class="card chart-card"><h3>⏱ Phút luyện 7 ngày</h3><div class="csub">Cột cam là ngày hôm nay</div><div class="chart-box"><canvas id="diaryChart"></canvas></div></div>'
  +'</div>'
  +'<div><div class="diary-hist-head"><h3 style="font-size:15px;font-weight:800;color:var(--pine)">Lịch sử buổi tập ('+entries.length+')</h3><input type="search" data-input="diary-q" value="'+esc(ui.diary.q||'')+'" placeholder="Lọc theo bài tập hoặc ghi chú…" aria-label="Lọc lịch sử buổi tập"></div>'
  +(entries.length?entries.map((e,idx)=>{const dp=dParts(e.date);const v=e.videoId?vid(e.videoId):null;
    return '<div class="dentry" style="animation-delay:'+(Math.min(idx,8)*.03)+'s"><div class="ddate"><b>'+dp.day+'</b><span>'+dp.mon+'</span></div>'
    +'<div class="dbody"><b>'+esc(e.activity)+'</b>'+(e.note?'<div class="dnote">'+esc(e.note)+'</div>':'')
    +'<div class="dmeta"><span class="chip green">⏱ '+e.minutes+' phút</span>'+(e.distance?'<span class="chip cyan">🏃 '+e.distance+'m</span>':'')+(e.laps?'<span class="chip purple">🔁 '+e.laps+' vòng</span>':'')+'<span class="chip '+(e.intensity>=4?'orange':e.intensity>=3?'gold':'cyan')+'">Cường độ '+e.intensity+'/5</span><span class="chip mut">'+FEELS[e.feel]+' '+FEEL_LABELS[e.feel]+'</span>'+(v?'<span class="chip blue">🎬 '+esc(v.title)+'</span>':'')+'</div></div>'
    +'<div class="dtools"><button type="button" class="vtool" data-action="edit-diary" data-id="'+e.id+'" title="Sửa" aria-label="Sửa buổi tập">'+I.pencil+'</button><button type="button" class="vtool del" data-action="del-diary" data-id="'+e.id+'" title="Xoá" aria-label="Xoá buổi tập">'+I.trash+'</button></div></div>';}).join('')
   :'<div class="empty"><div class="big">📔</div>'+(dq?'Không có buổi tập nào khớp từ khóa.':'Chưa có buổi tập nào — ghi mục đầu tiên bên trái nhé!')+'</div>')
  +'</div></div>';
 },
 mount(){
  const wk=last7();
  barChart($('#diaryChart'),wk.map(x=>x.label),wk.map(x=>x.mins),{color:HUES[0],highlight:6,height:200});
 }
};

/* ================= TRANG TIẾN ĐỘ THỂ LỰC ================= */
// Trình bày các chỉ số thể lực và biểu đồ so sánh theo từng tuần.
PAGES['student/progress']={
 html(){
  const m=METRICS[ui.metric];
  const last=db.fitness[db.fitness.length-1],prev=db.fitness[db.fitness.length-2]||last;
  const pb=Object.keys(METRICS).map(k=>{
   const mm=METRICS[k];const cur=last[k],pv=prev[k];
   const diff=Math.round((cur-pv)*10)/10;
   const good=mm.better==='up'?diff>=0:diff<=0;
   const pct=mm.better==='up'?clamp(Math.round(cur/mm.goal*100),12,100):clamp(Math.round(mm.goal/Math.max(cur,0.1)*100),12,100);
   const isAct=ui.metric===k;
   return '<button type="button" class="pb-card'+(isAct?' active':'')+'" style="--pbc:'+mm.color+'" data-action="metric" data-k="'+k+'" aria-pressed="'+(isAct?'true':'false')+'">'
   +'<span class="pbl">'+mm.icon+' '+mm.label+'</span><b>'+cur+mm.unit+'</b>'
   +'<span class="pbt '+(good?'up':'down')+'">'+(diff===0?'→ giữ nguyên':(diff>0?'▲ +':'▼ ')+diff+mm.unit+' vs tuần trước')+'</span>'
   +'<div class="pb-prog" title="Đạt '+pct+'% mục tiêu ('+mm.goal+mm.unit+')"><i style="width:'+pct+'%"></i></div>'
   +'</button>';
  }).join('');
  return '<div class="pagehead"><div><h2>TIẾN ĐỘ THỂ LỰC</h2><p class="sub">Bấm vào từng thẻ chỉ số bên dưới để xem diễn biến qua '+db.fitness.length+' tuần và đối chiếu mục tiêu lớp 10A1.</p></div>'
  +'<button class="btn btn-p" data-action="add-measure">'+I.plus+' Ghi kết quả đo tuần '+esc(last.week)+'</button></div>'
  +'<div class="pb-grid">'+pb+'</div>'
  +'<div class="prog-grid">'
  +'<div class="card chart-card"><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-bottom:6px"><div><h3>'+m.icon+' '+m.label+' qua '+db.fitness.length+' tuần</h3><div class="csub">Đường đứt cam là mục tiêu học kỳ</div></div><span class="chip orange">🎯 Mục tiêu: '+m.goal+m.unit+'</span></div>'
  +'<div class="chart-box"><canvas id="lineCv"></canvas></div></div>'
  +'<div class="card chart-card"><h3>🕸 So với trung bình lớp</h3><div class="csub">Điểm quy đổi 0–10 cho 5 chỉ số (tuần '+esc(last.week)+')</div>'
  +'<div class="chart-box"><canvas id="radarCv"></canvas></div>'
  +'<div class="legend"><span><i style="background:#0e7a3d"></i>Bạn</span><span><i style="background:#f4632e"></i>TB lớp 10A1</span></div></div>'
  +'</div>'
  +'<div class="card chart-card"><h3>⏱ Khối lượng luyện tập 7 ngày (từ nhật ký)</h3><div class="csub">Mục tiêu khuyến nghị: ≥ 30 phút/ngày</div><div class="chart-box"><canvas id="barCv"></canvas></div></div>';
 },
 mount(){
  const m=METRICS[ui.metric];
  lineChart($('#lineCv'),db.fitness.map(f=>f.week),db.fitness.map(f=>f[ui.metric]),{color:m.color,goal:m.goal,unit:m.unit,height:260});
  const last=db.fitness[db.fitness.length-1];
  const keys=Object.keys(METRICS);
  radarChart($('#radarCv'),['Bật xa','Chạy 30m','Gập bụng','Dẻo','Sức bền'],keys.map(k=>normScore[k](last[k])),keys.map(k=>normScore[k](db.classAvg[k])),{height:260});
  const wk=last7();
  barChart($('#barCv'),wk.map(x=>x.label),wk.map(x=>x.mins),{color:HUES[1],highlight:6,height:200,min:30});
 }
};

/* ================= TRANG GIÁM SÁT & KIỂM TRA (HỌC SINH) ================= */
function buildPersonalCoachReport(s,allSubs){
 const v=vid(s.videoId);
 const a=analyzeSubmission(s,allSubs);
 const GOOD={
  jumpingJacks:['Nhịp bật tách chân và khép chân tương đối đều ở giai đoạn đầu.','Giữ được trục thân thẳng khi tiếp đất.'],
  squat:['Lưng giữ thẳng tốt trong pha hạ người xuống.','Khoảng cách hai bàn chân ổn định, vững trọng tâm.'],
  lunge:['Thân trên giữ thẳng, không bị gập bụng quá mức.','Bước chân có lực đẩy tốt khi trở về vị trí đứng.'],
  highKnees:['Tốc độ chuyển chân nhanh và dứt khoát.','Tư thế đầu và vai giữ ổn định khi chạy tại chỗ.'],
  pushUp:['Nhịp hạ và đẩy người lên rõ ràng, không vội vàng.','Bàn tay đặt chắc và thẳng hàng với vai.'],
  verticalJump:['Lực bật mạnh, giữ được phương thẳng đứng khi lên cao.','Tay đánh hỗ trợ tạo đà tốt.']
 };
 const strengths=(v&&GOOD[v.anim])?GOOD[v.anim]:['Hoàn thành đủ thời lượng bài tập và quay rõ toàn thân.','Tinh thần tự giác luyện tập và nộp bài đúng tuần học.'];
 const DRILLS={
  jumpingJacks:'Tập chậm lại 10 nhịp đầu để vung tay chạm đỉnh đầu, sau đó tăng dần lên nhịp '+a.tempo+'s.',
  squat:'Đặt một ghế thấp phía sau để tập cảm giác hạ hông song song sàn mà không chụm gối.',
  lunge:'Tập trước gương với nhịp 2s xuống – 1s giữ – 1s lên để ổn định thăng bằng hông.',
  highKnees:'Đặt hai tay ngang hông làm mốc chạm đùi trong 20 giây mỗi hiệp.',
  pushUp:'Tập chống đẩy nghiêng tay lên bục cao 40cm để rèn gồng cơ lõi không võng lưng.',
  verticalJump:'Tập tiếp đất êm 3 hiệp × 6 lần với độ khuỵu gối ~120–130° không phát tiếng động lớn.'
 };
 const drill=(v&&DRILLS[v.anim])?DRILLS[v.anim]:'Ôn lại video mẫu tốc độ 0.5× và quay góc nghiêng 45° ở lần nộp tiếp theo.';
 return {v,a,strengths,drill};
}
function replyCoachBot(s,q,allSubs){
 const {v,a,strengths,drill}=buildPersonalCoachReport(s,allSubs);
 const nq=normVN(q);
 if(nq.includes('lung')||nq.includes('tu the')||nq.includes('sua')||nq.includes('chinh')){
  return '💪 Mẹo chỉnh kỹ thuật cho bài '+(v?v.title:'này')+':\n'+a.issues.join(' ')+'\n👉 Bài tập bổ trợ: '+drill;
 }
 if(nq.includes('tho')||nq.includes('nhip')){
  return '🌬️ Nhịp thở & tốc độ khuyến nghị: hít vào ở pha chuẩn bị/hạ người, thở ra đều khi phát lực. Duy trì nhịp ~'+a.tempo+'s/lần như video vừa nộp.';
 }
 return '🏅 HLV AI nhận định bài «'+(v?v.title:'—')+'»:\n• Điểm mạnh: '+strengths[0]+'\n• Cần cải thiện: '+a.issues[0]+'\n• Gợi ý buổi tới: '+drill;
}
// Học sinh nộp bài kiểm tra bằng video (hiện khi trỏ vào), xem video hiện hữu cùng chatbot AI Huấn luyện viên cá nhân.
PAGES['student/supervision']={
 html(){
  const me=db.users.student.name;
  const mySubs=db.submissions.filter(s=>s.student===me).slice().sort((a,b)=>b.date.localeCompare(a.date));
  const myGraded=mySubs.filter(s=>s.status==='graded');
  const myQs=(db.questions||[]).filter(q=>q.student===me).slice().sort((a,b)=>b.date.localeCompare(a.date));
  const published=db.weeks.filter(w=>w.status==='published');
  const TOPICS=['Kỹ thuật động tác','An toàn & phòng tránh chấn thương','Quy định quay & nộp video','Chế độ tập luyện & hồi phục','Khác'];
  if(!ui.sup.sel||!mySubs.find(s=>s.id===ui.sup.sel))ui.sup.sel=mySubs.length?mySubs[0].id:null;
  const selSub=mySubs.find(s=>s.id===ui.sup.sel)||null;
  const coach=selSub?buildPersonalCoachReport(selSub,db.submissions):null;
  if(selSub&&coach&&!ui.sup.coachMsgs[selSub.id]){
   ui.sup.coachMsgs[selSub.id]=[{
    from:'bot',
    text:'Chào '+me.split(' ').slice(-1)[0]+'! Mình đã xem bài «'+(coach.v?coach.v.title:'—')+'» (~'+coach.a.reps+' nhịp / '+coach.a.dur+'s).\n✅ Làm tốt: '+coach.strengths[0]+'\n⚠️ Cần chỉnh: '+coach.a.issues[0]+'\n🎯 Gợi ý: '+coach.drill
   }];
  }
  const coachMsgs=selSub?(ui.sup.coachMsgs[selSub.id]||[]):[];
  const supTab=ui.sup.tab||'subs';
  const selTotal=selSub&&selSub.status==='graded'&&selSub.scores?gradeTotal(selSub.scores):null;
  const selGl=selTotal!==null?gradeLabel(selTotal):null;

  return '<div class="pagehead"><div><span class="kicker">Học sinh lớp 10A1 · Kiểm tra &amp; HLV AI</span><h2>GIÁM SÁT &amp; KIỂM TRA</h2><p class="sub">Nộp video thực hành, xem lại phân tích động tác AI &amp; HLV cá nhân hoặc đặt câu hỏi trực tiếp cho giáo viên.</p></div></div>'
  +'<div class="mini-stat">'
  +'<div class="ms"><b>'+mySubs.length+'</b><span>video đã nộp</span></div>'
  +'<div class="ms"><b>'+myGraded.length+'</b><span>bài đã chấm điểm</span></div>'
  +'<div class="ms"><b>'+(mySubs.length-myGraded.length)+'</b><span>bài chờ chấm</span></div>'
  +'<div class="ms"><b>'+myQs.length+'</b><span>câu hỏi gửi thầy</span></div>'
  +'</div>'

  +(function(){
   const ls=loadLiveState();
   return '<div class="livecall-banner'+(ls.active?' on':'')+'">'
    +'<div class="lc-info"><span class="live-dot"></span><span>'+(ls.active?'Giáo viên đang mở phòng Live (<b>'+esc(ls.roomCode)+'</b>) — nhập mã để vào tập trực tiếp!':'Nhập mã phòng do Giáo viên cung cấp để gọi Video Live trực tiếp:')+'</span></div>'
    +'<form class="livecall-join-form" data-form="live-join"><input name="code" maxlength="10" placeholder="Mã phòng (VD: SC4829)" value="'+(ls.active?esc(ls.roomCode):'')+'" aria-label="Mã phòng Live" autocomplete="off"><button type="submit" class="btn btn-o btn-sm">📹 Tham gia bằng mã</button></form>'
    +'</div>';
  })()

  +'<div class="sup-nav-tabs" role="tablist" aria-label="Chức năng giám sát">'
  +'<button type="button" class="sup-nav-tab'+(supTab==='subs'?' active':'')+'" data-action="sup-tab" data-tab="subs">📤 Nộp bài &amp; Bài đã nộp ('+mySubs.length+')</button>'
  +'<button type="button" class="sup-nav-tab'+(supTab==='review'?' active':'')+'" data-action="sup-tab" data-tab="review">🤖 Video &amp; Phân tích AI</button>'
  +'<button type="button" class="sup-nav-tab'+(supTab==='qa'?' active':'')+'" data-action="sup-tab" data-tab="qa">💬 Hỏi giáo viên ('+myQs.length+')</button>'
  +'</div>'

  +(supTab==='subs'?(
    '<div class="sup-two-col">'
    +'<section class="card sup-panel-card">'
    +'<div class="sup-panel-head"><div><h3>📤 Nộp video thực hành mới</h3><p>Chọn tuần học, động tác và tải lên video tập luyện (MP4, MOV, WebM).</p></div></div>'
    +'<form data-form="student-submit" class="sup-form">'
    +'<div class="frow"><div class="field"><label>Tuần học</label><select name="weekId">'+published.map(w=>'<option value="'+w.id+'"'+(w.id===ui.studentWeek?' selected':'')+'>'+esc(w.label)+'</option>').join('')+'</select></div>'
    +'<div class="field"><label>Động tác kiểm tra</label><select name="videoId">'+db.videos.map(v=>'<option value="'+v.id+'">'+esc(v.title)+' ('+esc(v.cat)+')</option>').join('')+'</select></div></div>'
    +'<div class="field"><label>Tệp video thực hành</label>'
    +'<label class="sup-dropzone"><span class="sup-dz-ico">🎬</span><span class="sup-dz-title">Chọn video từ máy hoặc điện thoại</span><span class="sup-file-meta" id="subFileMeta">Chưa chọn tệp (có thể bỏ trống để thử nhanh bằng video mẫu).</span><input type="file" name="videoFile" accept="video/*" data-input="sub-video-file"></label>'
    +'</div>'
    +'<div class="field"><label>Ghi chú gửi giáo viên</label><textarea name="note" rows="3" placeholder="VD: Em quay góc nghiêng 45 độ, nhờ thầy kiểm tra độ sâu Squat…"></textarea></div>'
    +'<button class="btn btn-p" type="submit" style="width:100%">📤 Nộp bài &amp; Phân tích AI</button>'
    +'</form>'
    +'</section>'

    +'<section class="card sup-panel-card">'
    +'<div class="sup-panel-head"><div><h3>📋 Bài đã nộp ('+mySubs.length+')</h3><p>Chọn một bài để xem lại video, mô hình 3D và nhận xét từ giáo viên.</p></div></div>'
    +'<div class="sup-list-scroll">'
    +(mySubs.length?mySubs.map(s=>{
      const v=vid(s.videoId);const w=week(s.weekId);
      const total=s.status==='graded'&&s.scores?gradeTotal(s.scores):null;
      const gl=total!==null?gradeLabel(total):null;
      const isSel=selSub&&selSub.id===s.id;
      return '<div class="sup-sub-item'+(isSel?' sel':'')+'">'
      +'<div style="display:flex;gap:8px;align-items:center;justify-content:space-between;flex-wrap:wrap">'
      +'<div><b style="font-size:13.5px">'+esc(v?v.title:'—')+'</b><div style="font-size:11.5px;color:var(--mut)">'+esc(w?w.label:'')+' · '+fmtDateVN(s.date)+' · '+esc(s.fileName||'video_mau.mp4')+'</div></div>'
      +'<span class="chip '+(s.status==='pending'?'warn':gl[1])+'">'+(s.status==='pending'?'⏳ Chờ chấm':'🏅 '+total.toFixed(1)+'/10')+'</span>'
      +'</div>'
      +(s.status==='graded'&&s.comment?'<div class="sup-reply"><b>📌 Thầy nhận xét:</b>'+esc(s.comment)+'</div>':'')
      +'<div style="margin-top:8px;display:flex;justify-content:flex-end"><button type="button" class="btn btn-sm '+(isSel?'btn-p':'btn-g')+'" data-action="sup-sel" data-id="'+s.id+'">▶ Xem Video &amp; AI</button></div>'
      +'</div>';
     }).join('')
     :'<div class="empty" style="padding:24px">Chưa có bài nộp nào.</div>')
    +'</div></section>'
    +'</div>'
   ):supTab==='qa'?(
    '<div class="sup-two-col">'
    +'<section class="card sup-panel-card">'
    +'<div class="sup-panel-head"><div><h3>💬 Đặt câu hỏi cho Giáo viên</h3><p>Thắc mắc về kỹ thuật động tác, lịch tập hoặc điểm số sẽ được giáo viên giải đáp trực tiếp.</p></div></div>'
    +'<form data-form="student-question" class="sup-form">'
    +'<div class="field"><label>Chủ đề câu hỏi</label><select name="topic">'+TOPICS.map(t=>'<option value="'+esc(t)+'">'+esc(t)+'</option>').join('')+'</select></div>'
    +'<div class="field" id="qTextField"><label>Nội dung câu hỏi *</label><textarea name="question" rows="4" placeholder="VD: Thầy ơi khi Squat lưng em hơi gù về trước thì sửa thế nào ạ?"></textarea><span class="err">Vui lòng nhập nội dung câu hỏi (≥ 5 ký tự).</span></div>'
    +'<button class="btn btn-o" type="submit" style="width:100%">✉️ Gửi câu hỏi cho Giáo viên</button>'
    +'</form>'
    +'</section>'

    +'<section class="card sup-panel-card">'
    +'<div class="sup-panel-head"><div><h3>📨 Hỏi đáp với Giáo viên ('+myQs.length+')</h3><p>Theo dõi trạng thái phản hồi và lời khuyên từ giáo viên bộ môn.</p></div></div>'
    +'<div class="sup-list-scroll">'
    +(myQs.length?myQs.map(q=>'<div class="sup-sub-item">'
      +'<div style="display:flex;gap:6px;align-items:center;justify-content:space-between;flex-wrap:wrap">'
      +'<span class="chip blue">'+esc(q.topic)+'</span>'
      +'<div style="display:flex;gap:6px;align-items:center"><span class="chip '+(q.status==='answered'?'ok':'warn')+'">'+(q.status==='answered'?'✔ Đã trả lời':'⏳ Chờ trả lời')+'</span><button type="button" class="vtool del" data-action="del-question" data-id="'+q.id+'" title="Xoá câu hỏi" aria-label="Xóa câu hỏi">'+I.trash+'</button></div>'
      +'</div>'
      +'<div style="font-size:13px;font-weight:600;margin-top:8px;line-height:1.45">'+esc(q.question)+'</div>'
      +(q.status==='answered'&&q.reply?'<div class="sup-reply"><b>📌 Giáo viên ('+fmtDateVN(q.replyDate)+'):</b>'+esc(q.reply)+'</div>':'')
      +'</div>').join('')
     :'<div class="empty" style="padding:24px">Bạn chưa gửi câu hỏi nào.</div>')
    +'</div></section>'
    +'</div>'
   ):(
    '<div class="sup-review-grid">'
    +(selSub&&coach?(
      '<div class="card coach-video-card">'
      +'<div class="coach-card-head">'
      +'<div class="coach-av">🎬</div>'
      +'<div style="flex:1;min-width:0"><b>Video bài nộp</b><span class="cc-status">'+esc(selSub.fileName||'video_mau.mp4')+' · 🗓 Nộp '+fmtDateVN(selSub.date)+'</span></div>'
      +'<span class="cc-chip">'+(selSub.status==='pending'?'⏳ Chờ chấm':'🏅 '+selTotal.toFixed(1)+'/10')+'</span>'
      +'</div>'
      +'<div class="coach-video">'
      +(function(){const src=selSub.minioUrl||(window.__localSubUrls&&window.__localSubUrls[selSub.id])||selSub.localDataUrl||'';return src?'<video id="supSubVideo" src="'+esc(src)+'" controls playsinline preload="metadata"></video>':(coach.v?playerHTML('sup_pv'):'');})()
      +'<div class="coach-video-meta">'
      +'<b>🎬 '+esc(coach.v?coach.v.title:'—')+'</b>'
      +'<span class="bot-rep-pill">🔁 ~'+coach.a.reps+' nhịp</span>'
      +'<span class="chip mut">⏱ '+coach.a.tempo+'s/nhịp · 🕒 '+coach.a.dur+'s</span>'
      +'</div>'
      +'</div>'
      +(typeof poseAiCardHTML==='function'?poseAiCardHTML(selSub,'student'):'')
      +'</div>'

      +'<div class="card coach-chat-card">'
      +'<div class="coach-card-head">'
      +'<div class="coach-av">🏋️</div>'
      +'<div style="flex:1;min-width:0"><b>AI Huấn luyện viên cá nhân</b><span class="cc-status"><span class="cc-dot"></span>Trực tuyến · Nhận định trực tiếp video</span></div>'
      +'</div>'
      +'<div class="coach-bot">'
      +(selSub.status==='graded'&&selSub.comment?'<div class="sup-reply"><b>📌 Nhận xét của giáo viên:</b>'+esc(selSub.comment)+'</div>':'')
      +'<div class="bot-msgs" id="coachMsgs">'+coachMsgs.map(m=>'<div class="bot-msg '+m.from+'">'+esc(m.text)+'</div>').join('')+'</div>'
      +'<div class="bot-chips">'
      +'<button type="button" class="bot-chip" data-action="coach-ask" data-id="'+selSub.id+'" data-q="Cách sửa tư thế bài này?">💪 Sửa tư thế</button>'
      +'<button type="button" class="bot-chip" data-action="coach-ask" data-id="'+selSub.id+'" data-q="Nhịp thở chuẩn khi tập?">🌬️ Nhịp thở</button>'
      +'<button type="button" class="bot-chip" data-action="coach-ask" data-id="'+selSub.id+'" data-q="Mục tiêu lần nộp tới?">🎯 Mục tiêu</button>'
      +'</div>'
      +'<form class="bot-form" data-form="coach-chat" data-id="'+selSub.id+'"><input name="msg" placeholder="Nhắn hỏi HLV AI về động tác…" autocomplete="off"><button class="btn btn-p btn-sm" type="submit">Gửi</button></form>'
      +'</div>'
      +'</div>'
     ):'<div class="card sup-empty"><div class="empty"><div class="big">🏋️</div>Chưa có bài nộp nào. Chuyển sang mục «Nộp bài &amp; Bài đã nộp» để gửi video đầu tiên!</div></div>')
    +'</div>'
   ));
 },
 mount(){
  const me=db.users.student.name;
  const mySubs=db.submissions.filter(s=>s.student===me).slice().sort((a,b)=>b.date.localeCompare(a.date));
  const selSub=mySubs.find(s=>s.id===ui.sup.sel)||mySubs[0]||null;
  if(selSub&&!$('#supSubVideo')){
   const v=vid(selSub.videoId);
   if(v)mountPlayer('sup_pv',v.anim,{tempo:v.tempo,autoplay:true});
  }
  const cm=$('#coachMsgs');if(cm)cm.scrollTop=cm.scrollHeight;
 }
};

/* ================= CÁC HỘP THOẠI ================= */
// Tạo form thêm hoặc sửa video, giáo án, số đo và nhật ký.
function videoFormHTML(v){
 const isEdit=!!v;v=v||{title:'',cat:'Thể dục cơ bản',level:'Cơ bản',dur:45,anim:'jumpingJacks',tempo:1.1,steps:[]};
 return '<div class="modal-head"><h3>'+(isEdit?'🎬 Sửa video động tác':'🎬 Thêm video động tác')+'</h3><button class="xbtn" data-action="close-modal">'+I.x+'</button></div>'
 +'<div class="modal-body"><form data-form="video" data-id="'+(isEdit?v.id:'')+'">'
 +'<div class="field" id="vTitle"><label>Tên động tác *</label><input name="title" value="'+esc(v.title)+'" placeholder="VD: Bật cóc tại chỗ"><span class="err">Nhập tên động tác (≥ 4 ký tự).</span></div>'
 +'<div class="frow">'
 +'<div class="field"><label>Phân nhóm</label><select name="cat">'+Object.keys(CATS).map(c=>'<option'+(v.cat===c?' selected':'')+'>'+esc(c)+'</option>').join('')+'</select></div>'
 +'<div class="field"><label>Mức độ</label><select name="level">'+Object.keys(LEVELS).map(l=>'<option'+(v.level===l?' selected':'')+'>'+esc(l)+'</option>').join('')+'</select></div>'
 +'</div>'
 +'<div class="field"><label>Mẫu chuyển động (mô phỏng)</label><select name="anim">'+Object.keys(ANIMS).map(a=>'<option value="'+a+'"'+(v.anim===a?' selected':'')+'>'+ANIMS[a].label+'</option>').join('')+'</select></div>'
 +'<div class="frow">'
 +'<div class="field"><label>Thời lượng video (giây, tối đa 10s)</label><input type="number" name="dur" min="3" max="10" value="'+Math.min(v.dur||8,10)+'"></div>'
 +'<div class="field"><label>Giây / nhịp</label><input type="number" name="tempo" min="0.4" max="6" step="0.05" value="'+v.tempo+'"></div>'
 +'</div>'
 +'<div class="field"><label>Tệp video bài giảng thực tế (tùy chọn — lưu lên MinIO)</label><input type="file" name="lectureFile" accept="video/*"></div>'
 +'<div class="field" id="vSteps"><label>Các bước kỹ thuật * (mỗi dòng 1 bước)</label><textarea name="steps" placeholder="Bước 1…\nBước 2…">'+esc(v.steps.join('\n'))+'</textarea><span class="err">Cần ít nhất 2 bước hướng dẫn.</span></div>'
 +'<button class="btn btn-p" type="submit" style="width:100%">'+(isEdit?'💾 Lưu thay đổi':'➕ Thêm vào thư viện')+'</button>'
 +'</form></div>';
}
function weekFormHTML(){
 const n=db.weeks.length+11;
 return '<div class="modal-head"><h3>📅 Tạo giáo án tuần mới</h3><button class="xbtn" data-action="close-modal">'+I.x+'</button></div>'
 +'<div class="modal-body"><form data-form="week-new">'
 +'<div class="frow"><div class="field"><label>Tên tuần</label><input name="label" value="Tuần '+n+'"></div><div class="field"><label>Thời gian</label><input name="range" placeholder="08 – 13/12"></div></div>'
 +'<div class="field"><label>Chủ đề bài học</label><input name="theme" placeholder="VD: Phát triển sức bền aerobic"></div>'
 +'<button class="btn btn-p" type="submit" style="width:100%">Tạo tuần (3 khối trống)</button></form></div>';
}
function addItemHTML(wId,bId){
 return '<div class="modal-head"><h3>🧩 Thêm động tác vào giáo án</h3><button class="xbtn" data-action="close-modal">'+I.x+'</button></div>'
 +'<div class="modal-body"><form data-form="item-add" data-w="'+wId+'" data-b="'+bId+'">'
 +'<div class="field"><label>Chọn video động tác</label><select name="videoId">'+db.videos.map(v=>'<option value="'+v.id+'">'+CATS[v.cat].emoji+' '+esc(v.title)+'</option>').join('')+'</select></div>'
 +'<div class="frow"><div class="field"><label>Số hiệp</label><input type="number" name="sets" min="1" max="10" value="3"></div>'
 +'<div class="field"><label>Số lần / thời gian mỗi hiệp</label><input name="reps" value="12 lần"></div></div>'
 +'<div class="field"><label>Lưu ý cho học sinh</label><input name="note" placeholder="VD: Giữ lưng thẳng, tiếp đất êm"></div>'
 +'<button class="btn btn-p" type="submit" style="width:100%">➕ Thêm vào khối</button></form></div>';
}
function measureFormHTML(){
 const last=db.fitness[db.fitness.length-1];
 return '<div class="modal-head"><h3>📏 Ghi kết quả đo thể lực</h3><button class="xbtn" data-action="close-modal">'+I.x+'</button></div>'
 +'<div class="modal-body"><form data-form="measure">'
 +'<div class="field"><label>Nhãn tuần</label><input name="week" value="T'+(parseInt(last.week.slice(1))+1)+'"></div>'
 +Object.keys(METRICS).map(k=>'<div class="field"><label>'+METRICS[k].icon+' '+METRICS[k].label+' ('+METRICS[k].unit.trim()+')</label><input type="number" step="0.1" name="'+k+'" value="'+last[k]+'"></div>').join('')
 +'<button class="btn btn-p" type="submit" style="width:100%">📈 Lưu & cập nhật biểu đồ</button></form></div>';
}
function diaryEditHTML(e){
 return '<div class="modal-head"><h3>📔 Sửa buổi tập</h3><button class="xbtn" data-action="close-modal">'+I.x+'</button></div>'
 +'<div class="modal-body"><form data-form="diary-edit" data-id="'+e.id+'">'
 +'<div class="frow"><div class="field"><label>Ngày</label><input type="date" name="date" value="'+e.date+'" max="'+todayISO()+'"></div>'
 +'<div class="field"><label>Số phút</label><input type="number" name="minutes" min="1" max="300" value="'+e.minutes+'"></div></div>'
 +'<div class="field"><label>Nội dung</label><input name="activity" value="'+esc(e.activity)+'"></div>'
 +'<div class="field"><label>Ghi chú</label><textarea name="note">'+esc(e.note)+'</textarea></div>'
 +'<button class="btn btn-p" type="submit" style="width:100%">💾 Lưu thay đổi</button></form></div>';
}

/* ================= TRANG GIẢI ĐẤU & SỰ KIỆN THỂ THAO ================= */
function fmtClockVN(d){
 return d.toLocaleTimeString('vi-VN',{hour12:false})+' · '+d.toLocaleDateString('vi-VN');
}
function fmtDTShort(iso){
 try{const d=new Date(iso);return d.toLocaleTimeString('vi-VN',{hour:'2-digit',minute:'2-digit'})+' '+d.toLocaleDateString('vi-VN');}catch(e){return iso;}
}
function tourFormHTML(editId){
 const t=editId?(db.tournaments||[]).find(x=>x.id===editId):null;
 const d1=t?new Date(t.startTime):new Date(Date.now()+60*60000);
 const d2=t?new Date(t.endTime):new Date(Date.now()+240*60000);
 const toLocal=d=>new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,16);
 const sports=['Điền kinh','Thể lực','Bóng đá','Bơi lội','Thể dục nhịp điệu'];
 return '<div class="modal-head"><h3>'+(t?'✏️ Chỉnh sửa thông tin giải đấu':'🏆 Tạo sự kiện / giải đấu mới')+'</h3><button class="xbtn" data-action="close-modal">'+I.x+'</button></div>'
 +'<div class="modal-body"><form data-form="'+(t?'tour-edit':'tour-create')+'"'+(t?' data-id="'+t.id+'"':'')+'>'
 +'<div class="field" id="tTitleField"><label>Tên giải đấu / sự kiện *</label><input name="title" value="'+esc(t?t.title:'')+'" placeholder="VD: Giải Bật xa Khối 10 mở rộng"><span class="err">Nhập tên giải đấu (≥ 4 ký tự).</span></div>'
 +'<div class="frow"><div class="field"><label>Môn thể thao</label><select name="sport">'+sports.map(sp=>'<option'+(t&&t.sport===sp?' selected':'')+'>'+sp+'</option>').join('')+'</select></div>'
 +'<div class="field"><label>Phạm vi tổ chức</label><input name="scope" value="'+esc(t?t.scope:'Toàn trường')+'" placeholder="VD: Khối 10 / Lớp 10A1"></div></div>'
 +'<div class="frow"><div class="field"><label>Bắt đầu</label><input type="datetime-local" name="startTime" value="'+toLocal(d1)+'"></div>'
 +'<div class="field"><label>Kết thúc</label><input type="datetime-local" name="endTime" value="'+toLocal(d2)+'"></div></div>'
 +'<div class="field"><label>Số lượng VĐV tối đa</label><input type="number" name="maxParticipants" min="5" max="500" value="'+(t?t.maxParticipants:40)+'"></div>'
 +'<div class="field"><label>Thông tin chi tiết / Thể lệ cuộc thi</label><textarea name="description" placeholder="Nhập thể lệ, quy định, địa điểm thi đấu...">'+(t?esc(t.description||''):'')+'</textarea></div>'
 +'<button class="btn btn-p" type="submit" style="width:100%">'+(t?'💾 Lưu cập nhật giải đấu':'🏆 Tạo &amp; công bố giải đấu')+'</button></form></div>';
}
function tourMediaModalHTML(tId,phase){
 const t=(db.tournaments||[]).find(x=>x.id===tId);if(!t)return '';
 const isBefore=phase==='before';
 return '<div class="modal-head"><h3>'+(isBefore?'📸 Tải ảnh / video TRƯỚC cuộc thi':'🎬 Tải ảnh / video SAU kết thúc')+'</h3><button class="xbtn" data-action="close-modal">'+I.x+'</button></div>'
 +'<div class="modal-body"><form data-form="tour-media-add" data-t="'+t.id+'" data-phase="'+phase+'">'
 +'<p style="font-size:13px;color:var(--mut);margin-bottom:12px">Giải đấu: <b style="color:var(--pine)">'+esc(t.title)+'</b></p>'
 +'<div class="field"><label>Loại tư liệu</label><select name="mediaType"><option value="image">🖼️ Hình ảnh</option><option value="video">🎬 Video</option></select></div>'
 +'<div class="field"><label>Chọn tệp ảnh / video từ máy (≤ 1.5MB)</label><input type="file" name="mediaFile" accept="image/*,video/*"></div>'
 +'<div class="field"><label>Hoặc dán đường dẫn URL ảnh / video</label><input name="mediaUrl" placeholder="https://... (nếu không tải tệp từ máy)"></div>'
 +'<div class="field"><label>Tiêu đề / Chú thích *</label><input name="note" required placeholder="VD: Khởi động trước giờ thi / Trao huy chương"></div>'
 +'<button class="btn btn-p" type="submit" style="width:100%">📤 Lưu tư liệu cuộc thi</button></form></div>';
}
function tourAddPartModalHTML(tId){
 const t=(db.tournaments||[]).find(x=>x.id===tId);if(!t)return '';
 return '<div class="modal-head"><h3>➕ Thêm học sinh tham gia giải</h3><button class="xbtn" data-action="close-modal">'+I.x+'</button></div>'
 +'<div class="modal-body"><form data-form="tour-part-add" data-t="'+t.id+'">'
 +'<p style="font-size:13px;color:var(--mut);margin-bottom:12px">Giải đấu: <b style="color:var(--pine)">'+esc(t.title)+'</b></p>'
 +'<div class="frow"><div class="field"><label>Họ tên học sinh *</label><input name="name" required placeholder="VD: Trần Văn Bình"></div>'
 +'<div class="field"><label>Lớp *</label><input name="className" required value="10A1" placeholder="10A1"></div></div>'
 +'<button class="btn btn-p" type="submit" style="width:100%">✔ Thêm vào danh sách VĐV</button></form></div>';
}
function awardModalHTML(tId,pIdx){
 const t=(db.tournaments||[]).find(x=>x.id===tId);if(!t||!t.participants[pIdx])return '';
 const p=t.participants[pIdx];
 const PRIZES=['','🥇 Giải Nhất','🥈 Giải Nhì','🥉 Giải Ba','🏅 Khuyến khích'];
 return '<div class="modal-head"><h3>🏅 Cập nhật thành tích &amp; Trao giải</h3><button class="xbtn" data-action="close-modal">'+I.x+'</button></div>'
 +'<div class="modal-body"><form data-form="tour-award" data-t="'+t.id+'" data-i="'+pIdx+'">'
 +'<p style="font-size:13.5px;margin-bottom:14px">Thí sinh: <b>'+esc(p.name)+'</b> ('+esc(p.className)+') — <b>'+esc(t.title)+'</b></p>'
 +'<div class="field"><label>Thành tích / Điểm số</label><input name="score" value="'+esc(p.score==='—'?'':p.score)+'" placeholder="VD: 195 cm hoặc 5.8s hoặc 9.0/10"></div>'
 +'<div class="field"><label>Danh hiệu / Giải thưởng</label><select name="prize">'+PRIZES.map(pr=>'<option value="'+esc(pr)+'"'+(p.prize===pr?' selected':'')+'>'+(pr||'— Chưa xếp giải —')+'</option>').join('')+'</select></div>'
 +'<button class="btn btn-o" type="submit" style="width:100%">💾 Lưu kết quả &amp; trao giải</button></form></div>';
}
function natEventsCardsHTML(events,me){
 if(!events.length)return '<div class="empty" style="padding:24px 12px"><div class="big">🏟️</div>Không có sự kiện nào ở trạng thái này.</div>';
 const showCount=Math.min(3,events.length);
 const offset=(ui.tour.natOffset||0)%events.length;
 const slice=[];
 for(let i=0;i<showCount;i++)slice.push(events[(offset+i)%events.length]);
 return slice.map((e,idx)=>{
  const st=eventStatus(e);
  const joined=Array.isArray(e.joinedBy)&&e.joinedBy.includes(me);
  return '<div class="nat-event-card'+(st.code==='live'?' is-live':'')+'" style="animation-delay:'+(idx*75)+'ms">'
  +'<div style="display:flex;justify-content:space-between;gap:6px;align-items:center;flex-wrap:wrap"><span class="chip '+st.cls+'">'+st.label+'</span><span class="chip blue" data-live-event="'+e.id+'">'+st.timeText+'</span></div>'
  +'<b style="font-size:14px;line-height:1.35;color:var(--pine)">'+esc(e.title)+'</b>'
  +'<div style="font-size:12px;color:var(--mut)">📍 '+esc(e.province)+' · '+esc(e.venue)+'</div>'
  +'<div style="font-size:12px;color:var(--green-deep);font-weight:700">🏅 '+esc(e.sport)+' · 👥 '+e.participants+' VĐV</div>'
  +(e.liveNote?'<div style="font-size:11.5px;color:var(--ink);background:rgba(243,244,238,.8);padding:6px 9px;border-radius:8px">📡 '+esc(e.liveNote)+'</div>':'')
  +'<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding-top:4px">'
  +'<span style="font-size:11px;color:var(--mut)">'+fmtDTShort(e.startTime)+'</span>'
  +'<button class="btn btn-sm '+(joined?'btn-p':'btn-g')+'" data-action="toggle-event" data-id="'+e.id+'">'+(joined?'🔔 Đang theo dõi':'+ Theo dõi')+'</button>'
  +'</div></div>';
 }).join('');
}
function tourMediaGridHTML(items,tId,phase,isTeacher){
 if(!items||!items.length)return '<div style="font-size:12.5px;color:var(--mut);padding:8px 0">Chưa có hình ảnh / video nào được tải lên.</div>';
 return '<div class="tour-media-grid">'+items.map(m=>'<div class="tour-media-item">'
  +(m.type==='video'
    ?'<video src="'+esc(m.url)+'" controls preload="metadata"></video>'
    :'<img src="'+esc(m.url)+'" alt="'+esc(m.note||m.name)+'">')
  +'<div class="tour-media-cap"><span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap" title="'+esc(m.note||m.name)+'">'+esc(m.note||m.name)+'</span>'
  +(isTeacher?'<button class="btn btn-d btn-sm" style="padding:2px 7px;font-size:11px" data-action="tour-media-del" data-t="'+tId+'" data-phase="'+phase+'" data-m="'+m.id+'" title="Xóa" aria-label="Xóa tư liệu '+esc(m.note||m.name)+'">✕</button>':'')
  +'</div></div>').join('')+'</div>';
}
function tournamentsHTML(role){
 const me=db.users[role]?db.users[role].name:'';
 const isTeacher=role==='teacher';
 const f=ui.tour.filter;
 const sf=ui.tour.schoolFilter||'all';
 const tq=(ui.tour.q||'').trim().toLowerCase();
 const tsp=ui.tour.sport||'all';
 const pq=(ui.tour.partQ||'').trim().toLowerCase();
 const pf=ui.tour.partFilter||'all';
 const events=(db.nationalEvents||[]).filter(e=>f==='all'||eventStatus(e).code===f);
 const allTours=(db.tournaments||[]).slice();
 const sportOpts=[...new Set(allTours.map(t=>t.sport).filter(Boolean))];
 const tours=allTours.filter(t=>{
  if(sf!=='all'&&eventStatus(t).code!==sf)return false;
  if(tsp!=='all'&&t.sport!==tsp)return false;
  if(tq&&!((t.title+' '+t.sport+' '+t.scope).toLowerCase().includes(tq)))return false;
  return true;
 });
 const liveJoined=liveJoinedEvents(role);
 const totalPart=allTours.reduce((a,t)=>a+(t.participants?t.participants.length:0),0);
 const totalUnscored=allTours.reduce((a,t)=>a+(t.participants?t.participants.filter(p=>!p.score||p.score==='—').length:0),0);
 const totalCheckedIn=allTours.reduce((a,t)=>a+(t.participants?t.participants.filter(p=>p.checkedIn).length:0),0);

 return '<div class="pagehead"><div><span class="kicker">Thời gian thực · Toàn quốc &amp; Nhà trường</span><h2>GIẢI ĐẤU &amp; SỰ KIỆN THỂ THAO</h2><p class="sub">Theo dõi sự kiện thể thao trên cả nước'+(isTeacher?', quản lý tổ chức, điểm danh giám sát VĐV và chấm thành tích giải đấu cấp trường.':', đăng ký tham gia và xem kết quả các giải đấu cấp trường.')+'</p></div>'
 +'<div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap">'
 +'<div class="tour-clock" id="tourClock">⏰ '+fmtClockVN(new Date())+'</div>'
 +(isTeacher?'<button class="btn btn-o" data-action="tour-new">'+I.plus+' Tạo sự kiện / giải đấu</button>':'')
 +'</div></div>'
 +(liveJoined.length?
   '<div class="tour-live-bar"><span class="live-dot"></span><div style="flex:1;min-width:220px"><b style="font-size:13.5px;color:var(--orange-deep)">🔔 Thông báo: Bạn có '+liveJoined.length+' sự kiện tham gia đang diễn ra trực tiếp!</b><div style="font-size:12.5px;color:var(--ink);margin-top:2px">'+liveJoined.map(x=>'<span class="chip danger" style="margin-right:6px;margin-top:4px">['+esc(x.kind)+'] '+esc(x.title)+'</span>').join('')+'</div></div></div>'
  :'')

 +'<div class="tour-main-layout">'
 +'<div>'
 +'<div class="tour-toolbar">'
 +'<div><h3 style="font-size:17px;color:var(--pine)">🏆 Giải đấu cấp trường</h3><span style="font-size:12px;color:var(--mut)">Hiển thị '+tours.length+' / '+allTours.length+' giải đấu · Bấm vào giải để '+(isTeacher?'quản lý &amp; giám sát':'xem chi tiết')+'</span></div>'
 +'<div class="filters" style="gap:5px;margin:0">'
 +'<button class="fchip'+(sf==='all'?' active':'')+'" style="padding:5px 11px;font-size:12px" data-action="tour-school-filter" data-f="all">Tất cả</button>'
 +'<button class="fchip'+(sf==='live'?' active':'')+'" style="padding:5px 11px;font-size:12px" data-action="tour-school-filter" data-f="live">Đang diễn ra</button>'
 +'<button class="fchip'+(sf==='upcoming'?' active':'')+'" style="padding:5px 11px;font-size:12px" data-action="tour-school-filter" data-f="upcoming">Sắp tới</button>'
 +'<button class="fchip'+(sf==='ended'?' active':'')+'" style="padding:5px 11px;font-size:12px" data-action="tour-school-filter" data-f="ended">Đã kết thúc</button>'
 +'</div></div>'
 +'<div class="tour-search-row">'
 +'<div class="searchbox">'+I.search+'<input id="tourSearchInput" value="'+esc(ui.tour.q||'')+'" placeholder="Tìm giải đấu theo tên, môn hoặc phạm vi..."></div>'
 +'<select id="tourSportSelect" aria-label="Lọc theo môn thể thao"><option value="all">Tất cả môn</option>'+sportOpts.map(sp=>'<option value="'+esc(sp)+'"'+(tsp===sp?' selected':'')+'>'+esc(sp)+'</option>').join('')+'</select>'
 +'</div>'
 +(isTeacher?
   '<div class="mini-stat">'
   +'<div class="ms"><b>'+allTours.length+'</b><span>giải đấu</span></div>'
   +'<div class="ms"><b>'+allTours.filter(t=>eventStatus(t).code==='live').length+'</b><span>đang diễn ra</span></div>'
   +'<div class="ms"><b>'+totalCheckedIn+'/'+totalPart+'</b><span>đã điểm danh</span></div>'
   +'<div class="ms"><b>'+totalUnscored+'</b><span>VĐV chờ chấm</span></div>'
   +'</div>':'')
 +'<div class="school-tour-list">'
 +(tours.length?tours.map(t=>{
   const st=eventStatus(t);
   const parts=t.participants||[];
   const expanded=ui.tour.sel===t.id;
   const joined=parts.some(p=>p.name===me);
   const winners=parts.filter(p=>p.prize);
   const checkedInCount=parts.filter(p=>p.checkedIn).length;
   const unscoredCount=parts.filter(p=>!p.score||p.score==='—').length;
   const fillPct=Math.min(100,Math.round((parts.length/Math.max(1,t.maxParticipants))*100));
   const mBefore=t.mediaBefore||[],mAfter=t.mediaAfter||[];
   const visibleParts=parts.map((p,idx)=>({p,idx})).filter(({p})=>{
    if(pf==='pending-checkin'&&p.checkedIn)return false;
    if(pf==='unscored'&&(p.score&&p.score!=='—'))return false;
    if(pf==='awarded'&&!p.prize)return false;
    if(pq&&!((p.name+' '+p.className).toLowerCase().includes(pq)))return false;
    return true;
   });
   return '<div class="school-tour-card'+(expanded?' expanded':'')+'">'
   +'<button class="school-tour-head" data-action="tour-toggle-expand" data-id="'+t.id+'" aria-expanded="'+(expanded?'true':'false')+'">'
   +'<span class="qav" style="background:linear-gradient(140deg,var(--orange),var(--gold))">🏆</span>'
   +'<span style="flex:1;min-width:0"><b style="font-size:15px;color:var(--pine);display:block">'+esc(t.title)+'</b>'
   +'<span style="font-size:12px;color:var(--mut);display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-top:2px">'
   +'<span>'+esc(t.sport)+' · '+esc(t.scope)+' · '+parts.length+'/'+t.maxParticipants+' VĐV</span>'
   +'<span class="tour-prog" title="Tỷ lệ đăng ký: '+fillPct+'%"><i style="width:'+fillPct+'%"></i></span>'
   +'</span></span>'
   +(t.locked?'<span class="chip mut">🔒 Khóa ĐK</span>':'')
   +(isTeacher&&unscoredCount?'<span class="chip warn">Chờ chấm: '+unscoredCount+'</span>':'')
   +(joined&&!isTeacher?'<span class="chip ok">Đã đăng ký</span>':'')
   +'<span class="chip '+st.cls+'">'+st.label+'</span>'
   +'<span class="school-tour-chev" aria-hidden="true">▾</span>'
   +'</button>'
   +(expanded?
     '<div class="school-tour-body">'
     +'<div class="tour-detail-head">'
     +'<div class="tour-detail-meta"><span>⏱ <b>'+fmtDTShort(t.startTime)+'</b> → <b>'+fmtDTShort(t.endTime)+'</b></span><span class="chip blue">'+st.timeText+'</span>'+(isTeacher?'<span class="chip ok">Có mặt: '+checkedInCount+'/'+parts.length+'</span>':'')+'</div>'
     +'<div style="display:flex;gap:7px;flex-wrap:wrap">'
     +(isTeacher?
       '<button class="btn btn-sm btn-g" data-action="tour-edit" data-id="'+t.id+'">✏️ Sửa</button>'
       +'<button class="btn btn-sm btn-g" data-action="tour-add-part" data-id="'+t.id+'">➕ Thêm VĐV</button>'
       +'<button class="btn btn-sm '+(t.locked?'btn-o':'btn-g')+'" data-action="toggle-tour-lock" data-id="'+t.id+'">'+(t.locked?'🔓 Mở ĐK':'🔒 Khóa ĐK')+'</button>'
       +'<button class="btn btn-sm btn-g" data-action="tour-export-csv" data-id="'+t.id+'">📥 Xuất CSV</button>'
       +'<button class="btn btn-sm btn-d" data-action="del-tour" data-id="'+t.id+'">'+I.trash+' Xóa giải</button>'
      :(t.locked&&!joined
        ?'<button class="btn btn-sm btn-g" disabled>🔒 Đã khóa đăng ký</button>'
        :'<button class="btn btn-sm '+(joined?'btn-d':'btn-p')+'" data-action="toggle-tour" data-id="'+t.id+'">'+(joined?'✕ Hủy tham gia':'✋ Đăng ký tham gia')+'</button>'))
     +'</div></div>'
     +(t.description?'<div style="background:#f2f7ec;border:1px solid #d7e6c9;border-radius:12px;padding:11px 14px;font-size:13px;color:var(--ink)"><b>📋 Thể lệ &amp; Thông tin:</b> '+esc(t.description)+'</div>':'')
     +(winners.length?'<div class="tour-section-block"><div class="tour-section-title"><b style="color:var(--orange-deep)">🏅 Bảng vàng đạt giải ('+winners.length+')</b></div>'
      +winners.map(w=>'<div class="winner-row has-prize"><div><b>'+esc(w.prize)+'</b> — <b>'+esc(w.name)+'</b> <span class="chip mut">Lớp '+esc(w.className)+'</span></div><span class="chip ok">Thành tích: '+esc(w.score||'—')+'</span></div>').join('')+'</div>':'')
     +'<div class="tour-section-block">'
     +'<div class="tour-section-title"><b style="color:var(--mut)">👥 Danh sách VĐV ('+parts.length+' / '+t.maxParticipants+')</b>'
     +(isTeacher?'<span style="font-size:12px;color:var(--mut);font-weight:700">Điểm danh: '+checkedInCount+'/'+parts.length+' · Chưa chấm: '+unscoredCount+'</span>':'')
     +'</div>'
     +(isTeacher&&parts.length?
       '<div class="part-tools">'
       +'<input id="partSearchInput" value="'+esc(ui.tour.partQ||'')+'" placeholder="Tìm VĐV theo tên hoặc lớp...">'
       +'<button class="fchip'+(pf==='all'?' active':'')+'" style="padding:4px 10px;font-size:11.5px" data-action="part-filter" data-f="all">Tất cả</button>'
       +'<button class="fchip'+(pf==='pending-checkin'?' active':'')+'" style="padding:4px 10px;font-size:11.5px" data-action="part-filter" data-f="pending-checkin">Chờ điểm danh</button>'
       +'<button class="fchip'+(pf==='unscored'?' active':'')+'" style="padding:4px 10px;font-size:11.5px" data-action="part-filter" data-f="unscored">Chưa chấm</button>'
       +'<button class="fchip'+(pf==='awarded'?' active':'')+'" style="padding:4px 10px;font-size:11.5px" data-action="part-filter" data-f="awarded">Đạt giải</button>'
       +'</div>':'')
     +(visibleParts.length?visibleParts.map(({p,idx})=>'<div class="winner-row'+(p.prize?' has-prize':'')+'">'
       +'<div><b>'+esc(p.name)+'</b> <span class="chip mut">Lớp '+esc(p.className)+'</span>'+(p.checkedIn?' <span class="chip ok">✓ Có mặt</span>':'')+(p.prize?' <span class="chip gold">'+esc(p.prize)+'</span>':'')+'<div style="font-size:11.5px;color:var(--mut);margin-top:2px">Thành tích: <b>'+esc(p.score||'Chưa có')+'</b></div></div>'
       +(isTeacher?'<div style="display:flex;gap:6px;flex-wrap:wrap"><button class="checkin-btn'+(p.checkedIn?' on':'')+'" data-action="toggle-checkin" data-t="'+t.id+'" data-i="'+idx+'">'+(p.checkedIn?'✓ Đã điểm danh':'Điểm danh')+'</button><button class="btn btn-sm btn-g" data-action="award-open" data-t="'+t.id+'" data-i="'+idx+'">🏅 Chấm / Trao giải</button><button class="btn btn-sm btn-d" data-action="tour-del-part" data-t="'+t.id+'" data-i="'+idx+'" aria-label="Xóa VĐV '+esc(p.name)+'">✕</button></div>':'')
       +'</div>').join('')
      :'<div class="empty" style="padding:14px">'+(parts.length?'Không có VĐV nào khớp bộ lọc.':'Chưa có học sinh nào tham gia giải này.')+'</div>')
     +'</div>'
     +'<div class="tour-media-split">'
     +'<div class="tour-section-block">'
     +'<div class="tour-section-title"><b style="color:var(--green-deep)">📸 Trước cuộc thi ('+mBefore.length+')</b>'
     +(isTeacher?'<button class="btn btn-sm btn-g" data-action="tour-media-open" data-t="'+t.id+'" data-phase="before">+ Tải lên</button>':'')
     +'</div>'+tourMediaGridHTML(mBefore,t.id,'before',isTeacher)+'</div>'
     +'<div class="tour-section-block">'
     +'<div class="tour-section-title"><b style="color:var(--orange-deep)">🎬 Sau kết thúc ('+mAfter.length+')</b>'
     +(isTeacher?'<button class="btn btn-sm btn-g" data-action="tour-media-open" data-t="'+t.id+'" data-phase="after">+ Tải lên</button>':'')
     +'</div>'+tourMediaGridHTML(mAfter,t.id,'after',isTeacher)+'</div>'
     +'</div>'
     +'</div>'
    :'')
   +'</div>';
  }).join(''):'<div class="empty"><div class="big">🏆</div>Không có giải đấu nào phù hợp bộ lọc.</div>')
 +'</div></div>'

 +'<aside class="nat-panel" id="natPanel">'
 +'<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:10px;flex-wrap:wrap">'
 +'<h3 style="font-size:15.5px;color:var(--pine)">🇻🇳 Sự kiện cả nước</h3>'
 +(events.length>3?
   '<div class="nat-controls">'
   +'<button class="ticon" data-action="nat-prev" aria-label="Sự kiện trước" title="Trước">◀</button>'
   +'<button class="ticon" data-action="nat-toggle-pause" aria-label="'+(ui.tour.natPaused?'Tiếp tục tự chuyển':'Tạm dừng tự chuyển')+'" title="'+(ui.tour.natPaused?'Tiếp tục':'Tạm dừng')+'">'+(ui.tour.natPaused?'▶':'⏸')+'</button>'
   +'<button class="ticon" data-action="nat-next" aria-label="Sự kiện tiếp theo" title="Tiếp">▶</button>'
   +'</div>'
  :'<span class="chip green" style="font-size:10.5px">'+events.length+' sự kiện</span>')
 +'</div>'
 +'<div class="filters" style="gap:5px;margin-bottom:4px">'
 +'<button class="fchip'+(f==='all'?' active':'')+'" style="padding:5px 10px;font-size:11.5px" data-action="tour-filter" data-f="all">Tất cả</button>'
 +'<button class="fchip'+(f==='live'?' active':'')+'" style="padding:5px 10px;font-size:11.5px" data-action="tour-filter" data-f="live">🔴 Live</button>'
 +'<button class="fchip'+(f==='upcoming'?' active':'')+'" style="padding:5px 10px;font-size:11.5px" data-action="tour-filter" data-f="upcoming">🟡 Sắp tới</button>'
 +'<button class="fchip'+(f==='ended'?' active':'')+'" style="padding:5px 10px;font-size:11.5px" data-action="tour-filter" data-f="ended">⚪ Kết thúc</button>'
 +'</div>'
 +'<div class="nat-events-stack" id="natEventsStack">'+natEventsCardsHTML(events,me)+'</div>'
 +'</aside>'
 +'</div>';
}
function mountTournaments(){
 if(tourTimer)clearInterval(tourTimer);
 const tq=$('#tourSearchInput');
 if(tq)tq.oninput=e=>{ui.tour.q=e.target.value;const pos=e.target.selectionStart;refresh();const el=$('#tourSearchInput');if(el){el.focus();el.setSelectionRange(pos,pos);}};
 const tsp=$('#tourSportSelect');
 if(tsp)tsp.onchange=e=>{ui.tour.sport=e.target.value;refresh();sTick();};
 const pq=$('#partSearchInput');
 if(pq)pq.oninput=e=>{ui.tour.partQ=e.target.value;const pos=e.target.selectionStart;refresh();const el=$('#partSearchInput');if(el){el.focus();el.setSelectionRange(pos,pos);}};
 const reduceMotion=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 const np=$('#natPanel');
 if(np){
  np.onmouseenter=()=>{ui.tour._hoverPause=true;};
  np.onmouseleave=()=>{ui.tour._hoverPause=false;};
 }
 tourTimer=setInterval(()=>{
  const ck=$('#tourClock');
  if(ck)ck.textContent='⏰ '+fmtClockVN(new Date());
  const role=db&&db.session?db.session.role:null;
  const me=role&&db.users[role]?db.users[role].name:'';
  const f=ui.tour.filter;
  const events=(db.nationalEvents||[]).filter(e=>f==='all'||eventStatus(e).code===f);
  const stack=$('#natEventsStack');
  if(stack&&events.length>3&&!reduceMotion){
   if(!ui.tour.natPaused&&!ui.tour._hoverPause&&!stack.classList.contains('is-rotating-out')){
    ui.tour.natElapsed++;
    if(ui.tour.natElapsed>=6){
     ui.tour.natElapsed=0;
     stack.classList.add('is-rotating-out');
     natRotateTimer=setTimeout(()=>{
      natRotateTimer=null;
      if($('#natEventsStack')!==stack)return;
      ui.tour.natOffset=(ui.tour.natOffset+1)%events.length;
      stack.innerHTML=natEventsCardsHTML(events,me);
      stack.classList.remove('is-rotating-out');
     },240);
    }
   }
  }else{
   ui.tour.natElapsed=0;
  }
  events.forEach(e=>{
   const el=document.querySelector('[data-live-event="'+e.id+'"]');
   if(el)el.textContent=eventStatus(e).timeText;
  });
 },1000);
}
PAGES['teacher/tournaments']={html(){return tournamentsHTML('teacher');},mount:mountTournaments};
PAGES['student/tournaments']={html(){return tournamentsHTML('student');},mount:mountTournaments};

/* ================= TRANG HỒ SƠ TÀI KHOẢN ================= */
function profileHTML(role){
 const u=db.users[role]||{};
 const uname=db.session.username||u.username||(role==='teacher'?'duc.gv@school.edu.vn':'thuha.10a1@school.edu.vn');
 const acc=window.SportCoachDB?SportCoachDB.findAccount(uname):null;
 const joinedRaw=u.joinedAt||(acc&&acc.createdAt?acc.createdAt.slice(0,10):'2025-09-05');
 const roleLabel=role==='teacher'?'Giáo viên':'Học sinh';
 const heroG=getHeroGender();
 return '<div class="pagehead"><div><span class="kicker">Tài khoản '+roleLabel+'</span><h2>HỒ SƠ THÔNG TIN TÀI KHOẢN</h2><p class="sub">Xem và cập nhật thông tin cá nhân, ảnh đại diện tài khoản, tạo hình chatbot và mật khẩu bảo mật.</p></div></div>'
 +'<div class="profile-grid">'
 +'<div class="card listcard"><h3>🪪 Thông tin cá nhân</h3>'
 +'<div class="profile-av-wrap">'
 +'<div class="profile-av-lg '+(role==='teacher'?'t':'s')+'">'+(u.avatar?'<img src="'+esc(u.avatar)+'" alt="">':esc(initials(u.name||'SC')))+'</div>'
 +'<div style="flex:1;min-width:180px"><b style="font-size:15px;display:block">'+esc(u.name)+'</b><span style="font-size:12px;color:var(--mut);display:block;margin-bottom:8px">'+esc(uname)+' · '+roleLabel+'</span>'
 +'<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">'
 +'<label class="btn btn-sm btn-g" style="cursor:pointer;margin:0;text-transform:none;letter-spacing:0">📷 Đổi ảnh tài khoản<input type="file" accept="image/*" data-input="profile-avatar" style="display:none"></label>'
 +'<button type="button" class="btn btn-sm btn-g" data-action="profile-hero-avatar">🦸 Dùng ảnh Siêu Anh Hùng</button>'
 +(u.avatar?'<button type="button" class="btn btn-sm btn-d" data-action="remove-avatar">Xóa ảnh</button>':'')
 +'</div>'
 +'</div></div>'
 +'<form data-form="profile-info">'
 +'<div class="frow"><div class="field" id="pfNameField"><label>Tên tài khoản (Họ và tên) *</label><input name="name" value="'+esc(u.name||'')+'"><span class="err">Tên tài khoản tối thiểu 2 ký tự.</span></div>'
 +'<div class="field"><label>Năm sinh</label><input type="number" name="birthYear" min="1950" max="2020" value="'+esc(u.birthYear||'')+'" placeholder="VD: 2009"></div></div>'
 +'<div class="field" id="pfGmailField"><label>Tên Gmail *</label><input type="email" name="gmail" value="'+esc(u.gmail||'')+'" placeholder="VD: tenban@gmail.com"><span class="err">Vui lòng nhập địa chỉ Gmail/Email hợp lệ.</span></div>'
 +'<div class="frow"><div class="field"><label>Lớp học / Tổ</label><input name="className" value="'+esc(u.className||'')+'" placeholder="VD: 10A1"></div>'
 +'<div class="field"><label>Trường học</label><input name="school" value="'+esc(u.school||'')+'" placeholder="VD: THPT Nguyễn Du"></div></div>'
 +'<div class="frow"><div class="field"><label>Tên đăng nhập hệ thống</label><input value="'+esc(uname)+'" readonly style="background:#f1f3ec;color:var(--mut)"></div>'
 +'<div class="field"><label>Thời gian tham gia</label><input value="'+fmtDateVN(joinedRaw)+'" readonly style="background:#f1f3ec;color:var(--mut)"></div></div>'
 +'<button class="btn btn-p" type="submit" style="width:100%">💾 Lưu thông tin hồ sơ</button>'
 +'</form></div>'
 +'<div class="card listcard"><h3>🔒 Thay đổi mật khẩu</h3>'
 +'<p style="font-size:12.5px;color:var(--mut);margin-bottom:16px">Mật khẩu mới sẽ được cập nhật trực tiếp vào cơ sở dữ liệu tài khoản để dùng cho lần đăng nhập tiếp theo.</p>'
 +'<form data-form="profile-password">'
 +'<div class="field" id="pfCurPass"><label>Mật khẩu hiện tại *</label><input type="password" name="currentPassword" placeholder="Nhập mật khẩu hiện tại"><span class="err">Mật khẩu hiện tại không đúng.</span></div>'
 +'<div class="field" id="pfNewPass"><label>Mật khẩu mới *</label><input type="password" name="newPassword" placeholder="Tối thiểu 6 ký tự"><span class="err">Mật khẩu mới phải có ít nhất 6 ký tự.</span></div>'
 +'<div class="field" id="pfConfPass"><label>Nhập lại mật khẩu mới *</label><input type="password" name="confirmPassword" placeholder="Xác nhận mật khẩu mới"><span class="err">Mật khẩu xác nhận không khớp.</span></div>'
 +'<button class="btn btn-o" type="submit" style="width:100%">🔑 Cập nhật mật khẩu</button>'
 +'</form>'
 +'<hr style="border:none;border-top:1px solid var(--line);margin:20px 0 16px">'
 +'<h3 style="margin-bottom:10px">'+(role==='teacher'?'🤖 Tuỳ chỉnh Avatar Trợ lý Robot':'🦸 Tuỳ chỉnh Avatar Chatbot')+'</h3>'
 +'<div class="profile-av-wrap" style="margin-bottom:12px">'
 +'<div class="ctx-bot-av" style="width:54px;height:54px;border-radius:16px">'+(u.botAvatar?'<img src="'+esc(u.botAvatar)+'" alt="" style="width:100%;height:100%;object-fit:cover">':(role==='teacher'?robotMascotSVG(48):heroMascotSVG(heroG,48)))+'</div>'
 +'<div style="flex:1;min-width:180px">'
 +'<b style="font-size:14px;display:block">'+(u.botAvatar?'Ảnh Chatbot tuỳ chỉnh':(role==='teacher'?'Trợ lý Robot GDTC':(heroG==='female'?'Nữ Siêu Anh Hùng Nhí':'Nam Siêu Anh Hùng Nhí')))+'</b>'
 +'<span style="font-size:12px;color:var(--mut);display:block;margin-bottom:8px">'+(role==='teacher'?'Mặc định dùng trợ lý máy móc Robot GDTC hoặc tải ảnh riêng.':'Chọn nhân vật mặc định theo giới tính hoặc tải ảnh riêng cho trợ lý chat.')+'</span>'
 +'<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">'
 +(role==='teacher'?'':'<button type="button" class="btn btn-sm '+(heroG==='female'&&!u.botAvatar?'btn-p':'btn-g')+'" data-action="set-bot-gender" data-g="female">♀ Nữ Anh Hùng</button><button type="button" class="btn btn-sm '+(heroG==='male'&&!u.botAvatar?'btn-p':'btn-g')+'" data-action="set-bot-gender" data-g="male">♂ Nam Anh Hùng</button>')
 +'<label class="btn btn-sm btn-g" style="cursor:pointer;margin:0;text-transform:none;letter-spacing:0">📷 Tải ảnh Chatbot<input type="file" accept="image/*" data-input="bot-avatar" style="display:none"></label>'
 +(u.botAvatar?'<button type="button" class="btn btn-sm btn-d" data-action="remove-bot-avatar">Dùng lại mặc định</button>':'')
 +'</div></div></div>'
 +'</div>'
 +'</div>';
}
PAGES['teacher/profile']={html(){return profileHTML('teacher');}};
PAGES['student/profile']={html(){return profileHTML('student');}};
