/* Existing mission slots, one shuttle and one docked collar. No second mission controller. */
(function(root){'use strict';
const entries=s=>Object.entries(s.remoteCore?.missions||{}).filter(([,m])=>!!m);
function collar(s){return s.remoteCore?.derelict?.docking==='docked'&&(!s.navigation||s.navigation.current==='HOME'&&s.navigation.phase==='orbit');}
function transfer(s,location){return location==='derelict'&&collar(s)?'collar':'shuttle';}
function shuttleInUse(s){return entries(s).some(([,m])=>m.transfer!=='collar');}
function guard(s,location,members=null){const active=entries(s);if(active.some(([loc])=>loc===location))return {ok:false,reason:'This destination already has an active team'};
 if(active.length){if(active.length>=2||!['asteroid','derelict'].includes(location)||active.some(([loc])=>!['asteroid','derelict'].includes(loc)))return {ok:false,reason:'Mission/support capacity is already assigned'};if(!collar(s)||transfer(s,location)==='shuttle'&&shuttleInUse(s))return {ok:false,reason:'Shared shuttle is occupied; a separate docked collar route is required'};}
 if(members){const booked=new Set(active.flatMap(([,m])=>m.members||[m.crew]));if(members.some(p=>booked.has(p.name)||p.expeditionId||p.expeditionAway)||new Set(members.map(p=>p.name)).size!==members.length)return {ok:false,reason:'Crew are already booked or duplicated'};
  if(active.length){const remain=s.crew.filter(p=>!booked.has(p.name)&&!members.includes(p)&&!p.expeditionId&&!p.expeditionAway&&(p.vitals?.health??0)>=60&&!p.survivalIncapacitated);if(remain.length<6||!['Engineer','Medic'].every(job=>remain.some(p=>p.job===job&&p.energy>=35)))return {ok:false,reason:'Parallel sorties require six fit crew aboard including engineering and medical coverage'};}}
 return {ok:true,transfer:transfer(s,location)};
}
const api={guard,transfer,collar,shuttleInUse};if(typeof module==='object'&&module.exports)module.exports=api;else root.ICARUSMissionCapacity=api;
})(globalThis);
