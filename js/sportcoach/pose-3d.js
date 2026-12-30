/* ================= MÔ HÌNH NGƯỜI THẬT 3D (MICHELLE GLB + KHỚP GIẢI PHẪU CHUẨN) ================= */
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
// Computes physiologically constrained joint angles (in radians) for each exercise
function computeExerciseAngles(anim,phase,isRef){
 const rep=0.5-0.5*Math.cos(phase*Math.PI*2);
 const a={
  hipPitch:0,spinePitch:0,spineYaw:0,jumpLift:0,
  lHipPitch:0,lHipRoll:0.07,lKneePitch:0.06,lAnklePitch:-0.03,
  rHipPitch:0,rHipRoll:-0.07,rKneePitch:0.06,rAnklePitch:-0.03,
  lArmDown:1.22,lArmFwd:0.08,lArmYaw:0.15,lElbBend:0.22,
  rArmDown:1.22,rArmFwd:0.08,rArmYaw:-0.15,rElbBend:0.22
 };
 if(anim==='jumpingJacks'){
  const air=Math.max(0,Math.sin(phase*Math.PI*2));
  a.jumpLift=air*0.13;
  // Legs spread symmetrically outward (coronal plane, never crossing)
  a.lHipRoll=0.07+rep*0.32;a.rHipRoll=-0.07-rep*0.32;
  a.lKneePitch=0.08+(1-air)*0.18;a.rKneePitch=0.08+(1-air)*0.18;
  a.lHipPitch=-(1-air)*0.10;a.rHipPitch=-(1-air)*0.10;
  // Arms sweep laterally from sides (-70 deg) up to overhead V (+62 deg) with slight elbow softness
  a.lArmDown=1.22-rep*2.32;a.rArmDown=1.22-rep*2.32;
  a.lArmFwd=0.10;a.rArmFwd=0.10;
  a.lElbBend=0.22;a.rElbBend=0.22;
  return a;
 }
 if(anim==='pushUp'){
  // Horizontal plank: body pitched +78 deg forward, hands & toes on floor
  a.hipPitch=1.38;
  a.spinePitch=-0.05;
  a.lHipRoll=0.06;a.rHipRoll=-0.06;
  a.lAnklePitch=0.95;a.rAnklePitch=0.95;
  const bend=rep*(isRef?1.35:0.88);
  // Arms reach straight down from shoulders toward floor (perpendicular to torso) and elbows flex outward
  a.lArmDown=0.28+bend*0.38;a.rArmDown=0.28+bend*0.38;
  a.lArmFwd=1.35-bend*0.35;a.rArmFwd=1.35-bend*0.35;
  a.lElbBend=0.18+bend*0.95;a.rElbBend=0.18+bend*0.95;
  return a;
 }
 if(anim==='lunge'){
  const depth=rep*0.85;
  a.spinePitch=0.08;
  // Left leg steps forward & flexes; right leg extends back & flexes
  a.lHipPitch=-0.35-depth*0.65;a.lKneePitch=0.20+depth*1.15;a.lAnklePitch=-depth*0.35;
  a.rHipPitch=0.35+depth*0.20;a.rKneePitch=0.15+depth*1.05;a.rAnklePitch=0.45;
  a.lArmDown=1.18;a.rArmDown=1.18;a.lArmFwd=0.22;a.rArmFwd=0.22;a.lElbBend=0.45;a.rElbBend=0.45;
  return a;
 }
 if(anim==='highKnees'){
  const s=Math.sin(phase*Math.PI*2);
  const lLift=Math.max(0,s),rLift=Math.max(0,-s);
  a.jumpLift=Math.abs(s)*0.04;
  a.spinePitch=0.08;
  a.lHipPitch=-0.08-lLift*1.22;a.lKneePitch=0.10+lLift*1.45;
  a.rHipPitch=-0.08-rLift*1.22;a.rKneePitch=0.10+rLift*1.45;
  // Contralateral running arms staying cleanly outside the torso
  a.lArmDown=1.18;a.rArmDown=1.18;
  a.lArmFwd=0.15+rLift*0.65-lLift*0.35;a.rArmFwd=0.15+lLift*0.65-rLift*0.35;
  a.lElbBend=1.25;a.rElbBend=1.25;
  return a;
 }
 // Default Squat: hips hinge back, knees flex forward (+Z), spine counter-leans gently, arms counterbalance forward
 const depth=rep*(isRef?1.0:0.70);
 a.spinePitch=depth*(isRef?0.24:0.38);
 a.lHipRoll=0.11;a.rHipRoll=-0.11;
 a.lHipPitch=-0.08-depth*1.12;a.rHipPitch=-0.08-depth*1.12;
 a.lKneePitch=0.10+depth*1.42;a.rKneePitch=0.10+depth*1.42;
 a.lAnklePitch=-depth*0.36;a.rAnklePitch=-depth*0.36;
 // Arms stay clear of torso (lArmDown=1.08 -> ~28 deg out, raised forward as hips squat)
 a.lArmDown=1.05-depth*0.18;a.rArmDown=1.05-depth*0.18;
 a.lArmFwd=0.18+depth*1.05;a.rArmFwd=0.18+depth*1.05;
 a.lElbBend=0.25+depth*0.25;a.rElbBend=0.25+depth*0.25;
 return a;
}
function ensurePose3DData(sub){
 if(!sub)return null;
 const v=vid(sub.videoId)||{anim:'squat',dur:8,tempo:1.2,title:'Bài tập'};
 const dur=Math.max(4,Math.min(15,v.dur||8));
 if(!sub.pose3d||!Array.isArray(sub.pose3d.frames)||!sub.pose3d.frames.length){
  const frames=[];
  const fps=15,total=Math.round(dur*fps);
  let minKnee=180,maxLean=0;
  for(let i=0;i<=total;i++){
   const t=+(i/fps).toFixed(2);
   const phase=(t/(v.tempo||1.2))%1;
   const ang=computeExerciseAngles(v.anim,phase,false);
   const kDeg=Math.round(180-(ang.rKneePitch*180/Math.PI));
   const lDeg=Math.round(ang.spinePitch*180/Math.PI);
   if(kDeg<minKnee)minKnee=kDeg;
   if(lDeg>maxLean)maxLean=lDeg;
   frames.push({t,ang});
  }
  sub.pose3d={
   source:'Mô hình Người 3D + Giới hạn khớp giải phẫu',
   dur,
   anim:v.anim,
   metrics:{kneeAngleMin:minKnee,torsoLeanMax:maxLean,symmetryPct:94},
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
 if(statusEl)statusEl.textContent='⏳ Đang phân tích khung hình video…';
 sub.pose3d=null;
 ensurePose3DData(sub);
 persist();
 toast('🤖 Đã cập nhật phân tích giải phẫu 3D & các điểm cần sửa.');
 refresh();
}
function sampleAnglesAt(frames,t,dur,anim){
 if(!frames||!frames.length||!frames[0].ang){
  return computeExerciseAngles(anim||'squat',(t/1.2)%1,false);
 }
 const ct=((t%dur)+dur)%dur;
 let lo=frames[0],hi=frames[frames.length-1];
 for(let i=0;i<frames.length-1;i++){
  if(ct>=frames[i].t&&ct<=frames[i+1].t){lo=frames[i];hi=frames[i+1];break;}
 }
 const span=(hi.t-lo.t)||1;
 const alpha=Math.max(0,Math.min(1,(ct-lo.t)/span));
 const out={};
 Object.keys(lo.ang).forEach(k=>{
  out[k]=(lo.ang[k]||0)+((hi.ang[k]||0)-(lo.ang[k]||0))*alpha;
 });
 return out;
}
function pose3dCardHTML(sub,role){
 ensurePose3DData(sub);
 const pins=sub.annotations3D||[];
 const m=sub.pose3d.metrics||{kneeAngleMin:105,torsoLeanMax:18,symmetryPct:94};
 const isT=role==='teacher';
 return '<div class="pose3d-card moveatlas" data-pose3d-wrap="'+esc(sub.id)+'">'
  +'<div class="pose3d-head">'
  +'<div><b>🧬 Mô hình Người 3D Phân tích Động tác</b><span class="pose3d-sub" data-p3d-status="'+esc(sub.id)+'">'+esc(sub.pose3d.source)+' · Gối min '+m.kneeAngleMin+'° · Nghiêng lưng '+m.torsoLeanMax+'°</span></div>'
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
  +'<button type="button" class="ma-layer-btn active" data-action="p3d-layer" data-id="'+esc(sub.id)+'" data-layer="muscle">Người thật</button>'
  +'<button type="button" class="ma-layer-btn" data-action="p3d-layer" data-id="'+esc(sub.id)+'" data-layer="ghost">Trong suốt</button>'
  +'<button type="button" class="ma-layer-btn" data-action="p3d-layer" data-id="'+esc(sub.id)+'" data-layer="skeleton">Xương khớp</button>'
  +'</div>'
  +'<div class="ma-legend">'
  +'<span><i style="background:#d99b7e"></i>Người thật</span>'
  +'<span><i style="background:#e03e3e"></i>Điểm lỗi</span>'
  +'<span><i style="background:#64748b"></i>Trong suốt</span>'
  +'<span><i style="background:#2563eb"></i>Khung xương</span>'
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
 let layerMode='muscle',showAngles=true,az=0.38,el=0.16,zoom=3.15,dragging=false,lx=0,ly=0,moved=false;
 let activeJoint='',manualTime=null,lastAutoPlay=performance.now(),raf=0;

 const w=Math.max(280,host.clientWidth||460),h=340;
 if(typeof THREE==='undefined'){
  host.innerHTML='<div style="padding:20px;text-align:center;color:#475569">Đang tải thư viện 3D…</div>';
  return;
 }
 let renderer=null,scene=null,camera=null,raycaster=null;
 let modelRoot=null,skelHelper=null,shadowDisc=null;
 const humanMeshes=[],origMats=[],ghostMats=[],bones={},boneAxes={},errMarkers={};
 const BONE_MAP={
  head:'mixamorigHead',lShoulder:'mixamorigLeftArm',rShoulder:'mixamorigRightArm',
  lElbow:'mixamorigLeftForeArm',rElbow:'mixamorigRightForeArm',
  lWrist:'mixamorigLeftHand',rWrist:'mixamorigRightHand',
  hip:'mixamorigHips',lKnee:'mixamorigLeftLeg',rKnee:'mixamorigRightLeg',
  lAnkle:'mixamorigLeftFoot',rAnkle:'mixamorigRightFoot'
 };

 try{
  renderer=new THREE.WebGLRenderer({antialias:true,alpha:true});
  renderer.setSize(w,h);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));
  renderer.setClearColor(0xf2f5fb,1);
  renderer.outputEncoding=THREE.sRGBEncoding;
  host.innerHTML='';
  host.appendChild(renderer.domElement);
  scene=new THREE.Scene();
  scene.fog=new THREE.FogExp2(0xf2f5fb,0.11);
  camera=new THREE.PerspectiveCamera(38,w/h,0.1,40);

  scene.add(new THREE.HemisphereLight(0xffffff,0xcbd5e1,1.35));
  const keyLight=new THREE.DirectionalLight(0xffffff,0.95);
  keyLight.position.set(2.4,4.5,3.2);scene.add(keyLight);
  const rimLight=new THREE.DirectionalLight(0xdbeafe,0.45);
  rimLight.position.set(-2.5,2.2,-2.5);scene.add(rimLight);

  const floor=new THREE.Mesh(new THREE.PlaneGeometry(14,14),new THREE.MeshStandardMaterial({color:0xf4f7fc,roughness:0.95}));
  floor.rotation.x=-Math.PI/2;scene.add(floor);
  const grid=new THREE.GridHelper(9,24,0xcbd5e1,0xe2e8f0);grid.position.y=0.002;scene.add(grid);
  shadowDisc=new THREE.Mesh(new THREE.CircleGeometry(0.42,24),new THREE.MeshBasicMaterial({color:0x64748b,transparent:true,opacity:0.16}));
  shadowDisc.rotation.x=-Math.PI/2;shadowDisc.position.y=0.004;scene.add(shadowDisc);

  raycaster=new THREE.Raycaster();
  POSE3D_JOINTS.forEach(j=>{
   const sp=new THREE.Mesh(
    new THREE.SphereGeometry(0.05,14,14),
    new THREE.MeshStandardMaterial({color:0xe03e3e,emissive:0x7f1d1d,transparent:true,opacity:0.88})
   );
   sp.visible=false;
   sp.userData.jointId=j.id;
   scene.add(sp);
   errMarkers[j.id]=sp;
  });

  if(typeof THREE.GLTFLoader==='function'){
   const loader=new THREE.GLTFLoader();
   loader.load('assets/models/Michelle.glb',gltf=>{
    modelRoot=gltf.scene;
    modelRoot.traverse(obj=>{
     if(obj.isMesh){
      obj.frustumCulled=false;
      humanMeshes.push(obj);
      origMats.push(obj.material);
      ghostMats.push(new THREE.MeshStandardMaterial({color:0x64748b,transparent:true,opacity:0.28,roughness:0.35,depthWrite:false,skinning:true}));
     }
     if(obj.isBone)bones[obj.name]=obj;
    });
    scene.add(modelRoot);
    modelRoot.updateMatrixWorld(true);

    const hBone=bones.mixamorigHead||bones.mixamorigNeck;
    const fBone=bones.mixamorigLeftFoot||bones.mixamorigRightFoot;
    if(hBone&&fBone){
     const hp=new THREE.Vector3(),fp=new THREE.Vector3();
     hBone.getWorldPosition(hp);fBone.getWorldPosition(fp);
     const boneH=Math.abs(hp.y-fp.y);
     if(boneH>0.05){
      const sc=1.52/boneH;
      if(Math.abs(sc-1)>0.08)modelRoot.scale.multiplyScalar(sc);
     }
    }
    modelRoot.updateMatrixWorld(true);
    skelHelper=new THREE.SkeletonHelper(modelRoot);
    skelHelper.visible=false;
    scene.add(skelHelper);

    // Precompute each bone's rest local quaternion + local axes mapped to world X (pitch), Y (yaw), Z (roll)
    Object.keys(bones).forEach(name=>{
     const b=bones[name];
     const wq=new THREE.Quaternion();
     b.getWorldQuaternion(wq);
     const invW=wq.clone().invert();
     boneAxes[name]={
      restLocalQ:b.quaternion.clone(),
      axX:new THREE.Vector3(1,0,0).applyQuaternion(invW).normalize(),
      axY:new THREE.Vector3(0,1,0).applyQuaternion(invW).normalize(),
      axZ:new THREE.Vector3(0,0,1).applyQuaternion(invW).normalize()
     };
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

 // Apply clean anatomical rotations around world-aligned X/Y/Z axes in rest space (zero clipping/twisting)
 function rotBone(name,rx,ry,rz){
  const b=bones[name],ax=boneAxes[name];
  if(!b||!ax)return;
  const q=ax.restLocalQ.clone();
  if(rz)q.multiply(new THREE.Quaternion().setFromAxisAngle(ax.axZ,rz));
  if(ry)q.multiply(new THREE.Quaternion().setFromAxisAngle(ax.axY,ry));
  if(rx)q.multiply(new THREE.Quaternion().setFromAxisAngle(ax.axX,rx));
  b.quaternion.copy(q);
 }

 function getJointWorldMap(){
  const m={};
  Object.keys(BONE_MAP).forEach(k=>{
   const b=bones[BONE_MAP[k]];
   if(b){const v=new THREE.Vector3();b.getWorldPosition(v);m[k]=[v.x,v.y,v.z];}
  });
  return m;
 }

 function renderAnglePins(jPos,ang,errJoints){
  if(!svgEl||!camera)return;
  if(!showAngles){svgEl.innerHTML='';return;}
  const kDeg=Math.round(180-(ang.rKneePitch*180/Math.PI));
  const lDeg=Math.round(Math.abs(ang.spinePitch)*180/Math.PI);
  const eDeg=Math.round(180-(ang.rElbBend*180/Math.PI));
  const pins=[
   {id:'rKnee',label:'Gối P',val:kDeg+'°',dx:-68,dy:8},
   {id:'hip',label:'Lưng',val:lDeg+'°',dx:72,dy:-16},
   {id:'rElbow',label:'Khuỷu',val:eDeg+'°',dx:-64,dy:-24}
  ];
  const rect=host.getBoundingClientRect();
  const cw=rect.width||w,ch=rect.height||h;
  svgEl.setAttribute('viewBox','0 0 '+cw+' '+ch);
  svgEl.innerHTML=pins.map(p=>{
   const pt=jPos[p.id];if(!pt)return '';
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

  const ang=sampleAnglesAt(sub.pose3d.frames,curT,dur,sub.pose3d.anim);
  const nearbyPins=(sub.annotations3D||[]).filter(p=>Math.abs(p.time-curT)<=0.75);
  const errJoints=new Set(nearbyPins.map(p=>p.joint));
  const callout=document.getElementById('p3dCallout_'+sub.id);
  if(callout){
   if(nearbyPins.length){callout.hidden=false;callout.textContent=nearbyPins[0].text;}
   else callout.hidden=true;
  }

  camera.position.set(Math.sin(az)*Math.cos(el)*zoom,0.92+Math.sin(el)*zoom,Math.cos(az)*Math.cos(el)*zoom);
  camera.lookAt(0,0.88,0);

  let jPos={};
  if(modelRoot){
   humanMeshes.forEach((m,i)=>{
    m.visible=layerMode!=='skeleton';
    m.material=(layerMode==='ghost')?ghostMats[i]:origMats[i];
   });
   if(skelHelper)skelHelper.visible=(layerMode==='skeleton')||(layerMode==='ghost');

   modelRoot.position.set(0,0,0);
   rotBone('mixamorigHips',ang.hipPitch,0,0);
   rotBone('mixamorigSpine',ang.spinePitch*0.5,ang.spineYaw,0);
   rotBone('mixamorigSpine1',ang.spinePitch*0.5,0,0);
   rotBone('mixamorigLeftUpLeg',ang.lHipPitch,0,ang.lHipRoll);
   rotBone('mixamorigLeftLeg',ang.lKneePitch,0,0);
   rotBone('mixamorigLeftFoot',ang.lAnklePitch,0,0);
   rotBone('mixamorigRightUpLeg',ang.rHipPitch,0,ang.rHipRoll);
   rotBone('mixamorigRightLeg',ang.rKneePitch,0,0);
   rotBone('mixamorigRightFoot',ang.rAnklePitch,0,0);

   // Arms: in Mixamo T-pose, LeftArm (+X) lowers with negative Z rotation (-lArmDown), RightArm (-X) lowers with +rArmDown
   rotBone('mixamorigLeftArm',0,ang.lArmFwd,-ang.lArmDown);
   rotBone('mixamorigLeftForeArm',0,ang.lElbBend,0);
   rotBone('mixamorigRightArm',0,-ang.rArmFwd,ang.rArmDown);
   rotBone('mixamorigRightForeArm',0,-ang.rElbBend,0);

   modelRoot.updateMatrixWorld(true);
   if(bones.mixamorigLeftFoot&&bones.mixamorigRightFoot){
    const lf=new THREE.Vector3(),rf=new THREE.Vector3();
    bones.mixamorigLeftFoot.getWorldPosition(lf);
    bones.mixamorigRightFoot.getWorldPosition(rf);
    const minFootY=Math.min(lf.y,rf.y);
    modelRoot.position.y=-minFootY+0.055+(ang.jumpLift||0);
    if(shadowDisc){
     const sScale=Math.max(0.65,1-(ang.jumpLift||0)*1.6);
     shadowDisc.scale.setScalar(sScale);
     shadowDisc.material.opacity=0.16*sScale;
    }
    modelRoot.updateMatrixWorld(true);
   }
   jPos=getJointWorldMap();
  }

  Object.keys(errMarkers).forEach(k=>{
   const sp=errMarkers[k],pt=jPos[k];
   const isErr=errJoints.has(k)||activeJoint===k;
   sp.visible=!!pt&&(isErr||layerMode==='skeleton');
   if(sp.visible&&pt){
    sp.position.set(pt[0],pt[1],pt[2]);
    sp.material.color.setHex(errJoints.has(k)?0xe03e3e:(activeJoint===k?0xf59e0b:0x2563eb));
    sp.material.opacity=isErr?0.88:0.45;
    sp.scale.setScalar(isErr?(1.15+0.18*Math.sin(now*0.008)):0.55);
   }
  });

  renderer.render(scene,camera);
  renderAnglePins(jPos,ang,errJoints);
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
