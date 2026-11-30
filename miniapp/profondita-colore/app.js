'use strict';
const source=document.createElement('canvas');source.width=1024;source.height=768;
const p=source.getContext('2d');p.scale(1024,768);
function polygon(points,color){p.fillStyle=color;p.beginPath();points.forEach(([x,y],i)=>i?p.lineTo(x,y):p.moveTo(x,y));p.closePath();p.fill()}
function circle(x,y,r,color){p.fillStyle=color;p.beginPath();p.ellipse(x,y,r,r*4/3,0,0,Math.PI*2);p.fill()}
function rect(x,y,w,h,color){p.fillStyle=color;p.fillRect(x,y,w,h)}
// Same high-contrast landscape for the resolution and colour-depth lessons.
// The main silhouettes stay below the 1-bit luminance threshold, while
// sky and ground stay above it. Gradients remain visible at higher bit depths.
const sky=p.createLinearGradient(0,0,0,.72);sky.addColorStop(0,'#a5cbe4');sky.addColorStop(1,'#f3f5e8');rect(0,0,1,1,sky);
// Large, isolated sun: dark orange also survives monochrome quantization.
circle(.79,.19,.115,'#c94d18');
// A distant ridge, deliberately lighter than the foreground silhouettes.
polygon([[0,.64],[.18,.44],[.36,.63],[.57,.35],[.78,.63],[1,.47],[1,1],[0,1]],'#9bbdc5');
const grass=p.createLinearGradient(0,.70,0,1);grass.addColorStop(0,'#c4dd9a');grass.addColorStop(1,'#a6c76a');rect(0,.70,1,.30,grass);
// House: wide roof, solid facade and broad negative-space openings.
rect(.125,.52,.36,.38,'#984c37');
polygon([[.07,.55],[.305,.31],[.54,.55]],'#65313b');
rect(.175,.60,.09,.13,'#ffe6b4');
rect(.345,.60,.09,.13,'#ffe6b4');
rect(.275,.73,.10,.17,'#f7d8a4');
// Tree: one clear crown and a wide trunk, separated from the house and sun.
rect(.755,.65,.075,.25,'#60422b');
circle(.79,.56,.155,'#285c49');
circle(.735,.53,.085,'#386b43');
circle(.85,.54,.080,'#376b43');

const W=32,H=24, base=document.createElement('canvas');base.width=W;base.height=H;
const bc=base.getContext('2d');bc.imageSmoothingQuality='high';bc.drawImage(source,0,0,W,H);
const original=bc.getImageData(0,0,W,H).data;
const modes=[['Bianco e nero',1,2,'gray'],['4 grigi',2,4,'gray'],['16 grigi',4,16,'gray'],['256 grigi',8,256,'gray'],['RGB ridotto',3,8,'rgb'],['True Color RGB',24,16777216,'rgb']];
const $=s=>document.querySelector(s),pic=$('#picture'),overlay=$('#grid'),stage=$('#stage'),ctx=pic.getContext('2d');
let selected=1,pixel=180,encoded=new Uint32Array(W*H);
function encode(r,g,b,m){if(m[3]==='gray')return Math.round((.299*r+.587*g+.114*b)/255*(m[2]-1));return m[1]===3?((r>=128?4:0)|(g>=128?2:0)|(b>=128?1:0)):((r<<16)|(g<<8)|b)}
function decode(v,m){if(m[3]==='gray'){const q=Math.round(v*255/(m[2]-1));return [q,q,q]}return m[1]===3?[(v&4)?255:0,(v&2)?255:0,(v&1)?255:0]:[(v>>16)&255,(v>>8)&255,v&255]}
const cssColor=c=>'rgb('+c.join(',')+')',fmt=n=>n.toLocaleString('it-IT'),binary=(v,n)=>v.toString(2).padStart(n,'0');
function grid(){let {width,height}=stage.getBoundingClientRect();const d=Math.min(devicePixelRatio||1,2);overlay.width=Math.max(1,Math.round(width*d));overlay.height=Math.max(1,Math.round(height*d));const g=overlay.getContext('2d'),sx=overlay.width/W,sy=overlay.height/H;g.strokeStyle='rgba(21,51,59,.20)';g.lineWidth=.65*d;g.beginPath();for(let x=1;x<W;x++){g.moveTo(x*sx,0);g.lineTo(x*sx,overlay.height)}for(let y=1;y<H;y++){g.moveTo(0,y*sy);g.lineTo(overlay.width,y*sy)}g.stroke();const x=pixel%W*sx,y=Math.floor(pixel/W)*sy;g.strokeStyle='#fff';g.lineWidth=3*d;g.strokeRect(x,y,sx,sy);g.strokeStyle='#e63446';g.lineWidth=1.5*d;g.strokeRect(x,y,sx,sy)}
function palette(m){const el=$('#palette');el.replaceChildren();if(m[2]<=16){for(let i=0;i<m[2];i++){const sw=document.createElement('span');sw.style.background=cssColor(decode(i,m));sw.title=binary(i,m[1]);el.append(sw)}}else if(m[3]==='gray'){const sw=document.createElement('span');sw.style.background='linear-gradient(to right,#000,#fff)';el.append(sw)}else{for(const col of ['#ff0000','#00ff00','#0000ff']){const sw=document.createElement('span');sw.style.background='linear-gradient(to right,#000,'+col+')';el.append(sw)}}el.setAttribute('aria-label',fmt(m[2])+' valori possibili')}
function inspect(){const m=modes[selected],v=encoded[pixel],c=decode(v,m);$('#swatch').style.background=cssColor(c);$('#position').textContent='Pixel '+(pixel%W+1)+', '+(Math.floor(pixel/W)+1);const el=$('#bits');el.replaceChildren();let groups=m[1]===24?[['R',binary(c[0],8)],['G',binary(c[1],8)],['B',binary(c[2],8)]]:[['',binary(v,m[1])]];for(const [label,str] of groups){const group=document.createElement('span');group.className='bitgroup';if(label){const tag=document.createElement('b');tag.className='channel '+label.toLowerCase();tag.textContent=label;group.append(tag)}const code=document.createElement('code');code.textContent=str;group.append(code);el.append(group)}el.setAttribute('aria-label','Codice binario '+groups.map(g=>g.join(' ')).join(', '));grid()}
function select(i){selected=i;const m=modes[i],data=ctx.createImageData(W,H);for(let p=0;p<W*H;p++){let k=p*4;const v=encode(original[k],original[k+1],original[k+2],m);encoded[p]=v;const c=decode(v,m);data.data.set([...c,255],k)}ctx.putImageData(data,0,0);Array.from($('#options').children).forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));$('#exponent').textContent=m[1];$('#values').textContent=fmt(m[2]);$('#unit').textContent=m[3]==='gray'?'livelli':'colori';palette(m);inspect()}
modes.forEach((m,i)=>{const b=document.createElement('button');b.type='button';b.innerHTML='<span>'+m[0]+'<small>'+fmt(m[2])+' valori</small></span><strong>'+m[1]+' bit</strong>';b.addEventListener('click',()=>select(i));$('#options').append(b)});
stage.addEventListener('pointerdown',e=>{const r=stage.getBoundingClientRect();pixel=Math.max(0,Math.min(H-1,Math.floor((e.clientY-r.top)*H/r.height)))*W+Math.max(0,Math.min(W-1,Math.floor((e.clientX-r.left)*W/r.width)));inspect()});
stage.addEventListener('keydown',e=>{const k={ArrowLeft:-1,ArrowRight:1,ArrowUp:-W,ArrowDown:W}[e.key];if(k===undefined)return;e.preventDefault();pixel=Math.max(0,Math.min(W*H-1,pixel+k));inspect()});new ResizeObserver(grid).observe(stage);select(selected);