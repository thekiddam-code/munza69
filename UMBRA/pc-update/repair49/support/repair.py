"""Apply the exact uploaded-server repair and reversibly group unchanged historical docs."""
import argparse,datetime,hashlib,json,os,socket,uuid
from pathlib import Path
HERE=Path(__file__).resolve().parent

def digest(raw):return hashlib.sha256(raw.removeprefix(b'\xef\xbb\xbf').replace(b'\r\n',b'\n')).hexdigest()
def raw_digest(raw):return hashlib.sha256(raw).hexdigest()
def safe(root,name):
 rel=Path(name)
 if rel.is_absolute() or '..' in rel.parts or not rel.parts:raise ValueError('Unsafe update path')
 path=root/rel
 for part in [path,*path.parents]:
  if part==root:break
  if part.is_symlink() or (part.exists() and getattr(part.stat(),'st_file_attributes',0)&1024):raise ValueError('Linked/reparse update paths are refused: '+name)
 if not path.resolve().is_relative_to(root):raise ValueError('Path leaves the installation')
 return path

def running():
 try:
  with socket.create_connection(('127.0.0.1',8765),timeout=1):return True
 except OSError:return False

def atomic(path,raw):
 path.parent.mkdir(parents=True,exist_ok=True)
 temp=path.with_name(path.name+'.umbra-'+uuid.uuid4().hex+'.tmp')
 try:
  with temp.open('wb') as f:f.write(raw);f.flush();os.fsync(f.fileno())
  os.replace(temp,path)
 finally:temp.unlink(missing_ok=True)

def plan(root,organize=True):
 root=Path(root).resolve()
 if not root.is_dir() or not (root/'server.py').is_file():raise ValueError('Choose the ORIGINAL running installation folder containing server.py, not the chat upload folder or this update kit.')
 m=json.loads((HERE/'manifest.json').read_text('utf8'));changes={}
 for name,expected in m['guards'].items():
  path=safe(root,name)
  if not path.is_file() or digest(path.read_bytes())!=expected:raise ValueError('Existing code differs from the supplied chat.zip: '+name+'. No files changed. Select the original folder or send this differing file for a matching repair.')
 for name,spec in m['files'].items():
  path=safe(root,name);payload=HERE/'payload'/spec['payload'];raw=payload.read_bytes()
  if digest(raw)!=spec['after']:raise ValueError('Repair payload checksum failed: '+name)
  actual=digest(path.read_bytes()) if path.is_file() else None
  if path.exists() and not path.is_file():raise ValueError('Target is not a file: '+name)
  if actual==spec['after']:continue
  if actual!=spec['before']:raise ValueError('Unrecognized/changed installed file: '+name+'. No files changed.')
  changes[name]=raw
 moves=[];skipped=[]
 if organize:
  for name,expected in json.loads((HERE/'documentation_catalog.json').read_text('utf8')).items():
   source=safe(root,name)
   if not source.is_file():continue
   if source.is_symlink() or digest(source.read_bytes())!=expected:skipped.append(name);continue
   target=safe(root,'_UMBRA_DOCUMENTATION/'+name)
   if target.exists():skipped.append(name);continue
   moves.append({'source':name,'target':'_UMBRA_DOCUMENTATION/'+name,'sha256':raw_digest(source.read_bytes())})
 # Validate every output parent before making any directory or changing code.
 safe(root,'_UMBRA_BACKUPS/check');safe(root,'_UMBRA_TOOLS/check')
 return root,m,changes,moves,skipped

def apply(root,organize=True):
 root,m,changes,moves,skipped=plan(root,organize)
 if not changes and not moves:return 'Already current and organized; nothing changed.'
 if running():raise ValueError('Save your voyage and stop the companion normally first. No process was killed and no files changed.')
 backup=safe(root,'_UMBRA_BACKUPS/'+datetime.datetime.now().strftime('%Y%m%d-%H%M%S')+'-'+uuid.uuid4().hex[:8]);backup.mkdir(parents=True)
 originals={name:(root/name).read_bytes() if (root/name).is_file() else None for name in changes}
 files={name:{'before':raw_digest(raw) if raw is not None else None,'after':digest(changes[name])} for name,raw in originals.items()}
 for name,raw in originals.items():
  if raw is not None:atomic(backup/'files'/name,raw)
 journal={'kind':'umbra-exact-upload-repair49-v1','files':files,'moves':moves,'state':'prepared'}
 atomic(backup/'journal.json',(json.dumps(journal,indent=2)+'\n').encode())
 written=[];moved=[]
 try:
  for name,raw in changes.items():
   path=safe(root,name)
   current=path.read_bytes() if path.is_file() else None
   if current!=originals[name]:raise ValueError('A file changed during repair: '+name)
   atomic(path,raw);written.append(name)
  for entry in moves:
   source=safe(root,entry['source']);target=safe(root,entry['target'])
   if raw_digest(source.read_bytes())!=entry['sha256'] or target.exists():raise ValueError('A document changed during organization')
   target.parent.mkdir(parents=True,exist_ok=True);source.rename(target);moved.append(entry)
  for name,raw in changes.items():
   if digest((root/name).read_bytes())!=digest(raw):raise ValueError('Post-install checksum failed')
  journal['state']='complete';atomic(backup/'journal.json',(json.dumps(journal,indent=2)+'\n').encode())
 except Exception:
  for entry in reversed(moved):(root/entry['target']).rename(root/entry['source'])
  for name in reversed(written):
   if originals[name] is None:(root/name).unlink(missing_ok=True)
   else:atomic(root/name,originals[name])
  raise
 return (f'Updated {len(changes)} code/starter/tool files; grouped {len(moves)} unchanged documents. '
         f'{len(skipped)} modified/conflicting documents left in place. No original file deleted.\n'
         f'Backup: {backup}\nStart with 00_START_SERVER.bat in the ORIGINAL folder. Soundboard settings, pairing, sounds and voyage data were not changed.')

def restore(root,backup):
 root=Path(root).resolve();backup=Path(backup).resolve()
 if running():raise ValueError('Stop the companion normally before restoring.')
 journal=json.loads((backup/'journal.json').read_text('utf8'))
 if journal.get('kind')!='umbra-exact-upload-repair49-v1' or journal.get('state')!='complete':raise ValueError('Not a completed matching repair backup')
 originals={}
 for name,spec in journal['files'].items():
  path=safe(root,name)
  if not path.is_file() or digest(path.read_bytes())!=spec['after']:raise ValueError('Installed file changed; restore stopped: '+name)
  original=None if spec['before'] is None else safe(backup,'files/'+name).read_bytes()
  if original is not None and raw_digest(original)!=spec['before']:raise ValueError('Backup checksum failed')
  originals[name]=original
 for entry in journal['moves']:
  source=safe(root,entry['source']);target=safe(root,entry['target'])
  if source.exists() or not target.is_file() or raw_digest(target.read_bytes())!=entry['sha256']:raise ValueError('Document changed; restore stopped')
 for entry in reversed(journal['moves']):(root/entry['target']).rename(root/entry['source'])
 for name,original in originals.items():
  if original is None:(root/name).unlink()
  else:atomic(root/name,original)
 journal['state']='restored';atomic(backup/'journal.json',(json.dumps(journal,indent=2)+'\n').encode())
 return 'Previous code and document locations restored. Current private settings/data preserved.'

if __name__=='__main__':
 p=argparse.ArgumentParser(description=__doc__);p.add_argument('root',nargs='?',type=Path);p.add_argument('--apply',action='store_true');p.add_argument('--no-organize',action='store_true');p.add_argument('--restore',type=Path);a=p.parse_args()
 try:
  root=a.root or Path(input('Original ICARUS folder containing server.py (paste folder path): ').strip().strip('"'))
  if a.restore:print(restore(root,a.restore))
  elif a.apply:print(apply(root,not a.no_organize))
  else:
   _,_,changes,moves,skipped=plan(root,not a.no_organize)
   print('CHECK ONLY: '+str(len(changes))+' files need installing, '+str(len(moves))+' recognized docs can be grouped; '+str(len(skipped))+' modified/conflicting docs will stay. Nothing changed.\nFiles: '+', '.join(changes))
 except Exception as e:p.exit(1,'REPAIR STOPPED: '+str(e)+'\n')
