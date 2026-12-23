'use strict';
const $=s=>document.querySelector(s),cv=$('#c'),g=cv.getContext('2d');
const CAT={vip:['VIP',249,'#a855f7'],pre:['Premium',149,'#ff2d8a'],std:['Standard',89,'#3b82f6'],ga:['General Admission',49,'#14d9b0']};
const TIERS=[[.52,.69,3,14,100],[.73,.86,18,29,200],[.89,1.04,33,49,300]];
let seed=7;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
const at=(t,r,y)=>[90*r*Math.cos(t),y,118*r*Math.sin(t)];
const secs=[],dots=[];
TIERS.forEach(([r0,r1,y0,y1,base],k)=>{for(let i=0;i<20;i++){
 const a=i*Math.PI/10,b=a+Math.PI/10,m=(a+b)/2,d=Math.acos(-Math.sin(m));if(d<.65)continue;
 const cat=k==0?(d<1.8?'vip':'pre'):k==1?'std':'ga';
 secs.push({id:base+i+1,k,cat,m,r:(r0+r1)/2,y:(y0+y1)/2,q:[[a+.015,r0,y0],[b-.015,r0,y0],[b-.015,r1,y1],[a+.015,r1,y1]].map(p=>at(...p))});
}
for(let row=0;row<9;row++)for(let j=0;j<300;j++){const f=row/8;dots.push([...at(j/300*6.2832,r0+(r1-r0)*f,y0+(y1-y0)*f+rnd()),rnd()])}});
const crowd=Array.from({length:2600},()=>{const t=rnd()*6.2832,r=Math.sqrt(rnd())*.47;return[...at(t,r,1),rnd()]});
const city=Array.from({length:2200},()=>{const t=rnd()*6.2832,r=1.2+rnd()*1.7;return[...at(t,r,-4),rnd()]});

let W,H,F,yaw=0,pitch=.68,dist=330,drag=null,moved=0,hover=null,cur=null,seatCam=null;
const cam=[0,400,500,0,0,0],sel=new Map();let C,R,U,V;
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],norm=a=>{const l=Math.hypot(...a);return a.map(v=>v/l)};
function pr(p){const d=sub(p,C),z=dot(d,V);return z<4?null:[W/2+dot(d,R)*F/z,H/2-dot(d,U)*F/z,z]}
function path(pts,close){g.beginPath();let pen=false;for(const p of pts){const s=pr(p);if(!s){pen=false;continue}g[pen?'lineTo':'moveTo'](s[0],s[1]);pen=true}if(close)g.closePath()}
const ring=(r,y)=>Array.from({length:73},(_,i)=>at(i/72*6.2832,r,y));
function points(list,cols,size,time){for(const p of list){const s=pr(p);if(!s)continue;const z=Math.min(4,size*F/s[2]);g.fillStyle=p[3]>.985&&Math.sin(time/200+p[0])>0?'#fff':cols[p[3]*cols.length|0];g.fillRect(s[0],s[1],z,z)}}
function draw(time){
 const goal=seatCam||[dist*Math.sin(yaw)*Math.cos(pitch),dist*Math.sin(pitch),dist*Math.cos(yaw)*Math.cos(pitch),0,0,-8];
 goal.forEach((v,i)=>cam[i]+=(v-cam[i])*.08);
 const w=cv.clientWidth,h=cv.clientHeight,q=Math.min(devicePixelRatio,2);
 if(cv.width!=(w*q|0)||cv.height!=(h*q|0)){cv.width=w*q;cv.height=h*q}
 W=w;H=h;F=Math.min(w*1.25,h*1.5);C=cam.slice(0,3);V=norm(sub(cam.slice(3),C));R=norm([-V[2],0,V[0]]);U=[R[1]*V[2]-R[2]*V[1],R[2]*V[0]-R[0]*V[2],R[0]*V[1]-R[1]*V[0]];
 g.setTransform(q,0,0,q,0,0);g.globalCompositeOperation='source-over';g.fillStyle='#070613';g.fillRect(0,0,w,h);
 points(city,['#a8742f','#ffd27a','#5b4a7a','#2b2745'],.8,time);
 g.fillStyle='#0d0a1d';path(ring(1.09,0),true);g.fill();
 TIERS.forEach(t=>{g.strokeStyle='#ffffff18';g.lineWidth=1;path(ring(t[0],t[2]));g.stroke();path(ring(t[1],t[3]));g.stroke()});
 points(dots,['#4a3d6b','#6d5a96','#2f2a52','#9a7fc4','#c2587f','#35315a'],.9,time);
 points(crowd,['#ff7ab8','#b78cff','#7de3ff','#584577','#d8c8ff'],.8,time);
 const poly=(p,c)=>{g.fillStyle=c;path(p,true);g.fill()};
 poly([[-30,4,-78],[30,4,-78],[30,4,-60],[-30,4,-60]],'#d9d0ff');poly([[-4,4,-60],[4,4,-60],[4,4,-15],[-4,4,-15]],'#b9a6ee');
 g.globalCompositeOperation='lighter';
 [[-24,24],[-50,-30],[30,50]].forEach(([a,b],i)=>{poly([[a,6,-76],[b,6,-76],[b,34,-76],[a,34,-76]],`hsl(${(time/40+i*50)%90+260} 95% 55%)`)});
 for(let i=0;i<8;i++){const x=-28+i*8,sw=Math.sin(time/900+i)*40;g.lineWidth=7;const a=pr([x,34,-76]),b=pr([x*3+sw,130,-90]);if(a&&b){const gr=g.createLinearGradient(a[0],a[1],b[0],b[1]);gr.addColorStop(0,['#35e6ff','#ff2d8a','#8b5cf6','#4f7dff'][i%4]);gr.addColorStop(1,'#0000');g.strokeStyle=gr;g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.stroke()}}
 g.strokeStyle='#eef6ff';g.lineWidth=3;g.shadowColor='#9fd8ff';g.shadowBlur=18;path(ring(1.08,52));g.stroke();g.shadowBlur=0;
 g.globalCompositeOperation='source-over';
 if(!seatCam)for(const s of[hover,cur])if(s){g.globalAlpha=.7;poly(s.q,CAT[s.cat][2]);g.globalAlpha=1;g.strokeStyle='#fff';g.lineWidth=1.5;g.stroke()}
 requestAnimationFrame(draw);
}
function hit(x,y){let best=null,bz=1e9;for(const s of secs){const p=s.q.map(pr);if(p.includes(null))continue;let inside=false;for(let i=0,j=3;i<4;j=i++)if(p[i][1]>y!=p[j][1]>y&&x<(p[j][0]-p[i][0])*(y-p[i][1])/(p[j][1]-p[i][1])+p[i][0])inside=!inside;const z=p[0][2]+p[2][2];if(inside&&z<bz){bz=z;best=s}}return best}
const zoom=f=>{if($('#map').hidden){seatCam=null;dist=Math.max(130,Math.min(520,dist*f))}else{const s=$('#seats').style,z=Math.max(1,Math.min(3,(parseFloat(s.width)/100||1)/f));s.width=s.height=z*100+'%'}};
const pts=new Map();let pinch=0;
cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);pts.set(e.pointerId,e);drag=[e.clientX,e.clientY];moved=0;pinch=0};
cv.onpointermove=e=>{if(pts.has(e.pointerId)){pts.set(e.pointerId,e);if(pts.size>1){const[a,b]=[...pts.values()],d=Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY);if(pinch)zoom(pinch/d);pinch=d;moved=99;return}
 const dx=e.clientX-drag[0],dy=e.clientY-drag[1];drag=[e.clientX,e.clientY];moved+=Math.abs(dx)+Math.abs(dy);if(moved>5){seatCam=null;yaw-=dx*.006;pitch=Math.max(.25,Math.min(1.4,pitch+dy*.004))}}
 hover=moved>5&&drag?null:hit(e.offsetX,e.offsetY);const t=$('#tip');t.hidden=!hover||!!seatCam;if(hover){const c=CAT[hover.cat];t.innerHTML=`<b>Section ${hover.id}</b><br>${c[0]}, £${c[1]}`;t.style.left=Math.min(e.offsetX+14,W-170)+'px';t.style.top=e.offsetY+14+'px'}};
cv.onpointerup=e=>{pts.delete(e.pointerId);if(moved<6){const s=hit(e.offsetX,e.offsetY);if(s)open(s)}drag=null};
cv.onpointercancel=e=>{pts.delete(e.pointerId);drag=null};cv.onpointerleave=()=>{hover=null;$('#tip').hidden=true};
$('#stage').addEventListener('wheel',e=>{e.preventDefault();zoom(e.deltaY>0?1.1:.9)},{passive:false});
$('#in').onclick=()=>zoom(.8);$('#out').onclick=()=>zoom(1.25);

const step=i=>[...$('#steps').children].forEach((l,n)=>l.className=n==i?'on':'');
function open(s){cur=s;hover=null;seatCam=null;$('#tip').hidden=true;yaw=Math.atan2(Math.cos(s.m)*90,Math.sin(s.m)*118);
 const c=CAT[s.cat];$('#sec').textContent='Section '+s.id;$('#info').textContent=`${c[0]}, £${c[1]} per seat`;$('#pick').value=s.id;$('#view').hidden=false;$('#view').textContent='See the view from here';
 setTimeout(()=>{if(cur!==s)return;$('#map').hidden=false;step(1);seats()},450)}
function seats(){const s=cur,c=CAT[s.cat];let h='<path d="M180 8h240l-20 28H200z" fill="#8b5cf6"/><text x="300" y="26" text-anchor="middle" fill="#fff" font-size="12">STAGE THIS WAY</text>';
 for(let r=0;r<12;r++){const row=String.fromCharCode(65+r),rad=420+r*26;h+=`<text x="${300-Math.sin(.32)*rad}" y="${Math.cos(.32)*rad-356}" fill="#99a" font-size="11">${row}</text>`;
 for(let n=1;n<=24;n++){const a=(n-12.5)/12*.29,id=`${s.id}-${row}-${n}`,sold=(s.id*31+r*17+n*n*7)%11<3,on=sel.has(id);
 h+=`<circle cx="${300+Math.sin(a)*rad}" cy="${Math.cos(a)*rad-360}" r="${rad*.0095}" fill="${on?'#22c55e':sold?'#ef4444':s.cat=='vip'?'#a855f7':'#3b82f6'}" class="${sold?'sold':''}" data-id="${id}" tabindex="${sold?-1:0}" role="button" aria-pressed="${on}" aria-label="Row ${row} seat ${n}, £${c[1]}${sold?', sold':''}"><title>Section ${s.id}, row ${row}, seat ${n}: £${c[1]}${sold?' (sold)':''}</title></circle>`}}
 $('#seats').innerHTML=h}
function toggle(id){if(sel.has(id))sel.delete(id);else{const c=CAT[cur.cat];sel.set(id,{id,cat:c[0],price:c[1]})}seats();update()}
$('#seats').onclick=e=>{const t=e.target.closest('circle');if(t&&!t.classList.contains('sold'))toggle(t.dataset.id)};
$('#seats').onkeydown=e=>{if((e.key=='Enter'||e.key==' ')&&e.target.dataset.id){e.preventDefault();const id=e.target.dataset.id;toggle(id);$(`[data-id="${id}"]`).focus()}};
const label=id=>{const[s,r,n]=id.split('-');return`Sec ${s}, row ${r}, seat ${n}`};
const total=()=>[...sel.values()].reduce((a,s)=>a+s.price,0);
function update(){$('#list').innerHTML=[...sel.values()].map(s=>`<li><span>${label(s.id)}<br><small>${s.cat}</small></span><span>£${s.price}<button data-x="${s.id}" aria-label="Remove">×</button></span></li>`).join('');$('#n').textContent=sel.size;$('#unit').textContent=sel.size==1?'seat':'seats';$('#total').textContent='£'+total();$('#book').disabled=!sel.size}
$('#list').onclick=e=>{const id=e.target.dataset.x;if(id){sel.delete(id);update();if(!$('#map').hidden)seats()}};
function home(){cur=seatCam=null;$('#map').hidden=true;$('#view').hidden=true;$('#pick').value='';$('#sec').textContent='Pick a section';$('#info').textContent='Hover over the stadium, then click to choose seats.';yaw=0;pitch=.68;dist=330;step(0)}
$('#back').onclick=home;
$('#view').onclick=()=>{if(seatCam)return open(cur);const p=at(cur.m,cur.r,cur.y+10);seatCam=[...p,0,14,-70];$('#map').hidden=true;$('#view').textContent='Back to seat map'};
$('#pick').innerHTML='<option value="">Sections</option>'+secs.map(s=>`<option value="${s.id}">${s.id} ${CAT[s.cat][0]}</option>`).join('');
$('#pick').onchange=e=>{const s=secs.find(s=>s.id==e.target.value);if(s)open(s)};
$('#prices').innerHTML=Object.values(CAT).map(c=>`<div style="--k:${c[2]}">${c[0]}<b>£${c[1]}</b></div>`).join('');
let bookings=[];try{bookings=JSON.parse(localStorage.getItem('stadivra'))||[]}catch(e){}
const show=h=>{$('#body').innerHTML=h;$('#dlg').showModal()};
$('#book').onclick=()=>{step(2);const b={ref:'DEMO-'+Date.now().toString(36).toUpperCase(),seats:[...sel.keys()].map(label),total:total()};bookings.push(b);try{localStorage.setItem('stadivra',JSON.stringify(bookings))}catch(e){}
 show(`<h2>Demo booking confirmed</h2><p><b>This is not a real ticket purchase.</b></p><p>Solara, Afterglow Tour<br>Halcyon Stadium, Sat 24 July 2027<br>Reference ${b.ref}</p><p>${b.seats.join('<br>')}</p><p><b>Total £${b.total}</b></p>`);sel.clear();update();home()};
document.querySelector('nav').onclick=e=>{const v=e.target.dataset.go;if(!v)return;if(v=='home')home();else if(v=='tickets')show('<h2>My Tickets</h2>'+(bookings.map(b=>`<p>${b.ref}: ${b.seats.length} seats, £${b.total} (demo)</p>`).join('')||'<p>No tickets yet. Pick a section to start.</p>'));else if(v=='profile')show('<h2>Guest</h2><p>Demo profile. No sign-in needed.</p>');else show(`<h2>${v=='events'?'Events':'Concerts'}</h2><p>Solara, Afterglow Tour<br>Halcyon Stadium, Sat 24 July 2027</p>`)};
step(0);requestAnimationFrame(draw);
