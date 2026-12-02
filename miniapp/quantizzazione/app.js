'use strict';
const $=id=>document.getElementById(id);
const REF=44100, RATE=4000, W=.01, N=40;
const fmt=(n,d=0)=>n.toLocaleString('it-IT',{minimumFractionDigits:d,maximumFractionDigits:d});
const flexfmt=n=>n.toLocaleString('it-IT',{maximumFractionDigits:4});
const signed=n=>{const v=Number(n.toFixed(4));return (v>0?'+':v<0?'−':'')+fmt(Math.abs(v),4);};
const AudioCtx=window.AudioContext||window.webkitAudioContext,OfflineCtx=window.OfflineAudioContext||window.webkitOfflineAudioContext;
const SYNTH='SUQzBAAAAAAAIlRTU0UAAAAOAAADTGF2ZjYxLjcuMTAzAAAAAAAAAAAAAAD/8yjEAAAAA0gAAAAAGQYYE58EHfKU/ro/y///+H1OOF5QE/9Cw+oMSjhOEgsFYkAotFgqFIoFAA8PZ4T36xMpL5Ysf6bU/2T/8yjEOwd4AagxQxAAMT6NmK56f0bS1XT/bnv8//9wWAMFgkCIEgov5jn//iQwSCsJyIoAMBMRBIKbdqW//8HhYaA8LOPjcHD/8yjEWBf66u5fizgCQgHigJLGY1XYe3b//6tNQAeJls3I0u7ok86for2aNURtr2adT89b/j90cWuyKgwWQl5xr3ndA3g0K7n/8yjEMxUZkwpfylgCYGBMNEXSvTESeTD6LE9RcBo9z9X+SFTp15HSAiKv9fqzqpbLLbbGCGvqBcI1pKIqvy+B9o/Sk/JAWPz/8yjEGRHQ+vZYZhLKh+ueD8aaTPa/RCsBr63RGw0AgNp5dyHbZQBDKzPiTqGJkAIGJqECv6CIUJ//5Go38ONHj4awjOoIhKP/8yjEDA9g5tzIO9Ks6z8sdvROOUyQJrC0OQnrLMhi1aU06ZRVUThg2QGRMhTtZo9//5oDAIIi3/afOHBjlqo/2AQwAF9Qf3L/8yjECQ8A0uWMAhIAAk3ljPmpkGWvBPFDZKgAQFR0gEgGorkTXXZYVCohbID7cgn///HFTAha/+sMCI4FXgOS+moA0J4BgwD/8yjECA7Z9vmcEYSTwB5xKRNgnMAtYEaygH3C860cpLXrTDtUarfQpf////0dCDqopAwX//VndRTgwTR+9pDUtQoW0ApQAOL/8yjEBw4x5un+EYSQaC0US0DaKWVeQCaxoCSJobBqM7MF45gpWflb//////7OY6IZrpT6K6mZSYaSQ28lDqFnRAvwVgGTuk//8yjECQ3AxuGcCkQa6cLD77R5yj9RCXpE2qKpiwgqDNuqlbwEOsq44Us/1EyAoVbxwbKihUJO+oqLGF8AAEkCqAB/TFKN6dP/8yjEDQ4JvtXXSTgACgobmD80z5uy+Wtlit4hPPLjRBzShn//////+0oyuQMHNXpq6ntK/+Xni6rDzsGYGE5ATDY5pMb6cO//8yjEDw/5itQBj1ABPYngXIXYXIFgvBsDcZCeCgG8+BWC4NgcFUu3/////+eS+jEHohATu6Fhn9ZbfhwBEYawpYYcIaVYyQD/8yjECg/B0tABjFABHxHUFkHgLBoFyg+FYG0QY9BaBrCMdjIVCSF6IUl//////0KH+iEfzjUQ9yZuabmomaaiERdrb4Mn8ZH/8yjEBg4pjrgBj2gAZ/G7+JGFBISZn4bA4gWkOSOgw3CGCGI9IT4eX//////6RJD/6i8j/JqNz6DFBUFAV/iiTttAAeZme1X/8yjECApoedAfxhAAMcSp5mckiiwMFJGgEUFAToiDpYOlTu4O8r9f4ieJf/54tUxBTUVVVUxBTUUzLjEwMFVVVVVVVVVVVVX/8yjEGQAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVX/8yjEVAAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVX/8yjEjwAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVX/8yjExAAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVX/8yjExAAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVX/8yjExAAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVX/8yjExAAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVX/8yjExAAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/8yjExAAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/8yjExAAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/8yjExAAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVU=';
let bits=4,rounded=false,mode='simple',voice=null,offset=0,selected=1,ctx=null,playing=null,token=0,animation=0,progress=0;
if(window.parent!==window){document.documentElement.classList.add('embedded');addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();window.parent.postMessage({type:'accortic-miniapp-close-v1'},'*');}});}
function error(msg){$('error').hidden=!msg;$('error').textContent=msg;}
function valueAt(t){if(mode==='simple')return .8*Math.sin(2*Math.PI*440*t);if(!voice)return 0;const p=Math.max(0,Math.min(voice.length-1,t*REF)),i=Math.floor(p),f=p-i;return voice[i]*(1-f)+voice[Math.min(i+1,voice.length-1)]*f;}
const levels=()=>2**bits;
function encode(v,b=bits){const max=2**b-1;return Math.max(0,Math.min(max,Math.round((v+1)*max/2)));}
function quantize(v,b=bits){return 2*encode(v,b)/(2**b-1)-1;}
function sample(i){return valueAt(offset+i/RATE);}
function displaySample(i){const v=sample(i);return rounded?v+(quantize(v)-v)*progress:v;}
function graph(){const c=$('graph'),r=c.getBoundingClientRect();if(r.width<10||r.height<10)return;const d=Math.min(devicePixelRatio||1,2),w=r.width,h=r.height;const cw=Math.round(w*d),ch=Math.round(h*d);if(c.width!==cw||c.height!==ch){c.width=cw;c.height=ch;}const g=c.getContext('2d');g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,w,h);
const L=34,R=w-10,T=12,B=h-24,mid=(T+B)/2,scale=(B-T)/2,X=i=>L+i/N*(R-L),Y=v=>mid-v*scale;
g.font=(h<110?'10':'12')+'px Arial';g.textAlign='right';g.textBaseline='middle';g.lineWidth=1;
for(const v of [-1,0,1]){g.strokeStyle=v===0?'#9eb9be':'#e0e9e9';g.beginPath();g.moveTo(L,Y(v));g.lineTo(R,Y(v));g.stroke();g.fillStyle='#506776';g.fillText(v===0?'0':v>0?'+1':'−1',L-5,Y(v));}
if(rounded&&levels()<=16){g.strokeStyle='#c9dfe1';g.setLineDash([3,3]);for(let k=0;k<levels();k++){const y=Y(2*k/(levels()-1)-1);g.beginPath();g.moveTo(L,y);g.lineTo(R,y);g.stroke();}g.setLineDash([]);}
g.fillStyle='#506776';g.textAlign='left';g.fillText('mm',2,5);g.textAlign='center';g.fillText('0',L,B+13);g.textAlign='right';g.fillText('10 ms',R,B+13);
g.strokeStyle=rounded?'#285bb0':'#007b8d';g.lineWidth=2.2;g.beginPath();for(let i=0;i<N;i++){const x=X(i),y=Y(displaySample(i));i?g.lineTo(x,y):g.moveTo(x,y);}g.stroke();
g.fillStyle='#c73737';for(const i of [1,2,3,4]){g.beginPath();g.arc(X(i),Y(displaySample(i)),i===selected?4:2.5,0,Math.PI*2);g.fill();}if(selected>=1&&selected<=4){g.strokeStyle='#c73737';g.lineWidth=1;g.setLineDash([3,3]);g.beginPath();g.moveTo(X(selected),Y(displaySample(selected)));g.lineTo(X(selected),B);g.stroke();g.setLineDash([]);}
c.setAttribute('aria-label',rounded?'Segnale ricostruito dopo quantizzazione a '+bits+' bit':'Segnale ricostruito prima della quantizzazione');}
function updateTable(){const tbody=$('rows');tbody.replaceChildren();for(const i of [1,2,3,4]){const v=sample(i),k=encode(v),tr=document.createElement('tr');tr.tabIndex=0;tr.className=i===selected?'selected':'';tr.setAttribute('aria-label','Campione a '+fmt(i/RATE*1000,2)+' millisecondi');const cells=[signed(v),'→',rounded?fmt(k):'—','→',rounded?k.toString(2).padStart(bits,'0'):'—'];for(const value of cells){const td=document.createElement('td');td.textContent=value;tr.append(td);}const choose=()=>{selected=i;for(const [j,row] of Array.from(tbody.children).entries())row.classList.toggle('selected',j+1===i);graph();explain();};tr.onclick=choose;tr.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();choose();}};tbody.append(tr);}}
function explain(){const v=sample(selected);$('explanation').textContent=rounded?'Livello '+fmt(encode(v))+' → '+signed(quantize(v))+' mm · Errore '+fmt(Math.abs(v-quantize(v)),5)+' mm':'Arrotonda ai livelli disponibili, poi codifica l’indice in binario.';}
function updateStorage(){const bps=RATE*bits/8;$('formulaBits').textContent=bits;$('bps').textContent=fmt(bps);$('sec').textContent=flexfmt(bps/1000)+' kB';$('minute').textContent=flexfmt(bps*60/1000)+' kB';$('hour').textContent=flexfmt(bps*3600/1e6)+' MB';}
function render(){ $('bitValue').textContent=bits+' bit';$('levels').textContent=fmt(levels());$('codeBits').textContent=bits+' bit';$('round').textContent=rounded?'Ripristina':'Arrotonda';$('round').setAttribute('aria-pressed',String(rounded));$('state').textContent=rounded?'Quantizzata':'Prima dell’arrotondamento';updateTable();explain();updateStorage();graph();}
function animateRound(){cancelAnimationFrame(animation);rounded=!rounded;progress=0;render();if(!rounded){graph();return;}if(matchMedia('(prefers-reduced-motion: reduce)').matches){progress=1;graph();return;}const start=performance.now();const tick=now=>{progress=Math.min(1,(now-start)/650);graph();if(progress<1)animation=requestAnimationFrame(tick);};animation=requestAnimationFrame(tick);}
$('round').onclick=animateRound;$('bits').oninput=()=>{bits=Number($('bits').value);cancelAnimationFrame(animation);progress=rounded?1:0;render();};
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

function decode(bytes){if(!OfflineCtx)throw Error('Decodifica audio non disponibile');return new OfflineCtx(1,1,REF).decodeAudioData(bytes);}
function duration(){return mode==='simple'?.65:(voice?voice.length/REF:.65);}
function setOffset(){offset=mode==='real'?Math.max(0,duration()-W)*Number($('position').value)/1000:0;$('positionText').textContent=fmt(offset*1000,1)+' ms';render();}
function install(buf,source){const len=Math.min(buf.length,REF*3);if(len<REF*W)throw Error('Audio troppo breve');const data=new Float32Array(len);for(let ch=0;ch<buf.numberOfChannels;ch++){const samples=buf.getChannelData(ch);for(let i=0;i<len;i++)data[i]+=samples[i]/buf.numberOfChannels;}const cropped=trimVoice(data);voice=cropped.length>=REF*W?cropped:data;let peak=0;for(const v of voice)peak=Math.max(peak,Math.abs(v));if(peak>.0001)for(let i=0;i<voice.length;i++)voice[i]*=.9/peak;$('source').textContent=source;$('position').value=String(Math.round(strongestWindow(voice)/Math.max(1,voice.length-Math.round(REF*W))*1000));setOffset();}
function setMode(which){mode=which;$('simple').setAttribute('aria-pressed',String(which==='simple'));$('real').setAttribute('aria-pressed',String(which==='real'));$('positionBox').hidden=which==='simple';}
async function choose(which){stopAudio();setMode(which);error('');const mine=++token;if(which==='real'&&!voice){try{const buf=await decode(Uint8Array.from(atob(SYNTH),x=>x.charCodeAt(0)).buffer);if(mine!==token)return;install(buf,'«Ciao» · voce sintetica');}catch(e){if(mine!==token)return;error('Carica un audio reale per ascoltarlo.');}}setOffset();}
$('simple').onclick=()=>choose('simple');$('real').onclick=()=>choose('real');$('position').oninput=setOffset;
$('file').onchange=async()=>{const f=$('file').files[0];if(!f)return;const mine=++token;try{if(f.size>15*1024*1024)throw Error('Scegli un file sotto 15 MB');const buf=await decode(await f.arrayBuffer());if(mine!==token)return;stopAudio();setMode('real');install(buf,'Audio locale');error('');}catch(e){error(e.message||'Audio non leggibile');}finally{$('file').value='';}};
function stopAudio(){if(playing){try{playing.stop();}catch{}playing=null;}}
async function listen(){try{error('');if(mode==='real'&&!voice)throw Error('Carica prima una registrazione.');if(!AudioCtx)throw Error('Audio non supportato');if(!ctx)ctx=new AudioCtx();await ctx.resume();stopAudio();const dur=duration(),sr=ctx.sampleRate,n=Math.max(1,Math.floor(dur*sr)),buffer=ctx.createBuffer(1,n,sr),out=buffer.getChannelData(0);const samples=Float32Array.from({length:Math.ceil(dur*RATE)},(_,i)=>rounded?quantize(valueAt(i/RATE)):valueAt(i/RATE));for(let i=0;i<n;i++){const p=i/sr*RATE,k=Math.min(samples.length-1,Math.floor(p)),a=p-k;out[i]=.45*(samples[k]*(1-a)+samples[Math.min(k+1,samples.length-1)]*a)*Math.min(1,i/(sr*.005),(n-1-i)/(sr*.008));}const source=ctx.createBufferSource();source.buffer=buffer;source.connect(ctx.destination);playing=source;source.onended=()=>{if(playing===source)playing=null;};source.start();}catch(e){error(e.message||'Riproduzione non disponibile');}}
$('listen').onclick=listen;$('stop').onclick=stopAudio;document.addEventListener('visibilitychange',()=>{if(document.hidden)stopAudio();});new ResizeObserver(graph).observe($('graph'));render();
