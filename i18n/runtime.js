/* Static native localization. All assets are served by AccorTIC; no translation service. */
(()=>{
'use strict';
const languages={it:'Italiano',en:'English','zh-Hans':'简体中文',ar:'العربية',si:'සිංහල',pt:'Português',ru:'Русский'};
const registry=globalThis.AccorTICLocales=globalThis.AccorTICLocales||{};
const pending=new Map(),templates=new Map(),textRecords=new WeakMap(),attrRecords=new WeakMap();
let language='it',serial=0;
const owns=(o,k)=>Object.hasOwn(o,k);
function load(code){
 if(!owns(languages,code))return Promise.reject(Error('Unsupported locale'));
 if(code==='it'||registry[code])return Promise.resolve();
 if(!pending.has(code))pending.set(code,new Promise((resolve,reject)=>{
  const s=document.createElement('script');s.src='/i18n/locales/'+code+'.js?v=20261214-privacy';
  s.onload=()=>registry[code]?resolve():reject(Error('Missing dictionary'));
  s.onerror=()=>reject(Error('Missing dictionary'));document.head.append(s);
 }).catch(e=>{pending.delete(code);throw e;}));
 return pending.get(code);
}
const translate=(key,values={})=>(registry[language]?.[key]??key).replace(/\{([a-zA-Z]+)\}/g,(m,k)=>owns(values,k)?String(values[k]):m);
const escapeRegex=s=>s.replace(/[.*+?^$\x7b\x7d()|[\]\\]/g,'\\$&');
function patterns(code){
 if(templates.has(code))return templates.get(code);
 const result=[];
 for(const key of Object.keys(registry[code]||{})){
  if(!/\{[a-zA-Z]+\}/.test(key))continue;
  const names=[],parts=key.split(/(\{[a-zA-Z]+\})/g);
  const pattern=parts.map(part=>{const m=part.match(/^\{([a-zA-Z]+)\}$/);if(m){names.push(m[1]);return '(.+?)';}return escapeRegex(part);}).join('');
  if(!parts.some(p=>p&&!/^\{[a-zA-Z]+\}$/.test(p)))continue;
  result.push({key,names,re:new RegExp('^'+pattern+'$','s'),weight:key.replace(/\{[a-zA-Z]+\}/g,'').length});
 }
 result.sort((a,b)=>b.weight-a.weight);
 templates.set(code,result);return result;
}
function localized(source){
 const key=source.trim(),dict=registry[language];if(!key||!dict)return source;
 let value;
 if(owns(dict,key))value=dict[key];
 else if(/[\p{L}]/u.test(key)){
  for(const p of patterns(language)){
   const m=p.re.exec(key);if(!m)continue;
   const args=Object.fromEntries(p.names.map((n,i)=>[n,dict[m[i+1]]??m[i+1]]));
   value=translate(p.key,args);break;
  }
 }
 if(value===undefined)return source;
 return source.slice(0,source.indexOf(key))+value+source.slice(source.indexOf(key)+key.length);
}
function setDirection(el,source,next){
 if(!el||el.namespaceURI!=='http://www.w3.org/1999/xhtml')return;
 if(language==='ar'&&source!==next){
  if(!el.hasAttribute('dir')){el.dataset.i18nDirection='1';el.dir='auto';}
 }else if(el.dataset.i18nDirection){el.removeAttribute('dir');delete el.dataset.i18nDirection;}
}
function translateNode(node){
 const el=node.parentElement;
 if(!el||el.closest('style,script,textarea,code,canvas,[data-i18n-ignore]'))return;
 const prev=textRecords.get(node),current=node.nodeValue||'',source=prev&&current===prev.applied?prev.source:current,next=localized(source);
 if(prev||next!==source)textRecords.set(node,{source,applied:next});
 if(current!==next)node.nodeValue=next;
 setDirection(el,source,next);
}
const attrNames=['aria-label','title','alt','placeholder'];
function translateAttrs(el,only){
 if(!el||el.nodeType!==1||el.closest('[data-i18n-ignore]'))return;
 let records=attrRecords.get(el);
 for(const attr of only?[only]:attrNames){
  if(!el.hasAttribute(attr))continue;
  const current=el.getAttribute(attr),prev=records?.[attr],source=prev&&current===prev.applied?prev.source:current,next=localized(source);
  if(prev||next!==source){if(!records){records={};attrRecords.set(el,records);}records[attr]={source,applied:next};}
  if(current!==next)el.setAttribute(attr,next);
 }
}
function localize(root){
 if(!root)return;
 if(root.nodeType===3){translateNode(root);return;}
 const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let node;
 while(node=walker.nextNode())translateNode(node);
 if(root.nodeType===1)translateAttrs(root);
 for(const el of root.querySelectorAll?.('[aria-label],[title],[alt],[placeholder]')||[])translateAttrs(el);
}
async function set(code){
 const request=++serial;
 try{await load(code);}catch{if(request===serial)throw Error('Missing locale');return false;}
 if(request!==serial)return false;language=code;return true;
}
const api={languages,t:translate,localize,set,get language(){return language;}};
globalThis.AccorTICI18n=api;
const isChild=window.parent!==window&&location.pathname.startsWith('/miniapp/');
if(isChild){
 const explicit=location.pathname.split('/')[2]==='quantizzazione';
 if(!explicit)new MutationObserver(records=>{
  for(const record of records){
   if(record.type==='characterData')translateNode(record.target);
   else if(record.type==='attributes')translateAttrs(record.target,record.attributeName);
   else for(const node of record.addedNodes)if(node.nodeType===1||node.nodeType===3)localize(node);
  }
 }).observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:attrNames});
 addEventListener('message',async event=>{
  if(event.source!==window.parent||event.origin!==location.origin||event.data?.type!=='accortic-miniapp-language-v1'||!owns(languages,event.data.language))return;
  try{if(await set(event.data.language)){document.documentElement.lang=language;localize(document.body);localize(document.querySelector('title'));dispatchEvent(new Event('accortic-languagechange'));}}catch{}
 });
 window.parent.postMessage({type:'accortic-miniapp-language-ready-v1'},location.origin);
 return;
}
if(!document.querySelector('.player-controls'))return;
const decks=new Set(['tic-uda2-rappresentazione-informazioni-2026','tic-uda2-sistemi-operativi-2026','privacy-perche-mi-riguarda']);
if(!decks.has(location.pathname.split('/').filter(Boolean)[0]))return;
const translatedMiniapps=new Set(['quantizzazione','ascii','pixel-rgb','risoluzione','profondita-colore','dimensione-immagine','bitmap-vettoriale','suono','campionamento','video','jpeg','argb','os-resources','os-families','os-functions','privacy-banner','privacy-richiesta','privacy-cassetti','privacy-tracker','privacy-profilo','privacy-valore','privacy-norme','privacy-consensi','privacy-modalita','privacy-quiz']);
function miniappSlug(frame){try{const u=new URL(frame.src);return u.hostname==='edu.accordino.it'&&u.pathname.startsWith('/miniapp/')?u.pathname.split('/')[2]:'';}catch{return '';}}
const controls=document.querySelector('.player-controls'),select=document.createElement('select');
select.className='player-language';select.setAttribute('aria-label','Lingua');select.title='Lingua';
for(const [code,name] of Object.entries(languages)){const o=document.createElement('option');o.value=code;o.textContent=name;select.append(o);}
const note=document.createElement('span');note.className='player-language-status';note.setAttribute('role','status');note.hidden=true;
controls.append(select,note);
const style=document.createElement('style');style.textContent='.player-language{max-width:95px;min-height:44px;background:transparent;color:#f0f3f8;border:1px solid #ffffff40;border-radius:8px;font-size:12px;padding:4px;cursor:pointer}.player-language option{background:#1a2330;color:#fff}.player-language-status{position:absolute;bottom:calc(100% + 6px);right:0;max-width:260px;background:#1a2330;color:#fff;padding:6px 9px;border-radius:6px;font-size:11px}.player-language-status[hidden]{display:none}@media(max-width:480px){.player-language{max-width:64px;font-size:11px}}';document.head.append(style);
function send(frame){if(translatedMiniapps.has(miniappSlug(frame)))frame.contentWindow?.postMessage({type:'accortic-miniapp-language-v1',language},'*');}
function updateChrome(){localize(document.querySelector('header'));localize(controls);localize(document.querySelector('.player-dialog'));localize(document.querySelector('.fullscreen-exit'));localize(document.querySelector('title'));select.setAttribute('aria-label',translate('Lingua'));select.title=translate('Lingua');}
function status(){const active=document.querySelector('main > section.slide:not([hidden])');const hosts=Array.from(active?.querySelectorAll('[data-accortic-miniapp-url]')||[]);const missing=hosts.some(h=>{try{const slug=new URL(h.dataset.accorticMiniappUrl).pathname.split('/')[2];return slug!=='ms-dos'&&!translatedMiniapps.has(slug);}catch{return false;}});note.hidden=language==='it'||!missing;note.textContent=note.hidden?'':translate('Miniapp non ancora tradotta');}
const resized=new Map();
function restoreFit(){for(const [el,old] of resized){if(old)el.style.fontSize=old;else el.style.removeProperty('font-size');}resized.clear();}
function fitActive(){
 restoreFit();if(language==='it')return;
 const canvas=document.querySelector('main > section.slide:not([hidden]) .canvas');
 if(!canvas)return;
 for(const el of canvas.children){
  if(!el.textContent.trim()||el.matches('[data-accortic-miniapp], [data-accortic-page-number]')||el.querySelector('img,svg,canvas,iframe,[data-accortic-miniapp]')||!el.clientHeight||!el.clientWidth)continue;
  if(el.scrollHeight<=el.clientHeight+1&&el.scrollWidth<=el.clientWidth+1)continue;
  const nodes=[el,...el.querySelectorAll('span,strong,b,em,i,p')].filter(n=>n.textContent.trim());
  const sizes=nodes.map(n=>parseFloat(getComputedStyle(n).fontSize));
  for(const n of nodes)resized.set(n,n.style.fontSize);
  for(let factor=.95;factor>=.70;factor-=.05){
   nodes.forEach((n,i)=>{if(Number.isFinite(sizes[i]))n.style.fontSize=(sizes[i]*factor).toFixed(2)+'px';});
   if(el.scrollHeight<=el.clientHeight+1&&el.scrollWidth<=el.clientWidth+1)break;
  }
 }
}
function apply(){restoreFit();document.documentElement.lang=language;for(const slide of document.querySelectorAll('main > section.slide'))localize(slide);updateChrome();status();for(const f of document.querySelectorAll('iframe'))send(f);requestAnimationFrame(fitActive);}
addEventListener('message',e=>{if(e.data?.type!=='accortic-miniapp-language-ready-v1')return;for(const f of document.querySelectorAll('iframe'))if(e.source===f.contentWindow&&translatedMiniapps.has(miniappSlug(f))){send(f);break;}});
for(const f of document.querySelectorAll('iframe'))f.addEventListener('load',()=>{send(f);status();});
addEventListener('hashchange',()=>{status();updateChrome();requestAnimationFrame(fitActive);});
const dialog=document.querySelector('.player-dialog');if(dialog)new MutationObserver(()=>{localize(dialog);}).observe(dialog,{childList:true,subtree:true});
select.onchange=async()=>{try{if(await set(select.value)){try{localStorage.setItem('accortic-language',language);}catch{}apply();}}catch{select.value=language;note.textContent=translate('Traduzione non disponibile');note.hidden=false;}};
let initial='it';try{const saved=localStorage.getItem('accortic-language');if(owns(languages,saved))initial=saved;}catch{}select.value=initial;select.onchange();
})();
