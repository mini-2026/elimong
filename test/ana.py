import json,sys
from collections import defaultdict,Counter
R=json.load(open(sys.argv[1]))['res']
g=defaultdict(list)
for r in R:g[(r['tier'],r['map'],r['L'])].append(r)
for k in sorted(g):
  rs=g[k]
  # coin & time per stage
  st=defaultdict(list)
  for r in rs:
    for s in r['stages']:st[s['s']].append(s)
  line=[]
  for s in sorted(st):
    a=st[s];line.append(f"{s}:t{sum(x['t'] for x in a)/len(a):.0f} c{sum(x['coinsReady'] for x in a)/len(a):.0f}/{sum(x['coinsGo'] for x in a)/len(a):.0f} u{sum(x['units'] for x in a)/len(a):.1f}")
  print(k,' '.join(line[:10]) if k[2]==10 else ' '.join(line[9:20:2]))
  hid=Counter();[hid.update(r['hid']) for r in rs]
  sh=Counter();[sh.update(r['shop']) for r in rs]
  print('   hid',dict(hid),'shop',dict(sh),'awk',sum(r['awk'] for r in rs)/len(rs),'killer',Counter(tuple(sorted(set(r.get('killer') or []))) for r in rs if not r['win']).most_common(3), 'timeout',[r.get('timeout') for r in rs if r.get('timeout')])
