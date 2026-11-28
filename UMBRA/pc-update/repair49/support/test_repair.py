import importlib.util,io,json,os,shutil,sys,tempfile,threading,time,types,unittest,urllib.error,urllib.request,uuid,wave
from pathlib import Path
from unittest.mock import patch
import repair
HERE=Path(__file__).resolve().parent
REFERENCE=Path(os.environ.get('ICARUS_PHASE49_REFERENCE','/workspace/icarus-bulk-reference'))/'ICARUS'

def seed(root):
 for name,spec in json.loads((HERE/'manifest.json').read_text())['guards'].items():
  src=HERE/'tests'/Path(name).name;dest=root/name;dest.parent.mkdir(parents=True,exist_ok=True);dest.write_bytes(src.read_bytes())
 (root/'server.py').write_bytes((HERE/'tests/server.py').read_bytes())
 for name in ['config.json','paired_devices.json','umbra_host_actions.json']:(root/name).write_bytes(b'{"fixture":"private settings retained"}')
 (root/'soundboard_data').mkdir();(root/'soundboard_data/library.json').write_bytes(b'original sound fixture');(root/'web/save-fixture.json').write_bytes(b'private voyage fixture')

def snapshot(root):return {str(p.relative_to(root)):p.read_bytes() for p in root.rglob('*') if p.is_file() and '_UMBRA_BACKUPS' not in p.parts}

class InstallTests(unittest.TestCase):
 def setUp(self):
  self.temp=tempfile.TemporaryDirectory();self.root=Path(self.temp.name);seed(self.root)
 def tearDown(self):self.temp.cleanup()
 def test_check_only_is_read_only_and_detects_missing_apis(self):
  before=snapshot(self.root);_,_,changes,_,_=repair.plan(self.root);self.assertIn('server.py',changes);self.assertEqual(before,snapshot(self.root))
 def test_apply_preserves_every_original_unmodified_file_and_is_idempotent(self):
  before=snapshot(self.root)
  with patch.object(repair,'running',return_value=False):repair.apply(self.root)
  for name,raw in before.items():
   if name!='server.py':self.assertEqual(raw,(self.root/name).read_bytes(),name)
  self.assertIn('macro_settings', (self.root/'server.py').read_text());self.assertTrue((self.root/'00_START_SERVER.bat').exists())
  after=snapshot(self.root)
  with patch.object(repair,'running',return_value=False):self.assertIn('nothing changed',repair.apply(self.root))
  self.assertEqual(after,snapshot(self.root))
 def test_newer_or_wrong_folder_is_refused_without_changes(self):
  (self.root/'server.py').write_text('modified since upload');before=snapshot(self.root)
  with self.assertRaises(ValueError):repair.apply(self.root)
  self.assertEqual(before,snapshot(self.root))
 def test_running_server_is_not_killed_or_modified(self):
  before=snapshot(self.root)
  with patch.object(repair,'running',return_value=True),self.assertRaises(ValueError):repair.apply(self.root)
  self.assertEqual(before,snapshot(self.root))
 def test_normalized_crlf_source_is_accepted_and_exact_original_restored(self):
  raw=(self.root/'server.py').read_bytes().replace(b'\r\n',b'\n').replace(b'\n',b'\r\n');(self.root/'server.py').write_bytes(raw)
  with patch.object(repair,'running',return_value=False):
   repair.apply(self.root);backup=next((self.root/'_UMBRA_BACKUPS').iterdir());repair.restore(self.root,backup)
  self.assertEqual(raw,(self.root/'server.py').read_bytes());self.assertFalse((self.root/'00_START_SERVER.bat').exists())
 def test_verified_document_move_and_restore_keep_unknown_modified_and_data_in_place(self):
  catalog=json.loads((HERE/'documentation_catalog.json').read_text());name=next(n for n,h in catalog.items() if (REFERENCE/n).is_file() and repair.digest((REFERENCE/n).read_bytes())==h)
  raw=(REFERENCE/name).read_bytes();(self.root/name).write_bytes(raw);(self.root/'personal_notes.md').write_text('keep this');other=next(n for n in catalog if n!=name);(self.root/other).write_text('edited document')
  with patch.object(repair,'running',return_value=False):
   repair.apply(self.root);self.assertFalse((self.root/name).exists());self.assertEqual(raw,(self.root/'_UMBRA_DOCUMENTATION'/name).read_bytes());self.assertTrue((self.root/other).exists());self.assertTrue((self.root/'personal_notes.md').exists())
   backup=next((self.root/'_UMBRA_BACKUPS').iterdir());repair.restore(self.root,backup)
  self.assertEqual(raw,(self.root/name).read_bytes())
 def test_write_failure_rolls_back_code_and_retains_private_data(self):
  before=snapshot(self.root);original=repair.atomic;failed=False
  def fail(path,raw):
   nonlocal failed
   if path==self.root/'umbra_chat_sounds.py' and not failed:failed=True;raise OSError('simulated disk error')
   return original(path,raw)
  with patch.object(repair,'running',return_value=False),patch.object(repair,'atomic',side_effect=fail),self.assertRaises(OSError):repair.apply(self.root)
  self.assertEqual(before,snapshot(self.root))
 def test_linked_output_parent_is_refused_before_changes(self):
  with tempfile.TemporaryDirectory() as outside:
   (self.root/'_UMBRA_TOOLS').symlink_to(outside,target_is_directory=True)
   with self.assertRaises(ValueError):repair.plan(self.root)
   self.assertEqual([],list(Path(outside).iterdir()))

class Backend:
 def __init__(self,events):self.events=events
 def devices(self):return [{'id':2,'name':'Fixture render'}]
 def play(self,raw,device,volume,cancel,started):self.events.append(('sound',device,volume));started()
class Sonar:
 def __init__(self):self.state={c:'old-'+c for c in ['game','chat','media','aux','mic']}
 def discover(self):return 'http://127.0.0.1:1','/classicRedirections',dict(self.state),[{'id':'arctis-fixture','friendlyName':'Arctis Fixture','role':'none','dataFlow':'render'}]
 def read_routes(self,*args):return dict(self.state)
 def set_route(self,base,prefix,channel,device):self.state[channel]=device
class Sender:
 def __init__(self):self.calls=[]
 def send(self,keys):self.calls.append(keys)
class HttpTests(unittest.TestCase):
 @classmethod
 def setUpClass(cls):
  cls.tmp=tempfile.TemporaryDirectory();cls.root=Path(cls.tmp.name);(cls.root/'server.py').write_bytes((HERE/'payload/server.py').read_bytes())
  sys.path[:0]=[str(HERE/'payload'),str(HERE/'tests'),str(REFERENCE)]
  cls.events=[]
  def record(name):return lambda *a,**k:cls.events.append((name,a))
  pg=types.SimpleNamespace(**{n:record(n) for n in ['press','hotkey','keyUp','mouseUp','mouseDown','keyDown','write']});pg.KEYBOARD_KEYS=['alt','s','ctrl','f8','shift','a','c'];sys.modules['pyautogui']=pg
  spec=importlib.util.spec_from_file_location('matching_repair_http_fixture',cls.root/'server.py');cls.m=importlib.util.module_from_spec(spec);spec.loader.exec_module(cls.m);cls.m.TOKENS={cls.m.token_hash('paired-fixture')}
  cls.server=cls.m.http.server.ThreadingHTTPServer(('127.0.0.1',0),cls.m.Handler);threading.Thread(target=cls.server.serve_forever,daemon=True).start();cls.url=f'http://127.0.0.1:{cls.server.server_port}'
 @classmethod
 def tearDownClass(cls):cls.server.shutdown();cls.server.server_close();cls.m.TV_SERVICE.close();cls.m.WINDOWS_MONITOR.stop_event.set();cls.tmp.cleanup()
 def setUp(self):
  self.events.clear();config={'quick':{'Nice shot!':['1','1']},'macros':{'Save Clip':['alt','s'],'Copy':['ctrl','c']},'text_chat_open':'t','fixture_keep':True};self.m.CONFIG.write_text(json.dumps(config))
  self.sonar=Sonar();self.sender=Sender();self.m.HOST_ACTIONS=self.m.HostActions(self.root,self.m.cfg,self.m.LOCK,self.sonar,self.sender,clip_timeout=.05,poll_interval=.005)
  self.data_root=Path(tempfile.mkdtemp(dir=self.root));self.m.SOUND_SERVICE=self.m.SoundService(self.data_root/'soundboard_data',Backend(self.events));self.m.CHAT_SOUNDS=self.m.ChatSounds(self.m.action,self.m.SOUND_SERVICE,self.m.LOCK)
 def req(self,path,data=None,method=None,token='paired-fixture',origin=None):
  headers={'Authorization':'Bearer '+token}
  if data is not None:headers['Content-Type']='application/json'
  if origin:headers['Origin']=origin
  req=urllib.request.Request(self.url+path,data=None if data is None else json.dumps(data).encode(),headers=headers,method=method)
  try:
   with urllib.request.urlopen(req,timeout=5) as r:return r.status,json.load(r)
  except urllib.error.HTTPError as e:return e.code,json.load(e)
 def add_sound(self):
  out=io.BytesIO()
  with wave.open(out,'wb') as w:w.setnchannels(1);w.setsampwidth(2);w.setframerate(24000);w.writeframes(b'\0\0'*240)
  fields={'name':'Fixture sound','category':'Fixture','icon':'play','volume':.23,'favorite':False};lib=self.m.SOUND_SERVICE.library;data=lib.add(fields,out.getvalue(),0,True,'Generated fixture');lib.output({'id':2,'name':'Fixture render'},data['revision']);return data['sounds'][0]['id'],fields
 def test_existing_macro_editor_revision_and_input_timing_are_preserved(self):
  code,current=self.req('/api/umbra/macros');self.assertEqual(200,code)
  code,saved=self.req('/api/umbra/macros',{'revision':current['revision'],'macros':[{'name':'Save Clip','keys':['ctrl','f8']}]});self.assertEqual(200,code);self.assertTrue(self.m.cfg()['fixture_keep'])
  self.assertEqual(409,self.req('/api/umbra/macros',{'revision':current['revision'],'macros':[]})[0])
  code,_=self.req('/api/action',{'action':'macro','name':'Save Clip'});self.assertEqual(200,code);self.assertEqual(('hotkey',('ctrl','f8')),self.events[-1]);self.assertIn('interval=.08',(HERE/'payload/server.py').read_text())
 def test_existing_bulk_volume_edit_preserves_output_and_audio_bytes(self):
  ident,fields=self.add_sound();lib=self.m.SOUND_SERVICE.library;before=lib.get(ident)[0];state=lib.view();fields['volume']=.61
  code,data=self.req('/api/sounds/bulk-edit',{'revision':state['revision'],'updates':[{'id':ident,'fields':fields}]});self.assertEqual(200,code);self.assertEqual(.61,data['sounds'][0]['volume']);self.assertEqual(state['output'],data['output']);self.assertEqual(before,lib.get(ident)[0]);self.assertEqual(512,self.m.SOUND_SERVICE.view()['limits']['max_sounds'])
 def test_new_sonar_endpoint_confirms_four_routes_and_keeps_mic(self):
  code,data=self.req('/api/sonar/arctis',{'requestId':str(uuid.uuid4())});self.assertEqual(200,code);self.assertTrue(data['verified']);self.assertEqual('old-mic',self.sonar.state['mic']);self.assertEqual({'game','chat','media','aux'},set(data['routes']))
 def test_new_chat_sound_uses_original_enter_then_original_sound_player_output(self):
  ident,_=self.add_sound()
  with patch.object(self.m.time,'sleep',return_value=None):code,data=self.req('/api/rocket/chat-sound',{'action':'text','text':'Fixture only','channel':'match','speed':'balanced','sound_id':ident,'requestId':str(uuid.uuid4())})
  self.assertEqual(200,code);self.assertTrue(data['chat_input_completed']);self.assertTrue(data['sound_started']);self.assertEqual(('press',('enter',)),self.events[2]);self.assertEqual(('sound',{'id':2,'name':'Fixture render'},.23),self.events[3])
 def test_new_moments_endpoint_uses_saved_binding_without_claiming_clip(self):
  folder=self.data_root/'clips';folder.mkdir();self.m.HOST_ACTIONS.file.write_text(json.dumps({'moments_clip_directory':str(folder),'saved_arctis':'keep'}));request={'requestId':str(uuid.uuid4())}
  code,result=self.req('/api/moments/save-clip',request);self.assertEqual(200,code);self.assertEqual('pending',result['state']);self.assertEqual([['alt','s']],self.sender.calls);time.sleep(.08);code,result=self.req('/api/moments/clip-status',request);self.assertEqual('unverified',result['state']);self.assertFalse(result['clip_file_verified'])
 def test_auth_origin_and_pc_only_editor_guards_still_apply(self):
  self.assertEqual(401,self.req('/api/sonar/arctis',{'requestId':str(uuid.uuid4())},token='invalid')[0]);self.assertEqual(403,self.req('/api/sonar/arctis',{'requestId':str(uuid.uuid4())},origin='http://other.invalid')[0])
  with patch.object(self.m.Handler,'local_host',return_value=False):self.assertEqual(403,self.req('/api/umbra/macros')[0]);self.assertEqual(403,self.req('/api/sounds/bulk-edit',{})[0])

class SourceTests(unittest.TestCase):
 def test_only_reviewed_additions_change_uploaded_server(self):
  original=(HERE/'tests/server.py').read_text();modified=(HERE/'payload/server.py').read_text()
  for line in ['from umbra_host_actions import HostActions,HostActionError\n','from umbra_chat_sounds import ChatSounds\n','HOST_ACTIONS=HostActions(ROOT,cfg,LOCK)\n','\nCHAT_SOUNDS=ChatSounds(action,SOUND_SERVICE,LOCK)\n']:
   modified=modified.replace(line,'',1)
  block="   if self.path in ('/api/sonar/arctis','/api/moments/save-clip','/api/moments/clip-status','/api/host-actions/status'):\n    try:return self.respond(200,HOST_ACTIONS.post(self.path,data,token_hash(self.headers.get('Authorization',''))))\n    except HostActionError as e:return self.respond(e.status,{'error':str(e),**e.details})\n"
  modified=modified.replace(block,'',1).replace("   if self.path=='/api/rocket/chat-sound': return self.respond(200,CHAT_SOUNDS.run(token_hash(self.headers.get('Authorization','').removeprefix('Bearer ')),data))\n",'',1)
  self.assertEqual(original,modified)
if __name__=='__main__':unittest.main(verbosity=2)
