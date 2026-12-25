
/* 编辑器。所有图像在本机解码，状态、图片和动画彼此独立。 */
const $=id=>document.getElementById(id);
const emptyPage='<!DOCTYPE html>\n'+document.documentElement.outerHTML;
const slot=$('postcard').outerHTML;
const embedded=JSON.parse($('postcard').textContent);
const canvas=$('scene'),stage=$('stage'),panel=$('panel'),modal=$('modal'),content=$('content');
let reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const smallScreen=matchMedia('(max-width: 920px)');
const templateIds=embedded?.presets||null;
let compact=smallScreen.matches, viewing=!!embedded&&!templateIds, selected=null, hot=null, drag=null;
let targetPhoto='s0',nextFrame=0,nextMode=0,nextId=1,state;
const library=new Map(),past=[],future=[];
const symbols={
  play:'M7 4l13 8L7 20Z',pause:'M8 4v16M16 4v16',
  music:'M9 17V5l12-3v13M9 9l12-3 M9 17a3.5 2.7 -18 1 1-6.7 2 3.5 2.7 -18 1 1 6.7-2 M21 15a3.5 2.7 -18 1 1-6.7 2 3.5 2.7 -18 1 1 6.7-2',
  snow:'M12 2v20M3.34 7l17.32 10M3.34 17 20.66 7M9 4l3 3 3-3M9 20l3-3 3 3M3.8 10.5l4.1-1.1-1.1-4.1M17.2 18.7l-1.1-4.1 4.1-1.1M3.8 13.5l4.1 1.1-1.1 4.1M17.2 5.3l-1.1 4.1 4.1 1.1',
  expand:'M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5',
  shrink:'M3 8h5V3m13 5h-5V3M3 16h5v5m13-5h-5v5',
  download:'M12 3v12m-5-5 5 5 5-5M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4',
  upload:'M12 16V3m-5 5 5-5 5 5M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4',
  undo:'M9 5 3 11l6 6M3 11h11q7 0 7 8',
  redo:'m15 5 6 6-6 6m6-6H10q-7 0-7 8',
  reset:'M3 4v6h6M3.8 9a8.5 8.5 0 1 1 .2 7',
  trash:'M4 6h16M9 6V3h6v3m3 0-.8 13a2 2 0 0 1-2 2H8.8a2 2 0 0 1-2-2L6 6m4 4v7m4-7v7',
  spark:'M10 3c.85 6.85 2.1 8.55 8 9.5-6.3 1.3-7 2.5-8 9.5-1.2-7-2-8.4-8-9.5C8 11.3 9 10 10 3Zm8.5-2v6m-3-3h6M19 16v5m-2.5-2.5h5',
  instant:'M5 4.5 19 2l3 17-14 2.5zM8 6.5l9-1.6 1.5 8.5-9 1.6zM2 6l1.5 12.5M10 13l2-3 2 1.5 1.4-2.3 2.7 2.3',
  sphere:'M20 14a8 8 0 1 1-16 0 8 8 0 0 1 16 0ZM9 6.5V4h6v2.5M12 4V1 M7.5 13a4.5 4.5 0 0 1 3.3-3.5 M15 14l.8 1.4 1.4.6-1.4.6L15 18l-.6-1.4L13 16l1.4-.6Z',
  frame:'M3 4h18v16H3zM6 7h12v10H6zM3 4l3 3m12 0 3-3M3 20l3-3m12 0 3 3',
  wind:'M2.5 8.5h8a3 3 0 1 0-3-3M2 12.5h17A2.5 2.5 0 1 0 16.5 10M5 16.5h8a2.6 2.6 0 1 1-2.6 2.6',
  float:'M2 13q2.5-3 5-1t5 0 5 0 5-1M2 18q2.5-3 5-1t5 0 5 0 5-1M12 9V2m-3 3 3-3 3 3',
  pin:'M8 3h8m-1 0 1 7 3 3v2H5v-2l3-3 1-7m3 12v7',
  plus:'M5 12h14M12 5v14',
  wand:'m3 18 12-12 3 3L6 21Zm9-9 3 3M5 2v6M2 5h6m12 8v6m-3-3h6M20 2v3m-1.5-1.5h3',
  check:'m4.5 12 5 5 10-10',
  hand:'M8 13V5a1.6 1.6 0 1 1 3.2 0v6-3a1.6 1.6 0 1 1 3.2 0v3-2a1.6 1.6 0 1 1 3.2 0v3a1.6 1.6 0 1 1 3.2 0v2.7c0 5-3.6 7-7 7H12c-2 0-3.3-1.1-4.3-2.5L3 12.7q-1-2 1.3-2.2L8 13',
  crop:'M6 2v14a2 2 0 0 0 2 2h14M2 6h14a2 2 0 0 1 2 2v14',
  eye:'M2 12s3-7 10-7 10 7 10 7-3 7-10 7S2 12 2 12Zm13 0a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  copy:'M9 9h12v12H9zM5 15H3V3h12v2',
  x:'M5 5l14 14M19 5 5 19',
  image:'M3 4h18v16H3ZM3 16l6-6 7 7m-4-4 3-3 6 6M17 8h.1',
  html:'m8 6-6 6 6 6m8-12 6 6-6 6M14 3l-4 18'
};
function icon(name){
  return '<svg aria-hidden="true" class="ico" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"><path d="'+symbols[name]+'"/></svg>';
}
document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon));
// 系统偏好减弱动态时先以静态画面打开，用户仍可手动开启动画。
if(reduced){
  document.body.classList.add('motion-choice');$('animate').hidden=false;
  $('animate').onclick=()=>{
    reduced=!reduced;
    $('animate').innerHTML=icon(reduced?'play':'pause');
    $('animate').title=reduced?'播放动画':'暂停动画';
    $('animate').setAttribute('aria-label',$('animate').title);
    if(reduced){bursts=[];render()}
    else{lastFrame=performance.now();requestAnimationFrame(loop)}
  };
}
let noticeId;
function note(t,ms=2550){
  clearTimeout(noticeId);$('message').textContent=t;$('message').classList.add('show');
  noticeId=setTimeout(()=>$('message').classList.remove('show'),ms);
}
function show(title,html,cls=''){
  modal.className=cls;$('modalTitle').textContent=title;content.innerHTML=html;
  if(!modal.open)modal.showModal();
  modal.scrollTop=0;
}
function closeModal(){modal.close();content.replaceChildren()}
$('close').onclick=closeModal;
modal.addEventListener('click',e=>{
  if(e.target===modal){
    const r=modal.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeModal();
  }
});
function confirmAction(title,help,btn,fn){
  show(title,'<p>'+help+'</p><footer><button class="outline" id="no">取消</button><button class="gold" id="yes">'+btn+'</button></footer>');
  $('no').onclick=closeModal;$('yes').onclick=()=>{closeModal();fn()};
}
const pictures=['圣诞小狗','雪山木屋','红帽雪人','冬日小车','松枝小猫','圣诞集市'];
function imageFrom(src){
  return new Promise((resolve,reject)=>{
    const img=new Image();img.onload=()=>resolve(img);img.onerror=()=>reject(new Error('照片文件无法解码'));img.src=src;
  });
}
function keys(){return [...library.keys()].sort((a,b)=>Number(b[0]==='u')-Number(a[0]==='u'))}
function chosen(){return state?.items.find(p=>p.id===selected)}
function getType(id,frame,mode,x,y,size=1,tilt=0){
  return {id:nextId++,photo:id,frame,mode,x,y,size,tilt,seed:nextId*2.448,fx:.5,fy:.5,zoom:1};
}
const slots=[
  [-9,303,-.075,1],[-110,478,-.139,1.03],[114,462,.128,1.03],
  [-204,679,-.108,1.06],[-9,635,.09,1.09],[199,684,.124,1.02],
  [0,776,-.04,.89],[222,551,.11,.85],[-224,549,-.12,.84],[14,490,-.08,.82],
  [-116,767,.06,.83],[115,762,-.07,.83],[99,345,-.09,.78],[-108,350,.07,.78]
];
function initial(){
  if(templateIds){
    const base=JSON.parse(JSON.stringify(embedded.state));
    base.items.forEach(p=>p.id=nextId++);return base;
  }
  const frames=[0,1,0,0,0,1],order=[0,2,1,3,4,5];
  return {snow:false,items:order.map((n,i)=>{
    const [x,y,t,s]=slots[i];
    return getType('s'+n,frames[i],0,x,y,s,t);
  })};
}
// 居中错落排列，在同一棵树上保持从树尖向外扩展的轮廓。
function arrange(ids,count,frame,mode){
  const rows=[
    [],[1],[1,1],[1,2],[1,1,2],[1,2,2],[1,2,3],[1,2,1,3],[1,2,2,3],[1,2,3,3],
    [1,2,3,4],[1,2,2,3,3],[1,2,2,3,4],[1,2,3,3,4],[1,2,3,4,4],[1,2,3,4,5],
    [1,2,2,3,4,4],[1,2,2,3,4,5],[1,2,3,3,4,5]
  ][count];
  const a=[],rand=generator(2425+count);
  for(let i=0;i<rows.length;i++){
    const n=rows[i],f=rows.length===1?.49:i/(rows.length-1);
    const yc=count<=3?339+f*306:count<=6?294+f*407:count<=10?276+f*443:257+f*488;
    for(let j=0;j<n;j++){
      const offset=n===1?0:2*j/(n-1)-1;
      const width=(yc-110)*.42*(n===2?.75:n===3?.86:1);
      let x=n===1?(rows.length===1?0:(i%2?1:-1)*(count===2?62:12)):width*offset;
      let y=yc+(j%2===1?-1:1)*(count>10?rand(2,6):rand(6,16));
      if(count===6){[x,y]=slots[a.length]}
      const size=count===1?1.54:count<5?1.22:count<7?1.04:count<=10?.91:count<=13?.81:.709;
      const t=(a.length%2?1:-1)*rand(.045,.14);
      a.push(getType(ids[a.length%ids.length],frame,mode,x,y,size,t));
    }
  }
  return a;
}
function constrain(p){
  p.y=clamp(p.y,211+p.size*21,824-40*p.size);
  const edge=max(10,(p.y-120)*.525+22-27*p.size);
  p.x=clamp(p.x,-edge,edge);
}
function findSpace(size,from){
  let best=-1e9,x=0,y=500;
  function check(xp,yp,bonus){
    let score=999;
    for(const p of state.items){
      const d=Math.hypot(p.x-xp,(p.y-yp)*.92);
      score=min(score,d-(p.size+size)*52);
    }
    if(from)bonus-=.15*Math.hypot(from.x-xp,from.y-yp);
    score=min(26,score)+bonus;
    if(score>best){x=xp;y=yp;best=score}
  }
  slots.forEach(([x,y],i)=>check(x,y,15-i*.7));
  for(let yp=254;yp<781;yp+=16){
    const edge=(yp-120)*.49;
    for(let xp=-edge;xp<=edge;xp+=17)check(xp,yp,0);
  }
  return [x,y];
}
function putPhoto(id,where,from){
  if(state.items.length>=32){note('树上已有 32 张照片，请先取下几张。');return}
  const size=from?.size??(state.items.length>10?.79:.97);
  const [x,y]=where||findSpace(size,from);
  const p=getType(id,from?.frame??nextFrame,from?.mode??nextMode,x,y,size,state.items.length%2?.083:-.093);
  if(from){p.fx=from.fx;p.fy=from.fy;p.zoom=from.zoom}
  constrain(p);
  mutate(()=>{state.items.push(p);selected=null});
  physics.set(p.id,{a:.18,v:-.6});celebrate(p.x,p.y);
  note('已挂上照片，可拖动调整位置',1550);
}
let db=null, saveTimer=0, storageIssue=false;
const storageKey=location.pathname;
function openStore(){
  return new Promise((resolve,reject)=>{
    const req=indexedDB.open('ChristmasPhotoTree_Local_v1',1);
    req.onupgradeneeded=()=>req.result.createObjectStore('works');
    req.onsuccess=()=>{db=req.result;db.onversionchange=()=>db.close();resolve(db)};
    req.onerror=req.onblocked=()=>reject(new Error('存储不可用'));
  });
}
function readStore(){
  return new Promise((resolve,reject)=>{
    const req=db.transaction('works').objectStore('works').get(storageKey);
    req.onsuccess=()=>resolve(req.result);req.onerror=reject;
  });
}
function snapshot(usedOnly){
  const used=new Set(state.items.map(p=>p.photo));
  const photos=[...library].filter(([id,p])=>p.data&&(!usedOnly||used.has(id))).map(([id,p],i)=>({id,data:p.data,name:usedOnly?'照片 '+(i+1):p.name}));
  return {version:1,state,photos};
}
function saveError(){
  if(!storageIssue)note('浏览器无法自动保存，请用「保存作品」备份动态网页。',5500);
  storageIssue=true;
}
function persist(){
  if(embedded)return;
  if(!db){saveError();return}
  try{
    const tx=db.transaction('works','readwrite');
    tx.objectStore('works').put(snapshot(false),storageKey);
    tx.onabort=tx.onerror=saveError;
  }catch{saveError()}
}
function saveSoon(){
  if(embedded)return;
  clearTimeout(saveTimer);saveTimer=setTimeout(()=>{saveTimer=0;persist()},300);
}
window.addEventListener('pagehide',()=>{if(saveTimer){clearTimeout(saveTimer);persist()}});
async function restore(data){
  if(!data||data.version!==1)return false;
  const records=await Promise.all(data.photos.map(async p=>{
    if(!/^data:image\/(jpeg|webp|png);base64,/.test(p.data))throw Error('图片格式不符');
    const el=await imageFrom(p.data);return [p.id,{...p,el,w:el.width,h:el.height,left:0,top:0}];
  }));
  records.forEach(([id,p])=>library.set(id,p));
  if(data.state.items.some(p=>!library.has(p.photo)))return false;
  state=JSON.parse(JSON.stringify(data.state));delete state.wish;nextId=max(nextId,...state.items.map(p=>p.id+1));
  if(records.length)targetPhoto=records[0][0];
  return true;
}
function record(before){
  if(before===JSON.stringify(state))return;
  past.push(before);if(past.length>75)past.shift();
  future.length=0;saveSoon();
}
function mutate(fn){
  const prev=JSON.stringify(state);fn();record(prev);sync();
}
function historyStep(a,b){
  if(!a.length||drag)return;
  b.push(JSON.stringify(state));state=JSON.parse(a.pop());
  if(!chosen())selected=null;physics.clear();sync();resize();saveSoon();
}
$('undo').onclick=()=>historyStep(past,future);
$('redo').onclick=()=>historyStep(future,past);
$('reset').onclick=()=>confirmAction('重新装饰','恢复初始挂饰和飘雪设置。你导入的照片会留在照片库里。','重置圣诞树',()=>{
  selected=null;targetPhoto=templateIds?.[0]??'s0';nextFrame=nextMode=0;mutate(()=>state=initial());resize();
});
$('clear').onclick=()=>confirmAction('取下全部照片','树上的照片会全部取下，照片库和灯饰保留。你可以随时撤销。','全部取下',()=>mutate(()=>{state.items=[];selected=null}));
function tiles(el,ids,selectedSet,onChoose,canDrag=false){
  el.replaceChildren();
  for(const id of ids){
    const photo=library.get(id);
    const b=document.createElement('button');
    b.className='tile';b.dataset.id=id;b.title=photo.name;b.setAttribute('aria-label',photo.name);
    const thumb=buffer(220,220);
    drawCover(thumb,photo,0,0,thumb.canvas.width,thumb.canvas.height);
    b.append(thumb.canvas);b.insertAdjacentHTML('beforeend','<i>'+icon('check')+'</i>');
    b.onclick=()=>onChoose(id);
    if(canDrag)b.addEventListener('pointerdown',e=>dragFromTile(e,thumb.canvas,id));
    el.append(b);
  }
  mark(el,selectedSet);
}
function mark(el,selectedSet){
  for(const b of el.children){
    const on=selectedSet.has(b.dataset.id);
    b.classList.toggle('on',on);b.setAttribute('aria-pressed',String(on));
  }
}
function choosePhoto(id){
  const p=chosen();
  if(p){
    if(id===p.photo)return;
    mutate(()=>Object.assign(p,{photo:id,zoom:1,fx:.5,fy:.5}));celebrate(p.x,p.y);
  }else{targetPhoto=id;sync()}
}
function renderLibrary(){
  tiles($('tiles'),keys(),new Set([chosen()?.photo??targetPhoto]),choosePhoto,true);
  $('manage').hidden=!keys().some(id=>id[0]==='u'&&!templateIds?.includes(id));
}
function switchOpt(el,value){
  [...el.children].forEach((b,i)=>{b.classList.toggle('on',i===value);b.setAttribute('aria-pressed',String(i===value))});
}
function sync(){
  const p=chosen();
  if(selected&&!p)selected=null;
  document.body.classList.toggle('editing',!!p);
  $('panelTitle').textContent=p?'编辑挂饰':'装饰圣诞树';
  $('libraryHeading').textContent=p?'更换照片':'照片库';
  if(p)$('size').value=Math.round(p.size*100);
  mark($('tiles'),new Set([p?.photo??targetPhoto]));
  switchOpt($('frames'),p?.frame??nextFrame);
  switchOpt($('motions'),p?.mode??nextMode);
  $('undo').disabled=!past.length;$('redo').disabled=!future.length;
  $('clear').disabled=state.items.length===0;
  const caption=state.snow?'关闭飘雪':'开启飘雪';
  $('snow').title=caption;$('snow').setAttribute('aria-label',caption);$('snow').setAttribute('aria-pressed',state.snow);
  const inUse=new Set(state.items.map(p=>p.id));
  for(const k of physics.keys())if(!inUse.has(k))physics.delete(k);
  if(vp)render();
}
function select(id){
  selected=id;sync();
  if(id){
    const b=$('tiles').querySelector('.on');
    if(b){
      const r=b.getBoundingClientRect(),t=$('tiles').getBoundingClientRect();
      if(r.bottom>t.bottom+1||r.top<t.top-1)$('tiles').scrollTop+=r.top-t.top;
    }
    if(compact){
      const bottom=panel.getBoundingClientRect().bottom;
      if(bottom>innerHeight)document.body.scrollTo({top:max(0,panel.offsetTop+panel.offsetHeight-innerHeight),behavior:reduced?'instant':'smooth'});
    }
  }
}
for(let [id,attr] of [['frames','frame'],['motions','mode']]){
  $(id).onclick=e=>{
    const b=e.target.closest('button');if(!b)return;
    const val=Number(b.dataset.index),p=chosen();
    if(p)mutate(()=>p[attr]=val);
    else{if(attr==='frame')nextFrame=val;else nextMode=val;sync()}
  };
}
let beforeScale;
$('size').oninput=()=>{
  const p=chosen();if(!p)return;
  beforeScale??=JSON.stringify(state);p.size=+$('size').value/100;constrain(p);render();
};
$('size').onchange=()=>{if(beforeScale){record(beforeScale);beforeScale=null;sync()}};
$('finish').onclick=()=>{select(null);if(compact)document.body.scrollTo({top:0,behavior:'smooth'})};
$('add').onclick=()=>{putPhoto(targetPhoto);reveal()};
$('clone').onclick=()=>{const p=chosen();if(p)putPhoto(p.photo,null,p);reveal()};
$('remove').onclick=()=>mutate(()=>{state.items=state.items.filter(p=>p.id!==selected);selected=null});
$('snow').onclick=()=>mutate(()=>state.snow=!state.snow);
function reveal(){if(compact)document.body.scrollTo({top:0,behavior:reduced?'instant':'smooth'})}
function openPhoto(p){
  if(!p)return;const photo=library.get(p.photo);
  show('照片预览','<canvas id="large" aria-label="完整照片"></canvas>','photo');
  const c=$('large');c.width=photo.w;c.height=photo.h;
  c.getContext('2d').drawImage(photo.el,photo.left,photo.top,photo.w,photo.h,0,0,c.width,c.height);
  c.onclick=closeModal;
}
$('viewPhoto').onclick=()=>openPhoto(chosen());
$('crop').onclick=()=>{
  const obj=chosen();if(!obj)return;
  const copy={...obj},photo=library.get(obj.photo);
  show('调整取景','<canvas id="cropBox" width="492" height="'+(obj.frame===2?564:492)+'"></canvas><div class="row count"><label for="zoom">缩放</label><input type="range" id="zoom" min="100" max="350" value="'+Math.round(100*copy.zoom)+'"></div><p class="note">拖动照片选择要放进相框的部分。</p><footer><button class="outline" id="center">居中</button><button class="gold" id="cropOK">确定</button></footer>');
  const el=$('cropBox');el.classList.toggle('round',copy.frame===1);
  const refresh=()=>drawCover(el.getContext('2d'),photo,0,0,el.width,el.height,copy);
  refresh();let down;
  el.onpointerdown=e=>{down={x:e.clientX,y:e.clientY,u:copy.fx,v:copy.fy};el.setPointerCapture(e.pointerId)};
  el.onlostpointercapture=()=>down=null;
  el.onpointermove=e=>{
    if(!down)return;
    const s=max(el.clientWidth/photo.w,el.clientHeight/photo.h)*copy.zoom;
    const dx=photo.w*s-el.clientWidth,dy=photo.h*s-el.clientHeight;
    copy.fx=dx<1?.5:clamp(down.u-(e.clientX-down.x)/dx,0,1);
    copy.fy=dy<1?.5:clamp(down.v-(e.clientY-down.y)/dy,0,1);refresh();
  };
  $('zoom').oninput=e=>{copy.zoom=+e.target.value/100;refresh()};
  $('center').onclick=()=>{copy.zoom=1;copy.fx=copy.fy=.5;$('zoom').value=100;refresh()};
  $('cropOK').onclick=()=>{closeModal();mutate(()=>Object.assign(obj,copy))};
};
function batch(newIds){
  const uploads=keys().filter(id=>id.startsWith('u'));
  let one=!newIds&&uploads.length===1&&targetPhoto===uploads[0],single=newIds?.[0]||targetPhoto;
  const pickable=newIds||(uploads.length?uploads:keys());
  const picked=new Set(pickable.slice(0,18));
  let count=clamp(max(6,picked.size),1,18);
  const order=keys();
  show('批量装饰','<div class="tabs"><button class="outline" id="same">单图铺满</button><button class="outline" id="mix">多图混搭</button></div>'+
    '<div class="between"><h3 id="pickText"></h3><button class="text-btn" id="all"></button></div><div class="grid" id="pickGrid"></div>'+
    '<div class="row count"><label for="amount">数量</label><input type="range" id="amount" min="1" max="18"><span id="number"></span></div>'+
    '<p class="note" id="batchInfo"></p><footer><button id="goBatch" class="gold">'+icon('wand')+'挂满圣诞树</button></footer>');
  const grid=$('pickGrid');grid.classList.toggle('many',order.length>6);
  function refresh(){
    $('same').classList.toggle('on',one);$('mix').classList.toggle('on',!one);
    $('pickText').textContent=one?'选一张照片':'已选 '+picked.size+' 张';
    $('all').hidden=one;
    $('all').textContent=picked.size?'清空选择':order.length>18?'选前 18 张':'全选';
    $('amount').value=count;$('number').textContent=count+' 个';
    mark(grid,one?new Set([single]):picked);
    $('goBatch').disabled=!one&&(!picked.size||picked.size>count);
    $('batchInfo').textContent=(!one&&picked.size>count)?'已选照片多于挂饰数量，请减少选择或增加数量。':
      (!one&&picked.size===0)?'请至少选择一张照片。':'将替换树上的照片，沿用面板中的相框和悬挂方式。'+(!one&&picked.size<count?'数量不足时会循环使用。':'')+'可撤销。';
  }
  tiles(grid,order,picked,id=>{
    if(one)single=id;
    else{
      if(picked.has(id))picked.delete(id);
      else {picked.add(id);count=min(18,max(count,picked.size))}
    }
    refresh();
  });
  $('same').onclick=()=>{one=true;refresh()};$('mix').onclick=()=>{one=false;refresh()};
  $('all').onclick=()=>{if(picked.size)picked.clear();else{order.slice(0,18).forEach(id=>picked.add(id));count=min(18,max(count,picked.size))}refresh()};
  $('amount').oninput=e=>{count=+e.target.value;refresh()};
  $('goBatch').onclick=()=>{
    const ids=one?[single]:[...picked];if(!ids.length)return;
    closeModal();targetPhoto=ids[0];selected=null;
    mutate(()=>state.items=arrange(ids,count,nextFrame,nextMode));
    for(const p of state.items)celebrate(p.x,p.y,9);
    reveal();note('已挂好 '+count+' 个照片挂饰');
  };
  refresh();
}
$('batch').onclick=()=>batch();
let importing=false;
$('upload').onclick=()=>$('file').click();
$('file').onchange=async e=>{const files=[...e.target.files];e.target.value='';await importFiles(files)};
async function importFiles(files){
  if(importing||!files.length)return;
  importing=true;$('upload').disabled=true;
  const done=[];let skipped=0;
  for(let i=0;i<files.length;i++){
    const f=files[i];
    note('正在读取照片 '+(i+1)+' / '+files.length,15000);
    if(!f.type.startsWith('image/')||f.type.includes('svg')){skipped++;continue}
    const src=URL.createObjectURL(f);
    try{
      const el=await imageFrom(src);
      if(!el.naturalWidth||!el.naturalHeight)throw Error();
      const scale=min(1,1440/max(el.naturalWidth,el.naturalHeight));
      const w=max(1,Math.round(scale*el.naturalWidth)),h=max(1,Math.round(scale*el.naturalHeight));
      const c=buffer(w,h);c.fillStyle='#f6f0df';c.fillRect(0,0,w,h);
      c.imageSmoothingQuality='high';c.drawImage(el,0,0,w,h);
      const data=c.canvas.toDataURL('image/jpeg',.91);
      const id='u'+Date.now().toString(36)+'-'+i+'-'+Math.random().toString(36).slice(2,8);
      library.set(id,{el:await imageFrom(data),data,name:f.name,left:0,top:0,w,h});done.push(id);
    }catch{skipped++}finally{URL.revokeObjectURL(src)}
  }
  importing=false;$('upload').disabled=false;
  if(!done.length){note('未读到照片，请选择 JPG、PNG 或 WebP 等图片。',4600);return}
  targetPhoto=done[0];
  const wasEditing=!!chosen();
  renderLibrary();$('tiles').scrollTop=0;saveSoon();
  if(done.length===1){
    choosePhoto(done[0]);
    note((wasEditing?'已更换照片':'照片已选中，点击「挂上照片」')+(skipped?'，另有 '+skipped+' 张未能读取。':''),3500);
  }else{
    selected=null;sync();batch(done);
    if(skipped||done.length>18){
      const warning=document.createElement('p');warning.className='note';
      warning.textContent=(skipped?skipped+' 张图片无法读取。':'')+(done.length>18?'每次最多批量挂 18 张，其他照片仍保留在照片库。':'');
      content.prepend(warning);
    }
    $('message').classList.remove('show');
  }
}
$('manage').onclick=()=>{
  const ids=keys().filter(id=>id[0]==='u'&&!templateIds?.includes(id)),remove=new Set();
  show('管理上传照片','<p>选择要从本机照片库移除的图片。在树上使用的相同照片也会被取下。</p><div id="manageGrid" class="grid many"></div><footer><button class="outline" id="keep">取消</button><button id="forget" class="gold" disabled>移除照片</button></footer>');
  tiles($('manageGrid'),ids,remove,id=>{
    if(remove.has(id))remove.delete(id);else remove.add(id);
    mark($('manageGrid'),remove);$('forget').disabled=!remove.size;
  });
  $('keep').onclick=closeModal;
  $('forget').onclick=()=>confirmAction('移除 '+remove.size+' 张照片','这会清除本页的撤销历史，无法恢复。你的原始文件不受影响。','确认移除',()=>{
    for(const id of remove)library.delete(id);
    state.items=state.items.filter(p=>!remove.has(p.photo));
    if(remove.has(targetPhoto))targetPhoto=templateIds?.[0]??'s0';
    past.length=future.length=0;frameCache.clear();
    renderLibrary();sync();persist();note('已从本页移除');
  });
};
// 从相册拖到树上，或拖入本地文件。
function point(x,y){
  const r=canvas.getBoundingClientRect();
  return [(x-r.left-vp.cx)/vp.s,(y-r.top-vp.y)/vp.s];
}
function dragFromTile(e,thumb,id){
  if(e.button!==0||e.pointerType==='touch')return;
  const b=e.currentTarget;let ghost=null;
  b.setPointerCapture(e.pointerId);
  function move(ev){
    if(!ghost&&Math.hypot(ev.clientX-e.clientX,ev.clientY-e.clientY)>7){
      ghost=document.createElement('canvas');ghost.width=ghost.height=147;ghost.className='ghost';
      ghost.getContext('2d').drawImage(thumb,0,0,147,147);document.body.append(ghost);
    }
    if(ghost){ghost.style.left=ev.clientX+'px';ghost.style.top=ev.clientY+'px'}
  }
  function end(ev){
    b.removeEventListener('pointermove',move);b.removeEventListener('pointerup',end);b.removeEventListener('pointercancel',end);
    if(ghost){
      ghost.remove();b.addEventListener('click',ev=>ev.stopImmediatePropagation(),{capture:true,once:true});
      if(ev.type==='pointerup'){
        const a=point(ev.clientX,ev.clientY);
        if(abs(a[0])<410&&a[1]>130&&a[1]<877){targetPhoto=id;putPhoto(id,a)}
        else note('请把照片拖到树枝上');
      }
    }
  }
  b.addEventListener('pointermove',move);b.addEventListener('pointerup',end);b.addEventListener('pointercancel',end);
}
let dropTimeout;
window.addEventListener('dragover',e=>{
  e.preventDefault();
  if(viewing||modal.open||!e.dataTransfer.types.includes('Files'))return;
  $('dropArea').classList.add('over');clearTimeout(dropTimeout);
  dropTimeout=setTimeout(()=>$('dropArea').classList.remove('over'),220);
});
window.addEventListener('drop',e=>{
  e.preventDefault();$('dropArea').classList.remove('over');
  if(!viewing&&!modal.open)importFiles([...e.dataTransfer.files]);
});
function begin(e){
  if(!vp||drag||e.button>0)return;
  const [x,y]=point(e.clientX,e.clientY),obj=locate(x,y);
  if(!obj){if(!viewing&&selected)select(null);return}
  drag={obj,x,y,sx:obj.x,sy:obj.y,prev:JSON.stringify(state),start:e.clientX,last:e.clientX,vel:0,
    id:e.pointerId,active:false};
  if(e.pointerId!=null)canvas.setPointerCapture(e.pointerId);
  if(!viewing)canvas.style.cursor='grabbing';
}
function moveOrnament(e){
  if(!vp)return;
  const [x,y]=point(e.clientX,e.clientY);
  if(!drag){
    const p=locate(x,y);hot=p?.id||null;
    canvas.style.cursor=!p?'default':viewing?'zoom-in':'grab';if(reduced)render();return;
  }
  if(viewing||e.pointerId!==drag.id)return;
  if(Math.hypot(x-drag.x,y-drag.y)*vp.s>4)drag.active=true;
  if(!drag.active)return;
  const p=drag.obj;
  drag.vel=clamp((e.clientX-drag.last)*.075,-1.65,1.65);drag.last=e.clientX;
  p.x=drag.sx+x-drag.x;p.y=drag.sy+y-drag.y;
  constrain(p);render();
}
function end(e,canceled=false){
  if(!drag||drag.id!==e.pointerId)return;
  const d=drag;drag=null;canvas.style.cursor='default';
  if(canceled){d.obj.x=d.sx;d.obj.y=d.sy;render();return}
  if(viewing){openPhoto(d.obj);return}
  if(d.active){
    record(d.prev);physics.set(d.obj.id,{a:0,v:d.vel});
    celebrate(d.obj.x,d.obj.y,10);sync();
  }else select(d.obj.id);
}
canvas.onpointerdown=e=>{if(e.pointerType!=='touch')begin(e)};
canvas.onpointermove=e=>{if(e.pointerType!=='touch')moveOrnament(e)};
canvas.onpointerup=e=>end(e);
canvas.onpointercancel=e=>end(e,true);
canvas.onpointerleave=()=>{hot=null;if(reduced)render()};
canvas.ondblclick=e=>openPhoto(locate(...point(e.clientX,e.clientY)));
canvas.addEventListener('touchstart',e=>{
  if(!vp||e.touches.length!==1)return;
  begin(e.touches[0]);if(drag)e.preventDefault();
},{passive:false});
canvas.addEventListener('touchmove',e=>{
  if(drag){e.preventDefault();moveOrnament(e.touches[0])}
},{passive:false});
canvas.addEventListener('touchend',e=>{if(drag)end(e.changedTouches[0])});
canvas.addEventListener('touchcancel',e=>{if(drag)end(e.changedTouches[0],true)});
function setView(isViewing){
  viewing=isViewing;selected=null;hot=null;if(viewing)$('message').classList.remove('show');document.body.classList.toggle('viewing',viewing);
  sync();resize();reveal();
}
$('preview').onclick=()=>setView(true);$('return').onclick=()=>setView(false);
window.addEventListener('keydown',e=>{
  if(!state||modal.open||drag)return;
  if(e.key==='Escape'){if(viewing)setView(false);else select(null);return}
  if(viewing)return;
  const key=e.key.toLowerCase();
  if((e.ctrlKey||e.metaKey)&&['z','y'].includes(key)){
    e.preventDefault();$(key==='y'||e.shiftKey?'redo':'undo').click();return;
  }
  if(e.target.tagName==='INPUT')return;
  if(key==='delete'&&selected)$('remove').click();
  if(key==='['||key===']'){
    const index=state.items.findIndex(p=>p.id===selected),n=state.items.length;
    if(n)select(state.items[(index+n+(key==='['?-1:1))%n].id);
  }
  const p=chosen();
  if(p&&e.key.startsWith('Arrow')){
    e.preventDefault();const amount=e.shiftKey?12:3;
    mutate(()=>{
      p.x+=amount*((key==='arrowright')-(key==='arrowleft'));
      p.y+=amount*((key==='arrowdown')-(key==='arrowup'));constrain(p);
    });
  }
});

// 用 Web Audio 合成八音盒音色，旋律取自公版圣诞颂歌 We Wish You a Merry Christmas。
let audioCtx,musicGain,musicTimer,playing=false;
const score='67 72 72:0.5 74:0.5 72:0.5 71:0.5 69 69 69 74 74:0.5 76:0.5 74:0.5 72:0.5 71 67 67 76 76:0.5 77:0.5 76:0.5 74:0.5 72 69 67:0.5 67:0.5 69 74 71 72:2 67 72 72 72 71:2 71 72 71 69 67:2 74 76 74 72 79 67 67:0.5 67:0.5 69 74 71 72:4 0:2'.split(' ').map(s=>s.split(':').map(Number));
function bell(n,t,g){
  const f=440*pow(2,(n-69)/12);
  for(const [ratio,amp,len] of [[1,1,2.1],[2.003,.31,.9],[3.014,.07,.45],[4.12,.033,.19]]){
    const osc=audioCtx.createOscillator(),env=audioCtx.createGain();
    osc.frequency.value=f*ratio;
    env.gain.setValueAtTime(0,t);env.gain.linearRampToValueAtTime(g*amp,t+.017);
    env.gain.exponentialRampToValueAtTime(.00001,t+len);
    osc.connect(env).connect(musicGain);osc.start(t);osc.stop(t+len+.01);
  }
}
$('audio').onclick=async()=>{
  if(!playing){
    try{
      audioCtx??=new (window.AudioContext||window.webkitAudioContext)();await audioCtx.resume();
      musicGain=audioCtx.createGain();musicGain.gain.value=.36;musicGain.connect(audioCtx.destination);
      let when=audioCtx.currentTime+.08, step=0, beat=-1;
      const play=()=>{
        when=max(when,audioCtx.currentTime+.01);
        while(when<audioCtx.currentTime+.45){
          const [n,d=1]=score[step];if(n)bell(n,when,.158);
          if(beat%3===0&&n)bell([48,53,50,55,52,53,55,48,48,55,53,48,53,48,55,48][floor(beat/3)%16],when,.094);
          when+=d*.53;beat+=d;step++;
          if(step===score.length){step=0;beat=-1}
        }
      };
      play();musicTimer=setInterval(play,150);playing=true;
    }catch{note('此浏览器暂时无法播放音乐。');return}
  }else{
    clearInterval(musicTimer);musicGain.gain.setTargetAtTime(0,audioCtx.currentTime,.065);
    const old=musicGain;setTimeout(()=>old.disconnect(),550);playing=false;
  }
  const label=playing?'暂停音乐':'播放音乐';
  $('audio').setAttribute('aria-pressed',playing);$('audio').title=label;$('audio').setAttribute('aria-label',label);
};
function download(blob,name){
  const url=URL.createObjectURL(blob),a=document.createElement('a');
  a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),45000);
}
function presetData(ids){
  const data=snapshot(false);
  data.presets=ids;
  data.photos=data.photos.filter(p=>ids.includes(p.id)).map((p,i)=>({...p,name:'预设照片 '+(i+1)}));
  data.state=JSON.parse(JSON.stringify(state));
  data.state.items.forEach((p,i)=>{
    if(!ids.includes(p.photo))Object.assign(p,{photo:ids[i%ids.length],zoom:1,fx:.5,fy:.5});
  });
  return data;
}
function choosePresets(){
  const ids=keys(),selectedIds=new Set(state.items.map(p=>p.photo));
  show('制作装饰模板',
    '<div class="between"><h3 id="presetLabel"></h3><button class="text-btn" id="presetAll"></button></div>'+
    '<div class="grid many" id="presetGrid"></div><p class="note">打开模板会直接进入装饰面板。只有勾选的照片会出现在照片库中，打开后仍可上传新照片。</p>'+
    '<p class="note">模板保留当前布局，用选中的图片替换未勾选的挂饰。请确认这些照片可以分享，包括取景框外的画面。</p>'+
    '<footer><button class="outline" id="backToSave">返回</button><button class="gold" id="savePreset">'+icon('download')+'保存模板</button></footer>');
  function refresh(){
    mark($('presetGrid'),selectedIds);
    $('presetAll').textContent=selectedIds.size?'清空选择':'全选';
    $('presetLabel').textContent='已选 '+selectedIds.size+' 张预设照片';
    $('savePreset').disabled=!selectedIds.size;
  }
  tiles($('presetGrid'),ids,selectedIds,id=>{
    if(selectedIds.has(id))selectedIds.delete(id);else selectedIds.add(id);refresh();
  });
  $('presetAll').onclick=()=>{if(selectedIds.size)selectedIds.clear();else ids.forEach(id=>selectedIds.add(id));refresh()};
  $('backToSave').onclick=()=>$('save').click();
  $('savePreset').onclick=()=>{
    const data=presetData([...selectedIds]);closeModal();
    download(portable(data),'我的圣诞树模板.html');note('已生成包含 '+selectedIds.size+' 张预设照片的装饰模板');
  };
  refresh();
}
function portable(data=snapshot(true)){
  // 用尚未初始化的空模板重建页面，避免导出不在树上的私有照片或文件名。
  const payload=JSON.stringify(data).replace(/</g,'\\u003c');
  const html=emptyPage.replace(slot,()=>'<script id="postcard" type="application/json">'+payload+'<\/script>');
  return new Blob([html],{type:'text/html;charset=utf-8'});
}
$('save').onclick=()=>{
  show('保存作品',
    '<button class="saveCard" id="png"><i>'+icon('image')+'</i><div><span>高清图片</span><small>PNG · 2880 × 1800，适合分享和打印</small></div></button>'+
    '<button class="saveCard" id="web"><i>'+icon('html')+'</i><div><span>动态网页</span><small>HTML · 保留动画，可离线打开和继续编辑</small></div></button>'+
    '<button class="saveCard" id="template"><i>'+icon('instant')+'</i><div><span>装饰模板</span><small>HTML · 自选初始照片，打开后可以继续装饰</small></div></button>'+
    '<p class="note">'+(embedded?'当前为独立作品，修改后请重新保存动态网页。':storageIssue?'本浏览器无法自动保存。':'编辑进度会自动保存在本机浏览器。')+'动态网页仅包含树上用到的上传照片，包含取景框外的画面。</p>');
  $('template').onclick=choosePresets;
  $('png').onclick=()=>{
    closeModal();note('正在生成高清图片…');
    still().toBlob(blob=>{
      if(!blob){note('图片生成失败，请尝试保存动态网页。');return}
      download(blob,'圣诞拾光.png');note('已生成高清图片');
    },'image/png');
  };
  $('web').onclick=()=>{closeModal();download(portable(),'我的圣诞树.html');note('已生成动态网页')};
};
async function init(){
  const assets=JSON.parse($('assets').textContent);
  const [background,gifts,atlas]=await Promise.all([imageFrom(assets.room),imageFrom(assets.gifts),imageFrom(assets.library)]);
  room=background;
  for(let i=0;i<6;i++){
    library.set('s'+i,{el:atlas,name:pictures[i],left:i%3*512+4,top:floor(i/3)*512+4,w:504,h:504});
  }
  if(!embedded)state=initial();tree=treeArt(gifts);
  if(embedded){
    await restore(embedded);
    if(templateIds){
      for(const id of keys())if(!templateIds.includes(id))library.delete(id);
      targetPhoto=templateIds[0];
    }
  }else{
    try{
      await Promise.race([openStore(),new Promise((_,reject)=>setTimeout(reject,2500))]);
      await restore(await readStore());
    }catch{saveError()}
  }
  renderLibrary();setView(viewing);
  document.body.classList.add('ready');
  let awaiting;
  const fit=()=>{
    cancelAnimationFrame(awaiting);
    awaiting=requestAnimationFrame(()=>{
      compact=smallScreen.matches;resize();
    });
  };
  new ResizeObserver(fit).observe(stage);
  window.addEventListener('resize',fit);smallScreen.addEventListener('change',fit);
  if(!reduced)requestAnimationFrame(loop);
}
init().catch(err=>{console.error(err);$('boot').textContent='圣诞树加载失败，请用新版 Chrome 或 Edge 打开完整的 HTML 文件。'});

