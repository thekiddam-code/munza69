"""Build reviewed committed web/server sources, excluding private data, tools and installers."""
import argparse,hashlib,json,zipfile
from pathlib import Path
from package_camera_operations import BASE,hash_at,git
from package_drone_patrol import RUNTIME as PATROL_RUNTIME
RUNTIME=sorted(set(PATROL_RUNTIME+['web/mission-capacity.js','web/derelict-ops.js','web/derelict-ui.js','web/teams.js','web/creatures.js','web/world-schema.js']))
VERSIONS=[BASE,'528f0cd','9984068','5ce54ef','6c6ed3d']
def build(destination):
 commit=git('rev-parse','HEAD').decode().strip();content={n:git('show',commit+':ICARUS/'+n) for n in RUNTIME};manifest={'accepted_commits':[git('rev-parse',v).decode().strip() for v in VERSIONS],'source_commit':commit,'runtime_files':len(RUNTIME),'files':{n:{'accepted_before':list(dict.fromkeys(hash_at(v,n) for v in VERSIONS)),'after':hashlib.sha256(data).hexdigest()} for n,data in content.items()}}
 for dest,source in [('README.md','DERELICT_REACTIVATION_README.md'),('ARCHITECTURE.md','DERELICT_REACTIVATION_ARCHITECTURE.md'),('VERIFICATION.md','DERELICT_REACTIVATION_VALIDATION.md'),('CHANGELOG.md','DERELICT_REACTIVATION_CHANGELOG.md')]:content[dest]=git('show',commit+':ICARUS/'+source)
 content['manifest.json']=(json.dumps(manifest,indent=2)+'\n').encode();content['SOURCE.json']=(json.dumps({'source_commit':commit,'files':{n:hashlib.sha256(d).hexdigest() for n,d in content.items()}},indent=2)+'\n').encode();destination=Path(destination);destination.parent.mkdir(parents=True,exist_ok=True);prefix='ICARUS_Concurrent_Expeditions_Derelict_Update/'
 with zipfile.ZipFile(destination,'w',zipfile.ZIP_DEFLATED,compresslevel=9) as z:
  for n,data in content.items():
   info=zipfile.ZipInfo(prefix+n,(2026,12,5,0,0,0));info.compress_type=zipfile.ZIP_DEFLATED;info.external_attr=0o100644<<16;z.writestr(info,data)
 with zipfile.ZipFile(destination) as z:
  assert z.testzip() is None and len(z.namelist())==len(content)
  for n,data in content.items():assert z.read(prefix+n)==data
 sha=hashlib.sha256(destination.read_bytes()).hexdigest();destination.with_suffix('.zip.sha256').write_text(sha+'  '+destination.name+'\n');return {'source_commit':commit,'sha256':sha,'bytes':destination.stat().st_size,'entries':list(content),'crc_verified':True,'source_bytes_verified':True}
if __name__=='__main__':
 p=argparse.ArgumentParser(description=__doc__);p.add_argument('destination',type=Path);a=p.parse_args();print(json.dumps(build(a.destination),indent=2))
