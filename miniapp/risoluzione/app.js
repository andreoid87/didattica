'use strict';
const resolutions=[[8,6],[16,12],[32,24],[64,48],[128,96],[256,192]];
const canvas=document.querySelector('#picture'), overlay=document.querySelector('#grid'), stage=document.querySelector('#stage'), options=document.querySelector('#options'), toggle=document.querySelector('#show-grid');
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

let selected=1;
function drawGrid(){const {width,height}=stage.getBoundingClientRect();const dpr=Math.min(devicePixelRatio||1,2);overlay.width=Math.max(1,Math.round(width*dpr));overlay.height=Math.max(1,Math.round(height*dpr));const g=overlay.getContext('2d');const [w,h]=resolutions[selected];const step=width/w;const visible=toggle.checked&&step>=2;document.querySelector('#grid-note').textContent=toggle.checked&&!visible?'Griglia troppo fitta a questa scala':'';if(!visible)return;g.strokeStyle='rgba(21,51,59,'+(step>=12?.23:step>=5?.16:.09)+')';g.lineWidth=Math.max(.65,dpr*.65);g.beginPath();for(let x=1;x<w;x++){let q=x*overlay.width/w;g.moveTo(q,0);g.lineTo(q,overlay.height)}for(let y=1;y<h;y++){let q=y*overlay.height/h;g.moveTo(0,q);g.lineTo(overlay.width,q)}g.stroke()}
function select(i){selected=i;const [w,h]=resolutions[i];canvas.width=w;canvas.height=h;const c=canvas.getContext('2d');c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(source,0,0,w,h);canvas.setAttribute('aria-label','Paesaggio campionato a '+w+' per '+h+' pixel');document.querySelector('#dimensions').textContent=w+' × '+h;document.querySelector('#count').textContent=(w*h).toLocaleString('it-IT')+' pixel';document.querySelector('#width').textContent=w+' pixel in larghezza';document.querySelector('#height').textContent=h+' pixel in altezza';Array.from(options.children).forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));drawGrid()}
resolutions.forEach(([w,h],i)=>{const b=document.createElement('button');b.type='button';b.innerHTML='<strong>'+w+' × '+h+'</strong><small>'+(w*h).toLocaleString('it-IT')+' pixel</small>';b.addEventListener('click',()=>select(i));options.append(b)});toggle.addEventListener('change',drawGrid);new ResizeObserver(drawGrid).observe(stage);select(selected);