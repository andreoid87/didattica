'use strict';
const canvas=document.getElementById('original'),ctx=canvas.getContext('2d'),quality=document.getElementById('quality'),value=document.getElementById('quality-value'),compressed=document.getElementById('compressed'),originalSize=document.getElementById('original-size'),jpegSize=document.getElementById('jpeg-size'),error=document.getElementById('error');
let ready=false;
function size(data){const b64=data.slice(data.indexOf(',')+1);const padding=b64.endsWith('==')?2:b64.endsWith('=')?1:0;const bytes=b64.length*3/4-padding;return (bytes/1000).toLocaleString('it-IT',{maximumFractionDigits:1})+' kB';}
function fail(){error.hidden=false;error.textContent='Compressione non disponibile in questo browser.';quality.disabled=true;}
function update(){value.value=quality.value;if(!ready)return;try{const jpeg=canvas.toDataURL('image/jpeg',Number(quality.value)/100);if(!jpeg.startsWith('data:image/jpeg;'))throw Error('JPEG non supportato');compressed.src=jpeg;jpegSize.textContent=size(jpeg);}catch(e){fail();}}
quality.addEventListener('input',update);
const photo=new Image();photo.onload=()=>{try{ctx.drawImage(photo,0,20,512,320,0,0,384,240);originalSize.textContent=size(canvas.toDataURL('image/png'));ready=true;update();}catch(e){fail();}};photo.onerror=fail;photo.src=PHOTO_DATA;
