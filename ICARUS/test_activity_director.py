"""Isolated Chromium simulation and paired read-only UMBRA."""
from test_derelict_integration import DerelictIntegration
from test_boot_hotfix import BootHotfix
import unittest

def open_director(p):
    p.locator('.ad-jump').click(timeout=8000)
    panel=p.locator('.activity-director')
    panel.locator('.ad-tools').wait_for(timeout=6000)
    return panel

class Director(DerelictIntegration):
    def test_activity_derelict_camera_and_signal_loss(self):
        p=self.page()
        self.setup_wy(p,4)
        self.dock(p)
        self.advance(p,300)
        for _ in range(50):
            visible=p.evaluate('__icarusSoak.observation().rooms.filter(r=>r.available&&r.id.startsWith("WY-")&&r.specimens?.length).map(r=>r.id)')
            if visible:
                break
            self.advance(p,5)
        self.assertTrue(visible)
        before=self.snap(p)
        panel=open_director(p)
        panel.locator('select').last.select_option('derelict')
        panel.locator('article').filter(has_text='grazer').first.locator('button').first.click(timeout=6500)
        self.assertIn(p.evaluate('ICARUSObservationLive.camera.selected'),visible)
        self.assertEqual(before,self.snap(p))
        self.deck(p,'ship','systems')
        p.locator('.systems-zone').select_option('science')
        p.locator('[data-op="circuit"]').click()
        self.advance(p,1)
        panel=open_director(p)
        self.assertFalse(p.evaluate('__icarusSoak.observation().rooms.some(r=>r.available&&r.id.startsWith("WY-"))'))
        self.assertNotIn('grazer',panel.inner_text())
        self.assertTrue(self.snap(p)['unifiedWorld']['organisms']['XENO-INITIAL']['dormant'])


    def test_activity_camera_and_preferences(self):
        p=self.page()
        self.advance(p,15)
        before=self.snap(p)
        panel=open_director(p)
        import tempfile
        from pathlib import Path
        panel.screenshot(path=str(Path(tempfile.gettempdir())/'activity.png'))
        card=panel.locator('article').first
        target=card.locator('strong').inner_text().split(' · ')[1]
        card.locator('button').first.click()
        self.assertEqual(p.evaluate('ICARUSObservationLive.camera.selected'),target)
        card.locator('button').last.click()
        self.assertEqual(self.snap(p),before)
        self.assertTrue(p.evaluate('__icarusSoak.save()'))
        p.reload()
        self.assertEqual(self.snap(p),before)
        panel=open_director(p)
        panel.locator('select').first.select_option('follow')
        self.assertIn('Unfollow Bank',panel.inner_text())
        panel.locator('select').first.select_option('health')
        self.assertIn('DERELICT',panel.inner_text())
        self.assertEqual(before,self.snap(p))

    def test_activity_received_drone_evidence(self):
        p=self.page()
        self.setup_drone(p)
        self.until(p,lambda s:bool(s['droneOperations']['history']))
        before=self.snap(p)
        panel=open_director(p)
        tab=panel.locator('select').first
        tab.select_option('away')
        panel.locator('.ad-read').click(timeout=5000)
        self.assertIn('No matching sources',panel.inner_text())
        tab.select_option('history')
        panel.locator('select').last.select_option('asteroid')
        panel.get_by_text('View reconstruction',exact=True).first.click(timeout=5000)
        self.assertIn('RECONSTRUCTION',p.locator('.field-record-label').inner_text())
        panel=open_director(p)
        while not panel.get_by_text('Open drone record',exact=True).count() and panel.locator('.ad-more').is_visible():
            panel.locator('.ad-more').click()
        panel.get_by_text('Open drone record',exact=True).first.click(timeout=5000)
        p.wait_for_function("document.querySelector('.drone-record-label').textContent.includes('tick') || document.querySelector('.drone-record-label').textContent.includes('frame')",timeout=5000)
        self.assertIn(p.locator('.drone-record').input_value(),[c['id'] for c in before['droneOperations']['archive']])
        self.assertEqual(before,self.snap(p))
        self.assertTrue(p.evaluate('__icarusSoak.save()'))
        p.reload()
        self.assertEqual(before,self.snap(p))
        panel=open_director(p)
        panel.locator('select').first.select_option('away')
        self.assertIn('No matching sources',panel.inner_text())
        self.advance(p,120)
        p.wait_for_timeout(2500)
        self.assertIn('Since review',panel.inner_text())

class Terminal(BootHotfix):
    def test_activity_remote(self):
        pc=self.page(pc=True)
        pc.wait_for_function('document.querySelector("#rd-bridge-status").textContent.includes("LINKED")')
        phone=self.page(width=390,height=844)
        self.tab(phone,'icarus')
        phone.wait_for_selector('[data-camera-group=derelict]')
        panel=open_director(phone)
        self.assertEqual(phone.evaluate('typeof __icarusSoak'),'undefined')
        panel.locator('select').first.select_option('health')
        self.assertIn('DERELICT',panel.inner_text())
        self.assertLessEqual(phone.evaluate('document.documentElement.scrollWidth'),392)
        phone.evaluate("""d=>{const h=document.createElement('section');document.body.append(h);
        const wall=ICARUSOperationalUI.create(h);wall.consume({...d,online:false,stale:true});
        window.offline=wall.box.querySelector('.activity-director');offline.open=true;}""",self.m.BRIDGE_SERVICE.view())
        phone.wait_for_function("offline.textContent.includes('Waiting for a fresh host')")
        self.assertFalse(phone.evaluate("!!offline.querySelector('article')"))

if __name__=='__main__':
    suite=unittest.TestSuite(c(n) for c in (Director,Terminal) for n in unittest.defaultTestLoader.getTestCaseNames(c) if n.startswith('test_activity_'))
    raise SystemExit(not unittest.TextTestRunner(verbosity=2).run(suite).wasSuccessful())
