"""Build only reviewed committed web files/documents; never package private inputs."""
import argparse,hashlib,json,subprocess,zipfile
from pathlib import Path
HERE=Path(__file__).resolve().parent
BASE='780108d56646982c323b3a4b82c74a2268a0bd60'
RUNTIME=['web/icarus.html','web/frontier.js','web/telemetry-packet.js','web/local-operations.js']
def git(*args):return subprocess.check_output(['git',*args],cwd=HERE)
def build(destination):
 commit=git('rev-parse','HEAD').decode().strip();content={n:git('show',commit+':ICARUS/'+n) for n in RUNTIME};manifest={'baseline_commit':BASE,'source_commit':commit,'files':{}}
 for n,data in content.items():
  before=subprocess.run(['git','show',BASE+':ICARUS/'+n],cwd=HERE,capture_output=True)
  manifest['files'][n]={'before':hashlib.sha256(before.stdout).hexdigest() if before.returncode==0 else None,'after':hashlib.sha256(data).hexdigest()}
 content['README.md']=git('show',commit+':ICARUS/RECOVERY_UPDATE_README.md');content['VERIFICATION.md']=git('show',commit+':ICARUS/PHASE49_RECOVERY_VALIDATION.md');content['manifest.json']=(json.dumps(manifest,indent=2)+'\n').encode();content['SOURCE.json']=(json.dumps({'source_commit':commit,'files':{n:hashlib.sha256(d).hexdigest() for n,d in content.items()}},indent=2)+'\n').encode()
 destination=Path(destination);destination.parent.mkdir(parents=True,exist_ok=True)
 with zipfile.ZipFile(destination,'w',zipfile.ZIP_DEFLATED,compresslevel=9) as z:
  for n,data in content.items():
   info=zipfile.ZipInfo('ICARUS_Phase49_Voyage_Recovery_Update/'+n,(2026,12,4,0,0,0));info.compress_type=zipfile.ZIP_DEFLATED;info.external_attr=0o100644<<16;z.writestr(info,data)
 with zipfile.ZipFile(destination) as z:
  assert z.testzip() is None and len(z.namelist())==len(content)
  for n,data in content.items():assert z.read('ICARUS_Phase49_Voyage_Recovery_Update/'+n)==data
 sha=hashlib.sha256(destination.read_bytes()).hexdigest();destination.with_suffix('.zip.sha256').write_text(sha+'  '+destination.name+'\n');return {'source_commit':commit,'sha256':sha,'bytes':destination.stat().st_size,'entries':list(content),'crc_verified':True,'source_bytes_verified':True}
if __name__=='__main__':
 p=argparse.ArgumentParser(description=__doc__);p.add_argument('destination',type=Path);a=p.parse_args();print(json.dumps(build(a.destination),indent=2))
