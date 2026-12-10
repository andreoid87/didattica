'use strict';
const $=id=>document.getElementById(id);
const t=(key,values={})=>globalThis.AccorTICI18n?.t(key,values)??key.replace(/\{([a-zA-Z]+)\}/g,(m,k)=>values[k]??m);let sourceKey='«Ciao» · voce sintetica',errorKey='';
const REF=44100, W=.004, RATES=[4000,8000,16000,32000,44100], ROW_TIMES=[.00025,.001,.00175,.003];
let RATE=16000,N=Math.ceil(RATE*W);
const fmt=(n,d=0)=>{const s=n.toFixed(d).split('.');return s[0].replace(/\B(?=(\d{3})+(?!\d))/g,'.')+(d?','+s[1]:'');};
const flexfmt=n=>n.toLocaleString('it-IT',{maximumFractionDigits:4});
const signed=n=>{const v=Number(n.toFixed(4));return (v>0?'+':v<0?'−':'')+fmt(Math.abs(v),4);};
const AudioCtx=window.AudioContext||window.webkitAudioContext,OfflineCtx=window.OfflineAudioContext||window.webkitOfflineAudioContext;
const SYNTH='SUQzBAAAAAAAIlRTU0UAAAAOAAADTGF2ZjYxLjcuMTAzAAAAAAAAAAAAAAD/8yjEAAAAA0gAAAAAGQYYE58EHfKU/ro/y///+H1OOF5QE/9Cw+oMSjhOEgsFYkAotFgqFIoFAA8PZ4T36xMpL5Ysf6bU/2T/8yjEOwd4AagxQxAAMT6NmK56f0bS1XT/bnv8//9wWAMFgkCIEgov5jn//iQwSCsJyIoAMBMRBIKbdqW//8HhYaA8LOPjcHD/8yjEWBf66u5fizgCQgHigJLGY1XYe3b//6tNQAeJls3I0u7ok86for2aNURtr2adT89b/j90cWuyKgwWQl5xr3ndA3g0K7n/8yjEMxUZkwpfylgCYGBMNEXSvTESeTD6LE9RcBo9z9X+SFTp15HSAiKv9fqzqpbLLbbGCGvqBcI1pKIqvy+B9o/Sk/JAWPz/8yjEGRHQ+vZYZhLKh+ueD8aaTPa/RCsBr63RGw0AgNp5dyHbZQBDKzPiTqGJkAIGJqECv6CIUJ//5Go38ONHj4awjOoIhKP/8yjEDA9g5tzIO9Ks6z8sdvROOUyQJrC0OQnrLMhi1aU06ZRVUThg2QGRMhTtZo9//5oDAIIi3/afOHBjlqo/2AQwAF9Qf3L/8yjECQ8A0uWMAhIAAk3ljPmpkGWvBPFDZKgAQFR0gEgGorkTXXZYVCohbID7cgn///HFTAha/+sMCI4FXgOS+moA0J4BgwD/8yjECA7Z9vmcEYSTwB5xKRNgnMAtYEaygH3C860cpLXrTDtUarfQpf////0dCDqopAwX//VndRTgwTR+9pDUtQoW0ApQAOL/8yjEBw4x5un+EYSQaC0US0DaKWVeQCaxoCSJobBqM7MF45gpWflb//////7OY6IZrpT6K6mZSYaSQ28lDqFnRAvwVgGTuk//8yjECQ3AxuGcCkQa6cLD77R5yj9RCXpE2qKpiwgqDNuqlbwEOsq44Us/1EyAoVbxwbKihUJO+oqLGF8AAEkCqAB/TFKN6dP/8yjEDQ4JvtXXSTgACgobmD80z5uy+Wtlit4hPPLjRBzShn//////+0oyuQMHNXpq6ntK/+Xni6rDzsGYGE5ATDY5pMb6cO//8yjEDw/5itQBj1ABPYngXIXYXIFgvBsDcZCeCgG8+BWC4NgcFUu3/////+eS+jEHohATu6Fhn9ZbfhwBEYawpYYcIaVYyQD/8yjECg/B0tABjFABHxHUFkHgLBoFyg+FYG0QY9BaBrCMdjIVCSF6IUl//////0KH+iEfzjUQ9yZuabmomaaiERdrb4Mn8ZH/8yjEBg4pjrgBj2gAZ/G7+JGFBISZn4bA4gWkOSOgw3CGCGI9IT4eX//////6RJD/6i8j/JqNz6DFBUFAV/iiTttAAeZme1X/8yjECApoedAfxhAAMcSp5mckiiwMFJGgEUFAToiDpYOlTu4O8r9f4ieJf/54tUxBTUVVVUxBTUUzLjEwMFVVVVVVVVVVVVX/8yjEGQAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVX/8yjEVAAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVX/8yjEjwAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVX/8yjExAAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVX/8yjExAAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVX/8yjExAAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVX/8yjExAAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVX/8yjExAAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/8yjExAAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/8yjExAAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/8yjExAAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVU=';
let ROWS=ROW_TIMES.map(t=>Math.round(t*RATE));
let bits=16,mode='simple',voice=null,offset=0,selected=ROWS[0],ctx=null,playing=null,token=0;
if(window.parent!==window){document.documentElement.classList.add('embedded');addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();window.parent.postMessage({type:'accortic-miniapp-close-v1'},'*');}});}
function error(msg){errorKey=msg;$('error').hidden=!msg;$('error').textContent=t(msg);}
function valueAt(t){if(mode==='simple')return .8*Math.sin(2*Math.PI*440*t);if(!voice)return 0;const p=Math.max(0,Math.min(voice.length-1,t*REF)),i=Math.floor(p),f=p-i;return voice[i]*(1-f)+voice[Math.min(i+1,voice.length-1)]*f;}
const levels=()=>2**bits;
function encode(v,b=bits){const max=2**b-1;return Math.max(0,Math.min(max,Math.round((v+1)*max/2)));}
function quantize(v,b=bits){return 2*encode(v,b)/(2**b-1)-1;}
function sample(i){return valueAt(offset+i/RATE);}
function displaySample(i){return quantize(sample(i));}
// Lanczos windowed sinc: reconstruct from quantized samples, including neighbors beyond the viewport.
// Used only for audio playback. The teaching graph uses zero-order hold.
const RADIUS=24;
function sinc(x){if(Math.abs(x)<1e-12)return 1;const a=Math.PI*x;return Math.sin(a)/a;}
function weights(phase){const a=new Float64Array(2*RADIUS);let sum=0;for(let j=0;j<a.length;j++){const x=phase-(j-RADIUS+1);const v=Math.abs(x)<RADIUS?sinc(x)*sinc(x/RADIUS):0;a[j]=v;sum+=v;}for(let j=0;j<a.length;j++)a[j]/=sum;return a;}
function reconstruct(at,p,cache){let k=Math.floor(p),phase=p-k;if(phase<1e-10)return at(k);if(1-phase<1e-10)return at(k+1);let a;if(cache){const key=Math.round(phase*4096);if(key===4096)return at(k+1);if(key===0)return at(k);a=cache.get(key);if(!a){a=weights(key/4096);cache.set(key,a);}}else a=weights(phase);let v=0;for(let j=0;j<a.length;j++)v+=a[j]*at(k+j-RADIUS+1);return Math.max(-1,Math.min(1,v));}
function guideStride(max,height){const budget=Math.max(2,Math.floor(height/5));return Math.max(1,2**Math.ceil(Math.log2(Math.max(1,max/budget))));}
function graph(){
const c=$('graph'),r=c.getBoundingClientRect();if(r.width<10||r.height<10)return;
const dpr=Math.min(devicePixelRatio||1,2),w=r.width,h=r.height,cw=Math.round(w*dpr),ch=Math.round(h*dpr);if(c.width!==cw||c.height!==ch){c.width=cw;c.height=ch;}
const g=c.getContext('2d');g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,w,h);
const max=levels()-1,L=bits>12?56:bits>8?42:30,R=w-10,T=22,B=h-22;if(B<=T||R<=L)return;
const X=i=>L+Math.min(i/(RATE*W),1)*(R-L),Y=k=>B-k/max*(B-T),index=v=>(v+1)*max/2;
g.font=(h<125?'10':'12')+'px Arial';g.lineWidth=1;g.textAlign='left';g.textBaseline='top';g.fillStyle='#506776';g.fillText(t('Indice del livello')+' (0 – '+fmt(max)+')',0,1);
const tickCount=Math.max(2,Math.floor((B-T)/22));const ticks=max<=tickCount?Array.from({length:max+1},(_,i)=>i):[...new Set(Array.from({length:Math.min(tickCount,4)+1},(_,i)=>Math.round(i*max/Math.min(tickCount,4))))];
const stride=guideStride(max,B-T);g.strokeStyle='rgba(0,123,141,0.12)';g.lineWidth=.8;g.beginPath();for(let k=0;k<=max;k+=stride){g.moveTo(L,Y(k));g.lineTo(R,Y(k));}if(max%stride){g.moveTo(L,Y(max));g.lineTo(R,Y(max));}g.stroke();$('guideNote').textContent=stride===1?t('Tutti i {power} livelli',{power:'2'+String.fromCharCode(...String(bits).split('').map(x=>[8304,185,178,179,8308,8309,8310,8311,8312,8313][Number(x)]))}):t('Guide: 1 ogni {n} livelli',{n:fmt(stride)});
g.textAlign='right';g.textBaseline='middle';
for(const k of ticks){g.strokeStyle='#d5e0e1';g.beginPath();g.moveTo(L,Y(k));g.lineTo(R,Y(k));g.stroke();g.fillStyle='#506776';g.fillText(fmt(k),L-5,Y(k));}
g.strokeStyle='#9eb9be';g.beginPath();g.moveTo(L,T);g.lineTo(L,B);g.lineTo(R,B);g.stroke();
g.fillStyle='#506776';g.textAlign='center';g.fillText('0',L,B+13);g.textAlign='right';g.fillText(fmt(W*1000)+' ms',R,B+13);
// Original signal: independent of sample rate and bit depth; same amplitude scale.
g.save();g.strokeStyle="#697b80";g.lineWidth=1.5;g.setLineDash([5,4]);g.beginPath();const points=Math.max(200,Math.ceil(R-L));for(let j=0;j<=points;j++){const f=j/points,x=L+f*(R-L),y=Y(index(valueAt(offset+f*W)));if(j===0)g.moveTo(x,y);else g.lineTo(x,y);}g.stroke();g.restore();
// Zero-order hold for the instructional graph: no smoothing, no intermediate levels.
if($('showRebuilt').checked){
 g.strokeStyle='#285bb0';g.lineWidth=2;g.lineJoin='miter';g.beginPath();
 g.moveTo(X(0),Y(encode(sample(0))));
 for(let i=0;i<N;i++){
  const y=Y(encode(sample(i)));
  g.lineTo(X(i+1),y);
  if(i+1<N)g.lineTo(X(i+1),Y(encode(sample(i+1))));
 }
 g.stroke();
}
if($('showSamples').checked){
 const radius=Math.max(.65,Math.min(2.8,(R-L)/N*.24));
 for(let i=0;i<N;i++){const x=X(i),y=Y(encode(sample(i)));g.fillStyle='#c73737';g.beginPath();g.arc(x,y,radius,0,Math.PI*2);g.fill();}
 if(ROWS.includes(selected)){const x=X(selected),y=Y(encode(sample(selected)));g.strokeStyle='#c73737';g.lineWidth=1;g.setLineDash([3,3]);g.beginPath();g.moveTo(x,y);g.lineTo(x,B);g.stroke();g.setLineDash([]);g.fillStyle='#c73737';g.strokeStyle='#ffffff';g.lineWidth=1.5;g.beginPath();g.arc(x,y,radius+2,0,Math.PI*2);g.fill();g.stroke();}
}
c.setAttribute('aria-label',t('Quantizzazione a {b} bit. {n} campioni; {levels} livelli.',{b:bits,n:N,levels:levels()}));
}
function updateTable(){const tbody=$('rows');tbody.replaceChildren();for(const i of ROWS){const v=sample(i),k=encode(v),tr=document.createElement('tr');tr.tabIndex=0;tr.className=i===selected?'selected':'';tr.setAttribute('aria-label',t('Campione a {time} millisecondi',{time:fmt(i/RATE*1000,3)}));const cells=[signed(v),'→',fmt(k),'→',k.toString(2).padStart(bits,'0')];for(const value of cells){const td=document.createElement('td');td.textContent=value;tr.append(td);}const choose=()=>{selected=i;for(const [j,row] of Array.from(tbody.children).entries())row.classList.toggle('selected',ROWS[j]===i);graph();explain();};tr.onclick=choose;tr.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();choose();}};tbody.append(tr);}}
function explain(){const v=sample(selected),e=Math.abs(v-quantize(v));$('explanation').textContent=t('Campione selezionato: {v} mm · errore {e} mm',{v:signed(quantize(v)),e:e>0&&e<.000005?'< 0,000005':fmt(e,5)});}
function updateStorage(){const bps=RATE*bits/8;$('formulaRate').textContent=fmt(RATE);$('formulaBits').textContent=bits;$('bps').textContent=fmt(bps,Number.isInteger(bps)?0:1);$('sec').textContent=flexfmt(bps/1000)+' kB';$('minute').textContent=flexfmt(bps*60/1000)+' kB';$('hour').textContent=flexfmt(bps*3600/1e6)+' MB';}
function render(){$('rateValue').textContent=fmt(RATE)+' Hz';$('rate').setAttribute('aria-valuetext',fmt(RATE)+' Hz');$('sampleCount').textContent=t('{n} campioni / 4 ms',{n:fmt(N)});$('bitValue').textContent=bits+' bit';$('exponent').textContent=bits;$('levels').textContent=fmt(levels());$('codeBits').textContent=bits+' bit';updateTable();explain();updateStorage();graph();}
$('bits').oninput=()=>{stopAudio();bits=Number($('bits').value);render();};
$('rate').oninput=()=>{stopAudio();const row=Math.max(0,ROWS.indexOf(selected));RATE=RATES[Number($('rate').value)];N=Math.ceil(RATE*W);ROWS=ROW_TIMES.map(t=>Math.round(t*RATE));selected=ROWS[row];render();};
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
function install(buf,source){const len=Math.min(buf.length,REF*3);if(len<REF*W)throw Error('Audio troppo breve');const data=new Float32Array(len);for(let ch=0;ch<buf.numberOfChannels;ch++){const samples=buf.getChannelData(ch);for(let i=0;i<len;i++)data[i]+=samples[i]/buf.numberOfChannels;}const cropped=trimVoice(data);voice=cropped.length>=REF*W?cropped:data;let peak=0;for(const v of voice)peak=Math.max(peak,Math.abs(v));if(peak>.0001)for(let i=0;i<voice.length;i++)voice[i]*=.9/peak;sourceKey=source;$('source').textContent=t(sourceKey);$('position').value=String(Math.round(strongestWindow(voice)/Math.max(1,voice.length-Math.round(REF*W))*1000));setOffset();}
function setMode(which){mode=which;$('simple').setAttribute('aria-pressed',String(which==='simple'));$('real').setAttribute('aria-pressed',String(which==='real'));$('positionBox').hidden=which==='simple';$('fileBox').hidden=which==='simple';}
async function choose(which){stopAudio();setMode(which);error('');const mine=++token;if(which==='real'&&!voice){try{const buf=await decode(Uint8Array.from(atob(SYNTH),x=>x.charCodeAt(0)).buffer);if(mine!==token)return;install(buf,'«Ciao» · voce sintetica');}catch(e){if(mine!==token)return;error('Carica un audio reale per ascoltarlo.');}}setOffset();}
$('simple').onclick=()=>choose('simple');$('real').onclick=()=>choose('real');$('position').oninput=()=>{stopAudio();setOffset();};
$('file').onchange=async()=>{const f=$('file').files[0];if(!f)return;const mine=++token;try{if(f.size>15*1024*1024)throw Error('Scegli un file sotto 15 MB');const buf=await decode(await f.arrayBuffer());if(mine!==token)return;stopAudio();setMode('real');install(buf,'Audio locale');error('');}catch(e){error(e.message||'Audio non leggibile');}finally{$('file').value='';}};
function syncAudio(){$('listen').textContent=t(playing?'■ Stop':'▶ Ascolta');$('listen').setAttribute('aria-label',t(playing?'Interrompi audio':'Ascolta il segnale quantizzato ricostruito'));}
function stopAudio(){if(playing){try{playing.stop();}catch{}playing=null;}syncAudio();}
async function listen(){try{error('');if(mode==='real'&&!voice)throw Error('Carica prima una registrazione.');if(!AudioCtx)throw Error('Audio non supportato');if(!ctx)ctx=new AudioCtx();await ctx.resume();stopAudio();const dur=duration(),sr=ctx.sampleRate,n=Math.max(1,Math.floor(dur*sr)),buffer=ctx.createBuffer(1,n,sr),out=buffer.getChannelData(0);const samples=Float32Array.from({length:Math.ceil(dur*RATE)+2*RADIUS+2},(_,i)=>quantize(valueAt((i-RADIUS)/RATE)));const cache=new Map(),at=k=>samples[Math.max(0,Math.min(samples.length-1,k+RADIUS))];for(let i=0;i<n;i++){const p=i/sr*RATE;out[i]=.45*reconstruct(at,p,cache)*Math.min(1,i/(sr*.005),(n-1-i)/(sr*.008));}const source=ctx.createBufferSource();source.buffer=buffer;source.connect(ctx.destination);playing=source;source.onended=()=>{if(playing===source){playing=null;syncAudio();}};source.start();syncAudio();}catch(e){error(e.message||'Riproduzione non disponibile');}}
$('listen').onclick=()=>playing?stopAudio():listen();document.addEventListener('visibilitychange',()=>{if(document.hidden)stopAudio();});$('showSamples').onchange=graph;$('showRebuilt').onchange=graph;new ResizeObserver(graph).observe($('graph'));addEventListener('accortic-languagechange',()=>{$('source').textContent=t(sourceKey);error(errorKey);syncAudio();render();});render();
