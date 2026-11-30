'use strict';
const $=id=>document.getElementById(id);
const presets=[[16,12,'16 × 12'],[32,24,'32 × 24'],[64,48,'64 × 48'],[4000,3000,'12 MP'],[6000,4000,'24 MP'],[8000,6000,'48 MP'],[8160,6120,'50 MP'],[16320,12240,'200 MP']];
const depths=[1,2,3,4,8,24],colors=['#ffffff','#15333b','#cf4144','#ffce55','#8dbd43','#30788a','#4269b7','#e7be81'];
const pic=$('picture'),grid=$('grid'),frame=$('frame'),ctx=pic.getContext('2d');
const fmt=n=>n.toLocaleString('it-IT',{maximumFractionDigits:2}),hex=v=>v.toString(16).padStart(2,'0');
let selected=0,depth=24,ink='#cf4144',w=16,h=12,data=[],cursor=0,drawing=false,last=-1,keyboard=false;
function quantize(c){if(depth===24)return c;const rgb=[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));if(depth===3)return '#'+rgb.map(v=>v>=128?'ff':'00').join('');const levels=2**depth-1,v=Math.round(Math.round((.299*rgb[0]+.587*rgb[1]+.114*rgb[2])/255*levels)*255/levels);return '#'+hex(v).repeat(3);}
function landscape(x,y){const X=Math.floor(x*16),Y=Math.floor(y*12);return Y>=10?'#8dbd43':Y>=5&&Y<10&&X>=4&&X<=10?(X===7&&Y>=8?'#744b37':'#e7be81'):Y>=2&&Y<=5&&Math.abs(X-7)<=Y-2?'#cf4144':(X-13)**2+(Y-2)**2<=2?'#ffce55':'#dceef0';}
function reset(){data=Array.from({length:w*h},(_,i)=>landscape((i%w+.5)/w,(Math.floor(i/w)+.5)/h));render();}
function render(){for(let i=0;i<data.length;i++){ctx.fillStyle=quantize(data[i]);ctx.fillRect(i%w,Math.floor(i/w),1,1);}drawGrid();}
function drawGrid(){if(selected>=3)return;const r=frame.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);grid.width=Math.max(1,Math.round(r.width*d));grid.height=Math.max(1,Math.round(r.height*d));const g=grid.getContext('2d'),sx=grid.width/w,sy=grid.height/h;if(r.width/w>=3){g.strokeStyle='rgba(21,51,59,.18)';g.lineWidth=.6*d;g.beginPath();for(let x=1;x<w;x++){g.moveTo(x*sx,0);g.lineTo(x*sx,grid.height);}for(let y=1;y<h;y++){g.moveTo(0,y*sy);g.lineTo(grid.width,y*sy);}g.stroke();}if(keyboard){g.strokeStyle='#e63446';g.lineWidth=2*d;g.strokeRect(cursor%w*sx,Math.floor(cursor/w)*sy,sx,sy);}}
const photoCanvas=$('photo'),photoContext=photoCanvas.getContext('2d',{willReadFrequently:true}),photoImage=new Image();
let photoReady=false,photoError=false;
photoImage.onload=()=>{photoReady=true;if(selected>=3)renderPhoto();};
photoImage.onerror=()=>{photoError=true;if(selected>=3)renderPhoto();};
photoImage.src=PHOTO_SOURCE;
function renderPhoto(){
  if(selected<3)return;
  const [W,H]=presets[selected],ratio=W/H;
  frame.style.setProperty('--ratio',ratio);
  $('sample').textContent=fmt(W)+' × '+fmt(H)+' · anteprima ridotta';
  if(!photoReady){$('sample').textContent=photoError?'Fotografia non disponibile':'Caricamento fotografia…';return;}
  const pw=450,ph=Math.round(pw/ratio);photoCanvas.width=pw;photoCanvas.height=ph;
  const iw=photoImage.naturalWidth,ih=photoImage.naturalHeight,sw=Math.min(iw,ih*ratio),sh=sw/ratio;
  photoContext.drawImage(photoImage,(iw-sw)/2,(ih-sh)/2,sw,sh,0,0,pw,ph);
  if(depth===24)return;
  const img=photoContext.getImageData(0,0,pw,ph),pixels=img.data;
  const levels=2**depth-1;
  for(let k=0;k<pixels.length;k+=4){
    if(depth===3){for(let j=0;j<3;j++)pixels[k+j]=pixels[k+j]>=128?255:0;}
    else{const l=.299*pixels[k]+.587*pixels[k+1]+.114*pixels[k+2];const q=Math.round(Math.round(l/255*levels)*255/levels);pixels[k]=pixels[k+1]=pixels[k+2]=q;}
  }
  photoContext.putImageData(img,0,0);
}
function choose(i){
  const [W,H]=presets[i],isPhoto=i>=3;selected=i;drawing=false;last=-1;keyboard=false;
  $('image-heading').textContent=isPhoto?'FOTOGRAFIA DI ESEMPIO':'DISEGNA I TUOI PIXEL';
  for(const id of ['reset','clear','picture','grid'])$(id).hidden=isPhoto;
  photoCanvas.hidden=!isPhoto;
  if(isPhoto){renderPhoto();}
  else{
    const prev=data,ow=w,oh=h;w=W;h=H;pic.width=w;pic.height=h;
    frame.style.setProperty('--ratio',w/h);cursor=0;
    data=prev.length?Array.from({length:w*h},(_,j)=>prev[Math.min(oh-1,Math.floor((Math.floor(j/w)+.5)*oh/h))*ow+Math.min(ow-1,Math.floor((j%w+.5)*ow/w))]):Array.from({length:w*h},(_,j)=>landscape((j%w+.5)/w,(Math.floor(j/w)+.5)/h));
    $('sample').textContent=w+' × '+h+' pixel';render();
  }
  document.querySelectorAll('[data-res]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.res)===i)));
  palette();calculate();
}
function palette(){
  const isPhoto=selected>=3,continuous=depth>4,el=$('palette');
  el.replaceChildren();
  if(continuous){
    const band=document.createElement('span');band.className='palette-band '+(depth===8?'gray-band':'rgb-band');
    band.setAttribute('role','img');band.setAttribute('aria-label',fmt(2**depth)+' valori discreti, rappresentazione indicativa');el.append(band);
  }else{
    const p=depth===3?Array.from({length:8},(_,i)=>'#'+[4,2,1].map(k=>i&k?'ff':'00').join('')):Array.from({length:2**depth},(_,i)=>'#'+hex(Math.round(i*255/(2**depth-1))).repeat(3));
    for(const c of p){
      const b=document.createElement(isPhoto?'span':'button');
      b.dataset.color=c;b.style.setProperty('--swatch',c);b.title=c;b.setAttribute('aria-label','Colore '+c);
      if(!isPhoto){b.type='button';b.addEventListener('click',()=>setInk(c));}
      el.append(b);
    }
  }
  $('customWrap').hidden=isPhoto||depth!==24;$('grayWrap').hidden=isPhoto||depth!==8;$('palette-note').hidden=!continuous;
  if(!isPhoto)setInk(quantize(ink));
}
function setInk(c){ink=quantize(c);$('custom').value=ink;document.querySelectorAll('[data-color]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.color.toLowerCase()===ink.toLowerCase())));}
function calculate(){const [W,H]=presets[selected],bits=W*H*depth,bytes=Math.ceil(bits/8);$('colors').textContent=depth+' bit/pixel · '+fmt(2**depth)+(depth===3||depth===24?' colori':' livelli di grigio');$('pixels').textContent=fmt(W*H)+' pixel totali';$('bits').textContent=fmt(bits)+' bit';$('bytes').textContent=bytes>=1e6?fmt(bytes/1e6)+' MB':bytes>=1e3?fmt(bytes/1e3)+' kB':fmt(bytes)+' byte';$('formula').textContent=fmt(W)+' × '+fmt(H)+' × '+depth+' = '+fmt(bits)+' bit = '+fmt(bytes)+' byte';$('comparison').innerHTML=selected>=3?'A 24 bit/pixel:<br><b>'+fmt(W*H*3/1e6)+' MB non compressi</b>':'Una foto da 48 MP, a 24 bit:<br><b>144 MB non compressi</b>';}
function paint(i){data[i]=ink;ctx.fillStyle=ink;ctx.fillRect(i%w,Math.floor(i/w),1,1);}
function index(e){const r=pic.getBoundingClientRect();return Math.max(0,Math.min(h-1,Math.floor((e.clientY-r.top)*h/r.height)))*w+Math.max(0,Math.min(w-1,Math.floor((e.clientX-r.left)*w/r.width)));}
function stroke(from,to){const x=from%w,y=Math.floor(from/w),xx=to%w,yy=Math.floor(to/w),n=Math.max(Math.abs(xx-x),Math.abs(yy-y),1);for(let i=0;i<=n;i++)paint(Math.round(y+(yy-y)*i/n)*w+Math.round(x+(xx-x)*i/n));}
pic.addEventListener('pointerdown',e=>{if(selected>=3)return;e.preventDefault();keyboard=false;drawing=true;last=index(e);pic.setPointerCapture(e.pointerId);paint(last);drawGrid();});pic.addEventListener('pointermove',e=>{if(!drawing)return;const i=index(e);stroke(last,i);last=i;});for(const name of ['pointerup','pointercancel','lostpointercapture'])pic.addEventListener(name,()=>{drawing=false;last=-1;});pic.addEventListener('keydown',e=>{const x=cursor%w,y=Math.floor(cursor/w);const k=e.key;if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown',' ','Enter'].includes(k))return;e.preventDefault();keyboard=true;if(k===' '||k==='Enter')paint(cursor);else cursor=Math.max(0,Math.min(h-1,y+(k==='ArrowDown'?1:k==='ArrowUp'?-1:0)))*w+Math.max(0,Math.min(w-1,x+(k==='ArrowRight'?1:k==='ArrowLeft'?-1:0)));drawGrid();});
presets.forEach(([W,H,label],i)=>{const b=document.createElement('button');b.type='button';b.dataset.res=i;b.innerHTML='<b>'+label+'</b><small>'+(i<3?fmt(W*H)+' px':W+' × '+H)+'</small>';$ (i<3?'small':'phone').append(b);b.addEventListener('click',()=>choose(i));});
depths.forEach(d=>{const b=document.createElement('button');b.type='button';b.textContent=d;b.setAttribute('aria-label',d+' bit per pixel');b.setAttribute('aria-pressed',String(d===depth));b.addEventListener('click',()=>{depth=d;Array.from($('depth').children).forEach(n=>n.setAttribute('aria-pressed',String(n===b)));palette();if(selected>=3)renderPhoto();else render();calculate();});$('depth').append(b);});
$('reset').addEventListener('click',reset);$('clear').addEventListener('click',()=>{data=Array(w*h).fill('#ffffff');render();});$('custom').addEventListener('input',e=>setInk(e.target.value));$('gray').addEventListener('input',e=>setInk('#'+hex(Number(e.target.value)).repeat(3)));new ResizeObserver(drawGrid).observe(frame);if(window.parent!==window)addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();window.parent.postMessage({type:'accortic-miniapp-close-v1'},'*');}});choose(0);