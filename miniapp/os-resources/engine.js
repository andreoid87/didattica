(()=>{
"use strict";
const apps = Object.freeze([{"id":"browser","name":"Browser","cpu":12,"ram":1.8},{"id":"game","name":"Videogioco","cpu":64,"ram":3.6},{"id":"writer","name":"Videoscrittura","cpu":5,"ram":0.6},{"id":"video","name":"Montaggio video","cpu":38,"ram":2.8},{"id":"music","name":"Musica","cpu":3,"ram":0.3}]);
function measure(active,capacity,blocked){
 const running=apps.filter(a=>active.includes(a.id));
 const demand=5+running.reduce((sum,a)=>sum+a.cpu,0);
 const ram=Math.round((1.5+running.reduce((sum,a)=>sum+a.ram,0))*10)/10;
 return {demand,cpu:Math.min(demand,100),ram,capacity,pressure:ram>capacity,overload:demand>100,blocked:running.some(a=>a.id===blocked)};
}
globalThis.OSResources = Object.freeze({apps,measure});

})();
