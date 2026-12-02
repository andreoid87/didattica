"use strict";
const {apps,measure}=globalThis.OSResources;
const get=id=>document.getElementById(id);
const fmt=n=>n.toLocaleString("it-IT",{maximumFractionDigits:1,minimumFractionDigits:1});
let active=new Set(["browser","writer"]),blocked=null;
const controls=new Map();
for(const app of apps){
 const row=document.createElement("div");row.className="app";
 const labels=document.createElement("div"),name=document.createElement("strong"),cost=document.createElement("small"),button=document.createElement("button");
 name.textContent=app.name;labels.append(name,cost);button.type="button";
 button.addEventListener("click",()=>{if(active.has(app.id)){active.delete(app.id);if(blocked===app.id)blocked=null;}else active.add(app.id);render();});
 row.append(labels,button);get("apps").append(row);controls.set(app.id,{row,name,cost,button});
}
function render(){
 const result=measure([...active],Number(get("capacity").value),blocked);
 for(const app of apps){const c=controls.get(app.id),running=active.has(app.id);c.row.dataset.blocked=String(blocked===app.id);c.name.textContent=app.name+(blocked===app.id?" · non risponde":"");c.cost.textContent=running?"CPU "+app.cpu+"% · RAM "+fmt(app.ram)+" GB":"Non in esecuzione";c.button.textContent=running?"Termina":"Avvia";c.button.setAttribute("aria-label",(running?"Termina ":"Avvia ")+app.name);c.button.setAttribute("aria-pressed",String(running));}
 get("cpu").value=result.cpu;get("cpu-text").textContent=result.cpu+"%";get("cpu-note").textContent=result.overload?"Richieste di CPU superiori al 100%: i processi attendono.":"Tempo di elaborazione richiesto";
 get("ram").max=result.capacity;get("ram").value=Math.min(result.ram,result.capacity);get("ram-text").textContent=fmt(result.ram)+" / "+result.capacity+" GB";
 const panel=document.querySelector(".resources");panel.dataset.pressure=String(result.pressure);panel.dataset.overload=String(result.overload);
 const feedback=get("feedback");feedback.dataset.warning=String(result.pressure||result.overload||result.blocked);
 feedback.textContent=result.blocked?"Un'app non risponde: il sistema può terminarla senza chiudere le altre.":result.pressure?"Memoria richiesta superiore alla RAM installata: il sistema può usare memoria virtuale, con rallentamenti.":result.overload?"Le applicazioni competono per il tempo del processore. Il sistema operativo coordina l'esecuzione.":"Il sistema coordina le applicazioni attive. Prova ad avviarne altre.";
 get("block").disabled=active.size===0||blocked!==null;
}
get("capacity").addEventListener("change",render);
get("block").addEventListener("click",()=>{blocked=active.values().next().value??null;render();});
get("reset").addEventListener("click",()=>{active=new Set(["browser","writer"]);blocked=null;get("capacity").value="8";render();});
render();