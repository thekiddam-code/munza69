/* Original layered field architecture. Source terrain only; no discoveries or world RNG. */
(function(root){'use strict';const cache=new Map(),metrics={builds:0,hits:0};
function rect(c,x,y,w,h,color){c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));}
function noise(seed,i){let h=Math.imul((seed+17)^(i*7919),2654435761);h^=h>>>16;return (h>>>0)/4294967296;}
function poly(c,points,color){c.fillStyle=color;c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill();}
function rock(c,x,y,w,h,seed){poly(c,[[x,y+h],[x+w*.06,y+h*.35],[x+w*.3,y+h*.06],[x+w*.76,y],[x+w,y+h*.62],[x+w*.92,y+h]],'#34434d');poly(c,[[x+w*.06,y+h*.35],[x+w*.3,y+h*.06],[x+w*.76,y],[x+w*.53,y+h*.47]],'#62747a');poly(c,[[x+w*.53,y+h*.47],[x+w*.76,y],[x+w,y+h*.62],[x+w*.92,y+h]],'#243640');for(let i=0;i<3;i++){const yy=y+h*(.35+i*.16);rect(c,x+w*.2,yy,w*(.35+noise(seed,i)*.15),1,'#81918b');}}
function background(r){const t=r.terrain||{},key=JSON.stringify([t.kind,t.seed,t.feature,t.depth,t.machineryCondition,t.equipmentPowered]);if(cache.has(key)){metrics.hits++;return cache.get(key);}metrics.builds++;const v=document.createElement('canvas');v.width=440;v.height=216;const c=v.getContext('2d'),seed=t.seed||0;
 rect(c,0,0,440,216,'#07111c');
 if(t.kind==='industrial'){
  const kind=/medical/i.test(t.feature||'')?'medical':/laboratory|research/i.test(t.feature||'')?'science':/control|command/i.test(t.feature||'')?'communications':/cargo|storage/i.test(t.feature||'')?'cargo':'processing';
  root.ICARUSRoomArt.draw(c,{id:'AST-'+seed,name:t.feature||'Observed industrial compartment',domain:'asteroid',kind,layoutKind:kind,lighting:1,equipmentPowered:!!t.equipmentPowered,equipment:{condition:t.machineryCondition??100}});
  rect(c,384,16,56,156,'#293b46');rect(c,386,24,4,148,'#152732');for(let y=28;y<160;y+=22){rect(c,391,y,44,2,'#657376');rect(c,391,y+3,44,1,'#182d37');}rect(c,384,173,56,43,'#263943');
  // Surface wear belongs to the old facility's visual finish, not new damage events.
  for(let i=0;i<24;i++){const x=12+Math.floor(noise(seed,i)*360),y=32+Math.floor(noise(seed,i+60)*119);rect(c,x,y,3+Math.floor(noise(seed,i+90)*9),1,'#62716b');}
 }else{
  if(t.kind==='surface'){
   for(let i=0;i<48;i++)rect(c,Math.floor(noise(seed,i)*440),Math.floor(noise(seed,i+50)*96),1,1,i%5?'#46636e':'#a5b2b2');
   poly(c,[[0,112],[38,92],[71,104],[119,80],[167,103],[208,83],[257,101],[306,76],[357,105],[410,87],[440,112],[440,190],[0,190]],'#182c39');
   poly(c,[[0,132],[57,111],[90,128],[150,99],[194,128],[253,106],[307,129],[361,100],[440,129],[440,195],[0,195]],'#293f49');
  }else{
   poly(c,[[0,15],[440,15],[440,57],[409,44],[379,76],[344,50],[309,66],[279,39],[242,63],[208,34],[165,60],[128,41],[90,69],[51,43],[0,63]],'#425560');
   poly(c,[[0,18],[440,18],[440,34],[396,28],[370,46],[332,31],[294,43],[254,27],[217,39],[177,29],[132,44],[88,34],[43,47],[0,35]],'#71827e');
   for(let i=0;i<9;i++){const x=i*51;poly(c,[[x,52],[x+15,46],[x+22,84+noise(seed,i)*24],[x+10,73]],'#20333f');}
   rect(c,0,111,440,82,'#192d39');for(let y=116;y<180;y+=13){rect(c,0,y,440,2,'#344b55');for(let x=0;x<440;x+=42)rect(c,x+noise(seed,x+y)*18,y-8,1,9,'#52676d');}
  }
  rect(c,0,184,440,32,'#263b44');for(let y=188;y<216;y+=7){rect(c,0,y,440,1,'#435860');for(let x=0;x<440;x+=33)rect(c,x+noise(seed,x+y)*21,y+2,2+noise(seed,x-y)*9,1,'#7c8c83');}
  for(let i=0;i<7;i++)rock(c,i*68-12,154+noise(seed,i+7)*13,38+noise(seed,i+11)*22,17+noise(seed,i+19)*14,seed+i);
  // A clear foreground lane remains for actual crew and specimen actors.
  rect(c,0,207,440,9,'#122631');for(let x=0;x<440;x+=31)rect(c,x,208,15,1,'#536b70');
 }
 if(cache.size>=32)cache.delete(cache.keys().next().value);cache.set(key,v);return v;}
function draw(c,r,options={}){const t=r.terrain||{},pan=r.drone?.moving?(r.drone.progress||0)*24:0;c.drawImage(background(r),-pan,0);root.ICARUSForwardArt?.field(c,r);
 rect(c,0,0,384,16,'#071b27');c.fillStyle='#b2c7bd';c.font='7px monospace';c.fillText('8847-A / '+String(t.feature||'OBSERVED FIELD LOCATION').toUpperCase().slice(0,46),8,11);
 const id=r.drone?.id||r.cameraOwner&&('SUIT / '+r.cameraOwner)||'FIELD CAMERA';c.fillStyle='#88b8ad';c.font='6px monospace';c.fillText(id+' · '+(r.drone?.moving?'CONNECTED PASSAGE '+Math.round(r.drone.progress*100)+'%':'OBSERVED LOCATION'),8,25);
 if(r.drone){rect(c,8,31,70,4,'#0a202b');rect(c,9,32,Math.round(68*Math.max(0,Math.min(100,r.drone.battery??0))/100),2,'#88bdab');c.fillText('BAT '+Math.round(r.drone.battery??0)+'%',84,35);}
 c.fillStyle='#a7c3b4';c.fillText('DEPTH '+(t.depth??'UNMEASURED')+'m · '+(r.signal||'SOURCE STATE'),8,201);
}
root.ICARUSFieldArt={draw,cache,metrics};
})(globalThis);
