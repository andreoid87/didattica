'use strict';
const source=document.createElement('canvas');source.width=1024;source.height=768;
const p=source.getContext('2d');p.scale(1024,768);
function polygon(points,color){p.fillStyle=color;p.beginPath();points.forEach(([x,y],i)=>i?p.lineTo(x,y):p.moveTo(x,y));p.closePath();p.fill()}
function circle(x,y,r,color){p.fillStyle=color;p.beginPath();p.ellipse(x,y,r,r*4/3,0,0,Math.PI*2);p.fill()}
function rect(x,y,w,h,color){p.fillStyle=color;p.fillRect(x,y,w,h)}
const sky=p.createLinearGradient(0,0,0,.8);sky.addColorStop(0,'#83bedc');sky.addColorStop(1,'#e1f1ed');rect(0,0,1,1,sky);
circle(.77,.19,.076,'#f6ce55');
for(const [x,y] of [[.13,.19],[.42,.12]]){circle(x,y,.045,'#f7faf4');circle(x+.035,y-.016,.055,'#f7faf4');circle(x+.08,y,.036,'#f7faf4')}
polygon([[0,.64],[.18,.40],[.30,.53],[.58,.29],[.86,.60],[1,.48],[1,1],[0,1]],'#9bb4a8');
polygon([[.41,.46],[.58,.29],[.72,.45],[.62,.40],[.58,.43],[.54,.38]],'#e9efe9');
polygon([[0,.76],[.21,.57],[.40,.73],[.72,.53],[1,.74],[1,1],[0,1]],'#789a86');
polygon([[0,.75],[.19,.71],[.39,.76],[.64,.70],[.85,.76],[1,.73],[1,1],[0,1]],'#6b9d43');
polygon([[.28,.78],[.32,.78],[.67,1],[.48,1]],'#d6bf8e');
rect(.16,.57,.23,.25,'#f1dcc0');polygon([[.125,.58],[.275,.40],[.425,.58]],'#bb5144');rect(.255,.68,.06,.14,'#744b37');rect(.185,.63,.054,.071,'#8dc7d7');rect(.325,.63,.037,.071,'#8dc7d7');
for(const x of [.212,.344])rect(x,.63,.004,.071,'#f4ebdf');
rect(.185,.664,.054,.004,'#f4ebdf');rect(.325,.664,.037,.004,'#f4ebdf');
for(const [x,y,s] of [[.08,.82,.16],[.83,.80,.20],[.92,.82,.15],[.70,.73,.11]]){rect(x-.007,y-.03,.014,.085,'#73573d');polygon([[x,y-s],[x-s*.31,y],[x+s*.31,y]],'#376b52');polygon([[x,y-s*.72],[x-s*.36,y+.025],[x+s*.36,y+.025]],'#407b53')}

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