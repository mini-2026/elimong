"""게임 글꼴 테스트: 줄 간격이 두 배인 폰 글꼴(손글씨 등)에서도 모든 화면이 그대로인지 봐요.
사용: python3 test/font_test.py  (문제가 있는 줄에는 ❌)
1) 글자가 게임 글꼴로 나오는지(이모지·기호는 폰 글꼴이어도 괜찮아요) 2) 폰 글꼴을 바꿔도 글자 칸 높이가 같은지 3) 오류가 없는지"""
import functools, http.server, os, re, threading
from playwright.sync_api import sync_playwright
A = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'android', 'assets')
MAIN, END, SIZES = 'game.js', '}', [(600, 300), (740, 360)]
PRE = ''
S = {'처음': 'home()',
 '게임': "META.n={};TREE.forEach(c=>c.n.forEach(n=>META.n[n.id]=1));META.tut=1;start('normal');$('ov').hidden=true;G.paused=false;G.coins=500;G.units=[mkUnit('A',1),mkUnit('F',2),mkUnit('W',3)].filter(Boolean);G.units.forEach((u,i)=>{u.x=40+i*30;u.y=zone().y0+20});hud()",
 '게임정보': "META.n={};TREE.forEach(c=>c.n.forEach(n=>META.n[n.id]=1));META.tut=1;start('normal');$('ov').hidden=true;G.paused=false;G.coins=500;G.units=[mkUnit('A',1),mkUnit('F',2),mkUnit('W',3)].filter(Boolean);G.units.forEach((u,i)=>{u.x=40+i*30;u.y=zone().y0+20});hud();showInfo(G.units[0]);hud()",
 '알림': "META.n={};TREE.forEach(c=>c.n.forEach(n=>META.n[n.id]=1));META.tut=1;start('normal');$('ov').hidden=true;G.paused=false;G.coins=500;G.units=[mkUnit('A',1),mkUnit('F',2),mkUnit('W',3)].filter(Boolean);G.units.forEach((u,i)=>{u.x=40+i*30;u.y=zone().y0+20});hud();banner('⭐ ★2 물방울 소환! 💰 +20')",
 '일시정지': "META.n={};TREE.forEach(c=>c.n.forEach(n=>META.n[n.id]=1));META.tut=1;start('normal');$('ov').hidden=true;G.paused=false;G.coins=500;G.units=[mkUnit('A',1),mkUnit('F',2),mkUnit('W',3)].filter(Boolean);G.units.forEach((u,i)=>{u.x=40+i*30;u.y=zone().y0+20});hud();pauseMenu()",
 '방법': "META.n={};TREE.forEach(c=>c.n.forEach(n=>META.n[n.id]=1));META.tut=1;start('normal');$('ov').hidden=true;G.paused=false;G.coins=500;G.units=[mkUnit('A',1),mkUnit('F',2),mkUnit('W',3)].filter(Boolean);G.units.forEach((u,i)=>{u.x=40+i*30;u.y=zone().y0+20});hud();how()",
 '보상카드': "META.n={};TREE.forEach(c=>c.n.forEach(n=>META.n[n.id]=1));META.tut=1;start('normal');$('ov').hidden=true;G.paused=false;G.coins=500;G.units=[mkUnit('A',1),mkUnit('F',2),mkUnit('W',3)].filter(Boolean);G.units.forEach((u,i)=>{u.x=40+i*30;u.y=zone().y0+20});hud();$('ov').hidden=true;G.rolling=false;cards()",
 '상점': "META.n={};TREE.forEach(c=>c.n.forEach(n=>META.n[n.id]=1));META.tut=1;start('normal');$('ov').hidden=true;G.paused=false;G.coins=500;G.units=[mkUnit('A',1),mkUnit('F',2),mkUnit('W',3)].filter(Boolean);G.units.forEach((u,i)=>{u.x=40+i*30;u.y=zone().y0+20});hud();rollStock();shopIn()",
 '갈림길': "META.n={};TREE.forEach(c=>c.n.forEach(n=>META.n[n.id]=1));META.tut=1;start('normal');$('ov').hidden=true;G.paused=false;G.coins=500;G.units=[mkUnit('A',1),mkUnit('F',2),mkUnit('W',3)].filter(Boolean);G.units.forEach((u,i)=>{u.x=40+i*30;u.y=zone().y0+20});hud();fork()",
 '이벤트': "META.n={};TREE.forEach(c=>c.n.forEach(n=>META.n[n.id]=1));META.tut=1;start('normal');$('ov').hidden=true;G.paused=false;G.coins=500;G.units=[mkUnit('A',1),mkUnit('F',2),mkUnit('W',3)].filter(Boolean);G.units.forEach((u,i)=>{u.x=40+i*30;u.y=zone().y0+20});hud();G.ev=EVT[0].i;evt()",
 '승리': "META.n={};TREE.forEach(c=>c.n.forEach(n=>META.n[n.id]=1));META.tut=1;start('normal');$('ov').hidden=true;G.paused=false;G.coins=500;G.units=[mkUnit('A',1),mkUnit('F',2),mkUnit('W',3)].filter(Boolean);G.units.forEach((u,i)=>{u.x=40+i*30;u.y=zone().y0+20});hud();end(true)",
 '패배': "META.n={};TREE.forEach(c=>c.n.forEach(n=>META.n[n.id]=1));META.tut=1;start('normal');$('ov').hidden=true;G.paused=false;G.coins=500;G.units=[mkUnit('A',1),mkUnit('F',2),mkUnit('W',3)].filter(Boolean);G.units.forEach((u,i)=>{u.x=40+i*30;u.y=zone().y0+20});hud();end(false)",
 '오늘': 'home();daySheet()',
 '업적': 'home();achList()',
 '해금': 'home();shop()',
 '도감': 'home();book()',
 '확인창': "home();ask('새로 시작할까요?','하던 판은 사라져요','새로 시작',()=>{})",
 '정보창': "home();$('ver').click()"}
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=A)); threading.Thread(target=srv.serve_forever, daemon=True).start()
FF = lambda t: '@font-face{font-family:HW;src:local("Noto Sans CJK KR"),local("NotoSansCJKkr-Regular")' + (';ascent-override:210%;descent-override:130%' if t else '') + '}'
def rt(r):
    f = r.request.url.split('?')[0].split('/')[-1] or 'index.html'; s = open(os.path.join(A, f), encoding='utf8').read().replace('system-ui', 'HW')
    if f == MAIN: i = s.rindex(END); s = s[:i] + '\nwindow.__e=c=>eval(c);\n' + s[i:]
    r.fulfill(body=s, content_type={'js': 'text/javascript', 'css': 'text/css'}.get(f.split('.')[-1], 'text/html') + '; charset=utf-8')
MEAS = """()=>[...document.querySelectorAll('body *')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&r.height&&!e.closest('svg')&&(e.tagName==='BUTTON'||[...e.childNodes].some(n=>n.nodeType===3&&n.data.trim()))}).map(e=>[e.__id||(e.__id=window.__n=(window.__n||0)+1),e.id||e.className||e.tagName,e.textContent.trim().slice(0,12),e.getBoundingClientRect().height])"""
PHONE = """function(){const r=this.getBoundingClientRect();return r.width&&r.height?[...this.childNodes].filter(n=>n.nodeType===3).map(n=>n.data).join('').replace(/[^\\w가-힣ㄱ-ㅣ]/g,''):''}"""
bad = 0
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get('CHROME', '/usr/bin/google-chrome'), args=['--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1'])
    for w, h in SIZES:
        for n, c in S.items():
            x = b.new_context(viewport={'width': w, 'height': h}, bypass_csp=True, service_workers='block'); g = x.new_page(); out = []
            g.on('pageerror', lambda e: out.append(str(e)[:120])); g.route(re.compile(r'\.(js|css|html)(\?.*)?$|/$'), rt)
            g.goto(f'http://127.0.0.1:{srv.server_port}/index.html'); g.wait_for_function('!!window.__e'); g.wait_for_timeout(200)
            g.evaluate("f=>{const s=document.createElement('style');s.id='__f';s.textContent=f;document.head.append(s);return document.fonts.load('16px HW')}", FF(0))
            g.evaluate('c=>{__e(c)}', (PRE + ';' if PRE else '') + c); g.wait_for_timeout(700); one = {e[0]: e[3] for e in g.evaluate(MEAS)}
            g.evaluate("f=>{document.getElementById('__f').textContent=f;return document.fonts.load('16px HW').then(()=>{dispatchEvent(new Event('resize'))})}", FF(1)); g.wait_for_timeout(250)
            out += [f'{k}[{t}] {one[i]:.0f}→{v:.0f}' for i, k, t, v in g.evaluate(MEAS) if i in one and v - one[i] > 2]
            if (w, h) == SIZES[0]:
                d = x.new_cdp_session(g); d.send('DOM.enable'); d.send('CSS.enable'); r = d.send('DOM.getDocument')['root']['nodeId']
                for i in d.send('DOM.querySelectorAll', {'nodeId': r, 'selector': 'body *'})['nodeIds']:
                    try:
                        if all(f['isCustomFont'] and f['familyName'] != 'HW' for f in d.send('CSS.getPlatformFontsForNode', {'nodeId': i})['fonts']): continue
                        t = d.send('Runtime.callFunctionOn', {'objectId': d.send('DOM.resolveNode', {'nodeId': i})['object']['objectId'], 'functionDeclaration': "function(){return getComputedStyle(this).fontFamily.startsWith('NotoKR')?'':(" + PHONE + ").call(this)}", 'returnByValue': True})['result']['value']
                        if t: out.append(f'폰 글꼴로 나옴 [{t[:12]}]')
                    except Exception as e:
                        if 'node' not in str(e).lower(): raise
            bad += len(out); print('❌' if out else '✅', f'{w}×{h}', n, ' / '.join(out[:6])); x.close()
    b.close()
print('문제', bad, '개')
