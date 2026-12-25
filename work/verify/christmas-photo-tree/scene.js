/* 圣诞拾光 · 可复现的针叶、挂饰和雪夜。场景坐标以 1000 为高度，树干 x = 0。 */
'use strict';
const TAU=Math.PI*2, {sin,cos,sqrt,abs,floor,min,max,PI,pow}=Math;
const clamp=(x,a,b)=>max(a,min(b,x));
function generator(seed){
  return (a=0,b=1)=>{
    seed=Math.imul(1664525,seed)+1013904223>>>0;
    return a+(b-a)*seed/4294967296;
  };
}
function buffer(w,h,scale=1){
  const el=document.createElement('canvas');
  el.width=Math.round(w*scale); el.height=Math.round(h*scale);
  const c=el.getContext('2d'); c.scale(scale,scale);
  return c;
}
function gradient(g,...colors){
  colors.forEach((s,i)=>Array.isArray(s)?g.addColorStop(s[0],s[1]):g.addColorStop(i/(colors.length-1),s));
  return g;
}
function dot(c,x,y,r,fill){
  c.beginPath(); c.arc(x,y,r,0,TAU); c.fillStyle=fill; c.fill();
}
function oval(c,x,y,w,h,fill,rotation=0){
  c.beginPath(); c.ellipse(x,y,w,h,rotation,0,TAU); c.fillStyle=fill; c.fill();
}
function poly(c,p,fill,stroke,lw=1){
  c.beginPath(); c.moveTo(p[0],p[1]);
  for(let j=2;j<p.length;j+=2)c.lineTo(p[j],p[j+1]);
  c.closePath();
  if(fill){ c.fillStyle=fill; c.fill(); }
  if(stroke){ c.strokeStyle=stroke; c.lineWidth=lw; c.stroke(); }
}
function line(c,x,y,u,v,col,lw=1){
  c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.strokeStyle=col;c.lineWidth=lw;c.stroke();
}
function box(c,x,y,w,h,r,fill,stroke,lw=1){
  c.beginPath(); c.roundRect(x,y,w,h,r);
  if(fill){c.fillStyle=fill;c.fill()}
  if(stroke){c.strokeStyle=stroke;c.lineWidth=lw;c.stroke()}
}
function glow(c,x,y,w,h,col,opacity=1){
  c.save(); c.translate(x,y); c.scale(w,h);
  c.globalAlpha*=opacity;
  dot(c,0,0,1,gradient(c.createRadialGradient(0,0,0,0,0,1),col,[.36,col+'91'],col+'00'));
  c.restore();
}
function sprite(size,draw,scale=2){
  const c=buffer(size,size,scale);c.translate(size*.5,size*.5);draw(c);return c.canvas;
}
const sparks=sprite(100,c=>{
  glow(c,0,0,46,46,'#ff8309',.12);
  glow(c,0,0,25,25,'#ffac37',.32);
  glow(c,0,0,13,13,'#ffc052',.72);
  glow(c,0,0,7,7,'#fff694',1);
  dot(c,0,0,4.6,'#fff4b7');dot(c,0,0,3.5,'#fffef2');
});
function glint(c,x,y,r,rot=0,col='#fff7c5'){
  c.save(); c.translate(x,y); c.rotate(rot); c.scale(r,r);
  c.beginPath(); c.moveTo(0,-1);
  for(let k=0;k<4;k++){ c.quadraticCurveTo(.028,-.04,1,0); c.rotate(PI/2); }
  c.fillStyle=col; c.fill(); c.restore();
}
const shine=sprite(100,c=>{
  glow(c,0,0,40,40,'#ffac21',.4);glint(c,0,0,45);glint(c,0,0,23,.785,'#ffffe7af');glow(c,0,0,8,8,'#fffdeb');
});
function stamp(c,img,x,y,r){
  c.drawImage(img,x-r,y-r,2*r,2*r);
}
function light(c,x,y,r,a=1){
  const old=c.globalAlpha;c.globalAlpha=old*a;stamp(c,sparks,x,y,10*r);c.globalAlpha=old;
}
// 每个枝梢是一组独立的小枝，针叶分暗面、中间色与冷色边光。缓存后按深度投影。
function sprig(random,tone){
  const c=buffer(158,110,1.55);
  c.translate(8,54);
  const bend=random(-19,10), side=random(-.19,.19);
  const colors=[
    ['#010f16','#011915','#00221b','#092f25','#113729','#1e4531','#345941','#527c64'],
    ['#001b1b','#032922','#063122','#0c4431','#18583b','#2e694b','#3f7c63','#6f9983'],
    ['#022027','#093431','#0a4437','#1d5946','#2d6f56','#477f67','#669b83','#94b6a2'],
    ['#03212a','#063444','#144455','#26596a','#3d7280','#588695','#8caab7','#c9dadd']
  ][tone];
  const branches=[];
  const twig=(x,y,dx,dy,a)=>{
    const len=Math.hypot(dx,dy);
    branches.push({x,y,dx,dy,a,len});
    line(c,x,y,x+dx,y+dy,colors[0],len/7);
    line(c,x,y,x+dx,y+dy,'#665237',1);
  };
  for(let i=0;i<14;i++){
    const t=.06+i*.064, x=t*111, y=t*t*bend;
    for(let sign of [-1,1]){
      const a=sign*random(.49,1.14)+side+bend*t*.013;
      const d=(50-33*t)*random(.65,1.13);
      twig(x,y,d*cos(a),d*sin(a),a);
    }
  }
  twig(2,0,54,bend*.22,bend*.004);twig(55,bend*.22,67,bend*.82,bend*.012);
  for(const {x,y,dx,dy,a,len} of branches){
    const bias=random(-1,1);
    for(let layer=0;layer<2;layer++){
      for(let i=0;i<Math.round(len*.72);i++){
        const t=random(.01,1), xx=x+t*dx, yy=y+t*dy;
        const ang=a+(i%2?1:-1)*random(.1,1.26)*(1.08-t*.6);
        const d=random(6,16)*(1.13-.36*t);
        const width=random(.38,1.24)*(1.2-t*.4);
        const color=colors[clamp(floor(random(0,3.5)+.4+bias+t*.95+layer*1.65-(ang>0?.6:0)),0,7)];
        const u=xx+cos(ang)*d, v=yy+sin(ang)*d;
        poly(c,[xx-sin(ang)*width,yy+cos(ang)*width,u,v,xx+sin(ang)*width,yy-cos(ang)*width],color);
        if(layer&&random()<.17)line(c,u-cos(ang)*d*.31,v-sin(ang)*d*.31,u,v,colors[floor(random(5,8))],.61);
      }
    }
  }
  return c.canvas;
}
function foliage(c,rand){
  const types=[0,1,2,3].map(t=>Array.from({length:5},()=>sprig(rand,t)));
  function leaves(x,y,ang,len,width,type){
    c.save();c.translate(x,y);c.rotate(ang);
    c.drawImage(types[type][floor(rand(0,5))],-len*.056,-width/2,len*1.126,width);c.restore();
  }
  poly(c,[0,148,291,786,145,827,-154,829,-303,779],'#021916');
  // 松树的轮生侧枝由远到近，底层先画，枝端向上弯。
  for(let i=18;i>=0;i--){
    const f=i/18, base=132+f*554, w=16+f*319, n=9+floor(f*11);
    const phase=rand(0,TAU);
    const branches=Array.from({length:n},(_,j)=>{
      const a=phase+(j+rand(-.3,.3))*TAU/n;
      return {x:sin(a),z:cos(a),r:w*rand(.86,1.048),shift:rand(-12,12)};
    }).sort((a,b)=>a.z-b.z);
    for(const b of branches){
      const endX=b.x*b.r;
      const drop=26+f*92+f*(b.z*35)+rand(-12,13);
        const sign=b.x>0?1:-1;
      const theta=Math.atan2(drop,endX);
      const point=t=>[endX*t+sin(t*2.8)*b.shift,base+b.shift+drop*(t+.26*sin(t*PI))];
      const steps=3+floor(f*5);
      for(let j=0;j<=steps;j++){
        const t=j/steps, [x,y]=point(t);
        const len=(47+61*f)*rand(.69,1.12)*(1.08-.36*t), density=len*rand(.66,.94);
        const outside=abs(b.x)>.89&&t>.66;
        leaves(x,y,theta+.23*sign,len,density,0);
        for(let k=0;k<3;k++){
          const ang=theta+sign*((k-1)*rand(.46,1.12)-.42*t+rand(-.24,.24));
          const tone=b.z<-.08?0:rand()<.38?0:1;
          leaves(x,y+rand(-10,12),ang,len*rand(.7,1.2),density,
            outside&&k===0&&rand()<.52?3:tone);
        }
        if(b.z>=-.08||t>.79){
          leaves(x,y-5,theta-sign*(.43*t+rand(.06,.66)),len*.95,density*.84,
            outside&&rand()<.56?3:rand()>.72?2:1);
        }
      }
    }
  }
  for(let i=0;i<19;i++){
    const a=rand(-2.86,-.22);leaves(rand(-6,6),rand(160,198),a,rand(39,74),29,rand()<.3?2:1);
  }
}
// 光泽彩球有金属帽、冷光反射、暗部和金粉。
const baubleColors=[
 ['#ffc18a','#ff5142','#c50813','#690011','#280318','#ff6343'],
 ['#ffffce','#ffde75','#de8122','#8b3b08','#52230a','#ffc86b'],
 ['#fffffa','#ffefd0','#d5af6d','#8b5133','#573735','#fff9da']
];
function ballArt(type,pattern){
  const rand=generator(537+type+pattern);
  const c=buffer(104,118);c.translate(52,65);
  const p=baubleColors[type];
  const metal=gradient(c.createLinearGradient(-12,0,12,0),'#8f430f','#ffc753','#fffac5','#ac620e','#ffe19a');
  c.beginPath();c.arc(0,-54,6,0,TAU);c.strokeStyle='#ffdb79';c.lineWidth=2;c.stroke();
  box(c,-12,-52,24,15,3,metal);
  for(let x=-9;x<11;x+=5)line(c,x,-51,x,-40,'#6d4006',1);
  dot(c,0,0,43,gradient(c.createRadialGradient(-17,-24,1,0,0,45),p[0],p[1],[.52,p[2]],[.81,p[3]],[.94,p[4]],p[5]));
  c.save();c.beginPath();c.arc(0,0,42,0,TAU);c.clip();
  oval(c,7,26,33,10,p[5]+'37',-.21);
  oval(c,0,-27,31,14,'#fffacf27',-.25);
  if(pattern===1){
    for(let k=0;k<1100;k++){
      const x=rand(-43,43),y=rand(-43,43);
      dot(c,x,y,rand(.25,1.2),rand()<.63?'#ffffc8a5':'#751a0045');
    }
  }
  if(pattern===2){
    for(const k of [-1,1]){
      c.beginPath();c.moveTo(-47,k*7-6);c.quadraticCurveTo(-10,23+k*7,46,k*7-14);
      c.strokeStyle=metal;c.lineWidth=3;c.stroke();
    }
    glint(c,-3,7,7);
  }
  oval(c,-14,-24,9,4,'#ffffdfec',-.48);
  dot(c,-25,-15,2.4,'#ffffed');oval(c,32,-12,2,11,'#ffe8c691',-.3);
  oval(c,-35,5,2.4,9,'#a5c4ff74',-.2);
  dot(c,20,24,3,p[0]);dot(c,14,27,1.1,'#fff');
  c.restore();return c.canvas;
}
function jewelStar(c,x,y,r,a=0,large=false){
  c.save();c.translate(x,y);c.rotate(a);
  const p=[];
  for(let i=0;i<10;i++){
    const t=i*.2*PI, l=r*(i%2?.453:1);
    p.push([sin(t)*l,-cos(t)*l]);
  }
  const gold=['#fffde1','#ffba38','#fff0a7','#ffdc6b','#b45c0b','#ffe17b','#e59219','#fff3ba','#ca7613','#fff3ae'];
  for(let i=0;i<10;i++){
    const pa=p[i], pb=p[(i+1)%10];
    const g=gradient(c.createLinearGradient(0,0,...(i%2?pb:pa)),
      i%2?'#ffffe4':'#fff39b',gold[i],i%2?'#ffb116':'#fff9ce');
    poly(c,[0,0,...pa,...pb],g,g,.8);
  }
  poly(c,p.flat(),null,'#fff9b8',r*.036);
  if(large){
    poly(c,p.flatMap(([x,y])=>[x*.86,y*.86]),null,'#fff8b4b0',1.4);
    for(let i=0;i<10;i++)line(c,0,0,...p[i],'#fffee69c',1);
    glow(c,0,0,r*.43,r*.43,'#fff7b0',.85);
  }
  c.restore();
}
const twinkles=[], glitter=[];
function garlands(c,rnd){
  let chain=0;
  for(const [mid,half,slope,sag] of [[211,59,-30,20],[310,105,38,28],[407,161,-52,37],[521,219,64,42],[641,278,-60,50],[758,340,46,59]]){
    const xy=(u,delta=0)=>[u*half,mid+u*slope*.53+(1-u*u)*(sag+delta)-sag*.53+sin(u*6+chain*3)*4];
    for(let strand=0;strand<2;strand++){
      const n=floor(half/(strand?3.4:2.2));
      let last=xy(-1);
      for(let j=1;j<=n;j++){
        const [x,y]=xy(j*2/n-1,strand?16+(mid-211)*.019:0);
        line(c,...last,x,y,strand?'#edbf5990':'#fdc359d9',strand?.95:1.55);
        const r=rnd(.9,1.9);
        dot(c,x,y,r+.65,'#a1560e');dot(c,x,y,r,'#ffe07f');dot(c,x-.29,y-.4,r*.55,'#ffffdd');
        if(j%(strand?5:3)===1){
          const radius=rnd(1.85,3.75);
          light(c,x,y,radius,.82);
          twinkles.push({x,y,r:radius,phase:rnd(0,TAU),f:rnd(1,3)});
        }
        last=[x,y];
      }
    }
    chain++;
  }
}
function treeArt(gift){
  const c=buffer(960,1140,1.85);
  c.translate(480,100);
  const rnd=generator(241224);
  glow(c,0,889,427,93,'#001639',.63);
  glow(c,0,878,363,65,'#020e1b',.9);
  glow(c,0,914,329,75,'#ffbb4b',.41);
  box(c,-41,733,82,172,5,gradient(c.createLinearGradient(-41,0,41,0),'#492417','#120f0a','#3a2315'));
  for(let k=0;k<85;k++){
    const x=rnd(-310,310), y=rnd(890,977);
    glow(c,x,y,rnd(2,9),rnd(.7,2.4),'#ffde97',rnd(.22,.9));
  }
  foliage(c,rnd);
  // 针叶深处的小灯
  for(let i=0;i<680;i++){
    const h=sqrt(rnd()),x=rnd(-1,1)*(h*350+19),y=143+h*673+16*(1-abs(x/367));
    const r=rnd(.42,3.2);
    light(c,x,y,r,rnd(.46,.98));
    if(r>2.7)twinkles.push({x,y,r,phase:rnd(0,TAU),f:rnd(1.4,3.7)});
  }
  garlands(c,rnd);
  const balls=Array.from({length:9},(_,j)=>ballArt(j%3,floor(j/3)));
  const taken=[];
  for(let i=0;i<1500&&taken.length<99;i++){
    const h=sqrt(rnd()), x=rnd(-1,1)*(h*362+15),y=158+h*665;
    const r=(i<65?rnd(14,24):rnd(5.5,15))*(.68+h*.38);
    if(taken.some(b=>Math.hypot(x-b.x,y-b.y)<r+b.r+10))continue;
    taken.push({x,y,r});
    const color=rnd()<.54?0:rnd()<.76?1:2;
    const art=balls[color+3*(rnd()<.6?0:rnd()<.55?1:2)];
    line(c,x,y-r*2.05,x,y-.95*r,'#d3a33ba0',1);
    glow(c,x+2,y+4,r*1.56,r*1.48,'#000512',.86);
    if(i%14===4)jewelStar(c,x,y,r*1.2,rnd(-.45,.45));
    else c.drawImage(art,x-r*52/43,y-r*65/43,r*104/43,r*118/43);
    if(r>10)glitter.push({x:x-.34*r,y:y-.57*r,r:r*rnd(.91,1.72),phase:rnd(0,TAU),f:rnd(.65,1.45)});
  }
  for(let i=0;i<178;i++){
    const h=sqrt(rnd()),x=rnd(-1,1)*(h*383+21),y=129+h*715;
    const r=rnd(1.2,3.8);
    light(c,x,y,r,rnd(.61,1));
    if(i%5===0)stamp(c,shine,x,y,rnd(4,13));
    if(i%3)glitter.push({x,y,r:rnd(7,20),phase:rnd(0,TAU),f:rnd(1,2)});
  }
  glow(c,0,98,157,151,'#ffc151',.25);
  glow(c,0,98,84,86,'#ffa216',.59);
  for(let i=0;i<32;i++){
    const a=rnd(0,TAU),l=min(rnd(57,134),sin(a)<0?90/(-sin(a)):136);
    poly(c,[-1,96,cos(a)*l,96+l*sin(a),2,99],'#ffdd6b32');
  }
  jewelStar(c,0,95,59,0,true);
  stamp(c,shine,0,95,35);
  for(let i=0;i<5;i++)stamp(c,shine,56*sin(TAU*i/5),95-56*cos(TAU*i/5),i?8:14);
  // 树下投影与礼物
  glow(c,0,914,275,27,'#100e24',.9);
  glow(c,-113,924,154,23,'#111325',.73);
  glow(c,123,924,153,22,'#170e1c',.66);
  c.drawImage(gift,-211,792,422,142);
  glow(c,-184,909,71,58,'#ff9d19',.51);glow(c,-184,926,69,14,'#ffcc56',.56);
  return c.canvas;
}

// 丝带结、拍立得相纸、金边玻璃球和浮雕相框
function bow(c,x,y,size){
  c.save(); c.translate(x,y); c.scale(size/45,size/45);
  for(let side of [-1,1]){
    c.save();c.scale(side,1);
    const red=gradient(c.createLinearGradient(0,-7,0,8),'#6f0012','#ff5152','#c60d24','#570214','#ed2332');
    const inner=gradient(c.createLinearGradient(3,4,17,17),'#630414','#f12b34','#92081a','#f34637');
    poly(c,[1,1,12,19,13,13,20,14,8,0],inner,'#6d090e',.5);
    c.beginPath();c.moveTo(1,0);c.bezierCurveTo(15,-13,21,-16,22,-1);
    c.bezierCurveTo(22,9,14,6,1,3);c.closePath();c.fillStyle=red;c.fill();c.strokeStyle='#7d0e19';c.lineWidth=.65;c.stroke();
    c.beginPath();c.moveTo(3,2);c.bezierCurveTo(13,-1,21,-5,21,0);c.bezierCurveTo(21,5,16,4,3,2);c.fillStyle='#5e0211';c.fill();
    line(c,3,-.5,14,-8,'#ff9d74',.85);c.restore();
  }
  box(c,-4,-4,8,9,3,gradient(c.createLinearGradient(-4,0,4,0),'#76021a','#ff6654','#cd1727','#6c0a15'));
  c.restore();
}
function drawCover(c,photo,x,y,w,h,p={}){
  const img=photo.el, sw=photo.w, sh=photo.h;
  const s=max(w/sw,h/sh)*(p.zoom||1);
  const u=(sw-w/s)*(p.fx??.5),v=(sh-h/s)*(p.fy??.5);
  c.drawImage(img,photo.left+u,photo.top+v,w/s,h/s,x,y,w,h);
}
function frameArt(photo,p){
  const c=buffer(138,162,2.7);c.translate(69,81);
  const brass=gradient(c.createLinearGradient(-49,-25,42,52),'#fff7ba','#c67a1d','#ffdc75','#fff6bd','#bd6812','#fff3a2');
  const clip=gradient(c.createLinearGradient(-9,0,9,0),'#ad5f1e','#ffe298','#d69437','#965019','#ffe38b');
  c.save();c.shadowBlur=21;c.shadowOffsetY=8;c.shadowColor='#140100cf';
  if(p.frame===1)dot(c,0,0,50,'#432005');
  else box(c,-50,-56,100,113,p.frame===2?6:1.6,'#381b09');
  c.restore();
  if(p.frame===0){
    box(c,-50,-56,100,112,1.2,gradient(c.createLinearGradient(-50,-56,58,50),'#fffdf0','#f9ecd4','#fffff7','#f3dfc2'));
    drawCover(c,photo,-44,-49,88,88,p);
    box(c,-44,-49,88,88,0,null,'#4e330837',1);
    glint(c,0,47,3.8,0,'#b9863d');
    for(let sign of [-1,1]){line(c,6*sign,47,15*sign,47,'#c2924c',.55);dot(c,18*sign,47,1,'#c2924c')}
    c.save(); c.rotate(.07);
    box(c,-5,-65,10,21,1.2,'#44150266');
    box(c,-4,-67,8,21,1,clip,'#944e1d',.5);
    line(c,-3,-55,3,-55,'#724721',1.2);line(c,-3,-54,3,-54,'#fff4c4',.7);
    c.restore();
  } else if(p.frame===1){
    box(c,-9,-56,18,13,2,clip,'#b07538',1);
    dot(c,0,0,50,brass);dot(c,0,0,46.5,'#733304');
    c.save();c.beginPath();c.arc(0,0,45,0,TAU);c.clip();
    drawCover(c,photo,-45,-45,90,90,p);
    dot(c,0,0,45,gradient(c.createRadialGradient(0,0,22,0,0,45),'#fff7ce00','#fffcea05','#4327004a','#fff7a6bb'));
    oval(c,-21,-30,11,3.6,'#fffcee9e',-.57);dot(c,-32,-20,2,'#ffffff99');
    c.restore();
    for(let i=0;i<57;i++)dot(c,48.3*cos(i*TAU/57),48.3*sin(i*TAU/57),1.08,i%2?'#fffacc':'#b46511');
    bow(c,0,-51,40);glint(c,38,28,7);
  } else {
    box(c,-50,-56,100,112,5,brass,'#9b5314',1);
    box(c,-46,-52,92,104,3,'#63340f','#fff0b0',1.2);
    box(c,-44,-50,88,100,1,brass);
    drawCover(c,photo,-41,-47,82,94,p);
    for(let a of [-1,1])for(let b of [-1,1]){
      dot(c,a*46,b*52,3,'#e6b448');dot(c,a*45.5,b*51.5,1.6,'#fff3b6');
      glint(c,a*42,b*48,5,0,'#ffefa6');
    }
    bow(c,0,-56,32);
  }
  return c.canvas;
}
const frameKey=p=>[p.photo,p.frame,p.zoom,p.fx,p.fy].join('/');
const frameCache=new Map();
function getFrame(p){
  const key=frameKey(p);
  if(!frameCache.has(key)){
    if(frameCache.size>=48)frameCache.delete(frameCache.keys().next().value);
    frameCache.set(key,frameArt(library.get(p.photo),p));
  }
  return frameCache.get(key);
}
const physics=new Map();
function pose(p,t,dt,live=true){
  const hold=live&&drag?.obj===p;
  const u=p.seed;
  let s=physics.get(p.id);
  if(!s){s={a:0,v:0};if(live)physics.set(p.id,s)}
  const moving=!reduced&&!hold;
  // 以绳端为支点的受迫阻尼摆。拖动释放时的角速度也由这个方程衰减。
  if(live){
    if(moving&&p.mode===0){
      const wind=sin(t*1.55+u*.42)*1.72+sin(t*2.33+u)*.57+sin(.47*t)*.6;
      const acc=wind-(23+4*sin(u))*sin(s.a)-3*s.v;
      s.v+=acc*dt; s.a=clamp(s.a+s.v*dt,-.48,.48);
    } else {s.a=0;s.v=0}
  }
  const bob=p.mode===1&&moving?sin(t*1.98+u):0;
  const angle=p.tilt+(moving&&p.mode===0?s.a:0)+bob*.048;
  const d=(p.frame===1?76:83)*p.size;
  return {x:p.x+d*sin(angle),y:p.y+d*(cos(angle)-1)+bob*9,angle,ax:p.x,ay:p.y-d};
}
const hitBoxes=new Map();
function ornament(c,p,t,dt,live){
  const v=pose(p,t,dt,live);
  const {x,y,angle,ax,ay}=v;
  if(live)hitBoxes.set(p.id,v);
  const focus=live&&!viewing&&p.id===selected;
  const hover=live&&!viewing&&p.id===hot;
  const lift=live&&drag?.obj===p;
  c.save();c.translate(x,y);c.rotate(angle);c.scale(p.size,p.size);
  const start=-(p.frame===1?76:83)-(y-p.y)/p.size;
  line(c,0,start,0,-46,'#63431c',2.2);line(c,-.3,start,-.3,-46,'#ffdf83',1.3);
  if(focus||hover||lift){
    c.setLineDash(focus?[]:[5,4]);
    const col=lift?'#ffffff':focus?'#ffdf84':'#fffbe1';
    c.shadowBlur=10;c.shadowColor='#ffb022';
    if(p.frame===1){
      c.beginPath();c.arc(0,0,55,0,TAU);c.strokeStyle=col;c.lineWidth=2.1;c.stroke();
    }else box(c,-55,-61,110,122,6,null,col,2.2);
    c.setLineDash([]);c.shadowBlur=0;
  }
  c.drawImage(getFrame(p),-69,-81,138,162);
  c.restore();light(c,ax,ay,3.3,.9);dot(c,ax,ay,1.7,'#fffce0');
}
function locate(x,y){
  for(let i=state.items.length-1;i>=0;i--){
    const p=state.items[i], v=hitBoxes.get(p.id);
    if(!v)continue;
    const dx=(x-v.x)/p.size, dy=(y-v.y)/p.size;
    const u=dx*cos(v.angle)+dy*sin(v.angle), z=dy*cos(v.angle)-dx*sin(v.angle);
    if(p.frame===1?Math.hypot(u,z)<55:abs(u)<54&&abs(z)<61)return p;
  }
}
const rfx=generator(221204);
const flakes=Array.from({length:1000},()=>({
  x:rfx(),y:rfx(),z:pow(rfx(),2.75),a:rfx(.3,1),f:rfx(.36,1.3),seed:rfx(0,TAU)
}));
const stars=Array.from({length:139},()=>({x:rfx(),y:rfx(0,.73),r:rfx(.46,2.3),f:rfx(.35,1.6),seed:rfx(0,TAU)}));
const dust=Array.from({length:160},()=>({x:rfx(-1,1),y:rfx(),r:rfx(.4,2.25),f:rfx(.31,1.2),seed:rfx(0,TAU)}));
const snowSprite=sprite(20,c=>{glow(c,0,0,10,10,'#c7e4ff',.75);dot(c,0,0,3.5,'#fff')});
let bursts=[];
function celebrate(x,y,n=19){
  if(reduced)return;
  for(let i=0;i<n;i++){
    const a=Math.random()*TAU,l=45+Math.random()*145;
    bursts.push({x,y,t:time,vx:cos(a)*l,vy:sin(a)*l-36,r:4+Math.random()*13});
  }
}
function snow(c,w,h,s,t){
  const n=min(1000,floor(w*h/2500)+118);
  for(let k=0;k<n;k++){
    const p=flakes[k], r=(.65+2.65*p.z)*s;
    const y=((p.y*(h+28)+t*(14+46*p.z)*s)%(h+28))-14;
    const x=((p.x*(w+60)+(1+sin(t*p.f+p.seed))*19*s+t*(8+6*p.z)*s)%(w+60))-30;
    c.globalAlpha=p.a*(.55+.24*sin(p.seed+t*.8));
    if(p.z>.82)stamp(c,snowSprite,x,y,r*2.45);else dot(c,x,y,r,'#effaff');
  }
  c.globalAlpha=1;
}
let tree,sky,back,vp,ctx,time=0,lastFrame=0;
function geometry(w,h,kind){
  const edit=kind==='editor', seam=edit&&!compact;
  const left=seam?document.querySelector('#panel').getBoundingClientRect().left:w;
  const aspect=left/h, narrow=aspect<1.01;
  let span=min(h,left*(narrow?1.122:1.009)), center;
  let top=0;
  if(seam){
    span=min(h*.987,left*(narrow?1.098:1.012));
    center=clamp(left*.593,left*.50,left-.423*span);
    top=(h-span)*(narrow?.86:.5);
  }else{
    span=min(kind==='file'?h:edit?h-61:h*.94,w*1.08);
    center=left*(edit && narrow ? .515 : .5);
    top=(h-span)*(edit?.84:narrow?.851:.64);
  }
  const scale=span/1000;
  return {w,h,cx:center,y:top,s:scale,edit};
}
function scenery(c,v){
  const {w,h,cx,y,s}=v;
  const skyW=max(w,min(w*2.02,h*1.2));
  c.drawImage(sky,(w-skyW)*.217,0,skyW,h);
  const vignette=gradient(c.createLinearGradient(0,0,0,h),'#000b1b26',[.32,'#07153000'],[.72,'#04152d10'],[.9,'#07182a2f'],'#05102588');
  c.fillStyle=vignette;c.fillRect(0,0,w,h);
  c.save();c.translate(cx,y);c.scale(s,s);
  glow(c,0,465,474,481,'#ffd574',.073);
  c.drawImage(tree,-480,-100,960,1140);c.restore();
}
function animated(c,v,t,dt=0,live=true){
  const {cx,y,s,w,h}=v;
  for(const p of stars){
    const a=(.57+.4*sin(t*p.f+p.seed));
    c.globalAlpha=a;
    if(p.r>2.06)stamp(c,shine,p.x*w,p.y*h,p.r*3.53*s);
    else dot(c,p.x*w,p.y*h,p.r*s*.76,'#fff5cd');
  }
  c.globalAlpha=1;
  c.save();c.translate(cx,y);c.scale(s,s);
  for(const d of dust){
    const f=(d.y+1-t*.013*d.f%1)%1;
    const x=d.x*(f*345+101)+16*sin(t*d.f+d.seed),yy=89+f*791;
    if(abs(x)<f*312+5)continue;
    light(c,x,yy,d.r,.46+.43*sin(d.seed+t*d.f*2));
  }
  c.globalCompositeOperation='lighter';
  for(const p of twinkles){
    const k=sin(t*p.f+p.phase);
    if(k>0)light(c,p.x,p.y,p.r*1.12,.51*k*k);
  }
  for(const p of glitter){
    const k=sin(t*p.f+p.phase);
    if(k<.56)continue;
    const l=pow(k,12);
    c.globalAlpha=l;stamp(c,shine,p.x,p.y,p.r*(.64+.59*l));
  }
  c.globalAlpha=.19+.092*sin(t*2.06);
  glow(c,0,95,72,72,'#ffc443');c.globalAlpha=1;
  stamp(c,shine,0,95,25+6*sin(t*2.5));
  c.globalCompositeOperation='source-over';
  if(live)hitBoxes.clear();
  for(const p of state.items)ornament(c,p,t,dt,live);
  if(live&&bursts.length){
    bursts=bursts.filter(p=>t-p.t<.93);
    for(const p of bursts){
      const f=t-p.t;
      c.globalAlpha=max(0,1-f*1.1);
      stamp(c,shine,p.x+p.vx*f,p.y+p.vy*f+100*f*f,p.r*(1-f));
    }
    c.globalAlpha=1;
  }
  c.restore();
  if(state.snow)snow(c,w,h,max(s,.58),t);
}
function render(dt=0){
  if(!vp)return;
  ctx.drawImage(back,0,0,vp.w,vp.h);
  animated(ctx,vp,time,dt);
}
function loop(now){
  if(!reduced&&!document.hidden&&now-lastFrame>=1000/45-1){
    const dt=min(.06,(now-lastFrame)/1000);
    lastFrame=now;time+=dt;render(dt);
  }
  if(!reduced)requestAnimationFrame(loop);
}
function resize(){
  if(!tree)return;
  const w=stage.clientWidth,h=stage.clientHeight;
  if(!w||!h)return;
  const scale=min(max(1.2,window.devicePixelRatio||1),2.75,sqrt(3700000/(w*h)));
  vp=geometry(w,h,viewing?'view':'editor');
  stage.style.setProperty('--center',vp.cx+'px');
  canvas.width=Math.round(w*scale);canvas.height=Math.round(h*scale);
  ctx=canvas.getContext('2d',{alpha:false});ctx.scale(canvas.width/w,canvas.height/h);
  const bc=buffer(w,h,scale);scenery(bc,vp);back=bc.canvas;
  render();
}
function still(){
  const c=buffer(1600,1000,1.8);
  const v=geometry(1600,1000,'file');
  scenery(c,v); animated(c,v,time,0,false);
  return c.canvas;
}

