"use strict";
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
  sTick();
 },
 'close-drawer'(){closeDrawer();sPop();},
 'close-modal'(){closeModal();sPop();},
 'undo'(){if(undoState){const fn=undoState;clearUndo();fn();persist();sOk();toast('↩ Đã hoàn tác.');}},
 /* Các thao tác của thư viện video */
 'lib-cat'(el){ui.lib.cat=el.dataset.cat;$$('#catFilters .fchip').forEach(c=>c.classList.toggle('active',c===el));refreshGrid();sTick();},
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
 'grade-reset'(){ui.grade.q='';ui.grade.subject='all';ui.grade.className='all';ui.grade.date='';ui.grade.sel=null;refresh();sTick();},
 'grade-sel'(el){
  ui.grade.sel=el.dataset.id;
  const s=db.submissions.find(x=>x.id===el.dataset.id);
  if(s&&s.status==='pending')ui.grade.scores={posture:7,range:7,rhythm:7,finish:7};
  refresh();sTick();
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
 'sup-sel'(el){ui.sup.sel=el.dataset.id;refresh();sTick();},
 'coach-ask'(el){
  const s=db.submissions.find(x=>x.id===el.dataset.id);if(!s)return;
  const q=el.dataset.q||'';if(!ui.sup.coachMsgs[s.id])ui.sup.coachMsgs[s.id]=[];
  ui.sup.coachMsgs[s.id].push({from:'user',text:q});
  ui.sup.coachMsgs[s.id].push({from:'bot',text:replyCoachBot(s,q,db.submissions)});
  refresh();sTick();
 },
 /* Các thao tác Giải đấu & Sự kiện thể thao */
 'tour-filter'(el){ui.tour.filter=el.dataset.f;refresh();sTick();},
 'tour-sel'(el){ui.tour.sel=el.dataset.id;refresh();sTick();},
 'tour-new'(){openModal(tourFormHTML());sPop();},
 'award-open'(el){openModal(awardModalHTML(el.dataset.t,+el.dataset.i));sPop();},
 'del-tour'(el){
  const idx=(db.tournaments||[]).findIndex(t=>t.id===el.dataset.id);if(idx<0)return;
  const name=db.tournaments[idx].title;
  db.tournaments.splice(idx,1);ui.tour.sel=null;persist();sDel();
  logWebActivity('Xóa giải đấu',name,'#/teacher/tournaments');
  toast('🗑️ Đã xóa giải «'+name+'».');refresh();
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
   if(t.participants.length>=t.maxParticipants){toast('⚠️ Giải đã đủ số lượng VĐV tối đa.');return;}
   t.participants.push({name:me,className:'10A1',joinedAt:todayISO(),score:'—',prize:''});
   const st=eventStatus(t);
   toast(st.code==='live'?'🔔 Bạn đã tham gia giải ĐANG DIỄN RA!':'✋ Đã đăng ký tham gia «'+t.title+'»!');
   logWebActivity('Đăng ký tham gia giải đấu',t.title,'#/'+role+'/tournaments');
  }
  persist();sOk();refresh();
 },
 /* Điều khiển phát, dừng và tua video mô phỏng */
 'p-play'(el){
  const p=playerMap[el.dataset.p];if(!p)return;
  p.playing=!p.playing;el.innerHTML=p.playing?I.pause:I.play;sTick();
 }
};
function readRubricFromDOM(){const sc={};$$('#gradePanel input[data-input="rubric"]').forEach(r=>sc[r.dataset.k]=+r.value);return sc;}
const inputs={
 'lib-q'(el){ui.lib.q=el.value;refreshGrid();},
 'lib-sort'(el){ui.lib.sort=el.value;refreshGrid();},
 'grade-q'(el){ui.grade.q=el.value;const pos=el.selectionStart;refresh();const ni=document.querySelector('input[data-input="grade-q"]');if(ni){ni.focus();ni.setSelectionRange(pos,pos);}},
 'grade-subject'(el){ui.grade.subject=el.value;ui.grade.sel=null;refresh();sTick();},
 'grade-class'(el){ui.grade.className=el.value;ui.grade.sel=null;refresh();sTick();},
 'grade-date'(el){ui.grade.date=el.value;ui.grade.sel=null;refresh();sTick();},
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
  const data={title,cat:f.cat.value,level:f.level.value,anim:f.anim.value,dur:clamp(+f.dur.value||45,10,300),tempo:clamp(+f.tempo.value||1.1,.4,6),steps,desc:steps[0]};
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
  db.diary.unshift({id:uid(),date:f.date.value||todayISO(),activity:act,videoId:f.videoId.value,minutes:clamp(+f.minutes.value||25,1,300),intensity:ui.diary.intensity,feel:ui.diary.feel,note:f.note.value.trim()});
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
  let minioMeta=null;
  if(file&&minioOnline){
   try{
    const fd=new FormData();
    fd.append('file',file);fd.append('student',db.users.student.name);fd.append('class_name',db.users.student.className||'10A1');
    fd.append('video_id',f.videoId.value);fd.append('week_id',f.weekId.value);fd.append('student_note',f.note.value.trim());
    const res=await fetch(MINIO_API+'/submissions/upload',{method:'POST',body:fd});
    if(res.ok)minioMeta=await res.json();
   }catch(e){}
  }
  db.submissions.unshift({
   id:uid(),
   student:db.users.student.name,
   className:db.users.student.className||'10A1',
   videoId:f.videoId.value,
   weekId:f.weekId.value,
   date:todayISO(),
   status:'pending',
   scores:null,
   comment:'',
   fileName,
   fileHash:minioMeta?minioMeta.sha256:'',
   minioKey:minioMeta?minioMeta.key:'',
   minioUrl:minioMeta?minioMeta.url:'',
   studentNote:f.note.value.trim()
  });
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
  const rec={
   id:uid(),
   title,
   sport:f.sport.value,
   creator:db.users.teacher.name,
   scope:f.scope.value.trim()||'Toàn trường',
   startTime:st,
   endTime:en,
   maxParticipants:clamp(+f.maxParticipants.value||40,5,500),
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
 'coach-chat'(f){
  const s=db.submissions.find(x=>x.id===f.dataset.id);if(!s)return;
  const q=(f.msg.value||'').trim();if(!q)return;
  if(!ui.sup.coachMsgs[s.id])ui.sup.coachMsgs[s.id]=[];
  ui.sup.coachMsgs[s.id].push({from:'user',text:q});
  ui.sup.coachMsgs[s.id].push({from:'bot',text:replyCoachBot(s,q,db.submissions)});
  refresh();sTick();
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

/* ================= KHỞI ĐỘNG ỨNG DỤNG ================= */
// Tải dữ liệu, xác định trang ban đầu và bắt đầu dựng giao diện.
(async function boot(){
 db=await api.load();
 if(!location.hash)location.hash=db.session.role?'#/'+db.session.role+'/home':'#/login';
 render();
})();
