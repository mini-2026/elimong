#!/usr/bin/env python3
"""엘리몽 밸런스 봇 (테스터 A). 배포 파일은 수정하지 않고 playwright route로 game.js 응답에만 훅을 붙인다.
사용: python3 bot_full.py [--n 12] [--n20 4] [--maps forest,ice,lava] [--tiers zero,mid,all] [--out res.json]
게임 폴더: --dir (기본 android/assets), 포트 8112. bot.py와 달리 이벤트·상자·승급·✦2·✦3 진화까지 해요."""
import argparse, json, os, re, subprocess, sys, time, functools, threading, http.server, socketserver
from playwright.sync_api import sync_playwright

ap = argparse.ArgumentParser()
ap.add_argument('--dir', default='android/assets')
ap.add_argument('--n', type=int, default=12)
ap.add_argument('--n20', type=int, default=4)
ap.add_argument('--n30', type=int, default=0)
ap.add_argument('--maps', default='forest,ice,lava')
ap.add_argument('--tiers', default='zero,mid,all')
ap.add_argument('--cardpol', default='smart')  # smart | random
ap.add_argument('--hid', type=int, default=1)  # 1=숨은 소환수 적극 합체, 0=안 함
ap.add_argument('--duel', type=int, default=0)  # 1=소환수 단독 성능 측정
ap.add_argument('--ds', type=int, default=7)  # duel 라운드 (높을수록 DPS 차이가 잘 보임)
ap.add_argument('--place', default='smart')  # smart=진형 | random=아무렇게나
ap.add_argument('--hx', type=int, default=0)  # Hard +1~+5
ap.add_argument('--day', type=int, default=0)  # 1=오늘의 도전(날짜를 하루씩 바꿔 가며)
ap.add_argument('--bd', type=int, default=1)  # 1=보스 주사위가 나쁘면 코인으로 다시 굴림
ap.add_argument('--seed', type=int, default=0)  # 0이 아니면 Math.random 고정(전후 비교용)
ap.add_argument('--fork', default='')
ap.add_argument('--ld', default='m')
ap.add_argument('--extra', default='')
ap.add_argument('--drop', default='')
ap.add_argument('--vw', type=int, default=900)
ap.add_argument('--vh', type=int, default=420)
ap.add_argument('--dodge', type=float, default=0)  # 보스 기술을 보고 피하는 확률(0~1, 원마다 한 번)
ap.add_argument('--out', default='/tmp/res.json')
A = ap.parse_args()

TIERS = {
    'zero': [],
    'wind': ['A'],
    'cards': ['sell', 'card'],
    'mid': ['A', 'E', 'sell', 'card', 'cap1', 'gold1', 'hp1'],
    'all': ['A', 'E', 'res', 'sell', 'card', 'shop', 'cap1', 'awk', 'cap2', 'gold1', 'hp1', 'luck', 'rb',
            'c1', 'c2', 's1', 'h_mg', 'h_st', 'h_sd'],
    'all2': ['A', 'E', 'res', 'sell', 'card', 'shop', 'cap1', 'awk', 'cap2', 'gold1', 'hp1', 'luck', 'rb',
             'c1', 'c2', 's1', 'h_mg', 'h_st', 'h_sd', 'mut', 'rr', 'gd', 'chest', 'up'],
    'all3': ['A', 'E', 'res', 'sell', 'card', 'shop', 'cap1', 'awk', 'cap2', 'gold1', 'hp1', 'luck', 'rb',
             'c1', 'c2', 's1', 'h_mg', 'h_st', 'h_sd', 'mut', 'rr', 'gd', 'chest', 'up',
             'cv', 'rs', 'cap3', 'int2', 'rl2', 'egg', 'boss', 'dt2'],
    'all4': ['A', 'E', 'res', 'sell', 'card', 'shop', 'cap1', 'awk', 'cap2', 'gold1', 'hp1', 'luck', 'rb',
             'c1', 'c2', 's1', 'h_mg', 'h_st', 'h_sd', 'mut', 'rr', 'gd', 'chest', 'up',
             'cv', 'rs', 'cap3', 'int2', 'rl2', 'egg', 'boss', 'dt2',
             'rs1', 'rs2', 'rs3', 'rs4', 'ec1', 'ec2', 'ec3', 'ec4', 'st1', 'st2', 'st3', 'st4'],
    'all5': ['A', 'E', 'res', 'sell', 'card', 'shop', 'cap1', 'awk', 'cap2', 'gold1', 'hp1', 'luck', 'rb',
             'c1', 'c2', 's1', 'h_mg', 'h_st', 'h_sd', 'mut', 'rr', 'gd', 'chest', 'up',
             'cv', 'rs', 'cap3', 'int2', 'rl2', 'egg', 'boss', 'dt2',
             'rs1', 'rs2', 'rs3', 'rs4', 'ec1', 'ec2', 'ec3', 'ec4', 'st1', 'st2', 'st3', 'st4',
             'res2', 'card4', 'awk2', 'int3', 'c3', 'egg2', 'dt3', 'rs5', 'ec5', 'st5'],
}
TIERS['all6'] = TIERS['all5'] + ['bh1', 'bh2', 'bh3', 'bh4', 'bh5', 'bd1', 'bd2', 'bd3', 'bd4', 'bd5', 'ct1', 'ct2', 'ct3', 'ct4', 'ct5']
TIERS['mid2'] = TIERS['mid'] + ['bh1', 'bd1', 'ct1']
TIERS['zero2'] = ['bh1', 'bd1', 'ct1']

HOOK = r"""
window.__T=(()=>{
const RT=window.setTimeout.bind(window);let TQ=null;window.setTimeout=(f,d,...a)=>TQ?(TQ.push([f,d||0]),0):RT(f,d,...a);
function pickAny(st,o){for(let i=0;i<8;i++){if(document.getElementById('ov').hidden)return;const S=q=>[...document.querySelectorAll('#sheet '+q)].filter(b=>!b.disabled);let b=S('[data-rl]');if(b.length){const n=b[Math.floor(Math.random()*b.length)];st.ev.push('유물');n.click();continue}
 b=S('[data-f]');if(b.length){let c=b[0];if(o.fork==='rand')c=b[Math.floor(Math.random()*b.length)];else if(o.fork)c=b.find(x=>x.dataset.f===o.fork)||b[0];st.path.push(+c.dataset.f);c.click();continue}
 b=S('[data-v]');if(b.length){st.ev.push('이벤트');b[0].click();continue}
 if(S('[data-c]').length){pickCard(st,o.cardpol,1);continue}return}}
function flush(st,o){for(let k=0;k<30&&TQ.length;k++){const q=TQ.sort((a,b)=>a[1]-b[1]);TQ=[];for(const[f]of q){if(!G)break;const before=document.getElementById('ov').hidden;f();if(before)pickAny(st,o)}}}

const R=(a,b)=>a+Math.random()*(b-a);
function setMeta(ids){META.n={};ids.forEach(i=>META.n[i]=1);META.mc={};MAPK.forEach(k=>META.mc[k]=30);META.tut=1;}
function posUnit(u,i,n){const z=zone();if(window.__CH){u.x=R(z.x0,z.x1);u.y=R(z.y0,z.y1);return}if(u.el==='E'){u.x=R(z.x1-8,z.x1);}else{u.x=R(z.x1-38,z.x1-14);}u.y=R(z.y0,z.y1);}
function arrange(){const z=zone(),us=G.units,me=us.filter(u=>u.el==='E'),rg=us.filter(u=>u.el!=='E').sort((a,b)=>b.max-a.max);
 const rows=6,h=(z.y1-z.y0);me.forEach((u,i)=>{u.x=z.x1-(Math.floor(i/rows))*7;u.y=z.y0+((i%rows)+.5)*h/rows});
 const fx=me.length?z.x1-16:z.x1;rg.forEach((u,i)=>{u.x=fx-Math.floor(i/rows)*9;u.y=z.y0+((i%rows)+.5)*h/rows});}
// deep: 흙(근접)은 맨 앞, 원거리는 사거리 끝(앞줄에서 50px 뒤)에 넓게
function deep(){const z=zone(),me=G.units.filter(u=>u.el==='E'),rg=G.units.filter(u=>u.el!=='E'),h=z.y1-z.y0;me.forEach((u,i)=>{u.x=z.x1-Math.floor(i/6)*7;u.y=z.y0+((i%6)+.5)*h/6});const bx=Math.max(z.x0,z.x1-50);rg.forEach((u,i)=>{u.x=bx+Math.floor(i/8)*8;u.y=z.y0+((i%8)+.5)*h/8})}
function doMerges(st){let any=true,c=0;while(any&&c<40){any=false;c++;
 // 3마리 진화: 높은 별 먼저
 for(const s of [2,1]){for(const el of 'FWAE'){const g=G.units.filter(u=>!u.hid&&u.el===el&&u.st===s);if(g.length>=3){if(merge(g[0],g[1])){any=true;posUnit(G.units[G.units.length-1]);break}}}if(any)break}
 if(any)continue;
 if(__HID){for(const h of [2,1]){for(const k in HU){const g=G.units.filter(u=>u.hid===k&&(u.hs||1)===h);if(g.length>=3&&merge(g[0],g[1])){any=true;st.h2=(st.h2||0)+1;posUnit(G.units[G.units.length-1]);break}}if(any)break}if(any)continue}
 // ★3끼리=태양·달, ✦2끼리=빛·어둠
 if(__HID){let did=0;const P=G.units.filter(u=>u.hid?(u.hs||1)===2&&!u.aw:u.st===3);x:for(let i=0;i<P.length;i++)for(let j=i+1;j<P.length;j++){const k=hidKind(P[i],P[j]);if(k&&merge(P[i],P[j])){st.hid[k]=(st.hid[k]||0)+1;posUnit(G.units[G.units.length-1]);did=1;break x}}if(did){any=true;continue}}
 // 숨은 소환수: ★2 짝(남는 것끼리)
 const t2=__HID?G.units.filter(u=>!u.hid&&u.st===2):[];
 outer:for(let i=0;i<t2.length;i++)for(let j=i+1;j<t2.length;j++){const a=t2[i],b=t2[j];if(a.el===b.el)continue;
   const ca=t2.filter(u=>u.el===a.el).length,cb=t2.filter(u=>u.el===b.el).length;if(ca>=3||cb>=3)continue;
   const k=hidKind(a,b);if(k&&canMerge(a,b)){if(merge(a,b)){st.hid[k]=(st.hid[k]||0)+1;posUnit(G.units[G.units.length-1]);any=true;break outer}}}
}}
function rollOnce(st){if(!(G.coins>=cost()&&empty()))return false;const before=G.coins;roll();if(G.rolling){/*sync 패치 안됨*/}st.rolls++;st.spent+=Math.max(0,before-G.coins);const u=G.units[G.units.length-1];if(u)st.seq+=(u.hid?'h':u.el);if(u&&!u._p){u._p=1;posUnit(u)}return true}
function awaken(st){if(!has('awk'))return;for(const u of G.units){if((u.hid?(u.hs||1)===3:u.st===3)&&!u.aw&&G.coins>=awc()+5){G.sel=u;showInfo(u);const b=document.getElementById('awb');if(b){b.click();st.awk++;st.spent+=awc()}}}}
const PRI=['st','fe','atk','cap','fr','mp','tk','mg','gem'];
function shopBuy(st){if(!has('shop')||G.stage<2||G.state!=='ready')return;shopIn();for(const id of PRI){const i=G.stock.findIndex(it=>it.id===id&&!it.sold);if(i<0)continue;const it=G.stock[i];if(G.coins<it.p+5)continue;if((id==='tk'||id==='st')&&!empty())continue;
  const btn=document.querySelector(`[data-s="${i}"]`);if(!btn)continue;btn.click();if(id==='tk'){const e=document.querySelector('[data-e]');if(e)e.click()}if(it.sold){st.shop[id]=(st.shop[id]||0)+1;st.spent+=it.p}}
 const x=document.getElementById('sx2');if(x)x.click();G.paused=false;}
function cardScore(t,pol){if(pol==='random')return Math.random();const els={};G.units.forEach(u=>{const w=u.hid?9:[1,3,9][u.st-1];if(u.el)els[u.el]=(els[u.el]||0)+w});const top=Object.entries(els).sort((a,b)=>b[1]-a[1])[0];
 let s=1;const S=G.stage;
 if(/소환수 공격 \+25%/.test(t)){s=top&&t.startsWith(EL[top[0]].n+' ')?3.2:1.2}
 else if(/모든 소환수 공격/.test(t))s=2.6;else if(/공격 속도/.test(t))s=2.6;else if(/스킬 충전/.test(t))s=1.8;else if(/체력 \+20/.test(t))s=2.2;
 else if(/💰 \+40/.test(t))s=S<=4?3:1.3;else if(/소환 한도/.test(t))s=2.4;else if(/화상/.test(t))s=1+(els.F||0)/10;else if(/비용 -3/.test(t))s=S<=5?2.8:1.5;
 else if(/★1/.test(t))s=1;else if(/흙 소환수 받는/.test(t))s=1+(els.E||0)/10;else if(/숨은 소환수 한도/.test(t))s=1.4;else if(/폭발/.test(t))s=2.3;
 return s+Math.random()*.8}
function pickCard(st,pol,no){if(!no)cards();const bs=[...document.querySelectorAll('[data-c]')];let best=null,bv=-1;for(const b of bs){const t=b.innerText.replace(/\s+/g,' ').trim(),v=cardScore(t,pol);if(v>bv){bv=v;best=[b,t]}}
 if(best){st.cards.push(best[1].replace(/^\S+\s/,''));best[0].click()}}
let __HID=1;function play(o){__HID=o.hid;window.__SYNC=1;window.__NOHUD=1;setMeta(o.ids);META.sel={map:o.map,L:o.L,ld:o.ld||'m',hx:o.hx||0};if(typeof HXM==='number')MAPK.forEach(k=>META.hx[k]=HXM);window.__CH=o.place==='chaos';TQ=[];o.day?start('day',null,o.day):start('normal');const g=G,st={ev:[],path:[],ld:o.ld,mut:g.mut,seq:'',place:o.place,map:g.map,L:o.L,tier:o.day?'day-'+g.mut:o.tier,ld:g.ld,day:o.day||'',rolls:0,spent:0,awk:0,hid:{},shop:{},cards:[],stages:[],els:g.els.join('')};
 const DT=.05;let guard=0;
 while(!g.over&&g.state!=='win'&&guard++<200){
  flush(st,o);
  if(g.rp&&typeof relGain==='function'){const ks=RLK.filter(k=>!hasR(k));g.rp=0;if(ks.length)relGain(ks[Math.floor(Math.random()*ks.length)])}
  if(g.cp)pickCard(st,o.cardpol);
  flush(st,o);if(g.ev&&typeof evt==='function'){evt();pickAny(st,o)}
  const c0=g.coins;awaken(st);shopBuy(st);for(let k=0;k<40;k++){doMerges(st);if(!rollOnce(st))break}doMerges(st);if(typeof puOk==='function'&&!o.nopu)for(let k=0;k<20;k++){const u=g.units.find(puOk);if(!u||g.coins<puc())break;g.coins-=puc();g.pu=(g.pu||0)+1;st.pu=(st.pu||0)+1;const n=mkUnit(u.el,2,null,u.rb,u.aw);n.x=u.x;n.y=u.y;g.units[g.units.indexOf(u)]=n;doMerges(st);while(rollOnce(st))doMerges(st)}if(o.place==='smart')arrange();else if(o.place==='deep')deep();
  const S=g.stage,boss=S%10===0,elite=!boss&&S>=5&&S%5===0||(!boss&&S>=5);
  const rec={s:S,coinsReady:c0,coinsGo:g.coins,units:g.units.length,stars:g.units.reduce((a,u)=>a+(u.hid?6:[1,3,9][u.st-1]),0),t:0,lost:0};
  const n0=g.units.length;goNext();pickAny(st,o);for(let q=0;q<3&&g.state==='ready'&&!g.over&&TQ.length;q++){flush(st,o);pickAny(st,o)}if(g.state!=='play'&&!g.over){st.stuck=(st.stuck||0)+1;g.paused=false;closeSheet();nextStage()}st.hc=(g.hc||[]).slice();st.rel=(g.rel||[]).slice();let t=0,rt=0,mid=0;
  while(g.state==='play'&&!g.over&&t<900){if(o.bd&&typeof bossE==='function'){const e=bossE();if(e){if(e.dk!==e._k){e._k=e.dk;st.bf=st.bf||{};st.bf[e.dk]=(st.bf[e.dk]||0)+1}if(['wide','heal'].includes(e.dk)&&!(e.dr>0)&&g.coins>=bdCost()+cost()&&bossRe())st.re=(st.re||0)+1}}step(DT);if(g.rain)for(const r of g.rain)if(!r.seen&&r.t<1.8){r.seen=1;if(Math.random()<(window.__dodge||0)){const z=zone();for(const u of g.units)if(Math.hypot(u.x-r.x,(u.y-r.y)*2)<10){const c=[[0,8],[0,-8],[-16,0],[16,0]].map(d=>[u.x+d[0],u.y+d[1]]).filter(p=>p[0]>=z.x0&&p[0]<=z.x1&&p[1]>=z.y0&&p[1]<=z.y1&&!g.rain.some(q=>Math.hypot(p[0]-q.x,(p[1]-q.y)*2)<10));if(c[0]){u.x=c[0][0];u.y=c[0][1]}break}}}t+=DT;rt+=DT;if(rt>1.5){rt=0;const nb=g.units.length;doMerges(st);if(rollOnce(st))mid++;doMerges(st)}}
  TQ=TQ||[];rec.t=Math.round(t);rec.mid=mid;rec.end=g.units.length;rec.coinsEnd=g.coins;st.stages.push(rec);
  if(t>=900&&g.state==='play'){st.timeout=S;break}
 }
 TQ=null;st.gem=Math.round(((g.stage-1)*3+Math.floor(g.kills/10)+(g.state==='win'?g.L*2:0))*(g.mut?1.2:1)*(1+.1*(g.hc||[]).length)*(has('ec5')?1.15:1))+(g.bonusGem||0);st.hsf=g.units.map(u=>u.hid?u.hid+(u.hs||1):'').filter(Boolean);st.hidp=o.hid;st.win=g.state==='win';st.stage=g.stage;st.kills=g.kills;st.final=g.units.map(u=>u.hid||(u.el+u.st)+(u.aw?'*':''));
 if(!st.win&&g.en){st.killer=g.en.filter(e=>e.hp>0).map(e=>e.type);}
 if(!g.over&&!st.win)g.over=true;return st}
// 같은 소환수 3마리만 두고 스테이지 S를 돌려 처치 시간(DPS)·생존을 잰다. inv=1이면 무적
function duel(o){window.__SYNC=1;window.__NOHUD=1;setMeta(o.ids||[]);META.sel={map:o.map,L:30};start('normal');const g=G;g.stage=o.S;g.units=[];
 for(let i=0;i<(o.n||3);i++){const k=o.k,u=k.length===2?mkUnit(k[0],+k[1],undefined,false,!!o.aw):mkUnit(null,3,k);if(o.inv){u.max=u.hp=1e9}g.units.push(u)}arrange();
 nextStage();let t=0;while(g.state==='play'&&!g.over&&t<300){step(.05);t+=.05}const r={k:o.k,S:o.S,t:Math.round(t),win:g.state!=='play'&&!g.over,alive:g.units.length};g.over=true;return r}
// state: 상태를 한 줄 글자로 · ev: 게임 안 변수 직접 다루기(테스트 페이지는 bypass_csp=True 필요)
function state(){const g=G;return g?`R${g.stage} ${g.state} c${g.coins} u${g.units.length} e${(g.en||[]).filter(e=>e.hp>0).length}`:'none'}
return{play,geo:()=>[WW,WH,TOP,zone().x1,+SC.toFixed(2)],setMeta,duel,state,ev:s=>eval(s)};})();
"""

def patched_js(src):
    assert src.rstrip().endswith('}')
    rep = [
        ('setTimeout(fin,1050)', '(window.__SYNC?fin():setTimeout(fin,1050))'),
        ('function hud(){if(!G)return;', 'function hud(){if(!G||window.__NOHUD)return;'),
        ('resize();home();requestAnimationFrame(loop);', 'resize();home();if(!window.__NOLOOP)requestAnimationFrame(loop);'),
    ]
    for a, b in rep:
        assert src.count(a) == 1, a
        src = src.replace(a, b)
    s = src.rstrip()
    return s[:-1] + HOOK + '\n}\n'


class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass


def main():
    socketserver.TCPServer.allow_reuse_address = True
    for _ in range(60):  # 직전 실행의 TIME_WAIT 대기
        try:
            srv = socketserver.TCPServer(('127.0.0.1', 8112), functools.partial(Q, directory=A.dir)); break
        except OSError:
            time.sleep(3)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    js = patched_js(open(os.path.join(A.dir, 'game.js'), encoding='utf-8').read())
    errs, res = [], []
    with sync_playwright() as p:
        b = p.chromium.launch()
        pg = b.new_page(viewport={'width': A.vw, 'height': A.vh}, bypass_csp=True)
        pg.add_init_script('window.__NOLOOP=1;try{localStorage.clear()}catch(e){}')
        if A.seed:  # 시드 고정: 같은 시드면 같은 운
            pg.add_init_script('(()=>{let a=%d>>>0;Math.random=()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}})()' % A.seed)
        pg.route(lambda u: not u.startswith('http://127.0.0.1'), lambda r: r.abort())
        pg.route('**/game.js*', lambda r: r.fulfill(status=200, content_type='application/javascript', body=js))
        pg.on('pageerror', lambda e: errs.append('pageerror: ' + str(e)))
        pg.on('console', lambda m: m.type == 'error' and errs.append('console: ' + m.text))
        pg.add_init_script('window.__dodge=%g' % A.dodge)
        pg.goto('http://127.0.0.1:8112/index.html')
        pg.wait_for_function('window.__T')
        print('WW,WH,TOP,x1,SC', pg.evaluate('__T.geo()'))
        if A.duel:
            ks = ['F3','W3','A3','E3','sun','moon','dark','light','magma','storm','sand','mist']
            out = []
            for k in ks:
                for inv in (1, 0):
                    rr = [pg.evaluate('o=>__T.duel(o)', {'k': k, 'S': A.ds, 'map': 'forest', 'inv': inv}) for _ in range(6)]
                    out.append((k, inv, sum(x['t'] for x in rr)/6, sum(x['win'] for x in rr)/6))
            for k, inv, t, w in out:
                print(k, '무적-처치시간' if inv else '실전-승률', round(t), round(w, 2))
            json.dump(out, open(A.out, 'w')); b.close(); srv.shutdown(); return
        jobs = []
        for tier in A.tiers.split(','):
            for m in A.maps.split(','):
                jobs += [(tier, m, 10)] * A.n + [(tier, m, 20)] * A.n20 + [(tier, m, 30)] * A.n30
        t0 = time.time()
        for i, (tier, m, L) in enumerate(jobs):
            try:
                r = pg.evaluate('o=>__T.play(o)', {'day': f'2027-{i//28%12+1:02d}-{i%28+1:02d}' if A.day else '', 'fork': A.fork, 'hx': A.hx, 'bd': A.bd, 'ld': A.ld, 'ids': [x for x in TIERS[tier] + [e for e in A.extra.split(',') if e] if x not in A.drop.split(',')], 'map': m, 'L': L, 'tier': tier, 'cardpol': A.cardpol, 'hid': A.hid, 'place': A.place})
                res.append(r)
            except Exception as e:
                errs.append(f'bot {tier}/{m}/{L}: {e}'[:300])
            if i % 20 == 0:
                print(f'{i}/{len(jobs)} {time.time()-t0:.0f}s', file=sys.stderr, flush=True)
        b.close()
    srv.shutdown()
    json.dump({'res': res, 'errs': errs}, open(A.out, 'w'), ensure_ascii=False)
    summarize(res, errs)


def summarize(res, errs):
    from collections import defaultdict, Counter
    g = defaultdict(list)
    for r in res: g[(r['tier'], r['map'], r['L'])].append(r)
    print('tier map L | n win% | 사망라운드 분포 | 평균소환')
    for k in sorted(g):
        rs = g[k]; w = sum(r['win'] for r in rs)
        d = Counter(r['stage'] for r in rs if not r['win'])
        print(k, len(rs), f"{100*w/len(rs):.0f}%", dict(sorted(d.items())), round(sum(r['rolls'] for r in rs)/len(rs), 1))
    print('errors', len(errs), errs[:5])


if __name__ == '__main__':
    main()
