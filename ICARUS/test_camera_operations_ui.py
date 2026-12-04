"""Camera-only UI changes; real existing engine and isolated source-backed fixtures."""
import argparse,json,os,tempfile,unittest
from pathlib import Path
from test_specimen_integration import SpecimenIntegration
from test_boot_hotfix import BootHotfix
from test_continuity import RecordedResult
OUT=Path(os.environ.get('ICARUS_CAMERA_ARTIFACTS',str(Path(tempfile.gettempdir())/'icarus-camera-operations')));OUT.mkdir(parents=True,exist_ok=True)
class CameraOperations(SpecimenIntegration):
 def test_wall_three_banks_damaged_feeds_relocation_preferences_and_no_world_mutation(self):
  p=self.page();self.configure(p,"s.remoteCore.derelict.docking='docked';");self.deck(p,'operations','watch');p.wait_for_timeout(1100);before=self.snap(p)
  self.assertEqual(p.locator('.mission-lights').count(),1);self.assertEqual(p.locator('[data-camera-group]').count(),3)
  p.locator('[data-camera-group=derelict]').click();self.assertEqual(p.locator('.obs-select option').count(),25);p.locator('.obs-select').select_option('WY-20');self.assertIn('damaged',p.locator('#camstatus').inner_text().lower());self.assertFalse(p.evaluate('__icarusSoak.observation().rooms.find(r=>r.id==="WY-20").available'))
  p.locator('.obs-select').select_option('WY-01');p.locator('#observation-primary').screenshot(path=str(OUT/'derelict.png'));self.assertEqual(self.snap(p),before)
  p.locator('[data-camera-group=asteroid]').click();p.wait_for_timeout(1200);self.assertEqual(p.evaluate('ICARUSObservationLive.camera.group'),'asteroid');self.assertIn('no coverage',p.locator('#camstatus').inner_text().lower());p.locator('.camera-field-operations > summary').click();self.assertTrue(p.locator('.camera-field-operations .drone-ops').is_visible());self.assertEqual(p.locator('#area-missions-active .drone-ops').count(),0)
  p.locator('[data-camera-group=derelict]').click();p.locator('.obs-select').select_option('WY-02');p.evaluate('__icarusSoak.save()');p.reload();self.operations(p);p.wait_for_function('ICARUSObservationLive.camera.group==="derelict"');self.assertEqual(p.locator('.obs-select').input_value(),'WY-02');self.assertEqual(self.snap(p),before)
 def test_wall_active_mission_lights_open_matching_bank_without_dispatching(self):
  p=self.page();self.start_field(p);p.wait_for_function('document.querySelector(".mission-light[data-mission-location=asteroid]").dataset.active==="true"');self.assertEqual(p.locator('.mission-light[data-mission-location=derelict]').get_attribute('data-active'),'false');before=self.snap(p);p.locator('.mission-light[data-mission-location=asteroid]').click();self.assertEqual(p.evaluate('ICARUSObservationLive.camera.group'),'asteroid');self.assertEqual(self.snap(p),before)
  for _ in range(50):
   self.advance(p,10);s=self.snap(p)
   if s['missions']['asteroid'] and s['missions']['asteroid']['ops44']['stage']=='field':break
  self.assertEqual(s['missions']['asteroid']['ops44']['stage'],'field');p.wait_for_timeout(1100);self.assertGreater(p.locator('.obs-select option').count(),0);p.locator('.obs-select').select_option(index=0);p.locator('#observation-primary').screenshot(path=str(OUT/'asteroid.png'));self.assertEqual(self.snap(p)['resourceAudit'],[])
  owner=p.evaluate('__icarusSoak.observation().rooms.find(r=>r.available&&r.cameraOwner)?.cameraOwner');self.assertTrue(owner);before=self.snap(p);p.locator('.obs-follow').select_option(owner);self.assertEqual(p.evaluate('ICARUSObservationLive.camera.group'),'asteroid');self.assertEqual(self.snap(p),before)
  self.change(p,"s.remoteCore.missions.asteroid.ops44.signal='NONE';");p.wait_for_timeout(1200);self.assertIsNone(p.evaluate('ICARUSObservationLive.camera.selected'));self.assertIn('COVERAGE UNAVAILABLE',p.locator('.obs-status').inner_text());self.assertEqual(p.evaluate('ICARUSObservationLive.camera.following'),owner)
 def test_wall_pins_and_cycle_keep_camera_state_separate_from_world(self):
  p=self.page();p.evaluate('__icarusSoak.save()');p.clock.install();p.reload();self.operations(p);p.locator('.obs-previews').scroll_into_view_if_needed();p.wait_for_timeout(200);first=p.locator('.obs-preview').first.get_attribute('data-room');p.locator('.obs-preview input').first.check();before=self.snap(p);p.clock.fast_forward(13000);self.assertEqual(p.locator('.obs-preview').first.get_attribute('data-room'),first);p.locator('.obs-domain-cycle').click();p.clock.fast_forward(13000);self.assertEqual(p.evaluate('ICARUSObservationLive.camera.group'),'asteroid');p.clock.fast_forward(13000);self.assertEqual(p.evaluate('ICARUSObservationLive.camera.group'),'derelict');self.assertEqual(self.snap(p),before)
class CameraRemote(BootHotfix):
 def test_wall_paired_remote_banks_mission_status_stale_and_no_second_world(self):
  pc=self.page(pc=True);pc.wait_for_function('document.querySelector("#rd-bridge-status").textContent.includes("LINKED")');phone=self.page(width=390,height=844);self.tab(phone,'icarus');phone.wait_for_selector('[data-camera-group=derelict]');phone.locator('[data-camera-group=derelict]').click();self.assertEqual(phone.locator('.obs-select option').count(),25);self.assertEqual(phone.evaluate('typeof __icarusSoak'),'undefined');self.assertEqual(phone.locator('.op-cameras .camera-field-operations .drone-ops').count(),1)
  before=pc.evaluate('__icarusSoak.snapshot()');phone.locator('.mission-light[data-mission-location=asteroid]').click();self.assertIn('asteroid',phone.locator('[data-camera-group][aria-pressed=true]').get_attribute('data-camera-group'));self.assertEqual(pc.evaluate('__icarusSoak.snapshot()'),before);self.assertLessEqual(phone.evaluate('document.documentElement.scrollWidth'),392)
  view=self.m.BRIDGE_SERVICE.view();phone.evaluate('''d=>{const host=document.createElement('section');document.body.append(host);window.staleWall=ICARUSOperationalUI.create(host);staleWall.consume({...d,online:false,stale:true});}''',view);self.assertTrue(phone.evaluate('Array.from(staleWall.box.querySelectorAll(".mission-light")).every(b=>b.dataset.active==="unknown")'));self.assertIn('STALE',phone.evaluate('staleWall.box.querySelector(".obs-status").textContent'));self.assertEqual(pc.evaluate('__icarusSoak.snapshot()'),before)
if __name__=='__main__':
 ap=argparse.ArgumentParser();ap.add_argument('--runtime',type=Path);ap.add_argument('--suite',choices=['local','remote'],required=True);ap.add_argument('--report',type=Path,required=True);a=ap.parse_args();
 if a.runtime:
  import sys
  for m in list(sys.modules.values()):
   if getattr(m,'__name__','').startswith('test_') and hasattr(m,'ROOT'):m.ROOT=a.runtime.resolve()
 cls=CameraOperations if a.suite=='local' else CameraRemote;names=[n for n in unittest.defaultTestLoader.getTestCaseNames(cls) if n.startswith('test_wall_')];r=unittest.TextTestRunner(verbosity=2,resultclass=RecordedResult).run(unittest.TestSuite(cls(n) for n in names));a.report.write_text(json.dumps({'passed':r.wasSuccessful(),'tests_run':r.testsRun,'passed_cases':r.successes,'failures':[(str(t),d) for t,d in r.failures],'errors':[(str(t),d) for t,d in r.errors],'skipped':[(str(t),d) for t,d in r.skipped]},indent=2));raise SystemExit(not r.wasSuccessful())
