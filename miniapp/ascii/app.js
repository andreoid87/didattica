'use strict';
const names='NUL SOH STX ETX EOT ENQ ACK BEL BS HT LF VT FF CR SO SI DLE DC1 DC2 DC3 DC4 NAK SYN ETB CAN EM SUB ESC FS GS RS US'.split(' ');
const label=n=>n<32?names[n]:n===127?'DEL':n===32?'SP':String.fromCharCode(n);
const hex=n=>n.toString(16).toUpperCase().padStart(2,'0');
const binary=n=>n.toString(2).padStart(8,'0');
const valid=n=>Number.isInteger(n)&&n>=0&&n<=127;
const $=id=>document.getElementById(id);
let value=65,showControls=false;
const cells=[],bits=[];
function drawMap(){const map=$('map');map.replaceChildren();cells.length=0;const nums=showControls?[...Array.from({length:32},(_,i)=>i),127]:Array.from({length:95},(_,i)=>32+i);for(const n of nums){const b=document.createElement('button');b.type='button';b.className='cell'+(n<32||n===127?' control':'');const code=document.createElement('small');code.textContent=n;const ch=document.createElement('strong');ch.textContent=label(n);b.append(code,ch);b.setAttribute('aria-label',n+' — '+label(n));b.addEventListener('click',()=>{set(n);openLab();});map.append(b);cells.push([n,b]);}updateMap();}
function updateMap(){for(const [n,b] of cells)b.setAttribute('aria-pressed',String(n===value));$('start').textContent='Esplora '+label(value)+' · '+value+' →';}
function circuit(){const ns='http://www.w3.org/2000/svg';const svg=document.createElementNS(ns,'svg');svg.setAttribute('viewBox','0 0 44 44');svg.setAttribute('aria-hidden','true');for(const [d,cls] of [['M10 12 H3 V32 H16 M34 12 H41 V32 H28',''],['M10 12 L34 12','closed'],['M10 12 L31 2','open']]){const p=document.createElementNS(ns,'path');p.setAttribute('d',d);p.setAttribute('fill','none');p.setAttribute('stroke','currentColor');p.setAttribute('stroke-width','2.3');if(cls)p.setAttribute('class',cls);svg.append(p);}for(const [x,y,r,cls,fill] of [[10,12,2.5,'','currentColor'],[34,12,2.5,'','currentColor'],[22,32,8,'unlit','#c7d0d2'],[22,32,8,'lit','#8dbd20']]){const c=document.createElementNS(ns,'circle');c.setAttribute('cx',x);c.setAttribute('cy',y);c.setAttribute('r',r);c.setAttribute('fill',fill);c.setAttribute('stroke','currentColor');if(cls)c.setAttribute('class',cls);svg.append(c);}return svg;}
for(let p=7;p>=0;p--){const b=document.createElement('button');b.type='button';b.className='bit';const w=document.createElement('span');w.className='weight';w.textContent=2**p;const d=document.createElement('strong');d.className='digit';const s=document.createElement('span');s.className='state';b.append(w,d,circuit(),s);b.disabled=p===7;b.addEventListener('click',()=>set(value^(1<<p)));$('bits').append(b);bits.push({p,b,d,s});}
function render(){for(const [id,v] of [['char',label(value)],['dec',String(value)],['hex',hex(value)]]){const input=$(id);input.value=v;input.removeAttribute('aria-invalid');}for(const {p,b,d,s} of bits){const on=Boolean(value&(1<<p));d.textContent=on?'1':'0';s.textContent=p===7?'fisso':on?'ON':'OFF';b.dataset.on=String(on);b.setAttribute('aria-pressed',String(on));b.setAttribute('aria-label','Bit '+p+', peso '+2**p+', '+(on?'1 acceso':'0 spento')+(p===7?', fisso in ASCII':''));}for(const b of document.querySelectorAll('[data-step]'))b.disabled=Number(b.dataset.step)<0?value===0:value===127;const terms=bits.filter(({p})=>value&(1<<p)).map(({p})=>2**p);$('sum').textContent=(terms.join(' + ')||'0')+' = '+value+'  ·  '+binary(value);$('hint').textContent='Tocca un bit: 0 aperto, 1 chiuso. Primo bit fisso a 0.';$('hint').classList.remove('error');updateMap();}
function set(n){if(valid(n)){value=n;render();}}
function openLab(){$('mapView').hidden=true;$('labView').hidden=false;$('back').focus();}
function openMap(){$('labView').hidden=true;$('mapView').hidden=false;const selected=cells.find(([n])=>n===value);(selected?selected[1]:$('start')).focus();}
function parse(id,raw){if(id==='char'){if(raw.length===1)return raw.charCodeAt(0);const name=raw.trim().toUpperCase();if(name==='SP')return 32;if(name==='DEL')return 127;return names.indexOf(name);}if(id==='dec')return /^\d{1,3}$/.test(raw)?Number(raw):NaN;return /^[\da-f]{1,2}$/i.test(raw)?parseInt(raw,16):NaN;}
for(const id of ['char','dec','hex']){const el=$(id);el.addEventListener('focus',()=>el.select());el.addEventListener('change',()=>{const n=parse(id,el.value);if(valid(n))set(n);else{render();$('hint').textContent='Valore non ASCII: usa un codice da 0 a 127.';$('hint').classList.add('error');}});el.addEventListener('keydown',e=>{if(e.key==='Enter'){el.blur();el.focus();}else if(e.key==='ArrowUp'||e.key==='ArrowDown'){e.preventDefault();set(Math.max(0,Math.min(127,value+(e.key==='ArrowUp'?1:-1))));}});}
for(const b of document.querySelectorAll('[data-step]'))b.addEventListener('click',()=>set(value+Number(b.dataset.step)));
$('controls').addEventListener('click',()=>{showControls=!showControls;$('controls').setAttribute('aria-pressed',String(showControls));$('controls').textContent=showControls?'Caratteri stampabili':'Codici di controllo';drawMap();});
$('start').addEventListener('click',openLab);$('back').addEventListener('click',openMap);$('reset').addEventListener('click',()=>set(65));drawMap();render();
if(window.parent!==window){
  document.documentElement.classList.add('is-embedded');
  document.querySelector('#labView footer').prepend($('back'));
}

if(window.parent!==window){addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();window.parent.postMessage({type:'accortic-miniapp-close-v1'},'*');}});}
