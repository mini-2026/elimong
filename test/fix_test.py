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
    if PART in ('all', 'top'):
     pg = new(740, 360)
     ck('원소 3개까지는 모두 나옴', E(pg, "[['A'],['A','E'],[]].map(n=>{META.n={};n.forEach(k=>META.n[k]=1);const c=new Set();for(let i=0;i<200;i++)c.add(pickEls('forest').length);return [...c].sort().join('')}).join()") == '3,34,2')
     ck('추천 해금은 판매 → 보상 카드 → 바람 → 흙', E(pg, "(()=>{META.n={};const o=[];for(let i=0;i<4;i++){const k=recN();o.push(k);META.n[k]=1}return o.join()})()") == 'sell,card,A,E')
     # 라운드 끝 → 카드 → 이벤트, 새로고침해도 같은 카드·이벤트
     E(pg, ALL + "META.n={A:1,E:1,card:1,sell:1,fork:1,cap1:1};saveMeta();META.sel={map:'forest',L:10,ld:'m'};start('normal');G.units=[mkUnit('F',2)];Object.assign(G.units[0],{x:60,y:90});G.stage=5;G.coins=200;G.state='play';G.en=[];G.q=[];window.__r=Math.random;Math.random=()=>.1;stageClear();Math.random=window.__r"); pg.wait_for_timeout(1200)
     CN = "[...document.querySelectorAll('[data-c]')].map(x=>x.textContent).join('|')"; c1 = E(pg, CN); op(pg); E(pg, "start('normal',loadRun())"); pg.wait_for_timeout(800); c2 = E(pg, CN); ck('새로고침해도 같은 카드', bool(c1) and c1 == c2, c1)
     pg.click('[data-c]'); pg.wait_for_function("document.querySelector('[data-rl]')"); r1 = E(pg, "G.rpk.join()"); op(pg); E(pg, "start('normal',loadRun())"); pg.wait_for_timeout(1300); ck('새로고침해도 같은 유물', r1 and E(pg, "[...document.querySelectorAll('[data-rl]')].map(x=>x.dataset.rl).join()") == r1, r1)
     pg.click('[data-rl]'); pg.wait_for_function("document.querySelector('[data-v]')"); ck('이벤트가 유물 다음, 소환 전에 뜸', E(pg, "G.state") == 'ready'); v = E(pg, "G.ev"); op(pg); E(pg, "start('normal',loadRun())"); pg.wait_for_timeout(900); ck('새로고침해도 같은 이벤트', E(pg, "document.querySelectorAll('[data-v]').length>0&&G.ev") == v, v)
     E(pg, "[...document.querySelectorAll('[data-v]')].filter(b=>!b.disabled).pop().click()"); pg.wait_for_timeout(1200); ck('이벤트는 한 번만', E(pg, "G.ev===''&&$('ov').hidden&&!G.paused"))
     E(pg, "$('go').click()"); f1 = E(pg, "[...document.querySelectorAll('[data-f]')].map(x=>x.dataset.f).join()"); op(pg); E(pg, "start('normal',loadRun())"); pg.wait_for_timeout(300); E(pg, "$('go').click()"); ck('새로고침해도 같은 갈림길', f1 and E(pg, "[...document.querySelectorAll('[data-f]')].map(x=>x.dataset.f).join()") == f1, f1)
     if os.environ.get('SHOT'): pg.screenshot(path=os.environ['SHOT'] + '_fork.png')
     pg.click('[data-f]'); pg.wait_for_timeout(200); ck('길을 고르면 전투 시작', E(pg, "G.state+G.fk.length") == 'play0')
     # 승급
     E(pg, "G.state='ready';G.en=[];G.q=[];G.coins=200;G.units=Array.from({length:maxU()},(_,i)=>mkUnit('F',i?2:1));G.units.forEach((u,i)=>{u.x=20+(i%6)*15;u.y=zone().y0+20+Math.floor(i/6)*18});showInfo(G.units[0]);hud()"); pg.wait_for_timeout(200)
     if os.environ.get('SHOT'): pg.screenshot(path=os.environ['SHOT'] + '_pu.png')
     q = E(pg, "['pub','slb','go'].every(i=>{const a=$(i).getBoundingClientRect(),e=document.elementFromPoint(a.x+a.width/2,a.y+a.height/2);return e&&e.closest('#'+i)})"); ck('승급·팔기·▶가 모두 눌리는 자리에 보임', q)
     pg.click('#pub'); ck('승급하면 ★2, 다음 값이 오름', E(pg, "[G.units[0].st,G.coins,puc(),!!$('pub')].join()") == '2,140,75,false')
     ck('자리가 남으면 승급이 없음', E(pg, "G.units.pop(),G.units[0]=mkUnit('F',1),showInfo(G.units[0]),!$('pub')"))
     ck('망가진 저장값은 걸러짐', E(pg, "(()=>{G.units=[mkUnit('F',1)];saveRun();const d=JSON.parse(localStorage.getItem('ea_run'));Object.assign(d,{ev:'__proto__',cpk:[1,'x'.repeat(99),{}],rpk:['constructor'],fk:[9,'1'],pu:-5});localStorage.setItem('ea_run',JSON.stringify(d));const r=loadRun();return [r.ev,r.cpk.length,r.rpk.length,r.fk.length,r.pu].join()})()") == ',0,0,0,0'); pg.context.close()
    if PART in ('all', 'hx'):
     pg = new(740, 360)
     HB = "document.querySelector('[data-l=\"30\"]')"
     E(pg, "META.n={A:1,E:1};MAPK.forEach(k=>{META.mc[k]=0;META.hx[k]=0});META.mc.forest=20;META.tut=1;META.sel={map:'forest',L:30,ld:'m',hx:0};saveMeta();home()")
     E(pg, HB + ".click()"); ck('Hard를 깨기 전에는 단계가 없음', E(pg, HB + ".textContent+META.sel.hx") == 'Hard0')
     E(pg, "start('normal');G.units=[mkUnit('F',3)];G.stage=30;G.state='play';stageClear()"); pg.wait_for_timeout(1500); t = E(pg, "$('sheet').textContent"); ck('Hard를 깨면 +1이 열림', 'Hard +1 단계가 열렸어요' in t and E(pg, "META.hx.forest+','+META.hx.ice") == '1,0', t[:60])
     op(pg); ck('다시 켜도 Hard +1이 골라져 있음', 'Hard +1' in E(pg, HB + ".textContent"), E(pg, "document.querySelector('.mdesc').textContent"))
     if os.environ.get('SHOT'): pg.screenshot(path=os.environ['SHOT'] + '_hx.png')
     q = E(pg, "(()=>{const s=$('sheet'),b=$('st').getBoundingClientRect(),h="+HB+";return [s.scrollHeight<=s.clientHeight+1,b.bottom<=innerHeight,h.scrollWidth<=h.clientWidth+1]})()"); ck('처음 화면이 안 잘림', q == [True] * 3, q)
     E(pg, HB + ".click()"); a = E(pg, HB + ".textContent"); E(pg, HB + ".click()"); ck('누를 때마다 Hard ↔ Hard +1', '+' not in a and '+1' in E(pg, HB + ".textContent"), a)
     E(pg, "start('normal');G.units=[mkUnit('F',3)];saveRun()"); ck('이어해도 Hard +1', E(pg, "loadRun().hx") == 1); E(pg, "const _d=JSON.parse(localStorage.getItem('ea_run'));_d.hx=5;localStorage.setItem('ea_run',JSON.stringify(_d))"); ck('안 연 단계는 저장값으로 못 엶', E(pg, "loadRun().hx") == 1)
     E(pg, "G.stage=30;G.state='play';stageClear()"); pg.wait_for_timeout(1500); ck('Hard +1을 깨면 +2가 열림', E(pg, "META.hx.forest") == 2)
     E(pg, "META.hx.forest=5;META.sel.hx=5;saveMeta();start('normal');G.units=[mkUnit('F',3)];G.stage=30;G.state='play';stageClear()"); pg.wait_for_timeout(1500); ck('+5가 끝', E(pg, "META.hx.forest+','+(G.newX||0)") == '5,0')
     E(pg, "localStorage.setItem('ea_run','');META.mc.ice=30;META.hx={__proto__:9,forest:'x',ice:99,lava:3};META.sel.hx=-4;saveMeta()"); op(pg); ck('망가진 단계 기록은 바로잡힘', E(pg, "[META.hx.forest,META.hx.ice,META.hx.lava,META.sel.hx].join()") == '1,5,0,0', E(pg, "JSON.stringify(META.hx)")); pg.context.close()
    if PART in ('all', 'new'):
     pg = new(900, 420); E(pg, ALL + "META.sel={map:'forest',L:30,ld:'m',hx:0};start('normal');closeSheet();G.paused=false")
     # 강한 소환수 팔기 확인
     E(pg, "G.units=[mkUnit('F',3),mkUnit('W',1),mkUnit('A',1)];G.units.forEach((u,i)=>Object.assign(u,{x:40+i*25,y:90}));G.coins=0;showInfo(G.units[0])"); pg.click('#slb'); ck('★3은 팔기 전에 물어봄', E(pg, "!!$('bkov')&&G.units.length===3"), E(pg, "$('bkov')&&$('bkov').textContent"))
     if os.environ.get('SHOT'): pg.screenshot(path=os.environ['SHOT'] + '_sell.png')
     pg.click('#bkov .main'); ck('돌아가기는 안 팔림', E(pg, "G.units.length") == 3); pg.click('#slb'); pg.click('#bkov .bad'); ck('팔기를 누르면 팔림', E(pg, "G.units.length+','+(G.coins>0)") == '2,true')
     E(pg, "showInfo(G.units[0])"); pg.click('#slb'); ck('★1은 바로 팔림', E(pg, "!$('bkov')&&G.units.length===1"))
     ck('✦1은 바로, ✦2·각성은 물어봄', E(pg, "[['sun',1,0],['sun',2,0],['sun',1,1]].map(a=>{G.units=[mkUnit(null,3,a[0],0,!!a[2],a[1]),mkUnit('F',1)];showInfo(G.units[0]);$('slb').click();const q=!!$('bkov');q&&$('bkov').remove();return +q}).join('')") == '011')
     # 숨은 합체 힌트
     ck('못 만난 숨은 소환수 짝만 힌트', E(pg, "(()=>{G.units=[mkUnit('F',2),mkUnit('W',2),mkUnit('A',1)];G.units.forEach((u,i)=>Object.assign(u,{x:40+i*30,y:100}));const k=hidKind(G.units[0],G.units[1]);seen.delete(k);const a=!!hintP();seen.add(k);const b=!!hintP();seen.delete(k);return a+','+b})()") == 'true,false', E(pg, "JSON.stringify([...seen])+!!hintP()"))
     E(pg, "G.units.forEach((u,i)=>Object.assign(u,{x:40+i*30,y:100}));G.sel=null;G.rp=0;$('ov').hidden=true;G.paused=false;info0();hud()"); pg.wait_for_timeout(1800)
     if os.environ.get('SHOT'): pg.screenshot(path=os.environ['SHOT'] + '_hint.png')
     # 특수 엘리트
     r = E(pg, "(()=>{const f=(L,S)=>{G.L=L;G.stage=S;const c={};for(let i=0;i<400;i++){G.en=[];spawn('elite');const e=G.en[0];if(e)c[e.tr]=1}G.en=[];return !!(c.snipe&&c.pull)};const o=[f(10,8),f(30,5),f(30,8),f(20,12)].join();G.L=30;return o})()"); ck('특수 엘리트는 Normal·Hard 7라운드부터', r == 'false,false,true,true', r)
     E(pg, "G.units=[mkUnit('E',3),mkUnit('E',3)];Object.assign(G.units[0],{x:zone().x0,y:90});Object.assign(G.units[1],{x:zone().x1-6,y:90});G.stage=8;G.L=30;G.state='play';G.q=[];spawn('elite');window._e=G.en[0];_e.tr='snipe';_e.x=zone().x1;_e.y=80")
     ck('암살 엘리트는 맨 뒤를 노림', E(pg, "aggro(_e)===G.units[0]")); E(pg, "_e.tr='dash'"); ck('보통 엘리트는 가까운 쪽', E(pg, "aggro(_e)===G.units[1]"))
     r = E(pg, "(()=>{_e.tr='pull';_e.hp=_e.max=1e9;_e.pt=.01;_e.spd=0;closeSheet();$('ov').hidden=true;G.rp=0;G.cp=0;G.paused=false;const u=G.units[0],x=u.x;u.hp=u.max=1e9;G.units[1].hp=1e9;for(let i=0;i<30;i++)step(.05);const m=u.x-x;_e.hp=0;G.en=[];G.q=[];step(.05);return [Math.round(m),G.state,Math.round(u.x-x)]})()"); ck('끌려간 뒤 라운드가 끝나면 제자리', 15 < r[0] < 40 and r[1] != 'play' and r[2] == 0, r)
     # 활약 순위·숙련
     pg.context.close(); pg = new(740, 360); E(pg, ALL + "META.sel={map:'forest',L:10,ld:'m'};META.mc={forest:0,ice:0,lava:0,desert:0,sea:0,night:0};META.ms={F:29};start('normal');closeSheet();G.paused=false;G.units=[mkUnit('F',3),mkUnit(null,3,'sun'),mkUnit('W',2)];G.units.forEach((u,i)=>Object.assign(u,{x:50+i*20,y:80+i*8}));G.stage=10;nextStage();for(let i=0;i<6000&&G.state==='play';i++){G.units.forEach(u=>u.hp=u.max);step(.05)}"); pg.wait_for_timeout(1700)
     r = E(pg, "[Object.values(G.dm).every(v=>v>0),Object.keys(G.dm).sort().join(),META.ms.F,META.ms.sun,document.querySelectorAll('.mvp span').length]"); ck('활약 순위·숙련 기록', r == [True, 'F3,W2,sun', 30, 1, 3], r); ck('숙련 동 배지', E(pg, "msT('F')") == 1)
     pg.wait_for_timeout(500)
     if os.environ.get('SHOT'): pg.screenshot(path=os.environ['SHOT'] + '_end.png')
     q = E(pg, "['again','re','nxm'].map(k=>{const e=$(k);if(!e)return 0;const a=e.getBoundingClientRect();return +(a.bottom<=innerHeight&&a.height<60&&e.scrollWidth<=e.clientWidth+1)}).join('')"); ck('결과 창 버튼 3개가 보임', q == '111', q)
     n = E(pg, "$('nxm').textContent"); pg.click('#nxm'); pg.wait_for_timeout(300); ck('다음 맵으로 바로 시작', E(pg, "MAPS[G.map].n") in n and E(pg, "G.map") != 'forest' and E(pg, "G.stage") == 1, n)
     E(pg, "closeSheet();home();book(false)"); pg.wait_for_timeout(500)
     if os.environ.get('SHOT'): pg.screenshot(path=os.environ['SHOT'] + '_book.png')
     # 오늘의 도전
     pg.context.close(); pg = new(740, 360); ck('첫 클리어 전에는 오늘의 도전이 안 보임', E(pg, "!$('dy')")); E(pg, "META.tut=1;META.n={A:1};META.gem=12345;META.mc.forest=10;saveMeta();home()"); q = E(pg, "(()=>{const s=$('sheet'),b=$('st').getBoundingClientRect();return [s.scrollHeight<=s.clientHeight+1,b.bottom<=innerHeight,[...document.querySelectorAll('.htop button')].filter(x=>[...x.childNodes].some(c=>{const g=document.createRange();g.selectNode(c);const a=g.getBoundingClientRect(),b=x.getBoundingClientRect();return a.right>b.right+1||a.height>30})||x.getBoundingClientRect().right>innerWidth).length===0]})()"); ck('처음 화면이 안 잘림(오늘의 도전)', q == [True] * 3, q)
     pg.wait_for_timeout(500)
     if os.environ.get('SHOT'): pg.screenshot(path=os.environ['SHOT'] + '_home.png')
     pg.click('#dy'); pg.wait_for_timeout(400)
     if os.environ.get('SHOT'): pg.screenshot(path=os.environ['SHOT'] + '_day.png')
     ck('날짜가 같으면 조건도 같고 골고루 나옴', E(pg, "(()=>{const a=[],j=x=>JSON.stringify(x);let ok=j(dayCfg('2027-01-05'))===j(dayCfg('2027-01-05')),bad=0;for(let i=0;i<360;i++){const c=dayCfg('20'+(27+(i/336|0))+'-'+String((i/28|0)%12+1).padStart(2,'0')+'-'+String(i%28+1).padStart(2,'0'));a.push(c);if(c.els.length!==3||(RUL[c.map].up&&!c.els.includes(RUL[c.map].up)))bad++}const n=f=>{const o={};a.forEach(c=>o[f(c)]=(o[f(c)]||0)+1);return Math.min(...Object.values(o))};return [ok,bad,n(c=>c.map)>35,n(c=>c.mut)>60,n(c=>c.ld)>85].join()})()") == 'true,0,true,true,true')
     pg.click('#dgo'); pg.wait_for_timeout(300); r = E(pg, "(()=>{const c=dayCfg(today());return [G.day===today(),G.map===c.map,G.els.join()===c.els.join(),G.mut===c.mut,G.ld===c.ld,has('card'),has('shop')]})()"); ck('해금이 없어도 정해진 조건으로 시작', r == [True] * 6 + [False], r)
     E(pg, "closeSheet();G.paused=false;G.units=[mkUnit(G.els[0],3)];Object.assign(G.units[0],{x:50,y:90});G.stage=4;saveRun()"); a = E(pg, "[G.map,G.els.join(),G.mut,G.ld].join('|')"); op(pg); ck('이어하기 버튼에 오늘의 도전', '오늘의 도전' in E(pg, "$('sheet').textContent")); ck('처음 화면에서는 내 해금으로 돌아옴', E(pg, "DAY+has('card')") == 'false')
     E(pg, "start('normal',loadRun())"); ck('이어해도 조건이 같음', E(pg, "[G.map,G.els.join(),G.mut,G.ld].join('|')+DAY") == a + E(pg, "today()"), a)
     g0 = E(pg, "META.gem"); E(pg, "closeSheet();G.paused=false;G.sum=7;G.kills=0;G.coins=0;G.stage=10;G.state='play';stageClear()"); pg.wait_for_timeout(1700); g1 = E(pg, "META.gem"); r = E(pg, "[META.day.r,META.day.s,META.day.w,Object.entries(META.mc).some(([k,v])=>k==='forest'?v!==10:v>0),META.br[G.map],!!$('nxm')].join()"); d1 = g1 - g0; ck('첫 클리어 보상·기록, 맵 해금은 안 바뀜', g1 - g0 >= 50 and r == '10,7,1,false,0,false', [g1 - g0, r])
     pg.click('#re'); pg.wait_for_timeout(300); ck('다시 하기도 오늘의 도전', E(pg, "G.day===today()")); g0 = E(pg, "META.gem"); E(pg, "closeSheet();G.paused=false;G.sum=9;G.kills=0;G.coins=0;G.stage=10;G.state='play';stageClear()"); pg.wait_for_timeout(1700); ck('보상은 하루 한 번', '첫 클리어 💎' not in E(pg, "$('sheet').textContent") and E(pg, "META.gem") - g0 <= d1 - 50 and E(pg, "META.day.s") == 7, E(pg, "META.gem") - g0)
     E(pg, "META.day={d:'x',r:99};META.ms={__proto__:{F:5},F:-3,W:1e9,zz:4,sun:'a'};saveMeta()"); op(pg); ck('망가진 기록은 바로잡힘', E(pg, "JSON.stringify([META.day,META.ms])") == '[{"d":"","r":0,"s":0,"w":0},{"W":99999}]', E(pg, "JSON.stringify([META.day,META.ms])"))
     pg.context.close()
    if PART in ('all', 'duo'):
     pg = new(740, 360); E(pg, ALL + "META.sel={map:'forest',L:10,ld:'m'};start('normal');closeSheet();G.rp=0;$('ov').hidden=true;G.paused=false"); mk = "window._d=(...a)=>{G.units=a.map((h,i)=>h.length===2?Object.assign(mkUnit(h[0],+h[1]),{x:40+i*22,y:40}):Object.assign(mkUnit(null,3,h),{x:40+i*22,y:40}));return G.units};"; E(pg, mk)
     # 짝꿍: 두 종류가 있을 때만, 쓰러지면 꺼짐
     r = E(pg, "DUOK.map(k=>{const p=DUO[k].p;_d(p[0]);const a=duoOn(k);_d(...p);const b=duoOn(k);G.units.pop();return +(!a&&b&&!duoOn(k))}).join('')"); ck('짝꿍 7쌍: 둘 다 있을 때만 켜짐', r == '1111111', r)
     ck('원소 3개인 판마다 만들 수 있는 짝꿍이 있음', E(pg, "['FWA','FWE','FAE','WAE'].every(t=>DUOK.some(k=>DUO[k].p.every(h=>HU[h].from.every(e=>t.includes(e)))))"))
     r = E(pg, "(()=>{const s=(...a)=>{_d(...a);return stat(G.units[0])},f=x=>+x.toFixed(2);return [f(s('F1').rate/s('F1','sand','sun').rate),f(s('dark','magma').dmg/s('dark').dmg),f(s('sun','magma','dark').dmg/s('sun').dmg)].join()})()"); ck('신기루 속도·지옥불 공격(둘에게만)', r == '1.08,1.25,1', r)
     r = E(pg, "(()=>{const R=Math.random,out=[];const hp=(t,...a)=>{_d(...a);G.en=[];spawn(t);const e=G.en[0];e.tr='dash';e.max=e.hp=1e6;Math.random=()=>.5;hit(e,1000);Math.random=R;return 1e6-e.hp};out.push(hp('elite','sun','dark')/hp('elite','sun'),hp('slime','sun','dark')/hp('slime','sun'));const cr=(...a)=>{_d(...a);G.en=[];spawn('slime');const e=G.en[0];e.max=e.hp=1e6;Math.random=()=>.17;hit(e,1000);Math.random=R;return 1e6-e.hp};out.push(cr('magma','sand')>cr('magma'));G.en=[];return out.join()})()"); ck('일식(엘리트만)·유리 폭풍', r == '1.12,1,true', r)
     r = E(pg, "(()=>{const run=(...a)=>{_d(...a);G.stage=3;G.state='play';G.q=['slime'];G.spawnT=99;G.en=[];spawn('slime');const e=G.en[0];e.hp=e.max=1e9;e.slow=0;e.spd=10;e.dash=99;const u=G.units[0];G.units.forEach(o=>{o.mp=0;o.atkT=99;o.x=10});e.x=130;const x=e.x,y=e.y;step(.05);return [Math.hypot(x-e.x,y-e.y),u.mp]};const a=run('storm'),b=run('storm','moon'),c=run('storm','sun');const near=(...a)=>{_d(...a);G.en=[];spawn('slime');const e=G.en[0];e.hp=e.max=1e9;G.units.forEach((o,i)=>{o.x=60+i*40;o.y=40;o.atkT=99;o.hp=o.max=1e5});e.x=60-e.w/2;e.y=40-e.h;e.atk=0;step(.05);return 1e5-G.units[0].hp};const n1=near('moon'),n2=near('moon','dark');G.state='ready';G.en=[];G.q=[];return [(b[0]/a[0]).toFixed(2),(c[1]/a[1]).toFixed(2),n1>0&&(n2/n1).toFixed(2)].join()})()"); ck('밀물 속도·무지개 충전·밤의 장막 피해', r == '0.88,1.15,0.88', r)
     E(pg, "META.duo={};G.duo={};_d('sun','dark','F2');hud();$('syn').click()"); pg.wait_for_timeout(500)
     r = E(pg, "[META.duo.ecl,$('banner').textContent.includes('새 짝꿍!'),!!document.querySelector('#syn .duo'),$('info').textContent.includes('일식')].join()"); ck('처음 만나면 알려 주고 표시됨', r == '1,true,true,true', r)
     q = E(pg, "(()=>{const a=$('syn').getBoundingClientRect(),b=$('pause').getBoundingClientRect(),s=$('spd')?$('spd').getBoundingClientRect():b;return a.right<=Math.min(b.left,s.left)+1&&$('go').getBoundingClientRect().bottom<=innerHeight})()"); ck('위쪽 표시·▶와 안 겹침', q)
     if os.environ.get('SHOT'): pg.screenshot(path=os.environ['SHOT'] + '_duo.png')
     q = E(pg, "DUOK.map(k=>{META.duo={};G.duo={};_d(...DUO[k].p);BQ=[];duoChk();const a=$('banner').getBoundingClientRect(),t=$('info');synInfo();const b=t.querySelector('b').getBoundingClientRect();return +(a.left>=6&&a.right<=innerWidth-6&&a.height<40&&b.top>=0&&t.textContent.trim().startsWith(DUO[k].n))}).join('')"); ck('짝꿍 알림이 화면 안에 한 줄, 정보 칸 맨 위에 설명', q == '1111111', q); E(pg, "_d('sun','dark','F2');hud()")
     E(pg, "saveRun()"); op(pg); E(pg, "start('normal',loadRun())"); pg.wait_for_timeout(300); ck('이어하면 짝꿍은 켜져 있고 다시 알리지 않음', E(pg, "duoOn('ecl')&&!$('banner').textContent.includes('짝꿍')"))
     E(pg, "closeSheet();home();META.duo={ecl:1};book(false)"); r = E(pg, "$('sheet').textContent"); ck('도감: 만난 짝꿍만 이름·효과', '일식' in r and '1/7' in r and '무지개' not in r and '???' in r)
     E(pg, "[...document.querySelectorAll('.grp')].pop().scrollIntoView()"); pg.wait_for_timeout(400)
     if os.environ.get('SHOT'): pg.screenshot(path=os.environ['SHOT'] + '_duob.png')
     E(pg, "META.duo={ecl:1,zz:1,constructor:1};saveMeta()"); op(pg); ck('망가진 짝꿍 기록은 바로잡힘', E(pg, "JSON.stringify(META.duo)") == '{"ecl":1}'); pg.context.close()
    if PART in ('all', 'dice'):
     pg = new(740, 360); E(pg, ALL + "META.n={A:1};META.sel={map:'forest',L:10,ld:'m'};start('normal');closeSheet();$('ov').hidden=true;G.paused=false;window._b=(k,t='boss')=>{G.units=['F3','W2','E2','F2','W1','E1'].map((h,i)=>Object.assign(mkUnit(h[0],+h[1]),{x:20+i*14,y:40+i%2*10}));G.units.forEach(u=>{u.hp=u.max=1e9;u.atkT=1e9;u.mp=-1e9});G.stage=10;G.state='play';G.q=[];G.en=[];G.rain=[];G.over=false;spawn(t);const e=G.en[0];e.hp=5e8;e.max=1e9;e.dk=k;e.dr=0;e.spd=0;return e}")
     r = E(pg, "(()=>{const e=_b('sm');const c={};for(let i=0;i<3000;i++){bossRoll(e);c[e.dk]=(c[e.dk]||0)+1}const re=BFL.every(k=>{for(let i=0;i<60;i++){bossRoll(e,k);if(e.dk===k)return false}return true});e.rage=1;let h=0;for(let i=0;i<300;i++){bossRoll(e);h+=e.dk==='heal'}return [Object.keys(c).length,c.sm>c.miss*1.5,re,h].join()})()"); ck('면 5종·다시 굴리면 다른 면·화난 뒤 회복 없음', r == '5,true,true,0', r)
     r = E(pg, "['sm','wide','call','heal','miss'].map(k=>{const e=_b(k),h=e.hp;e.sum=.01;step(.05);return [G.rain.length,G.q.length+G.en.length-1,+(e.hp>h),+(e.stun>2),+(!!e.dk&&e.sum>5)].join('')}).join()"); ck('면마다 정해진 일만 함(원·부하·회복·꽝)', r == '32001,52001,04001,00101,00011', r)
     r = E(pg, "Object.keys(BZ).map(t=>BFL.map(k=>{const e=_b(k,t);e.sum=.01;for(let i=0;i<100;i++)step(.05);return +(G.en.includes(e))}).join('')).join()"); ck('보스 6종 × 모든 면 오류 없음', set(r) == {'1', ','}, r)
     E(pg, "_b('heal').sum=1e6;G.coins=100;G.bdn=0;hud()"); t = E(pg, "$('go').textContent+$('go').disabled"); pg.click('#go'); r = E(pg, "[G.coins,G.bdn,G.en[0].dk!=='heal',$('go').disabled].join()"); ck('버튼으로 보스 주사위를 다시 굴림', '다시 굴리기' in t and '20' in t and r == '80,1,true,true', [t, r])
     E(pg, "G.en[0].dr=0;hud()"); ck('다시 굴릴수록 비싸짐', E(pg, "bdCost()") == 40); E(pg, "G.coins=39;hud()"); ck('코인이 모자라면 못 누름', E(pg, "$('go').disabled&&!bossRe()&&G.coins===39"))
     E(pg, "G.coins=70;hud()"); pg.wait_for_timeout(500); q = E(pg, "(()=>{const b=$('go'),a=b.getBoundingClientRect();return a.bottom<=innerHeight&&b.scrollWidth<=b.clientWidth+1&&b.scrollHeight<=b.clientHeight+1})()"); ck('버튼 글자가 안 잘림', q)
     E(pg, "G.en=[];G.q=[];step(.05)"); pg.wait_for_timeout(300); ck('보스가 없으면 버튼이 돌아옴', E(pg, "!$('go').classList.contains('bdb')&&bossE()===undefined||bossE()===null")); E(pg, "G.over=false;$('ov').hidden=true;G.paused=false;G.cp=0;G.stage=3;G.state='ready';G.units.forEach(u=>u.hp=u.max);hud()"); t = E(pg, "$('go').textContent"); pg.click('#go'); ck('▶로 다음 라운드 시작·값 처음으로', '3라운드' in t and E(pg, "G.state+G.bdn") == 'play0', t); E(pg, "hud()"); ck('보통 라운드는 전투 중', E(pg, "$('go').textContent+$('go').disabled") == '전투 중true')
     pg.context.close()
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
