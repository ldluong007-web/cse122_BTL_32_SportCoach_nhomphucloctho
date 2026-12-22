"use strict";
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
PAGES['student/diary']={
 html(){
  const wk=last7();const totalMin=wk.reduce((a,x)=>a+x.mins,0);
  const entries=db.diary.slice().sort((a,b)=>b.date.localeCompare(a.date));
  return '<div class="pagehead"><div><span class="kicker">Tự luyện mỗi ngày</span><h2>NHẬT KÝ LUYỆN TẬP</h2><p class="sub">Ghi lại mỗi buổi tập — phút luyện, cường độ và cảm nhận. Dữ liệu nuôi biểu đồ tiến độ của bạn.</p></div></div>'
  +'<div class="mini-stat">'
  +'<div class="ms"><b>'+totalMin+'</b><span>phút trong 7 ngày</span></div>'
  +'<div class="ms"><b>'+db.diary.length+'</b><span>buổi tập đã ghi</span></div>'
  +'<div class="ms"><b>'+streak()+' 🔥</b><span>chuỗi ngày liên tiếp</span></div>'
  +'<div class="ms"><b>'+Math.round(totalMin/7)+'</b><span>phút / ngày trung bình</span></div>'
  +'</div>'
  +'<div class="diary-layout">'
  +'<div>'
  +'<div class="card listcard" style="margin-bottom:16px"><h3>✍️ Ghi buổi tập mới</h3>'
  +'<form data-form="diary">'
  +'<div class="frow"><div class="field"><label>Ngày tập</label><input type="date" name="date" value="'+todayISO()+'" max="'+todayISO()+'"></div>'
  +'<div class="field"><label>Số phút</label><input type="number" name="minutes" min="1" max="300" value="25"></div></div>'
  +'<div class="field" id="dAct"><label>Nội dung tập *</label><input name="activity" placeholder="VD: Squat + bật nhảy theo tuần 13"><span class="err">Nhập nội dung buổi tập (≥ 3 ký tự).</span></div>'
  +'<div class="field"><label>Động tác chính (tuỳ chọn)</label><select name="videoId"><option value="">— Không gắn video —</option>'+db.videos.map(v=>'<option value="'+v.id+'">'+esc(v.title)+'</option>').join('')+'</select></div>'
  +'<div class="field"><label>Cường độ (1 nhẹ → 5 tối đa)</label><div class="seg" id="intSeg">'+[1,2,3,4,5].map(n=>'<button type="button" data-action="diary-int" data-v="'+n+'" class="'+(ui.diary.intensity===n?'on':'')+'">'+n+'</button>').join('')+'</div></div>'
  +'<div class="field"><label>Cảm nhận cơ thể</label><div class="feels">'+Object.keys(FEELS).map(f=>'<button type="button" data-action="diary-feel" data-v="'+f+'" class="'+(ui.diary.feel===f?'on':'')+'" title="'+f+'">'+FEELS[f]+'</button>').join('')+'</div></div>'
  +'<div class="field"><label>Ghi chú</label><textarea name="note" placeholder="Động tác nào còn khó? Cảm giác sau buổi tập?"></textarea></div>'
  +'<button class="btn btn-p" type="submit" style="width:100%">📔 Lưu vào nhật ký</button>'
  +'</form></div>'
  +'<div class="card chart-card"><h3>⏱ Phút luyện 7 ngày</h3><div class="csub">Ngày hôm nay được tô cam</div><div class="chart-box"><canvas id="diaryChart"></canvas></div></div>'
  +'</div>'
  +'<div><div style="font-weight:800;font-size:13px;color:var(--mut);text-transform:uppercase;letter-spacing:.08em;margin-bottom:12px">Lịch sử buổi tập ('+entries.length+')</div>'
  +(entries.length?entries.map((e,idx)=>{const dp=dParts(e.date);const v=e.videoId?vid(e.videoId):null;
    return '<div class="dentry" style="animation-delay:'+(idx*.04)+'s"><div class="ddate"><b>'+dp.day+'</b><span>'+dp.mon+'</span></div>'
    +'<div class="dbody"><b>'+esc(e.activity)+'</b>'+(e.note?'<div class="dnote">'+esc(e.note)+'</div>':'')
    +'<div class="dmeta"><span class="chip green">⏱ '+e.minutes+' phút</span><span class="chip '+(e.intensity>=4?'orange':e.intensity>=3?'gold':'cyan')+'">Cường độ '+e.intensity+'/5</span><span class="chip mut">'+FEELS[e.feel]+' '+(e.feel==='good'?'Khoẻ':e.feel==='ok'?'Bình thường':'Mỏi')+'</span>'+(v?'<span class="chip blue">🎬 '+esc(v.title)+'</span>':'')+'</div></div>'
    +'<div class="dtools"><button class="vtool" data-action="edit-diary" data-id="'+e.id+'" title="Sửa">'+I.pencil+'</button><button class="vtool del" data-action="del-diary" data-id="'+e.id+'" title="Xoá">'+I.trash+'</button></div></div>';}).join('')
   :'<div class="empty"><div class="big">📔</div>Chưa có buổi tập nào — ghi mục đầu tiên bên trái nhé!</div>')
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
   return '<div class="pb-card" style="--pbc:'+mm.color+'"><span class="pbl">'+mm.icon+' '+mm.label+'</span><b>'+cur+mm.unit+'</b><span class="pbt '+(good?'up':'down')+'">'+(diff===0?'→ giữ nguyên':(diff>0?'▲ +':'▼ ')+diff+mm.unit+' so với tuần trước')+'</span></div>';
  }).join('');
  return '<div class="pagehead"><div><span class="kicker">Theo dõi dài hạn · '+db.fitness.length+' tuần gần nhất</span><h2>TIẾN ĐỘ THỂ LỰC</h2><p class="sub">5 chỉ số theo chuẩn kiểm tra GDTC — so với mục tiêu học kỳ và trung bình lớp 10A1.</p></div>'
  +'<button class="btn btn-p" data-action="add-measure">'+I.plus+' Ghi kết quả đo tuần '+esc(last.week)+'</button></div>'
  +'<div class="pb-grid">'+pb+'</div>'
  +'<div class="prog-grid">'
  +'<div class="card chart-card"><h3>'+m.icon+' '+m.label+' qua các tuần</h3><div class="csub">Đường đứt cam là mục tiêu học kỳ ('+m.goal+m.unit+')</div>'
  +'<div class="filters" style="margin-bottom:14px">'+Object.keys(METRICS).map(k=>'<button class="fchip'+(ui.metric===k?' active':'')+'" data-action="metric" data-k="'+k+'">'+METRICS[k].icon+' '+METRICS[k].label+'</button>').join('')+'</div>'
  +'<div class="chart-box"><canvas id="lineCv"></canvas></div></div>'
  +'<div class="card chart-card"><h3>🕸 So với trung bình lớp</h3><div class="csub">Điểm quy đổi 0–10 cho từng chỉ số (tuần '+esc(last.week)+')</div>'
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

  return '<div class="pagehead"><div><span class="kicker">Học sinh lớp 10A1 · Kiểm tra &amp; HLV AI</span><h2>GIÁM SÁT &amp; KIỂM TRA</h2><p class="sub">Trỏ vào các thanh chức năng phía trên để nộp bài hoặc xem lịch sử; tập trung theo dõi video và trao đổi trực tiếp cùng HLV AI.</p></div></div>'
  +'<div class="mini-stat">'
  +'<div class="ms"><b>'+mySubs.length+'</b><span>video đã nộp</span></div>'
  +'<div class="ms"><b>'+myGraded.length+'</b><span>bài đã chấm điểm</span></div>'
  +'<div class="ms"><b>'+(mySubs.length-myGraded.length)+'</b><span>bài chờ chấm</span></div>'
  +'<div class="ms"><b>'+myQs.length+'</b><span>câu hỏi gửi thầy</span></div>'
  +'</div>'

  +'<div class="sup-stage">'
  +'<div class="sup-hover-dock">'
  +'<div class="sup-hover-box" data-sup-hover="submit">'
  +'<button type="button" class="sup-hover-head" aria-expanded="false"><span>🎬 Nộp video thực hành mới</span><span class="hint">Trỏ vào để mở ▾</span></button>'
  +'<div class="sup-hover-body">'
  +'<form data-form="student-submit">'
  +'<div class="frow"><div class="field"><label>Tuần học</label><select name="weekId">'+published.map(w=>'<option value="'+w.id+'"'+(w.id===ui.studentWeek?' selected':'')+'>'+esc(w.label)+'</option>').join('')+'</select></div>'
  +'<div class="field"><label>Động tác kiểm tra</label><select name="videoId">'+db.videos.map(v=>'<option value="'+v.id+'">'+esc(v.title)+' ('+esc(v.cat)+')</option>').join('')+'</select></div></div>'
  +'<div class="field"><label>Tệp video thực hành (MP4, MOV, WebM)</label><div class="sup-file-box"><input type="file" name="videoFile" accept="video/*" data-input="sub-video-file"><div class="sup-file-meta" id="subFileMeta">Chưa chọn tệp (có thể bỏ trống để dùng video mẫu).</div></div></div>'
  +'<div class="field"><label>Ghi chú gửi giáo viên</label><textarea name="note" placeholder="VD: Em quay góc nghiêng 45 độ…"></textarea></div>'
  +'<button class="btn btn-p btn-sm" type="submit" style="width:100%">📤 Nộp bài &amp; Phân tích AI</button>'
  +'</form>'
  +'</div></div>'

  +'<div class="sup-hover-box" data-sup-hover="history">'
  +'<button type="button" class="sup-hover-head" aria-expanded="false"><span>📋 Bài đã nộp ('+mySubs.length+') · 💬 Hỏi giáo viên ('+myQs.length+')</span><span class="hint">Trỏ vào để xem ▾</span></button>'
  +'<div class="sup-hover-body">'
  +'<div class="sup-tabs" role="tablist">'
  +'<button type="button" class="sup-tab'+(supTab==='subs'?' active':'')+'" data-action="sup-tab" data-tab="subs">📋 Bài đã nộp ('+mySubs.length+')</button>'
  +'<button type="button" class="sup-tab'+(supTab==='qa'?' active':'')+'" data-action="sup-tab" data-tab="qa">💬 Hỏi giáo viên ('+myQs.length+')</button>'
  +'</div>'
  +(supTab==='subs'?
    (mySubs.length?mySubs.map(s=>{
      const v=vid(s.videoId);const w=week(s.weekId);
      const total=s.status==='graded'&&s.scores?gradeTotal(s.scores):null;
      const gl=total!==null?gradeLabel(total):null;
      const isSel=selSub&&selSub.id===s.id;
      return '<div class="sup-sub-item'+(isSel?' sel':'')+'">'
      +'<div style="display:flex;gap:8px;align-items:center;justify-content:space-between;flex-wrap:wrap">'
      +'<div><b style="font-size:13.5px">'+esc(v?v.title:'—')+'</b><div style="font-size:11.5px;color:var(--mut)">'+esc(w?w.label:'')+' · '+fmtDateVN(s.date)+'</div></div>'
      +'<span class="chip '+(s.status==='pending'?'warn':gl[1])+'">'+(s.status==='pending'?'⏳ Chờ chấm':'🏅 '+total.toFixed(1)+'/10')+'</span>'
      +'</div>'
      +(s.status==='graded'&&s.comment?'<div class="sup-reply"><b>📌 Thầy nhận xét:</b>'+esc(s.comment)+'</div>':'')
      +'<div style="margin-top:8px;display:flex;justify-content:flex-end"><button type="button" class="btn btn-sm '+(isSel?'btn-p':'btn-g')+'" data-action="sup-sel" data-id="'+s.id+'">'+(isSel?'✔ Đang xem':'▶ Mở video &amp; AI')+'</button></div>'
      +'</div>';
     }).join('')
     :'<div class="empty" style="padding:18px">Chưa có bài nộp nào.</div>')
   :('<form data-form="student-question" style="margin-bottom:12px">'
     +'<div class="field"><label>Chủ đề</label><select name="topic">'+TOPICS.map(t=>'<option value="'+esc(t)+'">'+esc(t)+'</option>').join('')+'</select></div>'
     +'<div class="field" id="qTextField"><label>Câu hỏi gửi giáo viên *</label><textarea name="question" placeholder="Nhập câu hỏi cần giải đáp…"></textarea><span class="err">Vui lòng nhập nội dung câu hỏi (≥ 5 ký tự).</span></div>'
     +'<button class="btn btn-o btn-sm" type="submit" style="width:100%">✉️ Gửi câu hỏi</button>'
     +'</form>'
     +(myQs.length?myQs.map(q=>'<div class="sup-sub-item">'
       +'<div style="display:flex;gap:6px;align-items:center;justify-content:space-between;flex-wrap:wrap">'
       +'<span class="chip blue">'+esc(q.topic)+'</span>'
       +'<div style="display:flex;gap:6px;align-items:center"><span class="chip '+(q.status==='answered'?'ok':'warn')+'">'+(q.status==='answered'?'✔ Đã trả lời':'⏳ Chờ trả lời')+'</span><button class="vtool del" data-action="del-question" data-id="'+q.id+'" title="Xoá câu hỏi" aria-label="Xóa câu hỏi">'+I.trash+'</button></div>'
       +'</div>'
       +'<div style="font-size:12.5px;font-weight:600;margin-top:6px">'+esc(q.question)+'</div>'
       +(q.status==='answered'&&q.reply?'<div class="sup-reply"><b>📌 Giáo viên ('+fmtDateVN(q.replyDate)+'):</b>'+esc(q.reply)+'</div>':'')
       +'</div>').join('')
      :'<div class="empty" style="padding:14px">Chưa có câu hỏi nào.</div>')))
  +'</div></div>'
  +'</div>'

  +(selSub&&coach?
    '<div class="card coach-video-card">'
    +'<div class="coach-card-head">'
    +'<div class="coach-av">🎬</div>'
    +'<div style="flex:1;min-width:0"><b>Video bài nộp</b><span class="cc-status">'+esc(selSub.fileName||'video_mau.mp4')+' · 🗓 Nộp '+fmtDateVN(selSub.date)+'</span></div>'
    +'<span class="cc-chip">'+(selSub.status==='pending'?'⏳ Chờ chấm':'🏅 '+selTotal.toFixed(1)+'/10')+'</span>'
    +'</div>'
    +'<div class="coach-video">'
    +(selSub.minioUrl?'<video src="'+esc(selSub.minioUrl)+'" controls preload="metadata"></video>':(coach.v?playerHTML('sup_pv'):''))
    +'<div class="coach-video-meta">'
    +'<b>🎬 '+esc(coach.v?coach.v.title:'—')+'</b>'
    +'<span class="bot-rep-pill">🔁 ~'+coach.a.reps+' nhịp</span>'
    +'<span class="chip mut">⏱ '+coach.a.tempo+'s/nhịp · 🕒 '+coach.a.dur+'s</span>'
    +'</div>'
    +'</div>'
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
   :'<div class="card sup-empty"><div class="empty"><div class="big">🏋️</div>Trỏ vào «Nộp video thực hành mới» để gửi bài đầu tiên cho HLV AI!</div></div>')
  +'</div>';
 },
 mount(){
  const me=db.users.student.name;
  const mySubs=db.submissions.filter(s=>s.student===me).slice().sort((a,b)=>b.date.localeCompare(a.date));
  const selSub=mySubs.find(s=>s.id===ui.sup.sel)||mySubs[0]||null;
  if(selSub&&!selSub.minioUrl){
   const v=vid(selSub.videoId);
   if(v)mountPlayer('sup_pv',v.anim,{tempo:v.tempo,autoplay:true});
  }
  $$('[data-sup-hover]').forEach(box=>{
   let closeT=null;
   const head=box.querySelector('.sup-hover-head');
   const setOpen=on=>{
    clearTimeout(closeT);
    box.classList.toggle('open',on);
    if(head)head.setAttribute('aria-expanded',on?'true':'false');
   };
   box.addEventListener('mouseenter',()=>setOpen(true));
   box.addEventListener('mouseleave',()=>{
    if(box.contains(document.activeElement)&&document.activeElement.matches('input,select,textarea'))return;
    closeT=setTimeout(()=>setOpen(false),160);
   });
   if(head)head.addEventListener('click',()=>setOpen(!box.classList.contains('open')));
  });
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
 +'<div class="field"><label>Thời lượng video (giây)</label><input type="number" name="dur" min="10" max="300" value="'+v.dur+'"></div>'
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
function tourFormHTML(){
 const d1=new Date(Date.now()+60*60000),d2=new Date(Date.now()+240*60000);
 const toLocal=d=>new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,16);
 return '<div class="modal-head"><h3>🏆 Tạo sự kiện / giải đấu mới</h3><button class="xbtn" data-action="close-modal">'+I.x+'</button></div>'
 +'<div class="modal-body"><form data-form="tour-create">'
 +'<div class="field" id="tTitleField"><label>Tên giải đấu / sự kiện *</label><input name="title" placeholder="VD: Giải Bật xa Khối 10 mở rộng"><span class="err">Nhập tên giải đấu (≥ 4 ký tự).</span></div>'
 +'<div class="frow"><div class="field"><label>Môn thể thao</label><select name="sport"><option>Điền kinh</option><option>Thể lực</option><option>Bóng đá</option><option>Bơi lội</option><option>Thể dục nhịp điệu</option></select></div>'
 +'<div class="field"><label>Phạm vi tổ chức</label><input name="scope" value="Toàn trường" placeholder="VD: Khối 10 / Lớp 10A1"></div></div>'
 +'<div class="frow"><div class="field"><label>Bắt đầu</label><input type="datetime-local" name="startTime" value="'+toLocal(d1)+'"></div>'
 +'<div class="field"><label>Kết thúc</label><input type="datetime-local" name="endTime" value="'+toLocal(d2)+'"></div></div>'
 +'<div class="field"><label>Số lượng VĐV tối đa</label><input type="number" name="maxParticipants" min="5" max="500" value="40"></div>'
 +'<button class="btn btn-p" type="submit" style="width:100%">🏆 Tạo &amp; công bố giải đấu</button></form></div>';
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
function tournamentsHTML(role){
 const me=db.users[role]?db.users[role].name:'';
 const isTeacher=role==='teacher';
 const f=ui.tour.filter;
 const events=(db.nationalEvents||[]).filter(e=>f==='all'||eventStatus(e).code===f);
 const tours=(db.tournaments||[]).slice();
 if(!ui.tour.sel||!tours.find(t=>t.id===ui.tour.sel))ui.tour.sel=tours.length?tours[0].id:null;
 const selT=tours.find(t=>t.id===ui.tour.sel);
 const liveJoined=liveJoinedEvents(role);
 const totalPart=tours.reduce((a,t)=>a+(t.participants?t.participants.length:0),0);
 const totalAwarded=tours.reduce((a,t)=>a+(t.participants?t.participants.filter(p=>p.prize).length:0),0);

 return '<div class="pagehead"><div><span class="kicker">Thời gian thực · Toàn quốc &amp; Nhà trường</span><h2>GIẢI ĐẤU &amp; SỰ KIỆN THỂ THAO</h2><p class="sub">Theo dõi sự kiện thể thao trên cả nước theo thời gian thực, nhận thông báo khi sự kiện tham gia đang diễn ra'+(isTeacher?', tạo và giám sát giải đấu của trường.':'.')+'</p></div>'
 +'<div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap">'
 +'<div class="tour-clock" id="tourClock">⏰ '+fmtClockVN(new Date())+'</div>'
 +(isTeacher?'<button class="btn btn-o" data-action="tour-new">'+I.plus+' Tạo sự kiện / giải đấu</button>':'')
 +'</div></div>'
 +(liveJoined.length?
   '<div class="tour-live-bar"><span class="live-dot"></span><div style="flex:1;min-width:220px"><b style="font-size:13.5px;color:var(--orange-deep)">🔔 Thông báo: Bạn có '+liveJoined.length+' sự kiện tham gia đang diễn ra trực tiếp!</b><div style="font-size:12.5px;color:var(--ink);margin-top:2px">'+liveJoined.map(x=>'<span class="chip danger" style="margin-right:6px;margin-top:4px">['+esc(x.kind)+'] '+esc(x.title)+'</span>').join('')+'</div></div></div>'
  :'')
 +'<div style="display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:14px;flex-wrap:wrap">'
 +'<h3 style="font-size:17px;color:var(--pine)">🇻🇳 Sự kiện thể thao cả nước (Thời gian thực)</h3>'
 +'<div class="filters">'
 +'<button class="fchip'+(f==='all'?' active':'')+'" data-action="tour-filter" data-f="all">Tất cả</button>'
 +'<button class="fchip'+(f==='live'?' active':'')+'" data-action="tour-filter" data-f="live">🔴 Đang diễn ra</button>'
 +'<button class="fchip'+(f==='upcoming'?' active':'')+'" data-action="tour-filter" data-f="upcoming">🟡 Sắp diễn ra</button>'
 +'<button class="fchip'+(f==='ended'?' active':'')+'" data-action="tour-filter" data-f="ended">⚪ Đã kết thúc</button>'
 +'</div></div>'
 +'<div class="tour-grid">'
 +(events.length?events.map(e=>{
   const st=eventStatus(e);
   const joined=Array.isArray(e.joinedBy)&&e.joinedBy.includes(me);
   return '<div class="card tour-card'+(st.code==='live'?' is-live':'')+'">'
   +'<div style="display:flex;justify-content:space-between;gap:8px;align-items:center;flex-wrap:wrap"><span class="chip '+st.cls+'">'+st.label+'</span><span class="chip blue" data-live-event="'+e.id+'">'+st.timeText+'</span></div>'
   +'<b style="font-size:15px;line-height:1.35">'+esc(e.title)+'</b>'
   +'<div style="font-size:12.5px;color:var(--mut)">📍 '+esc(e.province)+' · '+esc(e.venue)+'</div>'
   +'<div style="font-size:12.5px;color:var(--green-deep);font-weight:700">🏅 '+esc(e.sport)+' · 👥 '+e.participants+' VĐV tham gia</div>'
   +(e.liveNote?'<div style="font-size:12px;color:var(--ink);background:#f6f9f1;padding:8px 10px;border-radius:9px">📡 '+esc(e.liveNote)+'</div>':'')
   +'<div style="margin-top:auto;padding-top:6px;display:flex;justify-content:space-between;align-items:center;gap:8px">'
   +'<span style="font-size:11.5px;color:var(--mut)">'+fmtDTShort(e.startTime)+'</span>'
   +'<button class="btn btn-sm '+(joined?'btn-p':'btn-g')+'" data-action="toggle-event" data-id="'+e.id+'">'+(joined?'🔔 Đang theo dõi':'+ Theo dõi &amp; nhận TB')+'</button>'
   +'</div></div>';
  }).join(''):'<div class="empty"><div class="big">🏟️</div>Không có sự kiện nào ở trạng thái này.</div>')
 +'</div>'

 +'<h3 style="font-size:17px;color:var(--pine);margin-bottom:12px">'+(isTeacher?'🛡️ Giám sát giải đấu do giáo viên tạo':'🏆 Giải đấu cấp trường (Do giáo viên tổ chức)')+'</h3>'
 +(isTeacher?
   '<div class="mini-stat">'
   +'<div class="ms"><b>'+tours.length+'</b><span>giải đấu đã tạo</span></div>'
   +'<div class="ms"><b>'+tours.filter(t=>eventStatus(t).code==='live').length+'</b><span>đang diễn ra</span></div>'
   +'<div class="ms"><b>'+totalPart+'</b><span>lượt VĐV tham gia</span></div>'
   +'<div class="ms"><b>'+totalAwarded+'</b><span>học sinh đạt giải</span></div>'
   +'</div>':'')
 +'<div class="grade-layout">'
 +'<div class="qlist" style="max-height:none">'
 +(tours.length?tours.map(t=>{
   const st=eventStatus(t);
   const cnt=(t.participants||[]).length;
   const winners=(t.participants||[]).filter(p=>p.prize).length;
   return '<button class="qitem'+(selT&&t.id===selT.id?' sel':'')+'" data-action="tour-sel" data-id="'+t.id+'">'
   +'<span class="qav" style="background:linear-gradient(140deg,var(--orange),var(--gold))">🏆</span>'
   +'<span style="min-width:0"><b>'+esc(t.title)+'</b><span>'+esc(t.sport)+' · '+esc(t.scope)+' · '+cnt+'/'+t.maxParticipants+' VĐV</span><span>GV: '+esc(t.creator)+(winners?' · 🏅 '+winners+' đạt giải':'')+'</span></span>'
   +'<span class="qst chip '+st.cls+'">'+st.label.replace(/^.\s*/,'')+'</span></button>';
  }).join(''):'<div class="empty"><div class="big">🏆</div>Chưa có giải đấu nào.</div>')
 +'</div>'
 +'<div class="card grade-panel">'
 +(selT?(()=>{
   const st=eventStatus(selT);
   const parts=selT.participants||[];
   const joined=parts.some(p=>p.name===me);
   const winners=parts.filter(p=>p.prize);
   return '<div style="display:flex;justify-content:space-between;gap:12px;align-items:flex-start;flex-wrap:wrap;margin-bottom:14px">'
   +'<div><span class="chip '+st.cls+'" style="margin-bottom:6px">'+st.label+' · '+st.timeText+'</span><h3 style="font-size:19px;color:var(--pine)">'+esc(selT.title)+'</h3>'
   +'<div style="font-size:12.5px;color:var(--mut);margin-top:4px">Môn: <b>'+esc(selT.sport)+'</b> · Phạm vi: <b>'+esc(selT.scope)+'</b> · Giáo viên tạo: <b>'+esc(selT.creator)+'</b></div>'
   +'<div style="font-size:12px;color:var(--mut);margin-top:2px">⏱ '+fmtDTShort(selT.startTime)+' → '+fmtDTShort(selT.endTime)+' · Số lượng tham gia: <b>'+parts.length+'/'+selT.maxParticipants+'</b></div></div>'
   +'<div style="display:flex;gap:8px;flex-wrap:wrap">'
   +(!isTeacher?'<button class="btn btn-sm '+(joined?'btn-d':'btn-p')+'" data-action="toggle-tour" data-id="'+selT.id+'">'+(joined?'✕ Hủy tham gia':'✋ Đăng ký tham gia')+'</button>'
    :'<button class="btn btn-sm btn-d" data-action="del-tour" data-id="'+selT.id+'">'+I.trash+' Xóa giải</button>')
   +'</div></div>'
   +(winners.length?'<div style="margin-bottom:16px"><div style="font-weight:800;font-size:12px;color:var(--orange-deep);text-transform:uppercase;letter-spacing:.08em;margin-bottom:8px">🏅 Bảng vàng đạt giải ('+winners.length+')</div>'
    +winners.map(w=>'<div class="winner-row has-prize"><div><b>'+esc(w.prize)+'</b> — <b>'+esc(w.name)+'</b> <span class="chip mut">Lớp '+esc(w.className)+'</span></div><span class="chip ok">Thành tích: '+esc(w.score||'—')+'</span></div>').join('')
    +'</div>':'')
   +'<div style="font-weight:800;font-size:12px;color:var(--mut);text-transform:uppercase;letter-spacing:.08em;margin-bottom:8px">👥 Danh sách tham gia ('+parts.length+' / '+selT.maxParticipants+')</div>'
   +(parts.length?parts.map((p,idx)=>'<div class="winner-row'+(p.prize?' has-prize':'')+'">'
     +'<div><b>'+esc(p.name)+'</b> <span class="chip mut">Lớp '+esc(p.className)+'</span>'+(p.prize?' <span class="chip gold">'+esc(p.prize)+'</span>':'')+'<div style="font-size:11.5px;color:var(--mut);margin-top:2px">Thành tích: <b>'+esc(p.score||'Chưa có')+'</b></div></div>'
     +(isTeacher?'<button class="btn btn-sm btn-g" data-action="award-open" data-t="'+selT.id+'" data-i="'+idx+'">🏅 Chấm / Trao giải</button>':'')
     +'</div>').join('')
    :'<div class="empty" style="padding:24px">Chưa có học sinh nào đăng ký tham gia giải này.</div>');
  })():'<div class="empty"><div class="big">👈</div>Chọn một giải đấu bên trái để xem chi tiết.</div>')
 +'</div></div>';
}
function mountTournaments(){
 if(tourTimer)clearInterval(tourTimer);
 tourTimer=setInterval(()=>{
  const ck=$('#tourClock');
  if(ck)ck.textContent='⏰ '+fmtClockVN(new Date());
  (db.nationalEvents||[]).forEach(e=>{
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
 return '<div class="pagehead"><div><span class="kicker">Tài khoản '+roleLabel+'</span><h2>HỒ SƠ THÔNG TIN TÀI KHOẢN</h2><p class="sub">Xem và cập nhật thông tin cá nhân, ảnh đại diện, trường lớp và đổi mật khẩu bảo mật.</p></div></div>'
 +'<div class="profile-grid">'
 +'<div class="card listcard"><h3>🪪 Thông tin cá nhân</h3>'
 +'<div class="profile-av-wrap">'
 +'<div class="profile-av-lg '+(role==='teacher'?'t':'s')+'">'+(u.avatar?'<img src="'+esc(u.avatar)+'" alt="">':esc(initials(u.name||'SC')))+'</div>'
 +'<div style="flex:1;min-width:180px"><b style="font-size:15px;display:block">'+esc(u.name)+'</b><span style="font-size:12px;color:var(--mut);display:block;margin-bottom:8px">'+esc(uname)+' · '+roleLabel+'</span>'
 +'<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center"><label class="btn btn-sm btn-g" style="cursor:pointer;margin:0;text-transform:none;letter-spacing:0">📷 Đổi ảnh đại diện<input type="file" accept="image/*" data-input="profile-avatar" style="display:none"></label>'+(u.avatar?'<button type="button" class="btn btn-sm btn-d" data-action="remove-avatar">Xóa ảnh</button>':'')+'</div>'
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
 +'</form></div>'
 +'</div>';
}
PAGES['teacher/profile']={html(){return profileHTML('teacher');}};
PAGES['student/profile']={html(){return profileHTML('student');}};

