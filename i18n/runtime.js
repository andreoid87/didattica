/* Static i18n, no external requests except local script assets. */
(()=>{'use strict';
const languages={it:'Italiano',en:'English','zh-Hans':'简体中文',ar:'العربية',si:'සිංහල',pt:'Português',ru:'Русский'};
const registry=globalThis.AccorTICLocales=globalThis.AccorTICLocales||{};
const pending=new Map();let language='it',serial=0;
function load(code){if(!Object.hasOwn(languages,code))return Promise.reject(Error('Unsupported locale'));if(code==='it'||registry[code])return Promise.resolve();if(!pending.has(code)){pending.set(code,new Promise((resolve,reject)=>{const s=document.createElement('script');s.src='/i18n/locales/'+code+'.js';s.onload=()=>registry[code]?resolve():reject(Error('Missing dictionary'));s.onerror=()=>reject(Error('Missing dictionary'));document.head.append(s);}).catch(e=>{pending.delete(code);throw e;}));}return pending.get(code);}
const translate=(key,values={})=>(registry[language]?.[key]??key).replace(/\{([a-zA-Z]+)\}/g,(m,k)=>Object.hasOwn(values,k)?String(values[k]):m);
const originals=new WeakMap();
function localize(root){if(!root)return;const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let node;while(node=walker.nextNode()){if(node.parentElement?.closest('style,script,textarea,code,canvas,[data-i18n-ignore]'))continue;const original=originals.get(node)??node.nodeValue;if(!original.trim())continue;const key=original.trim();if(!originals.has(node)&&!Object.values(registry).some(d=>Object.hasOwn(d,key)))continue;originals.set(node,original);const next=original.replace(key,translate(key));if(node.nodeValue!==next)node.nodeValue=next;if(node.parentElement){if(language==='ar'&&translate(key)!==key){if(!node.parentElement.hasAttribute('dir')){node.parentElement.dataset.i18nDirection='1';node.parentElement.dir='auto';}}else if(node.parentElement.dataset.i18nDirection){node.parentElement.removeAttribute('dir');delete node.parentElement.dataset.i18nDirection;}}}
for(const el of root.querySelectorAll('[aria-label],[title]'))for(const attr of ['aria-label','title']){if(!el.hasAttribute(attr))continue;const prop='i18nOriginal'+(attr==='title'?'Title':'Label');const key=el.dataset[prop]||el.getAttribute(attr);if(!el.dataset[prop]&&!Object.values(registry).some(d=>Object.hasOwn(d,key)))continue;el.dataset[prop]=key;if(el.getAttribute(attr)!==translate(key))el.setAttribute(attr,translate(key));}}
async function set(code){const request=++serial;try{await load(code);}catch{if(request===serial)throw Error('Missing locale');return false;}if(request!==serial)return false;language=code;return true;}
const api={languages,t:translate,localize,set,get language(){return language;}};
globalThis.AccorTICI18n=api;
// Sandboxed children accept only a whitelisted language from the actual parent.
if(window.parent!==window&&location.pathname.startsWith('/miniapp/')){addEventListener('message',async event=>{if(event.source!==window.parent||event.origin!==location.origin||event.data?.type!=='accortic-miniapp-language-v1'||!Object.hasOwn(languages,event.data.language))return;try{if(await set(event.data.language)){document.documentElement.lang=language;localize(document.body);dispatchEvent(new Event('accortic-languagechange'));}}catch{}});window.parent.postMessage({type:'accortic-miniapp-language-ready-v1'},location.origin);}
if(!document.querySelector('.player-controls'))return;
// UDA 2 only; UDA 1 is deliberately deferred.
const decks=new Set(['tic-uda2-rappresentazione-informazioni-2026','tic-uda2-sistemi-operativi-2026']);
if(!decks.has(location.pathname.split('/').filter(Boolean)[0]))return;
const translatedMiniapps=new Set(['quantizzazione']);
function miniappSlug(frame){try{const u=new URL(frame.src);return u.hostname==='edu.accordino.it'&&u.pathname.startsWith('/miniapp/')?u.pathname.split('/')[2]:'';}catch{return '';}}
const controls=document.querySelector('.player-controls');const select=document.createElement('select');select.className='player-language';select.setAttribute('aria-label','Lingua');select.title='Lingua';
for(const [code,name] of Object.entries(languages)){const o=document.createElement('option');o.value=code;o.textContent=name;select.append(o);}
const note=document.createElement('span');note.className='player-language-status';note.setAttribute('role','status');note.hidden=true;
controls.append(select,note);
const style=document.createElement('style');style.textContent='.player-language{max-width:95px;min-height:44px;background:transparent;color:#f0f3f8;border:1px solid #ffffff40;border-radius:8px;font-size:12px;padding:4px;cursor:pointer}.player-language option{background:#1a2330;color:#fff}.player-language-status{position:absolute;bottom:calc(100% + 6px);right:0;max-width:260px;background:#1a2330;color:#fff;padding:6px 9px;border-radius:6px;font-size:11px}.player-language-status[hidden]{display:none}@media(max-width:480px){.player-language{max-width:64px;font-size:11px}}';document.head.append(style);
function send(frame){if(translatedMiniapps.has(miniappSlug(frame)))frame.contentWindow?.postMessage({type:'accortic-miniapp-language-v1',language},'*');}
function updateChrome(){localize(document.querySelector('header'));localize(controls);localize(document.querySelector('.player-dialog'));localize(document.querySelector('.fullscreen-exit')?.parentElement?.querySelector('.fullscreen-exit'));select.setAttribute('aria-label',translate('Lingua'));select.title=translate('Lingua');}
function status(){const active=document.querySelector('main > section.slide:not([hidden])');const hosts=Array.from(active?.querySelectorAll('[data-accortic-miniapp-url]')||[]);const missing=hosts.some(h=>{try{const slug=new URL(h.dataset.accorticMiniappUrl).pathname.split('/')[2];return slug!=='ms-dos'&&!translatedMiniapps.has(slug);}catch{return false;}});note.hidden=language==='it'||!missing;note.textContent=note.hidden?'':translate('Miniapp non ancora tradotta');}
function apply(){document.documentElement.lang=language;for(const slide of document.querySelectorAll('main > section.slide'))localize(slide);updateChrome();status();for(const f of document.querySelectorAll('iframe'))send(f);}
addEventListener('message',e=>{if(e.data?.type!=='accortic-miniapp-language-ready-v1')return;for(const f of document.querySelectorAll('iframe'))if(e.source===f.contentWindow&&translatedMiniapps.has(miniappSlug(f))){send(f);break;}});
for(const f of document.querySelectorAll('iframe'))f.addEventListener('load',()=>{send(f);status();});
addEventListener('hashchange',()=>{status();updateChrome();});
const dialog=document.querySelector('.player-dialog');if(dialog)new MutationObserver(()=>{localize(dialog);}).observe(dialog,{childList:true,subtree:true});
select.onchange=async()=>{try{if(await set(select.value)){try{localStorage.setItem('accortic-language',language);}catch{}apply();}}catch{select.value=language;note.textContent=translate('Traduzione non disponibile');note.hidden=false;}};
let initial='it';try{const saved=localStorage.getItem('accortic-language');if(Object.hasOwn(languages,saved))initial=saved;}catch{}select.value=initial;select.onchange();
})();
