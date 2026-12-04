"""Build committed camera/recovery web sources only; no server, private data or installer."""
import argparse,hashlib,json,subprocess,zipfile
from pathlib import Path
HERE=Path(__file__).resolve().parent
BASE='780108d56646982c323b3a4b82c74a2268a0bd60'
RECOVERY='528f0cd'
RUNTIME=['web/'+n for n in ['camera-ops.js','companion-view.js','drone-ops.js','drone-ui.js','field-art.js','field-evidence.js','forward-art.js','forward-deployment.js','forward-ops.js','frontier.js','icarus.html','index.html','local-operations.js','mission-lights.js','observation-model.js','observation-ui.js','observation.css','operational-ui.js','pixel-camera.js','room-art.js','telemetry-packet.js']]
def git(*args):return subprocess.check_output(['git',*args],cwd=HERE)
def hash_at(commit,name):
 r=subprocess.run(['git','show',commit+':ICARUS/'+name],cwd=HERE,capture_output=True)
 return hashlib.sha256(r.stdout).hexdigest() if r.returncode==0 else None
def build(destination):
 commit=git('rev-parse','HEAD').decode().strip();content={n:git('show',commit+':ICARUS/'+n) for n in RUNTIME};manifest={'baseline_commit':BASE,'accepted_recovery_commit':git('rev-parse',RECOVERY).decode().strip(),'source_commit':commit,'runtime_files':len(RUNTIME),'files':{}}
 for n,data in content.items():
  manifest['files'][n]={'accepted_before':list(dict.fromkeys([hash_at(BASE,n),hash_at(RECOVERY,n)])),'after':hashlib.sha256(data).hexdigest()}
 for dest,source in [('README.md','CAMERA_OPERATIONS_README.md'),('ARCHITECTURE.md','CAMERA_OPERATIONS_ARCHITECTURE.md'),('VERIFICATION.md','CAMERA_OPERATIONS_VALIDATION.md')]:content[dest]=git('show',commit+':ICARUS/'+source)
 content['manifest.json']=(json.dumps(manifest,indent=2)+'\n').encode();content['SOURCE.json']=(json.dumps({'source_commit':commit,'files':{n:hashlib.sha256(d).hexdigest() for n,d in content.items()}},indent=2)+'\n').encode()
 destination=Path(destination);destination.parent.mkdir(parents=True,exist_ok=True);prefix='ICARUS_Phase49_Camera_Operations_Update/'
 with zipfile.ZipFile(destination,'w',zipfile.ZIP_DEFLATED,compresslevel=9) as z:
  for n,data in content.items():
   info=zipfile.ZipInfo(prefix+n,(2026,12,4,0,0,0));info.compress_type=zipfile.ZIP_DEFLATED;info.external_attr=0o100644<<16;z.writestr(info,data)
 with zipfile.ZipFile(destination) as z:
  assert z.testzip() is None and len(z.namelist())==len(content)
  for n,data in content.items():assert z.read(prefix+n)==data
 sha=hashlib.sha256(destination.read_bytes()).hexdigest();destination.with_suffix('.zip.sha256').write_text(sha+'  '+destination.name+'\n');return {'source_commit':commit,'sha256':sha,'bytes':destination.stat().st_size,'entries':list(content),'crc_verified':True,'source_bytes_verified':True}
if __name__=='__main__':
 p=argparse.ArgumentParser(description=__doc__);p.add_argument('destination',type=Path);a=p.parse_args();print(json.dumps(build(a.destination),indent=2))
