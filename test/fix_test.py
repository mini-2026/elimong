# 테스터 회의(3.0.22)에서 찾은 문제가 다시 생기지 않는지 확인해요: python3 test/fix_test.py [게임 폴더]
import os, sys, http.server, threading, functools
from playwright.sync_api import sync_playwright
A = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'android', 'assets')
HOOK = "window.__e=c=>eval(c);"
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory=A)); threading.Thread(target=srv.serve_forever, daemon=True).start()
PART = os.environ.get('PART', 'all')  # all | base | stall | save | ui (따로 동시에 돌릴 수 있어요)
bad = 0
def ck(n, ok, x=''):
    global bad; bad += not ok; print('✅' if ok else '❌', n, x)
def rt(r):
    s = open(os.path.join(A, 'game.js'), encoding='utf8').read(); i = s.rindex('}'); r.fulfill(body=s[:i] + HOOK + s[i:], content_type='text/javascript')
ALL = "META.n={};TREE.forEach(c=>c.n.forEach(n=>META.n[n.id]=1));MAPK.forEach(k=>META.mc[k]=30);META.tut=1;saveMeta();"
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get('CHROME') or None); errs = []
    def new(w=860, h=370):
        c = b.new_context(viewport={'width': w, 'height': h}, bypass_csp=True); pg = c.new_page(); pg.set_default_timeout(8000)
        pg.on('pageerror', lambda e: errs.append(str(e))); pg.route('**/game.js*', rt); pg.route('https://**', lambda r: r.abort()); op(pg); return pg
    def op(pg): pg.goto(f'http://127.0.0.1:{srv.server_port}/index.html'); pg.wait_for_function('!!window.__e', timeout=8000); pg.wait_for_timeout(500)
    def E(pg, c): return pg.evaluate('c=>__e(c)', c)
    def drag(pg, i, dx, dy):
        q = E(pg, f'(()=>{{const u=G.units[{i}];return [OX+u.x*SC,OY+(u.y-6)*SC,SC]}})()'); pg.mouse.move(q[0], q[1]); pg.mouse.down(); pg.mouse.move(q[0]+dx*q[2]/2, q[1]+dy*q[2]/2); pg.mouse.move(q[0]+dx*q[2], q[1]+dy*q[2]); pg.mouse.up()
    if PART in ('all', 'base'):
     # 첫 판 '게임 방법'에서 버전이 안 보임
     pg = new(); E(pg, "start('normal')"); pg.wait_for_timeout(300)
     ck("첫 판 '게임 방법' 창에서 버전 표시를 숨김", E(pg, "!$('ov').hidden&&getComputedStyle($('ver')).display") == 'none'); pg.context.close()
     pg = new(); E(pg, ALL + "META.n={A:1,E:1,sell:1,awk:1,h_mg:1};META.sel.L=10;start('normal')"); pg.wait_for_timeout(2300)
     # 끌어 옮긴 소환수의 정보
     E(pg, "G.units=[mkUnit('A',1),mkUnit('F',1)];Object.assign(G.units[0],{x:30,y:zone().y0+15});Object.assign(G.units[1],{x:80,y:zone().y0+30});showInfo(G.units[0]);hud()")
     drag(pg, 1, 20, 12); nm = E(pg, "[uName(G.units[1]),$('info').textContent]"); ck('끌어 옮긴 소환수가 정보 칸에 나옴', nm[1].startswith(nm[0]), nm)
     pg.click('#slb'); ck('팔기는 그 소환수를 팖', E(pg, "G.units.map(u=>u.el).join()") == 'A')
     E(pg, "showInfo(G.units[0])"); ck('마지막 한 마리는 팔기가 꺼짐', E(pg, "$('slb').disabled"))
     # 진화·각성한 해+달
     ck('✦2·각성 해와 달은 빛으로 안 바뀜', E(pg, "[[1,0,1,0],[3,1,3,1],[2,0,2,0],[1,1,1,0]].map(a=>!!hidKind(mkUnit(null,3,'sun',0,!!a[1],a[0]),mkUnit(null,3,'moon',0,!!a[3],a[2]))).join()") == 'true,false,false,false')
     # 다시 굴리기 값
     E(pg, "G.units=[];G.sum=0;G.coins=500;G.free=0;G.rl=2;G.miss=0;roll()"); pg.wait_for_timeout(1300)
     if E(pg, "!!G.lastU"):
         c0 = E(pg, "cost()"); E(pg, "reroll()"); pg.wait_for_timeout(1300); ck('다시 굴려도 다음 값이 그대로', E(pg, "[cost(),G.sum,G.free].join()") == f'{c0},1,0', c0)
         # 이어해도 다시 굴리기가 남음
         if E(pg, "!!G.lastU"):
             E(pg, "saveRun()"); op(pg); E(pg, "start('normal',loadRun())"); pg.wait_for_timeout(300); ck('이어해도 다시 굴리기·고정이 남음', E(pg, "!!G.lastU&&!!G.lastEl"))
     pg.context.close()
    if PART in ('all', 'stall'):
     # 끝나지 않는 전투: 밀기+느리게만으로는 버틸 수 없음
     for m, s in (('lava', 29), ('sea', 16)):
        pg = new(900, 420)
        t = E(pg, ALL + f"META.n={{A:1,E:1}};META.sel={{map:'{m}',L:30,ld:'m'}};start('normal');closeSheet();G.stage={s};G.units=[mkUnit('A',1),mkUnit('W',1)];G.units.forEach((u,i)=>{{u.x=60;u.y=zone().y0+20+i*20}});G.state='play';G.paused=false;G.q=[];spawn(Object.keys(ET).find(k=>k.startsWith('elite')));(()=>{{let t=0;while(t<900&&G.state==='play'&&!G.over&&G.units.length&&G.en.some(e=>e.hp>0)){{step(.05);t+=.05}}return Math.round(t)}})()")
        ck(f'{m} {s}라운드 엘리트 전투가 끝남(게임 시간 초)', t < 400, t); pg.context.close()
    if PART in ('all', 'save'):
     pg = new(900, 420)
     # 굴리는 중 카드 창 → 저장
     E(pg, ALL + "META.n={A:1,E:1,card:1,sell:1};META.sel={map:'forest',L:10,ld:'m'};start('normal');G.units=[mkUnit('F',2)];G.units[0].x=60;G.units[0].y=100;G.coins=200;G.sum=2;G.state='play';G.en=[];G.q=[];roll();stageClear()"); pg.wait_for_timeout(3200)
     r = E(pg, "[G.stage,JSON.parse(localStorage.getItem('ea_run')||'{}').stage,G.rolling,$('ov').hidden,G.cp].join()"); ck('굴리는 중 라운드가 끝나도 저장되고 카드가 나옴', r == '2,2,false,false,1', r)
     E(pg, "$('ov').hidden=true;G.paused=false;G.cp=0;G.coins=200;G.state='play';roll();stageClear();window.onAppPause()"); pg.wait_for_timeout(2000)
     r = E(pg, "[G.stage,JSON.parse(localStorage.getItem('ea_run')).stage].join()"); ck('굴리는 중 화면이 꺼져도 깬 라운드가 저장됨', r == '3,3', r); E(pg, "closeSheet()"); pg.wait_for_timeout(700)
     E(pg, "G.rr=1;cards(1)"); pg.click('#rrb'); pg.wait_for_timeout(200); ck('카드 다시 뽑기', E(pg, "G.rr+','+document.querySelectorAll('[data-c]').length") == '0,3')
     # 일시정지 창을 카드가 덮지 않음
     E(pg, "$('ov').hidden=true;G.paused=false;G.cp=0;G.state='play';stageClear();window.onBackKey()"); pg.wait_for_timeout(1500)
     ck('일시정지 창 위로 카드가 안 뜸', E(pg, "!document.querySelector('[data-c]')&&!$('ov').hidden")); E(pg, "closeSheet()"); pg.wait_for_timeout(600); ck('계속하면 카드가 나옴', E(pg, "document.querySelectorAll('[data-c]').length") == 3)
     # 보상 직전에 꺼져도 받음
     E(pg, ALL + "META.n={A:1,E:1,st1:1,st2:1,st3:1};saveMeta();start('normal')"); op(pg); E(pg, "start('normal',loadRun())"); pg.wait_for_timeout(1500); r = E(pg, "G.units.length+','+G.pend.length+','+JSON.stringify([META.n,localStorage.getItem('ea_run')]).slice(0,300)"); ck('별 출발 직전에 꺼져도 받음', r.startswith('1,0'), r[:3])
     E(pg, "META.n={A:1,E:1};G.risk=2;G.state='play';G.en=[];G.q=[];stageClear()"); op(pg); E(pg, "window.__c=0;var _c=chest;start('normal',loadRun())"); a = E(pg, "G.pend.join()"); pg.wait_for_timeout(1500); ck('보물 상자 직전에 꺼져도 받음', a == 'chest' and E(pg, "G.pend.length") == 0, a)
     # 31마리 저장
     ck('31마리 저장도 이어짐', E(pg, "G.units=Array.from({length:31},()=>mkUnit('F',1));G.units.forEach(u=>{u.x=50;u.y=90});saveRun();(loadRun()||{units:[]}).units.length") == 31); pg.context.close()
    if PART in ('all', 'ui'):
     # 작은 화면에서 ▶가 화면 안
     for w, h in ((740, 360), (860, 370), (600, 300)):
         pg = new(w, h); E(pg, ALL + "META.sel={map:'lava',L:30,ld:'m'};start('normal')"); pg.wait_for_timeout(1500)
         E(pg, "G.rp=0;G.paused=false;closeSheet();G.hc=['shield','dash','heal'];G.rel=RLK.slice(0,8);hud()")
         for k in ('stg', 'rel', 'syn'):
             E(pg, f"$('{k}').click()"); q = E(pg, "(()=>{const r=$('go').getBoundingClientRect();return [Math.round(r.top),Math.round(r.bottom),innerHeight]})()"); ck(f'{w}x{h} {k} 설명을 열어도 ▶가 보임', q[1] <= q[2], q)
         E(pg, "G.units=[mkUnit('F',3)];Object.assign(G.units[0],{x:60,y:90});G.coins=999;showInfo(G.units[0]);hud()")
         q = E(pg, "(()=>{const f=x=>x&&Math.round(x.getBoundingClientRect().bottom);return [f($('slb')),f($('info')),f($('go')),innerHeight]})()"); ck(f'{w}x{h} 소환수 정보에서 ▶·팔기 보임', q[2] <= q[3] and (w < 700 or q[0] <= q[1] + 1), q)
         E(pg, "G.units=[mkUnit('F',1),mkUnit('W',1)];G.units.forEach((u,i)=>Object.assign(u,{x:60,y:90+i*20}));showInfo(G.units[0]);hud()")
         q = E(pg, "(()=>{const f=x=>{const a=x.getBoundingClientRect(),e=document.elementFromPoint(a.x+a.width/2,a.y+a.height/2);return !!e&&!!e.closest('#'+x.id)};return [f($('cvb')),f($('slb')),f($('go')),$('slb').disabled]})()"); ck(f'{w}x{h} 바꾸기·팔기가 눌리는 자리에 보임', q == [True, True, True, False], q)
         if os.environ.get('SHOT'): pg.screenshot(path=f"{os.environ['SHOT']}_{w}.png")
         pg.context.close()
    ck('오류 0개', not errs, errs[:2]); b.close()
sys.exit(1 if bad else 0)
