/* Local library + render-only host playback. Private preview has NO host playback path. */
(function(root){'use strict';const cache=root.UmbraSoundCache,$=id=>document.getElementById(id);let library={revision:0,sounds:[],devices:[],output:null},online=false,busy=false,editing=null,candidate=null,bindings=[],generation=0,context=null,source=null,gain=null,previewButton=null;
const blobs=new Map(),decoded=new Map();let syncTime=0;
const toggle=document.createElement('button');toggle.id='soundboard-toggle';toggle.textContent='Soundboard';toggle.setAttribute('aria-expanded','false');toggle.setAttribute('aria-controls','soundboard');toggle.hidden=true;
const box=document.createElement('section');box.id='soundboard';box.hidden=true;box.setAttribute('aria-label','Soundboard');box.innerHTML=`<div class="sb-toolbar"><h2>UMBRA // SOUNDBOARD</h2><div class="sb-window-controls"><button id="sb-fullscreen" type="button"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M9 4H4v5m11-5h5v5M4 15v5h5m11-5v5h-5"/></svg><span>Fullscreen</span></button><button id="sb-close" aria-label="Close soundboard">×</button></div></div>
<div class="sb-toolbar"><button id="sb-add">Add Sound</button><button id="sb-bulk-add">Add many sounds</button><button id="sb-refresh">Refresh library</button><button id="sb-stop">Stop all soundboard audio</button><a href="https://www.myinstants.com/en/index/us/" target="_blank" rel="noopener noreferrer">Discover sounds ↗</a></div>
<p id="sb-status" class="sb-notice" role="status">Loading local library…</p><p class="sb-notice">Tap: selected Windows render output. Hold: PRIVATE preview on this terminal; release to stop. Use terminal headphones. Game-chat injection is pending 4.8C.</p>
<div class="sb-columns"><label>Category<select id="sb-category"><option value="">All categories</option></select></label><label><input type="checkbox" id="sb-favorites"> Favorites only</label></div><div id="sb-grid" class="sb-grid"></div>
<details><summary>Playback output / terminal cache</summary><p id="sb-output-status" class="sb-notice"></p><label>Explicit Windows render output<select id="sb-output"></select></label><button id="sb-output-save">Use selected output</button><p class="sb-notice">This changes only UMBRA's clip output. It never changes Windows defaults or Sonar. Existing loopback/acoustic routing must be verified on your hardware. Private preview never calls this output.</p><button id="sb-clear">Clear this terminal's sound cache</button></details>
<div id="sb-editor" class="sb-form" hidden><h3 id="sb-editor-title">Add Sound</h3><div id="sb-import"><label>Upload audio (max 8 MiB / 30 seconds)<input id="sb-file" type="file" accept="audio/*,.wav,.mp3,.ogg,.m4a,.flac"></label><label>Myinstants public sound-page URL<input id="sb-url" type="url" placeholder="https://www.myinstants.com/en/instant/…/"></label><button id="sb-link">Retrieve sound</button></div>
<label>Name<input id="sb-name" maxlength="48" required></label><div class="sb-columns"><label>Category<input id="sb-edit-category" maxlength="32" value="General" required></label><label>Icon<select id="sb-icon"></select></label></div><label>Volume <output id="sb-volume-label">35%</output><input id="sb-volume" type="range" min="0" max="100" value="35"></label><label><input id="sb-favorite" type="checkbox"> Favorite</label><label id="sb-rights-label"><input id="sb-rights" type="checkbox"> I have permission to store and use this audio.</label><p id="sb-import-status" class="sb-notice" role="status"></p><div class="sb-toolbar"><button id="sb-preview">Preview privately</button><button id="sb-save">Save sound</button><button id="sb-cancel">Cancel</button><button id="sb-up">Move earlier</button><button id="sb-down">Move later</button><button id="sb-delete" class="sb-danger">Delete sound</button></div></div>`;
document.body.append(toggle,box);for(const name of ['play','game','timer','connection','info','camera','crew','power','volume','none']){const o=document.createElement('option');o.value=name;o.textContent=name;$('sb-icon').append(o);}
function status(message){$('sb-status').textContent=message;}
// Writes may wait for the verified PC library backup. Never replay a timed-out write.
async function request(path,body){
 const token=localStorage.getItem('remoteDeckToken');if(!token)throw Error('Pair this terminal first');
 const durable=['backup','import','edit','delete','reorder','output'].includes(path),controller=new AbortController();
 let timedOut=false;const timer=setTimeout(()=>{timedOut=true;controller.abort();},durable?180000:path==='link'?25000:10000);
 try{
  const r=await fetch('/api/sounds/'+path,{method:body===undefined?'GET':'POST',headers:{Authorization:'Bearer '+token,...(body===undefined?{}:{'Content-Type':'application/json'})},body:body===undefined?undefined:JSON.stringify(body),signal:controller.signal});
  const d=await r.json();if(!r.ok){const error=Error(d.error||'Sound request failed');error.status=r.status;throw error;}return d;
 }catch(e){
  if(timedOut&&durable)throw Error('PC save not confirmed before the timeout. It may still complete. Close this edit and Refresh library before retrying. No automatic retry was sent.');
  throw e;
 }finally{clearTimeout(timer);}
}
function audioContext(){if(!context){const C=root.AudioContext||root.webkitAudioContext;if(!C)throw Error('Web Audio unavailable in this browser');context=new C();}return context;}
function stopPreview(){generation++;if(source){try{source.stop();}catch{}source.disconnect();source=null;}if(gain){gain.disconnect();gain=null;}if(previewButton)previewButton.dataset.preview='false';previewButton=null;}
function prepare(){try{audioContext().resume().catch(e=>status('Private preview unavailable: '+e.message));}catch(e){status(e.message);}}
function rememberBlob(id,blob){blobs.set(id,blob);while(blobs.size>8)blobs.delete(blobs.keys().next().value);}
async function audioBlob(item){if(blobs.has(item.id))return blobs.get(item.id);let blob;try{blob=await cache.get('audio:'+item.id);}catch{}if(!blob){const r=await fetch('/api/sounds/audio?id='+encodeURIComponent(item.id),{headers:{Authorization:'Bearer '+localStorage.getItem('remoteDeckToken')}});if(!r.ok){const d=await r.json();throw Error(d.error||'Audio unavailable');}blob=await r.blob();if(blob.size>1440044||blob.type!=='audio/wav')throw Error('Stored clip exceeds safe format limits');try{await cache.set('audio:'+item.id,blob);}catch{status('Clip available this session; terminal cache is full/unavailable. Server library remains intact.');}}rememberBlob(item.id,blob);return blob;}
async function preview(item,button,blob=null){stopPreview();const token=generation;previewButton=button;button.dataset.preview='true';status('PRIVATE PREVIEW · this terminal only · no host-play command'+(item.id==='candidate'&&root.UmbraAudioProfile?.enabled?' · Unsaved clip uses raw gain; save then hold for calibrated preview.':''));try{if(root.UmbraAudioProfile?.invalid)throw Error('Audio profile is invalid; preserve/export library and inspect host settings before playback');const ctx=audioContext();await ctx.resume();let buffer=decoded.get(item.id),previewVolume=item.volume;if(root.UmbraAudioProfile?.enabled&&item.id!=='candidate'){
 const r=await fetch('/api/audio/processed?id='+encodeURIComponent(item.id)+'&volume='+encodeURIComponent(item.volume),{headers:{Authorization:'Bearer '+localStorage.getItem('remoteDeckToken')}});if(!r.ok)throw Error('Processed preview unavailable; no raw fallback while normalization is enabled');previewVolume=Number(r.headers.get('X-Umbra-Preview-Gain'));if(!Number.isFinite(previewVolume)||previewVolume<0||previewVolume>1)throw Error('Invalid processed-preview gain');buffer=await ctx.decodeAudioData(await r.arrayBuffer());
 }if(!buffer){const data=blob||await audioBlob(item);buffer=await ctx.decodeAudioData(await data.arrayBuffer());if(item.id!=='candidate'){decoded.set(item.id,buffer);if(decoded.size>4)decoded.delete(decoded.keys().next().value);}}if(token!==generation)return;source=ctx.createBufferSource();gain=ctx.createGain();gain.gain.setValueAtTime(0,ctx.currentTime);gain.gain.linearRampToValueAtTime(previewVolume,ctx.currentTime+.01);source.buffer=buffer;source.connect(gain);gain.connect(ctx.destination);const current=source;source.onended=()=>{if(source===current)stopPreview();};source.start();}catch(e){if(token===generation){stopPreview();status('Private preview failed: '+e.message);}}}
function cancelGestures(){for(const binding of bindings)binding.cancel();stopPreview();}
async function tap(item,button){stopPreview();if(button.disabled)return;button.disabled=true;button.dataset.playing='true';try{const id=root.crypto?.randomUUID?.()||('sound_'+Date.now()+'_'+Math.random().toString(36).slice(2));const result=await request('play',{id:item.id,requestId:id});status((result.state==='playing'?'PLAYING':'Playback '+result.state)+' · '+item.name+' · Windows render output only; game-chat injection not configured');}catch(e){status('Normal playback failed: '+e.message+' · Private cached preview remains separate.');}finally{button.disabled=false;button.dataset.playing='false';}}
function node(tag,text){const n=document.createElement(tag);if(text!==undefined)n.textContent=text;return n;}
function render(){for(const binding of bindings)binding.destroy();bindings=[];const oldCategory=$('sb-category').value;const options=[node('option','All categories'),...new Set(library.sounds.map(s=>s.category))].map((o,i)=>{if(typeof o==='string'){const n=node('option',o);n.value=o;return n;}o.value='';return o;});$('sb-category').replaceChildren(...options);$('sb-category').value=oldCategory;
 const items=[];for(const item of library.sounds){if(($('sb-category').value&&item.category!==$('sb-category').value)||($('sb-favorites').checked&&!item.favorite))continue;const card=node('div');card.className='sb-card';const play=node('button');play.className='sb-sound';play.dataset.sound=item.id;play.setAttribute('aria-label','Play '+item.name+'; hold for private preview');play.title=item.name+' · '+item.duration.toFixed(2)+'s · hold for private preview';if(item.icon!=='none'&&root.UmbraIcons?.names.includes(item.icon))play.append(root.UmbraIcons.svg(item.icon));play.append(node('span',(item.favorite?'★ ':'')+item.name));const edit=node('button','Customize');edit.className='sb-edit';edit.setAttribute('aria-label','Customize '+item.name);edit.onclick=()=>editSound(item);card.append(play,edit);bindings.push(root.UmbraSoundGestures.bind(play,{prepare,tap:()=>tap(item,play),preview:()=>preview(item,play),stop:stopPreview}));items.push(card);}$('sb-grid').replaceChildren(...items);if(!library.sounds.length)$('sb-grid').append(node('p','No sounds yet. Select Add Sound.'));
 $('sb-output').replaceChildren(...(library.devices||[]).map(d=>{const o=node('option',d.name);o.value=String(d.id);return o;}));if(library.output)$('sb-output').value=String(library.output.id);$('sb-output-status').textContent=(library.output?'Selected: '+library.output.name:'No output selected; normal taps are blocked until configured.')+(library.deviceError?' · '+library.deviceError:'')+' Playback: '+(library.player?.state||'idle')+(library.player?.error?' · '+library.player.error:'')+' Private preview uses this terminal’s current output/headphones.';
}
async function sync(){if(busy||!box.hidden&&!$('sb-editor').hidden||box.querySelector('input:focus,select:focus,textarea:focus')||bindings.some(b=>b.active))return;busy=true;try{await initialCache;const d=await request('library');if(library.sounds.length&&((!d.storage?.library_present&&!d.sounds.length)||d.revision<library.revision)){for(const id of ['sb-add','sb-bulk-add','sb-save','sb-output-save'])$(id).disabled=true;status('STORAGE CONFLICT · Server library is missing or older than this terminal cache. Existing cache retained. Back up and copy the original soundboard_data folder; do not reset or import a replacement.');return;}for(const id of ['sb-add','sb-bulk-add','sb-save','sb-output-save'])$(id).disabled=false;online=true;syncTime=Date.now();library=d;root.UmbraAudioProfile=d.audio_profile||root.UmbraAudioProfile;await cache.set('library',d).catch(()=>{});await cache.prune(d.sounds.map(s=>s.id)).catch(()=>{});const keep=new Set(d.sounds.map(s=>s.id));for(const id of blobs.keys())if(!keep.has(id))blobs.delete(id);for(const id of decoded.keys())if(!keep.has(id))decoded.delete(id);render();status(d.audio_error?'Audio settings error (library preserved): '+d.audio_error:d.player?.error?'Windows playback error: '+d.player.error+' · Library files retained.':'Library synchronized · '+d.sounds.length+' sounds · '+d.routing);}catch(e){online=false;status('OFFLINE / '+e.message+' · Cached private previews remain available. Normal Windows playback requires the server.');}finally{busy=false;}}
function showEditor(show){$('sb-editor').hidden=!show;cancelGestures();if(!show){editing=null;candidate=null;$('sb-file').value='';}}
function editSound(item){editing=item.id;candidate=null;$('sb-editor-title').textContent='Customize sound';$('sb-import').hidden=true;$('sb-rights-label').hidden=true;$('sb-name').value=item.name;$('sb-edit-category').value=item.category;$('sb-icon').value=item.icon;$('sb-volume').value=String(item.volume*100);$('sb-volume-label').value=Math.round(item.volume*100)+'%';$('sb-favorite').checked=item.favorite;$('sb-import-status').textContent=item.source+' · '+item.format;for(const id of ['sb-delete','sb-up','sb-down'])$(id).hidden=false;showEditor(true);$('sb-name').focus();}
function add(){importGeneration++;$('sb-save').disabled=false;$('sb-link').disabled=false;editing=null;candidate=null;$('sb-editor-title').textContent='Add Sound';$('sb-import').hidden=false;$('sb-rights-label').hidden=false;$('sb-name').value='';$('sb-edit-category').value='General';$('sb-icon').value='play';$('sb-volume').value='35';$('sb-volume-label').value='35%';$('sb-favorite').checked=false;$('sb-rights').checked=false;$('sb-import-status').textContent='Select a local audio file or retrieve a supported Myinstants page. Files are converted to 24 kHz mono PCM16; max 30 seconds.';for(const id of ['sb-delete','sb-up','sb-down'])$(id).hidden=true;showEditor(true);$('sb-file').value='';$('sb-url').value='';}
function fields(){return {name:$('sb-name').value.trim(),category:$('sb-edit-category').value.trim(),icon:$('sb-icon').value,volume:Number($('sb-volume').value)/100,favorite:$('sb-favorite').checked};}
async function metadataDuration(blob){const url=URL.createObjectURL(blob);try{return await new Promise((resolve,reject)=>{const a=new Audio();const timer=setTimeout(()=>done(Error('Audio metadata timed out')),8000);function done(error){clearTimeout(timer);a.removeAttribute('src');a.load();error?reject(error):resolve(a.duration);}a.preload='metadata';a.onloadedmetadata=()=>{const duration=a.duration;if(!Number.isFinite(duration)||duration<=0||duration>30){done(Error('Clip must have a known duration of at most 30 seconds'));return;}clearTimeout(timer);a.removeAttribute('src');a.load();resolve(duration);};a.onerror=()=>done(Error('Unsupported audio file'));a.src=url;});}finally{URL.revokeObjectURL(url);}}
async function convert(blob,name,provenance){if(blob.size>8*1024*1024)throw Error('File exceeds 8 MiB');await metadataDuration(blob);const ctx=audioContext(),buffer=await ctx.decodeAudioData(await blob.arrayBuffer());if(buffer.duration>30||buffer.length<1)throw Error('Decoded sound exceeds 30 seconds');const offline=new OfflineAudioContext(1,Math.ceil(buffer.duration*24000),24000),s=offline.createBufferSource();s.buffer=buffer;s.connect(offline.destination);s.start();const out=await offline.startRendering(),samples=out.getChannelData(0),bytes=new ArrayBuffer(44+samples.length*2),v=new DataView(bytes);const write=(at,text)=>{for(let i=0;i<text.length;i++)v.setUint8(at+i,text.charCodeAt(i));};write(0,'RIFF');v.setUint32(4,bytes.byteLength-8,true);write(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,24000,true);v.setUint32(28,48000,true);v.setUint16(32,2,true);v.setUint16(34,16,true);write(36,'data');v.setUint32(40,samples.length*2,true);for(let i=0;i<samples.length;i++){const x=Math.max(-1,Math.min(1,samples[i]));v.setInt16(44+i*2,Math.round(x<0?x*32768:x*32767),true);}return {candidate:{blob:new Blob([bytes],{type:'audio/wav'}),source:provenance},name:name.slice(0,48),message:'Ready to preview/save · '+buffer.duration.toFixed(2)+'s · converted 24 kHz mono PCM16. Original source is not stored separately.'};}
let importGeneration=0;async function importing(fn){const g=++importGeneration;$('sb-save').disabled=true;$('sb-link').disabled=true;candidate=null;try{const result=await fn(g);if(g!==importGeneration||$('sb-editor').hidden||editing)return;candidate=result.candidate;$('sb-name').value=result.name;$('sb-import-status').textContent=result.message;}catch(e){if(g===importGeneration)$('sb-import-status').textContent=e.message;}finally{if(g===importGeneration){$('sb-save').disabled=false;$('sb-link').disabled=false;}}}
$('sb-file').onchange=()=>{const file=$('sb-file').files[0];if(file)importing(()=>convert(file,file.name.replace(/\.[^.]+$/,''),'Local upload: '+file.name.slice(0,200)));};
$('sb-link').onclick=()=>importing(async()=>{if(!$('sb-rights').checked)throw Error('Confirm permission to use this audio first');$('sb-import-status').textContent='Retrieving permitted public audio…';const d=await request('link',{url:$('sb-url').value.trim(),permission:true});const raw=Uint8Array.from(atob(d.audio),c=>c.charCodeAt(0));return convert(new Blob([raw],{type:d.mime}),d.name,d.source);});
async function base64(blob){const bytes=new Uint8Array(await blob.arrayBuffer());let text='';for(let i=0;i<bytes.length;i+=8192)text+=String.fromCharCode(...bytes.subarray(i,i+8192));return btoa(text);}
async function change(operation,payload){const d=await request(operation,{...payload,revision:library.revision});library={...library,...d};await cache.set('library',library).catch(()=>{});render();return d;}
async function selectOutput(device){if($('sb-output-save').disabled)throw Error('Resolve the server library conflict before changing playback output');if(!device||!library.devices.some(d=>d.id===device.id&&d.name===device.name))throw Error('Select a currently available Windows playback/render endpoint, not a microphone input');stopPreview();return change('output',{device});}
$('sb-save').onclick=async()=>{const b=$('sb-save');if(b.disabled)return;b.disabled=true;$('sb-import-status').textContent='Saving on the PC… A verified backup of a large library may take several minutes. Please wait; do not submit again.';try{if(editing){await change('edit',{id:editing,fields:fields()});}else{if(!candidate)throw Error('Import an audio file first');const data=await change('import',{fields:fields(),audio:await base64(candidate.blob),permission:$('sb-rights').checked,source:candidate.source});const item=data.sounds.at(-1);rememberBlob(item.id,candidate.blob);await cache.set('audio:'+item.id,candidate.blob).catch(()=>{});}showEditor(false);status('Sound saved on the PC and cached on this terminal.');}catch(e){$('sb-import-status').textContent=e.message;}finally{b.disabled=false;}};
$('sb-preview').onclick=async()=>{prepare();if(source){stopPreview();return;}const item=editing?library.sounds.find(s=>s.id===editing):{id:'candidate',volume:fields().volume};if(!editing&&!candidate){$('sb-import-status').textContent='Choose audio first';return;}await preview({...item,volume:fields().volume},$('sb-preview'),candidate?.blob);};
$('sb-delete').onclick=async()=>{if(!editing||!confirm('Delete this sound from the PC library?'))return;const id=editing;try{await change('delete',{id});blobs.delete(id);decoded.delete(id);await cache.remove('audio:'+id).catch(()=>{});showEditor(false);status('Sound deleted. Previously cached copies on other terminals require cache clearing there.');}catch(e){$('sb-import-status').textContent=e.message;}};
async function move(delta){const ids=library.sounds.map(s=>s.id),i=ids.indexOf(editing),j=i+delta;if(j<0||j>=ids.length)return;[ids[i],ids[j]]=[ids[j],ids[i]];try{await change('reorder',{ids});$('sb-import-status').textContent='Order saved';}catch(e){$('sb-import-status').textContent=e.message;}}
$('sb-up').onclick=()=>move(-1);$('sb-down').onclick=()=>move(1);$('sb-volume').oninput=()=>$('sb-volume-label').value=$('sb-volume').value+'%';$('sb-add').onclick=add;$('sb-cancel').onclick=()=>{importGeneration++;showEditor(false);$('sb-save').disabled=false;$('sb-link').disabled=false;};$('sb-category').onchange=render;$('sb-favorites').onchange=render;
$('sb-output-save').onclick=async()=>{try{const device=library.devices.find(d=>String(d.id)===$('sb-output').value);await selectOutput(device);status('UMBRA output selected. Windows defaults and Sonar are unchanged.');}catch(e){status(e.message);}};
$('sb-stop').onclick=async()=>{cancelGestures();try{await request('stop',{});status('All UMBRA soundboard playback stopped; no microphone routing was changed.');}catch(e){status('Private preview stopped. Host stop unavailable: '+e.message);}};
$('sb-clear').onclick=async()=>{cancelGestures();blobs.clear();decoded.clear();try{await cache.clear();status('This terminal’s sound cache cleared. PC library and ICARUS saves are untouched.');}catch(e){status('Persistent terminal cache was not cleared: '+e.message+' · Session buffers cleared; PC library and ICARUS saves untouched.');}};$('sb-refresh').onclick=()=>{if(!$('sb-editor').hidden){status('Finish or cancel the edit before refreshing');return;}sync();};
const fullscreenButton=$('sb-fullscreen');
fullscreenButton.hidden=!document.fullscreenEnabled||typeof box.requestFullscreen!=='function';
fullscreenButton.onclick=async()=>{
 try{
  if(document.fullscreenElement===box)await document.exitFullscreen();
  else await box.requestFullscreen();
 }catch{status('Browser fullscreen is unavailable. The soundboard still fills this tab.');}
};
document.addEventListener('fullscreenchange',()=>{
 fullscreenButton.querySelector('span').textContent=document.fullscreenElement===box?'Exit fullscreen':'Fullscreen';
});
function close(){
 if(box.hidden)return;
 bulkCancel=true;box.hidden=true;toggle.setAttribute('aria-expanded','false');cancelGestures();
 if(document.fullscreenElement===box)document.exitFullscreen().catch(()=>{});
 if(!toggle.hidden)toggle.focus();
}
$('sb-close').onclick=close;
toggle.onclick=()=>{
 if(!box.hidden){close();return;}
 box.hidden=false;box.scrollTop=0;toggle.setAttribute('aria-expanded','true');$('sb-close').focus();sync();
};
function department(){const allowed=!!localStorage.getItem('remoteDeckToken')&&['rocket','fortnite','minecraft','icarus'].includes(document.body.dataset.umbraTab);toggle.hidden=!allowed;if(!allowed)close();}const oldOpen=root.umbraOpenTab;root.umbraOpenTab=function(tab){oldOpen(tab);department();};for(const type of ['blur','pagehide'])root.addEventListener(type,cancelGestures);document.addEventListener('visibilitychange',()=>{if(document.hidden)cancelGestures();});document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!box.hidden&&document.fullscreenElement!==box)close();});

// Batch orchestration only: reuse the existing converter, authenticated import,
// revision checks and verified backup. No second library, player or audio route.
let bulkRunning=false,bulkCancel=false;
const bulk=node('section');bulk.id='sb-bulk';bulk.className='sb-form';bulk.hidden=true;
bulk.innerHTML=`<h3>Import many sounds</h3><p>Choose up to 512 files. Files are converted one at a time with the existing converter: 8 MiB source / 30 seconds per clip. The library supports 512 sounds / 256 MiB. No playback or output change occurs.</p>
<label>Audio files<input id="sb-bulk-files" type="file" multiple accept="audio/*,.wav,.mp3,.ogg,.m4a,.flac"></label>
<label>Or choose an audio folder<input id="sb-bulk-folder" type="file" multiple webkitdirectory></label>
<label>Category<input id="sb-bulk-category" maxlength="32" value="General"></label>
<label>Volume<input id="sb-bulk-volume" type="range" min="0" max="100" value="35"></label>
<label><input id="sb-bulk-rights" type="checkbox"> I have permission to store and use these files.</label>
<label><input id="sb-bulk-duplicates" type="checkbox"> Allow duplicates (otherwise matching stored audio is skipped)</label>
<p id="sb-bulk-status" class="sb-notice" role="status">Select files. Existing sounds, output and audio settings are retained.</p>
<div class="sb-toolbar"><button id="sb-bulk-start">Import selected files</button><button id="sb-bulk-cancel">Close</button></div><ol id="sb-bulk-results"></ol>`;
box.insertBefore(bulk,$('sb-grid'));
let bulkFiles=[];
function selectBulk(files){if(bulkRunning)return;bulkFiles=Array.from(files);$('sb-bulk-status').textContent=bulkFiles.length+' files selected. Up to 512 per batch; unsupported files get individual errors.';}
$('sb-bulk-files').onchange=()=>selectBulk($('sb-bulk-files').files);
$('sb-bulk-folder').onchange=()=>selectBulk(Array.from($('sb-bulk-folder').files).filter(f=>/\.(wav|mp3|ogg|m4a|flac|aac|opus|webm)$/i.test(f.name)));
$('sb-bulk-add').onclick=()=>{if(bulkRunning)return;showEditor(false);bulk.hidden=false;$('sb-bulk-start').focus();};
function bulkResult(file,message){const row=node('li',file.name+' — '+message);$('sb-bulk-results').append(row);return row;}
function setBulkBusy(value){
 bulkRunning=value;busy=value;
 for(const id of ['sb-bulk-start','sb-bulk-files','sb-bulk-folder','sb-bulk-category','sb-bulk-volume','sb-bulk-rights','sb-bulk-duplicates','sb-add','sb-refresh','sb-output-save','sb-bulk-add'])$(id).disabled=value;
 for(const button of box.querySelectorAll('.sb-edit'))button.disabled=value;
 $('sb-bulk-cancel').textContent=value?'Cancel remaining files':'Close';
}
$('sb-bulk-cancel').onclick=()=>{if(bulkRunning){bulkCancel=true;$('sb-bulk-status').textContent='Cancelling remaining files. A save already received by the server may complete; saved sounds are retained.';}else bulk.hidden=true;};
async function runBulk(){
 if(bulkRunning)return;
 if(!$('sb-bulk-rights').checked){$('sb-bulk-status').textContent='Confirm permission to use these files first.';return;}
 if(!bulkFiles.length||bulkFiles.length>512){$('sb-bulk-status').textContent='Select between 1 and 512 files; nothing was imported.';return;}
 const category=$('sb-bulk-category').value.trim(),volume=Number($('sb-bulk-volume').value)/100,allowDuplicates=$('sb-bulk-duplicates').checked;
 if(!category||!Number.isFinite(volume)||volume<0||volume>1){$('sb-bulk-status').textContent='Enter a category and valid volume.';return;}
 const files=bulkFiles.slice();let saved=0,skipped=0,failed=0,processed=0;
 bulkCancel=false;setBulkBusy(true);cancelGestures();$('sb-bulk-results').replaceChildren();
 try {
  await initialCache;const fresh=await request('library');
  if(!Array.isArray(fresh.sounds)||!Number.isInteger(fresh.revision))throw Error('Invalid server library; no files imported.');
  if(library.sounds.length&&((!fresh.storage?.library_present&&!fresh.sounds.length)||fresh.revision<library.revision))throw Error('STORAGE CONFLICT: preserve/copy the existing soundboard_data library before importing.');
  library=fresh;
  if(library.sounds.length){$('sb-bulk-status').textContent='Verifying a backup of the existing library before import…';const backup=await request('backup',{});if(!backup.created||backup.source?.errors?.length)throw Error('Verified existing-library backup was not created; import stopped.');}
  const maxSounds=library.limits?.max_sounds||64,maxBytes=library.limits?.max_audio_bytes||64*1024*1024;
  for(const file of files){
   if(bulkCancel)break;
   const row=bulkResult(file,'Converting…');let converted;
   try {
    const name=Array.from(file.name.replace(/\.[^.]+$/,'').replace(/[\x00-\x1f\x7f]/g,' ')).slice(0,48).join('').trim()||'Sound '+(processed+1);
    const provenance='Local bulk upload: '+Array.from(file.name.replace(/[\x00-\x1f\x7f]/g,' ')).slice(0,200).join('');
    converted=await convert(file,name,provenance);

   }catch(e){failed++;processed++;row.textContent=file.name+' — Not imported: '+e.message;continue;}
   if(bulkCancel){row.textContent=file.name+' — Cancelled before save';break;}

   if(allowDuplicates&&(library.sounds.length>=maxSounds||library.sounds.reduce((n,s)=>n+s.bytes,0)+converted.candidate.blob.size>maxBytes)){row.textContent=file.name+' — Library capacity reached; remaining files were not imported.';break;}
   try {
    row.textContent=file.name+' — Saving…';
    const prior=library.revision,d=await request('import',{fields:{name:converted.name,category,icon:'play',volume,favorite:false},audio:await base64(converted.candidate.blob),permission:true,source:converted.candidate.source,revision:prior,skip_duplicate:!allowDuplicates});
    if(d.duplicate_id){
     if(!Array.isArray(d.sounds)||d.revision!==prior||!d.sounds.some(s=>s.id===d.duplicate_id))throw Error('Invalid duplicate acknowledgement; refresh before continuing.');
     library={...library,...d};skipped++;processed++;row.textContent=file.name+' — Duplicate audio skipped';
    }else{
     if(!Array.isArray(d.sounds)||d.revision!==prior+1||d.sounds.length!==library.sounds.length+1)throw Error('Unconfirmed save response; refresh before continuing.');
     library={...library,...d};saved++;processed++;row.textContent=file.name+' — Saved';
    }
   }catch(e){failed++;processed++;row.textContent=file.name+' — Save not confirmed: '+e.message+'. Batch stopped; refresh before retrying (no automatic replay).';break;}
   $('sb-bulk-status').textContent=saved+' saved · '+skipped+' duplicates skipped · '+failed+' failed · '+(files.length-processed)+' remaining';
  }
 }catch(e){status('Bulk import stopped: '+e.message);$('sb-bulk-results').append(node('li',e.message));}
 finally {
  setBulkBusy(false);render();await cache.set('library',library).catch(()=>{});
  $('sb-bulk-status').textContent=saved+' saved · '+skipped+' duplicates skipped · '+failed+' failed · '+(files.length-processed)+' not imported'+(bulkCancel?' · Cancelled':'')+'. Saved sounds and output settings are retained.';
  await sync();
 }
}
$('sb-bulk-start').onclick=runBulk;
root.addEventListener('pagehide',()=>{bulkCancel=true;});

const initialCache=cache.get('library').then(d=>{if(d&&!online){library={...library,...d};root.UmbraAudioProfile=library.audio_profile||root.UmbraAudioProfile;render();status('Cached library · normal playback still requires the PC server.');}}).catch(()=>{});setInterval(()=>{department();if(!box.hidden&&!document.hidden&&Date.now()-syncTime>15000)sync();},3000);department();root.UmbraSoundboard={sync,stopPreview,selectOutput,get previewing(){return !!source;},get library(){return library;},get cacheStats(){return {hotBlobs:blobs.size,decodedBuffers:decoded.size};}};
})(globalThis);
