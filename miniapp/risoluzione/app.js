'use strict';
const resolutions=[[8,6],[16,12],[32,24],[64,48],[128,96],[256,192]];
const canvas=document.querySelector('#picture'), overlay=document.querySelector('#grid'), stage=document.querySelector('#stage'), options=document.querySelector('#options'), toggle=document.querySelector('#show-grid');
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
let selected=1;
function drawGrid(){const {width,height}=stage.getBoundingClientRect();const dpr=Math.min(devicePixelRatio||1,2);overlay.width=Math.max(1,Math.round(width*dpr));overlay.height=Math.max(1,Math.round(height*dpr));const g=overlay.getContext('2d');const [w,h]=resolutions[selected];const step=width/w;const visible=toggle.checked&&step>=2;document.querySelector('#grid-note').textContent=toggle.checked&&!visible?'Griglia troppo fitta a questa scala':'';if(!visible)return;g.strokeStyle='rgba(21,51,59,'+(step>=12?.23:step>=5?.16:.09)+')';g.lineWidth=Math.max(.65,dpr*.65);g.beginPath();for(let x=1;x<w;x++){let q=x*overlay.width/w;g.moveTo(q,0);g.lineTo(q,overlay.height)}for(let y=1;y<h;y++){let q=y*overlay.height/h;g.moveTo(0,q);g.lineTo(overlay.width,q)}g.stroke()}
function select(i){selected=i;const [w,h]=resolutions[i];canvas.width=w;canvas.height=h;const c=canvas.getContext('2d');c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(source,0,0,w,h);canvas.setAttribute('aria-label','Paesaggio campionato a '+w+' per '+h+' pixel');document.querySelector('#dimensions').textContent=w+' × '+h;document.querySelector('#count').textContent=(w*h).toLocaleString('it-IT')+' pixel';document.querySelector('#width').textContent=w+' pixel in larghezza';document.querySelector('#height').textContent=h+' pixel in altezza';Array.from(options.children).forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));drawGrid()}
resolutions.forEach(([w,h],i)=>{const b=document.createElement('button');b.type='button';b.innerHTML='<strong>'+w+' × '+h+'</strong><small>'+(w*h).toLocaleString('it-IT')+' pixel</small>';b.addEventListener('click',()=>select(i));options.append(b)});toggle.addEventListener('change',drawGrid);new ResizeObserver(drawGrid).observe(stage);select(selected);