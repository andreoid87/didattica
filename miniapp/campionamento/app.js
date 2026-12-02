'use strict';
const $=id=>document.getElementById(id);
const rates=[1000,2000,4000,8000,16000,22050,44100], W=.01, RUN=6000, REF=44100;
const fmt=(n,d=0)=>n.toLocaleString('it-IT',{minimumFractionDigits:d,maximumFractionDigits:d});
const signed=(n,d=4)=>{const a=Number(n.toFixed(d));return (a>0?'+':a<0?'−':'')+fmt(Math.abs(a),d);};
const AudioCtx=window.AudioContext||window.webkitAudioContext, OfflineCtx=window.OfflineAudioContext||window.webkitOfflineAudioContext;
let rate=rates[2], mode='simple', voice=null, offset=0, elapsed=RUN, running=false, raf=0, last=0, count=0, ctx=null, playing=null, loadToken=0;
const SYNTH='SUQzBAAAAAAAIlRTU0UAAAAOAAADTGF2ZjYxLjcuMTAzAAAAAAAAAAAAAAD/8yjEAAAAA0gAAAAAGQYYE58EHfKU/ro/y///+H1OOF5QE/9Cw+oMSjhOEgsFYkAotFgqFIoFAA8PZ4T36xMpL5Ysf6bU/2T/8yjEOwd4AagxQxAAMT6NmK56f0bS1XT/bnv8//9wWAMFgkCIEgov5jn//iQwSCsJyIoAMBMRBIKbdqW//8HhYaA8LOPjcHD/8yjEWBf66u5fizgCQgHigJLGY1XYe3b//6tNQAeJls3I0u7ok86for2aNURtr2adT89b/j90cWuyKgwWQl5xr3ndA3g0K7n/8yjEMxUZkwpfylgCYGBMNEXSvTESeTD6LE9RcBo9z9X+SFTp15HSAiKv9fqzqpbLLbbGCGvqBcI1pKIqvy+B9o/Sk/JAWPz/8yjEGRHQ+vZYZhLKh+ueD8aaTPa/RCsBr63RGw0AgNp5dyHbZQBDKzPiTqGJkAIGJqECv6CIUJ//5Go38ONHj4awjOoIhKP/8yjEDA9g5tzIO9Ks6z8sdvROOUyQJrC0OQnrLMhi1aU06ZRVUThg2QGRMhTtZo9//5oDAIIi3/afOHBjlqo/2AQwAF9Qf3L/8yjECQ8A0uWMAhIAAk3ljPmpkGWvBPFDZKgAQFR0gEgGorkTXXZYVCohbID7cgn///HFTAha/+sMCI4FXgOS+moA0J4BgwD/8yjECA7Z9vmcEYSTwB5xKRNgnMAtYEaygH3C860cpLXrTDtUarfQpf////0dCDqopAwX//VndRTgwTR+9pDUtQoW0ApQAOL/8yjEBw4x5un+EYSQaC0US0DaKWVeQCaxoCSJobBqM7MF45gpWflb//////7OY6IZrpT6K6mZSYaSQ28lDqFnRAvwVgGTuk//8yjECQ3AxuGcCkQa6cLD77R5yj9RCXpE2qKpiwgqDNuqlbwEOsq44Us/1EyAoVbxwbKihUJO+oqLGF8AAEkCqAB/TFKN6dP/8yjEDQ4JvtXXSTgACgobmD80z5uy+Wtlit4hPPLjRBzShn//////+0oyuQMHNXpq6ntK/+Xni6rDzsGYGE5ATDY5pMb6cO//8yjEDw/5itQBj1ABPYngXIXYXIFgvBsDcZCeCgG8+BWC4NgcFUu3/////+eS+jEHohATu6Fhn9ZbfhwBEYawpYYcIaVYyQD/8yjECg/B0tABjFABHxHUFkHgLBoFyg+FYG0QY9BaBrCMdjIVCSF6IUl//////0KH+iEfzjUQ9yZuabmomaaiERdrb4Mn8ZH/8yjEBg4pjrgBj2gAZ/G7+JGFBISZn4bA4gWkOSOgw3CGCGI9IT4eX//////6RJD/6i8j/JqNz6DFBUFAV/iiTttAAeZme1X/8yjECApoedAfxhAAMcSp5mckiiwMFJGgEUFAToiDpYOlTu4O8r9f4ieJf/54tUxBTUVVVUxBTUUzLjEwMFVVVVVVVVVVVVX/8yjEGQAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVX/8yjEVAAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVX/8yjEjwAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVX/8yjExAAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVX/8yjExAAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVX/8yjExAAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVX/8yjExAAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVX/8yjExAAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/8yjExAAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/8yjExAAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/8yjExAAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVU=';
if(window.parent!==window){document.documentElement.classList.add('embedded');addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();window.parent.postMessage({type:'accortic-miniapp-close-v1'},'*');}});}
function error(msg){$('error').hidden=!msg;$('error').textContent=msg;}
function valueAt(t){if(mode==='simple')return .8*Math.sin(2*Math.PI*440*t);if(!voice)return 0;const p=Math.max(0,Math.min(voice.length-1,t*REF)),i=Math.floor(p),f=p-i;return voice[i]*(1-f)+voice[Math.min(i+1,voice.length-1)]*f;}
function duration(){return mode==='simple'?.65:(voice?voice.length/REF:.65);}
function limit(){return Math.ceil(rate*W);}
function getCanvas(id){const c=$(id),r=c.getBoundingClientRect();if(!r.width||!r.height)return null;const d=Math.min(devicePixelRatio||1,2),w=r.width,h=r.height;if(c.width!==Math.round(w*d)||c.height!==Math.round(h*d)){c.width=Math.round(w*d);c.height=Math.round(h*d);}const g=c.getContext('2d');g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,w,h);return {g,w,h};}
function graph(){const c=getCanvas('graph');if(!c)return;const {g,w,h}=c,L=46,R=w-12,T=16,B=h-30, mid=(T+B)/2,scale=(B-T)/2;const X=t=>L+t/W*(R-L),Y=v=>mid-v*scale;
g.font='12px Arial';g.fillStyle='#506776';g.textAlign='left';g.textBaseline='top';g.fillText('mm',4,0);g.lineWidth=1;g.textAlign='right';g.textBaseline='middle';
for(const v of [-1,-.5,0,.5,1]){g.strokeStyle=v===0?'#9eb9be':'#e0e9e9';g.beginPath();g.moveTo(L,Y(v));g.lineTo(R,Y(v));g.stroke();g.fillStyle='#506776';g.fillText(v===0?'0':signed(v,1),L-6,Y(v));}
g.textAlign='center';g.textBaseline='top';for(let i=0;i<=5;i++){const x=X(W*i/5);g.strokeStyle='#e0e9e9';g.beginPath();g.moveTo(x,T);g.lineTo(x,B);g.stroke();g.fillStyle='#506776';g.fillText(fmt(i*2,0),x,B+7);}g.textAlign='right';g.fillText('ms',R,B+18);
if($('showOriginal').checked){g.strokeStyle='#007b8d';g.lineWidth=2;g.beginPath();const steps=Math.max(400,Math.ceil(R-L)*2);for(let i=0;i<=steps;i++){const t=i/steps*W;const x=X(t),y=Y(valueAt(offset+t));if(i===0)g.moveTo(x,y);else g.lineTo(x,y);}g.stroke();}
if($('showSamples').checked){g.strokeStyle='#c73737';g.fillStyle='#c73737';g.lineWidth=1;for(let i=0;i<count;i++){const t=i/rate,x=X(t),y=Y(valueAt(offset+t));g.beginPath();g.moveTo(x,mid);g.lineTo(x,y);g.stroke();if(limit()<170){g.beginPath();g.arc(x,y,Math.max(1.7,Math.min(4,(R-L)/limit()/4)),0,Math.PI*2);g.fill();}}}
if($('showRebuilt').checked&&count>1){g.strokeStyle='#285bb0';g.lineWidth=2.5;g.setLineDash([6,3]);g.beginPath();for(let i=0;i<count;i++){const t=i/rate,x=X(t),y=Y(valueAt(offset+t));if(i===0)g.moveTo(x,y);else g.lineTo(x,y);}g.stroke();g.setLineDash([]);}
if(elapsed<RUN){const x=X(elapsed/RUN*W);g.strokeStyle='#15333b';g.lineWidth=2;g.setLineDash([5,4]);g.beginPath();g.moveTo(x,T);g.lineTo(x,B);g.stroke();g.setLineDash([]);}
$('graph').setAttribute('aria-label',($('showOriginal').checked?'Originale visibile. ':'')+($('showRebuilt').checked?'Interpolazione lineare visibile. ':'')+($('showSamples').checked?'Astine dei campioni visibili. ':'Astine dei campioni nascoste. ')+count+' campioni acquisiti su '+limit()+' in 10 millisecondi, frequenza '+rate+' hertz');}
function overview(){const c=getCanvas('overview');if(!c||!voice)return;const{g,w,h}=c;g.fillStyle='#e6f4f3';g.fillRect(0,0,w,h);g.strokeStyle='#007b8d';g.beginPath();for(let x=0;x<w;x++){let peak=0;const a=Math.floor(x/w*voice.length),b=Math.max(a+1,Math.floor((x+1)/w*voice.length));for(let i=a;i<b&&i<voice.length;i++)peak=Math.max(peak,Math.abs(voice[i]));g.moveTo(x,h/2-peak*h/2);g.lineTo(x,h/2+peak*h/2);}g.stroke();g.fillStyle='#c7373755';g.fillRect(offset/duration()*w,0,Math.max(3,W/duration()*w),h);}
function drawMembrane(){const t=elapsed>=RUN?(count>0?(count-1)/rate:0):elapsed/RUN*W;const v=valueAt(offset+t);const x=81+v*25; $('membrane').setAttribute('d','M81 8Q'+(81+v*50)+' 38 81 68');$('displacement').setAttribute('x2',String(x));$('membranePoint').setAttribute('cx',String(x));$('membraneSvg').setAttribute('aria-label','Membrana: spostamento '+signed(v)+' millimetri rispetto all’equilibrio');}
function updateRows(n){const tbody=$('rows');if(n<count)tbody.replaceChildren();let start=tbody.children.length;const frag=document.createDocumentFragment();for(let i=start;i<n;i++){const row=document.createElement('tr');for(const v of [fmt(i/rate*1000,3),signed(valueAt(offset+i/rate))]){const td=document.createElement('td');td.textContent=v;row.append(td);}frag.append(row);}tbody.append(frag);count=n;$('empty').hidden=n>0;$('count').textContent=n+' / '+limit();if(running||elapsed>=RUN&&n===limit()&&start>0)$('scroll').scrollTop=$('scroll').scrollHeight;}
function refresh(){const n=elapsed>=RUN?limit():Math.min(limit(),Math.floor(elapsed/RUN*W*rate)+1);updateRows(elapsed===0?0:n);graph();drawMembrane();$('status').textContent=running?'Acquisizione…':elapsed>=RUN?'Completata':elapsed>0?'In pausa':'Pronto';$('play').textContent=running?'Pausa':elapsed>0&&elapsed<RUN?'Continua':'Avvia acquisizione';}
function pause(){running=false;cancelAnimationFrame(raf);}
function tick(now){if(!running)return;elapsed=Math.min(RUN,elapsed+Math.max(0,now-last));last=now;if(elapsed>=RUN)running=false;refresh();if(running)raf=requestAnimationFrame(tick);}
function preview(){pause();elapsed=RUN;count=0;$('rows').replaceChildren();refresh();$('scroll').scrollTop=0;overview();}
function setRate(){rate=rates[Number($('rate').value)];$('hz').textContent=fmt(rate)+' Hz';$('period').textContent=fmt(1000/rate,rate>10000?3:2)+' ms';const was=running;preview();if(was)start();}
function start(){if(elapsed>=RUN){elapsed=0;count=0;$('rows').replaceChildren();}running=true;last=performance.now();refresh();raf=requestAnimationFrame(tick);}
$('play').onclick=()=>{if(running){pause();refresh();}else start();};
$('reset').onclick=()=>{pause();elapsed=0;count=0;$('rows').replaceChildren();refresh();};
$('rate').oninput=setRate;
$('showOriginal').onchange=graph;$('showRebuilt').onchange=graph;$('showSamples').onchange=graph;
function setOffset(){offset=mode==='real'?Math.max(0,duration()-W)*Number($('position').value)/1000:0;$('positionText').textContent=fmt(offset*1000,1)+' ms';preview();}
function decode(bytes){if(!OfflineCtx)throw Error('Decodifica audio non disponibile');return new OfflineCtx(1,1,REF).decodeAudioData(bytes);}
// Trim leading/trailing silence with 5 ms RMS blocks, retaining 20 ms margins.
// Keep the full audible utterance, including quiet consonants and internal pauses.
function trimVoice(data){
  const block=Math.round(REF*.005), pad=Math.round(REF*.02);
  let maxPower=0;const powers=[];
  for(let i=0;i<data.length;i+=block){
    let p=0;const end=Math.min(data.length,i+block);
    for(let j=i;j<end;j++)p+=data[j]*data[j];
    p/=end-i;powers.push(p);maxPower=Math.max(maxPower,p);
  }
  if(maxPower<1e-10)return data;
  const threshold=maxPower*.0004;
  let first=powers.findIndex(p=>p>=threshold),last=powers.length-1;
  while(last>first&&powers[last]<threshold)last--;
  return data.slice(Math.max(0,first*block-pad),Math.min(data.length,(last+1)*block+pad));
}
function strongestWindow(data){
  const window=Math.round(REF*W),step=Math.max(1,Math.floor(window/4));
  let best=0,bestPower=-1;
  for(let i=0;i+window<=data.length;i+=step){let p=0;for(let j=i;j<i+window;j++)p+=data[j]*data[j];if(p>bestPower){best=i;bestPower=p;}}
  return best;
}
function install(buf,source){
  const len=Math.min(buf.length,REF*3);if(len<REF*W)throw Error('Audio troppo breve');
  const data=new Float32Array(len);
  for(let ch=0;ch<buf.numberOfChannels;ch++){const samples=buf.getChannelData(ch);for(let i=0;i<len;i++)data[i]+=samples[i]/buf.numberOfChannels;}
  const cropped=trimVoice(data);voice=cropped.length>=REF*W?cropped:data;
  let peak=0;for(const x of voice)peak=Math.max(peak,Math.abs(x));
  if(peak>.0001)for(let i=0;i<voice.length;i++)voice[i]*=.9/peak;
  $('source').textContent=source;
  $('position').value=String(Math.round(strongestWindow(voice)/Math.max(1,voice.length-Math.round(REF*W))*1000));
  if(mode==='real')setOffset();
}
async function choose(which){stopAudio();mode=which;$('simple').setAttribute('aria-pressed',String(which==='simple'));$('real').setAttribute('aria-pressed',String(which==='real'));$('positionBox').hidden=which==='simple';error('');if(which==='real'&&!voice){const token=++loadToken;try{const bytes=Uint8Array.from(atob(SYNTH),x=>x.charCodeAt(0)).buffer;const buf=await decode(bytes);if(token!==loadToken)return;install(buf,'«Ciao» · voce sintetica');}catch(e){if(token!==loadToken)return;error('Voce dimostrativa non disponibile. Carica un file audio reale.');}}setOffset();}
$('simple').onclick=()=>choose('simple');$('real').onclick=()=>choose('real');$('position').oninput=setOffset;
$('file').onchange=async()=>{const f=$('file').files[0];if(!f)return;const token=++loadToken;try{if(f.size>15*1024*1024)throw Error('Scegli un file sotto 15 MB');const buf=await decode(await f.arrayBuffer());if(token!==loadToken)return;stopAudio();mode='real';$('simple').setAttribute('aria-pressed','false');$('real').setAttribute('aria-pressed','true');$('positionBox').hidden=false;install(buf,'Audio locale');error('');}catch(e){error(e.message||'Audio non leggibile');}finally{$('file').value='';}};
function stopAudio(){if(playing){try{playing.stop();}catch{}playing=null;}}
async function listen(sampled){try{error('');if(mode==='real'&&!voice)throw Error('Carica prima una registrazione.');if(!AudioCtx)throw Error('Riproduzione audio non supportata');if(!ctx)ctx=new AudioCtx();await ctx.resume();stopAudio();const dur=duration(),sr=ctx.sampleRate,n=Math.max(1,Math.floor(dur*sr)),buffer=ctx.createBuffer(1,n,sr),out=buffer.getChannelData(0);const fs=rate;const N=Math.ceil(dur*fs),data=sampled?Float32Array.from({length:N},(_,i)=>valueAt(i/fs)):null;for(let i=0;i<n;i++){const t=i/sr;if(sampled){const p=t*fs,k=Math.min(N-1,Math.floor(p)),a=p-k;out[i]=data[k]*(1-a)+data[Math.min(N-1,k+1)]*a;}else out[i]=valueAt(t);out[i]*=.45*Math.min(1,i/(sr*.005),(n-1-i)/(sr*.008));}const source=ctx.createBufferSource();source.buffer=buffer;source.connect(ctx.destination);playing=source;source.onended=()=>{if(playing===source)playing=null;};source.start();}catch(e){error(e.message||'Riproduzione non disponibile');}}
$('original').onclick=()=>listen(false);$('sampled').onclick=()=>listen(true);$('stop').onclick=stopAudio;
document.addEventListener('visibilitychange',()=>{if(document.hidden){stopAudio();if(running){pause();refresh();}}});
new ResizeObserver(()=>{graph();overview();drawMembrane();}).observe($('graph'));setRate();
