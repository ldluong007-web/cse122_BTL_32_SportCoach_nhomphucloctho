/* ================= MOTION ENGINE ================= */
// Các hằng pose lưu tọa độ khớp để dựng khung hoạt hình trên canvas.
const BASE={head:[100,36],neck:[100,50],hip:[100,104],le:[83,77],lh:[77,104],re:[117,77],rh:[123,104],lk:[93,140],lf:[89,176],rk:[107,140],rf:[111,176]};
const PKEYS=Object.keys(BASE);
const P=(o)=>Object.assign({},BASE,o);
const JACK=P({head:[100,30],neck:[100,44],hip:[100,98],le:[72,36],lh:[54,14],re:[128,36],rh:[146,14],lk:[80,138],lf:[64,176],rk:[120,138],rf:[136,176]});
const SQ_UP=P({le:[80,68],lh:[58,64],re:[120,68],rh:[142,64]});
const SQ_DN=P({head:[100,72],neck:[100,86],hip:[100,136],le:[79,90],lh:[57,84],re:[121,90],rh:[143,84],lk:[79,150],lf:[85,176],rk:[121,150],rf:[115,176]});
const LUNGE=P({head:[100,52],neck:[100,66],hip:[100,120],le:[84,86],lh:[96,100],re:[116,86],rh:[104,100],lk:[76,142],lf:[58,176],rk:[122,148],rf:[140,176]});
const KNEE_L=P({head:[100,34],neck:[100,48],hip:[100,102],le:[78,72],lh:[64,90],re:[118,66],rh:[132,52],lk:[94,112],lf:[86,134],rk:[107,142],rf:[111,176]});
const KNEE_R=P({head:[100,34],neck:[100,48],hip:[100,102],le:[82,66],lh:[68,52],re:[122,72],rh:[136,90],lk:[93,142],lf:[89,176],rk:[106,112],rf:[114,134]});
const TW_L=P({neck:[92,50],head:[90,36],le:[70,60],lh:[48,58],re:[112,64],rh:[134,70]});
const TW_R=P({neck:[108,50],head:[110,36],le:[88,64],lh:[66,70],re:[130,60],rh:[152,58]});
const JUMP=P({head:[100,22],neck:[100,36],hip:[100,84],le:[76,52],lh:[60,34],re:[124,52],rh:[140,34],lk:[88,112],lf:[80,136],rk:[112,112],rf:[120,136]});
const PU_UP={head:[152,116],neck:[140,122],hip:[96,134],le:[136,148],lh:[140,176],re:[132,148],rh:[138,176],lk:[70,146],lf:[42,176],rk:[68,150],rf:[40,176]};
const PU_DN={head:[154,146],neck:[142,152],hip:[98,158],le:[128,162],lh:[140,176],re:[126,164],rh:[138,176],lk:[72,164],lf:[42,176],rk:[70,166],rf:[40,176]};
const armFrames=[];for(let i=0;i<8;i++){const a=i/8*Math.PI*2;const hx=100+Math.cos(a)*54,hy=50+Math.sin(a)*54;const ex=100+Math.cos(a)*28,ey=50+Math.sin(a)*28;armFrames.push(P({le:[ex-4,ey],lh:[hx-6,hy],re:[ex+4,ey],rh:[hx+6,hy]}));}
// Liên kết tên động tác với danh sách khung pose tương ứng.
const ANIMS={
 jumpingJacks:{frames:[BASE,JACK],tempo:1.1,label:'Jumping Jacks'},
 squat:{frames:[SQ_UP,SQ_DN],tempo:2.2,label:'Squat'},
 lunge:{frames:[BASE,LUNGE],tempo:2.4,label:'Lunge'},
 highKnees:{frames:[BASE,KNEE_L,BASE,KNEE_R],tempo:0.9,label:'Nâng cao đùi'},
 armCircles:{frames:armFrames,tempo:1.6,label:'Xoay vai'},
 pushUp:{frames:[PU_UP,PU_DN],tempo:2.6,label:'Chống đẩy'},
 torsoTwist:{frames:[BASE,TW_L,BASE,TW_R],tempo:1.8,label:'Vặn mình'},
 verticalJump:{frames:[BASE,SQ_DN,JUMP,BASE],tempo:1.2,label:'Bật nhảy'}
};
const easeIO=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;
function lerpPose(a,b,t){if(!a||!b)return BASE;const o={};for(const k of PKEYS){o[k]=[a[k][0]+(b[k][0]-a[k][0])*t,a[k][1]+(b[k][1]-a[k][1])*t];}return o;}
const players=new Set();
class Player{
 constructor(cv,key,opts){
  opts=opts||{};
  this.cv=cv;this.ctx=cv.getContext('2d');
  const a=ANIMS[key]||ANIMS.jumpingJacks;
  this.frames=a.frames;this.tempo=opts.tempo||a.tempo;
  this.t=0;this.playing=opts.autoplay!==false;this.speed=1;this.dead=false;this.onTick=null;
  this.last=performance.now();
  players.add(this);this.resize();
  this._loop=this.loop.bind(this);requestAnimationFrame(this._loop);
 }
 resize(){const r=this.cv.getBoundingClientRect();if(r.width<2)return;const d=Math.min(window.devicePixelRatio||1,2);this.w=r.width;this.h=r.height;this.cv.width=Math.round(r.width*d);this.cv.height=Math.round(r.height*d);this.ctx.setTransform(d,0,0,d,0,0);}
 loop(now){if(this.dead)return;const dt=Math.min((now-this.last)/1000,.1);this.last=now;if(this.playing)this.t+=dt*this.speed;this.draw();if(this.onTick)this.onTick(this);requestAnimationFrame(this._loop);}
 poseAt(p){const n=this.frames.length;const seg=p*n;const i=Math.floor(seg)%n;const t=easeIO(seg-Math.floor(seg));return lerpPose(this.frames[i],this.frames[(i+1)%n],t);}
 draw(){
  const ctx=this.ctx,w=this.w,h=this.h;if(!w)return;
  const p=(this.t%this.tempo)/this.tempo;const pose=this.poseAt(p);
  const s=Math.min(w,h)/215;const ox=(w-200*s)/2,oy=(h-200*s)/2;
  const X=pt=>[ox+pt[0]*s,oy+pt[1]*s];
  ctx.clearRect(0,0,w,h);
  const g=ctx.createLinearGradient(0,0,0,h);g.addColorStop(0,'#13161b');g.addColorStop(0.55,'#1d2228');g.addColorStop(1,'#14171c');ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
  // Thảm tập studio tối màu và bóng đổ dưới chân.
  ctx.fillStyle='#20242a';ctx.strokeStyle='#3a4048';ctx.lineWidth=1.4;
  ctx.beginPath();ctx.roundRect(ox+36*s,oy+174*s,128*s,16*s,5*s);ctx.fill();ctx.stroke();
  ctx.fillStyle='rgba(0,0,0,.45)';ctx.beginPath();ctx.ellipse(ox+100*s,oy+182*s,40*s,6*s,0,0,Math.PI*2);ctx.fill();
  const seg=(a,b,cw)=>{
   ctx.lineCap='round';ctx.lineJoin='round';
   ctx.strokeStyle='#484c54';ctx.lineWidth=(cw+2)*s;ctx.beginPath();const A=X(a);ctx.moveTo(A[0],A[1]);for(let i=0;i<b.length;i++){const B=X(b[i]);ctx.lineTo(B[0],B[1]);}ctx.stroke();
   ctx.strokeStyle='#b4bcc6';ctx.lineWidth=cw*s;ctx.beginPath();ctx.moveTo(A[0],A[1]);for(let i=0;i<b.length;i++){const B=X(b[i]);ctx.lineTo(B[0],B[1]);}ctx.stroke();
   ctx.strokeStyle='#e2e8f0';ctx.lineWidth=Math.max(1.5,cw*.42)*s;ctx.beginPath();ctx.moveTo(A[0]-.8,A[1]-.8);for(let i=0;i<b.length;i++){const B=X(b[i]);ctx.lineTo(B[0]-.8,B[1]-.8);}ctx.stroke();
  };
  seg(pose.hip,[pose.lk,pose.lf],7.2);
  seg(pose.hip,[pose.rk,pose.rf],7.2);
  seg(pose.neck,[pose.hip],10.5);
  seg(pose.neck,[pose.le,pose.lh],6.2);
  seg(pose.neck,[pose.re,pose.rh],6.2);
  const H=X(pose.head),NK=X(pose.neck),HIP=X(pose.hip);
  ctx.fillStyle='#181a1e';ctx.beginPath();ctx.ellipse(HIP[0],HIP[1],9.5*s,7.5*s,0,0,Math.PI*2);ctx.fill();
  // Điểm cơ hoạt động phát sáng màu cam như mô hình giải phẫu studio.
  const MX=(NK[0]+HIP[0])/2,MY=(NK[1]+HIP[1])/2+2*s;
  ctx.fillStyle='#f4632e';ctx.strokeStyle='#ffb45a';ctx.lineWidth=1.4*s;
  ctx.beginPath();ctx.ellipse(MX,MY,5.2*s,7.2*s,0,0,Math.PI*2);ctx.fill();ctx.stroke();
  ctx.fillStyle='#c4cad4';ctx.strokeStyle='#5a6069';ctx.lineWidth=1.5*s;ctx.beginPath();ctx.arc(H[0],H[1],11.5*s,0,Math.PI*2);ctx.fill();ctx.stroke();
  ctx.fillStyle='#eef2f7';ctx.beginPath();ctx.arc(H[0]-3*s,H[1]-3*s,4.5*s,0,Math.PI*2);ctx.fill();
 }
 seekFrac(f){const cycles=Math.floor(this.t/this.tempo);this.t=cycles*this.tempo+f*this.tempo;}
 destroy(){this.dead=true;players.delete(this);}
}
const playerMap={};
function playerHTML(pid,mini){
 return '<div class="player'+(mini?' mini':'')+'" data-player="'+pid+'"><canvas></canvas><div class="pctrl">'
 +'<button class="pbtn" data-action="p-play" data-p="'+pid+'" aria-label="Phát / tạm dừng">'+I.pause+'</button>'
 +'<input type="range" class="pseek" data-input="p-seek" data-p="'+pid+'" min="0" max="1000" value="0" aria-label="Tua">'
 +'<span class="ptime" data-time="'+pid+'">0:00</span>'
 +'<select class="pspeed" data-input="p-speed" data-p="'+pid+'" aria-label="Tốc độ"><option value="0.5">0.5×</option><option value="1" selected>1×</option><option value="1.5">1.5×</option><option value="2">2×</option></select>'
 +'<span class="preps" data-reps="'+pid+'">0 nhịp</span></div></div>';
}
function mountPlayer(pid,key,opts){
 const root=document.querySelector('[data-player="'+pid+'"]');if(!root)return null;
 const cv=root.querySelector('canvas');
 const p=new Player(cv,key,opts);
 const seek=root.querySelector('.pseek'),time=root.querySelector('[data-time]'),reps=root.querySelector('[data-reps]'),btn=root.querySelector('.pbtn');
 if(!p.playing)btn.innerHTML=I.play;
 p.onTick=pl=>{
  const f=(pl.t%pl.tempo)/pl.tempo;
  if(document.activeElement!==seek){seek.value=Math.round(f*1000);}
  seek.style.setProperty('--fill',(f*100)+'%');
  time.textContent=fmtSec(pl.t);
  reps.textContent=Math.floor(pl.t/pl.tempo)+' nhịp';
 };
 playerMap[pid]=p;return p;
}
function drawThumb(cv,key){
 const r=cv.getBoundingClientRect();const d=Math.min(window.devicePixelRatio||1,2);
 cv.width=Math.max(2,r.width*d);cv.height=Math.max(2,r.height*d);
 const ctx=cv.getContext('2d');ctx.setTransform(d,0,0,d,0,0);
 const a=ANIMS[key]||ANIMS.jumpingJacks;
 const pose=(()=>{const n=a.frames.length;const seg=.35*n;const i=Math.floor(seg)%n;return lerpPose(a.frames[i],a.frames[(i+1)%n],easeIO(seg-Math.floor(seg)));})();
 const w=r.width,h=r.height,s=Math.min(w,h)/215,ox=(w-200*s)/2,oy=(h-200*s)/2;
 const X=pt=>[ox+pt[0]*s,oy+pt[1]*s];
 ctx.clearRect(0,0,w,h);
 ctx.strokeStyle='rgba(14,122,61,.18)';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(0,oy+186*s);ctx.lineTo(w,oy+186*s);ctx.stroke();
 ctx.fillStyle='rgba(18,36,24,.14)';ctx.beginPath();ctx.ellipse(ox+100*s,oy+184*s,42*s,6*s,0,0,Math.PI*2);ctx.fill();
 const seg2=(a2,b,col,cw)=>{ctx.strokeStyle=col;ctx.lineWidth=cw*s;ctx.lineCap='round';ctx.beginPath();const A=X(a2);ctx.moveTo(A[0],A[1]);b.forEach(pt=>{const B=X(pt);ctx.lineTo(B[0],B[1]);});ctx.stroke();};
 seg2(pose.hip,[pose.lk,pose.lf],'#0e7a3d',7);seg2(pose.hip,[pose.rk,pose.rf],'#0e7a3d',7);
 seg2(pose.neck,[pose.hip],'#123524',8.5);
 seg2(pose.neck,[pose.le,pose.lh],'#0e7a3d',6.5);seg2(pose.neck,[pose.re,pose.rh],'#0e7a3d',6.5);
 const H=X(pose.head);ctx.fillStyle='#123524';ctx.beginPath();ctx.arc(H[0],H[1],11.5*s,0,Math.PI*2);ctx.fill();
 ctx.strokeStyle='#a3e635';ctx.lineWidth=3.4*s;ctx.beginPath();ctx.arc(H[0],H[1],11.5*s,-2.4,-0.7);ctx.stroke();
}
function mountThumbs(scope){
 (scope||document).querySelectorAll('.vthumb canvas[data-anim]').forEach(cv=>drawThumb(cv,cv.dataset.anim));
}

/* ================= CHARTS ================= */
// Các hàm canvas dựng biểu đồ đường, cột và radar trên trang thống kê.
const charts=[];
const HUES=['#0e7a3d','#1d6fe0','#f4632e','#f5b301','#8b5cf6','#0ea5e9'];
const tip=$('#chartTip');
function hideTip(){tip.style.opacity=0;}
function showTip(x,y,html){tip.innerHTML=html;tip.style.left=x+'px';tip.style.top=y+'px';tip.style.opacity=1;}
function setupCanvas(cv,hCss){
 const w=cv.parentElement.clientWidth;const d=Math.min(window.devicePixelRatio||1,2);
 cv.style.height=hCss+'px';cv.width=Math.round(w*d);cv.height=Math.round(hCss*d);
 const ctx=cv.getContext('2d');ctx.setTransform(d,0,0,d,0,0);return{ctx,w,h:hCss};
}
function lineChart(cv,labels,values,opts){
 opts=opts||{};const H=opts.height||240;const col=opts.color||HUES[0];
 let prog=0;const pts=[];
 function draw(){
  const{ctx,w,h}=setupCanvas(cv,H);
  const L=46,R=14,T=16,B=28;
  let mn=Math.min(...values),mx=Math.max(...values);
  if(opts.goal!=null){mn=Math.min(mn,opts.goal);mx=Math.max(mx,opts.goal);}
  const pad=(mx-mn)*.18||1;mn-=pad;mx+=pad;
  const X=i=>L+(w-L-R)*(labels.length===1?0.5:i/(labels.length-1));
  const Y=v=>T+(h-T-B)*(1-(v-mn)/(mx-mn));
  ctx.clearRect(0,0,w,h);
  ctx.font='600 10.5px Be Vietnam Pro';ctx.fillStyle='#8a978c';ctx.strokeStyle='#e6e9dd';ctx.lineWidth=1;
  for(let i=0;i<=4;i++){const v=mn+(mx-mn)*i/4;const y=Y(v);ctx.beginPath();ctx.moveTo(L,y);ctx.lineTo(w-R,y);ctx.stroke();ctx.textAlign='right';ctx.fillText(Math.round(v*10)/10,L-7,y+3);}
  ctx.textAlign='center';labels.forEach((lb,i)=>ctx.fillText(lb,X(i),h-8));
  if(opts.goal!=null){const gy=Y(opts.goal);ctx.setLineDash([6,5]);ctx.strokeStyle='#f4632e';ctx.lineWidth=1.6;ctx.beginPath();ctx.moveTo(L,gy);ctx.lineTo(w-R,gy);ctx.stroke();ctx.setLineDash([]);ctx.fillStyle='#f4632e';ctx.textAlign='left';ctx.font='800 10px Be Vietnam Pro';ctx.fillText('Mục tiêu '+opts.goal+(opts.unit||''),L+4,gy-5);}
  pts.length=0;labels.forEach((lb,i)=>pts.push({x:X(i),y:Y(values[i]),v:values[i],lb}));
  const n=Math.max(2,Math.ceil(pts.length*prog));
  const vis=pts.slice(0,n);
  if(vis.length>1){
   const grad=ctx.createLinearGradient(0,T,0,h-B);grad.addColorStop(0,col+'44');grad.addColorStop(1,col+'05');
   ctx.beginPath();ctx.moveTo(vis[0].x,h-B);vis.forEach(p=>ctx.lineTo(p.x,p.y));ctx.lineTo(vis[vis.length-1].x,h-B);ctx.closePath();ctx.fillStyle=grad;ctx.fill();
   ctx.beginPath();vis.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.strokeStyle=col;ctx.lineWidth=3;ctx.lineJoin='round';ctx.lineCap='round';ctx.stroke();
  }
  vis.forEach((p,i)=>{ctx.fillStyle='#fff';ctx.strokeStyle=col;ctx.lineWidth=2.6;ctx.beginPath();ctx.arc(p.x,p.y,i===vis.length-1?5:3.6,0,Math.PI*2);ctx.fill();ctx.stroke();});
 }
 const reg={draw,cv};charts.push(reg);
 const t0=performance.now();
 (function anim(now){prog=clamp((now-t0)/650,0,1);draw();if(prog<1)requestAnimationFrame(anim);})(t0);
 cv.onmousemove=e=>{
  const r=cv.getBoundingClientRect();const mx=e.clientX-r.left;
  let best=null,bd=1e9;pts.forEach(p=>{const d=Math.abs(p.x-mx);if(d<bd){bd=d;best=p;}});
  if(best&&bd<28){showTip(r.left+best.x+window.scrollX,r.top+best.y+window.scrollY,'<b>'+best.lb+'</b> · '+best.v+(opts.unit||''));}else hideTip();
 };
 cv.onmouseleave=hideTip;
 reg.redraw=()=>{prog=1;draw();};
}
function barChart(cv,labels,values,opts){
 opts=opts||{};const H=opts.height||210;const col=opts.color||HUES[0];let prog=0;const bars=[];
 function draw(){
  const{ctx,w,h}=setupCanvas(cv,H);
  const L=36,R=10,T=14,B=26;const mx=Math.max(...values,opts.min||30)*1.15;
  ctx.clearRect(0,0,w,h);
  ctx.font='600 10.5px Be Vietnam Pro';ctx.fillStyle='#8a978c';ctx.strokeStyle='#e6e9dd';
  for(let i=0;i<=3;i++){const v=mx*i/3;const y=T+(h-T-B)*(1-i/3);ctx.beginPath();ctx.moveTo(L,y);ctx.lineTo(w-R,y);ctx.stroke();ctx.textAlign='right';ctx.fillText(Math.round(v),L-6,y+3);}
  bars.length=0;
  const bw=(w-L-R)/labels.length;
  labels.forEach((lb,i)=>{
   const bh=Math.max(0,(h-T-B)*(values[i]/mx)*prog);
   const x=L+bw*i+bw*.2,y=h-B-bh,wd=Math.max(0,bw*.6);
   if(wd>0&&bh>0){
    const g=ctx.createLinearGradient(0,y,0,h-B);g.addColorStop(0,opts.highlight===i?'#f4632e':col);g.addColorStop(1,opts.highlight===i?'#c94a1c':'#0a5c2e');
    ctx.fillStyle=g;
    ctx.beginPath();const rr=Math.max(0,Math.min(6,wd/2,bh/2));ctx.moveTo(x,y+rr);ctx.arcTo(x,y,x+rr,y,rr);ctx.arcTo(x+wd,y,x+wd,y+rr,rr);ctx.lineTo(x+wd,h-B);ctx.lineTo(x,h-B);ctx.closePath();ctx.fill();
   }
   ctx.fillStyle='#8a978c';ctx.textAlign='center';ctx.fillText(lb,x+wd/2,h-8);
   bars.push({x:x+wd/2,y,v:values[i],lb});
  });
 }
 const reg={draw,cv};charts.push(reg);
 const t0=performance.now();
 (function anim(now){prog=clamp((now-t0)/600,0,1);draw();if(prog<1)requestAnimationFrame(anim);})(t0);
 cv.onmousemove=e=>{const r=cv.getBoundingClientRect();const mx2=e.clientX-r.left;let best=null,bd=1e9;bars.forEach(b=>{const d=Math.abs(b.x-mx2);if(d<bd){bd=d;best=b;}});if(best&&bd<30)showTip(r.left+best.x+window.scrollX,r.top+best.y+window.scrollY,'<b>'+best.lb+'</b> · '+best.v+' phút');else hideTip();};
 cv.onmouseleave=hideTip;
 reg.redraw=()=>{prog=1;draw();};
}
function radarChart(cv,axes,aVals,bVals,opts){
 opts=opts||{};const H=opts.height||260;let prog=0;
 function draw(){
  const{ctx,w,h}=setupCanvas(cv,H);
  const cx=w/2,cy=h/2+6,R=Math.min(w,h)/2-38;const n=axes.length;
  ctx.clearRect(0,0,w,h);
  const pt=(i,r)=>[cx+Math.cos(-Math.PI/2+i*2*Math.PI/n)*r,cy+Math.sin(-Math.PI/2+i*2*Math.PI/n)*r];
  ctx.strokeStyle='#e2e6da';ctx.lineWidth=1;
  for(let ring=1;ring<=4;ring++){ctx.beginPath();for(let i=0;i<=n;i++){const p=pt(i%n,R*ring/4);i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]);}ctx.stroke();}
  ctx.font='700 10.5px Be Vietnam Pro';ctx.fillStyle='#5c6b62';ctx.textAlign='center';
  for(let i=0;i<n;i++){const p=pt(i,R);ctx.beginPath();ctx.moveTo(cx,cy);ctx.lineTo(p[0],p[1]);ctx.stroke();const lp=pt(i,R+20);ctx.fillText(axes[i],lp[0],lp[1]+3);}
  const poly=(vals,stroke,fill)=>{ctx.beginPath();for(let i=0;i<=n;i++){const j=i%n;const p=pt(j,R*clamp(vals[j],0,10)/10*prog);i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]);}ctx.closePath();ctx.fillStyle=fill;ctx.fill();ctx.strokeStyle=stroke;ctx.lineWidth=2.4;ctx.lineJoin='round';ctx.stroke();
   for(let i=0;i<n;i++){const p=pt(i,R*clamp(vals[i],0,10)/10*prog);ctx.fillStyle=stroke;ctx.beginPath();ctx.arc(p[0],p[1],3,0,Math.PI*2);ctx.fill();}};
  poly(bVals,'#f4632e','rgba(244,99,46,.12)');
  poly(aVals,'#0e7a3d','rgba(14,122,61,.18)');
 }
 const reg={draw,cv};charts.push(reg);
 const t0=performance.now();
 (function anim(now){prog=clamp((now-t0)/700,0,1);draw();if(prog<1)requestAnimationFrame(anim);})(t0);
 reg.redraw=()=>{prog=1;draw();};
}
