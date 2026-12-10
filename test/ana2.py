#!/usr/bin/env python3
"""새 규칙 밸런스 분석: 지배 전략·쓸모없는 유닛, 카드별 승률, 코인 흐름, 연속 불운. 사용: python3 test/ana2.py res.json"""
import json, sys, re
from collections import Counter, defaultdict
R = json.load(open(sys.argv[1]))['res']
W = [r for r in R if r['win']]; L = [r for r in R if not r['win']]
print(f'판 {len(R)} · 승 {len(W)}')
def comp(rs):
    c = Counter()
    for r in rs:
        for k in set(re.sub(r'\*$', '', x) for x in r['final']): c[k] += 1
    return c
cw, cl = comp(W), comp(L)
print('최종 유닛 등장률 (승 / 패):')
for k in sorted(set(cw) | set(cl), key=lambda k: -(cw[k] + cl[k])):
    print(f'  {k:6} {100*cw[k]/max(1,len(W)):4.0f}% / {100*cl[k]/max(1,len(L)):4.0f}%')
cs = defaultdict(lambda: [0, 0])
for r in R:
    for c in set(r['cards']): cs[c][0] += 1; cs[c][1] += r['win']
print('카드 (뽑은 판 · 승률):')
for c, (n, w) in sorted(cs.items(), key=lambda x: -x[1][0]):
    print(f'  {n:3} {100*w/n:4.0f}%  {c[:30]}')
st = defaultdict(list)
for r in R:
    for s in r['stages']: st[s['s']].append(s)
print('라운드별 평균 남은 코인(정비 시작→전투 시작):', ' '.join(f"{s}:{sum(x['coinsReady'] for x in a)/len(a):.0f}→{sum(x['coinsGo'] for x in a)/len(a):.0f}" for s, a in sorted(st.items())[:20]))
gaps = []
for r in R:
    q = [ch for ch in r.get('seq', '') if ch in 'FWAE']
    if len(q) < 8: continue
    top = Counter(q).most_common(1)[0][0]; run = m = 0
    for ch in q:
        run = 0 if ch == top else run + 1; m = max(m, run)
    gaps.append(m)
if gaps:
    gaps.sort(); n = len(gaps)
    print(f'연속 불운(주력 원소 안 나온 최대 연속 소환): 중앙 {gaps[n//2]} · 상위10% {gaps[int(n*.9)]} · 최대 {gaps[-1]}')
