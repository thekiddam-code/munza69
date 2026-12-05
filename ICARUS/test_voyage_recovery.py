"""Isolated existing-save regression; optional private ZIP never enters source or reports."""
import argparse,hashlib,json,os,unittest,zipfile
from pathlib import Path
from test_boot_hotfix import BootHotfix
from test_specimen_integration import SpecimenIntegration
from test_continuity import RecordedResult
PRIVATE=os.environ.get('ICARUS_RECOVERY_BACKUP')
class ExistingRecovery(BootHotfix):
 def test_recovery_supplied_voyage_history_telemetry_physical_return_and_reload(self):
  if not PRIVATE:self.skipTest('ICARUS_RECOVERY_BACKUP must identify a private complete-backup ZIP')
  path=Path(PRIVATE);original_hash=hashlib.sha256(path.read_bytes()).hexdigest()
  with zipfile.ZipFile(path) as z:
   entries=[i for i in z.infolist() if i.filename.endswith('.json')];self.assertEqual(len(entries),1);backup=json.load(z.open(entries[0]))
  expected=backup['state'];start=expected['tick'];self.assertEqual(backup['format'],'ICARUS_SAVE');self.assertTrue(backup['historyComplete'])
  p=self.page(pc=True);p.set_default_timeout(180000);p.on('dialog',lambda d:d.accept());sizes=[];failures=[]
  def response(r):
   if r.url.endswith('/api/icarus/host/publish'):
    sizes.append(len((r.request.post_data or '').encode('utf8')))
    if r.status!=200:failures.append(r.status)
  p.on('response',response)
  p.evaluate('''()=>{const original=ICARUSTelemetryPacket.prepare;window.__recoveryPacket=null;ICARUSTelemetryPacket.prepare=(packet,...args)=>{window.__recoveryPacket=packet;return original(packet,...args);};}''')
  print('Importing supplied complete backup into isolated browser',flush=True)
  p.locator('#backupfile').set_input_files({'name':'private_voyage.json','mimeType':'application/json','buffer':json.dumps(backup,separators=(',',':')).encode()})
  for waiting in range(180):
   p.wait_for_timeout(1000)
   progress=p.evaluate('''()=>({tick:window.__icarusSoak?.time(),busy:ICARUSBackupUI.busy(),progress:document.querySelector('#backup-progress')?.textContent,message:document.querySelector('#backupmessage')?.textContent,writer:ICARUSHost.canWrite()})''')
   if waiting%15==0:print('Import status',json.dumps(progress),flush=True)
   if progress['tick']==start and not progress['busy']:break
   if not progress['busy'] and waiting>10:self.fail('Import did not restore the supplied tick: '+json.dumps(progress))
  else:self.fail('Import did not finish: '+json.dumps(progress))
  print('Import complete; comparing preserved source domains',flush=True)
  restored=p.evaluate('__icarusSoak.snapshot()');self.assertEqual(restored['crew'],expected['crew']);self.assertEqual(restored['navigation'],expected['navigation']);self.assertEqual(restored['droneOperations'],expected['droneOperations']);self.assertEqual(restored['fieldEvidence'],expected['fieldEvidence']);self.assertEqual(restored['world']['asteroidExploration'],expected['asteroidExploration']);self.assertEqual(restored['world']['remoteExploration'],expected['remoteExploration'])
  print('Source domains match; checking original history',flush=True)
  history=p.evaluate('ICARUSDurable.history()');stored={r['id']:r for r in history};self.assertTrue(all(stored.get(r['id'])==r for r in backup['history']));initial_count=len(history)
  p.wait_for_function('document.querySelector("#rd-bridge-status").textContent.includes("LINKED")',timeout=20000)
  checkpoints=[]
  for day in range(1,16):
   for _ in range(12):p.evaluate('__icarusSoak.advance(120)')
   row=p.evaluate('''()=>{const s=__icarusSoak.snapshot(),b=s.unifiedWorld.biologicalLife49;return {tick:s.tick,arrivals:s.navigation.history.filter(h=>h.destination==='HOME').length,location:s.navigation.current,phase:s.navigation.phase,crew:s.crew.length,fuelUsed:s.navigation.fuelUsed,biology:b.stats,occupied:Object.values(b.enclosures).filter(e=>e.occupant).length,audits:[...s.biologyAudit,...s.resourceAudit,...s.creatureAudit,...s.systemsAudit,...s.expeditionAudit,...s.droneAudit,...s.knowledgeAudit,...s.transitAudit]};}''');checkpoints.append(row);self.assertEqual(row['audits'],[])
   print('Private recovery checkpoint',json.dumps({'actual_elapsed_simulated_days':(row['tick']-start)/1440,'tick':row['tick'],'collected':row['biology']['collected'],'occupied':row['occupied']}),flush=True)
   if row['occupied'] and row['biology']['care']:break
  self.assertGreater(row['arrivals'],0);self.assertGreater(row['fuelUsed'],expected['navigation']['fuelUsed']);self.assertGreater(row['occupied'],0);self.assertGreater(row['biology']['care'],0);self.assertEqual(row['crew'],len(expected['crew']))
  after=p.evaluate('__icarusSoak.snapshot()');legacy_checked=False
  if 'derelictOps' not in expected and expected.get('remoteCore',{}).get('derelict',{}).get('docking')=='docked':
   self.assertEqual(after['derelictOps']['prior'],'legacy');self.assertFalse(any(o.get('derelictLife') for o in after['unifiedWorld']['organisms'].values()));self.assertNotIn('WY-OCCUPANTS',after['entities']['registry']);legacy_checked=True
  p.wait_for_timeout(1800);print('Post-recovery Bridge status',p.locator('#rd-bridge-status').inner_text(),flush=True)
  Path('/workspace/private-post-recovery-packet.json').write_text(json.dumps(p.evaluate('__recoveryPacket')))
  p.wait_for_function('document.querySelector("#rd-bridge-status").textContent.includes("LINKED")',timeout=20000)
  self.assertTrue(sizes);self.assertFalse(failures);self.assertTrue(all(n<=110000 for n in sizes));before=p.evaluate('JSON.stringify(__icarusSoak.snapshot())');p.evaluate('__icarusSoak.save()');p.evaluate('ICARUSDurable.flush({cache:true})');p.reload();p.wait_for_function('ICARUSBoot.complete&&ICARUSHost.canWrite()');self.assertEqual(p.evaluate('JSON.stringify(__icarusSoak.snapshot())'),before)
  stored={r['id']:r for r in p.evaluate('ICARUSDurable.history()')};self.assertTrue(all(stored.get(r['id'])==r for r in backup['history']))
  phone=self.page(width=390,height=844);self.tab(phone,'icarus');phone.wait_for_function('document.querySelector(".specimen-ops")?.textContent.includes("BIO49-")');self.assertEqual(phone.evaluate('typeof __icarusSoak'),'undefined');self.assertEqual(phone.evaluate('typeof ICARUSSpecimenLife'),'undefined')
  p.locator('#icarus-menu button[data-page="ship"]').click();p.locator('#page-ship [data-subtab="systems"]').click();p.locator('.bio-camera').click();p.wait_for_function('ICARUSObservationLive.camera.selected==="B03"');p.evaluate('ICARUSObservationLive.camera.draw(true)')
  out=Path(os.environ.get('ICARUS_RECOVERY_PRIVATE_OUT','/tmp/icarus-private-recovery'));out.mkdir(parents=True,exist_ok=True);p.locator('#observation-primary').screenshot(path=str(out/'actual_containment.png'))
  result={'scope':'User-supplied voyage imported into disposable real browser/server; no events, resources or organisms injected','input_unchanged':hashlib.sha256(path.read_bytes()).hexdigest()==original_hash,'derelict_legacy_no_retcon':legacy_checked,'original_history_count':len(backup['history']),'history_preserved_before_and_after':True,'history_after_import':initial_count,'history_after_advance':len(stored),'crew_preserved':True,'exact_save_reload':True,'remote_read_only':True,'telemetry_publish_max_bytes':max(sizes),'telemetry_publish_failures':failures,'checkpoints':checkpoints};self.assertTrue(result['input_unchanged']);(out/'result.json').write_text(json.dumps(result,indent=2))
class FreshRecovery(SpecimenIntegration):
 def test_recovery_fresh_seed10101_does_not_abandon_local_biology(self):
  p=self.page();self.advance(p,10080);s=self.snap(p);self.assertGreater(s['unifiedWorld']['biologicalLife49']['stats']['collected'],0);self.assertEqual(s['biologyAudit'],[]);self.assertEqual(s['resourceAudit'],[]);self.assertTrue(s['unifiedWorld']['organisms']['XENO-INITIAL']['dormant']);before=self.snap(p);p.evaluate('__icarusSoak.save()');p.reload();self.assertEqual(self.snap(p),before)
if __name__=='__main__':
 ap=argparse.ArgumentParser();ap.add_argument('--suite',choices=['private','fresh'],required=True);ap.add_argument('--report',type=Path,required=True);a=ap.parse_args();cls=ExistingRecovery if a.suite=='private' else FreshRecovery;names=[n for n in unittest.defaultTestLoader.getTestCaseNames(cls) if n.startswith('test_recovery_')];r=unittest.TextTestRunner(verbosity=2,resultclass=RecordedResult).run(unittest.TestSuite(cls(n) for n in names));a.report.parent.mkdir(parents=True,exist_ok=True);a.report.write_text(json.dumps({'passed':r.wasSuccessful(),'tests_run':r.testsRun,'passed_cases':r.successes,'failures':[(str(t),d) for t,d in r.failures],'errors':[(str(t),d) for t,d in r.errors],'skipped':[(str(t),d) for t,d in r.skipped]},indent=2));raise SystemExit(not r.wasSuccessful())
