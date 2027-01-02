/* ================= UI STATE ================= */
// Trạng thái điều khiển bộ lọc, trang đang xem và dữ liệu form trong phiên.
const ui={
 lib:{q:'',cat:'all',level:'all',sort:'new',group:'cat'},
 plans:{status:'all'},
 grade:{sel:null,filter:'pending',q:'',subject:'all',className:'all',sort:'date-desc',dupOnly:false,scores:{posture:7,range:7,rhythm:7,finish:7},botMsgs:{}},
 studentWeek:'w13',
 selectedSubject:null,
 metric:'jump',
 diary:{intensity:3,feel:'good',q:''},
 expanded:null,
 drawerVideo:null,drawerWeek:null,
 sideCollapsed:(()=>{try{return localStorage.getItem('sportcoach_side_collapsed')==='1';}catch(e){return false;}})(),
 tour:{filter:'all',schoolFilter:'all',q:'',sport:'all',partQ:'',partFilter:'all',sel:null,natOffset:0,natPaused:false,natElapsed:0},
 sup:{tab:'subs',sel:null,coachMsgs:{}},
 ctxBot:{open:false,msgs:{}}
};
const METRICS={
 jump:{label:'Bật xa tại chỗ',unit:' cm',color:HUES[0],goal:200,better:'up',icon:'🦵'},
 sprint:{label:'Chạy 30m',unit:' s',color:HUES[2],goal:5.6,better:'down',icon:'⚡'},
 situps:{label:'Gập bụng 30s',unit:' lần',color:HUES[1],goal:45,better:'up',icon:'🔥'},
 reach:{label:'Dẻo gập thân',unit:' cm',color:HUES[4],goal:16,better:'up',icon:'🤸'},
 endurance:{label:'Chạy 5 phút',unit:' m',color:HUES[5],goal:1200,better:'up',icon:'🏃'}
};
const normScore={jump:v=>(v-150)/50*10,sprint:v=>(7-v)/1.8*10,situps:v=>v/50*10,reach:v=>v/20*10,endurance:v=>(v-800)/400*10};
const vid=id=>db.videos.find(v=>v.id===id);
const week=id=>db.weeks.find(w=>w.id===id);
const BLOCK_META={warm:{label:'Khởi động',color:'#f5b301',emoji:'🔆'},main:{label:'Vận động chính',color:'#0e7a3d',emoji:'🏋️'},cool:{label:'Thả lỏng',color:'#0ea5e9',emoji:'🧘'}};
function weekItemCount(w){return w.blocks.reduce((a,b)=>a+b.items.length,0);}
function weekDoneCount(w){return w.blocks.reduce((a,b)=>a+b.items.filter(i=>db.progress[w.id+':'+i.id]).length,0);}
function pendingCount(){return db.submissions.filter(s=>s.status==='pending').length;}
function eventStatus(ev){
 const now=Date.now(),st=Date.parse(ev.startTime),en=Date.parse(ev.endTime);
 if(now>=st&&now<=en){
  const left=Math.max(1,Math.ceil((en-now)/60000));
  return{code:'live',label:'🔴 Đang diễn ra',cls:'danger',timeText:'Còn '+Math.floor(left/60)+'h '+String(left%60).padStart(2,'0')+'p'};
 }
 if(now<st){
  const wait=Math.max(1,Math.ceil((st-now)/60000));
  return{code:'upcoming',label:'🟡 Sắp diễn ra',cls:'warn',timeText:'Bắt đầu sau '+Math.floor(wait/60)+'h '+String(wait%60).padStart(2,'0')+'p'};
 }
 return{code:'ended',label:'⚪ Đã kết thúc',cls:'mut',timeText:'Đã kết thúc'};
}
function liveTournamentsCount(){
 const ev=(db.nationalEvents||[]).filter(e=>eventStatus(e).code==='live').length;
 const tr=(db.tournaments||[]).filter(t=>eventStatus(t).code==='live').length;
 return ev+tr;
}
function liveJoinedEvents(role){
 if(!role||!db.users[role])return [];
 const me=db.users[role].name;
 const out=[];
 (db.nationalEvents||[]).forEach(e=>{if(eventStatus(e).code==='live'&&Array.isArray(e.joinedBy)&&e.joinedBy.includes(me))out.push({kind:'Quốc gia',title:e.title,venue:e.province});});
 (db.tournaments||[]).forEach(t=>{if(eventStatus(t).code==='live'&&((t.participants||[]).some(p=>p.name===me)||t.creator===me))out.push({kind:'Trường',title:t.title,venue:t.scope});});
 return out;
}
function gradeTotal(sc){return Math.round((sc.posture*.3+sc.range*.3+sc.rhythm*.2+sc.finish*.2)*10)/10;}
function gradeLabel(t){return t>=8.5?['Xuất sắc','ok']:t>=7?['Tốt','blue']:t>=5?['Đạt','warn']:['Chưa đạt','danger'];}
function streak(){let n=0;for(let i=0;i<60;i++){const d=isoAdd(-i);if(db.diary.some(e=>e.date===d))n++;else if(i>0)break;}return n;}
function last7(){const out=[];for(let i=6;i>=0;i--){const d=isoAdd(-i);const mins=db.diary.filter(e=>e.date===d).reduce((a,e)=>a+e.minutes,0);out.push({d,mins,label:dParts(d).dow});}return out;}

/* ================= BỘ ĐIỀU HƯỚNG VÀ KHUNG GIAO DIỆN ================= */
// Hash router chuyển trang và dựng khung giao diện theo vai trò.
function route(){
 const h=(location.hash||'#/').replace(/^#\/?/,'');
 const parts=h.split('/').filter(Boolean);
 if(!db||!db.session||!db.session.role)return{page:'login'};
 const role=db.session.role;
 if(parts[0]==='login'||parts.length===0)return{page:role,sub:'home'};
 if(parts[0]!==role)return{page:'forbidden',target:'#/'+parts.join('/')};
 return{page:parts[0],sub:parts[1]||'home'};
}
const NAVS={
 teacher:[
  {sub:'home',label:'Tổng quan lớp',icon:'home'},
  {sub:'plans',label:'Soạn giáo án',icon:'cal'},
  {sub:'library',label:'Quản lý video động tác',icon:'video'},
  {sub:'grading',label:'Chấm điểm kỹ thuật',icon:'clip',badge:()=>pendingCount()},
  {sub:'tournaments',label:'Thi đấu & Xếp hạng',icon:'trophy',badge:()=>liveTournamentsCount()}
 ],
 student:[
  {sub:'home',label:'Giáo án & Video',icon:'home'},
  {sub:'library',label:'Video động tác',icon:'video'},
  {sub:'diary',label:'Nhật ký luyện tập',icon:'book'},
  {sub:'progress',label:'Tiến độ thể lực',icon:'chart'},
  {sub:'supervision',label:'Giám sát & Kiểm tra',icon:'clip'},
  {sub:'tournaments',label:'Thi đấu & Xếp hạng',icon:'trophy',badge:()=>liveTournamentsCount()}
 ]
};
const TITLES={
 'teacher/home':['Bảng điều khiển','Tổng quan lớp'],
 'teacher/plans':['Soạn giảng','Soạn giáo án theo tuần'],
 'teacher/library':['Tư liệu giảng dạy','Quản lý video động tác'],
 'teacher/grading':['Đánh giá học sinh','Chấm điểm kỹ thuật'],
 'teacher/tournaments':['Thi đấu & Sự kiện','Thi đấu & Bảng xếp hạng lớp'],
 'teacher/profile':['Tài khoản','Hồ sơ cá nhân'],
 'teacher/notifications':['Hệ thống','Trung tâm thông báo'],
 'teacher/settings':['Hệ thống','Cài đặt tài khoản & giao diện'],
 'student/home':['Học tập','Học giáo án & Video động tác'],
 'student/library':['Ôn tập','Thư viện video động tác'],
 'student/diary':['Tự luyện','Nhật ký luyện tập'],
 'student/progress':['Theo dõi','Tiến độ thể lực'],
 'student/supervision':['Giám sát & Kiểm tra','Nộp bài video & Hỏi giáo viên'],
 'student/tournaments':['Thi đấu & Sự kiện','Thi đấu & Bảng xếp hạng'],
 'student/profile':['Tài khoản','Hồ sơ cá nhân'],
 'student/notifications':['Hệ thống','Trung tâm thông báo'],
 'student/settings':['Hệ thống','Cài đặt tài khoản & giao diện']
};
let tourTimer=null,natRotateTimer=null;
let wbTimer=null,wbIdx=0,wbGo=null,wbCount=0;
function cleanup(){
 if(tourTimer){clearInterval(tourTimer);tourTimer=null;}
 if(natRotateTimer){clearTimeout(natRotateTimer);natRotateTimer=null;}
 if(wbTimer){clearInterval(wbTimer);wbTimer=null;}
 players.forEach(p=>p.destroy());players.clear();
 for(const k in playerMap)delete playerMap[k];
 charts.length=0;hideTip();
 closeDrawer(true);closeModal(true);
}
function shellHTML(r){
 const role=db.session.role,u=db.users[role];
 const navs=NAVS[role].map(n=>{
  const b=n.badge?n.badge():0;
  return '<a class="snav'+(r.sub===n.sub?' active':'')+'" href="#/'+role+'/'+n.sub+'" title="'+esc(n.label)+'"'+(r.sub===n.sub?' aria-current="page"':'')+'>'+I[n.icon]+'<span>'+n.label+'</span>'+(b?'<span class="badge">'+b+'</span>':'')+'</a>';
 }).join('');
 const t=TITLES[role+'/'+r.sub]||['',''];
 return '<div class="shell'+(ui.sideCollapsed?' side-collapsed':'')+'">'
 +'<div class="side-scrim" id="sideScrim" data-action="side-close"></div>'
 +'<aside class="side" id="side" aria-label="Thanh điều hướng bên">'
 +'<div class="brandline"><a class="brand-home" href="#/'+role+'/home" title="Về trang chính"><div class="brandmark">🏅</div><div><div class="bt">SPORTCOACH</div><div class="bs">Giáo dục thể chất</div></div></a><button type="button" class="side-close-btn" data-action="side-close" aria-label="Đóng menu">'+I.x+'</button></div>'
 +'<nav><div class="navlabel">'+(role==='teacher'?'Giảng dạy':'Học tập')+'</div>'+navs+'</nav>'
 +'<div class="side-foot">'
 +'<div class="side-role '+(role==='teacher'?'t':'s')+'"><button type="button" class="sr-profile-btn'+(r.sub==='profile'?' active':'')+'" data-action="open-profile" title="Xem hồ sơ tài khoản"><div class="av">'+(u.avatar?'<img src="'+esc(u.avatar)+'" alt="">':esc(initials(u.name)))+'</div><div class="sr-info"><b>'+esc(u.name)+'</b><span>'+esc(u.title)+'</span></div></button><button type="button" class="logout-btn" data-action="logout" title="Đăng xuất" aria-label="Đăng xuất">'+I.out+'<span>Thoát</span></button></div>'
 +'</div>'
 +'</aside>'
 +'<div class="mainwrap">'
 +'<header class="topbar">'
 +'<button class="ticon hambtn" data-action="side-open" aria-label="Mở menu">'+I.menu+'</button>'
 +'<button class="ticon side-collapse-btn" id="sideCollapseBtn" data-action="side-collapse" aria-expanded="'+(ui.sideCollapsed?'false':'true')+'" title="Thu gọn / mở rộng thanh bên" aria-label="Thu gọn hoặc mở rộng thanh bên">'+I.menu+'</button>'
 +'<div class="crumb">'+esc(t[0])+'<b>'+esc(t[1])+'</b></div>'
 +'<div class="spacer"></div>'
 +'<div class="sync" id="sync"><span class="sd"></span><span>Đã đồng bộ</span></div>'
 +'<a class="ticon" href="#/'+role+'/notifications" title="Thông báo" aria-label="Thông báo">🔔</a>'
 +'<a class="ticon" href="#/'+role+'/settings" title="Cài đặt" aria-label="Cài đặt">⚙️</a>'
 +'<button class="ticon" id="soundBtn" data-action="toggle-sound" title="Âm thanh: Bật" aria-label="Bật tắt âm thanh">'+(soundOn?I.sndOn:I.sndOff)+'</button>'
 +'</header>'
 +'<main class="page" id="page"></main>'
 +'</div></div>';
}
const PAGES={};
function render(){
 if(!db)return;
 cleanup();
 const r=route();
 if(r.page==='forbidden'){window.location.replace('403.html?reason=role&target='+encodeURIComponent(r.target||''));return;}
 if(db.session.role&&r.page!=='login'){const want='#/'+r.page+'/'+(r.sub||'home');if(location.hash!==want)history.replaceState(null,'',want);}
 const root=$('#root');
 if(r.page==='login'){root.innerHTML=PAGES.login.html();PAGES.login.mount();syncCtxBot();return;}
 const key=r.page+'/'+r.sub;
 const pg=PAGES[key];
 if(!pg){window.location.replace('404.html?from='+encodeURIComponent('sportcoach.html#/'+key));return;}
 try{
  root.innerHTML=shellHTML(r);
  $('#page').innerHTML=pg.html();
  if(pg.mount)pg.mount();
 }catch(err){
  window.location.replace('500.html?msg='+encodeURIComponent(err&&err.message?err.message:'ERR_RENDER_PAGE'));
  return;
 }
 window.scrollTo(0,0);
 if(r.page==='student'||r.page==='teacher'){
  const t=TITLES[key]||[r.page,r.sub];
  if(render._lastKey!==key){render._lastKey=key;logWebActivity('Xem trang',t[1],'#/'+key);}
 }
 syncCtxBot();
}
function refresh(){ // Chỉ dựng lại vùng nội dung, giữ nguyên thanh điều hướng và tiêu đề.
 if(!db)return;
 const r=route();
 if(r.page==='forbidden'){window.location.replace('403.html?reason=role&target='+encodeURIComponent(r.target||''));return;}
 if(r.page==='login'){render();return;}
 players.forEach(p=>p.destroy());players.clear();for(const k in playerMap)delete playerMap[k];charts.length=0;hideTip();
 const key=r.page+'/'+r.sub;
 const pg=PAGES[key];
 if(!pg){window.location.replace('404.html?from='+encodeURIComponent('sportcoach.html#/'+key));return;}
 try{
  $('#page').innerHTML=pg.html();if(pg.mount)pg.mount();
 }catch(err){
  window.location.replace('500.html?msg='+encodeURIComponent(err&&err.message?err.message:'ERR_REFRESH_PAGE'));
  return;
 }
 // Cập nhật lại số lượng thông báo trên thanh điều hướng.
 const role=db.session.role;
 $$('.snav').forEach(a=>{const b=a.querySelector('.badge');const n=NAVS[role].find(x=>a.getAttribute('href')==='#/'+role+'/'+x.sub);if(n&&n.badge){const c=n.badge();if(b)b.textContent=c;}});
 syncCtxBot();
}
window.addEventListener('hashchange',render);

/* ================= NGĂN KÉO / HỘP THOẠI ================= */
function openDrawer(html){$('#drawer').innerHTML=html;$('#drawer').classList.add('open');$('#drawer').setAttribute('aria-hidden','false');$('#drawerScrim').classList.add('open');}
function closeDrawer(silent){
 $('#drawer').classList.remove('open');$('#drawer').setAttribute('aria-hidden','true');$('#drawerScrim').classList.remove('open');
 if(!silent){Object.keys(playerMap).forEach(k=>{const root=document.querySelector('[data-player="'+k+'"]');if(root&&$('#drawer').contains(root)){playerMap[k].destroy();delete playerMap[k];}});}
}
function openModal(html,cls){const m=$('#modal');m.className='modal'+(cls?' '+cls:'');m.innerHTML=html;$('#modalWrap').classList.add('open');$('#modalWrap').setAttribute('aria-hidden','false');}
function closeModal(silent){if(typeof stopLiveMedia==='function')stopLiveMedia();$('#modal').className='modal';$('#modalWrap').classList.remove('open');$('#modalWrap').setAttribute('aria-hidden','true');}
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'){closeDrawer();closeModal();if(ui.ctxBot&&ui.ctxBot.open){ui.ctxBot.open=false;syncCtxBot();}const s=$('#side');if(s)s.classList.remove('open');const sc=$('#sideScrim');if(sc)sc.classList.remove('show');return;}
 if((e.key==='Enter'||e.key===' ')&&e.target&&e.target.matches('.vcard[data-action="open-video"]')){
  e.preventDefault();
  actions['open-video'](e.target);
 }
});
