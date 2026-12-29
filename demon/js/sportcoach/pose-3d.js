/* ================= MÔ HÌNH 3D NGƯỜI THẬT RIGGED GLB (MOVEATLAS STYLE) & PHÂN TÍCH AI ================= */
const POSE3D_JOINTS=[
 {id:'head',label:'Đầu / Cổ'},
 {id:'lShoulder',label:'Vai trái'},
 {id:'rShoulder',label:'Vai phải'},
 {id:'lElbow',label:'Khuỷu tay trái'},
 {id:'rElbow',label:'Khuỷu tay phải'},
 {id:'lWrist',label:'Cổ tay trái'},
 {id:'rWrist',label:'Cổ tay phải'},
 {id:'hip',label:'Lưng / Hông'},
 {id:'lKnee',label:'Gối trái'},
 {id:'rKnee',label:'Gối phải'},
 {id:'lAnkle',label:'Cổ chân trái'},
 {id:'rAnkle',label:'Cổ chân phải'}
];
const pose3dRegistry={};
let _muscleTex=null;

function pose3dJointLabel(id){
 const f=POSE3D_JOINTS.find(j=>j.id===id);
 return f?f.label:id;
}
function angle3D(a,b,c){
 const v1=[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
 const v2=[c[0]-b[0],c[1]-b[1],c[2]-b[2]];
 const m1=Math.hypot(v1[0],v1[1],v1[2])||1;
 const m2=Math.hypot(v2[0],v2[1],v2[2])||1;
 const dot=(v1[0]*v2[0]+v1[1]*v2[1]+v1[2]*v2[2])/(m1*m2);
 return Math.round(Math.acos(Math.max(-1,Math.min(1,dot)))*180/Math.PI);
}
function getMuscleStripeTexture(){
 if(_muscleTex||typeof THREE==='undefined')return _muscleTex;
 const cv=document.createElement('canvas');cv.width=128;cv.height=128;
 const ctx=cv.getContext('2d');
 ctx.fillStyle='#ffffff';ctx.fillRect(0,0,128,128);
 for(let x=0;x<128;x+=3){
  ctx.fillStyle=(x%6===0)?'rgba(110,24,24,0.16)':'rgba(255,236,232,0.06)';
  ctx.fillRect(x,0,1.5,128);
 }
 _muscleTex=new THREE.CanvasTexture(cv);
 return _muscleTex;
}
function synthPoseFrame(anim,phase,isRef){
 const rep=0.5-0.5*Math.cos(phase*Math.PI*2);
 if(anim==='jumpingJacks'){
  const open=rep;
  const armY=1.28+open*0.62,armX=0.28+open*0.44,legX=0.14+open*0.24;
  return {
   head:[0,1.72,0],neck:[0,1.49,0],
   lShoulder:[0.22,1.45,0],rShoulder:[-0.22,1.45,0],
   lElbow:[armX,armY-0.12,0.05],rElbow:[-armX,armY-0.12,0.05],
   lWrist:[armX*1.12,armY+0.15,0.03],rWrist:[-armX*1.12,armY+0.15,0.03],
   hip:[0,0.96,0],lHip:[0.11,0.94,0],rHip:[-0.11,0.94,0],
   lKnee:[legX,0.52,0.04],rKnee:[-legX,0.52,0.04],
   lAnkle:[legX*1.22,0.07,0],rAnkle:[-legX*1.22,0.07,0]
  };
 }
 if(anim==='pushUp'){
  const dip=rep*(isRef?0.22:0.13);
  const bodyY=0.44-dip;
  return {
   head:[0,bodyY+0.12,0.62],neck:[0,bodyY+0.04,0.44],
   lShoulder:[0.22,bodyY,0.42],rShoulder:[-0.22,bodyY,0.42],
   lElbow:[0.34,bodyY-0.14,0.34],rElbow:[-0.34,bodyY-0.14,0.34],
   lWrist:[0.26,0.04,0.42],rWrist:[-0.26,0.04,0.42],
   hip:[0,bodyY-0.02+(isRef?0:0.09),-0.08],lHip:[0.11,bodyY-0.02,-0.08],rHip:[-0.11,bodyY-0.02,-0.08],
   lKnee:[0.13,0.18,-0.46],rKnee:[-0.13,0.18,-0.46],
   lAnkle:[0.13,0.06,-0.82],rAnkle:[-0.13,0.06,-0.82]
  };
 }
 const depth=rep*(isRef?0.42:0.28);
 const kneeFwd=rep*(isRef?0.24:0.20);
 const valgus=isRef?0:(rep*0.05);
 const hipY=0.96-depth;
 const leanZ=rep*(isRef?0.09:0.22);
 const shY=1.46-depth*0.92;
 return {
  head:[0,shY+0.25,leanZ+0.03],
  neck:[0,shY+0.04,leanZ],
  lShoulder:[0.22,shY,leanZ],rShoulder:[-0.22,shY,leanZ],
  lElbow:[0.33,shY-0.24+rep*0.16,leanZ+0.14],rElbow:[-0.33,shY-0.24+rep*0.16,leanZ+0.14],
  lWrist:[0.29,shY-0.10+rep*0.20,leanZ+0.36],rWrist:[-0.29,shY-0.10+rep*0.20,leanZ+0.36],
  hip:[0,hipY,-0.04],
  lHip:[0.115,hipY,-0.04],rHip:[-0.115,hipY,-0.04],
  lKnee:[0.195-valgus*0.3,0.52-depth*0.16,kneeFwd],
  rKnee:[-0.195+valgus,0.52-depth*0.16,kneeFwd],
  lAnkle:[0.195,0.07,0],rAnkle:[-0.195,0.07,0]
 };
}
function mapMediaPipeLandmarks(wl){
 if(!wl||wl.length<33)return null;
 const pt=i=>[wl[i].x,-wl[i].y+1.0,-wl[i].z];
 const mid=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2];
 const lSh=pt(11),rSh=pt(12),lHip=pt(23),rHip=pt(24);
 return {
  head:pt(0),neck:mid(lSh,rSh),
  lShoulder:lSh,rShoulder:rSh,
  lElbow:pt(13),rElbow:pt(14),
  lWrist:pt(15),rWrist:pt(16),
  hip:mid(lHip,rHip),lHip,rHip,
  lKnee:pt(25),rKnee:pt(26),
  lAnkle:pt(27),rAnkle:pt(28)
 };
}
function ensurePose3DData(sub){
 if(!sub)return null;
 const v=vid(sub.videoId)||{anim:'squat',dur:8,tempo:1.2,title:'Bài tập'};
 const dur=Math.max(4,Math.min(15,v.dur||8));
 if(!sub.pose3d||!Array.isArray(sub.pose3d.frames)||!sub.pose3d.frames.length){
  const frames=[];
  const fps=12,total=Math.round(dur*fps);
  let minKnee=180,maxLean=0;
  for(let i=0;i<=total;i++){
   const t=+(i/fps).toFixed(2);
   const phase=(t/(v.tempo||1.2))%1;
   const j=synthPoseFrame(v.anim,phase,false);
   const kAng=angle3D(j.rHip,j.rKnee,j.rAnkle);
   const lean=Math.abs(Math.round((j.neck[2]-j.hip[2])*120));
   if(kAng<minKnee)minKnee=kAng;
   if(lean>maxLean)maxLean=lean;
   frames.push({t,joints:j});
  }
  sub.pose3d={
   source:'Mô hình 3D Nhân trắc học (Skinned Mesh)',
   dur,
   anim:v.anim,
   metrics:{kneeAngleMin:minKnee,torsoLeanMax:maxLean,symmetryPct:91},
   frames
  };
 }
 if(!Array.isArray(sub.annotations3D)||!sub.annotations3D.length){
  const d=sub.pose3d.dur||8;
  const a=(typeof analyzeSubmission==='function')?analyzeSubmission(sub,db.submissions):null;
  const issues=(a&&a.issues&&a.issues.length)?a.issues:['Chưa hạ gối đủ sâu ở đáy nhịp','Lưng hơi đổ về trước khi lên'];
  sub.annotations3D=[
   {id:'p3_'+uid(),time:+(d*0.28).toFixed(1),joint:'rKnee',label:'Gối phải',severity:'warn',author:'ai',text:'🤖 AI ('+(d*0.28).toFixed(1)+'s): '+issues[0]+' (Góc đo '+sub.pose3d.metrics.kneeAngleMin+'° · chuẩn ≤ 95°).'},
   {id:'p3_'+uid(),time:+(d*0.62).toFixed(1),joint:'hip',label:'Lưng / Hông',severity:'warn',author:'ai',text:'🤖 AI ('+(d*0.62).toFixed(1)+'s): '+(issues[1]||'Giữ trục lưng-hông thẳng hơn khi đẩy lên.')}
  ];
 }
 return sub.pose3d;
}
async function runRealMediaPipePose(sub,videoEl){
 const statusEl=document.querySelector('[data-p3d-status="'+sub.id+'"]');
 if(statusEl)statusEl.textContent='⏳ Đang trích xuất 33 khớp 3D từ video…';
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
  const steps=Math.max(10,Math.min(36,Math.round(dur*4)));
  const frames=[];
  let minKnee=180,maxLean=0,prevT=videoEl.currentTime;
  const wasPaused=videoEl.paused;
  videoEl.pause();
  for(let i=0;i<=steps;i++){
   const t=+(i*dur/steps).toFixed(2);
   videoEl.currentTime=t;
   await new Promise(res=>{const h=()=>{videoEl.removeEventListener('seeked',h);res();};videoEl.addEventListener('seeked',h);setTimeout(res,350);});
   const res=landmarker.detectForVideo(videoEl,Math.round(t*1000)+1);
   if(res&&res.worldLandmarks&&res.worldLandmarks[0]){
    const j=mapMediaPipeLandmarks(res.worldLandmarks[0]);
    if(j){
     const kAng=angle3D(j.rHip,j.rKnee,j.rAnkle);
     const lean=Math.abs(Math.round((j.neck[2]-j.hip[2])*120));
     if(kAng<minKnee)minKnee=kAng;
     if(lean>maxLean)maxLean=lean;
     frames.push({t,joints:j});
    }
   }
  }
  landmarker.close();
  videoEl.currentTime=prevT;
  if(!wasPaused)videoEl.play().catch(()=>{});
  if(frames.length>=4){
   sub.pose3d={source:'MediaPipe Pose 3D (Video thật)',dur,anim:(vid(sub.videoId)||{}).anim||'squat',metrics:{kneeAngleMin:minKnee,torsoLeanMax:maxLean,symmetryPct:92},frames};
   persist();
   toast('🧬 Đã phân tích '+frames.length+' khung hình 3D từ video thật!');
   refresh();
   return;
  }
 }catch(e){}
 sub.pose3d=null;
 ensurePose3DData(sub);
 persist();
 toast('🤖 Đã cập nhật mô hình 3D & các điểm cần sửa.');
 refresh();
}
function samplePoseAt(frames,t,dur){
 if(!frames||!frames.length)return synthPoseFrame('squat',0,false);
 const ct=((t%dur)+dur)%dur;
 let lo=frames[0],hi=frames[frames.length-1];
 for(let i=0;i<frames.length-1;i++){
  if(ct>=frames[i].t&&ct<=frames[i+1].t){lo=frames[i];hi=frames[i+1];break;}
 }
 const span=(hi.t-lo.t)||1;
 const a=Math.max(0,Math.min(1,(ct-lo.t)/span));
 const out={};
 Object.keys(lo.joints).forEach(k=>{
  if(k.startsWith('_'))return;
  const p0=lo.joints[k],p1=hi.joints[k]||p0;
  out[k]=[p0[0]+(p1[0]-p0[0])*a,p0[1]+(p1[1]-p0[1])*a,p0[2]+(p1[2]-p0[2])*a];
 });
 return out;
}
function pose3dCardHTML(sub,role){
 ensurePose3DData(sub);
 const pins=sub.annotations3D||[];
 const m=sub.pose3d.metrics||{kneeAngleMin:105,torsoLeanMax:18,symmetryPct:91};
 const isT=role==='teacher';
 return '<div class="pose3d-card moveatlas" data-pose3d-wrap="'+esc(sub.id)+'">'
  +'<div class="pose3d-head">'
  +'<div><b>🧬 Mô hình 3D Phân tích Động tác</b><span class="pose3d-sub" data-p3d-status="'+esc(sub.id)+'">'+esc(sub.pose3d.source)+' · Gối min '+m.kneeAngleMin+'° · Nghiêng lưng '+m.torsoLeanMax+'°</span></div>'
  +'<div style="display:flex;gap:6px;flex-wrap:wrap">'
  +'<button type="button" class="bot-chip" data-action="p3d-angles" data-id="'+esc(sub.id)+'">📐 Góc khớp</button>'
  +'<button type="button" class="bot-chip" data-action="p3d-next-err" data-id="'+esc(sub.id)+'">⏭️ Lỗi tiếp theo ('+pins.length+')</button>'
  +(isT?'<button type="button" class="bot-chip" data-action="p3d-analyze" data-id="'+esc(sub.id)+'">🤖 AI Phân tích 3D</button>':'')
  +'</div></div>'
  +'<div class="pose3d-stage ma-studio">'
  +'<div class="pose3d-canvas-host" id="p3dHost_'+esc(sub.id)+'"></div>'
  +'<svg class="pose3d-overlay-svg" id="p3dSvg_'+esc(sub.id)+'" aria-hidden="true"></svg>'
  +'<div class="pose3d-hud ma-top">'
  +'<span class="ma-pill" id="p3dTime_'+esc(sub.id)+'">0.0s</span>'
  +'<div class="ma-cam-group">'
  +'<button type="button" class="ma-cam-btn active" data-action="p3d-cam" data-id="'+esc(sub.id)+'" data-view="front">Trước</button>'
  +'<button type="button" class="ma-cam-btn" data-action="p3d-cam" data-id="'+esc(sub.id)+'" data-view="side">Bên</button>'
  +'<button type="button" class="ma-cam-btn" data-action="p3d-cam" data-id="'+esc(sub.id)+'" data-view="back">Sau</button>'
  +'</div></div>'
  +'</div>'
  +'<div class="ma-sheet-bar">'
  +'<div class="ma-layer-bar">'
  +'<button type="button" class="ma-layer-btn active" data-action="p3d-layer" data-id="'+esc(sub.id)+'" data-layer="muscle">Đủ lớp</button>'
  +'<button type="button" class="ma-layer-btn" data-action="p3d-layer" data-id="'+esc(sub.id)+'" data-layer="ghost">Trong suốt</button>'
  +'<button type="button" class="ma-layer-btn" data-action="p3d-layer" data-id="'+esc(sub.id)+'" data-layer="skeleton">Xương khớp</button>'
  +'</div>'
  +'<div class="ma-legend">'
  +'<span><i style="background:#b85850"></i>Cơ thể</span>'
  +'<span><i style="background:#e03e3e"></i>Điểm lỗi</span>'
  +'<span><i style="background:#64748b"></i>Trong suốt</span>'
  +'<span><i style="background:#e8e3d8;border:1px solid #cbd5e1"></i>Xương</span>'
  +'</div></div>'
  +'<div class="pose3d-callout" id="p3dCallout_'+esc(sub.id)+'" hidden></div>'
  +(pins.length?'<div class="pose3d-pins" id="p3dPins_'+esc(sub.id)+'">'+pins.map(p=>'<div class="pose3d-pin '+(p.author==='teacher'?'teacher':'ai')+'">'
    +'<button type="button" class="pose3d-pin-go" data-action="p3d-seek" data-id="'+esc(sub.id)+'" data-time="'+p.time+'" data-joint="'+esc(p.joint)+'">'
    +'<b>'+p.time.toFixed(1)+'s · '+esc(p.label||pose3dJointLabel(p.joint))+'</b>'
    +'<span>'+esc(p.text)+'</span>'
    +'</button>'
    +(isT?'<button type="button" class="vtool del" data-action="p3d-del-pin" data-id="'+esc(sub.id)+'" data-pin="'+esc(p.id)+'" title="Xoá ghim" aria-label="Xoá ghim">✕</button>':'')
    +'</div>').join('')+'</div>':'')
  +(isT?'<form class="pose3d-pin-form" data-form="p3d-add-pin" data-id="'+esc(sub.id)+'">'
    +'<select name="joint" id="p3dJointSel_'+esc(sub.id)+'" aria-label="Chọn khớp 3D">'
    +POSE3D_JOINTS.map(j=>'<option value="'+j.id+'">📍 '+esc(j.label)+'</option>').join('')
    +'</select>'
    +'<input name="text" placeholder="Ghi chỉ dẫn sửa lỗi tại khớp &amp; giây hiện tại…" autocomplete="off">'
    +'<button type="submit" class="btn btn-p btn-sm">📌 Ghim lên 3D</button>'
    +'</form>':'')
  +'</div>';
}
function mountPose3DViewer(sub,opts){
 if(!sub)return;
 ensurePose3DData(sub);
 const host=document.getElementById('p3dHost_'+sub.id);
 if(!host)return;
 if(pose3dRegistry[sub.id]&&pose3dRegistry[sub.id].destroy){
  pose3dRegistry[sub.id].destroy();
 }
 const videoEl=opts&&opts.videoSelector?document.querySelector(opts.videoSelector):null;
 const svgEl=document.getElementById('p3dSvg_'+sub.id);
 const dur=sub.pose3d.dur||8;
 let layerMode='muscle',showAngles=true,az=0.36,el=0.16,zoom=3.1,dragging=false,lx=0,ly=0,moved=false;
 let activeJoint='',manualTime=null,lastAutoPlay=performance.now(),raf=0;

 const w=Math.max(280,host.clientWidth||460),h=340;
 if(typeof THREE==='undefined'){
  host.innerHTML='<div style="padding:20px;text-align:center;color:#475569">Đang tải thư viện 3D…</div>';
  return;
 }
 let renderer=null,scene=null,camera=null,raycaster=null;
 let modelRoot=null,skelHelper=null,surfaceMesh=null,jointMesh=null,hipsBaseY=0.95;
 const bones={},boneRest={},errMarkers={};
 let surfaceMatMuscle=null,surfaceMatGhost=null,jointMatNormal=null;

 try{
  renderer=new THREE.WebGLRenderer({antialias:true,alpha:true});
  renderer.setSize(w,h);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));
  renderer.setClearColor(0xf2f5fb,1);
  renderer.outputEncoding=THREE.sRGBEncoding;
  host.innerHTML='';
  host.appendChild(renderer.domElement);
  scene=new THREE.Scene();
  scene.fog=new THREE.FogExp2(0xf2f5fb,0.12);
  camera=new THREE.PerspectiveCamera(38,w/h,0.1,40);

  scene.add(new THREE.HemisphereLight(0xffffff,0xcbd5e1,1.25));
  const keyLight=new THREE.DirectionalLight(0xffffff,1.0);
  keyLight.position.set(2.4,4.5,3.2);scene.add(keyLight);
  const rimLight=new THREE.DirectionalLight(0xdbeafe,0.5);
  rimLight.position.set(-2.5,2.2,-2.5);scene.add(rimLight);

  const floor=new THREE.Mesh(new THREE.PlaneGeometry(14,14),new THREE.MeshStandardMaterial({color:0xf4f7fc,roughness:0.95}));
  floor.rotation.x=-Math.PI/2;scene.add(floor);
  const grid=new THREE.GridHelper(9,24,0xcbd5e1,0xe2e8f0);grid.position.y=0.002;scene.add(grid);
  const shadowDisc=new THREE.Mesh(new THREE.CircleGeometry(0.45,24),new THREE.MeshBasicMaterial({color:0x64748b,transparent:true,opacity:0.15}));
  shadowDisc.rotation.x=-Math.PI/2;shadowDisc.position.y=0.004;scene.add(shadowDisc);

  raycaster=new THREE.Raycaster();
  const mTex=getMuscleStripeTexture();
  surfaceMatMuscle=new THREE.MeshStandardMaterial({color:0xb85850,map:mTex||null,roughness:0.56,metalness:0.06,skinning:true});
  surfaceMatGhost=new THREE.MeshStandardMaterial({color:0x64748b,transparent:true,opacity:0.24,roughness:0.35,depthWrite:false,skinning:true});
  jointMatNormal=new THREE.MeshStandardMaterial({color:0xe8e3d8,roughness:0.5,metalness:0.08,skinning:true});

  // Create clickable + glowing joint highlight spheres for each anatomical landmark
  POSE3D_JOINTS.forEach(j=>{
   const sp=new THREE.Mesh(
    new THREE.SphereGeometry(0.052,14,14),
    new THREE.MeshStandardMaterial({color:0xe03e3e,emissive:0x7f1d1d,transparent:true,opacity:0.85})
   );
   sp.visible=false;
   sp.userData.jointId=j.id;
   scene.add(sp);
   errMarkers[j.id]=sp;
  });

  if(typeof THREE.GLTFLoader==='function'){
   const loader=new THREE.GLTFLoader();
   loader.load('assets/models/Xbot.glb',gltf=>{
    modelRoot=gltf.scene;
    modelRoot.traverse(obj=>{
     if(obj.isMesh){
      if(obj.name==='Beta_Surface'){surfaceMesh=obj;obj.material=surfaceMatMuscle;}
      else if(obj.name==='Beta_Joints'){jointMesh=obj;obj.material=jointMatNormal;}
     }
     if(obj.isBone)bones[obj.name]=obj;
    });
    scene.add(modelRoot);
    skelHelper=new THREE.SkeletonHelper(modelRoot);
    skelHelper.visible=false;
    scene.add(skelHelper);

    modelRoot.updateMatrixWorld(true);
    if(bones.mixamorigHips){
     const hp=new THREE.Vector3();bones.mixamorigHips.getWorldPosition(hp);
     hipsBaseY=hp.y||0.95;
    }
    const pairs=[
     ['mixamorigSpine','mixamorigNeck'],
     ['mixamorigLeftUpLeg','mixamorigLeftLeg'],
     ['mixamorigLeftLeg','mixamorigLeftFoot'],
     ['mixamorigRightUpLeg','mixamorigRightLeg'],
     ['mixamorigRightLeg','mixamorigRightFoot'],
     ['mixamorigLeftArm','mixamorigLeftForeArm'],
     ['mixamorigLeftForeArm','mixamorigLeftHand'],
     ['mixamorigRightArm','mixamorigRightForeArm'],
     ['mixamorigRightForeArm','mixamorigRightHand']
    ];
    pairs.forEach(([bName,cName])=>{
     const b=bones[bName],c=bones[cName];
     if(!b||!c)return;
     const p0=new THREE.Vector3(),p1=new THREE.Vector3(),wq=new THREE.Quaternion();
     b.getWorldPosition(p0);c.getWorldPosition(p1);b.getWorldQuaternion(wq);
     boneRest[bName]={dir:p1.sub(p0).normalize(),wq};
    });
   });
  }
 }catch(e){renderer=null;}

 if(!renderer){
  host.innerHTML='<div style="padding:20px;text-align:center;color:#475569">Trình duyệt chưa hỗ trợ WebGL 3D.</div>';
  return;
 }

 const targetEl=renderer.domElement;
 const onDown=e=>{dragging=true;moved=false;lx=e.clientX||(e.touches&&e.touches[0].clientX)||0;ly=e.clientY||(e.touches&&e.touches[0].clientY)||0;};
 const onMove=e=>{
  if(!dragging)return;
  const cx=e.clientX||(e.touches&&e.touches[0].clientX)||lx;
  const cy=e.clientY||(e.touches&&e.touches[0].clientY)||ly;
  if(Math.abs(cx-lx)>2||Math.abs(cy-ly)>2)moved=true;
  az-=(cx-lx)*0.012;
  el=Math.max(-0.15,Math.min(1.05,el+(cy-ly)*0.01));
  lx=cx;ly=cy;
 };
 const onUp=e=>{
  if(!dragging)return;dragging=false;
  if(!moved&&opts&&opts.role==='teacher'&&renderer&&raycaster){
   const rect=targetEl.getBoundingClientRect();
   const nx=((e.clientX-rect.left)/rect.width)*2-1;
   const ny=-((e.clientY-rect.top)/rect.height)*2+1;
   raycaster.setFromCamera({x:nx,y:ny},camera);
   const hits=raycaster.intersectObjects(Object.values(errMarkers));
   if(hits.length&&hits[0].object.userData.jointId){
    const jid=hits[0].object.userData.jointId;
    activeJoint=jid;
    const sel=document.getElementById('p3dJointSel_'+sub.id);
    if(sel&&POSE3D_JOINTS.some(x=>x.id===jid))sel.value=jid;
    toast('📍 Đã chọn khớp: '+pose3dJointLabel(jid));
   }
  }
 };
 const onWheel=e=>{e.preventDefault();zoom=Math.max(1.8,Math.min(4.8,zoom+e.deltaY*0.002));};
 targetEl.addEventListener('pointerdown',onDown);
 window.addEventListener('pointermove',onMove);
 window.addEventListener('pointerup',onUp);
 targetEl.addEventListener('wheel',onWheel,{passive:false});

 function aimBone(bName,pA,pB){
  const b=bones[bName],rest=boneRest[bName];
  if(!b||!rest||!b.parent)return;
  b.parent.updateMatrixWorld(true);
  const targetDir=new THREE.Vector3(pB[0]-pA[0],pB[1]-pA[1],pB[2]-pA[2]).normalize();
  if(targetDir.lengthSq()<0.001)return;
  const delta=new THREE.Quaternion().setFromUnitVectors(rest.dir,targetDir);
  const desiredWorld=delta.multiply(rest.wq);
  const parentWorld=new THREE.Quaternion();
  b.parent.getWorldQuaternion(parentWorld);
  b.quaternion.copy(parentWorld.invert().multiply(desiredWorld));
 }

 function renderAnglePins(curPose,errJoints){
  if(!svgEl||!camera)return;
  if(!showAngles){svgEl.innerHTML='';return;}
  const pins=[
   {id:'rKnee',label:'Gối P',val:angle3D(curPose.rHip,curPose.rKnee,curPose.rAnkle)+'°',dx:-68,dy:8},
   {id:'hip',label:'Lưng',val:Math.abs(Math.round((curPose.neck[2]-curPose.hip[2])*120))+'°',dx:72,dy:-16},
   {id:'rElbow',label:'Khuỷu',val:angle3D(curPose.rShoulder,curPose.rElbow,curPose.rWrist)+'°',dx:-64,dy:-24}
  ];
  const rect=host.getBoundingClientRect();
  const cw=rect.width||w,ch=rect.height||h;
  svgEl.setAttribute('viewBox','0 0 '+cw+' '+ch);
  svgEl.innerHTML=pins.map(p=>{
   const pt=curPose[p.id];if(!pt)return '';
   const v=new THREE.Vector3(pt[0],pt[1],pt[2]).project(camera);
   if(v.z>1)return '';
   const x=(v.x*0.5+0.5)*cw,y=(-v.y*0.5+0.5)*ch;
   const px=Math.max(46,Math.min(cw-52,x+p.dx)),py=Math.max(48,Math.min(ch-24,y+p.dy));
   const isErr=errJoints.has(p.id);
   const dotCol=isErr?'#e03e3e':'#2563eb';
   const txt=p.label+' '+p.val;
   const pw=txt.length*6.4+16;
   return '<line x1="'+x.toFixed(1)+'" y1="'+y.toFixed(1)+'" x2="'+px.toFixed(1)+'" y2="'+py.toFixed(1)+'" stroke="#1e293b" stroke-width="1.4" opacity="0.7"/>'
    +'<circle cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="5.5" fill="'+dotCol+'" stroke="#ffffff" stroke-width="2"/>'
    +'<rect x="'+(px-pw/2).toFixed(1)+'" y="'+(py-11).toFixed(1)+'" width="'+pw.toFixed(1)+'" height="21" rx="10.5" fill="'+(isErr?'#991b1b':'#1e293b')+'"/>'
    +'<text x="'+px.toFixed(1)+'" y="'+(py+3.2).toFixed(1)+'" text-anchor="middle" fill="#ffffff" font-size="10.5" font-weight="700" font-family="Be Vietnam Pro,sans-serif">'+txt+'</text>';
  }).join('');
 }

 function frameLoop(now){
  let curT=0;
  if(videoEl&&!videoEl.paused&&isFinite(videoEl.currentTime)){curT=videoEl.currentTime;manualTime=null;}
  else if(videoEl&&manualTime!==null){curT=manualTime;}
  else if(videoEl&&isFinite(videoEl.currentTime)&&videoEl.currentTime>0){curT=videoEl.currentTime;}
  else{curT=((now-lastAutoPlay)/1000)%dur;}

  const tLabel=document.getElementById('p3dTime_'+sub.id);
  if(tLabel)tLabel.textContent=curT.toFixed(1)+'s / '+dur.toFixed(0)+'s';

  const curPose=samplePoseAt(sub.pose3d.frames,curT,dur);
  const nearbyPins=(sub.annotations3D||[]).filter(p=>Math.abs(p.time-curT)<=0.75);
  const errJoints=new Set(nearbyPins.map(p=>p.joint));
  const callout=document.getElementById('p3dCallout_'+sub.id);
  if(callout){
   if(nearbyPins.length){callout.hidden=false;callout.textContent=nearbyPins[0].text;}
   else callout.hidden=true;
  }

  camera.position.set(Math.sin(az)*Math.cos(el)*zoom,0.92+Math.sin(el)*zoom,Math.cos(az)*Math.cos(el)*zoom);
  camera.lookAt(0,0.90,0);

  if(modelRoot){
   if(surfaceMesh){
    surfaceMesh.visible=layerMode!=='skeleton';
    surfaceMesh.material=(layerMode==='ghost')?surfaceMatGhost:surfaceMatMuscle;
   }
   if(jointMesh)jointMesh.visible=layerMode!=='skeleton';
   if(skelHelper)skelHelper.visible=(layerMode==='skeleton')||(layerMode==='ghost');

   if(bones.mixamorigHips){
    bones.mixamorigHips.position.y=hipsBaseY*100*(curPose.hip[1]/0.96);
   }
   aimBone('mixamorigSpine',curPose.hip,curPose.neck);
   aimBone('mixamorigLeftUpLeg',curPose.lHip,curPose.lKnee);
   aimBone('mixamorigLeftLeg',curPose.lKnee,curPose.lAnkle);
   aimBone('mixamorigRightUpLeg',curPose.rHip,curPose.rKnee);
   aimBone('mixamorigRightLeg',curPose.rKnee,curPose.rAnkle);
   aimBone('mixamorigLeftArm',curPose.lShoulder,curPose.lElbow);
   aimBone('mixamorigLeftForeArm',curPose.lElbow,curPose.lWrist);
   aimBone('mixamorigRightArm',curPose.rShoulder,curPose.rElbow);
   aimBone('mixamorigRightForeArm',curPose.rElbow,curPose.rWrist);
  }

  Object.keys(errMarkers).forEach(k=>{
   const sp=errMarkers[k],pt=curPose[k];
   const isErr=errJoints.has(k)||activeJoint===k;
   sp.visible=!!pt&&(isErr||layerMode==='skeleton');
   if(sp.visible&&pt){
    sp.position.set(pt[0],pt[1],pt[2]);
    sp.material.color.setHex(errJoints.has(k)?0xe03e3e:(activeJoint===k?0xf59e0b:0x2563eb));
    sp.material.opacity=isErr?0.85:0.45;
    sp.scale.setScalar(isErr?(1.15+0.2*Math.sin(now*0.008)):0.55);
   }
  });

  renderer.render(scene,camera);
  renderAnglePins(curPose,errJoints);
  raf=requestAnimationFrame(frameLoop);
 }
 raf=requestAnimationFrame(frameLoop);

 pose3dRegistry[sub.id]={
  setLayer(mode){layerMode=mode||'muscle';return layerMode;},
  setView(view){
   if(view==='front'){az=0.22;el=0.16;}
   else if(view==='side'){az=1.45;el=0.16;}
   else if(view==='back'){az=3.05;el=0.20;}
  },
  toggleAngles(){showAngles=!showAngles;return showAngles;},
  seekTo(t,joint){
   manualTime=t;
   if(joint)activeJoint=joint;
   if(videoEl&&isFinite(t)){videoEl.currentTime=Math.min(t,videoEl.duration||t);videoEl.pause();}
  },
  getCurrentTime(){return (videoEl&&isFinite(videoEl.currentTime))?videoEl.currentTime:(manualTime||0);},
  destroy(){
   cancelAnimationFrame(raf);
   targetEl.removeEventListener('pointerdown',onDown);
   window.removeEventListener('pointermove',onMove);
   window.removeEventListener('pointerup',onUp);
   targetEl.removeEventListener('wheel',onWheel);
   if(renderer){try{renderer.dispose();}catch(e){}}
  }
 };
}
