/* ================= ACTIONS ================= */
// Tập trung các thao tác click; phần tử HTML gọi action qua data-action.
const actions={
 'login'(el){
  const role=el.dataset.role;
  const uname=role==='teacher'?'duc.gv@school.edu.vn':'thuha.10a1@school.edu.vn';
  db.session={role,username:uname};persist();sOk();
  if(window.SportCoachDB)SportCoachDB.logLogin({username:uname,name:db.users[role].name,role,page:'sportcoach.html',status:'success'});
  location.hash='#/'+role+'/home';if(route().page!=='login')render();toast('👋 Xin chào, '+db.users[role].name+'!');
  const live=liveJoinedEvents(role);if(live.length)setTimeout(()=>toast('🔔 Có '+live.length+' sự kiện thể thao bạn tham gia đang diễn ra!'),900);
 },
 'logout'(){db.session={role:null,username:''};persist();sPop();window.location.href='login.html';},
 'toggle-sound'(){soundOn=!soundOn;const b=$('#soundBtn');if(b){b.innerHTML=soundOn?I.sndOn:I.sndOff;b.title='Âm thanh: '+(soundOn?'Bật':'Tắt');}if(soundOn)sOk();toast(soundOn?'🔊 Âm thanh bật':'🔇 Âm thanh tắt');},
 'side-open'(){$('#side').classList.add('open');$('#sideScrim').classList.add('show');sPop();},
 'side-close'(){$('#side').classList.remove('open');$('#sideScrim').classList.remove('show');},
 'open-profile'(){const r=db.session.role;if(r){location.hash='#/'+r+'/profile';sTick();}},
 'remove-avatar'(){const r=db.session.role;if(!r||!db.users[r])return;db.users[r].avatar='';persist();sDel();toast('🗑️ Đã xóa ảnh đại diện.');render();},
 'side-collapse'(){
  ui.sideCollapsed=!ui.sideCollapsed;
  try{localStorage.setItem('sportcoach_side_collapsed',ui.sideCollapsed?'1':'0');}catch(e){}
  const sh=$('.shell');if(sh)sh.classList.toggle('side-collapsed',ui.sideCollapsed);
  const btn=$('#sideCollapseBtn');if(btn)btn.setAttribute('aria-expanded',ui.sideCollapsed?'false':'true');
  sTick();
 },
 'close-drawer'(){closeDrawer();sPop();},
 'close-modal'(){closeModal();sPop();},
 'undo'(){if(undoState){const fn=undoState;clearUndo();fn();persist();sOk();toast('↩ Đã hoàn tác.');}},
 /* Các thao tác của thư viện video */
 'lib-cat'(el){ui.lib.cat=el.dataset.cat;$$('#catFilters .fchip').forEach(c=>c.classList.toggle('active',c===el));refreshGrid();sTick();},
 'lib-lvl'(el){ui.lib.level=el.dataset.lvl;$$('#lvlFilters .fchip').forEach(c=>c.classList.toggle('active',c===el));refreshGrid();sTick();},
 'lib-group'(el){ui.lib.group=el.dataset.g;$$('#grpFilters .fchip').forEach(c=>c.classList.toggle('active',c===el));refreshGrid();sTick();},
 'plan-filter'(el){ui.plans.status=el.dataset.f;refresh();sTick();},
 'open-video'(el,e){
  if(e.target.closest('.vtool'))return;
  const v=vid(el.dataset.id);if(!v)return;
  v.views++;persist();
  ui.drawerVideo=v.id;
  openDrawer(videoDrawerHTML(v));
  mountPlayer('dv',v.anim,{tempo:v.tempo,autoplay:true});sPop();
 },
 'new-video'(){openModal(videoFormHTML(null));sPop();},
 'edit-video'(el,e){e.stopPropagation();const v=vid(el.dataset.id);if(v){openModal(videoFormHTML(v));sPop();}},
 'toggle-video-disabled'(el){
  const v=vid(el.dataset.id);if(!v)return;
  v.disabled=!v.disabled;persist();sTick();
  toast(v.disabled?'⏸️ Đã vô hiệu hóa «'+v.title+'» (ẩn với học sinh).':'▶️ Đã kích hoạt lại «'+v.title+'».');
  openDrawer(videoDrawerHTML(v));mountPlayer('dv',v.anim,{tempo:v.tempo});refreshGrid();
 },
 'set-week-status'(el){
  const w=week(el.dataset.id);if(!w)return;
  const st=el.dataset.st||'archived';
  w.status=st;persist();sTick();
  toast(st==='archived'?'📦 Đã chuyển giáo án vào Lưu trữ.':'⛔ Đã đánh dấu giáo án Đã hủy.');
  closeDrawer();refresh();
 },
 'del-video'(el,e){
  e.stopPropagation();
  const id=el.dataset.id;const idx=db.videos.findIndex(v=>v.id===id);if(idx<0)return;
  const removed=db.videos[idx];
  db.videos.splice(idx,1);persist();sDel();
  closeDrawer();refreshGrid();
  offerUndo('Đã xoá «'+removed.title+'»',()=>{db.videos.splice(Math.min(idx,db.videos.length),0,removed);refreshGrid();});
 },
 'log-video'(el){const v=vid(el.dataset.id);closeDrawer();location.hash='#/student/diary';setTimeout(()=>{const f=document.querySelector('form[data-form="diary"]');if(f){f.activity.value='Luyện: '+v.title;f.videoId.value=v.id;f.activity.focus();toast('📔 Đã điền sẵn nội dung — chọn số phút và lưu nhé!');}},80);},
 /* Các thao tác của giáo án và kế hoạch tuần */
 'open-week'(el){const w=week(el.dataset.id);if(!w)return;ui.drawerWeek=w.id;openDrawer(weekEditorHTML(w));sPop();},
 'new-week'(){openModal(weekFormHTML());sPop();},
 'toggle-publish'(el){
  const w=week(el.dataset.id);if(!w)return;
  if(w.status==='draft'&&weekItemCount(w)===0){toast('⚠️ Thêm ít nhất 1 động tác trước khi xuất bản.');return;}
  w.status=w.status==='published'?'draft':'published';persist();sOk();
  toast(w.status==='published'?'🚀 '+w.label+' đã xuất bản — học sinh thấy ngay!':'⬇ '+w.label+' về bản nháp.');
  openDrawer(weekEditorHTML(w));refresh();
 },
 'del-week'(el){
  const id=el.dataset.id;const idx=db.weeks.findIndex(w=>w.id===id);if(idx<0)return;
  const removed=db.weeks[idx];
  db.weeks.splice(idx,1);persist();sDel();closeDrawer();refresh();
  offerUndo('Đã xoá '+removed.label,()=>{db.weeks.splice(Math.min(idx,db.weeks.length),0,removed);refresh();});
 },
 'add-item'(el){openModal(addItemHTML(el.dataset.w,el.dataset.b));sPop();},
 'rm-item'(el){
  const w=week(el.dataset.w);if(!w)return;const b=w.blocks.find(x=>x.id===el.dataset.b);if(!b)return;
  const idx=b.items.findIndex(i=>i.id===el.dataset.i);if(idx<0)return;
  const removed=b.items[idx];
  b.items.splice(idx,1);persist();sDel();
  openDrawer(weekEditorHTML(w));refresh();
  offerUndo('Đã bỏ động tác khỏi '+w.label,()=>{b.items.splice(Math.min(idx,b.items.length),0,removed);if(ui.drawerWeek===w.id&&$('#drawer').classList.contains('open'))openDrawer(weekEditorHTML(w));refresh();});
 },
 /* Các thao tác chấm điểm bài nộp */
 'grade-filter'(el){ui.grade.filter=el.dataset.f;ui.grade.sel=null;refresh();sTick();},
 'grade-reset'(){ui.grade.q='';ui.grade.subject='all';ui.grade.className='all';ui.grade.sort='date-desc';ui.grade.dupOnly=false;ui.grade.sel=null;refresh();sTick();},
 'grade-sel'(el){
  ui.grade.sel=el.dataset.id;
  const s=db.submissions.find(x=>x.id===el.dataset.id);
  if(s&&s.status==='pending')ui.grade.scores={posture:7,range:7,rhythm:7,finish:7};
  refresh();sTick();
 },
 'bot-ask'(el){
  const s=db.submissions.find(x=>x.id===el.dataset.id);if(!s)return;
  sendGradingBotMsg(s,el.dataset.q||'');
 },
 'bot-apply-scores'(el){
  const s=db.submissions.find(x=>x.id===el.dataset.id);if(!s)return;
  const a=analyzeSubmission(s,db.submissions);
  ui.grade.scores=Object.assign({},a.suggested);
  if(s.status==='graded')s.scores=Object.assign({},a.suggested);
  refresh();sOk();toast('🎯 Đã điền điểm gợi ý theo phân tích.');
 },
 'bot-apply-comment'(el){
  const s=db.submissions.find(x=>x.id===el.dataset.id);if(!s)return;
  const a=analyzeSubmission(s,db.submissions);
  const box=$('#gComment');
  if(box){box.value=a.draftComment;box.focus();}
  sOk();toast('✍️ Đã điền nhận xét gợi ý.');
 },
 'goto-grade'(el){ui.grade.sel=el.dataset.id;ui.grade.filter='pending';location.hash='#/teacher/grading';},
 'save-grade'(el){
  const s=db.submissions.find(x=>x.id===el.dataset.id);if(!s)return;
  const scores=s.status==='graded'?readRubricFromDOM():Object.assign({},ui.grade.scores);
  s.scores=scores;s.comment=$('#gComment').value.trim();s.status='graded';
  const total=gradeTotal(scores);const gl=gradeLabel(total);
  persist();sOk();
  if(minioOnline){
   fetch(MINIO_API+'/results/'+encodeURIComponent(s.id),{
    method:'POST',headers:{'Content-Type':'application/json'},
    body:JSON.stringify({submission_id:s.id,student:s.student,class_name:s.className||'10A1',video_id:s.videoId,week_id:s.weekId,submission_key:s.minioKey||'',scores,total,grade_label:gl[0],comment:s.comment,teacher:db.users.teacher.name,is_duplicate:detectDuplicateSubmission(s,db.submissions).isDup})
   }).catch(()=>{});
  }
  logWebActivity('Chấm điểm kỹ thuật',s.student+' ('+total.toFixed(1)+'/10)','#/'+'teacher/grading');
  toast('🏅 Đã chấm '+s.student+': '+total.toFixed(1)+'/10 — '+gl[0]);
  refresh();
 },
 'ungrade'(el){const s=db.submissions.find(x=>x.id===el.dataset.id);if(!s)return;ui.grade.scores=Object.assign({},s.scores);s.status='pending';persist();sPop();toast('↩ Đã chuyển về chờ chấm.');refresh();},
 /* Các thao tác học tập của học sinh */
 'expand-item'(el,e){
  if(e.target.closest('.li-check'))return;
  const id=el.dataset.id;
  ui.expanded=ui.expanded===id?null:id;
  refresh();sTick();
 },
 'select-subject'(el){
  const id=el.dataset.id;
  ui.selectedSubject=ui.selectedSubject===id?null:id;
  const sub=WEEK_SUBJECTS.find(s=>s.id===ui.selectedSubject)||null;
  const mq=$('#wtMarquee'),panel=$('#wtTaskPanel'),hint=$('#wtHint');
  if(mq)mq.classList.toggle('paused',!!sub);
  $$('.wt-card').forEach(c=>c.classList.toggle('active',c.dataset.id===ui.selectedSubject));
  if(panel)panel.innerHTML=sub?wtTasksHTML(sub):'';
  if(hint)hint.textContent=sub?('Đang dừng để xem nhiệm vụ môn '+sub.name):'Các môn đang xoay chậm — bấm vào một môn để dừng & xem nhiệm vụ phải làm';
  if(sub)logWebActivity('Xem nhiệm vụ môn tuần này',sub.name,'#/student/home');
  sTick();
 },
 'clear-subject'(){
  ui.selectedSubject=null;
  const mq=$('#wtMarquee'),panel=$('#wtTaskPanel'),hint=$('#wtHint');
  if(mq)mq.classList.remove('paused');
  $$('.wt-card').forEach(c=>c.classList.remove('active'));
  if(panel)panel.innerHTML='';
  if(hint)hint.textContent='Các môn đang xoay chậm — bấm vào một môn để dừng & xem nhiệm vụ phải làm';
  sTick();
 },
 /* Điều hướng carousel lịch tập (khối vận động) */
 'wb-prev'(){if(wbGo)wbGo(wbIdx-1);sTick();},
 'wb-next'(){if(wbGo)wbGo(wbIdx+1);sTick();},
 'wb-dot'(el){if(wbGo)wbGo(+el.dataset.i);sTick();},
 'complete-item'(el,e){
  e.stopPropagation();
  const key=el.dataset.w+':'+el.dataset.i;
  const now=!db.progress[key];
  if(now)db.progress[key]=true;else delete db.progress[key];
  persist();
  logWebActivity(now?'Hoàn thành động tác bài học':'Bỏ đánh dấu động tác','Tuần '+el.dataset.w,'#/student/home');
  if(now){sOk();toast('✅ Hoàn thành! Tiếp tục phát huy nhé.');}else sTick();
  refresh();
 },
 /* Các thao tác thêm, sửa và xóa nhật ký */
 'diary-int'(el){ui.diary.intensity=+el.dataset.v;$$('#intSeg button').forEach(b=>b.classList.toggle('on',b===el));sTick();},
 'diary-preset'(el){const inp=$('#diaryMinsInput');if(inp){inp.value=el.dataset.m;inp.focus();}sTick();},
 'diary-feel'(el){ui.diary.feel=el.dataset.v;$$('.feels button').forEach(b=>b.classList.toggle('on',b===el));sTick();},
 'edit-diary'(el){const e=db.diary.find(x=>x.id===el.dataset.id);if(e){openModal(diaryEditHTML(e));sPop();}},
 'del-diary'(el){
  const idx=db.diary.findIndex(x=>x.id===el.dataset.id);if(idx<0)return;
  const removed=db.diary[idx];
  db.diary.splice(idx,1);persist();sDel();refresh();
  offerUndo('Đã xoá buổi tập ngày '+dParts(removed.date).day+'/'+dParts(removed.date).mon,()=>{db.diary.splice(Math.min(idx,db.diary.length),0,removed);refresh();});
 },
 /* Các thao tác xem và ghi kết quả thể lực */
 'metric'(el){ui.metric=el.dataset.k;refresh();sTick();},
 'add-measure'(){openModal(measureFormHTML());sPop();},
 /* Xóa câu hỏi của học sinh */
 'del-question'(el){
  if(!Array.isArray(db.questions))return;
  const idx=db.questions.findIndex(x=>x.id===el.dataset.id);if(idx<0)return;
  const removed=db.questions.splice(idx,1)[0];persist();sDel();refresh();
  offerUndo('Đã xóa câu hỏi.',()=>{db.questions.splice(Math.min(idx,db.questions.length),0,removed);refresh();});
 },
 'sup-tab'(el){ui.sup.tab=el.dataset.tab;refresh();sTick();},
 'sup-sel'(el){ui.sup.sel=el.dataset.id;ui.sup.tab='review';refresh();sTick();},
 'coach-ask'(el){
  const s=db.submissions.find(x=>x.id===el.dataset.id);if(!s)return;
  sendCoachBotMsg(s,el.dataset.q||'');
 },
 /* Các thao tác Giải đấu & Sự kiện thể thao */
 'tour-filter'(el){ui.tour.filter=el.dataset.f;ui.tour.natOffset=0;ui.tour.natElapsed=0;refresh();sTick();},
 'tour-school-filter'(el){ui.tour.schoolFilter=el.dataset.f;refresh();sTick();},
 'part-filter'(el){ui.tour.partFilter=el.dataset.f;refresh();sTick();},
 'toggle-checkin'(el){
  const t=(db.tournaments||[]).find(x=>x.id===el.dataset.t);
  const p=t&&t.participants?t.participants[+el.dataset.i]:null;
  if(!p)return;
  p.checkedIn=!p.checkedIn;
  persist();sTick();refresh();
 },
 'toggle-tour-lock'(el){
  const t=(db.tournaments||[]).find(x=>x.id===el.dataset.id);if(!t)return;
  t.locked=!t.locked;
  persist();sOk();
  logWebActivity(t.locked?'Khóa đăng ký giải đấu':'Mở đăng ký giải đấu',t.title,'#/teacher/tournaments');
  toast(t.locked?'🔒 Đã khóa đăng ký giải «'+t.title+'».':'🔓 Đã mở lại đăng ký giải «'+t.title+'».');
  refresh();
 },
 'tour-export-csv'(el){
  const t=(db.tournaments||[]).find(x=>x.id===el.dataset.id);if(!t)return;
  const rows=[['STT','Ho ten','Lop','Diem danh','Thanh tich','Giai thuong']];
  (t.participants||[]).forEach((p,i)=>rows.push([i+1,p.name,p.className,p.checkedIn?'Co mat':'Chua diem danh',p.score||'—',p.prize||'']));
  const csv='\uFEFF'+rows.map(r=>r.map(v=>'"'+String(v).replace(/"/g,'""')+'"').join(',')).join('\n');
  const blob=new Blob([csv],{type:'text/csv;charset=utf-8;'});
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=(t.title||'giai-dau').replace(/[^\w\-]+/g,'_')+'.csv';
  document.body.appendChild(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(a.href),1000);
  toast('📥 Đã xuất danh sách VĐV ra tệp CSV.');
 },
 'nat-prev'(){
  const f=ui.tour.filter;const events=(db.nationalEvents||[]).filter(e=>f==='all'||eventStatus(e).code===f);
  if(!events.length)return;
  ui.tour.natOffset=(ui.tour.natOffset-1+events.length)%events.length;ui.tour.natElapsed=0;refresh();sTick();
 },
 'nat-next'(){
  const f=ui.tour.filter;const events=(db.nationalEvents||[]).filter(e=>f==='all'||eventStatus(e).code===f);
  if(!events.length)return;
  ui.tour.natOffset=(ui.tour.natOffset+1)%events.length;ui.tour.natElapsed=0;refresh();sTick();
 },
 'nat-toggle-pause'(){ui.tour.natPaused=!ui.tour.natPaused;ui.tour.natElapsed=0;refresh();sTick();},
 'tour-sel'(el){ui.tour.sel=el.dataset.id;refresh();sTick();},
 'tour-toggle-expand'(el){ui.tour.sel=(ui.tour.sel===el.dataset.id?null:el.dataset.id);refresh();sTick();},
 'tour-new'(){openModal(tourFormHTML());sPop();},
 'tour-edit'(el){openModal(tourFormHTML(el.dataset.id));sPop();},
 'tour-media-open'(el){openModal(tourMediaModalHTML(el.dataset.t,el.dataset.phase));sPop();},
 'tour-media-del'(el){
  const t=(db.tournaments||[]).find(x=>x.id===el.dataset.t);if(!t)return;
  const key=el.dataset.phase==='before'?'mediaBefore':'mediaAfter';
  if(!Array.isArray(t[key]))return;
  const idx=t[key].findIndex(m=>m.id===el.dataset.m);if(idx<0)return;
  const removed=t[key].splice(idx,1)[0];
  persist();sDel();logWebActivity('Xóa ảnh/video giải đấu',t.title,'#/teacher/tournaments');refresh();
  offerUndo('Đã xóa tư liệu «'+(removed.note||removed.name)+'»',()=>{if(!Array.isArray(t[key]))t[key]=[];t[key].splice(Math.min(idx,t[key].length),0,removed);refresh();});
 },
 'tour-add-part'(el){openModal(tourAddPartModalHTML(el.dataset.id));sPop();},
 'tour-del-part'(el){
  const t=(db.tournaments||[]).find(x=>x.id===el.dataset.t);
  if(!t||!Array.isArray(t.participants))return;
  const idx=+el.dataset.i;if(idx<0||idx>=t.participants.length)return;
  const rem=t.participants.splice(idx,1)[0];
  persist();sDel();logWebActivity('Xóa VĐV khỏi giải',(rem?rem.name:'')+' ('+t.title+')','#/teacher/tournaments');refresh();
  offerUndo('Đã xóa VĐV '+(rem?rem.name:''),( )=>{if(!Array.isArray(t.participants))t.participants=[];t.participants.splice(Math.min(idx,t.participants.length),0,rem);refresh();});
 },
 'award-open'(el){openModal(awardModalHTML(el.dataset.t,+el.dataset.i));sPop();},
 'del-tour'(el){
  const idx=(db.tournaments||[]).findIndex(t=>t.id===el.dataset.id);if(idx<0)return;
  const removed=db.tournaments.splice(idx,1)[0];ui.tour.sel=null;persist();sDel();
  logWebActivity('Xóa giải đấu',removed.title,'#/teacher/tournaments');refresh();
  offerUndo('Đã xóa giải «'+removed.title+'»',()=>{db.tournaments.splice(Math.min(idx,db.tournaments.length),0,removed);ui.tour.sel=removed.id;refresh();});
 },
 'toggle-event'(el){
  const role=db.session.role,me=db.users[role]?db.users[role].name:'';
  const ev=(db.nationalEvents||[]).find(x=>x.id===el.dataset.id);if(!ev||!me)return;
  if(!Array.isArray(ev.joinedBy))ev.joinedBy=[];
  const idx=ev.joinedBy.indexOf(me);
  if(idx>=0){ev.joinedBy.splice(idx,1);ev.participants=Math.max(0,ev.participants-1);toast('Đã hủy theo dõi sự kiện.');}
  else{
   ev.joinedBy.push(me);ev.participants+=1;
   const st=eventStatus(ev);
   toast(st.code==='live'?'🔔 Sự kiện «'+ev.title+'» ĐANG DIỄN RA!':'🔔 Đã theo dõi & bật thông báo cho sự kiện.');
   logWebActivity('Theo dõi sự kiện thể thao',ev.title,'#/'+role+'/tournaments');
  }
  persist();sOk();refresh();
 },
 'toggle-tour'(el){
  const role=db.session.role,me=db.users[role]?db.users[role].name:'';
  const t=(db.tournaments||[]).find(x=>x.id===el.dataset.id);if(!t||!me)return;
  if(!Array.isArray(t.participants))t.participants=[];
  const idx=t.participants.findIndex(p=>p.name===me);
  if(idx>=0){t.participants.splice(idx,1);toast('Đã hủy đăng ký tham gia giải.');}
  else{
   if(t.locked){toast('🔒 Giải đấu đã khóa đăng ký.');return;}
   if(t.participants.length>=t.maxParticipants){toast('⚠️ Giải đã đủ số lượng VĐV tối đa.');return;}
   t.participants.push({name:me,className:'10A1',joinedAt:todayISO(),score:'—',prize:''});
   const st=eventStatus(t);
   toast(st.code==='live'?'🔔 Bạn đã tham gia giải ĐANG DIỄN RA!':'✋ Đã đăng ký tham gia «'+t.title+'»!');
   logWebActivity('Đăng ký tham gia giải đấu',t.title,'#/'+role+'/tournaments');
  }
  persist();sOk();refresh();
 },
 /* Điều khiển phát, dừng và tua video mô phỏng */
 'live-open'(){openLiveCallModal();sPop();},
 'live-end'(){endLiveCall();},
 'live-mic'(){toggleLiveMic();sTick();},
 'live-cam'(){toggleLiveCam();sTick();},
 'live-ai-toggle'(){if(typeof toggleLivePoseAI==='function')toggleLivePoseAI();sTick();},
 'live-retry-cam'(){connectLiveCamera();sTick();},
 'live-demo-cam'(){startSimulatedLiveCam();sPop();},
 'live-copy-code'(){
  const code=liveRoomCode||loadLiveState().roomCode||'';
  if(!code)return;
  if(navigator.clipboard&&navigator.clipboard.writeText){
   navigator.clipboard.writeText(code).then(()=>toast('📋 Đã sao chép mã phòng: '+code)).catch(()=>toast('🔑 Mã phòng: '+code));
  }else toast('🔑 Mã phòng: '+code);
  sTick();
 },
 'live-cue'(el){sendLiveCue(el.dataset.cue||'');sOk();},
 'p-play'(el){
  const p=playerMap[el.dataset.p];if(!p)return;
  p.playing=!p.playing;el.innerHTML=p.playing?I.pause:I.play;sTick();
 },
 'ctx-bot-toggle'(){ui.ctxBot.open=!ui.ctxBot.open;syncCtxBot();sTick();if(ui.ctxBot.open){const inp=$('#ctxBotInput');if(inp)inp.focus();}},
 'ctx-bot-close'(){ui.ctxBot.open=false;syncCtxBot();sTick();},
 'ctx-bot-gender'(){
  const role=db&&db.session?db.session.role:null;
  if(!role||!db.users[role])return;
  const cur=getHeroGender();
  db.users[role].gender=cur==='female'?'male':'female';
  db.users[role].botAvatar='';
  persist();sPop();syncCtxBot();
  if(route().sub==='profile')refresh();
 },
 'set-bot-gender'(el){
  const role=db&&db.session?db.session.role:null;
  if(!role||!db.users[role])return;
  db.users[role].gender=el.dataset.g==='male'?'male':'female';
  db.users[role].botAvatar='';
  persist();sOk();syncCtxBot();
  toast('🦸 Đã đổi tạo hình Chatbot sang '+(db.users[role].gender==='female'?'Nữ Siêu Anh Hùng Nhí':'Nam Siêu Anh Hùng Nhí')+'!');
  refresh();
 },
 'remove-bot-avatar'(){
  const role=db&&db.session?db.session.role:null;
  if(!role||!db.users[role])return;
  db.users[role].botAvatar='';
  persist();sPop();syncCtxBot();
  toast('🦸 Đã khôi phục avatar Siêu Anh Hùng mặc định cho Chatbot.');
  refresh();
 },
 'profile-hero-avatar'(){
  const role=db&&db.session?db.session.role:null;
  if(!role||!db.users[role])return;
  const svg=heroMascotSVG(getHeroGender(),160);
  db.users[role].avatar='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
  persist();sOk();logWebActivity('Đặt ảnh đại diện Siêu Anh Hùng',db.users[role].name,'#/'+role+'/profile');
  toast('🦸 Đã đặt ảnh Siêu Anh Hùng làm ảnh đại diện tài khoản!');
  render();
 },
 'ctx-bot-ask'(el){
  const r=route();const key=r.page+'/'+r.sub;const q=el.dataset.q||'';if(!q)return;
  sendCtxBotMsg(key,q);
 },
 'pai-seek'(el){
  const vEl=$('#gradeSubVideo')||$('#supSubVideo');
  const t=+el.dataset.time||0;
  if(vEl&&isFinite(t)){vEl.currentTime=Math.min(t,vEl.duration||t);vEl.pause();}
  toast('⏭️ Đã tua video tới '+t.toFixed(1)+'s');
  sTick();
 },
 'pai-next-err'(el){
  const s=db.submissions.find(x=>x.id===el.dataset.id);if(!s||!s.aiSuggestions||!s.aiSuggestions.length){toast('Chưa có gợi ý lỗi nào.');return;}
  const vEl=$('#gradeSubVideo')||$('#supSubVideo');
  const cur=(vEl&&isFinite(vEl.currentTime))?vEl.currentTime:-1;
  const sorted=s.aiSuggestions.slice().sort((a,b)=>a.time-b.time);
  const next=sorted.find(p=>p.time>cur+0.15)||sorted[0];
  if(vEl&&isFinite(next.time)){vEl.currentTime=Math.min(next.time,vEl.duration||next.time);vEl.pause();}
  toast('⏭️ '+next.time.toFixed(1)+'s · '+next.label);
  sPop();
 },
 'pai-del-tip'(el){
  const s=db.submissions.find(x=>x.id===el.dataset.id);if(!s||!Array.isArray(s.aiSuggestions))return;
  s.aiSuggestions=s.aiSuggestions.filter(p=>p.id!==el.dataset.tip);
  persist();sTick();toast('🗑️ Đã xoá gợi ý.');refresh();
 },
 'pai-analyze'(el){
  const s=db.submissions.find(x=>x.id===el.dataset.id);if(!s)return;
  const vEl=$('#gradeSubVideo')||$('#supSubVideo');
  runVideoPoseRecognition(s,vEl);
 },
 'notif-filter'(el){ui.notifFilter=el.dataset.f||'all';refresh();sTick();},
 'notif-read-all'(){
  try{localStorage.setItem('sportcoach_notif_read_at',String(Date.now()));}catch(e){}
  toast('✔ Đã đánh dấu tất cả thông báo là đã đọc.');sOk();refresh();
 },
 'setting-toggle'(el){
  const k=el.dataset.k;
  if(k==='sound'){soundOn=!soundOn;const b=$('#soundBtn');if(b)b.innerHTML=soundOn?I.sndOn:I.sndOff;sTick();refresh();return;}
  if(k==='compact'){ui.sideCollapsed=!ui.sideCollapsed;sTick();render();return;}
  const st=loadAppSettings();st[k]=!st[k];saveAppSettings(st);sTick();refresh();
 },
 'export-db-json'(){
  const blob=new Blob([JSON.stringify(db,null,2)],{type:'application/json'});
  const u=URL.createObjectURL(blob);
  const a=document.createElement('a');a.href=u;a.download='sportcoach_db.json';a.click();
  URL.revokeObjectURL(u);toast('⬇️ Đã xuất tệp sportcoach_db.json');
 }
};
function readRubricFromDOM(){const sc={};$$('#gradePanel input[data-input="rubric"]').forEach(r=>sc[r.dataset.k]=+r.value);return sc;}
const inputs={
 'lib-q'(el){ui.lib.q=el.value;refreshGrid();},
 'lib-sort'(el){ui.lib.sort=el.value;refreshGrid();},
 'diary-q'(el){ui.diary.q=el.value;const pos=el.selectionStart;refresh();const ni=document.querySelector('input[data-input="diary-q"]');if(ni){ni.focus();ni.setSelectionRange(pos,pos);}},
 'grade-q'(el){ui.grade.q=el.value;const pos=el.selectionStart;refresh();const ni=document.querySelector('input[data-input="grade-q"]');if(ni){ni.focus();ni.setSelectionRange(pos,pos);}},
 'grade-subject'(el){ui.grade.subject=el.value;ui.grade.sel=null;refresh();sTick();},
 'grade-class'(el){ui.grade.className=el.value;ui.grade.sel=null;refresh();sTick();},
 'grade-sort'(el){ui.grade.sort=el.value;refresh();sTick();},
 'grade-dup-only'(el){ui.grade.dupOnly=!!el.checked;ui.grade.sel=null;refresh();sTick();},
 'rubric'(el){
  const k=el.dataset.k;const v=+el.value;
  ui.grade.scores[k]=v;
  const s=db.submissions.find(x=>x.id===ui.grade.sel);
  if(s&&s.status==='graded'){s.scores[k]=v;}
  el.style.setProperty('--fill',(v*10)+'%');
  const rv=document.querySelector('[data-rv="'+k+'"]');if(rv)rv.textContent=v.toFixed(1);
  updateGradeTotal();
 },
 'p-seek'(el){const p=playerMap[el.dataset.p];if(p){p.seekFrac(+el.value/1000);el.style.setProperty('--fill',(el.value/10)+'%');}},
 'p-speed'(el){const p=playerMap[el.dataset.p];if(p)p.speed=+el.value;},
 'student-week'(el){ui.studentWeek=el.value;ui.expanded=null;refresh();sTick();},
 'live-ai-ex'(el){if(typeof setLivePoseExercise==='function')setLivePoseExercise(el.value);sTick();},
 'sub-video-file'(el){
  const f=el.files&&el.files[0];
  const meta=$('#subFileMeta');
  if(meta)meta.textContent=f?('📎 Đã chọn: '+f.name+' ('+(f.size/1024/1024).toFixed(2)+' MB)'):'Chưa chọn tệp video (nếu thử nhanh có thể bỏ trống để dùng video mẫu).';
 },
 'profile-avatar'(el){
  const f=el.files&&el.files[0];const role=db.session.role;
  if(!f||!role||!db.users[role])return;
  const rd=new FileReader();
  rd.onload=ev=>{
   const img=new Image();
   img.onload=()=>{
    const cv=document.createElement('canvas');const sz=160;cv.width=sz;cv.height=sz;
    const ctx=cv.getContext('2d');const m=Math.min(img.width,img.height);
    ctx.drawImage(img,(img.width-m)/2,(img.height-m)/2,m,m,0,0,sz,sz);
    db.users[role].avatar=cv.toDataURL('image/jpeg',0.82);
    persist();sOk();logWebActivity('Cập nhật ảnh đại diện',db.users[role].name,'#/'+role+'/profile');
    toast('📷 Đã cập nhật ảnh đại diện!');render();
   };
   img.src=ev.target.result;
  };
  rd.readAsDataURL(f);
 },
 'bot-avatar'(el){
  const f=el.files&&el.files[0];const role=db.session.role;
  if(!f||!role||!db.users[role])return;
  const rd=new FileReader();
  rd.onload=ev=>{
   const img=new Image();
   img.onload=()=>{
    const cv=document.createElement('canvas');const sz=160;cv.width=sz;cv.height=sz;
    const ctx=cv.getContext('2d');const m=Math.min(img.width,img.height);
    ctx.drawImage(img,(img.width-m)/2,(img.height-m)/2,m,m,0,0,sz,sz);
    db.users[role].botAvatar=cv.toDataURL('image/jpeg',0.82);
    persist();sOk();logWebActivity('Đổi ảnh Chatbot',db.users[role].name,'#/'+role+'/profile');
    toast('🦸 Đã cập nhật ảnh đại diện Chatbot!');render();
   };
   img.src=ev.target.result;
  };
  rd.readAsDataURL(f);
 }
};
const forms={
 'video'(f){
  const title=f.title.value.trim();
  const steps=f.steps.value.split('\n').map(s=>s.trim()).filter(Boolean);
  let ok=true;
  $('#vTitle').classList.toggle('invalid',title.length<4);if(title.length<4)ok=false;
  $('#vSteps').classList.toggle('invalid',steps.length<2);if(steps.length<2)ok=false;
  if(!ok)return;
  const id=f.dataset.id;
  const lectureFile=f.lectureFile&&f.lectureFile.files&&f.lectureFile.files[0];
  const data={title,cat:f.cat.value,level:f.level.value,anim:f.anim.value,dur:clamp(+f.dur.value||8,3,10),tempo:clamp(+f.tempo.value||1.1,.4,6),steps,desc:steps[0]};
  const finishSave=(extra)=>{
   if(extra)Object.assign(data,extra);
   if(id){const v=vid(id);Object.assign(v,data);toast('💾 Đã cập nhật «'+title+'»');}
   else{db.videos.unshift(Object.assign({id:uid(),views:0,createdAt:todayISO()},data));toast('🎬 Đã thêm «'+title+'» vào thư viện');}
   persist();sOk();closeModal();
   if($('#vgrid'))refreshGrid();
   if(ui.drawerVideo&&id&&$('#drawer').classList.contains('open')){const v=vid(id);if(v){openDrawer(videoDrawerHTML(v));mountPlayer('dv',v.anim,{tempo:v.tempo});}}
  };
  if(lectureFile&&minioOnline){
   const fd=new FormData();
   fd.append('file',lectureFile);fd.append('title',title);fd.append('category',f.cat.value);fd.append('level',f.level.value);fd.append('teacher',db.users.teacher.name);
   fetch(MINIO_API+'/lectures/upload',{method:'POST',body:fd}).then(r=>r.ok?r.json():null).then(m=>{
    finishSave(m?{minioKey:m.key,minioUrl:m.url,fileHash:m.sha256}:null);
   }).catch(()=>finishSave(null));
   return;
  }
  finishSave(null);
 },
 'week-new'(f){
  const label=f.label.value.trim()||'Tuần mới';
  const w={id:uid(),label,range:f.range.value.trim()||'—',theme:f.theme.value.trim()||'Chủ đề đang cập nhật',class:'10A1',status:'draft',objectives:[],
   blocks:[{id:uid(),type:'warm',title:'Khởi động',mins:8,items:[]},{id:uid(),type:'main',title:'Vận động chính',mins:25,items:[]},{id:uid(),type:'cool',title:'Thả lỏng',mins:7,items:[]}]};
  db.weeks.push(w);persist();sOk();closeModal();refresh();
  toast('📅 Đã tạo '+label+' — thêm động tác rồi xuất bản nhé!');
  openDrawer(weekEditorHTML(w));
 },
 'week-meta'(f){
  const w=week(f.dataset.id);if(!w)return;
  w.label=f.label.value.trim()||w.label;w.range=f.range.value.trim()||w.range;w.theme=f.theme.value.trim()||w.theme;
  w.objectives=f.objectives.value.split('\n').map(s=>s.trim()).filter(Boolean);
  persist();sOk();toast('💾 Đã lưu thông tin '+w.label);
  openDrawer(weekEditorHTML(w));refresh();
 },
 'item-add'(f){
  const w=week(f.dataset.w);if(!w)return;const b=w.blocks.find(x=>x.id===f.dataset.b);if(!b)return;
  b.items.push({id:uid(),videoId:f.videoId.value,sets:clamp(+f.sets.value||3,1,10),reps:f.reps.value.trim()||'12 lần',note:f.note.value.trim()});
  persist();sOk();closeModal();
  toast('🧩 Đã thêm động tác vào khối '+b.title);
  openDrawer(weekEditorHTML(w));refresh();
 },
 'diary'(f){
  const act=f.activity.value.trim();
  $('#dAct').classList.toggle('invalid',act.length<3);
  if(act.length<3)return;
  db.diary.unshift({id:uid(),date:f.date.value||todayISO(),activity:act,videoId:f.videoId.value,minutes:clamp(+f.minutes.value||25,1,300),distance:Math.max(0,+((f.distance&&f.distance.value)||0)),laps:Math.max(0,+((f.laps&&f.laps.value)||0)),intensity:ui.diary.intensity,feel:ui.diary.feel,note:f.note.value.trim()});
  persist();sOk();toast('📔 Đã ghi buổi tập — biểu đồ đã cập nhật!');
  logWebActivity('Ghi nhật ký luyện tập',act+' ('+clamp(+f.minutes.value||25,1,300)+' phút)','#/'+'student/diary');
  refresh();
 },
 'diary-edit'(f){
  const e=db.diary.find(x=>x.id===f.dataset.id);if(!e)return;
  e.date=f.date.value||e.date;e.minutes=clamp(+f.minutes.value||e.minutes,1,300);e.activity=f.activity.value.trim()||e.activity;e.note=f.note.value.trim();
  persist();sOk();closeModal();toast('💾 Đã cập nhật buổi tập.');refresh();
 },
 'measure'(f){
  const rec={week:f.week.value.trim()||('T'+(db.fitness.length+6))};
  Object.keys(METRICS).forEach(k=>rec[k]=+f[k].value||db.fitness[db.fitness.length-1][k]);
  db.fitness.push(rec);persist();sOk();closeModal();
  toast('📈 Đã ghi kết quả tuần '+rec.week+' — biểu đồ cập nhật!');
  refresh();
 },
 async 'student-submit'(f){
  const file=f.videoFile&&f.videoFile.files&&f.videoFile.files[0];
  const fileName=file?file.name:'video_thuc_hanh_'+todayISO()+'.mp4';
  const v=vid(f.videoId.value);
  let minioMeta=null,localDataUrl='',clientHash='';
  if(file&&minioOnline){
   try{
    const fd=new FormData();
    fd.append('file',file);fd.append('student',db.users.student.name);fd.append('class_name',db.users.student.className||'10A1');
    fd.append('video_id',f.videoId.value);fd.append('week_id',f.weekId.value);fd.append('student_note',f.note.value.trim());
    const res=await fetch(MINIO_API+'/submissions/upload',{method:'POST',body:fd});
    if(res.ok)minioMeta=await res.json();
   }catch(e){}
  }
  if(file&&!minioMeta){
   try{
    const buf=await file.arrayBuffer();
    if(crypto&&crypto.subtle){
     const dig=await crypto.subtle.digest('SHA-256',buf);
     clientHash=Array.from(new Uint8Array(dig)).map(b=>b.toString(16).padStart(2,'0')).join('');
    }
   }catch(e){}
   if(file.size<=2600000){
    try{
     localDataUrl=await new Promise((res,rej)=>{const rd=new FileReader();rd.onload=()=>res(rd.result||'');rd.onerror=rej;rd.readAsDataURL(file);});
    }catch(e){}
   }
  }
  const subId=uid();
  if(file&&typeof URL!=='undefined'&&URL.createObjectURL){
   window.__localSubUrls=window.__localSubUrls||{};
   window.__localSubUrls[subId]=URL.createObjectURL(file);
  }
  db.submissions.unshift({
   id:subId,
   student:db.users.student.name,
   className:db.users.student.className||'10A1',
   videoId:f.videoId.value,
   weekId:f.weekId.value,
   date:todayISO(),
   status:'pending',
   scores:null,
   comment:'',
   fileName,
   fileHash:(minioMeta&&minioMeta.sha256)||clientHash||'',
   minioKey:minioMeta?minioMeta.key:'',
   minioUrl:minioMeta?minioMeta.url:'',
   localDataUrl,
   studentNote:f.note.value.trim()
  });
  ui.sup.sel=subId;ui.sup.tab='review';
  persist();sOk();
  logWebActivity('Nộp video kiểm tra',(v?v.title:'Bài tập')+' ('+fileName+')','#/'+'student/supervision');
  toast(minioMeta&&minioMeta.isDuplicate?'⚠️ Đã nộp lên MinIO (phát hiện trùng video với bài trước).':'🎬 Đã nộp video «'+(v?v.title:'bài tập')+'»'+(minioMeta?' lên MinIO!':' — giáo viên sẽ chấm sớm!'));
  refresh();
 },
 'student-question'(f){
  const qText=f.question.value.trim();
  $('#qTextField').classList.toggle('invalid',qText.length<5);
  if(qText.length<5)return;
  if(!Array.isArray(db.questions))db.questions=[];
  db.questions.unshift({
   id:uid(),
   student:db.users.student.name,
   className:'10A1',
   topic:f.topic.value,
   question:qText,
   date:todayISO(),
   status:'pending',
   reply:'',
   replyDate:''
  });
  persist();sOk();
  logWebActivity('Hỏi giáo viên','Chủ đề: '+f.topic.value,'#/'+'student/supervision');
  toast('✉️ Đã gửi câu hỏi cho giáo viên!');
  refresh();
 },
 'tour-create'(f){
  const title=f.title.value.trim();
  $('#tTitleField').classList.toggle('invalid',title.length<4);
  if(title.length<4)return;
  const st=f.startTime.value?new Date(f.startTime.value).toISOString():new Date().toISOString();
  const en=f.endTime.value?new Date(f.endTime.value).toISOString():new Date(Date.now()+180*60000).toISOString();
  if(new Date(en)<=new Date(st)){toast('⚠️ Thời gian kết thúc phải sau thời gian bắt đầu.');return;}
  const rec={
   id:uid(),
   title,
   sport:f.sport.value,
   creator:db.users.teacher.name,
   scope:f.scope.value.trim()||'Toàn trường',
   startTime:st,
   endTime:en,
   maxParticipants:clamp(+f.maxParticipants.value||40,5,500),
   description:f.description.value.trim(),
   mediaBefore:[],
   mediaAfter:[],
   participants:[]
  };
  if(!Array.isArray(db.tournaments))db.tournaments=[];
  db.tournaments.unshift(rec);
  ui.tour.sel=rec.id;
  persist();sOk();closeModal();
  logWebActivity('Tạo giải đấu thể thao',title+' ('+rec.sport+')','#/teacher/tournaments');
  toast('🏆 Đã tạo giải đấu «'+title+'»!');
  refresh();
 },
 'tour-edit'(f){
  const t=(db.tournaments||[]).find(x=>x.id===f.dataset.id);if(!t)return;
  const title=f.title.value.trim();
  $('#tTitleField').classList.toggle('invalid',title.length<4);
  if(title.length<4)return;
  t.title=title;t.sport=f.sport.value;t.scope=f.scope.value.trim()||'Toàn trường';
  if(f.startTime.value)t.startTime=new Date(f.startTime.value).toISOString();
  if(f.endTime.value)t.endTime=new Date(f.endTime.value).toISOString();
  if(new Date(t.endTime)<=new Date(t.startTime)){toast('⚠️ Thời gian kết thúc phải sau thời gian bắt đầu.');return;}
  t.maxParticipants=clamp(+f.maxParticipants.value||40,5,500);
  t.description=f.description.value.trim();
  persist();sOk();closeModal();
  logWebActivity('Cập nhật thông tin giải đấu',t.title,'#/teacher/tournaments');
  toast('💾 Đã cập nhật thông tin giải đấu!');
  refresh();
 },
 'tour-media-add'(f){
  const t=(db.tournaments||[]).find(x=>x.id===f.dataset.t);if(!t)return;
  const phase=f.dataset.phase;
  const key=phase==='before'?'mediaBefore':'mediaAfter';
  if(!Array.isArray(t[key]))t[key]=[];
  const file=f.mediaFile.files&&f.mediaFile.files[0];
  const urlVal=f.mediaUrl.value.trim();
  const note=f.note.value.trim()||(file?file.name:'Tư liệu cuộc thi');
  const mType=f.mediaType.value;
  const saveMedia=finalUrl=>{
   t[key].push({id:uid(),type:mType,name:file?file.name:note,url:finalUrl,note,uploadedAt:todayISO()});
   persist();sOk();closeModal();
   logWebActivity(phase==='before'?'Đăng ảnh/video trước cuộc thi':'Đăng ảnh/video sau cuộc thi',t.title+' — '+note,'#/teacher/tournaments');
   toast('📤 Đã lưu tư liệu cuộc thi!');
   refresh();
  };
  if(file){
   if(file.size>1600000){toast('⚠️ Tệp quá lớn (>1.5MB). Hãy dùng tệp nhỏ hơn hoặc dán URL.');return;}
   const rd=new FileReader();
   rd.onload=()=>saveMedia(rd.result);
   rd.readAsDataURL(file);
  }else if(urlVal){
   saveMedia(urlVal);
  }else{
   toast('⚠️ Vui lòng chọn tệp hoặc nhập URL ảnh/video.');
  }
 },
 'tour-part-add'(f){
  const t=(db.tournaments||[]).find(x=>x.id===f.dataset.t);if(!t)return;
  if(!Array.isArray(t.participants))t.participants=[];
  if(t.participants.length>=t.maxParticipants){toast('⚠️ Giải đã đủ số lượng VĐV tối đa.');return;}
  const name=f.name.value.trim(),className=f.className.value.trim()||'10A1';
  if(name.length<2)return;
  if(t.participants.some(p=>p.name.toLowerCase()===name.toLowerCase())){toast('⚠️ VĐV này đã có trong danh sách giải đấu.');return;}
  t.participants.push({name,className,joinedAt:todayISO(),score:'—',prize:''});
  persist();sOk();closeModal();
  logWebActivity('Thêm VĐV vào giải đấu',name+' ('+className+') — '+t.title,'#/teacher/tournaments');
  toast('✔ Đã thêm '+name+' vào giải đấu!');
  refresh();
 },
 'bot-chat'(f){
  const s=db.submissions.find(x=>x.id===f.dataset.id);if(!s)return;
  const q=(f.msg.value||'').trim();if(!q)return;
  f.reset();
  sendGradingBotMsg(s,q);
 },
 'coach-chat'(f){
  const s=db.submissions.find(x=>x.id===f.dataset.id);if(!s)return;
  const q=(f.msg.value||'').trim();if(!q)return;
  f.reset();
  sendCoachBotMsg(s,q);
 },
 'ctx-bot-chat'(f){
  const r=route();const key=r.page+'/'+r.sub;
  const q=(f.msg.value||'').trim();if(!q)return;
  f.reset();
  sendCtxBotMsg(key,q);
 },
 'live-join'(f){
 const code=(f.code.value||'').trim().toUpperCase().replace(/[^A-Z0-9-]/g,'');
 if(code.length<3){toast('⚠️ Vui lòng nhập mã phòng hợp lệ (VD: SC4829).');if(f.code)f.code.focus();return;}
 openLiveCallModal(code);
 sPop();
},
'live-chat'(f){
  const q=(f.msg.value||'').trim();if(!q)return;
  sendLiveChat(q);
  f.reset();
  sTick();
 },
 'pai-add-tip'(f){
  const s=db.submissions.find(x=>x.id===f.dataset.id);if(!s)return;
  const txt=(f.text.value||'').trim();
  if(!txt){toast('⚠️ Vui lòng nhập gợi ý sửa lỗi.');if(f.text)f.text.focus();return;}
  const vEl=$('#gradeSubVideo')||$('#supSubVideo');
  const t=(vEl&&isFinite(vEl.currentTime))?+vEl.currentTime.toFixed(1):0;
  const joint=f.joint.value||'rKnee';
  const label=paiJointLabel(joint);
  s.aiSuggestions=s.aiSuggestions||[];
  s.aiSuggestions.push({id:'pai_'+uid(),time:t,joint,label,author:'teacher',text:'👨‍🏫 Giáo viên ('+t.toFixed(1)+'s): '+txt});
  persist();sOk();toast('📌 Đã thêm gợi ý cho '+label+' ('+t.toFixed(1)+'s)');refresh();
 },
 'tour-award'(f){
  const t=(db.tournaments||[]).find(x=>x.id===f.dataset.t);
  const p=t&&t.participants?t.participants[+f.dataset.i]:null;
  if(!p)return;
  p.score=f.score.value.trim()||'—';
  p.prize=f.prize.value;
  persist();sOk();closeModal();
  logWebActivity('Cập nhật giải thưởng',p.name+': '+(p.prize||'Cập nhật điểm')+' ('+t.title+')','#/teacher/tournaments');
  toast('🏅 Đã lưu kết quả cho '+p.name+'!');
  refresh();
 },
 'profile-info'(f){
  const role=db.session.role;if(!role||!db.users[role])return;
  const name=f.name.value.trim();
  const gmail=f.gmail.value.trim();
  const birthYear=+f.birthYear.value||'';
  const className=f.className.value.trim();
  const school=f.school.value.trim();
  let ok=true;
  $('#pfNameField').classList.toggle('invalid',name.length<2);if(name.length<2)ok=false;
  $('#pfGmailField').classList.toggle('invalid',!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(gmail));if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(gmail))ok=false;
  if(!ok)return;
  const u=db.users[role];
  u.name=name;u.gmail=gmail;u.birthYear=birthYear;u.className=className;u.school=school;
  u.title=role==='teacher'
   ?('GV Giáo dục thể chất'+(school?' · '+school:''))
   :('Học sinh'+(className?' lớp '+className:''));
  const uname=db.session.username||u.username||(role==='teacher'?'duc.gv@school.edu.vn':'thuha.10a1@school.edu.vn');
  if(window.SportCoachDB)SportCoachDB.upsertAccount({username:uname,name,role,unit:className||school||'—'});
  persist();sOk();
  logWebActivity('Cập nhật hồ sơ tài khoản',name+' · '+(className||'—'),'#/'+role+'/profile');
  toast('💾 Đã lưu thông tin hồ sơ!');
  render();
 },
 'profile-password'(f){
  const role=db.session.role;if(!role||!db.users[role])return;
  const cur=f.currentPassword.value;
  const np=f.newPassword.value;
  const cf=f.confirmPassword.value;
  const uname=db.session.username||db.users[role].username||(role==='teacher'?'duc.gv@school.edu.vn':'thuha.10a1@school.edu.vn');
  const acc=window.SportCoachDB?SportCoachDB.findAccount(uname):null;
  let ok=true;
  const curBad=acc&&acc.password?acc.password!==cur:cur.length<1;
  $('#pfCurPass').classList.toggle('invalid',curBad);if(curBad)ok=false;
  $('#pfNewPass').classList.toggle('invalid',np.length<6);if(np.length<6)ok=false;
  $('#pfConfPass').classList.toggle('invalid',cf!==np||cf.length<6);if(cf!==np||cf.length<6)ok=false;
  if(!ok)return;
  if(window.SportCoachDB)SportCoachDB.updatePassword(uname,np);
  sOk();
  logWebActivity('Đổi mật khẩu tài khoản',uname,'#/'+role+'/profile');
  toast('🔒 Đã cập nhật mật khẩu mới thành công!');
  f.reset();
 }
};

/* ================= EVENTS ================= */
// Điều hướng sự kiện nhập liệu và gửi form từ toàn bộ ứng dụng.
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-action]');
 if(!el)return;
 const fn=actions[el.dataset.action];
 if(fn)fn(el,e);
});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'){
  if($('#modalWrap')&&$('#modalWrap').classList.contains('open')){closeModal();return;}
  if($('#drawer')&&$('#drawer').classList.contains('open')){closeDrawer();return;}
 }
 if(e.key==='Enter'||e.key===' '){
  const el=e.target.closest('[data-action][role="button"]');
  if(el&&el.tagName!=='BUTTON'&&el.tagName!=='A'){
   e.preventDefault();
   const fn=actions[el.dataset.action];
   if(fn)fn(el,e);
  }
 }
});
document.addEventListener('input',e=>{
 const el=e.target.closest('[data-input]');
 if(el&&inputs[el.dataset.input])inputs[el.dataset.input](el);
});
document.addEventListener('change',e=>{
 const el=e.target.closest('[data-input]');
 if(el&&(el.tagName==='SELECT'||el.type==='file')&&inputs[el.dataset.input])inputs[el.dataset.input](el);
});
document.addEventListener('submit',e=>{
 const f=e.target.closest('form[data-form]');
 if(f){e.preventDefault();if(forms[f.dataset.form])forms[f.dataset.form](f);}
});
/* Hiệu ứng mô phỏng chuyển động khi rê chuột qua ảnh bìa video */
let hoverP=null,hoverCv=null;
document.addEventListener('mouseover',e=>{
 const cv=e.target.closest('.vthumb canvas[data-anim]');
 if(!cv||cv===hoverCv)return;
 if(hoverP){hoverP.destroy();hoverP=null;if(hoverCv)drawThumb(hoverCv,hoverCv.dataset.anim);}
 hoverCv=cv;
 hoverP=new Player(cv,cv.dataset.anim,{tempo:+cv.dataset.tempo||undefined,autoplay:true});
});
document.addEventListener('mouseout',e=>{
 const cv=e.target.closest('.vthumb canvas[data-anim]');
 if(cv&&cv===hoverCv&&!cv.contains(e.relatedTarget)){
  if(hoverP){hoverP.destroy();hoverP=null;}
  drawThumb(cv,cv.dataset.anim);hoverCv=null;
 }
});
/* Cập nhật kích thước biểu đồ và trình phát khi cửa sổ thay đổi */
let rT=null;
window.addEventListener('resize',()=>{
 clearTimeout(rT);
 rT=setTimeout(()=>{
  players.forEach(p=>p.resize());
  charts.forEach(c=>{if(c.redraw&&document.contains(c.cv))c.redraw();});
  mountThumbs();
 },160);
});

/* ================= CHATBOT SỬ DỤNG API DO ADMIN CẤP QUYỀN ================= */
const ADMIN_AI_CFG_KEY='sportcoach_admin_ai_cfg_v1';
function getAdminAIConfig(){
 const def=(typeof window!=='undefined'&&window.SPORTCOACH_AI_DEFAULT)?window.SPORTCOACH_AI_DEFAULT:{};
 const base=Object.assign({provider:'gemini',apiKey:'',model:'gemini-2.5-flash',baseUrl:''},def);
 try{
  const raw=localStorage.getItem(ADMIN_AI_CFG_KEY);
  if(raw){
   const c=JSON.parse(raw);
   if(c&&typeof c==='object'){
    if(!c.apiKey&&base.apiKey)c.apiKey=base.apiKey;
    return Object.assign(base,c);
   }
  }
 }catch(e){}
 return base;
}
async function callGeminiLikeChat(cfg,{system,message,history}){
 if(cfg.provider==='openai'){
  const base=(cfg.baseUrl||'https://api.openai.com/v1').replace(/\/$/,'');
  const model=cfg.model||'gpt-4o-mini';
  const msgs=[{role:'system',content:system}];
  (history||[]).slice(-10).forEach(h=>{if(h.text&&!h.pending)msgs.push({role:h.from==='user'?'user':'assistant',content:h.text});});
  msgs.push({role:'user',content:message});
  const res=await fetch(base+'/chat/completions',{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+cfg.apiKey},body:JSON.stringify({model,messages:msgs,temperature:0.7,max_tokens:800})});
  const data=await res.json();
  if(!res.ok)throw new Error((data.error&&data.error.message)||('HTTP '+res.status));
  return data.choices[0].message.content.trim();
 }
 const model=cfg.model||'gemini-2.5-flash';
 const contents=[];
 (history||[]).slice(-10).forEach(h=>{if(h.text&&!h.pending)contents.push({role:h.from==='user'?'user':'model',parts:[{text:h.text}]});});
 contents.push({role:'user',parts:[{text:message}]});
 const payload=JSON.stringify({systemInstruction:{parts:[{text:system}]},contents,generationConfig:{temperature:0.7,maxOutputTokens:800}});
 const endpoints=[
  'https://generativelanguage.googleapis.com/v1beta/models/'+encodeURIComponent(model)+':generateContent?key='+encodeURIComponent(cfg.apiKey),
  'https://aiplatform.googleapis.com/v1/publishers/google/models/'+encodeURIComponent(model)+':generateContent?key='+encodeURIComponent(cfg.apiKey)
 ];
 let lastErr=null;
 for(const url of endpoints){
  try{
   const res=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},body:payload});
   const data=await res.json();
   if(res.ok&&data&&data.candidates&&data.candidates[0]){
    return data.candidates[0].content.parts[0].text.trim();
   }
   lastErr=new Error((data.error&&data.error.message)||('HTTP '+res.status));
  }catch(e){lastErr=e;}
 }
 throw lastErr||new Error('Không kết nối được API AI');
}
async function askChatbotWithAdminAPI({message,system,history,fallbackFn}){
 const cfg=getAdminAIConfig();
 if(cfg.apiKey){
  try{return await callGeminiLikeChat(cfg,{system,message,history});}
  catch(err){
   return fallbackFn()+'\n\n⏳ (API AI do Admin cấu hình đang chưa sẵn sàng: '+(err&&err.message?err.message.split('.')[0]:'lỗi kết nối')+')';
  }
 }
 if(minioOnline){
  try{
   const res=await fetch(MINIO_API+'/ai/chat',{
    method:'POST',
    headers:{'Content-Type':'application/json'},
    body:JSON.stringify({message,system,history:(history||[]).slice(-10).filter(h=>!h.pending).map(h=>({role:h.from==='user'?'user':'assistant',text:h.text}))})
   });
   if(res.ok){const d=await res.json();if(d&&d.reply)return d.reply;}
  }catch(e){}
 }
 return fallbackFn();
}
function buildCtxSystemPrompt(key){
 const role=db.session.role||'student';
 const last=db.fitness&&db.fitness.length?db.fitness[db.fitness.length-1]:null;
 const wk=last7();const mins=wk.reduce((a,x)=>a+x.mins,0);
 return 'Bạn là trợ lý AI SportCoach thông minh, trò chuyện tự nhiên và hữu ích như Gemini bằng tiếng Việt. '
  +'Vai trò người dùng: '+(role==='teacher'?'Giáo viên':'Học sinh')+', đang ở trang: '+key+'. '
  +(role==='student'&&last?'Chỉ số thể lực hiện tại: Chạy 100m '+last.run100+'s, Bật xa '+last.jump+'cm, Tập 7 ngày '+mins+'/150 phút, Chuỗi '+streak()+' ngày.':'Số bài chờ chấm: '+pendingCount()+', Tổng video thư viện: '+db.videos.length+'.')
  +' Trả lời tự nhiên theo đúng câu hỏi của người dùng, nhớ ngữ cảnh các câu trước đó.';
}
async function sendCtxBotMsg(key,q){
 if(!ui.ctxBot.msgs[key])ui.ctxBot.msgs[key]=[];
 const hist=ui.ctxBot.msgs[key].slice(-10);
 ui.ctxBot.msgs[key].push({from:'user',text:q});
 const pending={from:'bot',text:'⏳ Đang trả lời…',pending:true};
 ui.ctxBot.msgs[key].push(pending);
 syncCtxBot();sTick();
 pending.text=await askChatbotWithAdminAPI({message:q,system:buildCtxSystemPrompt(key),history:hist,fallbackFn:()=>replyCtxBot(key,q)});
 delete pending.pending;
 syncCtxBot();sOk();
}
async function sendGradingBotMsg(s,q){
 const a=analyzeSubmission(s,db.submissions);
 const thread=ensureBotThread(s,a);
 const hist=thread.slice(-10);
 thread.push({from:'user',text:q});
 const pending={from:'bot',text:'⏳ Đang phân tích…',pending:true};
 thread.push(pending);
 refresh();sTick();
 const bm=$('#botMsgs');if(bm)bm.scrollTop=bm.scrollHeight;
 const sys='Bạn là Trợ lý AI hỗ trợ giáo viên chấm bài Giáo dục Thể chất (Rubric: Tư thế 30%, Biên độ 30%, Nhịp 20%, An toàn 20%), trả lời tự nhiên như Gemini bằng tiếng Việt. '
  +'Học sinh: '+s.student+' (Lớp '+s.cls+'), Bài tập: '+s.videoTitle+', Điểm AI gợi ý: '+JSON.stringify(a.suggested)+'.';
 pending.text=await askChatbotWithAdminAPI({message:q,system:sys,history:hist,fallbackFn:()=>replyGradingBot(s,q,db.submissions)});
 delete pending.pending;
 refresh();sOk();
 const bm2=$('#botMsgs');if(bm2)bm2.scrollTop=bm2.scrollHeight;
}
async function sendCoachBotMsg(s,q){
 if(!ui.sup.coachMsgs[s.id])ui.sup.coachMsgs[s.id]=[];
 const hist=ui.sup.coachMsgs[s.id].slice(-10);
 ui.sup.coachMsgs[s.id].push({from:'user',text:q});
 const pending={from:'bot',text:'⏳ Đang phân tích bài tập…',pending:true};
 ui.sup.coachMsgs[s.id].push(pending);
 refresh();sTick();
 const sys='Bạn là AI Huấn luyện viên thể dục cá nhân thân thiện, trả lời tự nhiên như Gemini bằng tiếng Việt cho học sinh '+s.student+'. Bài nộp: '+s.videoTitle+', Ghi chú: '+(s.note||'Không có')+'.';
 pending.text=await askChatbotWithAdminAPI({message:q,system:sys,history:hist,fallbackFn:()=>replyCoachBot(s,q,db.submissions)});
 delete pending.pending;
 refresh();sOk();
}

/* ================= CHATBOT THEO TỪNG PHẦN ================= */
function ctxBotSectionInfo(key){
 const map={
  'student/home':{title:'Học tuần này',welcome:'Mình đang theo dõi giáo án tuần của bạn. Hỏi nhanh về bài tập hôm nay hoặc mục tiêu tuần nhé!',chips:['Hôm nay tập gì?','Tiến độ tuần này?','Mẹo khởi động đúng']},
  'student/library':{title:'Thư viện luyện tập',welcome:'Bạn đang ở Thư viện động tác. Mình có thể gợi ý bài theo mức độ, nhịp độ hoặc kỹ thuật hít thở.',chips:['Gợi ý bài Cơ bản','Cách chỉnh tốc độ 0.5×','Bài nào giúp tăng sức bền?']},
  'student/diary':{title:'Nhật ký luyện tập',welcome:'Mình đang theo dõi nhật ký 7 ngày của bạn. Hỏi nhanh về mục tiêu 150 phút hoặc cách chọn cường độ nhé!',chips:['Đạt bao nhiêu % mục tiêu tuần?','Nên chọn cường độ mấy?','Cách giữ chuỗi ngày liên tiếp']},
  'student/progress':{title:'Tiến độ thể lực',welcome:'Bạn đang xem 5 chỉ số thể lực. Bấm thẻ chỉ số hoặc hỏi mình chỉ số nào cần ưu tiên cải thiện.',chips:['Chỉ số nào gần mục tiêu nhất?','Cách cải thiện bật xa','So sánh với trung bình lớp']},
  'student/supervision':{title:'Giám sát & Kiểm tra',welcome:'Hỏi nhanh về quy định quay video nộp bài hoặc cách dùng AI Huấn luyện viên.',chips:['Quy định quay video nộp','Cách tránh trùng bài nộp','Xem nhận xét giáo viên ở đâu?']},
  'student/tournaments':{title:'Giải đấu & Sự kiện',welcome:'Hỏi nhanh về giải đấu đang mở đăng ký hoặc sự kiện sắp diễn ra.',chips:['Giải nào đang diễn ra?','Cách đăng ký tham gia','Xem kết quả giải đã kết thúc']},
  'teacher/home':{title:'Tổng quan Giáo viên',welcome:'Chào thầy/cô! Mình tóm tắt nhanh bài chờ chấm và giáo án nháp hiện tại.',chips:['Còn mấy bài chờ chấm?','Giáo án nào đang nháp?']},
  'teacher/grading':{title:'Chấm điểm kỹ thuật',welcome:'Hỏi nhanh về Rubric 4 tiêu chí (30/30/20/20) hoặc cảnh báo trùng video.',chips:['Tỉ trọng 4 tiêu chí?','Cảnh báo trùng video là gì?']}
 };
 return map[key]||{title:(TITLES[key]?TITLES[key][1]:'SportCoach'),welcome:'Mình là trợ lý SportCoach. Bạn cần hỗ trợ gì ở mục này?',chips:key.startsWith('teacher/')?['Hướng dẫn thao tác nhanh','Còn mấy bài chờ chấm?']:['Hướng dẫn thao tác nhanh','Liên hệ giáo viên']};
}
function replyCtxBot(key,q){
 const nq=normVN(q);
 if(key==='student/diary'){
  const wk=last7();const tot=wk.reduce((a,x)=>a+x.mins,0);const pct=Math.min(100,Math.round(tot/150*100));
  if(nq.includes('muc tieu')||nq.includes('%')||nq.includes('bao nhieu'))return '⏱ 7 ngày qua bạn đã tập '+tot+'/150 phút ('+pct+'% mục tiêu tuần), chuỗi liên tiếp '+streak()+' ngày.';
  if(nq.includes('cuong do'))return '💡 Cường độ 1–2 cho ngày khởi động/hồi phục; 3 là vừa sức hằng ngày; 4–5 khi tập sức mạnh hoặc bật nhảy cường độ cao.';
  return '🔥 Để giữ chuỗi '+streak()+' ngày, bạn chỉ cần ghi ít nhất 15 phút vận động nhẹ và bấm nút chọn nhanh 15p/30p/45p trong form.';
 }
 if(key==='student/progress'){
  const last=db.fitness[db.fitness.length-1];
  const m=METRICS[ui.metric];
  if(nq.includes('bat xa'))return '🦵 Bật xa hiện tại: '+last.jump+' cm (mục tiêu '+METRICS.jump.goal+' cm). Tập thêm Squat + Vertical Jump 3 hiệp/buổi để tăng lực bật.';
  if(nq.includes('lop')||nq.includes('so sanh'))return '🕸 Chỉ số đang chọn ('+m.label+'): bạn đạt '+last[ui.metric]+m.unit+' so với TB lớp '+db.classAvg[ui.metric]+m.unit+'.';
  const ratios=Object.keys(METRICS).map(k=>{const mm=METRICS[k];const p=mm.better==='up'?last[k]/mm.goal:mm.goal/last[k];return{label:mm.label,pct:Math.round(p*100)};}).sort((a,b)=>b.pct-a.pct);
  return '🎯 Gần mục tiêu nhất: '+ratios[0].label+' ('+ratios[0].pct+'%). Cần chú ý thêm: '+ratios[ratios.length-1].label+' ('+ratios[ratios.length-1].pct+'%).';
 }
 if(key==='student/library'){
  const list=filteredVideos();
  if(nq.includes('co ban'))return '🤸 Hiện có '+db.videos.filter(v=>v.level==='Cơ bản').length+' bài mức Cơ bản. Bấm nút «Cơ bản» ngay dưới thanh tìm kiếm để lọc nhanh.';
  if(nq.includes('0.5')||nq.includes('toc do'))return '🎬 Mở bất kỳ bài tập nào, chọn tốc độ 0.5× ở thanh điều khiển dưới video để xem chậm từng pha tiếp đất và góc gối.';
  if(nq.includes('suc ben'))return '🏃 Gợi ý tăng sức bền: «Nâng cao đùi tại chỗ» (0.9s/nhịp) và «Jumping Jacks» — giữ nhịp thở 2-2 đều đặn.';
  return '📚 Bộ lọc hiện tại đang hiển thị '+list.length+' bài tập. Bấm vào thẻ bất kỳ (hoặc nhấn Enter) để mở trình phát mô phỏng.';
 }
 if(key==='student/home'){
  const w=week(ui.studentWeek)||db.weeks[0];
  const done=w?weekDoneCount(w):0,tot=w?weekItemCount(w):0;
  return '📅 '+esc(w?w.label:'Tuần này')+': bạn đã hoàn thành '+done+'/'+tot+' động tác. Hãy ưu tiên hoàn thành khối Khởi động trước khi vào bài chính!';
 }
 if(key==='student/supervision'){
  if(nq.includes('trung'))return '⚠️ Hệ thống kiểm tra trùng tên tệp, mã SHA-256 trên MinIO và nộp trùng động tác trong tuần. Hãy tự quay video mới cho mỗi lần nộp.';
  return '🎬 Mở thanh «Nộp video thực hành mới» ở trên để gửi MP4/MOV/WebM, hoặc chọn bài đã nộp để trao đổi trực tiếp với HLV AI.';
 }
 if(key==='teacher/home'||key==='teacher/grading'){
  return '📋 Hiện có '+pendingCount()+' bài kỹ thuật đang chờ chấm. Rubric tính theo tỉ lệ Tư thế 30% · Biên độ 30% · Nhịp độ 20% · Kết thúc 20%.';
 }
 return '✅ Bạn đang ở mục «'+(TITLES[key]?TITLES[key][1]:key)+'». Bạn có thể dùng các nút gợi ý phía dưới để xem thông tin nhanh theo dữ liệu hiện tại.';
}
function getHeroGender(){
 const role=db&&db.session?db.session.role:null;
 const u=role&&db.users?db.users[role]:null;
 if(u&&(u.gender==='female'||u.gender==='male'))return u.gender;
 if(u&&u.name){
  const n=normVN(u.name);
  if(/\b(ha|linh|mai|lan|huong|trang|thao|ngoc|vy|nhi|chi|phuong|quynh)\b/.test(n))return 'female';
 }
 return role==='student'?'female':'male';
}
function robotMascotSVG(size){
 const sz=size||36;
 return '<svg xmlns="http://www.w3.org/2000/svg" class="hero-mascot" width="'+sz+'" height="'+sz+'" viewBox="0 0 64 64" fill="none" aria-hidden="true">'
 +'<line x1="32" y1="6" x2="32" y2="14" stroke="#182420" stroke-width="3" stroke-linecap="round"/>'
 +'<circle cx="32" cy="5.5" r="3.2" fill="#a3e635" stroke="#0c2b18" stroke-width="1.5"/>'
 +'<rect x="11" y="21" width="5" height="10" rx="2.5" fill="#f5b301" stroke="#0c2b18" stroke-width="1.5"/>'
 +'<rect x="48" y="21" width="5" height="10" rx="2.5" fill="#f5b301" stroke="#0c2b18" stroke-width="1.5"/>'
 +'<rect x="15" y="13" width="34" height="25" rx="9" fill="#e2e8f0" stroke="#0c2b18" stroke-width="2"/>'
 +'<rect x="19" y="17" width="26" height="14" rx="5" fill="#0c2b18"/>'
 +'<circle cx="26.5" cy="23.5" r="2.6" fill="#a3e635"/><circle cx="37.5" cy="23.5" r="2.6" fill="#a3e635"/>'
 +'<path d="M27.5 28.5 Q32 30.8 36.5 28.5" stroke="#a3e635" stroke-width="1.8" stroke-linecap="round"/>'
 +'<rect x="26" y="34" width="12" height="2.4" rx="1.2" fill="#94a3b8"/>'
 +'<rect x="18" y="40" width="28" height="18" rx="6" fill="#0e7a3d" stroke="#0c2b18" stroke-width="2"/>'
 +'<circle cx="32" cy="49" r="5" fill="#a3e635" stroke="#0c2b18" stroke-width="1.5"/>'
 +'<circle cx="32" cy="49" r="2" fill="#0c2b18"/>'
 +'</svg>';
}
function heroMascotSVG(gender,size){
 const sz=size||36;
 if(gender==='female'){
  return '<svg xmlns="http://www.w3.org/2000/svg" class="hero-mascot" width="'+sz+'" height="'+sz+'" viewBox="0 0 64 64" fill="none" aria-hidden="true">'
  +'<path d="M16 40 C10 47,11 58,20 59 L44 59 C53 58,54 47,48 40 Z" fill="#f4632e"/>'
  +'<path d="M22 39 L42 39 L45 58 L19 58 Z" fill="#0e7a3d"/>'
  +'<polygon points="32,43 34,48 39,48 35,51 36.5,56 32,53 27.5,56 29,51 25,48 30,48" fill="#a3e635"/>'
  +'<path d="M44 18 C52 16,56 24,52 32 C49 27,46 25,44 25 Z" fill="#2c1d18"/>'
  +'<circle cx="32" cy="24" r="15" fill="#fde0c8"/>'
  +'<path d="M17 22 C17 11,47 11,47 22 C43 16,38 15,32 16 C26 15,21 16,17 22 Z" fill="#2c1d18"/>'
  +'<rect x="17" y="16" width="30" height="5" rx="2.5" fill="#a3e635"/>'
  +'<circle cx="26.5" cy="25" r="2.3" fill="#0c2b18"/><circle cx="37.5" cy="25" r="2.3" fill="#0c2b18"/>'
  +'<circle cx="25.8" cy="24.2" r="0.8" fill="#fff"/><circle cx="36.8" cy="24.2" r="0.8" fill="#fff"/>'
  +'<ellipse cx="22.5" cy="28.5" rx="2.4" ry="1.3" fill="#fda4af" opacity=".8"/>'
  +'<ellipse cx="41.5" cy="28.5" rx="2.4" ry="1.3" fill="#fda4af" opacity=".8"/>'
  +'<path d="M28.5 30.5 Q32 33.5 35.5 30.5" stroke="#0c2b18" stroke-width="1.8" stroke-linecap="round"/>'
  +'</svg>';
 }
 return '<svg xmlns="http://www.w3.org/2000/svg" class="hero-mascot" width="'+sz+'" height="'+sz+'" viewBox="0 0 64 64" fill="none" aria-hidden="true">'
 +'<path d="M15 40 C9 48,11 58,20 59 L44 59 C53 58,55 48,49 40 Z" fill="#f5b301"/>'
 +'<path d="M21 39 L43 39 L46 58 L18 58 Z" fill="#0e7a3d"/>'
 +'<path d="M33 43 L28 50 H32 L30 56 L37 48 H33 Z" fill="#a3e635"/>'
 +'<circle cx="32" cy="25" r="15" fill="#fbd7bd"/>'
 +'<path d="M17 22 C17 11,26 8,32 11 C36 7,44 10,47 22 C43 17,37 16,32 17 C27 16,21 17,17 22 Z" fill="#182420"/>'
 +'<path d="M17 20 Q32 25 47 20 L45 25 Q32 28 19 25 Z" fill="#0e7a3d" opacity=".92"/>'
 +'<circle cx="26.5" cy="25" r="2.3" fill="#0c2b18"/><circle cx="37.5" cy="25" r="2.3" fill="#0c2b18"/>'
 +'<circle cx="25.8" cy="24.2" r="0.8" fill="#fff"/><circle cx="36.8" cy="24.2" r="0.8" fill="#fff"/>'
 +'<ellipse cx="22.5" cy="29" rx="2.2" ry="1.2" fill="#fda4af" opacity=".75"/>'
 +'<ellipse cx="41.5" cy="29" rx="2.2" ry="1.2" fill="#fda4af" opacity=".75"/>'
 +'<path d="M28 31 Q32 34 36 31" stroke="#0c2b18" stroke-width="1.8" stroke-linecap="round"/>'
 +'</svg>';
}
function syncCtxBot(){
 const wrap=$('#ctxBotWrap'),panel=$('#ctxBotPanel'),fab=$('#ctxBotFab');
 if(!wrap||!panel||!fab)return;
 const r=route();
 if(!db||!db.session||!db.session.role||r.page==='login'){wrap.hidden=true;return;}
 wrap.hidden=false;
 const role=r.page;
 const isTeacher=role==='teacher';
 const gender=getHeroGender();
 const u=(role&&db.users&&db.users[role])?db.users[role]:null;
 const customBot=u&&u.botAvatar?u.botAvatar:'';
 const key=r.page+'/'+r.sub;
 const info=ctxBotSectionInfo(key);
 const defaultFabSvg=isTeacher?robotMascotSVG(34):heroMascotSVG(gender,34);
 const defaultAvSvg=isTeacher?robotMascotSVG(38):heroMascotSVG(gender,38);
 $('#ctxBotFabIcon').innerHTML=customBot?'<img src="'+esc(customBot)+'" alt="" style="width:100%;height:100%;object-fit:cover">':defaultFabSvg;
 $('#ctxBotAvatar').innerHTML=customBot?'<img src="'+esc(customBot)+'" alt="" style="width:100%;height:100%;object-fit:cover">':defaultAvSvg;
 $('#ctxBotTitle').textContent=isTeacher?'Trợ lý Robot GDTC':(gender==='female'?'Nữ Siêu Anh Hùng Nhí':'Nam Siêu Anh Hùng Nhí');
 const fl=$('#ctxBotFabLabel');if(fl)fl.textContent=isTeacher?'Hỏi Trợ lý Robot':'Hỏi Siêu Anh Hùng';
 const ci=$('#ctxBotInput');if(ci)ci.placeholder=isTeacher?'Hỏi nhanh Trợ lý Robot…':'Hỏi nhanh Siêu Anh Hùng…';
 const gb=$('#ctxBotGenderBtn');
 if(gb){gb.hidden=isTeacher;gb.textContent=gender==='female'?'♀ Nữ · Đổi':'♂ Nam · Đổi';}
 $('#ctxBotSection').textContent='Đang ở: '+info.title;
 panel.hidden=!ui.ctxBot.open;
 fab.setAttribute('aria-expanded',ui.ctxBot.open?'true':'false');
 if(!ui.ctxBot.msgs[key])ui.ctxBot.msgs[key]=[{from:'bot',text:info.welcome}];
 const msgs=ui.ctxBot.msgs[key];
 const box=$('#ctxBotMsgs');
 box.innerHTML=msgs.map(m=>'<div class="bot-msg '+m.from+'">'+esc(m.text)+'</div>').join('');
 $('#ctxBotChips').innerHTML=info.chips.map(c=>'<button type="button" class="bot-chip" data-action="ctx-bot-ask" data-q="'+esc(c)+'">'+esc(c)+'</button>').join('');
 box.scrollTop=box.scrollHeight;
}

/* ================= PHÒNG LIVE CALL TRỰC TIẾP ================= */
const LIVE_KEY='sportcoach_live_call_v1';
const liveBC=(typeof BroadcastChannel!=='undefined')?new BroadcastChannel('sportcoach_live_call'):null;
let liveStream=null,liveClockTimer=null,liveDemoRaf=null,liveMicOn=true,liveCamOn=true;
let livePeer=null,liveCall=null,liveDataConn=null,livePC=null,liveRoomBC=null,liveRoomCode='',liveIsHost=false,liveRemoteStream=null;
function genRoomCode(){return 'SC'+Math.floor(1000+Math.random()*9000);}

function loadLiveState(){
 try{
  const raw=localStorage.getItem(LIVE_KEY);
  if(raw){const s=JSON.parse(raw);if(s&&typeof s==='object')return s;}
 }catch(e){}
 return {active:false,roomCode:'SC-10A1-LIVE',teacherName:'Trần Minh Đức',studentName:'Nguyễn Thu Hà',startedAt:0,cue:'',cueAt:0,msgs:[]};
}
function saveLiveState(st){
 try{localStorage.setItem(LIVE_KEY,JSON.stringify(st));}catch(e){}
 if(liveBC)try{liveBC.postMessage({type:'sync',state:st});}catch(e){}
}
function stopLiveMedia(){
 if(typeof stopLivePoseAI==='function')stopLivePoseAI();
 if(liveBlankTimer){clearInterval(liveBlankTimer);liveBlankTimer=null;}
 if(liveClockTimer){clearInterval(liveClockTimer);liveClockTimer=null;}
 if(liveDemoRaf){cancelAnimationFrame(liveDemoRaf);liveDemoRaf=null;}
 if(liveCall){try{liveCall.close();}catch(e){}liveCall=null;}
 if(liveDataConn){try{liveDataConn.close();}catch(e){}liveDataConn=null;}
 if(livePeer){try{livePeer.destroy();}catch(e){}livePeer=null;}
 if(livePC){try{livePC.close();}catch(e){}livePC=null;}
 if(liveRoomBC){try{liveRoomBC.close();}catch(e){}liveRoomBC=null;}
 liveRemoteStream=null;
 if(liveStream){liveStream.getTracks().forEach(t=>t.stop());liveStream=null;}
}
function updateLiveCamUI(){
 const b=$('#lcCamBtn');
 if(b){b.classList.toggle('off',!liveCamOn);b.textContent=liveCamOn?'📷 Cam bật':'🚫 Cam tắt';}
}
function updateLiveMicUI(label){
 const b=$('#lcMicBtn');
 if(b){b.classList.toggle('off',!liveMicOn);b.textContent=label||(liveMicOn?'🎤 Mic bật':'🔇 Mic tắt');}
}
function attachLiveStream(stream,isDemo){
 if(liveDemoRaf&&!isDemo){cancelAnimationFrame(liveDemoRaf);liveDemoRaf=null;}
 if(liveStream&&liveStream!==stream){liveStream.getTracks().forEach(t=>t.stop());}
 liveStream=stream;
 liveCamOn=true;
 updateLiveCamUI();
 const lv=$('#lcLocalVideo'),fb=$('#lcPipFallback');
 if(lv){
  lv.srcObject=stream;
  lv.muted=true;
  const p=lv.play();
  if(p&&p.catch)p.catch(()=>{});
 }
 if(fb)fb.style.display='none';
 if(!isDemo){
  const vt=stream.getVideoTracks()[0];
  if(vt&&vt.label)toast('📷 Đã kết nối: '+vt.label);
 }
 syncLocalTracksToRTC(stream);
}
function showLiveCamFallback(title,detail){
 const fb=$('#lcPipFallback');
 if(!fb)return;
 fb.style.cssText='position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;padding:6px;text-align:center;background:rgba(15,23,42,.88)';
 fb.innerHTML='<span style="font-size:11px;font-weight:800;line-height:1.2">📷 '+esc(title)+'</span>'
  +'<small style="font-size:9.5px;opacity:.85;line-height:1.2">'+esc(detail)+'</small>'
  +'<div style="display:flex;gap:4px;margin-top:2px;flex-wrap:wrap;justify-content:center">'
  +'<button type="button" class="bot-chip" style="padding:2px 6px;font-size:9.5px" data-action="live-retry-cam">🔄 Thử lại</button>'
  +'<button type="button" class="bot-chip" style="padding:2px 6px;font-size:9.5px" data-action="live-demo-cam">🎬 Cam mô phỏng</button>'
  +'</div>';
}
function getUserMediaWithTimeout(constraints,ms){
 let timedOut=false;
 const req=navigator.mediaDevices.getUserMedia(constraints);
 req.then(stream=>{
  if(timedOut){
   if(!liveStream&&$('#lcLocalVideo'))attachLiveStream(stream,false);
   else if(liveStream&&liveStream!==stream)stream.getTracks().forEach(t=>t.stop());
  }
 }).catch(()=>{});
 return Promise.race([
  req,
  new Promise((_,rej)=>setTimeout(()=>{timedOut=true;const e=new Error('Quá thời gian chờ Camera');e.name='TimeoutError';rej(e);},ms||15000))
 ]);
}
function startSimulatedLiveCam(){
 if(liveDemoRaf){cancelAnimationFrame(liveDemoRaf);liveDemoRaf=null;}
 const cv=document.createElement('canvas');
 cv.width=320;cv.height=240;
 const ctx=cv.getContext('2d');
 if(!ctx||typeof cv.captureStream!=='function'){
  toast('Trình duyệt không hỗ trợ tạo luồng camera mô phỏng.');
  return;
 }
 const t0=performance.now();
 function drawFrame(now){
  const t=(now-t0)/1000;
  const g=ctx.createLinearGradient(0,0,0,240);
  g.addColorStop(0,'#0f172a');g.addColorStop(1,'#1e293b');
  ctx.fillStyle=g;ctx.fillRect(0,0,320,240);
  ctx.strokeStyle='rgba(148,163,184,0.16)';ctx.lineWidth=1;
  ctx.beginPath();ctx.moveTo(20,206);ctx.lineTo(300,206);ctx.stroke();
  const squat=0.5-0.5*Math.cos(t*2.4);
  const hipY=132+squat*26,shY=86+squat*22,kneeX=166+squat*14,kneeY=166+squat*8;
  ctx.lineCap='round';ctx.lineJoin='round';
  ctx.strokeStyle='#34d399';ctx.lineWidth=6;
  ctx.beginPath();ctx.moveTo(154,shY);ctx.lineTo(156,hipY);ctx.stroke();
  ctx.beginPath();ctx.moveTo(156,hipY);ctx.lineTo(kneeX,kneeY);ctx.lineTo(156,204);ctx.stroke();
  ctx.beginPath();ctx.moveTo(154,shY+4);ctx.lineTo(186+squat*10,shY+8-squat*8);ctx.stroke();
  ctx.fillStyle='#e2e8f0';ctx.beginPath();ctx.arc(156,shY-18,12,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='rgba(16,185,129,0.9)';ctx.fillRect(12,12,118,22);
  ctx.fillStyle='#fff';ctx.font='bold 10px sans-serif';ctx.fillText('LIVE · CAM MÔ PHỎNG',18,27);
  liveDemoRaf=requestAnimationFrame(drawFrame);
 }
 liveDemoRaf=requestAnimationFrame(drawFrame);
 const stream=cv.captureStream(15);
 liveMicOn=false;
 updateLiveMicUI('🔇 Không có Mic');
 attachLiveStream(stream,true);
 toast('🎬 Đã bật Camera mô phỏng.');
}
async function connectLiveCamera(){
 if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){
  const reason=(typeof window!=='undefined'&&window.isSecureContext===false)?'Cần HTTPS hoặc localhost':'Trình duyệt chưa hỗ trợ';
  liveCamOn=false;updateLiveCamUI();
  showLiveCamFallback('Chưa bật được Cam',reason);
  return;
 }
 showLiveCamFallback('Đang kết nối Cam…','Vui lòng cho phép quyền Camera');
 try{
  const stream=await getUserMediaWithTimeout({video:true,audio:true},15000);
  liveMicOn=stream.getAudioTracks().length>0;
  updateLiveMicUI();
  attachLiveStream(stream,false);
  return;
 }catch(err){
  try{
   const vOnly=await getUserMediaWithTimeout({video:true,audio:false},10000);
   liveMicOn=false;
   updateLiveMicUI('🔇 Không có Mic');
   attachLiveStream(vOnly,false);
   toast('📷 Đã kết nối Camera (không có Micro).');
   return;
  }catch(e2){
   const n=(e2&&e2.name)||(err&&err.name)||'';
   let detail='Không kết nối được';
   if(n==='NotAllowedError'||n==='PermissionDeniedError')detail='Chưa cấp quyền Camera';
   else if(n==='NotFoundError'||n==='DevicesNotFoundError')detail='Không tìm thấy webcam';
   else if(n==='NotReadableError'||n==='TrackStartError')detail='Camera đang bận ở app khác';
   else if(n==='OverconstrainedError')detail='Cấu hình camera không khớp';
   else if(n==='TimeoutError')detail='Hết thời gian chờ quyền Cam';
   liveCamOn=false;updateLiveCamUI();
   showLiveCamFallback('Cam chưa kết nối',detail);
  }
 }
}
function fmtCallSec(sec){
 const s=Math.max(0,Math.floor(sec));
 return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0');
}
function setLiveConnStatus(text,ok){
 const el=$('#lcConnBadge');
 if(!el)return;
 el.textContent=text;
 el.classList.toggle('ok',!!ok);
}
function attachRemoteStream(stream,peerLabel){
 if(!stream)return;
 liveRemoteStream=stream;
 const rv=$('#lcRemoteVideo'),sb=$('#lcRemoteStandby');
 if(rv){
  rv.srcObject=stream;
  rv.style.display='block';
  rv.muted=false;
  const p=rv.play();
  if(p&&p.catch){
   p.catch(()=>{
    rv.muted=true;
    rv.play().catch(()=>{});
    toast('🔇 Trình duyệt chặn tự phát tiếng — bấm vào video để bật âm thanh.');
   });
  }
 }
 if(sb)sb.style.display='none';
 setLiveConnStatus('🟢 Đã kết nối trực tiếp'+(peerLabel?' · '+peerLabel:''),true);
}
function resetRemoteStandby(title,sub){
 liveRemoteStream=null;
 const rv=$('#lcRemoteVideo'),sb=$('#lcRemoteStandby');
 if(rv){rv.srcObject=null;rv.style.display='none';}
 if(sb){
  sb.style.display='block';
  const b=sb.querySelector('b'),sp=sb.querySelector('span');
  if(b&&title)b.textContent=title;
  if(sp&&sub)sp.textContent=sub;
 }
 setLiveConnStatus('🟡 Đang chờ kết nối…',false);
}
function sendLivePayload(payload){
 if(liveDataConn&&liveDataConn.open){try{liveDataConn.send(payload);}catch(e){}}
 if(liveRoomBC){try{liveRoomBC.postMessage(payload);}catch(e){}}
}
function handleLivePayload(data){
 if(!data||typeof data!=='object')return;
 const st=loadLiveState();
 if(data.type==='hello'){
  if(data.role==='student'&&data.name)st.studentName=data.name;
  if(data.role==='teacher'&&data.name)st.teacherName=data.name;
  if(data.startedAt)st.startedAt=data.startedAt;
  if(Array.isArray(data.msgs)&&data.msgs.length)st.msgs=data.msgs;
  if(typeof data.cue==='string')st.cue=data.cue;
  saveLiveState(st);
  syncLiveModalDOM(st);
  const sb=$('#lcRemoteStandby');
  if(sb&&data.name){const b=sb.querySelector('b');if(b)b.textContent=data.name;}
 }else if(data.type==='chat'){
  st.msgs=st.msgs||[];
  if(data.id&&st.msgs.some(m=>m.id===data.id))return;
  st.msgs.push({id:data.id||'',role:data.role||'student',name:data.name||'Thành viên',text:data.text||''});
  saveLiveState(st);
  syncLiveModalDOM(st);
 }else if(data.type==='cue'){
  st.cue='📌 Giáo viên: '+(data.cue||'');
  st.cueAt=Date.now();
  st.msgs=st.msgs||[];
  if(data.id&&st.msgs.some(m=>m.id===data.id))return;
  st.msgs.push({id:data.id||'',role:'teacher',name:data.name||'Giáo viên',text:data.cue||''});
  saveLiveState(st);
  syncLiveModalDOM(st);
 }else if(data.type==='end'){
  resetRemoteStandby(liveIsHost?'Học sinh':'Giáo viên','Đã rời khỏi phòng Live');
  toast('📵 Người kia đã kết thúc cuộc gọi.');
 }
}
function getIceServers(){
 const base=[
  {urls:'stun:stun.l.google.com:19302'},
  {urls:'stun:stun1.l.google.com:19302'},
  {urls:'stun:stun.cloudflare.com:3478'},
  {urls:'stun:global.relay.metered.ca:80'}
 ];
 try{
  const custom=JSON.parse(localStorage.getItem('sportcoach_turn_v1')||'null');
  if(Array.isArray(custom))return base.concat(custom);
  if(custom&&custom.urls&&custom.username&&custom.credential)base.push(custom);
 }catch(e){}
 return base;
}
const RTC_ICE_SERVERS=getIceServers();
let liveBlankTimer=null;
function createSilentBlankStream(){
 try{
  const cv=document.createElement('canvas');cv.width=320;cv.height=240;
  const ctx=cv.getContext('2d');
  const drawBlank=()=>{
   if(!ctx)return;
   ctx.fillStyle='#0f172a';ctx.fillRect(0,0,320,240);
   ctx.fillStyle='#94a3b8';ctx.font='600 13px sans-serif';ctx.textAlign='center';
   ctx.fillText('Đang chờ camera…',160,124);
  };
  drawBlank();
  if(liveBlankTimer)clearInterval(liveBlankTimer);
  liveBlankTimer=setInterval(()=>{
   if(!$('#modalWrap')||!$('#modalWrap').classList.contains('open')){clearInterval(liveBlankTimer);liveBlankTimer=null;return;}
   drawBlank();
  },500);
  const stream=cv.captureStream?cv.captureStream(4):null;
  if(!stream)return null;
  try{
   const aCtx=new (window.AudioContext||window.webkitAudioContext)();
   const dst=aCtx.createMediaStreamDestination();
   const at=dst.stream.getAudioTracks()[0];
   if(at)stream.addTrack(at);
  }catch(e){}
  return stream;
 }catch(e){return null;}
}
function setupLocalRTCPC(roomCode,isHost){
 if(typeof RTCPeerConnection==='undefined')return null;
 const pc=new RTCPeerConnection({iceServers:RTC_ICE_SERVERS,iceCandidatePoolSize:4});
 const initMedia=liveStream||createSilentBlankStream();
 if(initMedia)initMedia.getTracks().forEach(t=>pc.addTrack(t,initMedia));
 pc.onicecandidate=ev=>{
  if(ev.candidate&&liveRoomBC)liveRoomBC.postMessage({type:'rtc-ice',fromHost:isHost,candidate:ev.candidate.toJSON?ev.candidate.toJSON():ev.candidate});
 };
 pc.ontrack=ev=>{
  const s=(ev.streams&&ev.streams[0])||new MediaStream([ev.track]);
  attachRemoteStream(s);
 };
 pc.onconnectionstatechange=()=>{
  if(pc.connectionState==='disconnected'||pc.connectionState==='failed'||pc.connectionState==='closed'){
   if(!liveRemoteStream)resetRemoteStandby(isHost?'Học sinh':'Giáo viên','Mất kết nối P2P');
  }
 };
 return pc;
}
function bindPeerCallEvents(call,remoteLabel){
 if(!call)return;
 call.on('stream',rs=>attachRemoteStream(rs,remoteLabel));
 call.on('error',()=>{
  setLiveConnStatus('⚠️ Lỗi kết nối video P2P (thử bật lại phòng hoặc đổi mạng)',false);
 });
 if(call.peerConnection){
  let iceTimer=null;
  call.peerConnection.addEventListener('iceconnectionstatechange',()=>{
   const st=call.peerConnection.iceConnectionState;
   if(iceTimer){clearTimeout(iceTimer);iceTimer=null;}
   if(st==='checking'){
    setLiveConnStatus('🔄 Đang kết nối P2P…',false);
    iceTimer=setTimeout(()=>{
     if(call.peerConnection&&call.peerConnection.iceConnectionState==='checking'){
      if(call.peerConnection.restartIce)try{call.peerConnection.restartIce();}catch(e){}
      setLiveConnStatus('⚠️ Kết nối khác mạng chậm (đang thử nối lại…)',false);
     }
    },6000);
   }
   else if(st==='connected'||st==='completed')setLiveConnStatus('🟢 Đã kết nối trực tiếp · '+remoteLabel,true);
   else if(st==='failed'){
    setLiveConnStatus('⚠️ Kết nối P2P bị chặn bởi tường lửa/mạng',false);
    toast('⚠️ Kết nối video khác mạng bị gián đoạn, đang thử nối lại…');
    if(call.peerConnection.restartIce)try{call.peerConnection.restartIce();}catch(e){}
   }
  });
 }
 call.on('close',()=>{
  liveCall=null;
  resetRemoteStandby(remoteLabel,liveIsHost?'Đã rời khỏi phòng Live':'Cuộc gọi đã kết thúc');
 });
}
function callHostPeer(roomCode,stream){
 if(!livePeer||!livePeer.open)return;
 const media=stream||createSilentBlankStream();
 if(!media)return;
 try{
  if(liveCall){try{liveCall.close();}catch(e){}}
  const call=livePeer.call('sportcoach-live-'+roomCode,media);
  if(!call)return;
  liveCall=call;
  bindPeerCallEvents(call,'Giáo viên');
 }catch(e){}
}
function replaceTracksOnPC(pc,stream){
 if(!pc||!stream||typeof pc.getSenders!=='function')return;
 const senders=pc.getSenders();
 stream.getTracks().forEach(t=>{
  const match=senders.find(s=>s.track&&s.track.kind===t.kind);
  if(match)match.replaceTrack(t).catch(()=>{});
  else try{pc.addTrack(t,stream);}catch(e){}
 });
}
function syncLocalTracksToRTC(stream){
 if(!stream)return;
 if(liveBlankTimer){clearInterval(liveBlankTimer);liveBlankTimer=null;}
 if(livePC)replaceTracksOnPC(livePC,stream);
 if(liveCall&&liveCall.peerConnection){
  replaceTracksOnPC(liveCall.peerConnection,stream);
 }else if(!liveIsHost&&livePeer&&livePeer.open&&liveRoomCode){
  callHostPeer(liveRoomCode,stream);
 }
}
function initLiveWebRTC(roomCode,isHost){
 liveRoomCode=roomCode;liveIsHost=isHost;
 const role=db.session.role||(isHost?'teacher':'student');
 const myName=db.users[role]?db.users[role].name:role;
 setLiveConnStatus(isHost?'🟡 Đang chờ học sinh nhập mã '+roomCode+'…':'🔄 Đang tìm phòng '+roomCode+'…',false);
 if(typeof BroadcastChannel!=='undefined'){
  liveRoomBC=new BroadcastChannel('sportcoach_rtc_'+roomCode);
  liveRoomBC.onmessage=async ev=>{
   const d=ev.data;if(!d||typeof d!=='object')return;
   if(d.type==='rtc-join'&&isHost){
    if(livePC){try{livePC.close();}catch(e){}}
    livePC=setupLocalRTCPC(roomCode,true);
    if(livePC){
     const offer=await livePC.createOffer({offerToReceiveVideo:true,offerToReceiveAudio:true});
     await livePC.setLocalDescription(offer);
     liveRoomBC.postMessage({type:'rtc-offer',sdp:livePC.localDescription.toJSON?livePC.localDescription.toJSON():offer});
    }
    const st=loadLiveState();
    liveRoomBC.postMessage({type:'hello',role:'teacher',name:myName,startedAt:st.startedAt,msgs:st.msgs,cue:st.cue});
    return;
   }
   if(d.type==='rtc-offer'&&!isHost){
    if(livePC){try{livePC.close();}catch(e){}}
    livePC=setupLocalRTCPC(roomCode,false);
    if(livePC){
     await livePC.setRemoteDescription(new RTCSessionDescription(d.sdp));
     const ans=await livePC.createAnswer();
     await livePC.setLocalDescription(ans);
     liveRoomBC.postMessage({type:'rtc-answer',sdp:livePC.localDescription.toJSON?livePC.localDescription.toJSON():ans});
    }
    return;
   }
   if(d.type==='rtc-answer'&&isHost&&livePC){
    await livePC.setRemoteDescription(new RTCSessionDescription(d.sdp));
    return;
   }
   if(d.type==='rtc-ice'&&d.fromHost!==isHost&&livePC&&d.candidate){
    try{await livePC.addIceCandidate(new RTCIceCandidate(d.candidate));}catch(e){}
    return;
   }
   handleLivePayload(d);
  };
  if(!isHost){
   liveRoomBC.postMessage({type:'rtc-join',name:myName});
   liveRoomBC.postMessage({type:'hello',role:'student',name:myName});
  }
 }
 if(typeof Peer!=='undefined'){
  try{
   const peerOpts={debug:0,config:{iceServers:RTC_ICE_SERVERS,iceCandidatePoolSize:4}};
   livePeer=isHost?new Peer('sportcoach-live-'+roomCode,peerOpts):new Peer(undefined,peerOpts);
   livePeer.on('open',()=>{
    if(isHost){
     setLiveConnStatus('🟡 Sẵn sàng · Mã phòng: '+roomCode,false);
    }else{
     const conn=livePeer.connect('sportcoach-live-'+roomCode,{reliable:true});
     liveDataConn=conn;
     conn.on('open',()=>{
      conn.send({type:'hello',role:'student',name:myName});
      setLiveConnStatus('🔄 Đã vào phòng '+roomCode+', đang kết nối video…',false);
     });
     conn.on('data',handleLivePayload);
     callHostPeer(roomCode,liveStream);
    }
   });
   if(isHost){
    livePeer.on('connection',conn=>{
     liveDataConn=conn;
     const st=loadLiveState();
     conn.on('open',()=>{
      conn.send({type:'hello',role:'teacher',name:myName,startedAt:st.startedAt,msgs:st.msgs,cue:st.cue});
     });
     conn.on('data',handleLivePayload);
    });
    livePeer.on('call',call=>{
     liveCall=call;
     call.answer(liveStream||createSilentBlankStream()||undefined);
     bindPeerCallEvents(call,'Học sinh');
    });
   }
   livePeer.on('disconnected',()=>{
    if(livePeer&&!livePeer.destroyed){try{livePeer.reconnect();}catch(e){}}
   });
   livePeer.on('error',err=>{
    if(err&&err.type==='peer-unavailable'&&!isHost){
     setLiveConnStatus('⚠️ Không thấy phòng '+roomCode+' trên mạng',false);
     toast('⚠️ Không tìm thấy phòng '+roomCode+' (kiểm tra mã hoặc Giáo viên chưa mở phòng).');
    }else if(err&&err.type==='unavailable-id'&&isHost){
     const newCode=genRoomCode();
     liveRoomCode=newCode;
     const st=loadLiveState();st.roomCode=newCode;saveLiveState(st);
     toast('🔄 Mã phòng cũ đang bận, đã tự tạo mã mới: '+newCode);
     try{livePeer.destroy();}catch(e){}
     initLiveWebRTC(newCode,true);
    }
   });
  }catch(e){}
 }
}
function liveModalHTML(){
 const role=db.session.role||'student';
 const isT=role==='teacher';
 const st=loadLiveState();
 const code=liveRoomCode||st.roomCode||'SC4829';
 const peerName=isT?(st.studentName||'Học sinh'):(st.teacherName||'Giáo viên');
 const myName=db.users[role]?db.users[role].name:role;
 const cues=['👍 Tư thế chuẩn','📐 Hạ thấp gối hơn','🫁 Nhịp thở đều','⚠️ Giữ thẳng lưng'];
 return '<div class="modal-head"><h3>📹 Phòng Live Call Trực Tiếp</h3><div style="display:flex;align-items:center;gap:8px"><button type="button" class="livecall-code-pill" data-action="live-copy-code" title="Sao chép mã phòng">🔑 Mã: <b>'+esc(code)+'</b> · 📋 Copy</button><button class="xbtn" data-action="close-modal" aria-label="Đóng phòng Live">'+I.x+'</button></div></div>'
 +'<div class="modal-body">'
 +'<div class="livecall-grid">'
 +'<div class="livecall-stage">'
 +'<div class="livecall-remote" id="lcRemoteBox">'
 +'<video id="lcRemoteVideo" autoplay playsinline style="display:none"></video>'
 +'<div class="livecall-standby" id="lcRemoteStandby"><div class="lc-av">'+esc(initials(peerName))+'</div><b style="font-size:16px;display:block">'+esc(peerName)+'</b><span style="font-size:12.5px;color:#94a3b8;display:block;margin-top:4px">'+(isT?'Chia sẻ mã <b>'+esc(code)+'</b> để học sinh tham gia vào phòng':'Đang kết nối tới phòng '+esc(code)+' của Giáo viên…')+'</span></div>'
 +'</div>'
 +'<canvas id="lcPoseCanvas" class="livecall-pose-cv" aria-hidden="true"></canvas>'
 +'<div class="livecall-top">'
 +'<span class="livecall-badge"><span class="live-dot" style="background:#fff"></span>TRỰC TIẾP · <span id="lcTimer">00:00</span></span>'
 +'<span class="livecall-status" id="lcConnBadge">'+(isT?'🟡 Đang chờ học sinh…':'🔄 Đang kết nối…')+'</span>'
 +'</div>'
 +'<div class="livecall-ai-hud" id="lcAiHud" hidden></div>'
 +'<div class="livecall-cue-toast" id="lcCueBanner"'+(st.cue?'':' hidden')+'>'+esc(st.cue||'')+'</div>'
 +'<div class="livecall-pip" id="lcLocalPip"><video id="lcLocalVideo" autoplay muted playsinline></video><span id="lcPipFallback" style="position:absolute;text-align:center;padding:6px">📷 '+esc(initials(myName))+'<br><small style="font-weight:500;opacity:.8">Camera của bạn</small></span></div>'
 +'<div class="livecall-ctrl">'
 +'<button type="button" class="lc-btn'+(liveMicOn?'':' off')+'" id="lcMicBtn" data-action="live-mic">'+(liveMicOn?'🎤 Mic bật':'🔇 Mic tắt')+'</button>'
 +'<button type="button" class="lc-btn'+(liveCamOn?'':' off')+'" id="lcCamBtn" data-action="live-cam">'+(liveCamOn?'📷 Cam bật':'🚫 Cam tắt')+'</button>'
 +'<button type="button" class="lc-btn" id="lcAiBtn" data-action="live-ai-toggle">🤖 AI Nhận diện</button>'
 +'<button type="button" class="lc-btn end" data-action="live-end">📵 '+(isT?'Kết thúc Live':'Rời phòng')+'</button>'
 +'</div>'
 +'</div>'
 +'<div class="livecall-side">'
 +'<div class="livecall-cues"><b>'+(isT?'⚡ Nhắc kỹ thuật nhanh cho Học sinh':'📌 Lưu ý trực tiếp từ Giáo viên')+'</b>'
 +'<div style="display:flex;align-items:center;gap:6px;margin-bottom:8px"><span style="font-size:11.5px;font-weight:700;color:var(--mut)">Bài tập AI:</span><select id="lcAiExSel" data-input="live-ai-ex" style="flex:1;padding:5px 8px;border-radius:8px;border:1px solid var(--line);font-size:12px;font-weight:700"><option value="squat">Squat</option><option value="jumpingJacks">Jumping Jacks</option><option value="pushUp">Push-up (Chống đẩy)</option></select></div>'
 +(isT
   ?'<div class="bot-chips">'+cues.map(c=>'<button type="button" class="bot-chip" data-action="live-cue" data-cue="'+esc(c)+'">'+esc(c)+'</button>').join('')+'</div>'
   :'<div style="font-size:12px;color:var(--mut);line-height:1.45">Giáo viên sẽ gửi nhắc nhở tư thế trực tiếp lên màn hình và chấm điểm ngay khi bạn thực hiện.</div>')
 +'</div>'
 +'<div class="livecall-chat"><b style="font-size:12px;color:var(--pine);margin-bottom:8px">💬 Trao đổi trong phiên Live</b>'
 +'<div class="bot-msgs" id="lcChatMsgs">'+liveChatHTML(st)+'</div>'
 +'<form class="bot-form" data-form="live-chat" style="margin-top:8px"><input name="msg" placeholder="Nhắn nhanh trong cuộc gọi…" autocomplete="off"><button class="btn btn-p btn-sm" type="submit">Gửi</button></form>'
 +'</div>'
 +'</div>'
 +'</div></div>';
}
function liveChatHTML(st){
 const msgs=st.msgs||[];
 if(!msgs.length)return '<div class="bot-msg bot">Phòng Live đã sẵn sàng. Gửi mã phòng cho đối phương để bắt đầu kết nối trực tiếp!</div>';
 const myRole=db.session.role;
 return msgs.map(m=>'<div class="bot-msg '+(m.role===myRole?'user':'bot')+'"><b>'+esc(m.name)+':</b> '+esc(m.text)+'</div>').join('');
}
async function openLiveCallModal(joinCode){
 const role=db.session.role||'student';
 const isT=role==='teacher';
 const st=loadLiveState();
 if(isT){
  if(!st.active||!st.roomCode||!/^SC\d{4}$/.test(st.roomCode)){
   st.active=true;st.startedAt=Date.now();st.roomCode=genRoomCode();st.cue='';st.msgs=[];
  }
  if(db.users.teacher)st.teacherName=db.users.teacher.name;
  saveLiveState(st);
 }else{
  const code=(joinCode||st.roomCode||'').trim().toUpperCase();
  if(!code){toast('⚠️ Vui lòng nhập mã phòng do Giáo viên cung cấp.');return;}
  st.roomCode=code;st.active=true;if(!st.startedAt)st.startedAt=Date.now();
  if(db.users.student)st.studentName=db.users.student.name;
  saveLiveState(st);
 }
 liveRoomCode=st.roomCode;liveIsHost=isT;
 liveMicOn=true;liveCamOn=true;
 openModal(liveModalHTML(),'live-modal');
 logWebActivity(isT?'Tạo phòng Live':'Tham gia phòng Live',st.roomCode,'#/'+role+'/'+(isT?'grading':'supervision'));
 if(liveClockTimer)clearInterval(liveClockTimer);
 liveClockTimer=setInterval(()=>{
  const el=$('#lcTimer');
  const cur=loadLiveState();
  if(el&&cur.startedAt)el.textContent=fmtCallSec((Date.now()-cur.startedAt)/1000);
 },1000);
 initLiveWebRTC(st.roomCode,isT);
 connectLiveCamera();
}
function endLiveCall(){
 const role=db.session.role;
 sendLivePayload({type:'end'});
 if(role==='teacher'){
  const st=loadLiveState();
  st.active=false;st.cue='';
  saveLiveState(st);
  toast('📵 Đã đóng phòng Live.');
 }else{
  toast('👋 Đã rời phòng Live.');
 }
 closeModal();
 refresh();
}
function toggleLiveMic(){
 liveMicOn=!liveMicOn;
 if(liveStream)liveStream.getAudioTracks().forEach(t=>{t.enabled=liveMicOn;});
 const b=$('#lcMicBtn');
 if(b){b.classList.toggle('off',!liveMicOn);b.textContent=liveMicOn?'🎤 Mic bật':'🔇 Mic tắt';}
}
function toggleLiveCam(){
 if(!liveStream||!liveStream.getVideoTracks().length){
  connectLiveCamera();
  return;
 }
 liveCamOn=!liveCamOn;
 liveStream.getVideoTracks().forEach(t=>{t.enabled=liveCamOn;});
 updateLiveCamUI();
 const fb=$('#lcPipFallback');
 if(fb){
  if(liveCamOn)fb.style.display='none';
  else showLiveCamFallback('Camera đang tắt','Bấm Cam bật hoặc Cam mô phỏng');
 }
}
function sendLiveCue(cue){
 const st=loadLiveState();
 const tName=db.users.teacher?db.users.teacher.name:'Giáo viên';
 const id='m'+Date.now()+Math.random().toString(36).slice(2,6);
 st.cue='📌 Giáo viên: '+cue;
 st.cueAt=Date.now();
 st.msgs=st.msgs||[];
 st.msgs.push({id,role:'teacher',name:tName,text:cue});
 saveLiveState(st);
 syncLiveModalDOM(st);
 sendLivePayload({type:'cue',id,cue,name:tName});
}
function sendLiveChat(text){
 const role=db.session.role||'student';
 const uName=db.users[role]?db.users[role].name:role;
 const id='m'+Date.now()+Math.random().toString(36).slice(2,6);
 const st=loadLiveState();
 st.msgs=st.msgs||[];
 st.msgs.push({id,role,name:uName,text});
 saveLiveState(st);
 syncLiveModalDOM(st);
 sendLivePayload({type:'chat',id,role,name:uName,text});
}
function syncLiveModalDOM(st){
 const cb=$('#lcCueBanner');
 if(cb){cb.hidden=!st.cue;cb.textContent=st.cue||'';}
 const cm=$('#lcChatMsgs');
 if(cm){cm.innerHTML=liveChatHTML(st);cm.scrollTop=cm.scrollHeight;}
}
if(liveBC){
 liveBC.onmessage=ev=>{
  if(ev.data&&ev.data.type==='sync'){
   if($('#modalWrap').classList.contains('open')&&$('#lcChatMsgs'))syncLiveModalDOM(ev.data.state);
   else if(route().sub==='supervision'||route().sub==='grading')refresh();
  }
 };
}

/* ================= THÔNG BÁO & CÀI ĐẶT DÙNG CHUNG ================= */
function loadAppSettings(){
 try{return Object.assign({gradeAlert:true,weeklyGoalAlert:true},JSON.parse(localStorage.getItem('sportcoach_settings_v1')||'{}'));}
 catch(e){return {gradeAlert:true,weeklyGoalAlert:true};}
}
function saveAppSettings(st){try{localStorage.setItem('sportcoach_settings_v1',JSON.stringify(st));}catch(e){}}
function buildNotificationsList(){
 const role=db.session.role||'student';
 const readAt=+(localStorage.getItem('sportcoach_notif_read_at')||0);
 const items=[];
 (db.submissions||[]).slice(0,6).forEach(s=>{
  const v=vid(s.videoId);
  if(role==='teacher'&&s.status==='pending'){
   items.push({id:'sub_'+s.id,title:'Bài nộp mới chờ chấm',desc:s.student+' ('+(s.className||'10A1')+') vừa nộp «'+(v?v.title:'Bài tập')+'»',time:fmtDateVN(s.date),unread:!readAt,href:'#/teacher/grading',tag:'Chờ chấm',cls:'warn'});
  }else if(role==='student'&&s.student===db.users.student.name&&s.status==='graded'){
   items.push({id:'grd_'+s.id,title:'Giáo viên đã chấm điểm',desc:'Bài «'+(v?v.title:'Bài tập')+'» đạt '+gradeTotal(s.scores).toFixed(1)+'/10',time:fmtDateVN(s.date),unread:!readAt,href:'#/student/supervision',tag:'Đã chấm',cls:'ok'});
  }
 });
 (db.questions||[]).slice(0,5).forEach(q=>{
  if(role==='student'&&q.status==='answered'){
   items.push({id:'qa_'+q.id,title:'Giáo viên đã trả lời câu hỏi',desc:q.question,time:fmtDateVN(q.replyDate||q.date),unread:!readAt,href:'#/student/supervision',tag:'Hỏi đáp',cls:'blue'});
  }
 });
 (db.webLogs||[]).slice(0,5).forEach((l,i)=>{
  items.push({id:'log_'+i,title:l.action||'Hoạt động hệ thống',desc:l.detail||'',time:l.time||todayISO(),unread:false,href:l.hash||('#/'+role+'/home'),tag:'Nhật ký',cls:'mut'});
 });
 return items;
}
function notificationsPageHTML(){
 const f=ui.notifFilter||'all';
 const all=buildNotificationsList();
 const list=f==='unread'?all.filter(x=>x.unread):all;
 return '<div class="pagehead"><div><span class="kicker">Hệ thống · Thông báo</span><h2>TRUNG TÂM THÔNG BÁO</h2><p class="sub">Theo dõi bài nộp, kết quả chấm điểm, phản hồi hỏi đáp và hoạt động mới nhất.</p></div>'
  +'<div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="fchip'+(f==='all'?' active':'')+'" data-action="notif-filter" data-f="all">Tất cả ('+all.length+')</button><button type="button" class="fchip'+(f==='unread'?' active':'')+'" data-action="notif-filter" data-f="unread">Chưa đọc ('+all.filter(x=>x.unread).length+')</button><button type="button" class="btn btn-g btn-sm" data-action="notif-read-all">✔ Đánh dấu đã đọc</button></div></div>'
  +'<div class="card" style="padding:18px">'
  +(list.length?list.map(it=>'<a href="'+esc(it.href)+'" style="display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 14px;border:1px solid var(--line);border-radius:12px;margin-bottom:8px;background:'+(it.unread?'#f4faee':'#fff')+'">'
    +'<div style="min-width:0"><b style="font-size:13.5px;color:var(--pine);display:block">'+esc(it.title)+'</b><span style="font-size:12.5px;color:var(--mut)">'+esc(it.desc)+'</span></div>'
    +'<div style="text-align:right;flex:0 0 auto"><span class="chip '+it.cls+'">'+esc(it.tag)+'</span><div style="font-size:11px;color:var(--mut);margin-top:4px">'+esc(it.time)+'</div></div>'
    +'</a>').join(''):'<div class="empty" style="padding:28px">Không có thông báo nào trong mục này.</div>')
  +'</div>';
}
function settingsPageHTML(){
 const st=loadAppSettings();
 const role=db.session.role||'student';
 return '<div class="pagehead"><div><span class="kicker">Hệ thống · Tuỳ chỉnh</span><h2>CÀI ĐẶT TÀI KHOẢN &amp; GIAO DIỆN</h2><p class="sub">Tuỳ chỉnh âm thanh, thông báo, chế độ hiển thị và sao lưu dữ liệu cục bộ.</p></div></div>'
  +'<div class="sup-two-col">'
  +'<section class="card sup-panel-card"><div class="sup-panel-head"><div><h3>🎛️ Tuỳ chọn hiển thị &amp; Thông báo</h3><p>Lưu tự động trên trình duyệt của bạn.</p></div></div>'
  +'<div style="display:flex;flex-direction:column;gap:10px">'
  +'<label style="display:flex;align-items:center;justify-content:space-between;padding:10px 12px;border:1px solid var(--line);border-radius:12px;cursor:pointer"><span><b>🔊 Hiệu ứng âm thanh thao tác</b><small style="display:block;color:var(--mut)">Phát tiếng phản hồi nhẹ khi bấm nút</small></span><button type="button" class="btn btn-sm '+(soundOn?'btn-p':'btn-g')+'" data-action="setting-toggle" data-k="sound">'+(soundOn?'Đang bật':'Đang tắt')+'</button></label>'
  +'<label style="display:flex;align-items:center;justify-content:space-between;padding:10px 12px;border:1px solid var(--line);border-radius:12px;cursor:pointer"><span><b>📐 Thu gọn thanh menu bên</b><small style="display:block;color:var(--mut)">Tăng diện tích hiển thị nội dung chính</small></span><button type="button" class="btn btn-sm '+(ui.sideCollapsed?'btn-p':'btn-g')+'" data-action="setting-toggle" data-k="compact">'+(ui.sideCollapsed?'Thu gọn':'Mở rộng')+'</button></label>'
  +'<label style="display:flex;align-items:center;justify-content:space-between;padding:10px 12px;border:1px solid var(--line);border-radius:12px;cursor:pointer"><span><b>🔔 Cảnh báo chấm điểm &amp; phản hồi</b><small style="display:block;color:var(--mut)">Thông báo ngay khi có bài chấm mới</small></span><button type="button" class="btn btn-sm '+(st.gradeAlert?'btn-p':'btn-g')+'" data-action="setting-toggle" data-k="gradeAlert">'+(st.gradeAlert?'Đang bật':'Đang tắt')+'</button></label>'
  +'<label style="display:flex;align-items:center;justify-content:space-between;padding:10px 12px;border:1px solid var(--line);border-radius:12px;cursor:pointer"><span><b>🎯 Nhắc mục tiêu 150 phút/tuần</b><small style="display:block;color:var(--mut)">Theo dõi tiến độ rèn luyện hàng tuần</small></span><button type="button" class="btn btn-sm '+(st.weeklyGoalAlert?'btn-p':'btn-g')+'" data-action="setting-toggle" data-k="weeklyGoalAlert">'+(st.weeklyGoalAlert?'Đang bật':'Đang tắt')+'</button></label>'
  +'</div></section>'
  +'<section class="card sup-panel-card"><div class="sup-panel-head"><div><h3>💾 Dữ liệu &amp; Hồ sơ</h3><p>Quản lý dữ liệu mẫu và liên kết nhanh tới hồ sơ.</p></div></div>'
  +'<div style="display:flex;flex-direction:column;gap:10px">'
  +'<a class="btn btn-g" href="#/'+role+'/profile">👤 Mở Hồ sơ cá nhân &amp; Đổi Avatar</a>'
  +'<button type="button" class="btn btn-p" data-action="export-db-json">⬇️ Xuất dữ liệu JSON (Mock DB)</button>'
  +'<button type="button" class="btn btn-d" data-action="reset-db">🔄 Khôi phục dữ liệu mẫu ban đầu</button>'
  +'</div></section>'
  +'</div>';
}
PAGES['student/notifications']={html:notificationsPageHTML};
PAGES['teacher/notifications']={html:notificationsPageHTML};
PAGES['student/settings']={html:settingsPageHTML};
PAGES['teacher/settings']={html:settingsPageHTML};

/* ================= KHỞI ĐỘNG ỨNG DỤNG ================= */
// Tải dữ liệu, xác định trang ban đầu và bắt đầu dựng giao diện.
(async function boot(){
 db=await api.load();
 if(!location.hash)location.hash=db.session.role?'#/'+db.session.role+'/home':'#/login';
 render();
})();