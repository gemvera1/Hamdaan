const Pad=(()=>{
 const c=document.getElementById('pad'),x=c.getContext('2d');let tool='pen',down=false;
 function fit(){if(!c.clientWidth||!c.clientHeight)return;const ratio=Math.min(2,devicePixelRatio||1),w=Math.round(c.clientWidth*ratio),h=Math.round(c.clientHeight*ratio);if(c.width===w&&c.height===h)return;const old=document.createElement('canvas');old.width=c.width;old.height=c.height;old.getContext('2d').drawImage(c,0,0);c.width=w;c.height=h;x.drawImage(old,0,0,old.width,old.height,0,0,w,h)}
 function at(e){const r=c.getBoundingClientRect();return [(e.clientX-r.left)*c.width/r.width,(e.clientY-r.top)*c.height/r.height]}
 c.addEventListener('pointerdown',e=>{down=true;c.setPointerCapture(e.pointerId);x.beginPath();x.moveTo(...at(e));});
 c.addEventListener('pointermove',e=>{if(!down)return;x.globalCompositeOperation=tool==='pen'?'source-over':'destination-out';x.lineWidth=(tool==='pen'?3:23)*Math.min(2,devicePixelRatio||1);x.lineCap='round';x.lineJoin='round';x.strokeStyle='#1d2b53';x.lineTo(...at(e));x.stroke();});
 for(const k of ['pointerup','pointercancel','lostpointercapture'])c.addEventListener(k,()=>down=false);
 addEventListener('resize',fit);document.getElementById('pad-panel').addEventListener('toggle',()=>requestAnimationFrame(fit));
 return {fit,clear(){x.clearRect(0,0,c.width,c.height)},use(t){tool=t}}
})();
