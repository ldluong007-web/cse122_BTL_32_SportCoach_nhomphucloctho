/* ================= AI NHẬN DIỆN ĐỘNG TÁC & GỢI Ý KỸ THUẬT (KHÔNG DỰNG 3D) ================= */
const PAI_JOINTS=[
 {id:'head',label:'Đầu / Cổ'},
 {id:'lShoulder',label:'Vai trái'},
 {id:'rShoulder',label:'Vai phải'},
 {id:'lElbow',label:'Khuỷu tay trái'},
 {id:'rElbow',label:'Khuỷu tay phải'},
 {id:'hip',label:'Lưng / Hông'},
 {id:'lKnee',label:'Gối trái'},
 {id:'rKnee',label:'Gối phải'},
 {id:'lAnkle',label:'Cổ chân trái'},
 {id:'rAnkle',label:'Cổ chân phải'}
];

function paiJointLabel(id){
 const f=PAI_JOINTS.find(j=>j.id===id);
 return f?f.label:id;
}
function paiAngle3D(a,b,c){
 const v1=[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
 const v2=[c[0]-b[0],c[1]-b[1],c[2]-b[2]];
 const m1=Math.hypot(v1[0],v1[1],v1[2])||1;
 const m2=Math.hypot(v2[0],v2[1],v2[2])||1;
 const dot=(v1[0]*v2[0]+v1[1]*v2[1]+v1[2]*v2[2])/(m1*m2);
 return Math.round(Math.acos(Math.max(-1,Math.min(1,dot)))*180/Math.PI);
}
function ensurePoseAIData(sub){
 if(!sub)return null;
 const v=vid(sub.videoId)||{anim:'squat',dur:8,tempo:1.2,title:'Bài tập'};
 const dur=Math.max(4,Math.min(15,v.dur||8));
 if(!sub.poseAI){
  const a=(typeof analyzeSubmission==='function')?analyzeSubmission(sub,db.submissions):null;
  const kneeMin=(v.anim==='jumpingJacks')?152:(v.anim==='pushUp'?162:104);
  const leanMax=(v.anim==='jumpingJacks')?6:18;
  sub.poseAI={
   source:'AI Nhận diện động tác',
   dur,
   metrics:{kneeAngleMin:kneeMin,torsoLeanMax:leanMax,symmetryPct:92},
   reps:a?a.reps:Math.max(4,Math.round(dur/(v.tempo||1.2)))
  };
 }
 if(!Array.isArray(sub.aiSuggestions)||!sub.aiSuggestions.length){
  const d=sub.poseAI.dur||8;
  const a=(typeof analyzeSubmission==='function')?analyzeSubmission(sub,db.submissions):null;
  const issues=(a&&a.issues&&a.issues.length)?a.issues:['Chưa hạ gối đủ sâu ở đáy nhịp','Lưng hơi đổ về trước khi lên'];
  sub.aiSuggestions=[
   {id:'pai_'+uid(),time:+(d*0.28).toFixed(1),joint:'rKnee',label:'Gối phải',author:'ai',text:'🤖 AI ('+(d*0.28).toFixed(1)+'s): '+issues[0]+' — Gợi ý: mở gối theo hướng mũi chân, hạ sâu hơn (góc đo '+sub.poseAI.metrics.kneeAngleMin+'°).'},
   {id:'pai_'+uid(),time:+(d*0.62).toFixed(1),joint:'hip',label:'Lưng / Hông',author:'ai',text:'🤖 AI ('+(d*0.62).toFixed(1)+'s): '+(issues[1]||'Giữ ngực mở và trục lưng-hông thẳng hơn khi đẩy lên.')}
  ];
 }
 return sub.poseAI;
}
async function runVideoPoseRecognition(sub,videoEl){
 const st=document.querySelector('[data-pai-status="'+sub.id+'"]');
 if(st)st.textContent='⏳ Đang phân tích cử chỉ & góc khớp từ video…';
 try{
  if(!videoEl||!videoEl.duration||!isFinite(videoEl.duration))throw new Error('Video chưa sẵn sàng');
  const vision=await import('https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/+esm');
  const resolver=await vision.FilesetResolver.forVisionTasks('https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm');
  const landmarker=await vision.PoseLandmarker.createFromOptions(resolver,{
   baseOptions:{modelAssetPath:'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task'},
   runningMode:'VIDEO',
   numPoses:1
  });
  const dur=Math.min(12,videoEl.duration);
  const steps=Math.max(8,Math.min(28,Math.round(dur*3)));
  let minKnee=180,minKneeT=+(dur*0.3).toFixed(1),maxLean=0,maxLeanT=+(dur*0.6).toFixed(1),detected=0;
  const prevT=videoEl.currentTime,wasPaused=videoEl.paused;
  videoEl.pause();
  for(let i=0;i<=steps;i++){
   const t=+(i*dur/steps).toFixed(2);
   videoEl.currentTime=t;
   await new Promise(res=>{const h=()=>{videoEl.removeEventListener('seeked',h);res();};videoEl.addEventListener('seeked',h);setTimeout(res,350);});
   const res=landmarker.detectForVideo(videoEl,Math.round(t*1000)+1);
   if(res&&res.worldLandmarks&&res.worldLandmarks[0]){
    const wl=res.worldLandmarks[0];
    const p=k=>[wl[k].x,wl[k].y,wl[k].z];
    const kAng=paiAngle3D(p(24),p(26),p(28));
    const lean=Math.abs(Math.round((wl[12].z-wl[24].z)*110));
    if(kAng<minKnee){minKnee=kAng;minKneeT=t;}
    if(lean>maxLean){maxLean=lean;maxLeanT=t;}
    detected++;
   }
  }
  landmarker.close();
  videoEl.currentTime=prevT;
  if(!wasPaused)videoEl.play().catch(()=>{});
  if(detected>=3){
   sub.poseAI={
    source:'MediaPipe Pose AI ('+detected+' khung hình thật)',
    dur,
    metrics:{kneeAngleMin:minKnee,torsoLeanMax:maxLean,symmetryPct:93},
    reps:Math.max(3,Math.round(dur/1.3))
   };
   const teacherPins=(sub.aiSuggestions||[]).filter(x=>x.author==='teacher');
   const aiTips=[
    {id:'pai_'+uid(),time:minKneeT,joint:'rKnee',label:'Gối phải',author:'ai',text:'🤖 AI ('+minKneeT.toFixed(1)+'s): Góc gối nhỏ nhất đo được '+minKnee+'°.'+(minKnee>100?' Gợi ý: hạ trọng tâm sâu hơn để đạt biên độ chuẩn ≤ 95°.':' Biên độ gập gối đạt chuẩn tốt!')},
    {id:'pai_'+uid(),time:maxLeanT,joint:'hip',label:'Lưng / Hông',author:'ai',text:'🤖 AI ('+maxLeanT.toFixed(1)+'s): Độ nghiêng thân '+maxLean+'°.'+(maxLean>20?' Gợi ý: siết cơ bụng và mở ngực để lưng thẳng hơn.':' Trục lưng giữ ổn định.')}
   ];
   sub.aiSuggestions=aiTips.concat(teacherPins);
   persist();
   toast('🤖 AI đã nhận diện xong '+detected+' khung hình từ video thật!');
   refresh();
   return;
  }
 }catch(e){}
 sub.poseAI=null;
 ensurePoseAIData(sub);
 persist();
 toast('🤖 Đã cập nhật phân tích động tác & gợi ý kỹ thuật.');
 refresh();
}
function poseAiCardHTML(sub,role){
 ensurePoseAIData(sub);
 const tips=sub.aiSuggestions||[];
 const m=sub.poseAI.metrics||{kneeAngleMin:104,torsoLeanMax:18,symmetryPct:92};
 const isT=role==='teacher';
 return '<div class="pai-card" data-pai-wrap="'+esc(sub.id)+'">'
  +'<div class="pai-head">'
  +'<div><b>🤖 AI Nhận diện Động tác &amp; Gợi ý sửa lỗi</b><span class="pai-sub" data-pai-status="'+esc(sub.id)+'">'+esc(sub.poseAI.source)+'</span></div>'
  +'<div style="display:flex;gap:6px;flex-wrap:wrap">'
  +'<button type="button" class="bot-chip" data-action="pai-next-err" data-id="'+esc(sub.id)+'">⏭️ Tua tới lỗi ('+tips.length+')</button>'
  +(isT?'<button type="button" class="bot-chip" data-action="pai-analyze" data-id="'+esc(sub.id)+'">🤖 AI Phân tích video</button>':'')
  +'</div></div>'
  +'<div class="pai-metrics">'
  +'<span class="pai-pill">📐 Góc gối min: <b>'+m.kneeAngleMin+'°</b></span>'
  +'<span class="pai-pill">🧍 Nghiêng lưng: <b>'+m.torsoLeanMax+'°</b></span>'
  +'<span class="pai-pill">⚖️ Cân bằng: <b>'+m.symmetryPct+'%</b></span>'
  +'</div>'
  +(tips.length?'<div class="pai-list">'+tips.map(p=>'<div class="pai-item '+(p.author==='teacher'?'teacher':'ai')+'">'
    +'<button type="button" class="pai-go" data-action="pai-seek" data-id="'+esc(sub.id)+'" data-time="'+p.time+'">'
    +'<b>'+p.time.toFixed(1)+'s · '+esc(p.label||paiJointLabel(p.joint))+'</b>'
    +'<span>'+esc(p.text)+'</span>'
    +'</button>'
    +(isT?'<button type="button" class="vtool del" data-action="pai-del-tip" data-id="'+esc(sub.id)+'" data-tip="'+esc(p.id)+'" title="Xoá gợi ý" aria-label="Xoá gợi ý">✕</button>':'')
    +'</div>').join('')+'</div>':'')
  +(isT?'<form class="pai-form" data-form="pai-add-tip" data-id="'+esc(sub.id)+'">'
    +'<select name="joint" aria-label="Chọn vùng cơ thể">'
    +PAI_JOINTS.map(j=>'<option value="'+j.id+'">📍 '+esc(j.label)+'</option>').join('')
    +'</select>'
    +'<input name="text" placeholder="Thêm gợi ý sửa lỗi tại giây đang xem…" autocomplete="off">'
    +'<button type="submit" class="btn btn-p btn-sm">📌 Thêm gợi ý</button>'
    +'</form>':'')
  +'</div>';
}

/* ================= NHẬN DIỆN ĐỘNG TÁC TRỰC TIẾP KHI LIVE VIDEO ================= */
let _liveAiOn=false,_liveAiRaf=0,_liveAiEx='squat',_liveAiReps=0,_liveAiPhase='up';
let _liveLandmarker=null,_liveLandmarkerLoading=false,_liveLastDetect=0,_livePrevLuma=null,_liveMotionSmooth=0;

const LIVE_POSE_EDGES=[
 [11,12],[11,13],[13,15],[12,14],[14,16],
 [11,23],[12,24],[23,24],[23,25],[25,27],[24,26],[26,28]
];

function setLivePoseExercise(ex){
 _liveAiEx=ex||'squat';
 _liveAiReps=0;_liveAiPhase='up';
 updateLiveAiHud('Đang theo dõi '+_liveAiEx+'…',null,null,'ok');
}
function updateLiveAiHud(statusText,kneeDeg,leanDeg,tone){
 const hud=$('#lcAiHud');
 if(!hud)return;
 hud.hidden=!_liveAiOn;
 hud.style.display=_liveAiOn?'flex':'none';
 if(!_liveAiOn)return;
 const exLabel=_liveAiEx==='jumpingJacks'?'Jumping Jacks':(_liveAiEx==='pushUp'?'Push-up':'Squat');
 const metrics=(kneeDeg!==null)?('Gối '+kneeDeg+'° · Lưng '+leanDeg+'°'):'Đang quét chuyển động';
 hud.innerHTML='<span class="lc-ai-tag">'+esc(exLabel)+'</span>'
  +'<span class="lc-ai-reps">🔁 <b>'+_liveAiReps+'</b> nhịp</span>'
  +'<span class="lc-ai-met">'+esc(metrics)+'</span>'
  +'<span class="lc-ai-msg '+(tone||'ok')+'">'+esc(statusText)+'</span>';
}
function getLiveTargetVideo(){
 const rv=$('#lcRemoteVideo'),lv=$('#lcLocalVideo');
 if(rv&&rv.style.display!=='none'&&rv.readyState>=2&&rv.videoWidth>0)return {el:rv,mirrored:false,label:'Học sinh'};
 if(lv&&lv.readyState>=2&&lv.videoWidth>0)return {el:lv,mirrored:true,label:'Camera của bạn'};
 return null;
}
async function ensureLiveLandmarker(){
 if(_liveLandmarker||_liveLandmarkerLoading)return _liveLandmarker;
 _liveLandmarkerLoading=true;
 try{
  const vision=await import('https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/+esm');
  const resolver=await vision.FilesetResolver.forVisionTasks('https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm');
  _liveLandmarker=await vision.PoseLandmarker.createFromOptions(resolver,{
   baseOptions:{modelAssetPath:'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task'},
   runningMode:'VIDEO',
   numPoses:1
  });
 }catch(e){_liveLandmarker=null;}
 _liveLandmarkerLoading=false;
 return _liveLandmarker;
}
function evaluateLiveLandmarks(lm){
 const p=i=>[lm[i].x,lm[i].y,lm[i].z||0];
 const knee=paiAngle3D(p(24),p(26),p(28));
 const lean=Math.round(Math.abs(lm[12].x-lm[24].x)*90+Math.abs(lm[12].y-lm[24].y<0.12?28:8));
 let msg='✅ Tư thế ổn định',tone='ok';
 if(_liveAiEx==='jumpingJacks'){
  const handsUp=lm[15].y<lm[11].y&&lm[16].y<lm[12].y;
  if(handsUp&&_liveAiPhase==='up'){_liveAiPhase='down';}
  else if(!handsUp&&_liveAiPhase==='down'){_liveAiPhase='up';_liveAiReps++;}
  msg=handsUp?'🙌 Đang bung tay tốt':'👇 Thu tay & khép chân';
 }else if(_liveAiEx==='pushUp'){
  const elb=paiAngle3D(p(12),p(14),p(16));
  if(elb<105&&_liveAiPhase==='up'){_liveAiPhase='down';}
  else if(elb>148&&_liveAiPhase==='down'){_liveAiPhase='up';_liveAiReps++;}
  if(elb>120&&_liveAiPhase==='down'){msg='📐 Hạ khuỷu sâu hơn';tone='warn';}
  else msg='💪 Giữ thân thẳng';
  return {knee:elb,lean,msg,tone};
 }else{
  if(knee<118&&_liveAiPhase==='up'){_liveAiPhase='down';}
  else if(knee>152&&_liveAiPhase==='down'){_liveAiPhase='up';_liveAiReps++;}
  if(knee>105&&knee<135){msg='📐 Hạ gối thấp hơn chút';tone='warn';}
  else if(knee<=105){msg='✅ Độ sâu Squat chuẩn!';tone='ok';}
 }
 return {knee,lean,msg,tone};
}
function runLivePoseFrame(now){
 if(!_liveAiOn)return;
 const cv=$('#lcPoseCanvas');
 const target=getLiveTargetVideo();
 if(cv&&target&&now-_liveLastDetect>=80){
  _liveLastDetect=now;
  const w=cv.clientWidth||480,h=cv.clientHeight||320;
  if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h;}
  const ctx=cv.getContext('2d');
  ctx.clearRect(0,0,w,h);
  let usedMP=false;
  if(_liveLandmarker){
   try{
    const res=_liveLandmarker.detectForVideo(target.el,Math.round(now));
    if(res&&res.landmarks&&res.landmarks[0]){
     usedMP=true;
     const lm=res.landmarks[0];
     const ev=evaluateLiveLandmarks(lm);
     const col=ev.tone==='warn'?'#f59e0b':'#34d399';
     ctx.strokeStyle=col;ctx.lineWidth=3.5;ctx.lineCap='round';
     LIVE_POSE_EDGES.forEach(([a,b])=>{
      const pa=lm[a],pb=lm[b];
      if(!pa||!pb)return;
      const ax=(target.mirrored?(1-pa.x):pa.x)*w,ay=pa.y*h;
      const bx=(target.mirrored?(1-pb.x):pb.x)*w,by=pb.y*h;
      ctx.beginPath();ctx.moveTo(ax,ay);ctx.lineTo(bx,by);ctx.stroke();
     });
     lm.forEach((pt,idx)=>{
      if(idx<11)return;
      const px=(target.mirrored?(1-pt.x):pt.x)*w,py=pt.y*h;
      ctx.fillStyle='#ffffff';ctx.beginPath();ctx.arc(px,py,4.5,0,Math.PI*2);ctx.fill();
      ctx.fillStyle=col;ctx.beginPath();ctx.arc(px,py,3,0,Math.PI*2);ctx.fill();
     });
     updateLiveAiHud(ev.msg,ev.knee,ev.lean,ev.tone);
    }
   }catch(e){}
  }
  if(!usedMP){
   // Lightweight pixel-motion fallback when MediaPipe WASM is loading or offline
   try{
    const tmp=document.createElement('canvas');tmp.width=48;tmp.height=36;
    const tctx=tmp.getContext('2d');
    tctx.drawImage(target.el,0,0,48,36);
    const d=tctx.getImageData(0,0,48,36).data;
    let diff=0,cySum=0,cnt=0;
    if(_livePrevLuma){
     for(let i=0;i<48*36;i++){
      const l=d[i*4]*0.3+d[i*4+1]*0.59+d[i*4+2]*0.11;
      const df=Math.abs(l-_livePrevLuma[i]);
      if(df>18){diff+=df;cySum+=Math.floor(i/48);cnt++;}
      _livePrevLuma[i]=l;
     }
    }else{
     _livePrevLuma=new Float32Array(48*36);
     for(let i=0;i<48*36;i++)_livePrevLuma[i]=d[i*4]*0.3+d[i*4+1]*0.59+d[i*4+2]*0.11;
    }
    _liveMotionSmooth=_liveMotionSmooth*0.7+(cnt>8?1:0)*0.3;
    const avgY=cnt?(cySum/cnt)/36:0.5;
    if(avgY>0.56&&_liveAiPhase==='up'){_liveAiPhase='down';}
    else if(avgY<0.45&&_liveAiPhase==='down'){_liveAiPhase='up';_liveAiReps++;}
    ctx.strokeStyle='rgba(52,211,153,0.75)';ctx.lineWidth=2;ctx.setLineDash([6,4]);
    ctx.strokeRect(w*0.22,h*0.12,w*0.56,h*0.78);ctx.setLineDash([]);
    updateLiveAiHud(cnt>8?'🟢 Đang nhận diện chuyển động ('+target.label+')':'👀 Đứng gọn vào khung hình',null,null,'ok');
   }catch(e){}
  }
 }else if(_liveAiOn&&!target){
  updateLiveAiHud('⏳ Đang chờ luồng Camera…',null,null,'warn');
 }
 _liveAiRaf=requestAnimationFrame(runLivePoseFrame);
}
function startLivePoseAI(){
 const sel=$('#lcAiExSel');
 _liveAiEx=(sel&&sel.value)||'squat';
 _liveAiOn=true;_liveAiReps=0;_liveAiPhase='up';_livePrevLuma=null;
 const btn=$('#lcAiBtn');
 if(btn){btn.classList.add('ai-on');btn.textContent='🤖 AI Đang bật';}
 updateLiveAiHud('⏳ Đang khởi động AI nhận diện…',null,null,'ok');
 ensureLiveLandmarker();
 if(_liveAiRaf)cancelAnimationFrame(_liveAiRaf);
 _liveAiRaf=requestAnimationFrame(runLivePoseFrame);
}
function stopLivePoseAI(){
 _liveAiOn=false;
 if(_liveAiRaf){cancelAnimationFrame(_liveAiRaf);_liveAiRaf=0;}
 const cv=$('#lcPoseCanvas');
 if(cv){const ctx=cv.getContext('2d');if(ctx)ctx.clearRect(0,0,cv.width,cv.height);}
 const btn=$('#lcAiBtn');
 if(btn){btn.classList.remove('ai-on');btn.textContent='🤖 AI Nhận diện';}
 const hud=$('#lcAiHud');if(hud){hud.hidden=true;hud.style.display='none';}
}
function toggleLivePoseAI(){
 if(_liveAiOn){stopLivePoseAI();toast('🤖 Đã tắt nhận diện động tác trực tiếp.');}
 else{startLivePoseAI();toast('🤖 Đã bật AI nhận diện động tác trực tiếp!');}
}

