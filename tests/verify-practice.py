"""Independent reference arithmetic for all 1,000 applied cases."""
import subprocess, json, ipaddress as ip, math, stat, sqlite3
from pathlib import Path
code = "const fs=require('fs'),vm=require('vm');let c=vm.createContext({});vm.runInContext(fs.readFileSync('courses/practice/practice.js','utf8')+'\\n globalThis.out=PRACTICE_SERIES',c);console.log(JSON.stringify(c.out));"
series=json.loads(subprocess.check_output(['node','-e',code],text=True,cwd=Path(__file__).resolve().parent.parent))
def fmt(n): return f'{n:.4f}'.rstrip('0').rstrip('.') if '.' in f'{n:.4f}' else str(n)
def unit(n,u): return fmt(n)+' '+u
def expected(k,d):
 p=d.get('p'); a=d
 if k=='ipv4-hosts': return 2**(32-p)-2
 if k in ('ipv4-network','ipv4-broadcast','ipv4-host-range'):
  n=ip.ip_network(f"{a['ip']}/{p}",strict=False)
  return {'ipv4-network':n.network_address,'ipv4-broadcast':n.broadcast_address,'ipv4-host-range':n.broadcast_address-1}[k]
 if k=='prefix-fit': return '/'+str(max(p for p in range(1,31) if 2**(32-p)-2>=a['demand']))
 if k=='equal-subnets': return 2**(a['q']-p)
 if k=='longest-prefix':return max((ip.ip_network(r) for r in a['routes'] if ip.ip_address(a['ip']) in ip.ip_network(r)),key=lambda r:r.prefixlen)
 if k=='route-summary':
  base=ip.ip_address(a['base']);return next(ip.summarize_address_range(base,base+a['count']*256-1))
 if k=='ipv6-subnets':return 2**(64-p)
 if k in ('tcp-ack','tcp-wrap'):return (a['seq']+a['payload'])%(2**32)
 if k=='dns-ttl':return unit(a['ttl']-a['elapsed'],'s')
 if k=='wire-speed':return unit(a['size']*8/a['rate'],'s')
 if k=='packet-loss':return unit(100*a['lost']/a['sent'],'%')
 if k=='mode-decode':return stat.filemode(int(a['m'],8))[1:]
 if k in ('umask-file','umask-dir'):return format(int(a['req'],8)&~int(a['mask'],8),'03o')
 if k=='acl-mask':return stat.filemode(a['entry']&a['mask'])[-3:]
 if k=='disk-percent':return unit(100*a['used']/a['total'],'%')
 if k=='inode-exhaustion':return a['total']-a['used']
 if k=='cron-daily':return f"{a['hour']:02d}:{a['minute']:02d}"
 if k=='journal-retention':return unit(a['capacity']//a['daily'],'days')
 if k.startswith('raid'):return unit((a['n']-1 if k=='raid5-capacity' else a['n']-2 if k=='raid6-capacity' else a['n']/2)*a['disk'],'TB')
 if k=='vm-fit':return min(a['cpu']//a['vcpu'],a['ram']//a['vmram'])
 if k=='thin-headroom':return unit(a['total']-a['used'],'GiB')
 if k in ('aws-subnet','azure-subnet'):return 2**(32-p)-5-a['allocated']
 if k in ('k8-cpu','k8-memory'):return unit(a['replicas']*(a['main']+a['side']),'m' if k=='k8-cpu' else 'MiB')
 if k=='k8-fit':return min(a['cpu']//a['pcpu'],a['mem']//a['pmem'])
 if k=='k8-surge':return a['replicas']+math.ceil(a['replicas']*a['percent']/100)
 if k=='k8-unavailable':return a['replicas']-math.floor(a['replicas']*a['percent']/100)
 if k=='terraform-subnet':return list(ip.ip_network(f"{a['parent']}/{p}").subnets(prefixlen_diff=a['bits']))[a['index']]
 if k=='backup-duration':return unit(a['size']*1024/a['rate'],'s')
 if k=='rpo-gap':
  gap=a['incident']-a['last'];return ('Meets RPO' if gap<=a['target'] else 'Exceeds RPO')+f" — gap {gap} min vs {a['target']} min target"
 if k=='rto-restore':
  total=a['detect']+a['restore']+a['verify'];return ('Meets RTO' if total<=a['target'] else 'Exceeds RTO')+f" — total {total} min vs {a['target']} min target"
 if k=='backup-retention':return unit(a['full']+a['inc']*a['count'],'GiB')
 if k=='availability':return unit(100*(a['window']-a['down'])/a['window'],'%')
 if k=='error-budget':return a['requests']*(1000-a['success'])//1000
 if k=='burn-rate':return unit(a['observed']/a['allowed'],'×')
 if k=='counter-rate':return unit((a['end']-a['start'])/a['elapsed'],'events/s')
 if k=='capacity-days':return unit(a['free']/a['growth'],'days')
 if k.startswith('sql-'):
  with sqlite3.connect(':memory:') as db:
   if k=='sql-join':
    db.executescript('CREATE TABLE l(k); CREATE TABLE r(k);')
    db.executemany('INSERT INTO l VALUES (?)',[(7,)]*a['left']+[(8,)]*a['other'])
    db.executemany('INSERT INTO r VALUES (?)',[(7,)]*a['right'])
    return db.execute('SELECT COUNT(*) FROM l JOIN r USING(k)').fetchone()[0]
   db.execute('CREATE TABLE t(v)')
   vals=([1]*(a['rows']-a['missing'])+[None]*a['missing']) if k=='sql-count' else a['values']
   db.executemany('INSERT INTO t VALUES (?)',[(v,) for v in vals])
   return fmt(db.execute('SELECT '+{'sql-count':'COUNT','sql-sum':'SUM','sql-average':'AVG'}[k]+'(v) FROM t').fetchone()[0])
 if k=='python-range':return len(range(a['start'],a['stop'],a['step']))
 if k=='access-intersection':return ' + '.join(x for bit,x in enumerate(['read','write','delete']) if a['share']&a['ntfs']&(1<<bit)) or 'none'
 raise AssertionError(k)
assert len(series)==50
count=0
for s in series:
 assert len(s['cases'])==20
 assert len({json.dumps(c['args'],sort_keys=True) for c in s['cases']})==20,s['key']
 for c in s['cases']:
  actual=str(expected(s['key'],c['args']))
  assert actual==c['answer'],(s['key'],c['args'],actual,c['answer'])
  count+=1
print(f'PASS: independently computed {count} answers with Python, ipaddress, stat, and SQLite.')
