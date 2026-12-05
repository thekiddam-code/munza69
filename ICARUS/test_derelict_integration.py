"""Real engine with isolated explicit seed/readiness fixtures; no user-world changes."""
import argparse,json,os,unittest
from pathlib import Path
from test_drone_integration import DroneIntegration
from test_continuity import RecordedResult
OUT=Path(os.environ.get('ICARUS_DERELICT_ARTIFACTS','/workspace/outputs/derelict-reactivation'));OUT.mkdir(parents=True,exist_ok=True)
class DerelictIntegration(DroneIntegration):
 def setup_wy(self,p,seed=1):
  self.configure(p,"s.frontier.enabled=false;s.navigation.hold=true;s.remoteCore.autonomyEnabled=false;s.droneOperations.enabled=false;s.universe.seed="+str(seed)+";s.remoteCore.derelict.docking='undocked';for(const q of s.crew){q.energy=95;q.vitals.health=100;q.vitals.fatigue=0;q.stress=10;q.taskMinutes=0;}")
 def dock(self,p):
  self.deck(p,'missions','destinations');p.locator('#dock-start').click();self.advance(p,50);self.assertEqual(self.snap(p)['remoteCore']['derelict']['docking'],'docked')
 def dispatch_wy(self,p):
  self.deck(p,'missions','destinations');p.locator('.location-nav [data-location="derelict"]').click();p.locator('[data-remote-tab="Expedition"]').click();s=self.snap(p);q=next(q for q in s['crew'] if q['job']=='Scientist' and not q.get('expeditionId'));p.locator('#fieldcrew').select_option(q['name']);p.locator('[data-remote-action="dispatch"]').click();self.assertIn('Accepted',p.locator('.dispatch-feedback').inner_text())
 def test_wy_parallel_actual_teams_camera_lights_reload_and_independent_return(self):
  p=self.page();self.setup_wy(p);self.dock(p);self.advance(p,30);self.deck(p,'missions','active');p.locator('.field-request').click();self.assertIsNotNone(self.snap(p)['missions']['asteroid']);self.dispatch_wy(p);s=self.snap(p);a,d=s['missions']['asteroid'],s['missions']['derelict'];self.assertEqual(d['transfer'],'collar');self.assertFalse(set(a['members'])&set(d['members']));ids={a['id'],d['id']};seen={};both=False;p.locator('.location-nav [data-location="icarus"]').click()
  before=self.snap(p);p.evaluate("__icarusSoak.realStart(Date.parse('2026-12-06T23:59:00Z'),'UTC')");p.evaluate("__icarusSoak.realAdvance(Date.parse('2026-12-07T00:01:00Z'),60)");boundary=self.snap(p);self.assertEqual(boundary['tick']-before['tick'],8);self.assertGreater(boundary['episode'],before['episode']);self.assertEqual({m['id'] for m in boundary['missions'].values() if m},ids);self.assertEqual(boundary['derelictOps']['prior'],before['derelictOps']['prior']);self.assertGreater(boundary['derelictOps']['receivedEnergy'],before['derelictOps']['receivedEnergy'])
  for _ in range(100):
   self.advance(p,5);s=p.evaluate("()=>{const s=__icarusSoak.snapshot();return {missions:s.missions,crew:s.crew.map(q=>({name:q.name,room:q.room,expeditionId:q.expeditionId})),tick:s.tick};}")
   if _%20==0:print('Parallel progress',s['tick'],[(k,v.get('ops44',{}).get('stage',v.get('phase')),v.get('blocker')) for k,v in s['missions'].items() if v],flush=True)
   for q in s['crew']:
    if q.get('expeditionId') in ids:seen.setdefault(q['name'],set()).add(q['room'])
   a,d=s['missions']['asteroid'],s['missions']['derelict']
   if a and a.get('ops44',{}).get('stage')=='field' and d and d['phase']=='onsite':both=True;break
  s=self.snap(p);self.assertTrue(both,'Teams did not physically reach both destinations: '+json.dumps(s['missions'])[:3500]);self.assertTrue(any('C02' in r for r in seen.values()));self.assertEqual(s['resourceAudit'],[]);self.assertEqual(s['expeditionAudit'],[]);self.assertEqual(len(s['crew']),20);self.assertTrue(p.evaluate('ICARUSCameraOps.missions(__icarusSoak.snapshot()).every(m=>m.active)'))
  self.deck(p,'operations','watch');p.locator('[data-camera-group="derelict"]').click();p.wait_for_function('ICARUSObservationLive.camera.tick===__icarusSoak.time()');views=p.evaluate('__icarusSoak.observation().rooms.filter(r=>r.id.startsWith("WY-")&&r.available).sort((a,b)=>b.actors.length-a.actors.length)');self.assertTrue(views);p.locator('.obs-select').select_option(views[0]['id']);p.evaluate('ICARUSObservationLive.camera.draw(true)');p.locator('#observation-primary').screenshot(path=str(OUT/'actual_parallel_derelict_camera.png'));before=self.snap(p);self.assertTrue(p.evaluate('__icarusSoak.save()'));p.reload();self.assertEqual(self.snap(p),before)
  independent=False
  for _ in range(45):
   self.advance(p,20);s=self.snap(p)
   if bool(s['missions']['asteroid'])!=bool(s['missions']['derelict']):independent=True;break
  self.assertTrue(independent);self.assertEqual(s['resourceAudit'],[]);(OUT/'parallel_summary.json').write_text(json.dumps({'scope':'Isolated real browser, explicit available-crew fixture; actual paid missions, no outcomes injected','tick':s['tick'],'simultaneous_field_teams':True,'independent_return':independent,'crew_count':len(s['crew']),'resource_audit':s['resourceAudit'],'ship_route_rooms':{n:sorted(r) for n,r in seen.items()}},indent=2))
 def test_wy_real_docking_boot_interrupt_restart_no_reroll_and_explicit_offline_cameras(self):
  p=self.page();self.setup_wy(p);self.assertIsNone(self.snap(p)['derelictOps']);self.advance(p,1);o=self.snap(p)['derelictOps'];self.assertEqual(o['phase'],'dormant');self.assertIsNone(o['lastReport']);self.dock(p);self.advance(p,4);s=self.snap(p);self.assertGreater(s['derelictOps']['boot'],0);self.assertLess(s['derelictOps']['boot'],30);self.assertTrue(all(not r['available'] for r in p.evaluate('__icarusSoak.observation().rooms.filter(r=>r.id.startsWith("WY-"))')));self.assertTrue(p.evaluate('__icarusSoak.save()'));before=self.snap(p);p.reload();self.assertEqual(self.snap(p),before);self.advance(p,40);s=self.snap(p);self.assertEqual(s['derelictOps']['boot'],30);self.assertEqual(s['derelictOps']['prior'],o['prior']);self.assertTrue(any(r['available'] for r in p.evaluate('__icarusSoak.observation().rooms.filter(r=>r.id.startsWith("WY-"))')));self.assertEqual(s['resourceAudit'],[]);self.assertTrue(s['unifiedWorld']['organisms']['XENO-INITIAL']['dormant'])
 def test_wy_received_fault_authorizes_real_paid_engineer_route_and_powered_recovery(self):
  p=self.page();self.setup_wy(p,2);self.dock(p);self.advance(p,30);self.assertEqual(self.snap(p)['derelictOps']['prior'],'technical');self.deck(p,'operations','watch');p.locator('.derelict-operations').evaluate('e=>e.open=true');p.wait_for_function('!document.querySelector(".wy-maintenance").disabled');p.locator('.wy-maintenance').click();s=self.snap(p);self.assertIsNotNone(s['missions']['derelict'],str(s['derelictOps'].get('lastCommand')));self.assertIn('Engineer',[q['job'] for q in s['crew'] if q['name'] in s['missions']['derelict']['members']]);self.assertIn('aux-distribution',s['derelictOps']['faults']);p.locator('#icarus-menu button[data-page="missions"]').click();p.locator('#page-missions [data-subtab="destinations"]').click();p.locator('.location-nav [data-location="icarus"]').click();seen=set();repaired=False
  for _ in range(100):
   self.advance(p,5);row=p.evaluate("()=>{const s=__icarusSoak.snapshot();return {faults:s.derelictOps.faults,repair:s.derelictOps.repair,crew:s.crew.filter(q=>q.expeditionAway==='derelict').map(q=>({name:q.name,node:q.fieldPosition,task:q.task})),mission:s.missions.derelict};}");seen.update(q['node'] for q in row['crew'] if q.get('node') is not None)
   if not row['faults']:repaired=True;break
  self.assertTrue(repaired,json.dumps(row));self.assertIn(12,seen);s=self.snap(p);self.assertEqual(s['resourceAudit'],[]);self.assertTrue(any(e['type']=='maintenance' for e in s['derelictOps']['journal']));self.assertTrue(p.evaluate('__icarusSoak.observation().rooms.find(r=>r.id==="WY-17").available'));self.assertFalse(p.evaluate('__icarusSoak.observation().rooms.find(r=>r.id==="WY-13").available'));before=s;self.assertTrue(p.evaluate('__icarusSoak.save()'));p.reload();self.assertEqual(self.snap(p),before)
 def test_wy_seeded_living_processes_render_only_actual_available_sources_and_persist(self):
  results=[]
  for seed,kind in [(4,'biological'),(7,'occupants'),(68,'timing')]:
   p=self.page();self.setup_wy(p,seed);self.dock(p);self.advance(p,30 if kind=='occupants' else 300);s=self.snap(p);self.assertEqual(s['derelictOps']['prior'],kind);self.assertEqual(s['resourceAudit'],[]);self.assertEqual(s['creatureAudit'],[]);self.assertTrue(s['unifiedWorld']['organisms']['XENO-INITIAL']['dormant']);self.deck(p,'operations','watch')
   if kind!='timing':
    views=[]
    for _ in range(50):
     self.advance(p,5);views=p.evaluate('__icarusSoak.observation().rooms.filter(r=>r.id.startsWith("WY-")&&r.available&&((r.specimens||[]).length||r.actors.length))')
     if views:break
    self.assertTrue(views,'No actual source visible for '+kind+' '+str(p.evaluate('({ops:__icarusSoak.snapshot().derelictOps,entity:__icarusSoak.snapshot().entities.registry["WY-OCCUPANTS"]})')));p.locator('[data-camera-group="derelict"]').click();p.wait_for_function('ICARUSObservationLive.camera.tick===__icarusSoak.time()');p.locator('.obs-select').select_option(views[0]['id']);p.evaluate('ICARUSObservationLive.camera.draw(true)');p.locator('#observation-primary').screenshot(path=str(OUT/('actual_'+kind+'_camera.png')))
   else:
    self.advance(p,300);self.assertLess(self.snap(p)['derelictOps']['localOffset'],0)
   before=self.snap(p);self.assertTrue(p.evaluate('__icarusSoak.save()'));p.reload();self.assertEqual(self.snap(p),before);results.append({'seed':seed,'kind':kind,'tick':before['tick'],'journal':before['derelictOps']['journal'],'energy':before['derelictOps']['receivedEnergy'],'biomass':before['derelictOps']['biomass'],'resource_audit':before['resourceAudit']})
  (OUT/'seeded_processes.json').write_text(json.dumps({'scope':'Explicit isolated seed fixtures, actual causal processes/camera renderer, not user-voyage events','cases':results},indent=2))
 def test_wy_collar_failure_holds_real_transit_and_recovery_resumes_without_teleport(self):
  p=self.page();self.setup_wy(p);self.dock(p);self.dispatch_wy(p);p.locator('.location-nav [data-location="icarus"]').click()
  for _ in range(250):
   self.advance(p,1);m=p.evaluate('__icarusSoak.snapshot().missions.derelict')
   if m and m['phase']=='transit':break
  self.assertEqual(m['phase'],'transit');self.change(p,"s.physicalWorld.rooms.C02.door='jammed';");self.advance(p,4);held=p.evaluate('__icarusSoak.snapshot().missions.derelict');self.assertEqual(held['progress'],m['progress']);self.assertIn('Holding safely',held['blocker']);self.assertEqual(held['members'],m['members']);before=self.snap(p);self.assertTrue(p.evaluate('__icarusSoak.save()'));p.reload();self.assertEqual(self.snap(p),before);self.change(p,"s.physicalWorld.rooms.C02.door='open';");self.advance(p,25);after=self.snap(p);self.assertEqual(after['missions']['derelict']['phase'],'onsite');self.assertEqual(after['resourceAudit'],[])
 def test_wy_seven_day_quiet_whole_engine_coupling_and_weekly_persistence(self):
  p=self.page();self.setup_wy(p);self.dock(p);start=self.snap(p);checkpoints=[]
  for day in range(1,8):
   self.advance(p,1440);s=self.snap(p);o=s['derelictOps'];self.assertEqual(s['resourceAudit'],[]);self.assertEqual(s['creatureAudit'],[]);self.assertEqual(s['expeditionAudit'],[]);self.assertEqual(o['prior'],'quiet');self.assertLess(abs(o['receivedEnergy']-o['spentEnergy']-o['reserve']),1e-6);self.assertLessEqual(len(o['journal']),64);self.assertTrue(s['unifiedWorld']['organisms']['XENO-INITIAL']['dormant']);self.assertEqual(len(s['crew'])+len(s['living']['deceased']),20);checkpoints.append({'day':day,'tick':s['tick'],'crew':len(s['crew']),'deaths':len(s['living']['deceased']),'phase':o['phase'],'received_energy':o['receivedEnergy'],'spent_energy':o['spentEnergy'],'reserve':o['reserve'],'journal':len(o['journal']),'resource_audit':s['resourceAudit']})
  self.assertEqual(s['tick']-start['tick'],10080);before=s;self.assertTrue(p.evaluate('__icarusSoak.save()'));p.reload();self.assertEqual(self.snap(p),before);(OUT/'quiet_7_day_campaign.json').write_text(json.dumps({'scope':'Actual whole engine with explicit docking/crew-readiness fixture, travel hold, crew-mission autonomy and drones disabled to isolate quiet derelict coupling; not a normal all-systems autonomy campaign','simulated_minutes':s['tick']-start['tick'],'checkpoints':checkpoints,'exact_reload':True},indent=2))
 def test_wy_receiver_outage_keeps_physical_power_but_withholds_views_and_reports(self):
  p=self.page();self.setup_wy(p);self.dock(p);self.advance(p,30);self.deck(p,'ship','systems');p.locator('.systems-zone').select_option('science');p.locator('[data-op="circuit"]').click();self.advance(p,1);cut=self.snap(p);self.advance(p,5);s=self.snap(p);self.assertGreater(s['derelictOps']['receivedEnergy'],cut['derelictOps']['receivedEnergy']);self.assertEqual(s['derelictOps']['lastReport'],cut['derelictOps']['lastReport']);self.assertTrue(all(not r['available'] and not r['actors'] for r in p.evaluate('__icarusSoak.observation().rooms.filter(r=>r.id.startsWith("WY-"))')));before=s;self.assertTrue(p.evaluate('__icarusSoak.save()'));p.reload();self.assertEqual(self.snap(p),before);self.deck(p,'ship','systems');p.locator('.systems-zone').select_option('science');p.locator('[data-op="circuit"]').click();self.advance(p,5);self.assertTrue(any(r['available'] for r in p.evaluate('__icarusSoak.observation().rooms.filter(r=>r.id.startsWith("WY-"))')));self.assertEqual(self.snap(p)['resourceAudit'],[])
if __name__=='__main__':
 a=argparse.ArgumentParser();a.add_argument('--runtime',type=Path);a.add_argument('--case');a.add_argument('--report',type=Path,required=True);a=a.parse_args()
 if a.runtime:
  import sys
  for m in list(sys.modules.values()):
   if getattr(m,'__name__','').startswith('test_') and hasattr(m,'ROOT'):m.ROOT=a.runtime.resolve()
 names=[a.case] if a.case else [n for n in unittest.defaultTestLoader.getTestCaseNames(DerelictIntegration) if n.startswith('test_wy_')];r=unittest.TextTestRunner(verbosity=2,resultclass=RecordedResult).run(unittest.TestSuite(DerelictIntegration(n) for n in names));a.report.parent.mkdir(parents=True,exist_ok=True);a.report.write_text(json.dumps({'passed':r.wasSuccessful(),'tests_run':r.testsRun,'passed_cases':r.successes,'failures':[(str(t),d) for t,d in r.failures],'errors':[(str(t),d) for t,d in r.errors]},indent=2));raise SystemExit(not r.wasSuccessful())
