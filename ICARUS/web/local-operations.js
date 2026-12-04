/* Read-only bridge between existing local mission evidence and navigation. No scheduler. */
(function(root){'use strict';
function next(s,known){
 const b=s.unifiedWorld?.biologicalLife49;
 if(!b||s.economy?.mode==='survival'||s.economy?.allowLaunch===false)return null;
 const crew=(s.crew||[]).filter(p=>(p.vitals?.health??100)>=65&&!p.survivalIncapacitated);
 if(!['Scientist','Engineer'].every(job=>crew.some(p=>p.job===job)))return null;
 const supplies=s.interactions?.supplies;
 if(supplies&&(supplies.lab<2||supplies.tools<.8||supplies.spares<1))return null;
 const jobs=s.remoteCore?.director?.registry||[];
 const h=Object.values(b.habitats).find(h=>!h.examined&&known(h.cell)?.visited&&!jobs.some(j=>j.type==='field-biology'&&j.fieldTarget===h.cell&&j.completed));
 // A surveyed site justifies inspection; the presence/identity of hidden life never does.
 return h?{key:'habitat:'+h.cell,cell:h.cell,reason:'Previously surveyed asteroid terrain still has an unexamined biological microhabitat at sector '+h.cell}:null;
}
const api={next};if(typeof module==='object'&&module.exports)module.exports=api;else root.ICARUSLocalOperations=api;
})(globalThis);
