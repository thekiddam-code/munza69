/* Read-only Camera Wall companion. Only accepts already released instrument,
   camera and archive projections. Never reads the world, RNG or frame payloads. */
(function(root){
'use strict';
const banks=['ship','asteroid','derelict'];
const key='icarus.director.v1';
const visible=r=>r.camera && r.available && !r.private && !r.privacyMarker && r.lighting!==0;
const topic=(type,id)=>type+' / '+id;
function project(view,t={}){
 const tick=view?.tick, stale=t.stale||!Number.isFinite(tick);
 if(stale)return {status:'STALE / awaiting host',live:[],events:[],coverage:[],stale:true};
 const live=[],events=[],coverage=[],seen=new Set();
 const status=t.paused?'PAUSED':t.catchingUp?'CATCHING UP':'LIVE';
 for(const bank of banks){
  const rooms=view.rooms.filter(r=>r.camera&&!r.private&&!r.privacyMarker&&root.ICARUSCameraOps.group(r)===bank);
  const feeds=rooms.filter(visible);
  const reasons=new Map();
  for(const r of rooms){
   if(visible(r))continue;
   const reason=r.available?'No light':r.unavailableReason||'Feed unavailable';
   reasons.set(reason,1+(reasons.get(reason)||0));
  }
  const mission=t.surveillance?.missions?.find(m=>m.location===bank);
  coverage.push({bank,total:rooms.length,available:feeds.length,mission:mission?.label,
   reason:[...reasons].map(([text,n])=>n+' × '+text).join(' · ')});
  for(const r of feeds){
   const actors=r.actors||[],life=r.specimens||[];
   const focus=actors.some(a=>/repair|treat|research|inspect|emergency|biolog/.test(a.state));
   const subjects=[...life.map(o=>topic('Specimen',o.id)),...actors.map(a=>topic('Person',a.name))];
   const missionId=r.missionId||t.exploration?.drones?.find(d=>d.id===r.id&&!d.stale)?.report?.missionId;
   if(missionId)subjects.push(topic('Mission',missionId));
   if(bank==='asteroid')subjects.push(topic('Camera',r.id));
   if(!actors.length&&!life.length&&!r.hazard&&!r.drone&&!r.cameraOwner)continue;
   const lines=[r.hazard,...life.map(o=>o.family+' '+o.id+' · '+(o.alive===false?'no vital activity':o.pose)),
    ...actors.map(a=>a.name+' · '+(a.task||a.state||'in view')),
    r.drone&&[r.drone.moving?'In transit':r.drone.stage,r.terrain?.feature,Math.round(r.drone.battery)+'% battery'].join(' · ')].filter(Boolean);
   live.push({bank,id:r.id,title:r.name||r.id,text:lines.join(' / ')||'Coverage available · no visible subjects',
    subjects:[...subjects,topic('Bank',bank)],score:r.hazard?100:life.length?90:focus?80:actors.length&&bank!=='ship'?75:r.drone?60:actors.length?40:30});
  }
 }
 live.sort((a,b)=>b.score-a.score);
 function add(bank,source,id,at,text,subjects=[],open=null){
  if(!id||!text||!Number.isFinite(at)||at>tick||at<0)return;
  const uid=JSON.stringify([source,id,at]);
  if(seen.has(uid))return;
  seen.add(uid);
  events.push({uid,bank,source,id,at,text,subjects:[...subjects,topic('Bank',bank)],open});
 }
 // Public operational rows use ship minutes. Voyage.advance sets minute = tick + 480.
 for(const r of [...t.operations?.situation||[],...t.operations?.research||[],...t.operations?.missions||[]]){
  if(!['mission','mission_history','medical','emergency','rescue','research','maintenance','operation'].includes(r.kind))continue;
  add('reports','Bridge log',r.id,r.minute-480,r.message,[topic('Report',r.kind)]);
 }
 for(const e of t.shipSystems?.history||[]){
  add('ship','Engineering',e.sourceId,e.at,e.message,[topic('Engineering',e.kind)]);
 }
 for(const e of t.biology?.history||[]){
  if(!e.sourceId)continue;
  const bank=e.location?.startsWith('asteroid:')?'asteroid':'ship';
  add(bank,'Biology',e.sourceId,e.at,e.text,[topic('Specimen',e.organismId)]);
 }
 const report=t.surveillance?.derelict?.operation?.lastReport;
 for(const e of report?.journal||[]){
  if(report.sourceId)add('derelict','WY received log',e.type+' · '+e.text,e.at,e.text,[topic('WY',e.type)]);
 }
 for(const m of t.expeditions?.history||[])add('asteroid','Debrief',m.id,m.at,m.objective+' · '+m.reason,[topic('Mission',m.id)]);
 for(const m of t.exploration?.history||[])add('asteroid','Drone return',m.id,m.completed,m.outcome,[topic('Mission',m.id)]);
 for(const [kind,archive] of [['drone',t.exploration],['field',t.expeditions]]){
  for(const c of archive?.records||[]){
   const subjects=[topic('Camera',c.camera)];
   if(c.missionId)subjects.push(topic('Mission',c.missionId));
   add('asteroid',kind==='field'?'Field state':'Drone archive',c.id,c.at,
    c.camera+' · '+c.reason+' · '+(kind==='field'?'State reconstruction':c.motionAvailable?'Captured sequence available':c.capturedCount?'Captured frames available':'State record'),subjects,
    kind==='drone'||c.frames?.length?{kind,id:c.id}:null);
  }
 }
 // One fact may appear on multiple witness profiles. Keep a single evidence row.
 const facts=new Map();
 for(const p of t.operations?.crew||[])for(const f of p.reports||[]){
  if(!f.id||!Number.isFinite(f.received)||f.received>tick)continue;
  if(!facts.has(f.id))facts.set(f.id,{f,names:new Set()});
  facts.get(f.id).names.add(topic('Person',p.name));
 }
 for(const {f,names} of facts.values()){
  add('reports','SOL received',f.id,f.received,f.message+' · '+(f.evidence||'reported')+' · observed T'+f.observed,[...names]);
 }
 events.sort((a,b)=>b.at-a.at);
 // Prefer the more specific evidence card when the public log mirrors its source.
 const details=new Map(events.filter(e=>e.source!=='Bridge log').map(e=>[e.id,e]));
 for(let i=events.length-1;i>=0;i--){
  const e=events[i],other=details.get(e.id);
  if(e.source==='Bridge log'&&other){
   other.subjects.push(...e.subjects.filter(k=>!other.subjects.includes(k)));
   events.splice(i,1);
  }
 }
 return {status,tick,live,events,coverage,limited:t.transport?.limited,patrol:t.exploration?.patrol?.reason,
  drones:t.exploration?.patrol?.rows?.map(d=>d.id+' · '+d.status),
  proposals:t.expeditions?.proposals?.map(p=>p.blocker).filter(Boolean)};
}
function unread(model,prefs){
 if(!Number.isFinite(prefs.at)||model.tick<prefs.at)return model.events;
 const read=new Set(prefs.seen);
 return model.events.filter(e=>e.at>prefs.at||!read.has(e.uid));
}
function create(wall,{canvas,drone,field,openField,lights,openWall}){
 const box=document.createElement('details');
 box.className='activity-director';
 box.innerHTML=`<summary>ACTIVITY DIRECTOR <span></span></summary>
 <div class="ad-tools"><select aria-label="Activity view">
 <option value="now">Happening now</option><option value="away">While you were away</option>
 <option value="history">Investigate</option><option value="follow">Following</option>
 <option value="health">Coverage &amp; diagnostics</option></select>
 <select aria-label="Activity source"><option value="">All sources</option><option value="ship">Ship</option>
 <option value="asteroid">Asteroid</option><option value="derelict">Derelict</option><option value="reports">Bridge &amp; SOL</option></select>
 <button class="ad-read">Mark reviewed</button></div><p class="ad-note"></p><div class="ad-list"></div><button class="ad-more">Show more</button>`;
 wall.box.querySelector('h3').after(box);
 const jump=document.createElement('button');
 jump.className='ad-jump';jump.textContent='Activity Director';
 jump.onclick=()=>{openWall?.();box.open=true;reveal(box);render();};
 lights?.box.append(jump);
 const q=s=>box.querySelector(s),[tab,source]=box.querySelectorAll('select');
 let current=null,prefs={},limit=5,signature='',storageWarning='';
 try{prefs=JSON.parse(localStorage.getItem(key)||'{}')||{};}catch{storageWarning='Browser preferences unavailable.';}
 if(typeof prefs!=='object'||Array.isArray(prefs))prefs={};
 if(!Array.isArray(prefs.seen))prefs.seen=[];
 if(!Array.isArray(prefs.follow))prefs.follow=[];
 const save=()=>{try{localStorage.setItem(key,JSON.stringify(prefs));}catch{storageWarning='This session only · preferences unavailable.';}};
 const node=(tag,text)=>{const n=document.createElement(tag);n.textContent=text;return n;};
 function reveal(el){
  for(let p=el.parentElement;p;p=p.parentElement)if(p.tagName==='DETAILS')p.open=true;
  el.scrollIntoView({block:'center'});
 }
 function investigate({kind,id}){
  const host=kind==='field'?field:drone;
  const select=host?.box.querySelector('.'+kind+'-record');
  if(current.stale||!select||![...select.options].some(o=>o.value===id)){
   q('.ad-note').textContent='Source no longer listed. Refresh the received archive.';return;
  }
  if(kind==='field')openField?.();
  reveal(select);select.value=id;
  if(kind==='field')host.box.querySelector('.field-view').click();
  else select.dispatchEvent(new Event('change'));
 }
 function render(){
  if(!current)return;
  const {status,tick,coverage,events,live,stale}=current;
  const away=unread(current,prefs);
  q('summary span').textContent=stale?status:status+' · '+live.length+' active views · '+away.length+' unreviewed';
  if(!box.open)return;
  const mode=tab.value;
  source.querySelector('[value="reports"]').disabled=mode==='now';
  if(mode==='now'&&source.value==='reports')source.value='';
  const bank=source.value;
  q('.ad-read').hidden=stale||mode!=='away'||!away.length||!!bank;
  source.hidden=mode==='health';
  let rows=[],note='';
  if(stale)note='Current activity unavailable. Waiting for a fresh host projection.';
  else if(mode==='health'){
   note='T'+tick+' · illuminated / eligible cameras · '+events.length+' retained evidence rows';
   const count=source=>events.filter(e=>e.source===source).length;
   rows=[{title:'RETAINED EVIDENCE',text:count('Biology')+' biology · '+count('Drone archive')+' drone records · '+count('Field state')+' suit records · '+count('WY received log')+' WY entries. Counts reflect available reports only.'}];
   rows.push(...coverage.map(c=>({title:c.bank.toUpperCase()+' · '+c.available+'/'+c.total,
    text:[c.mission,c.reason,!c.total&&'No camera descriptors received'].filter(Boolean).join(' · ')||'All feeds available'})));
   for(const text of [current.patrol,...current.drones||[],...current.proposals||[]])if(text)rows.push({title:'FIELD OPERATIONS',text});
  }else{
   const followed=r=>r.subjects.some(k=>prefs.follow.includes(k));
   rows=mode==='now'?live:mode==='away'?away:mode==='follow'?[...live,...events].filter(followed):events;
   rows=rows.filter(r=>!bank||r.bank===bank);
   note=mode==='now'?'Camera reconstructions · limited to current coverage.':
    mode==='follow'?'Matching received records and current views. Followed on this device.':
    mode==='away'?(Number.isFinite(prefs.at)&&tick>=prefs.at?'Since review at T'+prefs.at+' · includes late reports.':'First review · recent evidence available on this device.')+' Bounded history. Select All sources to mark all reviewed.':
    'Retained evidence only · T = voyage minute. SOL reports dated by receipt.';
   if(!rows.length)note+=' No matching sources.';
  }
  q('.ad-note').textContent=[note,current.limited?'Limited remote preview · check host for more.':'',storageWarning].join(' ');
  q('.ad-more').hidden=rows.length<=limit;
  const items=rows.slice(0,limit);
  const sig=JSON.stringify([mode,bank,items,prefs.follow,stale]);
  if(signature===sig)return;
  signature=sig;
  const list=q('.ad-list'),focus=list.contains(document.activeElement)?document.activeElement.dataset.focus:null;
  list.replaceChildren();
  function button(parent,text,action,id){
   const b=node('button',text);b.dataset.focus=id;b.onclick=action;parent.append(b);
   if(id===focus)b.focus({preventScroll:true});
  }
  function toggle(k){
   prefs.follow=prefs.follow.includes(k)?prefs.follow.filter(x=>x!==k):[...prefs.follow,k];
   save();render();
  }
  if(mode==='follow')for(const k of prefs.follow)button(list,'Unfollow '+k,()=>toggle(k),'remove'+k);
  for(const r of items){
   const card=node('article',''),id=r.uid||r.id;
   const title=r.uid?'T'+r.at+' · '+r.source+' · '+(r.source==='WY received log'?r.id.split(' · ')[0]:r.id):r.id?r.bank.toUpperCase()+' · '+r.id+' · '+r.title:r.title;
   card.append(node('strong',title),node('div',r.text));list.append(card);
   if(r.id&&!r.uid)button(card,status==='LIVE'?'Watch live':'View camera',()=>{
    if(!current.live.some(v=>v.id===r.id))return;
    wall.pick(r.id);reveal(canvas||wall.box.querySelector('.obs-main canvas'));wall.draw(true);
   },'watch'+id);
   if(r.open)button(card,r.open.kind==='field'?'View reconstruction':'Open drone record',()=>investigate(r.open),'open'+id);
   for(const k of r.subjects||[])button(card,(prefs.follow.includes(k)?'Unfollow ':'Follow ')+k,()=>toggle(k),id+k);
  }
 }
 tab.onchange=source.onchange=()=>{limit=5;render();};
 box.ontoggle=render;
 q('.ad-more').onclick=()=>{limit+=8;render();};
 q('.ad-read').onclick=()=>{
  if(!current||current.stale)return;
  prefs.at=current.tick;prefs.seen=current.events.map(e=>e.uid);save();render();
 };
 return {box,consume(view,t){current=project(view,t);render();}};
}
root.ICARUSActivityDirector={project,unread,create};
if(typeof module==='object')module.exports=root.ICARUSActivityDirector;
})(globalThis);
