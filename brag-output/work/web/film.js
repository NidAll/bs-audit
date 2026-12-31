'use strict';
/* bs-audit intro film. Every frame is a pure function of f (30 fps). */
const W=1920,H=1080,FPS=30,TOTAL=1710;
const $=(t,c,p,css)=>{const e=document.createElement(t);if(c)e.className=c;if(css)e.style.cssText=css;(p||stage).appendChild(e);return e};
const stage=document.getElementById('stage');
const clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x, lerp=(a,b,t)=>a+(b-a)*t, seg=(f,a,b)=>clamp((f-a)/(b-a));
const E={o3:t=>1-(1-t)**3,o5:t=>1-(1-t)**5,i3:t=>t**3,i2:t=>t*t,io:t=>t<.5?4*t*t*t:1-(-2*t+2)**3/2,ios:t=>.5-.5*Math.cos(Math.PI*t)};
const spr=(fr,hz=2,k=7)=>fr<=0?0:1-Math.exp(-k*fr/FPS)*Math.cos(2*Math.PI*hz*fr/FPS);
const rnd=s=>{let x=Math.sin(s*127.1+311.7)*43758.5453;return x-Math.floor(x)};
const M={};let META;
const imgs={};
const load=src=>imgs[src]||(imgs[src]=new Promise((r,j)=>{const i=new Image();i.onload=()=>i.decode().then(()=>r(i),()=>r(i));i.onerror=()=>j(new Error('img '+src));i.src=src}));
const A=n=>`a/${n}`;
function im(p,src,css){const e=$('img','',p,'position:absolute;'+(css||''));e.src=src;M[src]=load(src);return e}

/* ---- type as air pressure ---- */
function air(p,lines,o){const e=$('div','air',p);e.style.fontSize=o.size+'px';e.style.left=o.x+'px';e.style.top=o.y+'px';e.style.color=o.color||'var(--ink)';if(o.lh)e.style.lineHeight=o.lh;if(o.css)e.style.cssText+=';'+o.css;
  e.w=[];e.o=o;lines.forEach(l=>{const L=$('span','ln',e);l.split(' ').forEach((t,i)=>{if(i)L.appendChild(document.createTextNode(' '));const s=$('span','',L);s.textContent=t;e.w.push(s)})});return e}
function press(e,f,a,z=1e9,st=1.6){const o=e.o,w1=o.w||100,g1=o.g||800;e.style.display=f>=a&&f<z?'':'none';if(f<a||f>=z)return;
  e.w.forEach((s,i)=>{const t=f-a-i*st+1;let p=spr(t,o.hz||2.1,o.k||8);const q=E.i2(seg(f,z-8,z));p=p*(1-q);
    s.style.fontVariationSettings=`"wdth" ${clamp(lerp(50,w1,p),50,150).toFixed(2)},"wght" ${clamp(lerp(100,g1,p),100,900).toFixed(1)}`;s.style.opacity=t<=0?0:1-q*q})}
function setw(e,w,g){e.w.forEach(s=>{s.style.fontVariationSettings=`"wdth" ${w},"wght" ${g}`;s.style.opacity=1})}

/* ---- homography: rect(w,h) -> quad ---- */
function solve(Am,b){const n=b.length;for(let i=0;i<n;i++){let m=i;for(let r=i+1;r<n;r++)if(Math.abs(Am[r][i])>Math.abs(Am[m][i]))m=r;[Am[i],Am[m]]=[Am[m],Am[i]];[b[i],b[m]]=[b[m],b[i]];for(let r=i+1;r<n;r++){const k=Am[r][i]/Am[i][i];for(let c=i;c<n;c++)Am[r][c]-=k*Am[i][c];b[r]-=k*b[i]}}const x=Array(n);for(let i=n-1;i>=0;i--){let s=b[i];for(let c=i+1;c<n;c++)s-=Am[i][c]*x[c];x[i]=s/Am[i][i]}return x}
function homog(w,h,q){const s=[[0,0],[w,0],[w,h],[0,h]],Am=[],b=[];for(let i=0;i<4;i++){const[x,y]=s[i],[u,v]=q[i];Am.push([x,y,1,0,0,0,-u*x,-u*y]);b.push(u);Am.push([0,0,0,x,y,1,-v*x,-v*y]);b.push(v)}return solve(Am,b)}
const m3=h=>`matrix3d(${h[0]},${h[3]},0,${h[6]},${h[1]},${h[4]},0,${h[7]},0,0,1,0,${h[2]},${h[5]},0,1)`;
const hp=(h,x,y)=>{const d=h[6]*x+h[7]*y+1;return[(h[0]*x+h[1]*y+h[2])/d,(h[3]*x+h[4]*y+h[5])/d]};
const VP=[1702,802];
const wallQuad=(x0,x1,t0,b0)=>{const k=(VP[0]-x1)/(VP[0]-x0),g=y=>VP[1]-(VP[1]-y)*k;return[[x0,t0],[x1,g(t0)],[x1,g(b0)],[x0,b0]]};

/* ---- fx: tear + shards ---- */
const fx=$('canvas','',stage);fx.id='fx';fx.width=W;fx.height=H;const X=fx.getContext('2d');
const RAD=[70,330,760,1220,1720,2350];
function tearR(t){if(t<0)return 0;const i=Math.floor(t);if(i>=RAD.length-1)return RAD[RAD.length-1]+(t-RAD.length+1)*700;return lerp(RAD[i],RAD[i+1],t-i)}
/* irregular rips running outward, membrane bulging back in between them */
function tearPath(x,y,r,seed){const n=8+Math.floor(rnd(seed)*3),a=[];let tot=0;for(let i=0;i<n;i++){const w=.45+1.1*rnd(seed+i*3.1);a.push(w);tot+=w}let th=rnd(seed+9)*6.28,d='';const C=[];for(let i=0;i<n;i++){const w=a[i]/tot*2*Math.PI;C.push([th,r*(rnd(seed+i*7.7)>.55?1.35+.55*rnd(seed+i*5.7):.86+.25*rnd(seed+i*5.7)),w]);th+=w}
  const P=(t,q)=>`${(x+Math.cos(t)*q).toFixed(1)} ${(y+Math.sin(t)*q).toFixed(1)}`;for(let i=0;i<n;i++){const[t,q,w]=C[i],q2=C[(i+1)%n][1],m=r*(.60+.16*rnd(seed+i*8.3)),T2=t+w,c=t+w*(.42+.16*rnd(seed+i*2.9));if(!i)d='M'+P(t,q);
    d+=`C${P(t+w*.05,q*.72)} ${P(t+w*.16,m*1.04)} ${P(c,m)}C${P(T2-w*.16,m*1.04)} ${P(T2-w*.05,q2*.72)} ${P(T2,q2)}`}return d+'Z'}
/* scene `el` is torn open from (x,y) starting at frame f0; returns true while still visible */
function tear(el,f,f0,x,y,col,seed=1){const t=f-f0;if(t<0){el.style.clipPath='';return true}
  const r=tearR(t);if(r>2300){el.style.clipPath='';return false}
  const d=tearPath(x,y,r,seed);el.style.clipPath=`path(evenodd,"M0 0H${W}V${H}H0Z ${d}")`;
  const P=new Path2D(d),k=.55+.45*clamp(t/3);X.save();X.lineJoin='round';
  X.lineJoin='miter';X.miterLimit=3;X.globalAlpha=.5;X.strokeStyle='#120404';X.lineWidth=60*k;X.filter='blur(20px)';X.stroke(P);X.filter='none';
  X.globalAlpha=1;X.strokeStyle=col[1];X.lineWidth=20*k;X.stroke(P);X.translate(-1.5,-2.5);X.filter='blur(1.2px)';X.strokeStyle=col[0];X.lineWidth=10*k;X.stroke(P);X.restore();return true}
function shards(f,f0,x,y,col,seed=1,n=26,pw=1){const t=f-f0;if(t<0||t>17)return;X.save();
  for(let i=0;i<n;i++){const a=rnd(seed*3+i)*2*Math.PI,v=(34+70*rnd(seed+i*7))*pw,dr=Math.exp(-.1*t),px=x+Math.cos(a)*v*(1-dr)/.1,py=y+Math.sin(a)*v*(1-dr)/.1+1.15*t*t;
    const s=(12+44*rnd(seed+i*13))*(1-.4*t/17),rot=rnd(seed+i*17)*6+t*(.35-.7*rnd(seed+i*19)),fl=.35+.65*Math.abs(Math.cos(t*.5+i));
    X.save();X.translate(px,py);X.rotate(rot);X.scale(1,fl);X.globalAlpha=1-E.i3(seg(t,9,17));
    X.beginPath();const k=4+Math.floor(rnd(seed+i*23)*3),q=j=>{const aa=j/k*2*Math.PI,rr=s*(.4+.8*rnd(seed+i*29+j%k));return[Math.cos(aa)*rr*1.6,Math.sin(aa)*rr]};X.moveTo(...q(0));for(let j=0;j<k;j++){const u=q(j),v=q(j+1);X.quadraticCurveTo((u[0]+v[0])*.28,(u[1]+v[1])*.28,v[0],v[1])}X.closePath();
    const g=X.createLinearGradient(-s,-s,s,s);g.addColorStop(0,'#fff');g.addColorStop(.16,col[0]);g.addColorStop(1,col[1]);X.fillStyle=g;X.shadowColor='rgba(0,0,0,.3)';X.shadowBlur=14;X.shadowOffsetY=10;X.fill();X.restore()}X.restore()}
const RED=['#dc1a22','#7d0a10'];

/* ---- the pin (cursor, hyphen) ---- */
function pin(p,len){const m=META.pin_cut,k=len/m.len;const e=im(p,A('pin_cut.webp'),`width:${m.w*k}px;transform-origin:${m.tx*k}px ${m.ty*k}px`);e.ox=m.tx*k;e.oy=m.ty*k;return e}
/* deg 0 = cursor attitude, tip up-left; -45 = lying flat, tip left */
const setPin=(e,x,y,deg,sc=1)=>{e.style.transform=`translate(${x-e.ox}px,${y-e.oy}px) rotate(${deg+45}deg) scale(${sc})`};

/* ---- logo: inflated bs, steel hyphen, plain audit ---- */
function logo(p,x,y,h){const g=$('div','abs',p,`left:${x}px;top:${y}px`),b=META.bs_cut,k=h/937;
  g.bs=im(g,A('bs_cut.webp'),`width:${b.w*k}px;transform-origin:50% 92%;filter:drop-shadow(${h*.03}px ${h*.05}px ${h*.05}px rgba(60,16,8,.38))`);
  /* set "audit" on the same baseline as the balloon letters */
  const cx=document.createElement('canvas').getContext('2d');cx.font='400 100px Anybody';const mm=cx.measureText('d'),fs=h*.84/(mm.actualBoundingBoxAscent/100),as=mm.fontBoundingBoxAscent/100*fs,ds=mm.fontBoundingBoxDescent/100*fs;
  g.au=air(g,['audit'],{size:fs,x:b.w*k+h*.77,y:h*.925-((fs-(as+ds))/2+as),w:92,g:430,lh:1,css:'letter-spacing:-.02em'});
  g.pn=pin(g,h*.66);g.pn.style.filter=`drop-shadow(${h*.015}px ${h*.045}px ${h*.02}px rgba(40,20,10,.4))`;
  g.tip=[b.w*k*.975,h*.62];g.h=h;g.bw=b.w*k;return g}
function setLogo(g,f,a,o={}){const t=f-a;g.style.display=t>=0?'':'none';if(t<0)return;
  const p=spr(t+1,2.3,6.5),wob=o.wob||0;g.bs.style.transform=`scale(${lerp(.35,1,clamp(p,0,1.3))+wob*.05},${lerp(.06,1,p)-wob*.06}) rotate(${lerp(-7,0,p)}deg)`;
  const s=E.o5(seg(t,6,13)),vib=t>12?Math.sin((t-12)*2.1)*2.2*Math.exp(-(t-12)*.22):0;
  setPin(g.pn,g.tip[0]+lerp(1300,0,s)+(o.px||0),g.tip[1],-45+vib);g.pn.style.opacity=t<6?0:1;press(g.au,f,a+10,1e9,0)}

const step=(p,n,t)=>{const e=$('div','step',p);e.innerHTML=`<b>Step ${n}</b>${t}`;return e};
const vid={};async function clip(cv,name,i,n){i=clamp(Math.round(i),0,n-1);const k=`v/${name}/${String(i).padStart(3,'0')}.jpg`;if(cv._k===k)return;const g=await load(k);cv.getContext('2d').drawImage(g,0,0,W,H);cv._k=k;delete imgs[k]}
const cv=(p)=>{const c=$('canvas','',p);c.width=W;c.height=H;return c};

const SH=[];window.SH=SH;const Z=3;
const wall=el=>{const d=$('div','abs',el,`width:${W}px;height:${H}px;background:url(a/steelR_a.jpg) -60px 0/3584px auto;filter:brightness(1.17) saturate(.82)`);M['w']=load('a/steelR_a.jpg');return d};
/* vertical camera tilt between two sets, centred on the beat fc */
const tilt=(f,fc,dir)=>{const p=E.io(seg(f,fc-12,fc+12));const y=dir<0?-H*p:H*(1-p);return y?`translateY(${y}px)`:''};
const scenes=[];const scene=(a,z,build)=>{const el=$('div','sc');scenes.push({el,a,z,...build(el)})};
const cam=(e,s,px,py,sx,sy)=>{e.style.transform=`translate(${sx-px*s}px,${sy-py*s}px) scale(${s})`};

function build(){SH[0]=[1e9,0,0,RED,1,1];
/* 1. the hall */
scene(0,90,el=>{const c=$('div','cam',el,`width:${W}px;height:${H}px`);im(c,A('hall_b.jpg'),`width:${W}px`);
  const q=wallQuad(88,612,250,800),w=$('div','abs',c,'width:900px;height:560px;transform-origin:0 0;mix-blend-mode:multiply');w.style.transform=m3(homog(900,560,q));
  const t=air(w,['Every claim','looks solid','from a','distance.'],{size:142,x:0,y:0,w:100,g:800,lh:.97});
  const m=META.hall_cut,b=im(c,A('hall_cut.webp'),`left:${m.x*.75}px;top:${m.y*.75}px;width:${m.w*.75}px;transform-origin:52% 97%`);
  return{r(f){const k=E.ios(seg(f,-30,150));cam(c,1+.085*k,1120,760,1120,760);const br=.5-.5*Math.cos(f/60*Math.PI);b.style.transform=`scale(${1.004+.016*br},${1.004+.024*br})`;
    t.w.forEach((s,i)=>{const p=.5-.5*Math.cos((f-i*4)/60*Math.PI);s.style.fontVariationSettings=`"wdth" ${lerp(97,106,p)},"wght" ${lerp(780,860,p)}`})}}});
/* 2. macro pin */
scene(90,180,el=>{const c=cv(el);c.style.transformOrigin='925px 600px';const t=air(el,['Get closer.'],{size:122,x:1064,y:116,w:100,g:800});
  return{async r(f){const l=f-90;await clip(c,'pin',l,96);const z=1+.02*seg(l,0,75)+.05*E.i2(seg(l,74,90)),j=l>83?(l-83)*.55:0;c.style.transform=`translate(${Math.sin(f*9.1)*j}px,${Math.cos(f*7.7)*j}px) scale(${z})`;press(t,f,97);
    if(f>=180){return tear(el,f,180,925,600,RED,3)}}}},{});
scenes[1].z=186;
/* 3. burst, logo on the wall */
scene(180,366,el=>{const c=$('div','cam',el,`width:${W}px;height:${H}px`),v=cv(c),hp0=im(c,A('heap_b.jpg'),`width:${W}px`);
  const Q=wallQuad(88,1000,96,820),HM=homog(1560,700,Q),w=$('div','abs',c,'width:1560px;height:700px;transform-origin:0 0');w.style.transform=m3(HM);
  const g=logo(w,0,20,300),t=air(w,['An agent skill that audits','inflated and contradictory','claims.'],{size:66,x:4,y:408,w:92,g:620,lh:1.1});
  return{async r(f){const l=f-180;await clip(v,'burst',12+l,107);hp0.style.opacity=seg(l,86,98);const sh=l<12?(12-l)*1.1:0;const z=1.022+.04*E.ios(seg(l,20,200));c.style.transformOrigin='300px 620px';c.style.transform=`translate(${Math.sin(l*5)*sh}px,${Math.cos(l*4.1)*sh}px) scale(${z})`;
    const back=E.io(seg(l,150,168)),hit=E.i3(seg(l,172,180));setLogo(g,f,240,{px:lerp(0,150,back)*(1-hit)-14*hit});press(t,f,258);
    if(f>=360){const p=hp(HM,g.tip[0],g.tip[1]+20);const px=300+(p[0]-300)*z,py=620+(p[1]-620)*z;SH[0]=[360,px,py,RED,33,28];return tear(el,f,360,px,py,RED,11)}}}});
/* 4. exhibits */
const EX=[['uni','STARTUP','Before you sign up.',360,420,['#f583a8','#b03a64'],.70,[.80,.34]],['paper','PAPER','Before you cite it.',420,465,['#f4f4f6','#8a94b8'],.69,[.74,.3]],['repo','REPO','Before you depend on it.',465,510,['#26292a','#050606'],.735,[.72,.42]],['suit','FOUNDER','Before you fund them.',510,555,['#1f2f58','#0a1230'],.67,[.7,.34]],['toast','PRODUCT','Before you buy it.',555,600,['#d9d3dd','#7d7488'],.93,[.6,.5]],['bulb','IDEA','Before you build it.',600,660,['#fff0a8','#d99a00'],.69,[.66,.36]]];
EX.forEach(([k,noun,why,a,z,col,sc,pt],i)=>scene(a,z+6,el=>{
  const dark=k==='bulb',fg=dark?'#1c1b19':'#fbfaf6';
  const bg=im(el,A(k+'_plate.jpg'),`width:${W}px;transform-origin:50% 80%`);
  const n=air(el,[noun],{size:452,x:84,y:104,w:100,g:900,color:fg,lh:1,css:'letter-spacing:-.02em'});
  const m=META[k+'_cut'],bx=(m.x+m.w/2)*.75,by=(m.y+m.h)*.75,cx=1000,ty=990;
  const g=$('div','abs',el,`width:${W}px;height:${H}px;transform-origin:${bx}px ${by}px`);
  const s=im(g,A(k+'_sh.webp'),`width:${W}px`),o=im(g,A(k+'_cut.webp'),`left:${m.x*.75}px;top:${m.y*.75}px;width:${m.w*.75}px;transform-origin:50% 98%`);
  const t1=air(el,['Is this'],{size:88,x:92,y:44,w:100,g:700,color:fg}),t2=air(el,['for real?'],{size:100,x:92,y:926,w:100,g:800,color:fg});
  const pl=$('div','plac',el,'right:92px;bottom:58px;padding:22px 30px 20px;border-radius:3px');pl.innerHTML=`<div class="mono" style="font-size:25px;color:var(--muted);font-weight:400">Exhibit ${i+1}</div><div style="font:650 44px UI;letter-spacing:-.01em;margin-top:6px">${why}</div>`;
  const pn=pin(el,330);pn.style.filter='drop-shadow(18px 34px 22px rgba(0,0,0,.35))';
  const px=cx+((pt[0]-.5)*m.w*.75)*sc,py=ty+(pt[1]-1)*m.h*.75*sc;SH.push([z,px,py,col,40+i*3,26]);
  return{fit(){/* find the width axis that fills the wall */let lo=50,hi=150;const T=1752;for(let q=0;q<12;q++){const mid=(lo+hi)/2;setw(n,mid,900);n.offsetWidth>T?hi=mid:lo=mid}n.o.w=lo;const w=n.offsetWidth;n.fx=T/w},
   r(f){const l=f-a,L=z-a;const p=spr(l+1.5,2.6,6.8),near=E.i2(seg(f,z-9,z-1));
    bg.style.transform=`scale(${1.03+.02*l/L})`;g.style.transform=`translate(${cx-bx}px,${ty-by}px) scale(${sc})`;
    const w2=Math.sin(l*.42)*.008*Math.exp(-l*.03),dent=E.i3(seg(f,z-3,z));
    o.style.transform=`scale(${lerp(1.22,1,clamp(p,-.3,1.4))+w2+.02*dent},${lerp(.12,1,p)-w2-.035*dent}) skewX(${Math.sin(l*.5)*2.2*Math.exp(-l*.09)}deg)`;s.style.opacity=clamp(p);
    const np=spr(l+2,2.3,8);n.style.transform=`scaleX(${n.fx})`;setw(n,clamp(lerp(Math.max(50,n.o.w*.62),n.o.w,np),50,150),clamp(lerp(300,900,np),100,900));
    if(i===0){press(t1,f,a);press(t2,f,a+4)}else{setw(t1,100,700);setw(t2,100,800)}
    const pp=E.o5(seg(l,4,11));pl.style.transform=`translateY(${lerp(170,0,pp)}px) rotate(${lerp(3,0,pp)}deg)`;
    const q=E.io(seg(f,z-17,z-1));setPin(pn,lerp(2050,px,q)-0,lerp(1250,py,q)-Math.sin(q*Math.PI)*70,lerp(24,4,q));pn.style.opacity=f>=z-17?1:0;
    if(f>=z)return tear(el,f,z,px,py,col,20+i*7)}}}));
/* 5. preflight: prompt, then depth */
scene(660,816,el=>{wall(el);
  const st=step(el,0,'Preflight');
  const c=$('div','abs',el,'left:280px;top:318px;width:1360px;height:330px;background:#fff;border:1.5px solid var(--line);border-radius:34px;box-shadow:0 2px 4px rgba(60,40,20,.06),0 40px 90px rgba(80,55,30,.16);padding:52px 58px;transform-origin:50% 60%');
  const tx=$('div','',c,'font:500 66px/1.22 UI;letter-spacing:-.022em;white-space:pre-wrap;height:180px'),ct=$('div','',c,'position:absolute;left:58px;bottom:38px;font:400 26px Mono;font-stretch:87%;color:var(--muted)');ct.textContent='Any agent that reads SKILL.md';
  const bt=$('div','',c,'position:absolute;right:38px;bottom:30px;width:74px;height:74px;border-radius:50%;background:var(--red)');bt.innerHTML='<svg width="74" height="74" viewBox="0 0 74 74"><path d="M37 53V22M24 34L37 21L50 34" fill="none" stroke="#fff" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const nt=$('div','abs',el,'left:auto;right:92px;top:62px;font:400 24px Mono;font-stretch:87%;color:#5b5850;white-space:nowrap');nt.textContent='Acme AI is a fictional subject';
  const S='Is Acme AI legit?\nRun a bs-audit on acme-ai.example.';
  const h=air(el,['Pick a depth:','10, 30 or 60+ sources.'],{size:96,x:90,y:124,w:100,g:800,lh:1.04});
  const sv=document.createElementNS('http://www.w3.org/2000/svg','svg');sv.setAttribute('width',W);sv.setAttribute('height',H);sv.style.cssText='position:absolute;left:0;top:0';el.appendChild(sv);
  const B=[['ball0',330,760,250,'Quick','10',1030],['ball1',800,690,400,'Standard','30',1032],['ball2',1440,585,640,'Deep','60+',1048]].map(([n,x,y,d,lab,num,crop])=>{const m=META[n],pth=document.createElementNS('http://www.w3.org/2000/svg','path');pth.setAttribute('fill','none');pth.setAttribute('stroke','#2a2724');pth.setAttribute('stroke-width','2.6');sv.appendChild(pth);
    const hh=crop-m.y,k=d/m.w,g=$('div','abs',el,`width:${d}px;height:${hh*k}px;transform-origin:50% 100%`);const cr=$('div','abs',g,`width:${d}px;height:${hh*k}px;overflow:hidden`);im(cr,A(n+'.webp'),`width:${d}px`);
    const tt=$('div','abs',g,`width:${d}px;top:${d*.30}px;text-align:center;color:#fff;font-family:Anybody;text-shadow:0 2px 10px rgba(90,0,0,.45)`);tt.innerHTML=`<div style="font-size:${d*.29}px;line-height:.95;font-variation-settings:'wdth' 100,'wght' 850">${num}</div><div style="font-size:${Math.max(30,d*.118)}px;line-height:1.2;font-variation-settings:'wdth' 100,'wght' 650">${lab}</div>`;
    return{g,pth,x,y,d,h:hh*k}});
  const pn=pin(el,360);pn.style.filter='drop-shadow(18px 34px 22px rgba(60,20,10,.35))';const PX=1440+640*.30,PY=585-640*.16;SH.push([810,PX,PY,RED,77,30]);
  return{r(f){const l=f-660,p=spr(l+2,2.2,8);const go=E.i3(seg(l,64,74)),pr=l>=56&&l<62?.02:0;c.style.transform=`translateY(${-1000*go}px) scale(${lerp(.8,1,p)-pr},${lerp(.35,1,p)-pr})`;c.style.display=l<75?'':'none';nt.style.opacity=seg(l,8,14);
    const n=Math.floor(seg(l,6,42)*S.length),done=n>=S.length;tx.innerHTML=S.slice(0,n).replace(/bs-audit/,'<b style="font-weight:700">bs-audit</b>')+`<span style="display:inline-block;width:5px;height:62px;background:var(--red);margin-left:6px;vertical-align:-10px;opacity:${done&&l%15>8?0:1}"></span>`;bt.style.transform=`scale(${l>=56&&l<62?.86:1})`;
    press(h,f,733);
    B.forEach((b,i)=>{const t=l-(68+i*4.5),u=t<0?0:1-Math.exp(-t*.13)*Math.cos(t*.12),sw=Math.sin(l*.075+i*1.7),bob=Math.sin(l*.09+i*2.1)*7;const x=b.x+sw*9,y=lerp(1500,b.y,u)+bob;b.g.style.transform=`translate(${x-b.d/2}px,${y-b.d/2}px) rotate(${sw*1.6}deg)`;b.g.style.display=t<0?'none':'';const ky=y-b.d/2+b.h-3;b.pth.setAttribute('d',`M${x} ${ky} C${x-sw*26} ${ky+140} ${b.x+sw*30} ${ky+260} ${b.x} 1120`);b.pth.style.display=t<0?'none':''});
    const q=E.io(seg(l,124,149));setPin(pn,lerp(2060,PX,q),lerp(1240,PY,q)-Math.sin(q*Math.PI)*60,lerp(24,2,q));pn.style.opacity=l>=124?1:0;
    if(f>=810)return tear(el,f,810,PX,PY,RED,71)}}});
/* 6. ledger */
const LED=[['C01','Autonomous agents that never make mistakes.','/','09:02'],['C02','Unlimited agent runs.','/pricing','09:04'],['C03','Powered by our own proprietary model.','/technology',''],['C04','Trusted by 10,000+ teams.','/',''],['C05','Your private cloud computer.','/product',''],['C06','Export your data at any time.','/security',''],['E01','Output may be inaccurate. You are…','/terms',''],['E02','Fair use applies above 500 runs a month.','/faq',''],['E03','Prompts are processed by third-party…','/privacy',''],['E04','Trusted by 10,000+ teams. Launching today.','archive','']];
window.LEDT&&LED.forEach(r=>r[3]=LEDT[r[0]]);
const TAG={C01:[519,487],C02:[673,721],C03:[929,604],C04:[1268,441],C05:[1515,703],C06:[1283,898]};
scene(810,990,el=>{el.style.background='linear-gradient(#f4f0ed,#eeeae5 50%,#e3dcd3)';
  const c=$('div','cam',el,'width:2832px;height:1600px');im(c,A('labF_b.jpg'),'width:2832px;-webkit-mask-image:linear-gradient(90deg,transparent 0,#000 230px),linear-gradient(transparent 0,#000 60px,#000 1520px,transparent 1600px);-webkit-mask-composite:source-in');
  const st=step(el,3,'Ledger');const h=air(el,['Every claim','goes on','the table.'],{size:104,x:90,y:610,w:100,g:800,lh:1});
  const sv=document.createElementNS('http://www.w3.org/2000/svg','svg');sv.setAttribute('width',W);sv.setAttribute('height',H);sv.style.cssText='position:absolute;left:0;top:0;filter:drop-shadow(3px 9px 5px rgba(60,0,0,.35))';el.appendChild(sv);
  const k=$('div','abs',el,'left:70px;top:128px;width:964px;height:850px;background:#fffefb;border-radius:5px;box-shadow:0 2px 4px rgba(60,30,10,.12),0 34px 70px rgba(70,30,15,.28);transform-origin:20% 60%');
  const hh=air(k,['Opened, quoted, dated.'],{size:65,x:46,y:46,w:100,g:800});
  $('div','abs',k,'left:46px;right:46px;top:146px;height:2.5px;width:872px;background:var(--ink)');
  const rows=LED.map((r,i)=>{const e=$('div','abs',k,`left:46px;top:${160+i*65+(i>5?14:0)}px;width:872px;height:64px;border-bottom:1.5px solid var(--line);font:400 24px/64px Mono;font-stretch:75%;letter-spacing:-.03em;white-space:nowrap`);
    e.innerHTML=`<span style="position:absolute;left:0;font-weight:700;color:${r[0][0]==='C'?'var(--red)':'var(--ink)'}">${r[0]}</span><span class="q" style="position:absolute;left:70px">"${r[1]}"</span><span style="position:absolute;right:88px;color:var(--muted)">${r[2]}</span><span style="position:absolute;right:0;color:var(--muted)">${r[3]}</span>`;return e});
  const th=LED.slice(0,6).map(()=>{const p=document.createElementNS('http://www.w3.org/2000/svg','path');p.setAttribute('fill','none');p.setAttribute('stroke','#1c1b19');p.setAttribute('stroke-width','3.6');sv.appendChild(p);return p});
  return{r(f){const l=f-810;const s1=.655,a=E.o5(seg(l,0,14)),b=E.io(seg(l,52,76)),z=E.i3(seg(l,164,180));
    let s=lerp(lerp(s1*1.08,s1,a),.8,b),tx=lerp(408,560,b)-(l>76?(l-76)*.12:0),ty=lerp(14,6,b);const rot=lerp(1.4,0,E.o3(seg(l,0,40)));
    if(z>0){const S=lerp(s,4.6,z),P=[574,675],sx=lerp(P[0]*s+tx,700,z),sy=lerp(P[1]*s+ty,340,z);s=S;tx=sx-P[0]*S;ty=sy-P[1]*S}
    c.style.transform=`translate(${tx}px,${ty}px) scale(${s}) rotate(${rot}deg)`;st.style.opacity=1-z;
    press(h,f,815,868);const u=E.o5(seg(l,54,70)),v=E.i3(seg(l,162,174));k.style.transform=`translate(${lerp(-1150,0,u)-1250*v}px,${lerp(60,0,u)}px) rotate(${lerp(-7,-.6,u)-6*v}deg)`;press(hh,f,810+60);
    rows.forEach((r,i)=>{const t=l-(68+i*7.5);r.style.opacity=t<0?0:1;const n=clamp(t/6);r.style.clipPath=`inset(0 ${100-100*n}% 0 0)`});
    th.forEach((p,i)=>{const t=l-(72+i*7.5),n=E.o3(clamp(t/8)),g=TAG[LED[i][0]],x0=70+964-30-1250*v,y0=128+160+i*65+34,x1=g[0]*s+tx,y1=g[1]*s+ty;p.style.display=t<0||z>.02?'none':'';const mx=(x0+x1)/2,my=Math.max(y0,y1)+26+Math.sin(t*.5)*10*Math.exp(-t*.08);const X1=lerp(x0,x1,n),Y1=lerp(y0,y1,n);p.setAttribute('d',`M${x0} ${y0} Q${lerp(x0,mx,n)} ${lerp(y0,my,n)} ${X1} ${Y1}`)})}}});
/* 7. contradiction */
scene(990,1152,el=>{const c=$('div','cam',el,'width:2560px;height:1440px');im(c,A('threadclean_a.jpg'),'width:2560px');
  const tx=(x,y,h,ls,sz)=>{const g=$('div','abs',c,`left:${x}px;top:${y}px;mix-blend-mode:multiply`);g.X=x;g.Y=y;const a=$('div','mono',g,'font-size:30px;color:#6b6860;font-weight:400;margin-bottom:14px');a.textContent=h;const b=$('div','',g,`font:400 ${sz}px/1.15 Anybody;font-variation-settings:"wdth" 96,"wght" 760;letter-spacing:-.012em;white-space:nowrap`);b.innerHTML=ls;return g};
  tx(236,632,'/pricing','<span id="u1">Unlimited</span><br>agent runs.',98);tx(1736,622,'/faq','Fair use applies<br>above <span id="u2">500 runs</span><br>a month.',70);
  const sv=document.createElementNS('http://www.w3.org/2000/svg','svg');sv.setAttribute('width',2560);sv.setAttribute('height',1440);sv.style.cssText='position:absolute;left:0;top:0;overflow:visible';c.appendChild(sv);
  sv.innerHTML='<defs><filter id="bl" x="-5%" y="-300%" width="110%" height="700%"><feGaussianBlur stdDeviation="7"/></filter></defs><path id="ts" fill="none" stroke="rgba(70,40,20,.38)" stroke-width="8" filter="url(#bl)"/><path id="tt" fill="none" stroke="#b80f18" stroke-width="7" stroke-linecap="round"/><path id="tl" fill="none" stroke="#f0575c" stroke-width="2" stroke-linecap="round"/><g fill="none" stroke="#c8141e" stroke-width="10" stroke-linecap="round"><path id="k1"/><path id="k2"/></g>';
  const q=s=>sv.querySelector(s),ts=q('#ts'),tt=q('#tt'),tl=q('#tl'),ks=[q('#k1'),q('#k2')];const fitk=()=>ks.forEach((k,i)=>{const u=c.querySelector(i?'#u2':'#u1'),g=u.offsetParent,x=g.X+u.offsetLeft-4,y=g.Y+u.offsetTop+u.offsetHeight*.90,w=u.offsetWidth+8;k.setAttribute('d',`M${x} ${y+5} C${x+w*.3} ${y-5} ${x+w*.65} ${y+3} ${x+w} ${y-2}`);const n=k.getTotalLength();k.n=n;k.style.strokeDasharray=n});
  const h=air(c,['Then it hunts for contradictions.'],{size:117,x:172,y:1140,w:100,g:800});const st=step(el,4,'Contradictions');
  const P0=[523,503],P1=[2037,503];
  return{fit:fitk,r(f){const l=f-990;const a=E.o5(seg(l,0,14)),b=E.io(seg(l,42,62)),d=E.io(seg(l,86,104)),out=0;el.style.transform=tilt(f,1140,-1);
    let s=lerp(3.4,1.34,a)+.0012*Math.min(l,60);s=lerp(s,1.34,b);const sx=lerp(700,860,a),sy=lerp(340,330,a);
    let px=lerp(P0[0],P1[0]-40,b),py=lerp(452,452,b);let CX=lerp(sx,980,b),CY=sy;
    s=lerp(s,.75,d);px=lerp(px,1280,d);py=lerp(py,720,d);CX=lerp(CX,960,d);CY=lerp(CY,540,d);if(l>104){s*=1+(l-104)*.0005}
    let TX=CX-px*s,TY=CY-py*s;TX=clamp(TX,W-2560*s,0);TY=clamp(TY,H-1440*s,0);c.style.transform=`translate(${TX}px,${TY}px) scale(${s})`;st.style.opacity=(1-out)*seg(l,4,10);
    const n=E.io(seg(l,38,61)),X1=lerp(P0[0],P1[0],n),t=l-61,amp=t>0?46*Math.exp(-t*.13)*Math.cos(t*1.5):-16*Math.sin(n*Math.PI),pd=(oy,ox=0)=>`M${P0[0]+ox} ${P0[1]+oy} Q${(P0[0]+X1)/2+ox} ${P0[1]+amp*1.6+oy} ${X1+ox} ${P1[1]+oy}`;
    [[tt,0,0],[tl,-2,0],[ts,34,16]].forEach(([e,o,x])=>{e.setAttribute('d',pd(o,x));e.style.display=n<=0?'none':''});
    ks.forEach((k,i)=>{const p=E.o3(seg(l,i?70:16,i?80:26));k.style.strokeDashoffset=k.n*(1-p);k.style.opacity=p>0?1:0});
    press(h,f,1088)}}});
/* 8a. verdicts on the real report */
const VD=[['False','--false'],['Misleading','--misleading'],['False','--false'],['Unsupported','--unsupported'],['Inflated','--inflated'],['Holds','--holds']];
scene(1128,1260,el=>{el.style.background='radial-gradient(1500px 1000px at 70% 20%,#fbfaf6,#efece4 60%,#e2ddd2)';
  const per=$('div','abs',el,`width:${W}px;height:${H}px;perspective:2300px;perspective-origin:50% 45%`);
  const pg=$('div','abs',per,`width:${1000*Z}px;height:${948*Z}px;transform-origin:0 0;box-shadow:0 ${3*Z}px ${6*Z}px rgba(60,40,20,.12),0 ${60*Z}px ${120*Z}px rgba(70,45,20,.3);border-radius:${10*Z}px;overflow:hidden;background:#f6f5f1`);
  const fr=$('iframe','',pg,`width:${1000*Z}px;height:${948*Z}px;border:0;display:block`);fr.src='report.html';el.fr=fr;
  const st=step(el,5,'Judge'),h=air(el,['A verdict on','every claim.'],{size:82,x:90,y:138,w:100,g:800,lh:1.02});
  const big=VD.map(([w,c],i)=>{const e=air(el,[w],{size:[210,118,210,176,150,178][i],x:88,y:[540,610,540,540,590,540][i],w:100,g:850,color:`var(${c})`});e.k=i;return e});
  let D=null;
  return{ready:new Promise(r=>fr.addEventListener('load',async()=>{D=fr.contentDocument;const s=D.createElement('style');s.textContent=`@font-face{font-family:UI;src:url(fonts/instrument.woff2);font-weight:400 700;font-stretch:75% 100%}body{font-family:UI!important}html{overflow:hidden;zoom:${Z}}.v{transform-origin:50% 50%}h1{letter-spacing:-.02em}`;D.head.appendChild(s);await D.fonts.load('600 16px UI');await D.fonts.ready;r()})),
  r(f){const l=f-1140;const a=E.o5(seg(l,0,14)),z=E.io(seg(l,98,120));
    if(!el.N){const b=D.querySelector('.dial b').getBoundingClientRect(),w=D.documentElement.getBoundingClientRect().width/1000;el.N=[(b.left+b.width/2)/w,(b.top+b.height/2)/w,b.width/w];window.NN=el.N}
    const vs=[...D.querySelectorAll('td .v')],R=[...D.querySelectorAll('table')][0].querySelectorAll('tbody tr');let jolt=0;
    vs.forEach((v,i)=>{const t=l-(i+1)*15;v.style.visibility=t<-3?'hidden':'visible';const k=t<0?lerp(1,4.2,-t/3):1+.12*Math.exp(-t*.5)*Math.cos(t*1.3);v.style.transform=`scale(${k}) rotate(${t<0?-t*3:0}deg)`;v.style.position='relative';v.style.zIndex=5;v.style.opacity=t<0?1+t*.25:1;v.style.boxShadow=t<0?`0 ${-t*6}px ${-t*8}px rgba(0,0,0,.35)`:'none';if(t>=0&&t<9)jolt=Math.exp(-t*.5)*Math.cos(t*1.7);R[i].style.background=t>=0&&t<14?`rgba(200,20,30,${.10*(1-t/14)})`:''});
    const sc=7.5*E.o3(seg(l,90,99));
    D.querySelector('.dial b').textContent=sc.toFixed(1);D.querySelector('.dial>div').style.visibility=l>=90?'visible':'hidden';D.querySelector('.dial').style.background=`conic-gradient(var(--band) ${sc*10}%, var(--line) 0)`;D.querySelector('.band').style.visibility=l>=90?'visible':'hidden';
    const S0=1.09,dr=l*.10;let s=S0,x=786-dr,y=lerp(150,14,a)+jolt*7,ry=-15+dr*.12,rx=lerp(16,9,a)+jolt*.5,rz=lerp(3,1.6,a);el.style.transform=tilt(f,1140,1);
    /* fly into the dial: number centre in page space */const nx=el.N[0],ny=el.N[1],S1=DIG.w/el.N[2]*.94;D.querySelector('.dial span').style.opacity=1-seg(z,.3,.8);if(z>0){s=S0*Math.pow(S1/S0,z);const cx=x+nx*S0,cy=y+ny*S0,gx=lerp(cx+60,960,z),gy=lerp(cy+40,DIG.cy,z);x=gx-nx*s;y=gy-ny*s;ry*=1-z;rx*=1-z;rz*=1-z}
    pg.style.transform=`translate(${x}px,${y}px) rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${rz}deg) scale(${s/Z})`;
    press(h,f,1143,1240);st.style.opacity=1-seg(l,96,104);
    big.forEach((e,i)=>{const t=l-(i+1)*15,on=t>=0&&(i===5?l<104:t<15);e.style.display=on?'':'none';if(!on)return;const p=spr(t+2,2.4,9),o=e.w[0];o.style.opacity=1;let w=100,g=850,tr='';
      if(i===0||i===2){w=lerp(140,62,p);g=900}
      if(i===1){w=92;g=760;tr=`skewX(${lerp(0,-15,p)}deg)`}
      if(i===3){w=lerp(100,58,p);g=lerp(700,190,p)}
      if(i===4){w=lerp(50,128,p);g=lerp(200,900,p)}
      if(i===5){w=100;g=850}
      o.style.fontVariationSettings=`"wdth" ${clamp(w,50,150)},"wght" ${clamp(g,100,900)}`;e.style.transformOrigin='0 100%';e.style.transform=tr+(i===5?` scale(${1+.1*Math.exp(-t*.5)})`:'');if(i===5)e.style.opacity=1-seg(l,97,104)})
  }}});
/* 8b. arithmetic */
const DIG={cx:960,cy:500,w:1010};window.DIG=DIG;
scene(1260,1392,el=>{const bgc=$('div','abs',el,`width:${W}px;height:${H}px;background:radial-gradient(1500px 1000px at 28% 30%,#fffdf9,#f3f0e9 60%,#e6e1d6)`),wh=$('div','abs',el,`width:${W}px;height:${H}px;background:#fff`);
  const st=step(el,5,'Judge'),h=air(el,['The score shows its working.'],{size:82,x:90,y:122,w:100,g:800});
  const m=META.num_cut,g=im(el,A('num_cut.webp'),`width:${DIG.w}px;transform-origin:50% 60%;filter:drop-shadow(16px 34px 26px rgba(90,40,10,.3))`),dh=DIG.w*m.h/m.w;
  const u=air(el,['/ 10'],{size:92,x:96,y:690,w:90,g:330}),pill=$('div','abs',el,'left:296px;top:698px;padding:8px 32px 11px;border-radius:99px;background:#c0562f;color:#fff;font:650 46px UI');pill.textContent='Serious';
  const L=[['6 claims, weighted','10 × 8.35 / 14','5.96'],['hidden operator','red flag','+1.00'],['material contradiction','red flag','+0.50'],['score','5.96 + 1.00 + 0.50','7.5']].map((r,i)=>{const e=$('div','abs',el,`left:1010px;top:${262+i*112}px;width:818px;height:112px;border-bottom:2px solid ${i===2?'var(--ink)':'var(--line)'};font:500 36px/112px UI;letter-spacing:-.01em;white-space:nowrap`);if(i===3)e.style.borderBottom='0';e.innerHTML=`<span>${r[0]}</span><span class="mono" style="font-size:26px;color:var(--muted);margin-left:22px;font-weight:400">${r[1]}</span><span style="position:absolute;right:0;font-family:Anybody;font-size:${i===3?92:58}px;font-variation-settings:'wdth' 96,'wght' ${i===3?850:650};color:${i===3?'#c0562f':'inherit'}">${r[2]}</span>`;return e});
  const bn=[['Clean',2,'#2f7d4f'],['Normal marketing',2,'#5b8a3a'],['Inflated',2,'#b7791f'],['Serious',2,'#c0562f'],['Deceptive',2,'#a32020']],bar=$('div','abs',el,'left:92px;top:880px;width:1736px;height:26px');bn.forEach((b,i)=>{const e=$('div','abs',bar,`left:${i*20}%;width:calc(20% - 6px);height:26px;background:${b[2]};transform-origin:0 50%`);const t=$('div','abs',bar,`left:${i*20}%;top:42px;font:600 30px UI;color:${b[2]};white-space:nowrap`);t.textContent=b[0];e.t=t;b.e=e});
  const pn=pin(el,165);pn.style.filter='drop-shadow(10px 20px 12px rgba(60,20,10,.3))';
  const nt=$('div','abs',el,'left:auto;right:92px;top:62px;font:400 24px Mono;font-stretch:87%;color:#5b5850;white-space:nowrap');nt.textContent='Acme AI is a fictional subject';
  return{r(f){const l=f-1260;nt.style.opacity=seg(l,8,14);wh.style.opacity=1-seg(l,0,10);const p=spr(l+1,2.4,6.5),mv=E.io(seg(l,9,24)),out=E.i2(seg(l,108,132));el.style.transform=tilt(f,1380,-1);
    const s=lerp(1,.68,mv),cx=lerp(DIG.cx,440,mv),cy=lerp(DIG.cy,456,mv)-520*out+Math.sin(l*.09)*6*mv*(1-out);g.style.transform=`translate(${cx-DIG.w/2}px,${cy-dh/2}px) scale(${s*lerp(.82,1,p)},${s*lerp(.55,1,p)}) rotate(${Math.sin(l*.07)*1.2*mv-14*out}deg)`;
    press(h,f,1278);press(u,f,1284);const pp=spr(l-26,2.4,8);pill.style.display=l>=27?'':'none';pill.style.transform=`scale(${lerp(.6,1,pp)},${lerp(.3,1,pp)})`;st.style.opacity=seg(l,8,14);
    L.forEach((e,i)=>{const t=l-(30+i*15),q=E.o5(clamp((t+3)/8));e.style.opacity=t<-3?0:1;e.style.transform=`translateY(${lerp(26,0,q)}px)`;e.style.clipPath=`inset(0 0 ${100-100*q}% 0)`});
    bn.forEach((b,i)=>{const q=E.o5(seg(l,24+i*3,36+i*3));b.e.style.transform=`scaleX(${q})`;b.e.t.style.opacity=q});
    const q=E.o5(seg(l,68,76)),v=l>75?Math.sin((l-75)*1.9)*5*Math.exp(-(l-75)*.2):0;setPin(pn,92+1736*.75,872-lerp(700,0,q),-90-45+22+v);pn.style.opacity=l>=68?1:0;}}});
/* 9 + 10. steel */
scene(1368,1710,el=>{const c=$('div','cam',el,`width:${W}px;height:${H}px`),v=cv(c),sti=im(c,A('steelR_a.jpg'),`width:${W}px`),ve=im(c,A('veil_b.jpg'),`width:${W}px`);
  const t1=air(c,['Then it argues','the other side.'],{size:112,x:112,y:240,w:100,g:800,lh:1.02});
  const t2=air(c,['The steelman:'],{size:118,x:110,y:226,w:100,g:900,hz:.01,k:14}),t3=air(c,['the strongest honest case.'],{size:72,x:114,y:366,w:96,g:560,hz:.01,k:14});
  const pl=$('div','abs',c,'left:1203px;top:574px;width:314px;height:128px;background:#fffefa;box-shadow:0 1px 2px rgba(60,40,20,.3),0 3px 7px rgba(60,40,20,.18);padding:15px 19px;font:600 24px/1.2 UI;color:var(--ink)');pl.innerHTML='"Export your data<br>at any time."<span style="position:absolute;right:16px;bottom:14px;background:var(--holds);color:#fff;font:650 21px UI;padding:3px 11px 5px;border-radius:6px">Holds</span>';
  const st=step(el,7,'Report');
  const g=logo(c,112,104,222),tg=air(c,['See what holds.'],{size:108,x:110,y:386,w:100,g:800}),ins=$('div','abs',c,'left:112px;top:548px;height:84px;padding:0 30px;background:var(--ink);color:#f6f5f1;border-radius:12px;font:500 35px/84px Mono;font-stretch:87%;letter-spacing:-.03em;white-space:nowrap;transform-origin:0 50%'),sm=$('div','abs',c,'left:116px;top:652px;font:400 27px Mono;font-stretch:87%;letter-spacing:-.02em;color:#55524b;white-space:nowrap');
  ins.innerHTML='<span style="color:#ff5a5f">$</span> npx skills add NidAll/bs-audit';sm.textContent='MIT. Works with any agent that reads SKILL.md.';
  return{async r(f){const l=f-1380,m=f-1560;const src=l<40?lerp(0,20,seg(l,12,40)):l-20;await clip(v,'unveil',src,124);ve.style.opacity=1-seg(l,10,18);sti.style.opacity=seg(l,136,146);
    const z=1+.03*E.ios(seg(l,0,200))+.035*E.ios(seg(m,-10,150));cam(c,z,420,470,420,470);
    el.style.transform=tilt(f,1380,1);
    press(t1,f,1386,1492);press(t2,f,1500,1560);press(t3,f,1506,1560);pl.style.opacity=seg(l,112,120);pl.style.display=l>=112?'':'none';st.style.opacity=seg(l,8,14)*(1-seg(f,1552,1560));
    const pk=E.io(seg(m,96,108)),hit=E.i3(seg(m,112,117)),rel=E.o3(seg(m,120,132)),t=m-117,wob=t>0?Math.exp(-t*.13)*Math.cos(t*1.15):0;
    setLogo(g,f,1560,{px:70*pk*(1-hit)-9*hit*(1-rel),wob});press(tg,f,1590);
    const q=spr(m-59,2.3,8);ins.style.display=m>=60?'':'none';ins.style.transform=`scale(${lerp(.7,1,q)},${lerp(.2,1,q)})`;sm.style.opacity=seg(m,74,80)}}});
}
const DIG={cx:960,cy:500,w:1010};
let cache=-1;
window.renderFrame=async f=>{X.clearRect(0,0,W,H);
  for(let i=0;i<scenes.length;i++){const s=scenes[i],on=f>=s.a&&f<s.z;if(!on){s.el.style.display='none';continue}s.el.style.display='block';s.el.style.zIndex=20-i;const v=await s.r(f);if(v===false)s.el.style.display='none'}
  /* shards */
  shards(f,180,925,600,RED,5,34,1.25);
  if(window.SH)SH.forEach((q,i)=>shards(f,q[0],q[1],q[2],q[3],q[4],q[5]||24));
};
window.boot=async()=>{META=await(await fetch('a/meta.json')).json();window.LEDT={};(await(await fetch('ledger.jsonl')).text()).trim().split('\n').forEach(l=>{const d=JSON.parse(l);LEDT[d.id]=(d.retrieved||'').slice(11,16)});
  build();await Promise.all(['900 100px Anybody','500 24px Mono','600 24px UI'].map(s=>document.fonts.load(s)));await document.fonts.ready;await Promise.all(Object.values(M));
  for(const s of scenes){if(s.ready){s.el.style.display='block';await s.ready}if(s.fit){s.el.style.display='block';s.fit();s.el.style.display='none'}}
  return true};
