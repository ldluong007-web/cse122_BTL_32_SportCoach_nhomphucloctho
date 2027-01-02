"use strict";
/* ================= UTILS ================= */
// Các hàm truy cập DOM, mã hoá dữ liệu và xử lý ngày giờ dùng chung.
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=> 'id'+Math.random().toString(36).slice(2,9);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const todayISO=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');};
function isoAdd(days){const d=new Date();d.setDate(d.getDate()+days);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');}
const VN_DAYS=['CN','T2','T3','T4','T5','T6','T7'];
function dParts(iso){const d=new Date(iso+'T00:00:00');return{day:d.getDate(),mon:'Th'+(d.getMonth()+1),dow:VN_DAYS[d.getDay()]};}
function fmtSec(s){s=Math.floor(s);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0');}
const initials=n=>n.trim().split(/\s+/).slice(-2).map(w=>w[0]).join('').toUpperCase();

/* ================= ICONS ================= */
const I={
 home:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M9 21v-6h6v6"/></svg>',
 cal:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M8 3v4M16 3v4M3 10h18"/></svg>',
 video:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="5" width="14" height="14" rx="3"/><path d="m16 10 6-3v10l-6-3"/></svg>',
 clip:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="4" width="14" height="17" rx="3"/><path d="M9 2.5h6v3H9zM9 11l2 2 4-4M9 17h6"/></svg>',
 chart:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 20V4"/><path d="M4 20h16"/><path d="m7 14 4-5 3 3 5-7"/></svg>',
 book:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5v14z"/><path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5"/></svg>',
 pencil:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 3a2.8 2.8 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/></svg>',
 plus:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
 search:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
 trash:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 6h18M8 6V4h8v2M6 6l1 15h10l1-15M10 11v6M14 11v6"/></svg>',
 x:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>',
 play:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 4.5v15l13-7.5Z"/></svg>',
 pause:'<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4.5" height="16" rx="1.5"/><rect x="13.5" y="4" width="4.5" height="16" rx="1.5"/></svg>',
 check:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="m4.5 12.5 5 5 10-11"/></svg>',
 out:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5M21 12H9"/></svg>',
 chev:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>',
 menu:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
 sndOn:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" fill="currentColor" stroke="none"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.5 5.5a9 9 0 0 1 0 13"/></svg>',
 sndOff:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" fill="currentColor" stroke="none"/><path d="m15 9 6 6M21 9l-6 6"/></svg>',
 trophy:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/></svg>'
};

/* ================= SEED DATA ================= */
const CATS={'Thể dục cơ bản':{cls:'green',emoji:'🤸'},'Thể lực':{cls:'orange',emoji:'💪'},'Điền kinh':{cls:'blue',emoji:'🏃'},'Khởi động':{cls:'gold',emoji:'🔆'},'Thả lỏng':{cls:'cyan',emoji:'🧘'},'Kỹ thuật':{cls:'purple',emoji:'🎯'}};
const LEVELS={'Cơ bản':'ok','Trung bình':'warn','Nâng cao':'danger'};
// Tạo dữ liệu mẫu lần đầu cho thư viện, kế hoạch, nhật ký và điểm thể lực.
function seed(){
 const V=(id,title,cat,level,dur,anim,tempo,views,steps,setsLabel,muscle)=>({id,title,cat,level,dur:Math.min(dur,10),anim,tempo,views,steps,setsLabel:setsLabel||'3x12',muscle:muscle||'core',videoUrl:'assets/videos/'+id+'.mp4',minioKey:'lectures/'+id+'.mp4',createdAt:isoAdd(-Math.floor(Math.random()*30)-5),desc:steps[0]});
 const videos=[
  V('v1','Nhảy tay chân — Jumping Jacks','Thể dục cơ bản','Cơ bản',8,'jumpingJacks',1.0,214,['Bật nhảy hai chân sang ngang, đồng thời đánh hai tay lên cao qua đầu.','Bật thu chân về, hạ tay dọc thân người — giữ nhịp thở đều.','Giữ lưng thẳng, tiếp đất bằng mũi chân rồi hạ gót.'],'3x15','core'),
  V('v2','Ngồi xổm đứng lên — Squat chuẩn','Thể lực','Cơ bản',9,'squat',1.8,188,['Đứng hai chân rộng bằng vai, mũi chân hơi chếch ra ngoài.','Hạ hông ra sau như ngồi ghế, gối không vượt quá mũi chân.','Đẩy gót chân đứng thẳng lên, siết cơ mông ở điểm cao nhất.'],'3x12','legs'),
  V('v3','Chùng chân trước — Lunge xen kẽ','Thể lực','Trung bình',9,'lunge',2.0,156,['Bước một chân dài ra trước, hạ gối sau gần chạm sàn.','Gối trước vuông góc, thân người thẳng đứng.','Đạp chân trước về tư thế đứng rồi đổi bên.'],'3x10','legs'),
  V('v4','Nâng cao đùi tại chỗ','Điền kinh','Cơ bản',8,'highKnees',0.9,242,['Chạy tại chỗ, nâng đùi lên ngang hông.','Đánh tay tự nhiên theo nhịp chân, mắt nhìn thẳng.','Tiếp đất nhẹ bằng mũi chân, giữ thân trên thẳng.'],'3x20','legs'),
  V('v5','Xoay khớp vai — khởi động vai','Khởi động','Cơ bản',8,'armCircles',1.6,175,['Dang hai tay ngang vai, xoay tròn nhỏ rồi lớn dần.','Xoay 10 vòng ra trước, đổi chiều ra sau.','Thả lỏng cổ tay, hít thở đều trong suốt động tác.'],'2x10','arms'),
  V('v6','Chống đẩy đúng tư thế','Thể lực','Nâng cao',10,'pushUp',2.0,121,['Hai tay chống rộng bằng vai, thân người thành một đường thẳng.','Hạ ngực xuống gần sàn trong 2 giây, khuỷu tay 45 độ.','Đẩy lên dứt khoát, không võng lưng hay nhô hông.'],'3x10','arms'),
  V('v7','Vặn mình sang hai bên','Thể dục cơ bản','Cơ bản',8,'torsoTwist',1.6,143,['Đứng chân rộng bằng vai, hai tay dang ngang.','Xoay thân trên sang trái rồi sang phải, hông giữ cố định.','Tăng dần biên độ, không giật cục.'],'3x12','core'),
  V('v8','Bật nhảy tại chỗ — vertical jump','Điền kinh','Trung bình',8,'verticalJump',1.2,167,['Khuỵu gối nhẹ, đánh tay ra sau lấy đà.','Bật thẳng lên cao, vươn hai tay qua đầu.','Tiếp đất khuỵu gối giảm chấn, lặp lại ngay nhịp sau.'],'4x8','legs'),
  V('v9','Squat nhịp chậm kiểm soát','Thể lực','Nâng cao',10,'squat',2.5,98,['Hạ xuống trong 3 giây, giữ 1 giây ở điểm thấp nhất.','Đứng lên trong 2 giây, kiểm soát toàn bộ biên độ.','Tập trung cảm nhận cơ đùi và cơ mông.'],'3x10','legs'),
  V('v10','Nâng cao đùi tăng tốc dần','Điền kinh','Nâng cao',8,'highKnees',0.75,110,['Bắt đầu nhịp vừa trong 10 giây đầu.','Tăng tần số lên tối đa, giữ kỹ thuật nâng đùi.','Không ngả người ra sau khi tăng tốc.'],'3x25','legs'),
  V('v11','Jumping Jacks chạm gối biến thể','Thể dục cơ bản','Trung bình',9,'jumpingJacks',0.9,87,['Thực hiện jumping jacks nhịp nhanh.','Mỗi 4 nhịp thêm một nhịp nâng gối chạm tay đối diện.','Giữ nhịp thở 2-2 đều đặn.'],'3x15','core'),
  V('v12','Thả lỏng vặn mình + thở sâu','Thả lỏng','Cơ bản',8,'torsoTwist',2.2,132,['Vặn mình biên độ nhỏ, tốc độ chậm.','Hít sâu 4 giây khi mở ngực, thở ra 6 giây khi xoay.','Kết thúc bằng tư thế đứng thả lỏng toàn thân.'],'2x8','core')
 ];
 const it=(vid,sets,reps,note)=>({id:uid(),videoId:vid,sets,reps,note:note||''});
 const weeks=[
  {id:'w11',label:'Tuần 11',range:'10 – 15/11',theme:'Làm quen nhịp vận động & tư thế nền',class:'10A1',status:'published',
   objectives:['Thực hiện đúng tư thế squat cơ bản','Duy trì nâng cao đùi liên tục 30 giây','Biết cách khởi động khớp vai trước buổi tập'],
   blocks:[
    {id:'b111',type:'warm',title:'Khởi động',mins:8,items:[it('v5',2,'10 vòng','Xoay chậm, tăng dần biên độ'),it('v1',2,'15 nhịp','')]},
    {id:'b112',type:'main',title:'Vận động chính',mins:25,items:[it('v2',3,'12 lần','Gối không vượt mũi chân'),it('v4',3,'30 giây','')]},
    {id:'b113',type:'cool',title:'Thả lỏng',mins:7,items:[it('v12',1,'8 nhịp','Hít thở sâu 4-6')]}]},
  {id:'w12',label:'Tuần 12',range:'17 – 22/11',theme:'Phát triển sức mạnh chân & sức bền nhịp điệu',class:'10A1',status:'published',
   objectives:['Squat đúng biên độ 3 hiệp × 12 lần','Lunge xen kẽ giữ thăng bằng không ngã','Hoàn thành 3 phút nâng cao đùi không nghỉ quá 2 lần'],
   blocks:[
    {id:'b121',type:'warm',title:'Khởi động',mins:8,items:[it('v5',2,'10 vòng',''),it('v7',2,'12 nhịp','')]},
    {id:'b122',type:'main',title:'Vận động chính',mins:25,items:[it('v2',3,'12 lần',''),it('v3',3,'10 lần mỗi bên','Bước dài, gối sau gần chạm sàn'),it('v4',3,'45 giây','')]},
    {id:'b123',type:'cool',title:'Thả lỏng',mins:7,items:[it('v12',1,'8 nhịp','')]},
   ]},
  {id:'w13',label:'Tuần 13',range:'24 – 29/11',theme:'Kỹ thuật bật nhảy & sức mạnh thân trên',class:'10A1',status:'published',
   objectives:['Bật nhảy tại chỗ tiếp đất khuỵu gối đúng kỹ thuật','Chống đẩy giữ thân thẳng 5 lần liên tiếp','Phối hợp nhịp tay — chân trong jumping jacks nhanh'],
   blocks:[
    {id:'b131',type:'warm',title:'Khởi động',mins:8,items:[it('v5',2,'10 vòng',''),it('v1',2,'20 nhịp','Tăng dần tốc độ')]},
    {id:'b132',type:'main',title:'Vận động chính',mins:26,items:[it('v8',4,'8 lần','Tiếp đất êm, khuỵu gối giảm chấn'),it('v6',3,'5 lần','Thân người một đường thẳng'),it('v11',2,'30 giây','')]},
    {id:'b133',type:'cool',title:'Thả lỏng',mins:6,items:[it('v12',1,'10 nhịp','')]},
   ]},
  {id:'w14',label:'Tuần 14',range:'01 – 06/12',theme:'Ôn tập tổng hợp & kiểm tra định kỳ (nháp)',class:'10A1',status:'draft',
   objectives:['Ôn 4 động tác trọng tâm của tháng','Chuẩn bị bài kiểm tra thể lực 5 chỉ số'],
   blocks:[
    {id:'b141',type:'warm',title:'Khởi động',mins:8,items:[it('v5',2,'10 vòng','')]},
    {id:'b142',type:'main',title:'Vận động chính',mins:27,items:[it('v9',3,'8 lần','Nhịp chậm 3-1-2'),it('v10',3,'40 giây','')]},
    {id:'b143',type:'cool',title:'Thả lỏng',mins:5,items:[]}]}
 ];
 const submissions=[
  {id:'s1',student:'Nguyễn Thu Hà',className:'10A1',videoId:'v8',weekId:'w13',date:isoAdd(-1),fileName:'bat_nhay_thuha_10a1.mp4',status:'pending',scores:null,comment:''},
  {id:'s2',student:'Lê Quốc Bảo',className:'10A2',videoId:'v6',weekId:'w13',date:isoAdd(-1),fileName:'chong_day_bao_10a2.mp4',status:'pending',scores:null,comment:''},
  {id:'s3',student:'Phạm Ngọc Mai',className:'10A1',videoId:'v2',weekId:'w12',date:isoAdd(-2),fileName:'squat_mai_10a1.mp4',status:'pending',scores:null,comment:''},
  {id:'s4',student:'Đỗ Hoàng Nam',className:'10A3',videoId:'v3',weekId:'w12',date:isoAdd(-2),fileName:'lunge_nam_10a3.mp4',status:'pending',scores:null,comment:''},
  {id:'s5',student:'Vũ Khánh Linh',className:'10A2',videoId:'v1',weekId:'w13',date:isoAdd(-3),fileName:'jumping_jacks_linh.mp4',status:'pending',scores:null,comment:''},
  {id:'s9',student:'Nguyễn Minh Khôi',className:'10A2',videoId:'v6',weekId:'w13',date:isoAdd(-1),fileName:'chong_day_bao_10a2.mp4',status:'pending',scores:null,comment:'',studentNote:'Em nộp bài chống đẩy tuần 13 ạ.'},
  {id:'s6',student:'Nguyễn Thu Hà',className:'10A1',videoId:'v2',weekId:'w12',date:isoAdd(-5),fileName:'squat_thuha_10a1.mp4',status:'graded',scores:{posture:8.5,range:8,rhythm:7.5,finish:8},comment:'Tư thế tốt, xuống chưa đủ sâu ở 3 lần cuối. Giữ lưng thẳng hơn khi đứng lên.'},
  {id:'s7',student:'Trần Đức Anh',className:'10A3',videoId:'v4',weekId:'w12',date:isoAdd(-6),fileName:'nang_cao_dui_ducanh.mp4',status:'graded',scores:{posture:7,range:6.5,rhythm:8,finish:7},comment:'Đùi nâng chưa tới ngang hông, nhịp tốt. Khắc phục biên độ ở buổi sau.'},
  {id:'s8',student:'Nguyễn Thu Hà',className:'10A1',videoId:'v4',weekId:'w11',date:isoAdd(-9),fileName:'nang_cao_dui_thuha.mp4',status:'graded',scores:{posture:7.5,range:7,rhythm:8.5,finish:7.5},comment:'Nhịp đều, thân trên hơi ngả sau khi mệt — chú ý siết cơ bụng.'}
 ];
 const diary=[
  {id:'d1',date:isoAdd(0),activity:'Bật nhảy tại chỗ + chống đẩy',videoId:'v8',minutes:25,intensity:4,feel:'good',note:'Bật được 4 hiệp liên tục, tiếp đất đã êm hơn.'},
  {id:'d2',date:isoAdd(-1),activity:'Squat + lunge theo giáo án tuần 13',videoId:'v2',minutes:30,intensity:4,feel:'ok',note:'Lunge bên trái còn hơi mất thăng bằng.'},
  {id:'d3',date:isoAdd(-2),activity:'Chạy bộ nhẹ quanh sân trường',videoId:'',minutes:20,intensity:2,feel:'good',note:'Chạy 2 vòng, thở đều.'},
  {id:'d4',date:isoAdd(-4),activity:'Jumping jacks + nâng cao đùi',videoId:'v4',minutes:22,intensity:3,feel:'ok',note:''},
  {id:'d5',date:isoAdd(-5),activity:'Ôn squat nhịp chậm',videoId:'v9',minutes:18,intensity:3,feel:'tired',note:'Đùi mỏi nhiều, nghỉ giữa hiệp 60s.'},
  {id:'d6',date:isoAdd(-6),activity:'Xoay vai + vặn mình thả lỏng',videoId:'v5',minutes:12,intensity:1,feel:'good',note:'Ngày phục hồi nhẹ.'},
  {id:'d7',date:isoAdd(-8),activity:'Nâng cao đùi tăng tốc',videoId:'v10',minutes:24,intensity:5,feel:'tired',note:'Hiệp cuối đuối nhưng vẫn đủ 40 giây.'},
  {id:'d8',date:isoAdd(-9),activity:'Tập theo giáo án tuần 11',videoId:'v2',minutes:28,intensity:3,feel:'ok',note:''}
 ];
 const fitness=[
  {week:'T6',jump:165,sprint:6.6,situps:28,reach:8,endurance:950},
  {week:'T7',jump:169,sprint:6.5,situps:30,reach:9,endurance:975},
  {week:'T8',jump:172,sprint:6.4,situps:31,reach:10,endurance:1000},
  {week:'T9',jump:176,sprint:6.3,situps:34,reach:10.5,endurance:1030},
  {week:'T10',jump:180,sprint:6.1,situps:36,reach:11.5,endurance:1055},
  {week:'T11',jump:184,sprint:6.0,situps:38,reach:12,endurance:1080},
  {week:'T12',jump:188,sprint:5.9,situps:39,reach:13,endurance:1100},
  {week:'T13',jump:192,sprint:5.8,situps:41,reach:14,endurance:1120}
 ];
 const questions=[
  {id:'q1',student:'Nguyễn Thu Hà',className:'10A1',topic:'Kỹ thuật động tác',question:'Thầy ơi khi tiếp đất bật nhảy tại chỗ em hay bị mỏi nhẹ đầu gối, cần lưu ý góc khuỵu gối như thế nào ạ?',date:isoAdd(-2),status:'answered',reply:'Em nhớ tiếp đất bằng mũi chân trước rồi mới hạ gót, đồng thời khuỵu gối khoảng 120–130 độ để giảm chấn, không khóa khớp gối nhé.',replyDate:isoAdd(-1)},
  {id:'q2',student:'Nguyễn Thu Hà',className:'10A1',topic:'Quy định quay & nộp video',question:'Video chống đẩy em quay góc nghiêng 45 độ hay quay ngang toàn thân để thầy dễ chấm hơn ạ?',date:isoAdd(0),status:'pending',reply:'',replyDate:''}
 ];
 const msOff=m=>new Date(Date.now()+m*60000).toISOString();
 const nationalEvents=[
  {id:'ne1',title:'Hội khỏe Phù Đổng Toàn quốc — Chung kết Điền kinh',sport:'Điền kinh',province:'Hà Nội · Toàn quốc',venue:'Sân vận động Mỹ Đình',startTime:msOff(-45),endTime:msOff(120),participants:1240,joinedBy:['Nguyễn Thu Hà','Trần Minh Đức'],liveNote:'Đang thi đấu nội dung chạy 100m & bật xa THPT'},
  {id:'ne2',title:'Giải Bơi lội Học sinh Mở rộng TP.HCM',sport:'Bơi lội',province:'TP. Hồ Chí Minh',venue:'CLB Bơi Phú Thọ',startTime:msOff(-20),endTime:msOff(95),participants:380,joinedBy:[],liveNote:'Đang diễn ra lượt bơi chung kết 50m ếch'},
  {id:'ne3',title:'Giải Bóng đá Học đường Khu vực Miền Trung',sport:'Bóng đá',province:'Đà Nẵng',venue:'Trung tâm TDTT Hòa Xuân',startTime:msOff(95),endTime:msOff(320),participants:520,joinedBy:[],liveNote:'Chuẩn bị khai mạc vòng bảng khu vực'},
  {id:'ne4',title:'Liên hoan Thể dục Nhịp điệu Trẻ Toàn quốc',sport:'Thể dục nhịp điệu',province:'Cần Thơ · Toàn quốc',venue:'Nhà thi đấu Đa năng Cần Thơ',startTime:msOff(-360),endTime:msOff(-60),participants:640,joinedBy:['Nguyễn Thu Hà'],liveNote:'Đã bế mạc & trao giải toàn đoàn'},
  {id:'ne5',title:'Giải Cầu lông Học sinh Trung học Toàn quốc',sport:'Thể lực',province:'Hải Phòng · Toàn quốc',venue:'Cung Thể thao Lạch Tray',startTime:msOff(-15),endTime:msOff(145),participants:520,joinedBy:[],liveNote:'Đang thi đấu vòng bán kết đơn nam & đơn nữ'},
  {id:'ne6',title:'Ngày hội Chạy Việt dã Truyền thống 2026',sport:'Điền kinh',province:'Huế · Toàn quốc',venue:'Quảng trường Ngọ Môn',startTime:msOff(240),endTime:msOff(480),participants:1420,joinedBy:[],liveNote:'Đang phát Bib & kiểm tra sức khỏe VĐV'}
 ];
 const tournaments=[
  {id:'t1',title:'Giải Bật xa & Sức bền Khối 10',sport:'Điền kinh',creator:'Trần Minh Đức',scope:'Khối 10',startTime:msOff(-30),endTime:msOff(90),maxParticipants:40,
   description:'Thi đấu bật xa tại chỗ (2 lượt lấy thành tích cao nhất) kết hợp kiểm tra sức bền. Yêu cầu khởi động kỹ cổ chân trước khi vào vạch.',
   mediaBefore:[{id:'m1',type:'image',name:'Sân bật xa chuẩn bị',url:'data:image/svg+xml;utf8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180"><rect width="320" height="180" fill="#123a22"/><rect x="24" y="24" width="272" height="132" rx="12" fill="none" stroke="#a3e635" stroke-width="3"/><line x1="90" y1="24" x2="90" y2="156" stroke="#f4632e" stroke-width="4"/><text x="160" y="96" fill="#eef4ec" font-size="16" font-family="sans-serif" text-anchor="middle">Khu vực bật xa Khối 10</text></svg>'),note:'Vạch xuất phát & hố cát trước giờ thi',uploadedAt:isoAdd(-1)}],
   mediaAfter:[],
   participants:[
    {name:'Nguyễn Thu Hà',className:'10A1',joinedAt:isoAdd(-1),score:'192 cm',prize:''},
    {name:'Lê Quốc Bảo',className:'10A2',joinedAt:isoAdd(-1),score:'198 cm',prize:''},
    {name:'Phạm Ngọc Mai',className:'10A1',joinedAt:isoAdd(0),score:'185 cm',prize:''}
   ]},
  {id:'t2',title:'Hội thi Squat & Chống đẩy Tuần 14',sport:'Thể lực',creator:'Trần Minh Đức',scope:'Toàn trường',startTime:msOff(180),endTime:msOff(420),maxParticipants:60,
   description:'Kiểm tra số lần Squat chuẩn biên độ trong 60 giây và Chống đẩy liên tục. Giám khảo chấm theo Rubric tư thế chuẩn.',
   mediaBefore:[],mediaAfter:[],
   participants:[
    {name:'Đỗ Hoàng Nam',className:'10A3',joinedAt:isoAdd(0),score:'—',prize:''}
   ]},
  {id:'t3',title:'Giải Chạy 30m Tốc độ Tháng 11',sport:'Điền kinh',creator:'Trần Minh Đức',scope:'Lớp 10A1',startTime:msOff(-1440),endTime:msOff(-1200),maxParticipants:35,
   description:'Chạy xuất phát cao cự ly 30m tính giờ điện tử. Mỗi học sinh chạy 1 lượt chính thức.',
   mediaBefore:[],
   mediaAfter:[{id:'m2',type:'image',name:'Trao giải Chạy 30m',url:'data:image/svg+xml;utf8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180"><rect width="320" height="180" fill="#0e7a3d"/><circle cx="160" cy="72" r="34" fill="#f5b301"/><text x="160" y="80" fill="#0c2b18" font-size="24" font-family="sans-serif" text-anchor="middle">🏅</text><text x="160" y="138" fill="#ffffff" font-size="15" font-family="sans-serif" text-anchor="middle">Tổng kết Giải Chạy 30m</text></svg>'),note:'Khoảnh khắc trao giải Nhất - Nhì - Ba',uploadedAt:isoAdd(-1)}],
   participants:[
    {name:'Nguyễn Thu Hà',className:'10A1',joinedAt:isoAdd(-2),score:'5.8s',prize:'🥇 Giải Nhất'},
    {name:'Trần Đức Anh',className:'10A3',joinedAt:isoAdd(-2),score:'6.0s',prize:'🥈 Giải Nhì'},
    {name:'Vũ Khánh Linh',className:'10A2',joinedAt:isoAdd(-2),score:'6.2s',prize:'🥉 Giải Ba'}
   ]}
 ];
 return {
  v:1, session:{role:null},
  users:{
   teacher:{name:'Trần Minh Đức',gender:'male',title:'GV Giáo dục thể chất · THPT Nguyễn Du',username:'duc.gv@school.edu.vn',birthYear:1990,gmail:'tranminhduc.gdtc@gmail.com',className:'Tổ GDTC · Khối 10',school:'THPT Nguyễn Du',joinedAt:'2025-09-05',avatar:''},
   student:{name:'Nguyễn Thu Hà',gender:'female',title:'Học sinh lớp 10A1',username:'thuha.10a1@school.edu.vn',birthYear:2009,gmail:'nguyenthuha.10a1@gmail.com',className:'10A1',school:'THPT Nguyễn Du',joinedAt:'2025-09-08',avatar:''}
  },
  videos,weeks,submissions,diary,fitness,questions,nationalEvents,tournaments,
  classAvg:{jump:180,sprint:6.0,situps:36,reach:12,endurance:1050},
  classJump:[168,171,173,176,178,180,182,184],
  progress:{}
 };
}

/* ================= MO PHỎNG API ================= */
// Giả lập quá trình tải và lưu dữ liệu, đồng thời lưu trạng thái vào localStorage.
const KEY='sportcoach_db_v1';
let db=null;
const api={
 wait:()=>new Promise(r=>setTimeout(r,120+Math.random()*260)),
 async load(){
  await this.wait();
  try{
   const raw=localStorage.getItem(KEY);
   if(raw){
    const p=JSON.parse(raw);
    if(p&&p.v===1){
     const sd=seed();
     const merged=Object.assign({},sd,p);
     merged.session=Object.assign({},sd.session,p.session||{});
     merged.users=Object.assign({},sd.users,p.users||{});
     ['teacher','student'].forEach(r=>{merged.users[r]=Object.assign({},sd.users[r],(p.users&&p.users[r])||{});});
     if(!Array.isArray(merged.videos))merged.videos=sd.videos;
     else merged.videos=merged.videos.map(v=>{
      const sv=sd.videos.find(x=>x.id===v.id);
      return Object.assign({},sv||{},v,{dur:Math.min(v.dur||10,10),videoUrl:(sv&&sv.videoUrl)||v.videoUrl||''});
     });
     if(!Array.isArray(merged.weeks))merged.weeks=sd.weeks;
     if(!Array.isArray(merged.submissions))merged.submissions=sd.submissions;
     if(!Array.isArray(merged.diary))merged.diary=sd.diary;
     if(!Array.isArray(merged.fitness))merged.fitness=sd.fitness;
     if(!Array.isArray(merged.questions))merged.questions=sd.questions;
     if(!Array.isArray(merged.nationalEvents))merged.nationalEvents=sd.nationalEvents;
     else sd.nationalEvents.forEach(ne=>{if(!merged.nationalEvents.some(x=>x.id===ne.id))merged.nationalEvents.push(ne);});
     if(!Array.isArray(merged.tournaments))merged.tournaments=sd.tournaments;
     merged.tournaments.forEach(t=>{if(!Array.isArray(t.mediaBefore))t.mediaBefore=[];if(!Array.isArray(t.mediaAfter))t.mediaAfter=[];});
     if(!merged.progress||typeof merged.progress!=='object')merged.progress={};
     const clsMap={s1:'10A1',s2:'10A2',s3:'10A1',s4:'10A3',s5:'10A2',s6:'10A1',s7:'10A3',s8:'10A1'};
     merged.submissions.forEach(s=>{if(!s.className)s.className=clsMap[s.id]||'10A1';});
     return merged;
    }
   }
  }catch(e){}
  return seed();
 },
 _saving:0,
 async save(){
  this._saving++;setSync(true);
  await this.wait();
  try{localStorage.setItem(KEY,JSON.stringify(db));}catch(e){}
  this._saving--;if(this._saving<=0)setSync(false);
 }
};
function persist(){api.save().catch(()=>toast('⚠️ Không lưu được dữ liệu.'));}
function logWebActivity(action,detail,page){
 const role=db&&db.session?db.session.role:null;
 if(!window.SportCoachDB||(role!=='student'&&role!=='teacher'))return;
 const u=db.users&&db.users[role]?db.users[role]:{name:role};
 const uname=db.session.username||(role==='teacher'?'duc.gv@school.edu.vn':'thuha.10a1@school.edu.vn');
 SportCoachDB.logActivity({username:uname,name:u.name,role,action,detail:detail||'',page:page||location.hash||'#/'+role+'/home'});
}
function setSync(busy){
 const el=$('#sync');if(!el)return;
 el.classList.toggle('busy',busy);
 el.querySelector('span:last-child').textContent=busy?'Đang đồng bộ…':(minioOnline?'MinIO Online':'Lưu cục bộ');
}
const MINIO_API='http://localhost:8080/api';
const IS_LOCAL_HOST=/^(localhost|127\.0\.0\.1)$/i.test(location.hostname);
let minioOnline=false;
async function checkMinIO(){
 if(!IS_LOCAL_HOST){minioOnline=false;setSync(false);return false;}
 try{
  const res=await fetch(MINIO_API+'/health',{signal:AbortSignal.timeout(1500)});
  minioOnline=res.ok;
 }catch(e){minioOnline=false;}
 setSync(false);
 return minioOnline;
}
checkMinIO();

/* ================= ÂM THANH TƯƠNG TÁC ================= */
// Tạo âm nhỏ khi người dùng nhấn nút, lưu điểm hoặc xóa dữ liệu.
let soundOn=true,actx=null;
function ac(){if(!actx)actx=new (window.AudioContext||window.webkitAudioContext)();if(actx.state==='suspended')actx.resume();return actx;}
function tone(f,d,type,g,when){if(!soundOn)return;try{const a=ac(),o=a.createOscillator(),gn=a.createGain(),t=a.currentTime+(when||0);o.type=type||'sine';o.frequency.setValueAtTime(f,t);gn.gain.setValueAtTime(g||.08,t);gn.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(gn);gn.connect(a.destination);o.start(t);o.stop(t+d+.02);}catch(e){}}
const sTick=()=>tone(640,.05,'triangle',.05);
const sPop=()=>tone(520,.07,'triangle',.07);
const sOk=()=>{tone(880,.1,'sine',.08);tone(1318,.16,'sine',.06,.07);};
const sDel=()=>tone(240,.12,'sine',.07);

/* ================= THÔNG BÁO VÀ HOÀN TÁC ================= */
// Hiển thị thông báo ngắn và cho phép hoàn tác thao tác vừa thực hiện.
function toast(msg){const z=$('#toastZone');const t=document.createElement('div');t.className='toast';t.textContent=msg;z.appendChild(t);setTimeout(()=>{t.classList.add('out');setTimeout(()=>t.remove(),320);},2600);}
let undoState=null,undoTimer=null;
function offerUndo(msg,fn){
 clearUndo();
 undoState=fn;
 const z=$('#undoZone');
 z.innerHTML='<div class="undo-bar"><span>'+esc(msg)+'</span><button data-action="undo">Hoàn tác</button></div>';
 undoTimer=setTimeout(clearUndo,6000);
}
function clearUndo(){if(undoTimer)clearTimeout(undoTimer);undoTimer=null;undoState=null;$('#undoZone').innerHTML='';}
