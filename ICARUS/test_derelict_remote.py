"""Real paired server / remote DTO; physical devices not claimed."""
import argparse,json,unittest
from pathlib import Path
from test_drone_patrol_ui import PatrolRemote
from test_continuity import RecordedResult
class DerelictRemote(PatrolRemote):
 def test_wy_paired_diagnostics_stale_no_remote_kernel_and_strict_command(self):
  pc=self.page(pc=True);pc.wait_for_function('document.querySelector("#rd-bridge-status").textContent.includes("LINKED")');pc.evaluate('__icarusSoak.advance(1)');baseline=pc.evaluate('__icarusSoak.snapshot()');phone=self.page(width=390,height=844);self.tab(phone,'icarus');phone.locator('.derelict-operations').evaluate('e=>e.open=true');phone.wait_for_selector('.wy-status');self.assertEqual(phone.evaluate('typeof ICARUSDerelictOps'),'undefined');self.assertEqual(phone.evaluate('typeof __icarusSoak'),'undefined');self.assertTrue(phone.locator('.wy-maintenance').is_disabled());self.assertNotIn('prior',self.m.BRIDGE_SERVICE.data['surveillance']['derelict']['operation']);self.assertLessEqual(phone.evaluate('document.documentElement.scrollWidth'),392)
  auth={'Authorization':'Bearer test-client'};code,one=self.req('/api/icarus/dispatch',{'command':'derelict:maintenance','requestId':'wy-repeat'},auth);code2,two=self.req('/api/icarus/dispatch',{'command':'derelict:maintenance','requestId':'wy-repeat'},auth);self.assertEqual((code,code2),(200,200));self.assertEqual(one['queued'],two['queued']);pc.wait_for_function('__icarusSoak.snapshot().derelictOps.lastCommand?.ok===false');s=pc.evaluate('__icarusSoak.snapshot()');self.assertEqual(s['missions'],baseline['missions']);self.assertIn('collar',s['derelictOps']['lastCommand']['reason'])
  for command in ['derelict:maintenance:force','derelict:spawn','derelict:prior:occupants']:
   code,_=self.req('/api/icarus/dispatch',{'command':command,'requestId':command},auth);self.assertEqual(code,400)
  pc.route('**/api/icarus/host/publish',lambda r:r.abort());self.m.BRIDGE_SERVICE.updated=self.m.BRIDGE_SERVICE.clock()-10;self.m.ICARUS_BRIDGE['updated']=0;phone.evaluate('icarusPoll()');phone.wait_for_function('document.querySelector(".wy-status").textContent.startsWith("STALE")');self.assertTrue(phone.locator('.wy-maintenance').is_disabled())
if __name__=='__main__':
 a=argparse.ArgumentParser();a.add_argument('--runtime',type=Path);a.add_argument('--report',type=Path,required=True);a=a.parse_args()
 if a.runtime:
  import sys
  for m in list(sys.modules.values()):
   if getattr(m,'__name__','').startswith('test_') and hasattr(m,'ROOT'):m.ROOT=a.runtime.resolve()
 r=unittest.TextTestRunner(verbosity=2,resultclass=RecordedResult).run(unittest.TestSuite([DerelictRemote('test_wy_paired_diagnostics_stale_no_remote_kernel_and_strict_command')]));a.report.parent.mkdir(parents=True,exist_ok=True);a.report.write_text(json.dumps({'passed':r.wasSuccessful(),'tests_run':r.testsRun,'passed_cases':r.successes,'failures':[(str(t),d) for t,d in r.failures],'errors':[(str(t),d) for t,d in r.errors]},indent=2));raise SystemExit(not r.wasSuccessful())
