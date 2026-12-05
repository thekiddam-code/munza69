/* Bounded stopovers inside the existing expedition clock. No new transport or crew scheduler. */
(function(root){'use strict';
const phases=['approach','service','exit'],services=['rest','inspection'],limit=48;
const camp=s=>s.forwardOperations?.deployment?.camp;
function present(s,m){return s.crew.filter(p=>m.members.includes(p.name)&&p.expeditionAway==='asteroid'&&p.fieldPosition===0&&p.vitals.health>0&&!p.survivalIncapacitated);}
function record(s,m,a,outcome,env){const c=camp(s);if(!c)return;c.serviceHistory=c.serviceHistory||[];const row={at:s.tick,person:a.name,missionId:m.id,facility:a.facility,service:a.service,outcome,cost:a.paid||{},repairSpares:a.repairSpares||0,powerUsed:a.powerUsed||0};c.serviceHistory.push(row);c.serviceHistory=c.serviceHistory.slice(-32);env.record?.('mission',a.name+' '+outcome+' '+(a.service==='rest'?'suit-safe camp rest / ration break':'field equipment inspection')+'.',{campService:row,missionId:m.id,location:0});}
function close(s,m,env){const c=camp(s);if(!c)return;for(const a of c.occupants.filter(a=>a.missionId===m.id))record(s,m,a,'interrupted',env||{});c.occupants=c.occupants.filter(a=>a.missionId!==m.id);}
function stop(s,m,env={}){close(s,m,env);if(m.ops44?.campVisit)m.ops44.campVisit.finished=true;}
function step(s,m,env={}){const c=camp(s),o=m.ops44,v=s.forwardOperations?.vehicle;
 if(!c||c.stage!=='deployed'||o.node!==0||o.edge||!['field','stranded'].includes(o.stage)){if(c?.occupants?.some(a=>a.missionId===m.id))stop(s,m,env);return false;}
 const ps=present(s,m);for(const a of c.occupants.slice())if(a.missionId!==m.id||!ps.some(p=>p.name===a.name)){record(s,m,a,'interrupted / crew unavailable',env);c.occupants=c.occupants.filter(q=>q!==a);}
 let visit=o.campVisit;if(!visit){if(o.returning||o.freight?.kind==='recovery'||ps.length<2)return false;visit=o.campVisit={served:[],elapsed:0,finished:false,lastTick:-1,watch:null};}
 if(visit.finished&&!c.occupants.length)return false;
 if(visit.lastTick===s.tick)return c.occupants.length>0;visit.lastTick=s.tick;visit.elapsed++;
 const site=s.asteroidExploration.rooms[0],unsafe=site.blocked||site.field.stability<.8||site.field.radiation>.05||ps.length<2,evacuate=o.returning||unsafe||visit.elapsed>=limit||o.freight?.kind==='recovery';
 for(const a of c.occupants){const p=ps.find(p=>p.name===a.name);if(!p)continue;const q=c.objects.find(q=>q.id===a.facility);
  if((evacuate||!c.powered||v.battery<.02||!q||q.condition<60)&&a.stage!=='exit'){a.stage='exit';a.progress=0;a.outcome='interrupted';}
  a.progress++;
  if(a.stage==='approach'){p.task='Approaching camp '+(a.service==='rest'?'shelter entrance':'equipment station');if(a.progress>=2){if(a.service==='rest'&&(v.stock.food<.1||v.stock.water<.2)){a.stage='exit';a.outcome='interrupted / supplies unavailable';a.progress=0;}else{if(a.service==='rest'){v.stock.food=Math.max(0,v.stock.food-.1);v.stock.water=Math.max(0,v.stock.water-.2);a.paid={food:.1,water:.2};}a.stage='service';a.progress=0;}}}
  else if(a.stage==='service'){v.battery=Math.max(0,v.battery-.02);v.used+=.02;a.powerUsed=(a.powerUsed||0)+.02;p.task=a.service==='rest'?'Sheltered suit-safe rest and ration break':'Inspecting camp equipment / service console';if(a.service==='rest'){p.energy=Math.min(100,p.energy+.7);p.vitals.fatigue=Math.max(0,(p.vitals.fatigue||0)-.5);}else p.energy=Math.max(0,p.energy-.04);
   if(a.progress>=8){if(a.service==='inspection'){q.inspectedAt=s.tick;if(p.job==='Engineer'&&q.condition<95&&v.stock.spares>=.1){v.stock.spares=Math.max(0,v.stock.spares-.1);q.condition=Math.min(100,q.condition+4);a.repairSpares=.1;}}a.stage='exit';a.progress=0;a.outcome='completed';}}
  else {p.task='Exiting camp service station / rejoining expedition';if(a.progress>=2){record(s,m,a,a.outcome||'interrupted',env);visit.served.push(a.name);c.occupants=c.occupants.filter(q=>q!==a);}}
 }
 if(!evacuate&&!visit.finished&&c.powered&&v.battery>=.24){const available=ps.filter(p=>!c.occupants.some(a=>a.name===p.name));available.sort((a,b)=>a.energy-b.energy||a.name.localeCompare(b.name));
  for(const p of available){if(c.occupants.length>=ps.length-1||visit.served.includes(p.name))continue;const rest=p.energy<85||(p.vitals.fatigue||0)>25;const service=rest?'rest':p.job==='Engineer'?'inspection':null;if(!service)continue;if(service==='rest'&&(v.stock.food<.1||v.stock.water<.2))continue;const q=c.objects.find(q=>q.stage==='erected'&&q.condition>=60&&(service==='rest'?q.kind==='sleepingTents':q.kind==='portablePower')&&!c.occupants.some(a=>a.facility===q.id)&&(service!=='inspection'||q.inspectedAt===undefined||s.tick-q.inspectedAt>=120));if(!q)continue;
   c.occupants.push({name:p.name,missionId:m.id,facility:q.id,service,stage:'approach',progress:0,started:s.tick});p.task='Approaching camp service station';
  }
 }
 const watch=ps.filter(p=>!c.occupants.some(a=>a.name===p.name)).sort((a,b)=>a.name.localeCompare(b.name))[0];visit.watch=watch?.name||null;if(c.occupants.length&&watch)watch.task='Camp lookout / monitoring expedition return reserves';
 if(evacuate||!c.occupants.length)visit.finished=true;
 return c.occupants.length>0;
}
function activity(s,name){const a=camp(s)?.occupants.find(a=>a.name===name);if(!a)return null;const c=camp(s),tents=c.objects.filter(q=>['medicalTent','sleepingTents'].includes(q.kind)),index=tents.findIndex(q=>q.id===a.facility),x=a.service==='rest'?154+Math.max(0,index)*69:105;return {hidden:a.service==='rest'&&a.stage==='service',state:a.stage==='service'?'console':'light-walk',x:a.stage==='approach'?120+(x-120)*a.progress/2:a.stage==='exit'?x+(120-x)*a.progress/2:x,y:186,label:a.stage+' / '+a.service};}
function valid(s){const c=camp(s),m=s.remoteCore?.missions?.asteroid,o=m?.ops44;if(!c)return true;if(!Array.isArray(c.objects)||c.objects.some(q=>!q||typeof q!=='object'))return false;if(!Array.isArray(c.occupants)||c.occupants.length>20||new Set(c.occupants.map(a=>a?.name)).size!==c.occupants.length)return false;for(const a of c.occupants)if(!a||typeof a.name!=='string'||typeof a.missionId!=='string'||a.missionId!==m?.id||o?.node!==0||!s.crew.some(p=>p.name===a.name&&m.members.includes(a.name)&&p.fieldPosition===0&&p.expeditionAway==='asteroid')||!c.objects.some(q=>q.id===a.facility)||!services.includes(a.service)||!phases.includes(a.stage)||!Number.isInteger(a.progress)||a.progress<0||a.progress>8||!Number.isFinite(a.started)||a.started<0||a.started>s.tick||a.paid!==undefined&&(a.paid.food!==.1||a.paid.water!==.2)||a.powerUsed!==undefined&&(!Number.isFinite(a.powerUsed)||a.powerUsed<0||a.powerUsed>.160001))return false;
 if(c.objects.some(q=>q.inspectedAt!==undefined&&(!Number.isFinite(q.inspectedAt)||q.inspectedAt<0||q.inspectedAt>s.tick)))return false;
 if(c.serviceHistory!==undefined&&(!Array.isArray(c.serviceHistory)||c.serviceHistory.length>32||c.serviceHistory.some(r=>!r||typeof r.person!=='string'||typeof r.outcome!=='string'||r.outcome.length>128||!services.includes(r.service)||!Number.isFinite(r.at)||r.at<0||r.at>s.tick)))return false;
 const v=o?.campVisit;return !v||Array.isArray(v.served)&&v.served.length<=20&&v.served.every(n=>typeof n==='string')&&Number.isInteger(v.elapsed)&&v.elapsed>=0&&v.elapsed<=limit+3&&typeof v.finished==='boolean'&&Number.isInteger(v.lastTick)&&v.lastTick<=s.tick;
}
const api={step,stop,activity,valid,present};if(typeof module==='object'&&module.exports)module.exports=api;else root.ICARUSCampLife=api;
})(globalThis);
