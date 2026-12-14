const {test}=require('node:test'), a=require('node:assert/strict');
global.ICARUSCameraOps=require('./web/camera-ops');
const {project,unread}=require('./web/activity-director');
const view=(...rooms)=>({tick:99,rooms});
const room=(id,attrs={})=>({id,name:id,camera:true,available:true,actors:[{name:'Rae',state:'repair'}],...attrs});
test('no inferred private, unlit, non-camera or lost imagery',()=>{
 const p=project(view(...[{camera:false},{available:false},{private:true},{privacyMarker:'private'},{lighting:0}].map((v,i)=>room('A0'+i,v))));
 a.equal(p.live.length,0);a.equal(p.coverage[0].total,2);a.ok(!JSON.stringify(p).includes('Rae'));
});
test('stale host withholds views and reports',()=>{
 a.equal(project(view(room('A01')),{stale:true}).live.length,0);
 a.equal(project(null).status,'STALE / awaiting host');
});
test('no mutation, ranked activity across all banks, no empty room inflation',()=>{
 const v=view(room('A01',{actors:[]}),room('WY-03',{specimens:[{id:'x',pose:'rest',family:'grazer'}]}),room('DRONE-1',{actors:[],drone:{stage:'field',battery:95}}),room('B03',{hazard:'Smoke'}));
 const before=structuredClone(v),m=project(v,{paused:true});
 a.deepEqual(m.live.map(r=>r.bank),['ship','derelict','asteroid']);a.equal(m.status,'PAUSED');a.deepEqual(v,before);
});
test('reports are dated at receipt, duplicate witness reports are merged',()=>{
 const f={id:'source',observed:3,received:97,message:'actual observation'};
 const crew=['Ada','Remy'].map(name=>({name,reports:[f]}));
 const m=project(view(),{operations:{crew}});
 a.equal(m.events.length,1);a.equal(m.events[0].at,97);a.ok(m.events[0].subjects.includes('Person / Remy'));
});
test('late archive delivery, repeated polling and earlier restored saves',()=>{
 const v=view(),e={id:'clip',at:10,camera:'DRONE-1',reason:'survey'};
 const m=project(v,{exploration:{records:[e,e]}});
 const prefs={at:90,seen:[]};a.equal(unread(m,prefs).length,1);
 prefs.seen=m.events.map(r=>r.uid);a.equal(unread(m,prefs).length,0);
 a.equal(unread({...m,tick:80},prefs).length,1);
});
test('future, unsourced and latent WY state cannot become evidence',()=>{
 const m=project(view(),{biology:{history:[{at:8,text:'hidden'},{sourceId:'B',at:101,text:'future'}]},
 surveillance:{derelict:{operation:{journal:[{at:3,text:'hidden'}],prior:'occupants'}}}});
 a.deepEqual(m.events,[]);a.ok(!JSON.stringify(m).includes('occupants'));
});
test('typed recording links never copy frame data and use existing mission identities',()=>{
 const r={id:'C',at:12,missionId:'M',camera:'BODY-1',reason:'survey',frames:[{image:'no-payload'}]};
 const m=project(view(room('BODY-1',{kind:'field',missionId:'M'})),{expeditions:{records:[r]}});
 a.deepEqual(m.events[0].open,{kind:'field',id:'C'});a.ok(!JSON.stringify(m).includes('no-payload'));
 for(const row of [...m.live,...m.events])a.ok(row.subjects.includes('Mission / M'));
});
test('repeated public journal entries and engineering evidence share one item',()=>{
 const r={id:'A',minute:510,kind:'maintenance',message:'Observed'};
 const m=project(view(),{operations:{situation:[r],missions:[r]},shipSystems:{history:[{sourceId:'A',at:30,message:'Observed',kind:'maintenance'}]}});
 a.equal(m.events.length,1);a.equal(m.events[0].source,'Engineering');a.equal(m.events[0].at,30);
});
