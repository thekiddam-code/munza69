/* Bounded disposable wire previews, never world/save mutation or permission changes. */
(function(root){'use strict';
const bytes=x=>new TextEncoder().encode(JSON.stringify(x)).length;
function prepare(payload,limit=110000){
 const packet=JSON.parse(JSON.stringify(payload));for(const c of packet.telemetry?.exploration?.records||[])if(c.motion){c.motionAvailable=true;delete c.motion;c.framesDeferred=true;}if(bytes(packet)<=limit)return packet;
 // A fenced server restores this exact ordinary-data mirror for legacy Android clients.
 if(packet.legacy?.companion&&packet.telemetry?.companion&&JSON.stringify(packet.legacy.companion)===JSON.stringify(packet.telemetry.companion)){delete packet.legacy.companion;packet.legacyCompanionFromTelemetry=true;if(bytes(packet)<=limit)return packet;}
 const telemetry=packet.telemetry||{},counts={images:0,frames:0,records:0};
 const metadata={version:1,limited:true,policy:'Bounded remote preview; complete history and captured recordings remain on the authoritative host',omitted:counts};telemetry.transport=metadata;
 function fits(){return bytes(packet)<=limit;}
 function trimRestricted(n){
  const restricted=packet.classified;
  if(!restricted?.observations||restricted.observations.length<=n)return;
  restricted.observations=n===0?[]:restricted.observations.slice(-n);
  if(!restricted.previewLimited)for(const room of restricted.rooms||[])room.provenance=(room.provenance||'Restricted sensor')+' · Historical report preview limited; original records retained on host';
  restricted.previewLimited=true; // Never expose restricted contents/counts in ordinary metadata.
 }

 const images=[];for(const group of [telemetry.exploration?.records,telemetry.expeditions?.records])for(const c of group||[])for(const f of c.frames||[])if(f.image)images.push(f);
 const retainedImage=images.at(-1);
 function omitImage(f){delete f.image;f.presentation='SOURCE-STATE RECONSTRUCTION · captured pixels deferred from this telemetry preview';counts.images++;}
 for(const f of images){if(fits())return packet;if(f!==retainedImage)omitImage(f);}
 // Keep identities, live conditions, all known map sectors, commands and receipts.
 // Only reduce duplicated historical previews, in newest-first/oldest-first order as appropriate.
 function trim(holder,key,n,newestFirst=false){const a=holder?.[key];if(!Array.isArray(a)||a.length<=n)return;counts.records+=a.length-n;holder[key]=n===0?[]:newestFirst?a.slice(0,n):a.slice(-n);}
 for(const n of [3,2,1]){
  for(const person of telemetry.operations?.crew||[]){for(const key of ['reports','assessments','relationships','missions'])trim(person,key,n,['reports','assessments'].includes(key));}
  if(fits())return packet;trim(telemetry.operations,'situation',Math.max(2,n),true);trim(telemetry.operations,'missions',Math.max(2,n));trim(telemetry.operations,'research',Math.max(1,n));
  trim(telemetry.exploration,'history',Math.max(2,n));trim(telemetry.expeditions,'history',Math.max(2,n));
  trim(telemetry.shipSystems,'history',n);trim(telemetry.biology,'history',n);
  // The compatibility DTO repeats these histories; bound its copy as well.
  trim(packet.legacy?.biology,'history',n);trim(packet.legacy?.companion,'activity',n,true);trim(packet.legacy,'events',n,true);
  trimRestricted(n);
  if(fits())return packet;
 }
 for(const group of [telemetry.exploration?.records,telemetry.expeditions?.records])for(const c of group||[]){if(fits())return packet;const frames=c.frames||[];if(frames.length>1){c.frameCount=c.frameCount||frames.length;counts.frames+=frames.length-1;c.frames=frames.includes(retainedImage)?[retainedImage]:frames.slice(-1);}}
 if(fits())return packet;
 if(retainedImage?.image)omitImage(retainedImage);
 if(fits())return packet;
 // If even bounded source-state evidence is too big, retain record provenance and
 // advertise that this packet is metadata-only; do not delete the actual recording.
 for(const group of [telemetry.exploration?.records,telemetry.expeditions?.records])for(const c of group||[]){if(fits())return packet;if(c.frames?.length){c.frameCount=c.frameCount||c.frames.length;counts.frames+=c.frames.length;c.frames=[];c.previewUnavailable='Preview deferred to the host; original recording is retained';}}
 if(fits())return packet;
 for(const person of telemetry.operations?.crew||[]){for(const key of ['reports','assessments','relationships','missions'])trim(person,key,0);person.previewLimited=true;}
 if(fits())return packet;
 // Last resort: defer additional historical previews, never live camera/crew/system state.
 trim(telemetry.shipSystems,'history',0);trim(telemetry.biology,'history',0);
 trim(telemetry.companion,'activity',1,true);trim(telemetry,'events',1,true);
 if(fits())return packet;
 trim(packet.legacy?.biology,'history',0);trim(packet.legacy?.companion,'activity',0);trim(packet.legacy,'events',0);trimRestricted(0);
 if(fits())return packet;
 const error=Error('Remote telemetry preview exceeds its '+limit+' byte budget ('+bytes(packet)+' bytes); saved voyage and recordings are unchanged');error.name='TelemetryPreviewError';throw error;
}
const api={prepare,bytes};if(typeof module==='object'&&module.exports)module.exports=api;else root.ICARUSTelemetryPacket=api;
})(globalThis);
