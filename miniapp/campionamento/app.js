'use strict';
const $=id=>document.getElementById(id);
let rate=2000,bits=4;
const span=.004,frequency=750,rates=[1000,2000,4000,8000,16000,44100],depths=[2,3,4,8,16];
const fmt=n=>Math.round(n).toLocaleString('it-IT',{useGrouping:'always'});
function initOptions(id,options,label,update){const group=$(id);for(const n of options){const b=document.createElement('button');b.type='button';b.textContent=label(n);b.dataset.value=n;b.addEventListener('click',()=>{update(n);draw();});group.append(b);}}
function signal(t){return .82*Math.sin(2*Math.PI*frequency*t+.35);}
function draw(){
 const plot=$('plot'),rect=plot.getBoundingClientRect();const W=Math.max(300,rect.width),H=Math.max(100,rect.height);plot.setAttribute('viewBox','0 0 '+W+' '+H);
 const L=bits===16?50:34,R=W-9,T=10,B=H-29,Z=(T+B)/2,M=2**(bits-1),count=Math.ceil(rate*span-1e-10);
 const x=t=>L+t/span*(R-L),y=v=>Z-v/M*(B-T)/2;
 const q=t=>Math.max(-M,Math.min(M-1,Math.round(signal(t)*M)));
 const idx=Math.min(+$('sample').value,count-1);$('sample').max=count-1;$('sample').value=idx;
 const tx=x(idx/rate),val=q(idx/rate);
 let s='';const step=bits<=4?1:M/8;
 for(let v=-M;v<M;v+=step){if(v!==0)s+='<line x1="'+L+'" x2="'+R+'" y1="'+y(v)+'" y2="'+y(v)+'" stroke="#d7e5e6" stroke-width=".8"/>';}
 for(const v of [M-1,0,-M])s+='<text x="'+(L-5)+'" y="'+(y(v)+4)+'" text-anchor="end" font-size="11" fill="#50686d">'+fmt(v)+'</text>';
 s+='<path d="M'+L+' '+T+'V'+B+' M'+L+' '+Z+'H'+R+'" stroke="#50686d" stroke-width="1.5" fill="none"/>';
 let original='',digital='';for(let i=0;i<=700;i++){const t=span*i/700;original+=(i?'L':'M')+x(t)+' '+y(signal(t)*M)+' ';}
 for(let i=0;i<count;i++){const t=i/rate;digital+=(i?'L':'M')+x(t)+' '+y(q(t))+' ';}
 if($('original').checked)s+='<path d="'+original+'" fill="none" stroke="#a4bdc4" stroke-width="2.8"/>';
 if($('digital').checked){s+='<path d="'+digital+'" fill="none" stroke="#30788a" stroke-width="2.3" stroke-linejoin="round"/>';for(let i=0;i<count;i++)s+='<circle cx="'+x(i/rate)+'" cy="'+y(q(i/rate))+'" r="'+(count>100?1.5:count>32?2.3:3.8)+'" fill="#30788a"/>';}
 s+='<line x1="'+tx+'" x2="'+tx+'" y1="'+T+'" y2="'+(B+4)+'" stroke="#cf4144" stroke-width="1.7"/>';
 if($('original').checked)s+='<circle cx="'+tx+'" cy="'+y(signal(idx/rate)*M)+'" r="4" fill="white" stroke="#cf4144" stroke-width="1.4"/>';
 if($('digital').checked)s+='<circle cx="'+tx+'" cy="'+y(val)+'" r="5" fill="#cf4144" stroke="white" stroke-width="1.3"/>';
 const boxW=bits===16?94:78,bx=Math.max(2,Math.min(W-boxW-2,tx-boxW/2));s+='<rect x="'+bx+'" y="'+(B+5)+'" width="'+boxW+'" height="22" rx="4" fill="#cf4144"/><text x="'+(bx+boxW/2)+'" y="'+(B+20)+'" font-size="12" font-weight="700" fill="white" text-anchor="middle">Y = '+fmt(val)+'</text>';
 plot.innerHTML=s;plot.setAttribute('aria-label','Sinusoide di 750 Hz. Campione '+(idx+1)+' di '+count+', valore quantizzato '+val);
 $('levels').textContent=fmt(M*2)+' livelli';$('selected').textContent=(idx+1)+' / '+count;$('rateVal').textContent=fmt(rate);$('bitVal').textContent=bits;
 const total=rate*bits*(+$('duration').value);$('totalBits').textContent=fmt(total);$('totalBytes').textContent=fmt(Math.ceil(total/8));
 for(const id of ['totalBits','totalBytes'])$(id).classList.toggle('long',$(id).textContent.length>=10);
 for(const [id,value] of [['rates',rate],['depths',bits]])for(const b of $(id).children)b.setAttribute('aria-pressed',String(+b.dataset.value===value));
}
initOptions('rates',rates,n=>fmt(n)+' Hz',n=>{rate=n});initOptions('depths',depths,n=>n+' bit',n=>{bits=n});
$('sample').addEventListener('input',draw);for(const id of ['duration','original','digital'])$(id).addEventListener('change',draw);
$('plot').addEventListener('pointerdown',e=>{const r=$('plot').getBoundingClientRect(),L=bits===16?50:34,R=r.width-9,t=Math.max(0,Math.min(span,(e.clientX-r.left-L)/(R-L)*span));$('sample').value=Math.min(+$('sample').max,Math.round(t*rate));draw();});
new ResizeObserver(draw).observe($('plot'));window.addEventListener('keydown',e=>{if(e.key==='Escape'&&parent!==window){e.preventDefault();parent.postMessage({type:'accortic-miniapp-close-v1'},'*');}});draw();