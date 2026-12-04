/* Two accessible status lights. Consumes received manifests, never dispatches a mission. */
(function(root){'use strict';
function create(host,activate){const box=document.createElement('section');box.className='mission-lights';box.setAttribute('aria-label','Current expedition status');const buttons=new Map();for(const id of ['asteroid','derelict']){const b=document.createElement('button');b.className='mission-light';b.dataset.missionLocation=id;b.innerHTML='<span class="mission-dot" aria-hidden="true"></span><strong></strong><span class="mission-state"></span>';b.querySelector('strong').textContent=id.toUpperCase();b.onclick=()=>activate?.(id);box.append(b);buttons.set(id,b);}host.append(box);
 function consume(rows,settings={}){for(const [id,b]of buttons){const m=rows?.find(r=>r.location===id),stale=settings.stale||!m,state=stale?'unknown':m.active?(m.label.includes('UNCONFIRMED')?'attention':'active'):'idle',text=stale?'STATUS UNKNOWN / STALE':(m.id?m.id+' · ':'')+m.label+(settings.paused?' · PAUSED':'');b.dataset.state=state;b.dataset.active=stale?'unknown':String(!!m.active);b.title=id.toUpperCase()+' · '+text;b.setAttribute('aria-label',b.title);const label=b.querySelector('.mission-state');if(label.textContent!==text)label.textContent=text;}}
 consume(null);return {box,consume};}
root.ICARUSMissionLights={create};
})(globalThis);
