{
const $=id=>document.getElementById(id);
const EL={F:{n:'불',e:'[[eF]]',c:'#ff6a3d'},W:{n:'물',e:'[[eW]]',c:'#3da5ff'},A:{n:'바람',e:'[[eA]]',c:'#4fd6a6'},E:{n:'흙',e:'[[eE]]',c:'#c98a4a'}};
let LAST=10;const ORDER='FWAE';
const UN={F:['불씨','불꽃 정령','화염 군주'],W:['물방울','물의 정령','해일 여왕'],A:['바람새','폭풍새','하늘 군주'],E:['새싹돌','꽃바위','숲의 거신']},JOB={F:['불씨 도둑','화염 도적','불꽃 그림자'],W:['물방울 견습생','물의 마법사','바다의 대마법사'],A:['꼬마 궁수','바람 궁수','폭풍 명궁'],E:['돌멩이 전사','바위 전사','대지의 기사']},GLD={F:['꼬마 태양 왕자','태양 기사','태양 왕'],W:['별빛 꼬마','별빛 공주','밤하늘 여왕'],A:['꼬마 깃털 기사','하늘 기사','하늘 수호 기사'],E:['수정 새싹','수정 바위','수정 수호자']},unm=(el,i)=>(typeof META!=='undefined'&&META.sk?[UN,JOB,GLD][META.sk[el]]||UN:UN)[el][i];
const UD={F:'터지는 불꽃 · 화상',W:'적을 느리게 · ★2부터 아군 치료',A:'아주 빠르게 · 별만큼 여러 적',E:'튼튼한 근접 방패 · 앞줄에'};
const HU={sun:{n:'태양 정령',e:'[[sun]]',c:'#ffcf3d',from:['F','A'],d:'크게 터지는 태양 불꽃',h:'불과 바람이 함께 자라면(★2끼리)…'},
 moon:{n:'달 정령',e:'[[moon]]',c:'#dfe6ff',from:['W','E'],d:'모든 적을 얼리고 아군 치료',h:'물과 흙이 함께 자라면(★2끼리)…'},
 dark:{n:'어둠 정령',e:'[[dark]]',c:'#a066ff',from:['F','W'],d:'적 3마리의 생명을 빼앗아요',h:'서로 싫어하는 두 원소를 합치면(★2끼리)…'},
 light:{n:'빛의 천사',e:'[[light]]',c:'#fff3a0',from:['sun','moon'],d:'모든 적에게 빛 · 아군 치료',h:'해와 달을 합치면…'},
 magma:{n:'마그마 정령',e:'[[magma]]',c:'#ff7a3d',from:['F','E'],d:'불타는 바위 · 화상',h:'불과 흙이 함께 자라면(★2끼리)…',lock:'h_mg'},
 storm:{n:'폭풍 정령',e:'[[storm]]',c:'#8fb4ff',from:['W','A'],d:'번개로 여러 적 · 느리게',h:'물과 바람이 함께 자라면(★2끼리)…',lock:'h_st'},
 sand:{n:'모래 정령',e:'[[sand]]',c:'#e8c27a',from:['A','E'],d:'모래 폭풍 · 적 기절',h:'바람과 흙이 함께 자라면(★2끼리)…',lock:'h_sd'}};
const HIMG=k=>HU[k]&&HU[k].img?[HU[k].img,HU[k].f]:[k,null];const hidOn=k=>!HU[k].lock||has(HU[k].lock);
const PAL={F:{y:'#ffe066',o:'#ff9a3d',r:'#f0603a',k:'#1a1426',w:'#fff',p:'#ffb0a0',n:'#4a1408',c:'#ffd23f',q:'#6dd6ff',e:'#8a3fb0'},W:{b:'#4aaeff',l:'#c8ecff',d:'#2a78d0',k:'#1a1426',w:'#fff',f:'#2a78d0',p:'#ffb0c8',n:'#0f2a4a',h:'#ffd23f'},
 A:{g:'#5ddcb0',w:'#f6fffb',k:'#1a1426',y:'#ffb03d',t:'#2a9a7a',c:'#ffd23f',p:'#ffb0b8'},E:{r:'#b09378',d:'#5a4434',y:'#ffd23f',m:'#5fa040',q:'#9fe8ff',g:'#7ad35a',s:'#3f8a3a',k:'#1a1426',w:'#fff',p:'#ff9aa8',n:'#3a2014',f:'#ff8ac8'},
 sun:{y:'#ffe066',o:'#ffa030',k:'#1a1426',w:'#fff',p:'#ff9a7a',n:'#6a2a10'},moon:{l:'#e3e9ff',k:'#1a1426',w:'#fff',m:'#9aa2c8',s:'#ffe680',e:'#5a4ab0',p:'#ffb0c8',n:'#5a5a80'},dark:{d:'#6a3fa0',h:'#2a1440',r:'#ff5d7d',w:'#fff',p:'#ff9ad0',n:'#14081f',v:'#3a2060'},light:{h:'#ffd23f',s:'#ffe9a0',w:'#fffaf0',k:'#1a1426',p:'#ffb0c8',n:'#c08040',d:'#ffe066'}};
const SK={F1:{n:'불꽃 튀기기',d:'작은 불덩이 3개를 던져요',cd:7},F2:{n:'화염 폭발',d:'맨 앞 적 주변을 크게 태워요',cd:8},F3:{n:'메테오',d:'불덩이 4개가 하늘에서 떨어져요',cd:9},
 W1:{n:'치유의 물방울',d:'아군 모두 체력 15 회복',cd:7},W2:{n:'물의 감옥',d:'앞쪽 적 3마리를 2.5초 얼려요',cd:8},W3:{n:'대해일',d:'모든 적을 밀어내고 아군 30 회복',cd:10},
 A1:{n:'돌풍',d:'앞쪽 적들을 뒤로 날려요',cd:6},A2:{n:'번개 사슬',d:'번개가 적 6마리를 튀어 다녀요',cd:7},A3:{n:'폭풍 질주',d:'4초 동안 공격 속도 3배 + 번개 폭풍',cd:10},
 E1:{n:'단단해지기',d:'4초 동안 받는 피해가 70% 줄어요',cd:8},E2:{n:'꽃가루',d:'주변 아군 회복 + 주변 적 1초 기절',cd:8},E3:{n:'대지 진동',d:'땅 위 모든 적에게 피해 + 1.5초 기절',cd:9},
 sun:{n:'일출',d:'모든 적을 크게 태워요',cd:9},moon:{n:'월광',d:'모든 적 3초 얼리기 + 아군 40 회복',cd:10},dark:{n:'박쥐 떼',d:'적 5마리의 생명을 빼앗아 아군 회복',cd:8},magma:{n:'용암 분출',d:'맨 앞 적들에게 큰 불 피해 + 화상',cd:9},storm:{n:'천둥',d:'적 6마리에게 번개 + 느리게',cd:8},sand:{n:'모래 폭풍',d:'모든 적 피해 + 1.5초 기절',cd:10},light:{n:'심판의 빛',d:'모든 적에게 큰 피해 + 아군 모두 회복',cd:12}};
const MAPS={forest:{th:'mF',hp:1,n:'숲',e:'[[mF]]',bg:'bg',boss:'boss',elite:'elite',d:'시작하는 숲. 보스는 슬라임을 불러요'},
 ice:{th:'mI',hp:1.25,n:'얼음 동굴',e:'[[mI]]',bg:'bgI',boss:'bossI',elite:'eliteI',d:'보스가 소환수를 얼리고, 엘리트에게 맞으면 얼어요',need:'forest'},
 lava:{th:'mL',hp:1.35,n:'화산',e:'[[mL]]',bg:'bgL',boss:'bossL',elite:'eliteL',d:'보스가 불비를 내리고, 엘리트에게 맞으면 화상',need:'ice'},
 desert:{th:'mD',hp:1.4,n:'사막',e:'[[mD]]',bg:'bgD',boss:'bossD',elite:'eliteD',d:'보스의 모래 폭풍에 소환수가 느려지고, 엘리트에게 맞아도 느려져요',need:'lava'},
 sea:{th:'mS',hp:1.6,n:'바다',e:'[[mS]]',bg:'bgS',boss:'bossS',elite:'eliteS',d:'보스가 먹물로 스킬 충전을 없애고, 엘리트에게 맞으면 충전이 줄어요',need:'desert'},
 night:{th:'mN',hp:1.35,n:'밤 묘지',e:'[[mN]]',bg:'bgN',boss:'bossN',elite:'eliteN',d:'보스가 해골을 부르고 잠깐 유령이 되며, 엘리트는 때리면서 회복해요',need:'sea'}};
const MAPK=['forest','ice','lava','desert','sea','night'],MODES=[10,20,30],MN={10:'Easy',20:'Normal',30:'Hard'};
const ET={slime:{hp:30,spd:9,dmg:5,col:'#8a5cc8',coin:2},bat:{hp:20,spd:15,dmg:4,col:'#3f9a9a',fly:1,coin:2},skel:{hp:55,spd:8,dmg:8,col:'#e8e2cf',coin:3},golem:{hp:160,spd:5,dmg:15,col:'#8a6a50',coin:6},boss:{hp:1300,spd:3.5,dmg:25,col:'#7a2fc0',s:2,coin:30},elite:{hp:350,spd:6,dmg:14,col:'#ff5d5d',coin:15},
 bossI:{hp:1300,spd:3.5,dmg:25,col:'#8fd8ff',s:2,coin:30,bn:'서리 거인'},bossL:{hp:1300,spd:3.5,dmg:25,col:'#ff7a3d',s:2,coin:30,bn:'용암 거인'},
 eliteI:{hp:350,spd:6,dmg:14,col:'#8fd8ff',coin:15,ice:1},eliteL:{hp:350,spd:6,dmg:14,col:'#ff7a3d',coin:15,lava:1},
 bossD:{hp:1300,spd:3.5,dmg:25,col:'#e8c27a',s:2,coin:30,bn:'모래 전갈왕'},bossS:{hp:1300,spd:3.5,dmg:25,col:'#4fb8d8',s:2,coin:30,bn:'거대 문어'},bossN:{hp:1300,spd:3.5,dmg:25,col:'#9a7ad8',s:2,coin:30,bn:'유령 왕'},
 eliteD:{hp:350,spd:6,dmg:14,col:'#e8c27a',coin:15,sl:1},eliteS:{hp:350,spd:6,dmg:14,col:'#4fb8d8',coin:15,ink:1},eliteN:{hp:350,spd:6,dmg:14,col:'#9a7ad8',coin:15,leech:1}};ET.boss.bn='슬라임 왕';
let FACES=['F','W','A','E','star','coin'];const FE={F:'🔥',W:'💧',A:'🌪️',E:'🪨',star:'⭐',coin:'💰'},FCOL={F:'#ff8a5d',W:'#6dbdff',A:'#7fe6c0',E:'#d9a46a',star:'#fff3a0',coin:'#ffe066'};
const ROT=[[0,0],[0,180],[0,-90],[0,90],[-90,0],[90,0]];
// 도트 캐시: 테두리 + 명암
const shift=(h,f)=>{const n=parseInt(h.slice(1,7),16);const ch=v=>Math.max(0,Math.min(255,Math.round(f>0?v+(255-v)*f:v*(1+f)))).toString(16).padStart(2,'0');return'#'+ch(n>>16)+ch(n>>8&255)+ch(n&255)};

const IMG={};['F1','F2','F3','W1','W2','W3','A1','A2','A3','E1','E2','E3','sun','moon','dark','light','slime','bat','skel','golem','boss','bg','magma','storm','sand','bossI','bossL','elite','eliteI','eliteL','slimeI','batI','skelI','golemI','slimeL','batL','skelL','golemL','bgI','bgL',...['D','S','N'].flatMap(x=>['slime','bat','skel','golem','boss','elite','bg'].map(k=>k+x)),'tShield','tSplit','tHeal','tDash',...[...'FWAE'].flatMap(e=>[e+'1k1',e+'2k1',e+'3k1',e+'1k2',e+'2k2',e+'3k2']),...['xF','xW','xA','xE','sBurn','sFrz','sStun','sHeal','sShield','sEvo','sAwk','sDie','kHit',...['F1','F2','F3','W1','W2','W3','A1','A2','A3','E1','E2','E3','sun','moon','dark','magma','storm','sand','light'].map(k=>'k'+k)]].forEach(k=>{const i=new Image();i.src='img/'+k+(/^bg/.test(k)?'.webp':'.png');IMG[k]=i});
const UH={1:11,2:14,3:17},EH={slime:9,bat:9,skel:12,golem:12,boss:26,elite:20,bossI:26,bossL:26,eliteI:20,eliteL:20,bossD:26,bossS:26,bossN:26,eliteD:20,eliteS:20,eliteN:20};
const ok=i=>i&&i.complete&&i.naturalWidth;
function dim(k,h){const i=IMG[k];return ok(i)?[h*i.naturalWidth/i.naturalHeight,h]:[h,h]}
const uDim=u=>dim(u.hid?HIMG(u.hid)[0]:skinK(u.el,u.st)[0],u.hid?16:UH[u.st]);
const TINT=new Map();function tint(k,fl){const key=k+'|'+fl;let c=TINT.get(key);if(!c){const i=IMG[k];c=document.createElement('canvas');c.width=i.naturalWidth;c.height=i.naturalHeight;const g=c.getContext('2d');g.filter=fl;g.drawImage(i,0,0);TINT.set(key,c)}return c}
function dimg(k,x,y,w,h,fl){let i=IMG[k];if(!ok(i))return;if(fl)i=tint(k,fl);cx.imageSmoothingEnabled=true;cx.imageSmoothingQuality='high';cx.drawImage(i,x*SC,y*SC,w*SC,h*SC);cx.imageSmoothingEnabled=false}
const EV=new Set(['slime','bat','skel','golem']),MSX={ice:'I',lava:'L',desert:'D',sea:'S',night:'N'},EK=(t,m)=>ET[t].img||(m&&MSX[m]&&EV.has(t)?t+MSX[m]:t);const ICO=k=>`<img src="img/${k}.png" class="ic" alt="">`;const EMO={'💰':'iCoin','💎':'iGem','⭐':'dstar'},ISRC=k=>'img/'+k+(/^(m[A-Z]|bg)/.test(k)?'.webp':'.png'),TX=h=>String(h).replace(/<[^>]*>|\[\[(\w+)\]\]|💰|💎|⭐/g,(m,k)=>m[0]==='<'?m:`<img src="${ISRC(k||EMO[m])}" class="ic" alt="">`);
function icon(name,pal,px){const i=document.createElement('img'),h=HU[name]?HIMG(name):EL[name[0]]&&name.length===2?skinK(name[0],+name[1]):[name,null];i.src='img/'+h[0]+'.png';i.style.cssText=`height:${px*14}px;width:auto;flex:none${h[1]?';filter:'+h[1]:''}`;return i}

let WW=140,WH=100,GY=86,SC=3,TOP=10;
const cv=$('cv'),cx=cv.getContext('2d');let bg=null;
function fitDice(){const t=$('tray');if(t)t.style.setProperty('--d',Math.max(48,Math.min(t.clientWidth,t.clientHeight)*.58)+'px')}
function resize(){fitDice();const d=Math.min(2,devicePixelRatio||1);cv.width=1;cv.height=1;const w=cv.clientWidth,h=cv.clientHeight||200;
 SC=w/WW;WH=Math.max(70,Math.floor(h/SC));GY=WH-2;TOP=Math.round(WH*.17);cv.width=w*d;cv.height=WH*SC*d;cx.setTransform(d,0,0,d,0,0);cx.imageSmoothingEnabled=false;
{const v=$('ver');ZX=v?Math.max(8,Math.ceil((v.getBoundingClientRect().right-cv.getBoundingClientRect().left)/SC)+2):8}makeBg();if(G){const z=zone();for(const u of G.units){u.x=Math.max(z.x0,Math.min(z.x1,u.x));u.y=Math.max(z.y0,Math.min(z.y1,u.y))}for(const e of G.en)e.y=Math.max(TOP,Math.min(WH-e.h-1,e.y))}}
function makeBg(){bg=document.createElement('canvas');bg.width=WW;bg.height=WH;const g=bg.getContext('2d'),f=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
 const H=(x,y)=>{const v=Math.sin(x*12.9898+y*78.233)*43758.5453;return v-Math.floor(v)};
 const GR=['#5aa246','#549c42','#4f963e','#5fa84a'];
 for(let y=0;y<WH;y++)for(let x=0;x<WW;x++){const n=H(Math.floor(x/3),Math.floor(y/3)),l=Math.sin(x/18+y/23)*.5+.5;f(x,y,1,1,GR[Math.floor((n*.6+l*.4)*3.99)])}
 for(let i=0;i<90;i++){const x=Math.floor(H(i,1)*WW),y=Math.floor(TOP+H(i,2)*(WH-TOP));f(x,y,1,2,'#6dba52');f(x+1,y-1,1,2,'#7ccc5c');f(x-1,y,1,1,'#3f7f33')}
 const py=x=>Math.round(WH*.58+Math.sin(x/17)*8+Math.sin(x/7)*2);
 for(let x=0;x<WW;x++){const y=py(x);f(x,y-4,1,9,'#b8935e');f(x,y-5,1,1,'#8a6a40');f(x,y+5,1,1,'#8a6a40');f(x,y-4,1,1,'#cfab72');if(H(x,9)<.25)f(x,y-2+Math.floor(H(x,3)*5),1,1,'#9a7a4c')}
 const pond=(cx0,cy0,rx,ry)=>{for(let y=-ry;y<=ry;y++)for(let x=-rx;x<=rx;x++){const d=(x*x)/(rx*rx)+(y*y)/(ry*ry);if(d<=1)f(cx0+x,cy0+y,1,1,d>.75?'#3a7ab0':d>.4?'#4a9ad0':'#62b2e8')}f(cx0-rx/2,cy0-1,3,1,'#bfe6ff');f(cx0+1,cy0+1,2,1,'#bfe6ff')};
 pond(Math.round(WW*.42),TOP+9,9,4);
 for(let i=0;i<10;i++){const x=Math.floor(H(i,5)*(WW-30))+8,y=Math.floor(TOP+12+H(i,6)*(WH-TOP-16));const c=['#ffd23f','#ff8ac8','#ffffff','#b48aff'][i%4];f(x,y,1,1,c);f(x+2,y+1,1,1,c);f(x+1,y+2,1,1,c);f(x+1,y+1,1,1,'#fff6a0')}
 for(let i=0;i<4;i++){const x=Math.floor(20+H(i,7)*(WW-50)),y=Math.floor(TOP+14+H(i,8)*(WH-TOP-18));f(x,y+3,5,1,'#3a7034');f(x,y,5,3,'#8a8e98');f(x+1,y,3,1,'#b0b4bc');f(x+3,y+2,2,1,'#6a6e78')}
 for(let i=0;i<3;i++){const x=Math.floor(15+H(i,11)*(WW-40)),y=Math.floor(WH-6-H(i,12)*10);f(x+1,y+1,1,2,'#f0e6d0');f(x,y,3,1,'#e0503a');f(x+1,y-1,1,1,'#e0503a');f(x,y,1,1,'#fff')}
 const tree=(x,y,r)=>{f(x-r,y+r-1,r*2+2,2,'#2c5a28');f(x-1,y+r-3,2,4,'#6a4a2a');for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++){if(dx*dx+dy*dy>r*r)continue;const l=(-dx-dy)/(r*1.4);f(x+dx,y+dy-3,1,1,l>.45?'#5fb055':l>0?'#3f8a40':'#2e6b34')}f(x-r+2,y-r-1,2,1,'#7fcc6a')};
 for(let x=-2;x<WW+6;x+=9)tree(x+Math.round(H(x,4)*3),3+Math.round(H(x,5)*2),5+Math.round(H(x,6)*2));
 for(let x=4;x<WW;x+=26)tree(x+Math.round(H(x,8)*6),WH+1,4);
 for(let y=0;y<WH;y++){const k=Math.max(0,1-(WW-1-0)/1);for(let x=WW-22;x<WW;x++){const a=(x-(WW-22))/22;if(H(x,y)<a*a*1.1)f(x,y,1,1,a>.7?'#1e1838':'#2c2448')}}
 g.globalAlpha=.18;g.fillStyle='#000';g.fillRect(0,0,WW,2);g.fillRect(0,WH-2,WW,2);g.fillRect(0,0,2,WH);g.globalAlpha=1}
addEventListener('resize',()=>setTimeout(resize,50));
const px=(x,y,w,h,c)=>{cx.fillStyle=c;cx.fillRect(Math.round(x)*SC,Math.round(y)*SC,Math.ceil(w*SC),Math.ceil(h*SC))};
// 부드러운 효과: 캐릭터 그림과 어울리게 네모 픽셀 대신 동그란 빛으로 그린다
const dot=(x,y,r,c,a=1)=>{cx.globalAlpha=a;cx.fillStyle=c;cx.beginPath();cx.arc(x*SC,y*SC,Math.max(.6,r*SC),0,6.283);cx.fill();cx.globalAlpha=1};
const glow=(x,y,r,c,a=1)=>{dot(x,y,r*1.9,c,a*.22);dot(x,y,r,c,a*.9);dot(x,y,r*.45,'#ffffff',a*.85)};
const ring=(x,y,rx,ry,c,a=1,lw=1.5,dash)=>{cx.globalAlpha=a;cx.strokeStyle=c;cx.lineWidth=lw;if(dash)cx.setLineDash(dash);cx.beginPath();cx.ellipse(x*SC,y*SC,Math.max(1,rx*SC),Math.max(1,ry*SC),0,0,6.283);cx.stroke();cx.setLineDash([]);cx.globalAlpha=1};
const rr=(x,y,w,h,r,c)=>{cx.fillStyle=c;cx.beginPath();if(cx.roundRect)cx.roundRect(x,y,Math.max(0,w),h,r);else cx.rect(x,y,Math.max(0,w),h);cx.fill()};
const bar2=(cxp,yp,w,hp,mp)=>{const W=Math.round(w),X=Math.round(cxp-W/2),Y=Math.round(yp),H=mp==null?4:7;rr(X-1,Y-1,W+2,H+2,3,'#000a');rr(X,Y,W*Math.max(0,Math.min(1,hp)),4,2,hp>.35?'#6ee08a':'#ff5d7d');if(mp!=null)rr(X,Y+5,W*Math.max(0,Math.min(1,mp)),2,1,mp>.85?'#cfeeff':'#4a9aff')};
const uKey=u=>u.hid||u.el+u.st,uName=u=>u.hid?HU[u.hid].n:unm(u.el,u.st-1),uCol=u=>u.hid?HU[u.hid].c:EL[u.el].c,uPal=u=>PAL[u.hid||u.el],sName=u=>u.hid||u.el+u.st;
const HB={sun:'FA',moon:'WE',dark:'FW',light:'FWAE',magma:'FE',storm:'WA',sand:'AE'};
function stat(u){const s=stat0(u);if(G){const b=G.buff;s.dmg=s.dmg*(u.rb?1.6:1)*(u.aw?1.5:1)*b.atk*(u.el?b[u.el]:[...HB[u.hid]].reduce((a,e)=>a+b[e],0)/HB[u.hid].length)*(!u.hid&&resOn(u.el)?1.2:1)*(b.s1&&!u.hid&&u.st<=2?1.3:1);s.rate/=b.spd}return s}
function stat0(u){if(u.hid)return{sun:{hp:290,dmg:112,rate:.9,splash:16,burn:1},moon:{hp:336,dmg:72,rate:2.5,aoe:1,frz:1,heal:8},dark:{hp:290,dmg:86,rate:.7,multi:3,steal:.12},light:{hp:550,dmg:171,rate:1.2,aoe:1,heal:8},magma:{hp:410,dmg:125,rate:1,splash:12,burn:1},storm:{hp:265,dmg:39,rate:.55,multi:4,slow:1},sand:{hp:569,dmg:105,rate:1.2,splash:14}}[u.hid];
 const m=[1,2.3,4.8][u.st-1];return{F:{hp:50*m,dmg:11*m,rate:1,splash:8+u.st*3,burn:u.st>=2},W:{hp:60*m,dmg:6*m,rate:1.1,slow:1,heal:u.st>=2?5*m:0},A:{hp:45*m,dmg:4.5*m,rate:.45,multi:u.st},E:{hp:160*m,dmg:12*m,rate:1.2,melee:1}}[u.el]}
let seen=new Set(),best=0,bestE=0,META={gem:0,n:{},clr:0,clrH:0};
const SAFEJ=(t,d)=>{try{const v=JSON.parse(t,(k,x)=>k==='__proto__'||k==='constructor'||k==='prototype'?undefined:x);return v==null?d:v}catch(e){return d}};
try{const o=SAFEJ(localStorage.getItem('ea_tree')||'{}',{});if(o&&typeof o==='object'&&!Array.isArray(o))Object.assign(META,o)}catch(e){}
for(const k in META)if(!['gem','n','clr','clrH','tut','mc','ach','sk','sel','br'].includes(k))delete META[k];if(!META.n||typeof META.n!=='object')META.n={};META.gem=Math.min(1e7,Math.max(0,Math.floor(+META.gem)||0));META.tut=META.tut?1:0;META.clr=META.clr?1:0;META.clrH=META.clrH?1:0;let RF=0;{let rf=0;if(META.n&&META.n.endless)rf+=50;RF=rf;const ids=new Set(['A','E','res','sell','card','shop','cap1','awk','cap2','gold1','hp1','luck','rb','c1','c2','s1','h_mg','h_st','h_sd','k1','k2','k3','chest','fork','mut','rr','gd','up']);const n={};for(const k in META.n)if(ids.has(k))n[k]=1;META.n=n;META.gem+=rf}
{const o=META.mc&&typeof META.mc==='object'?META.mc:{},mc={};for(const k of MAPK)mc[k]=[0,10,20,30].includes(+o[k])?+o[k]:0;if(META.clr&&!mc.forest)mc.forest=10;META.mc=mc;const b0=META.br&&typeof META.br==='object'?META.br:{},br={};for(const k of MAPK){const v=Math.floor(+b0[k]);br[k]=v>=0&&v<=30?v:0}META.br=br;
 const a=META.ach&&typeof META.ach==='object'?META.ach:{},ac={};for(const k in a)if(/^[a-z0-9]{1,12}$/.test(k))ac[k]=1;META.ach=ac;
 const k0=META.sk&&typeof META.sk==='object'?META.sk:{},sk={};for(const e of'FWAE')sk[e]=[0,1,2].includes(+k0[e])?+k0[e]:0;sk.sp=k0.sp?1:0;META.sk=sk;
 const s0=META.sel||{};META.sel={map:MAPK.includes(s0.map)?s0.map:'forest',L:[10,20,30].includes(+s0.L)?+s0.L:10}}
if(RF)try{localStorage.setItem('ea_tree',JSON.stringify(META))}catch(e){}
const SKINS=[null,'hue-rotate(150deg)','hue-rotate(250deg) saturate(1.3)'],skinF=el=>META.sk&&META.sk[el]?SKINS[META.sk[el]]:null,SKIMG=new Set([...'FWAE'].flatMap(e=>[e+'1k1',e+'2k1',e+'3k1',e+'1k2',e+'2k2',e+'3k2'])),skinK=(el,st)=>{const n=META.sk&&META.sk[el],k=el+st+'k'+n;return!n?[el+st,null]:SKIMG.has(k)?[k,null]:[el+st,SKINS[n]]};
const mapOpen=m=>!MAPS[m].need||META.mc[MAPS[m].need]>=10,modeOpen=(m,L)=>L===10||META.mc[m]>=L-10;
const saveMeta=()=>{try{localStorage.setItem('ea_tree',JSON.stringify(META))}catch(e){}};
const TREE=[
 {t:'원소',c:'#4fd6a6',n:[{id:'A',i:'eA',e:'🌪️',n:'바람 원소',d:'주사위에 바람새가 나와요',c:30},{id:'E',i:'eE',e:'🪨',n:'흙 원소',d:'주사위에 새싹돌이 나와요',c:40},{id:'res',e:'🔗',n:'원소 공명',d:'같은 원소 소환수가 3마리 이상이면 그 원소 공격 +20%',c:70}]},
 {t:'정비',c:'#ffe066',n:[{id:'sell',e:'🏷️',n:'판매',d:'소환수를 눌러 코인으로 팔 수 있어요',c:15},{id:'card',e:'🃏',n:'보상 카드',d:'라운드를 깰 때마다 강화 카드 3장 중 1장을 골라요',c:35},{id:'shop',e:'🏪',n:'상점',d:'라운드 사이에 상점이 열려 소환권·물약을 코인으로 사요',c:60}]},
 {t:'성장',c:'#F5B400',n:[{id:'cap1',e:'🚩',n:'소환 한도 I',d:'전장에 둘 수 있는 소환수 12 → 16',c:25},{id:'awk',e:'🌟',n:'각성',d:'★3 소환수를 💰로 각성시켜요. 체력·공격 1.5배, 황금 오라 (체력은 회복되지 않아요)',c:70},{id:'cap2',e:'🏰',n:'소환 한도 II',d:'소환수 16 → 20',c:90}]},
 {t:'강화',c:'#ff7a8a',n:[{id:'gold1',e:'💰',n:'시작 자금',d:'판을 시작할 때 💰 +20',c:15},{id:'hp1',e:'❤️',n:'튼튼한 몸',d:'모든 소환수 체력 +15%',c:35},{id:'luck',e:'⭐',n:'행운의 주사위',d:'주사위의 💰 면이 ⭐ 면으로 바뀌어요',c:70}]},
 {t:'특수',c:'#b48aff',n:[{id:'c1',e:'🎴',n:'특수 카드 I',d:'보상 카드에 규칙이 바뀌는 카드 3장 추가: 화상 피해 2배 · 소환 비용 -3 · ★1·★2 공격 +30%',c:40,need:'card',nd:'보상 카드 해금'},{id:'s1',e:'🧰',n:'새 물건',d:'상점에 무료 주사위 · 부활 깃털 · 💰 자석이 나와요',c:50,need:'shop',nd:'상점 해금'},{id:'c2',e:'🃏',n:'특수 카드 II',d:'카드 3장 추가: 흙 받는 피해 -30% · 숨은 소환수 한도 +1 · 쓰러진 적 연쇄 폭발',c:80}]},
 {t:'숨은 소환수',c:'#ff9a5d',n:[{id:'h_mg',e:'🌋',n:'마그마 정령',d:'불★2 + 흙★2로 마그마 정령을 만들 수 있어요',c:45},{id:'h_st',e:'⛈️',n:'폭풍 정령',d:'물★2 + 바람★2로 폭풍 정령을 만들 수 있어요',c:60},{id:'h_sd',e:'🏜️',n:'모래 정령',d:'바람★2 + 흙★2로 모래 정령을 만들 수 있어요',c:75}]},
 {t:'꾸미기',c:'#7fd0ff',n:[{id:'k1',e:'🎨',n:'직업 옷',d:'도감에서 원소마다 소환수를 직업 모습으로 바꿔요: 불 도적 · 물 마법사 · 바람 궁수 · 흙 전사',c:25},{id:'k2',e:'🖌️',n:'화려한 옷',d:'화려하게 빛나는 모습이 하나 더 생겨요',c:40},{id:'k3',e:'✨',n:'반짝이',d:'도감에서 켜면 소환수 주변에 반짝이가 생겨요',c:30},{id:'rb',e:'🌈',n:'무지개 소환수',d:'소환할 때 3% 확률로 무지개 소환수(능력치 1.6배)',c:150,need:'m20',nd:'아무 맵 Normal 클리어'}]},
 {t:'모험',c:'#9be36b',n:[{id:'chest',e:'🎁',n:'보물 상자',d:'5라운드마다 깨면 보물 상자가 열려요: 무료 주사위 · ★2 소환수 · 💰 · 💎 중 하나',c:40},{id:'fork',e:'🧭',n:'갈림길',d:'▶를 누르면 길을 골라요. 위험한 길은 적 체력 +35%, 깨면 라운드 💰 2배 + 💎 +2 (보스 라운드 제외)',c:60},{id:'mut',e:'📜',n:'오늘의 규칙',d:'판마다 좋은 점과 나쁜 점이 있는 규칙 1개가 무작위로 붙어요. 판이 끝나면 💎 +20%',c:90}]},
 {t:'도구',c:'#ff9ad5',n:[{id:'rr',e:'🔄',n:'카드 다시 뽑기',d:'보상 카드를 판마다 2번 다시 뽑을 수 있어요',c:35,need:'card',nd:'보상 카드 해금'},{id:'gd',e:'🎲',n:'황금 주사위',d:'상점에 황금 주사위가 나와요. 다음 소환이 ★2로 확정',c:55,need:'shop',nd:'상점 해금'},{id:'up',e:'⬆️',n:'승급',d:'10라운드마다 깨면 ★1 소환수 하나가 ★2로 올라가요',c:80}]}];
const MUT={fast:{e:'🏃',n:'빠른 적',d:'적이 30% 빨라요 · 적을 쓰러뜨리면 💰 +1'},glass:{e:'⚔️',n:'유리 대포',d:'소환수 공격 +30% · 체력 -20%'},rich:{e:'💰',n:'부자 출발',d:'시작 💰 +40 · 적 체력 +15%'},cheap:{e:'🎲',n:'싼 주사위',d:'소환 비용 -2 · 적 공격 +20%'},giant:{e:'🗿',n:'거인 습격',d:'적 수 -25% · 적 체력 +40%'}},MUTK=Object.keys(MUT);
const MU=k=>G&&G.mut===k;TREE.forEach(c=>c.n.forEach(n=>{if(!n.i)n.i={card:'iCard',shop:'iShop',awk:'iAwk'}[n.id]||'n_'+n.id}));Object.assign(MUT.fast,{i:'m_fast'});MUT.glass.i='m_glass';MUT.rich.i='n_gold1';MUT.cheap.i='c_disc';MUT.giant.i='m_giant';MUTK.forEach(k=>MUT[k].e=`[[${MUT[k].i}]]`);
const has=id=>!!META.n[id];
const unlocked=()=>['F','W',...['A','E'].filter(has)];
const maxU=()=>(has('cap2')?20:has('cap1')?16:12)+(G&&G.buff?Math.min(4,G.buff.cap):0);
const hpMul=()=>(has('hp1')?1.15:1)*(G&&G.buff?G.buff.hp:1);
const resOn=el=>has('res')&&G&&G.units.filter(o=>!o.hid&&o.el===el).length>=3;
const runEls=()=>G&&G.els?G.els:unlocked();
const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
function pickEls(){const u=shuf(unlocked());return u.slice(0,u.length===4&&Math.random()<.25?4:Math.max(2,u.length-1)).sort((a,b)=>'FWAE'.indexOf(a)-'FWAE'.indexOf(b))}
function makeFaces(els){const e2=shuf(els),f=[];let i=0;while(f.length<4)f.push(e2[i++%e2.length]);f.sort((a,b)=>'FWAE'.indexOf(a)-'FWAE'.indexOf(b));f.push('star');f.push(has('luck')?'star':'coin');FACES=f;
 $('cube').innerHTML=FACES.map(x=>`<div class="fc" style="background:#f3e6c8;padding:0;overflow:hidden"><img src="img/d${{F:'F',W:'W',A:'A',E:'E',star:'star',coin:'coin'}[x]}.png" style="width:100%;height:100%;object-fit:cover" alt="${FE[x]}"></div>`).join('')}
try{const a=SAFEJ(localStorage.getItem('ea_seen')||'[]',[]);seen=new Set(Array.isArray(a)?a.filter(x=>typeof x==='string'&&x.length<24).slice(0,300):[])}catch(e){}
try{best=Math.min(11,Math.max(0,Math.floor(+localStorage.getItem('ea_best')||0)))||0}catch(e){}
try{bestE=Math.min(1e6,Math.max(0,Math.floor(+localStorage.getItem('ea_bestE')||0)))||0}catch(e){}
const save=()=>{try{localStorage.setItem('ea_seen',JSON.stringify([...seen]));localStorage.setItem('ea_best',best);localStorage.setItem('ea_bestE',bestE)}catch(e){}};
const rnd=(a,b)=>a+Math.random()*(b-a);let G=null,uid=0;
function mkUnit(el,st,hid,rb,aw){const u={id:++uid,el,st,hid,rb,aw,atkT:rnd(0,.5),flash:0,lunge:0,pop:.4,mp:0,shield:0,haste:0};const s=stat0(u);u.max=u.hp=s.hp*hpMul()*(u.rb?1.6:1)*(aw?1.5:1);return u}
function mark(u){const f=!seen.has(uKey(u));seen.add(uKey(u));save();return f}
function start(mode,d){const sel=d||META.sel,map=mapOpen(sel.map)?sel.map:'forest',L=modeOpen(map,sel.L)?sel.L:10,els=d?d.els:pickEls();makeFaces(els);LAST=L;G={els,map,L,rain:[],feather:0,free:0,buff:{atk:1,spd:1,mp:1,hp:1,cap:0,F:1,W:1,A:1,E:1,burn2:0,s1:0,eDef:0,hcap:0,chain:0,coinb:0,disc:0},stock:[],mode:'normal',hard:false,units:[],sp:[],lines:[],delay:[],base:100,mut:'',rr:has('rr')?2:0,gd:0,risk:0,coins:30+(has('gold1')?20:0),sum:0,stage:1,state:'ready',en:[],q:[],spawnT:0,proj:[],fx:[],parts:[],txt:[],paused:false,over:false,shake:0,rolling:false,drag:null,sel:null,kills:0};
 closeSheet();if(d){const g=G;Object.assign(g,{stage:d.stage,coins:d.coins,sum:d.sum,kills:d.kills,bonusGem:d.bonusGem,feather:d.feather,free:d.free,mut:d.mut,rr:d.rr,gd:d.gd});Object.assign(g.buff,d.buff);for(const a of d.units){const u=mkUnit(a[0]||null,a[1],a[2]||undefined,!!a[3],!!a[4]);u.x=a[5];u.y=a[6];g.units.push(u)}resize();if(has('shop')&&g.stage>1){if(d.stock.length===3)g.stock=d.stock.map(a=>({...ITEMS.find(i=>i.id===a[0]),sold:!!a[1]}));else rollStock()}if(d.cp&&has('card')){g.cp=1;setTimeout(()=>{if(G===g&&!g.over)cards()},300)}info(`이어서 해요 · ${g.stage}라운드 정비 시간이에요`)}
 else{clearRun();if(has('mut')){const g=G,k=MUTK[Math.floor(Math.random()*MUTK.length)];g.mut=k;if(k==='glass'){g.buff.atk=1.3;g.buff.hp=.8}if(k==='rich')g.coins+=40;setTimeout(()=>{if(G===g)banner(`[[n_mut]] 오늘의 규칙: ${MUT[k].e} ${MUT[k].n}`)},1800)}info('주사위를 눌러 첫 소환수를 뽑아요<br><small>첫 주사위는 무료예요</small>');banner(`${MAPS[map].e} ${MAPS[map].n} · ${MN[L]}`+(unlocked().length>2?' · '+els.map(e=>EL[e].e).join(''):''))}hud()}
const clearRun=()=>{lastSv='';try{localStorage.removeItem('ea_run')}catch(e){}};
let lastSv='';function saveRun(){const g=G;if(!g||g.over||g.state!=='ready'||g.rolling)return;try{const j=JSON.stringify({v:2,map:g.map,L:g.L,feather:g.feather,free:g.free,cp:g.cp?1:0,stock:(g.stock||[]).map(i=>[i.id,i.sold?1:0]),mode:g.mode,stage:g.stage,coins:g.coins,sum:g.sum,kills:g.kills,bonusGem:g.bonusGem||0,mut:g.mut||'',rr:g.rr||0,gd:g.gd||0,buff:g.buff,els:g.els,units:g.units.map(u=>[u.el||'',u.st,u.hid||'',u.rb?1:0,u.aw?1:0,Math.round(u.x),Math.round(u.y)])});if(j!==lastSv){lastSv=j;localStorage.setItem('ea_run',j)}}catch(e){}}
function loadRun(){try{const d=JSON.parse(localStorage.getItem('ea_run')||'null');if(!d||d.v!==2||!MAPK.includes(d.map)||!mapOpen(d.map)||!MODES.includes(d.L))return null;const N=(x,a,b)=>{x=Math.floor(+x);return x>=a&&x<=b?x:null};const r={mode:'normal',map:d.map,L:d.L,feather:N(d.feather,0,20)||0,free:N(d.free,0,20)||0,stage:N(d.stage,1,d.L),coins:N(d.coins,0,1e7),sum:N(d.sum,0,1e6),kills:N(d.kills,0,1e8),bonusGem:N(d.bonusGem,0,1e5)||0};if([r.stage,r.coins,r.sum,r.kills].includes(null))return null;
 r.els=(Array.isArray(d.els)?d.els:[]).filter((e,i,a)=>unlocked().includes(e)&&a.indexOf(e)===i);if(!r.els.length)return null;r.buff={};for(const k of['atk','spd','mp','hp','F','W','A','E']){const v=+(d.buff||{})[k];r.buff[k]=v>=.5&&v<=50?v:1}for(const k of['burn2','s1','eDef','hcap','chain','coinb']){r.buff[k]=(d.buff||{})[k]?1:0}r.buff.disc=N((d.buff||{}).disc,0,3)||0;r.buff.cap=N((d.buff||{}).cap,0,4)||0;
 if(!Array.isArray(d.units)||d.units.length>24)return null;r.units=[];for(const a of d.units){if(!Array.isArray(a))return null;const el=['F','W','A','E'].includes(a[0])?a[0]:'',hid=Object.prototype.hasOwnProperty.call(HU,a[2])&&hidOn(a[2])?a[2]:'',st=N(a[1],1,3);if(!st||(!el&&!hid))return null;r.units.push([el,hid?3:st,hid,a[3]?1:0,a[4]?1:0,+a[5]||50,+a[6]||50])}r.cp=d.cp?1:0;r.mut=MUTK.includes(d.mut)&&has('mut')?d.mut:'';r.rr=N(d.rr,0,2)||0;r.gd=N(d.gd,0,5)||0;r.stock=(Array.isArray(d.stock)?d.stock:[]).slice(0,3).map(a=>Array.isArray(a)&&ITEMS.find(i=>i.id===a[0])?[a[0],a[1]?1:0]:null).filter(Boolean);return r}catch(e){return null}}
let ZX=8;const zone=()=>({x0:ZX,x1:Math.round(WW*.72),y0:TOP+16,y1:WH-10});
const empty=()=>G.units.length<maxU();
function place(u){const z=zone();let best=null;for(let i=0;i<30;i++){const x=rnd(z.x0,z.x1),y=rnd(z.y0,z.y1),d=Math.min(99,...G.units.map(o=>Math.hypot(o.x-x,(o.y-y)*1.5)));if(!best||d>best.d)best={x,y,d}}
 u.x=best.x;u.y=best.y;G.units.push(u);return u}
const cost=()=>G.sum===0||G.free>0?0:Math.max(3,Math.min(25,5+G.sum*2)-(G.buff.disc||0)-(MU('cheap')?2:0));
// 주사위
let spinX=0,spinY=0;

// 주력 원소: 가진 소환수 중 별 수 합이 가장 큰 원소
function mainEl(){const w={};for(const u of G.units)if(!u.hid&&u.el)w[u.el]=(w[u.el]||0)+[1,3,9][u.st-1];let b=null,bv=0;for(const k in w)if(w[k]>bv){bv=w[k];b=k}return b&&FACES.includes(b)?b:null}
function roll(){const g=G;if(!g||g.paused||g.over||g.rolling)return;if(g.coins<cost())return info('<small>코인이 모자라요. 적을 물리치면 모여요</small>');if(!empty())return info('<small>소환수가 꽉 찼어요. 같은 소환수를 합쳐서 자리를 만들어요</small>');
 if(g.free>0&&g.sum>0){g.free--}else g.coins-=cost();g.sum++;g.rolling=true;let fi=Math.floor(Math.random()*6);if(!g.units.length)while(FACES[fi]==='coin')fi=Math.floor(Math.random()*6);{const mn=mainEl();if(mn){if((g.miss||0)>=6)fi=FACES.indexOf(mn);g.miss=FACES[fi]===mn?0:(g.miss||0)+1}}if(g.gd>0){g.gd--;fi=FACES.indexOf('star')}sfx('roll');
 spinX+=720+360*Math.floor(rnd(0,2));spinY+=720+360*Math.floor(rnd(0,2));const[rx,ry]=ROT[fi];
 const dw=$('dw');dw.classList.remove('go');void dw.offsetWidth;dw.classList.add('go');$('cube').style.transform=`rotateX(${spinX+rx}deg) rotateY(${spinY+ry}deg)`;
 const g0=g,fin=()=>{if(G!==g0||g0.over)return;if(g0.paused)return setTimeout(fin,200);rolled(fi)};setTimeout(fin,1050);hud()}
$('tray').onclick=roll;
function rolled(fi){const g=G,f=FACES[fi];g.rolling=false;
 if(f==='coin'){sfx('coin');g.coins+=18;info('💰 코인 18개가 나왔어요!');banner('💰 +18');hud();return}
 const els=runEls(),el=f==='star'?els[Math.floor(Math.random()*els.length)]:f,st=f==='star'?2:1,rb=has('rb')&&Math.random()<.03,u=mkUnit(el,st,null,rb);mark(u);place(u);sfx('pop');if(rb)setTimeout(()=>banner('[[n_rb]] 무지개 소환수!'),600);
 g.fx.push({x:u.x,y:u.y-8,r:12,t:.45,l:.45,c:EL[el].c});burst(u.x,u.y-8,EL[el].c,16);
 banner(`${f==='star'?'⭐':''}${EL[el].e} ${unm(el,st-1)} 소환!`);g.sel=u;showInfo(u);hud()}
function canMerge(u,v){if(u===v)return null;if(!u.hid&&!v.hid&&u.el===v.el&&u.st===v.st&&u.st<3){const t3=G.units.filter(o=>o!==u&&o!==v&&!o.hid&&o.el===u.el&&o.st===u.st).sort((a,b)=>Math.hypot(a.x-v.x,a.y-v.y)-Math.hypot(b.x-v.x,b.y-v.y))[0];return t3?[u.el,u.st+1,null,t3]:null}
 const k=hidKind(u,v);return k&&G.units.filter(o=>o.hid===k&&o!==u&&o!==v).length<hmax()?[null,3,k]:null}
const HMAX=2;const hmax=()=>HMAX+(G&&G.buff.hcap?1:0);function hidKind(u,v){if(!u.hid&&!v.hid&&u.st===2&&v.st===2&&u.el!==v.el){for(const k of['sun','moon','dark','magma','storm','sand'])if(hidOn(k)&&HU[k].from.includes(u.el)&&HU[k].from.includes(v.el))return k}return u.hid&&v.hid&&[u.hid,v.hid].sort().join()==='moon,sun'?'light':null}
function merge(u,v){const g=G,m=canMerge(u,v);if(!m)return false;if(!META.tut){META.tut=1;saveMeta()}const n=mkUnit(m[0],m[1],m[2],u.rb||v.rb||(m[3]&&m[3].rb));n.x=v.x;n.y=v.y;spx('sEvo',n.x,n.y-10,30,.8);const first=mark(n);
 const t3=m[3];if(t3){g.lines.push({pts:[[t3.x,t3.y-6],[n.x,n.y-6]],c:uCol(n),l:.4});burst(t3.x,t3.y-6,uCol(n),12)}g.units=g.units.filter(o=>o!==u&&o!==v&&o!==t3);g.units.push(n);g.fx.push({x:n.x,y:n.y-8,r:18,t:.5,l:.5,c:uCol(n)});burst(n.x,n.y-8,uCol(n),30);g.shake=4;
 if(n.hid&&first){META.gem+=15;saveMeta();g.shake=9;g.fx.push({x:n.x,y:n.y-8,r:45,t:.9,l:.9,c:uCol(n)});burst(n.x,n.y-8,'#ffffff',40)}
 sfx(n.hid&&first?'hid':'evo');achCheck();banner(n.hid&&first?`숨은 소환수 발견! ${HU[n.hid].e} ${uName(n)} 💎+15`:`진화! ${uName(n)} ${n.hid?'':'★'.repeat(n.st)}`);g.sel=n;showInfo(n);return true}
const sellP=u=>u.hid?60:[5,15,45][u.st-1]*(u.aw?2:1),AWC=50;
function showInfo(u){if(!u)return;const s=stat(u),k=SK[sName(u)];info(`${u.aw?'<span style="color:#ffb030">[[iAwk]]각성 </span>':''}${u.rb?'[[n_rb]]':''}${uName(u)} <span style="color:#F5B400">${u.hid?'✦':'★'.repeat(u.st)}</span><br><small>체력 <span id="ihp">${Math.ceil(u.hp)}</span>/${Math.ceil(u.max)} · 공격 ${Math.round(s.dmg)}</small><br><span style="color:#7ec8ff">✦ ${k.n}</span> <small>${k.cd}초마다</small>`+((has('sell')||has('awk'))&&G&&!G.over?`<div style="display:flex;gap:6px;margin-top:6px">${has('awk')&&!u.aw&&u.st===3&&!u.hid?`<button class="btn main" style="flex:1;min-height:36px;padding:4px" id="awb" ${G.coins<AWC?'disabled':''}>${ICO('iAwk')} 각성 ${ICO('iCoin')}${AWC}</button>`:''}${has('sell')?`<button class="btn" style="flex:1;min-height:36px;padding:4px" id="slb">팔기 ${ICO('iCoin')}+${sellP(u)}</button>`:''}</div>`:''));
 if($('slb'))$('slb').onclick=()=>{if(!G.units.includes(u))return;if(G.units.length<=1)return info('<small>마지막 소환수는 팔 수 없어요</small>');G.units=G.units.filter(o=>o!==u);G.coins+=sellP(u);burst(u.x,u.y-6,'#ffe066',12);G.sel=null;info(`💰 팔았어요 +${sellP(u)}`);hud()};
 if($('awb'))$('awb').onclick=()=>{if(G.coins<AWC||u.aw)return;G.coins-=AWC;u.aw=true;u.max*=1.5;u.hp*=1.5;G.fx.push({x:u.x,y:u.y-8,r:20,t:.6,l:.6,c:'#ffb030'});burst(u.x,u.y-8,'#ffd23f',36);G.shake=5;banner(`[[iAwk]] ${uName(u)} 각성!`);showInfo(u);hud()}}
function info(h){$('info').innerHTML=TX(h)}
const units=()=>G.units;
const ecx=e=>e.x+e.w/2,efy=e=>e.y+e.h,ecy=e=>e.y+e.h/2,dE=(e,x,y)=>Math.hypot(ecx(e)-x,efy(e)-y);
function aggro(e){let b=null,bd=1e9;for(const u of G.units){const d=dE(e,u.x,u.y);if(d<bd){bd=d;b=u}}return b}
function inRange(u,R){return alive().filter(e=>dE(e,u.x,u.y)<R).sort((a,b)=>dE(a,u.x,u.y)-dE(b,u.x,u.y))}
function nextStage(){const g=G,s=g.stage,list=[],n=Math.round(Math.min(30,6+s*3)*(MU('giant')?.75:1));
 for(let i=0;i<n;i++){const r=Math.random();list.push(s>=4&&r<.15?'golem':s>=2&&r<.4?'skel':s>=2&&r<.65?'bat':'slime')}
 const bs=s%10===0,el=!bs&&s>=5,M=MAPS[g.map];if(el)list.splice(Math.floor(list.length/2),0,M.elite);if(bs)list.push(M.boss);g.q=list;g.spawnT=1;g.state='play';info('전투 중이에요<br><small>주사위로 계속 소환할 수 있어요</small>');banner((g.risk?'[[pathR]] ':'')+(bs?`라운드 ${s} · 보스!`:el?`라운드 ${s} · 엘리트!`:`라운드 ${s}`));hud()}
// 적 체력 배율: 숨은 소환수가 ★3보다 세진 만큼 라운드가 갈수록 올림(숲은 처음 하는 사람을 위해 절반만)
let SC2=1.25,EHK=.2,EHM=3;const EHP=S=>{const k=G.map==='forest'?EHK/2:EHK;return Math.min(1+(EHM-1)*(G.map==='forest'?.5:1),1+(S-1)*k)};function spawn(type){const t=ET[type],S0=G.stage,isE=type.startsWith('elite'),sc=(S0<=10?1+(S0-1)*1.3:12.7*Math.pow(SC2,S0-10))*MAPS[G.map].hp*EHP(S0)*(isE?(S0%5===0?1.3:S0%10>5?1+.15*(S0%10-5):1):1)*(type==='bossL'&&S0>=20?.8:1)*(t.bn&&S0>=20?.8:1)*(type==='bossL'?(S0>=20?.94:.85):1)*(S0>=20?{bossD:1.8,bossS:2,bossN:1.5}[type]||1:1),[ew,eh]=dim(EK(type,G.map),EH[type]),s=1;
 const mh=(MU('rich')?1.15:MU('giant')?1.4:1)*(G.risk?1.35:1);G.en.push({type,x:WW-ew-1,y:Math.max(TOP+4,rnd(TOP+8,WH-4)-eh),h:eh,w:ew,hp:t.hp*sc*mh,max:t.hp*sc*mh,spd:t.spd*rnd(.7,.85)*(MU('fast')?1.3:1),dmg:(MU('cheap')?1.2:1)*t.dmg*(1+(G.stage-1)*.24)*(1+(MAPS[G.map].hp-1)/2)*(G.stage>10?Math.pow(1.06,G.stage-10):1),col:t.col,s,atk:0,slow:0,frz:0,burn:0,bt:0,flash:0,sum:6,boss:!!t.bn,elite:isE,tr:isE?['shield','split','heal','dash'][Math.floor(Math.random()*4)]:'',dash:4,fly:t.fly,coin:t.coin+(MU('fast')?1:0),ph:rnd(0,6)});onSpawn(G.en[G.en.length-1])}
const TRN={shield:'방패 · 받는 피해가 줄어요',split:'분열 · 쓰러지면 작은 적 3마리',heal:'치유 · 주변 적을 회복해요',dash:'질주 · 자주 돌진해요'},TRI={shield:'tShield',split:'tSplit',heal:'tHeal',dash:'tDash'};function onSpawn(e){if(e.elite){banner(`엘리트 등장! [[${TRI[e.tr]}]] `+TRN[e.tr]);sfx('boss');G.shake=6}else if(e.boss){banner('보스 등장! '+ET[e.type].bn);sfx('boss');G.shake=8}}
const alive=()=>G.en.filter(e=>e.hp>0).sort((a,b)=>a.x-b.x);
function banner(t){const b=$('banner');b.textContent='';String(t).split(/(\[\[\w+\]\]|💰|💎|⭐)/).forEach(p=>{const k=EMO[p]||(/^\[\[(\w+)\]\]$/.exec(p)||[])[1];if(k){const i=new Image();i.src=ISRC(k);i.className='ic';i.alt='';b.append(i)}else if(p)b.append(p)});b.classList.add('on');clearTimeout(banner.t);banner.t=setTimeout(()=>b.classList.remove('on'),1500)}
function burst(x,y,c,n){if(G.parts.length>400)return;for(let i=0;i<n;i++){const a=rnd(0,7),v=rnd(10,55);G.parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-12,l:rnd(.3,.7),c})}}
const SKFX={F1:['t',22],F2:['t',30],F3:['t',30],W1:['u',26],W2:['t',24],W3:['c',48],A1:['u',36],A2:['t',28],A3:['c',44],E1:['u',22],E2:['u',34],E3:['c',44],sun:['c',46],moon:['c',44],dark:['t',34],magma:['t',34],storm:['t',36],sand:['c',44],light:['c',50]};
function spx(k,x,y,s,l){const g=G;if(!g||!g.sp||!ok(IMG[k])||g.sp.length>40)return;g.sp.push({k,x,y,s,t:l||.5,l:l||.5})}
function hit(e,d,o={}){if(e.hp<=0)return;if(e.gh>0){if(Math.random()<.2)G.txt.push({x:ecx(e),y:e.y-4,s:'빗나감',l:.5,c:'#c8b8ff'});return}const crit=Math.random()<.1;if(crit)sfx('crit');d=Math.round(d*(crit?2:1)*(e.tr==='shield'?.6:1));e.hp-=d;e.flash=.1;if(crit)spx('kHit',ecx(e),ecy(e),13,.35);else if(o.src&&Math.random()<.3)spx(o.src.el?'x'+o.src.el:'kHit',ecx(e)+rnd(-3,3),ecy(e)+rnd(-3,3),10,.3);
 if(o.burn)e.burn=3;if(o.slow)e.slow=Math.max(e.slow,2);if(o.frz)e.frz=Math.max(e.frz,o.frz*(e.boss?.3:e.elite?.5:1));if(o.kb&&!e.boss){const a=0;e.x+=Math.cos(a)*o.kb;e.y+=Math.sin(a)*o.kb*.6;e.x=Math.min(WW-8,e.x);e.y=Math.max(TOP,Math.min(WH-e.h-1,e.y))}
 if(o.src&&o.steal)o.src.hp=Math.min(o.src.max,o.src.hp+d*o.steal);
 G.txt.push({x:e.x+e.w/2+rnd(-6,6),y:e.y-2-rnd(0,3),s:d,l:.6,c:crit?'#ffd23f':'#fff',big:crit});
 if(e.hp<=0){G.kills++;spx('sDie',ecx(e),ecy(e),Math.min(36,e.w*1.1),.5);G.coins+=e.coin+(G.buff.coinb?1:0);if(G.buff.chain&&!o.nc)alive().forEach(o2=>{if(o2!==e&&Math.hypot(ecx(o2)-ecx(e),ecy(o2)-ecy(e))<14)hit(o2,e.max*.12,{nc:1})});if(e.tr==='split')G.q.unshift('slime','slime','slime');burst(e.x+e.w/2,e.y+e.h/2,e.col,e.boss?40:10);G.shake=Math.max(G.shake,e.boss?10:1)}}
function lines(pts,c){G.lines.push({pts,c,l:.25})}
function skillTxt(u,t){G.txt.push({x:u.x,y:u.y-22,s:t+'!',l:1.1,c:uCol(u),skill:1})}
function castSkill(u){const g=G,k=sName(u),D=stat(u).dmg,al=alive(),f=al[0];if(!al.length)return;skillTxt(u,SK[k].n);u.pop=.25;{const m=SKFX[k];if(m){let x=u.x,y=u.y-8;if(m[0]==='t'){x=ecx(f);y=efy(f)-6}else if(m[0]==='c'){x=al.reduce((a,e)=>a+ecx(e),0)/al.length;y=al.reduce((a,e)=>a+efy(e),0)/al.length-6}spx('k'+k,x,y,m[1],.7)}}
 const shot=(e,dmg,o,sp)=>g.proj.push({x:u.x,y:u.y-8,e,v:170,dmg,o,splash:sp,c:uCol(u),r:2.5,tr:[]});
 if(k==='F1')for(let i=0;i<3;i++)shot(al[Math.floor(Math.random()*al.length)],D*1.5,{burn:1},8);
 else if(k==='F2'){const x=ecx(f),y=efy(f);al.forEach(e=>{if(dE(e,x,y)<20)hit(e,D*3,{burn:1})});g.fx.push({x,y:y-3,r:20,t:.4,l:.4,c:'#ff6a3d'});g.shake=5}
 else if(k==='F3')for(let i=0;i<4;i++){const e=al[Math.floor(Math.random()*al.length)];g.delay.push({x:ecx(e),y:efy(e),t:.4+i*.15,r:16,dmg:D*3,o:{burn:1},c:'#ff6a3d'})}
 else if(k==='W1')healAll(15);
 else if(k==='W2')al.slice(0,3).forEach(e=>{hit(e,D*2,{frz:2.5});g.fx.push({x:e.x+e.w/2,y:e.y+e.h/2,r:8,t:.3,l:.3,c:'#bfe6ff'})});
 else if(k==='W3'){al.forEach(e=>hit(e,D*2,{kb:25}));healAll(30);g.fx.push({wave:1,t:.6,l:.6,c:'#4aaeff'})}
 else if(k==='A1'){al.forEach(e=>{if(dE(e,u.x,u.y)<45)hit(e,D*2,{kb:30})});g.fx.push({wind:1,t:.4,l:.4,c:'#c8fff0'})}
 else if(k==='A2'){let cur=f,px0=u.x,py0=u.y-8;const done=new Set;for(let i=0;i<6&&cur;i++){done.add(cur);lines([[px0,py0],[cur.x+cur.w/2,cur.y+cur.h/2]],'#fff7a0');px0=cur.x+cur.w/2;py0=cur.y+cur.h/2;hit(cur,D*4);cur=al.filter(e=>!done.has(e)&&e.hp>0).sort((a,b)=>Math.hypot(a.x-px0,a.y-py0)-Math.hypot(b.x-px0,b.y-py0))[0]}}
 else if(k==='A3'){u.haste=4;for(let i=0;i<8;i++){const e=al[Math.floor(Math.random()*al.length)];lines([[e.x+e.w/2,0],[e.x+e.w/2,e.y]],'#fff7a0');hit(e,D*2)}}
 else if(k==='E1')u.shield=4;
 else if(k==='E2'){g.units.forEach(o=>{if(Math.hypot(o.x-u.x,o.y-u.y)<30){o.hp=Math.min(o.max,o.hp+25)}});al.forEach(e=>{if(dE(e,u.x,u.y)<28)e.stun=1});g.fx.push({x:u.x,y:u.y-6,r:26,t:.5,l:.5,c:'#ff8ac8'})}
 else if(k==='E3'){al.forEach(e=>{if(!e.fly){hit(e,D*2.5);e.stun=1.5}});g.shake=8;g.fx.push({quake:1,t:.4,l:.4,c:'#b09378'})}
 else if(k==='sun'){al.forEach(e=>hit(e,D*1.4,{burn:1}));g.fx.push({flash:1,t:.35,l:.35,c:'#ffcf3d'})}
 else if(k==='moon'){al.forEach(e=>hit(e,D*1.1,{frz:3}));healAll(40);g.fx.push({flash:1,t:.35,l:.35,c:'#dfe6ff'})}
 else if(k==='dark'){let tot=0;al.slice(0,5).forEach(e=>{const h0=e.hp;hit(e,D*2);tot+=h0-Math.max(0,e.hp);lines([[u.x,u.y-8],[e.x+e.w/2,e.y+e.h/2]],'#a066ff')});for(let i=0;i<3;i++)healLow(tot*.2)}
 else if(k==='light'){al.forEach(e=>hit(e,D*3));healAll(999);g.fx.push({flash:1,t:.5,l:.5,c:'#fff3a0'})}
 else if(k==='magma'){al.slice(0,5).forEach(e=>hit(e,D*2.5,{burn:1}));g.fx.push({x:ecx(f),y:efy(f),r:24,t:.4,l:.4,c:'#ff7a3d'});g.shake=6}
 else if(k==='storm'){for(let i=0;i<6;i++){const e=al[Math.floor(Math.random()*al.length)];hit(e,D*2.5,{slow:1});g.fx.push({x:ecx(e),y:efy(e),r:8,t:.25,l:.25,c:'#8fb4ff'})}}
 else if(k==='sand'){al.forEach(e=>{hit(e,D*1.2);e.stun=Math.max(e.stun||0,1.5)});g.fx.push({flash:1,t:.3,l:.3,c:'#e8c27a'})}}
function healAll(n){units().forEach((u,i)=>{u.hp=Math.min(u.max,u.hp+n);if(i<10)spx('sHeal',u.x,u.y-12,9,.6)})}
function healLow(n){let b=null;for(const u of units())if(!b||u.hp/u.max<b.hp/b.max)b=u;if(b&&b.hp<b.max){b.hp=Math.min(b.max,b.hp+n);G.txt.push({x:b.x,y:b.y-18,s:'+'+Math.round(n),l:.6,c:'#7dff9a'})}}
function step(dt){if(!G||G.paused||G.over)return;const g=G;if(g.txt.length>60)g.txt.splice(0,g.txt.length-60);
 for(const u of units()){if(u.frz>0)u.frz-=dt;if(u.burn>0){u.burn-=dt;u.hp-=u.bd*dt;if(Math.random()<.2)g.parts.push({x:u.x+rnd(-4,4),y:u.y-8,vx:0,vy:-14,l:.3,c:'#ff9a3d'});if(u.hp<=0){killU(u);continue}}u.shield=Math.max(0,u.shield-dt);u.haste=Math.max(0,u.haste-dt);if(g.state==='play'&&g.en.length&&!(g.drag&&g.drag.u===u)){u.mp+=dt/SK[sName(u)].cd*G.buff.mp;if(u.mp>=1){u.mp=0;castSkill(u)}}u.flash-=dt;u.lunge=Math.max(0,u.lunge-dt*4);u.pop=Math.max(0,u.pop-dt)}
 if(g.state==='play'){g.spawnT-=dt;if(g.spawnT<=0&&g.q.length){spawn(g.q.shift());g.spawnT=Math.max(.8,1.8-g.stage*.1)}
  const al=alive();
  for(const r of g.rain){r.t-=dt;if(r.t<=0){for(const u of [...units()])if(Math.hypot(u.x-r.x,u.y-r.y)<14){u.hp-=r.dmg;u.flash=.15;if(u.hp<=0)killU(u)}g.fx.push({x:r.x,y:r.y-3,r:14,t:.35,l:.35,c:'#ff5a1f'});g.shake=Math.max(g.shake,4)}}g.rain=g.rain.filter(r=>r.t>0);
  for(const u of [...units()]){if(G.drag&&G.drag.u===u)continue;if(u.frz>0)continue;if(u.sl>0){u.sl-=dt;u.atkT+=dt*.5}u.atkT-=dt;if(u.atkT>0||!al.length)continue;const s=stat(u),ux=u.x,yy=u.y-8;
   if(s.melee){const e=inRange(u,16)[0];if(!e)continue;u.atkT=s.rate*(u.haste?.33:1);u.lunge=1;hit(e,s.dmg,{kb:3});burst(e.x,e.y+e.h/2,'#c98a4a',4)}
   else if(s.aoe){u.atkT=s.rate;u.lunge=1;al.forEach(e=>hit(e,s.dmg,{frz:s.frz}));g.fx.push({flash:1,t:.25,l:.25,c:uCol(u)})}
   else{u.atkT=s.rate*(u.haste?.33:1);u.lunge=.6;const tg=inRange(u,u.hid?75:60);if(!tg.length){u.atkT=.1;continue}for(let i=0;i<(s.multi||1);i++){const e=tg[Math.min(i,tg.length-1)];g.proj.push({x:ux,y:yy,e,v:160,dmg:s.dmg,o:{burn:s.burn,slow:s.slow,steal:s.steal,src:u},splash:s.splash||0,c:uCol(u),r:u.hid?2:1.5,tr:[]})}}
   if(s.heal){if(s.aoe)healAll(s.heal);else healLow(s.heal)}}
  for(const e of g.en){if(e.hp<=0)continue;e.flash-=dt;
   if(e.burn>0){e.burn-=dt;e.bt-=dt;if(e.bt<=0){e.bt=.5;hit(e,(3+g.stage)*(g.buff.burn2?2:1))}if(e.hp<=0)continue}
   if(e.elite){e.age=(e.age||0)+dt;if(e.frz>0||e.stun>0){e.cct=(e.cct||0)+dt;if(e.cct>e.age*.4){e.frz=0;e.stun=0}}}
   if(e.boss){e.age=(e.age||0)+dt;if(e.age>100){if(!e.rage){e.rage=1;e.dmg*=1.5;e.spd*=1.3;banner('보스가 화났어요!')}else e.dmg*=1+dt*.02}if(e.frz>0||e.stun>0){e.cct=(e.cct||0)+dt;if(e.cct>e.age*.4){e.frz=0;e.stun=0}}}
   if(e.frz>0||e.stun>0){e.frz=Math.max(0,(e.frz||0)-dt);e.stun=Math.max(0,(e.stun||0)-dt);continue}if(e.tr==='heal'){e.ht=(e.ht||3)-dt;if(e.ht<=0){e.ht=3;for(const o of g.en)if(o!==e&&o.hp>0&&Math.hypot(o.x-e.x,o.y-e.y)<30){o.hp=Math.min(o.max,o.hp+o.max*.08);g.txt.push({x:o.x+o.w/2,y:o.y-4,s:'+',l:.5,c:'#7dff9a'})}}}
   if(e.elite){e.dash-=dt;if(e.dash<=0){e.dash=e.tr==='dash'?3:6;e.dt=.8;g.txt.push({x:e.x+e.w/2,y:e.y-4,s:'돌진!',l:.8,c:'#ffd23f'})}if(e.dt>0)e.dt-=dt}const sp=e.spd*(e.slow>0?.5:1)*(e.dt>0?3:1);if(e.slow>0)e.slow-=dt;
   if(e.gh>0)e.gh-=dt;if(e.boss){e.sum-=dt;if(e.sum<=0){const us=units();if(e.type==='bossI'){e.sum=8;shuf(us).slice(0,2).forEach(u=>{u.frz=2;g.txt.push({x:u.x,y:u.y-18,s:'얼음!',l:.8,c:'#8fd8ff'})});banner('서리 거인이 소환수를 얼렸어요')}else if(e.type==='bossL'){e.sum=7;shuf(us).slice(0,3).forEach(u=>g.rain.push({x:u.x,y:u.y,t:1.2,dmg:e.dmg}))}else if(e.type==='bossD'){e.sum=9;us.forEach(u=>u.sl=Math.max(u.sl||0,3));banner('모래 폭풍! 소환수가 잠깐 느려져요')}else if(e.type==='bossS'){e.sum=7;shuf(us).slice(0,3).forEach(u=>{u.mp=0;g.txt.push({x:u.x,y:u.y-18,s:'먹물!',l:.8,c:'#9ab0ff'})});banner('거대 문어가 먹물을 뿌렸어요')}else if(e.type==='bossN'){e.sum=7;e.gh=1.5;g.q.unshift('skel','skel');banner('유령 왕이 해골을 불렀어요')}else{e.sum=6;g.q.unshift('slime','slime')}}}
   const ag=aggro(e),fu=ag&&dE(e,ag.x,ag.y)<9?ag:null,tx=ag?ag.x:ecx(e),ty=ag?ag.y:efy(e),ddx=tx-ecx(e),ddy=ty-efy(e),dd=Math.hypot(ddx,ddy);
   if(!fu&&dd>6){e.x+=ddx/dd*sp*dt;e.y+=ddy/dd*sp*dt}else{e.atk-=dt;if(e.atk<=0){e.atk=1;e.lunge=.3;
    if(fu){fu.hp-=e.dmg*(fu.shield?.3:1)*(fu.el==='E'&&g.buff.eDef?.7:1);fu.flash=.15;if(ET[e.type].ice)fu.frz=Math.max(fu.frz||0,1);if(ET[e.type].lava){fu.burn=3;fu.bd=e.dmg*.25}if(ET[e.type].sl)fu.sl=Math.max(fu.sl||0,2);if(ET[e.type].ink)fu.mp=Math.max(0,(fu.mp||0)-.25);if(ET[e.type].leech)e.hp=Math.min(e.max,e.hp+e.dmg);if(fu.hp<=0)killU(fu)}
    }}
   if(e.lunge>0)e.lunge-=dt}
  g.en=g.en.filter(e=>e.hp>0);if(!g.units.length){end(false);return}
  for(const b of g.proj){const tx=b.e.x+b.e.w/2,ty=b.e.y+b.e.h/2,dx=tx-b.x,dy=ty-b.y,d=Math.hypot(dx,dy);b.tr.push([b.x,b.y]);if(b.tr.length>4)b.tr.shift();
   if(d<3+b.v*dt||b.e.hp<=0){b.done=1;if(b.splash){alive().forEach(e=>{if(Math.hypot(ecx(e)-tx,ecy(e)-ty)<b.splash)hit(e,b.dmg,b.o)});g.fx.push({x:tx,y:ty,r:b.splash,t:.3,l:.3,c:b.c})}else if(b.e.hp>0){hit(b.e,b.dmg,b.o);burst(tx,ty,b.c,3)}}
   else{b.x+=dx/d*b.v*dt;b.y+=dy/d*b.v*dt}}g.proj=g.proj.filter(b=>!b.done);
  if(!g.q.length&&!g.en.length){g.proj=[];g.delay=[];g.rain=[];g.units.forEach(u=>u.mp=0);stageClear()}}
 for(const o of g.parts){o.x+=o.vx*dt;o.y+=o.vy*dt;o.vy+=90*dt;o.l-=dt}g.parts=g.parts.filter(o=>o.l>0);if(g.parts.length>400)g.parts.splice(0,g.parts.length-400);
 for(const o of g.txt){o.y-=14*dt;o.l-=dt}g.txt=g.txt.filter(o=>o.l>0);
 for(const o of g.fx)o.t-=dt;for(const o of g.sp)o.t-=dt;g.sp=g.sp.filter(o=>o.t>0);g.fx=g.fx.filter(o=>o.t>0);for(const o of g.lines)o.l-=dt;g.lines=g.lines.filter(o=>o.l>0);
 for(const m of g.delay){m.t-=dt;if(m.t<=0){alive().forEach(e=>{if(dE(e,m.x,m.y)<m.r)hit(e,m.dmg,m.o)});g.fx.push({x:m.x,y:m.y-4,r:m.r,t:.35,l:.35,c:m.c});burst(m.x,m.y-4,m.c,10);g.shake=Math.max(g.shake,4)}}g.delay=g.delay.filter(m=>m.t>0);g.shake=Math.max(0,g.shake-dt*25);hud()}
function killU(fu){const g=G;if(g.feather>0){g.feather--;fu.hp=fu.max*.5;fu.burn=0;banner('[[i_fe]] 부활 깃털! '+uName(fu)+' 부활');burst(fu.x,fu.y-6,'#ffffff',20);return}spx('sDie',fu.x,fu.y-6,16,.5);g.units=g.units.filter(o=>o!==fu);if(g.drag&&g.drag.u===fu)g.drag=null;burst(fu.x,fu.y-6,uCol(fu),16);g.txt.push({x:fu.x,y:fu.y-18,s:'쓰러짐',l:1,c:'#ff8fa0'});if(g.sel===fu){g.sel=null;info('')}}
function stageClear(){const g=G;achCheck();if(g.stage>=LAST){const nm=MAPK.find(k=>MAPS[k].need===g.map&&!mapOpen(k));g.newL=META.mc[g.map]<g.L&&g.L<30;if(META.mc[g.map]<g.L){META.mc[g.map]=g.L;saveMeta()}g.nm=nm&&mapOpen(nm)?nm:'';achCheck();g.state='win';banner('[[iTrophy]] 보스 처치!');setTimeout(()=>{if(G===g&&!g.over)end(true)},1200);return}
 const s0=g.stage,bonus=(10+g.stage*(g.stage>10?2:3))*(g.risk?2:1);g.coins+=bonus;if(g.risk)g.bonusGem=(g.bonusGem||0)+2;g.risk=0;for(const u of units()){u.hp=u.max;u.burn=0;u.frz=0}g.stage++;g.state='ready';
 saveRun();banner((g.stage-1)%10===0?`${MAPS[g.map].e} ${g.stage-1}라운드 돌파! 💰 +${bonus}`:`클리어! 💰 +${bonus}`);info('정비 시간이에요<br><small>소환하고 배치를 바꾼 뒤 ▶를 눌러요. 소환수 체력이 모두 회복됐어요</small>');if(has('shop'))rollStock();if(has('up')&&s0%10===0)setTimeout(()=>{if(G===g&&!g.over)upgrade()},900);if(has('chest')&&s0%5===0)setTimeout(()=>{if(G===g&&!g.over)chest()},has('up')&&s0%10===0?2400:900);hud();if(has('card')){g.cp=1;setTimeout(()=>{if(G===g&&!g.over)cards()},700)}}
function chest(){const g=G,els=runEls(),r=Math.floor(Math.random()*4);let t;if(r===0){g.free+=2;t='[[i_fr]] 무료 주사위 2번'}else if(r===1&&g.units.length<maxU()){const u=mkUnit(els[Math.floor(Math.random()*els.length)],2);mark(u);place(u);burst(u.x,u.y-8,EL[u.el].c,14);t='⭐ ★2 '+uName(u)}else if(r===3){g.bonusGem=(g.bonusGem||0)+5;t='💎 +5'}else{g.coins+=30;t='💰 +30'}banner('[[n_chest]] 보물 상자! '+t);saveRun();hud()}
function upgrade(){const g=G,c=g.units.filter(u=>!u.hid&&u.st===1);if(!c.length){g.coins+=20;banner('[[n_up]] 승급할 ★1이 없어서 💰 +20');hud();return}const u=c[Math.floor(Math.random()*c.length)],n=mkUnit(u.el,2,null,u.rb,u.aw);n.x=u.x;n.y=u.y;g.units[g.units.indexOf(u)]=n;if(g.sel===u)g.sel=null;mark(n);burst(n.x,n.y-8,EL[n.el].c,14);banner('[[n_up]] 승급! '+uName(n)+' ★2');saveRun();hud()}
function cards(){const g=G,b=g.buff,els=runEls();const pool=[...els.map(e=>({e:EL[e].e,i:'e'+e,n:`${EL[e].n} 소환수 공격 +25%`,f:()=>b[e]+=.25})),
 {e:'⚔️',n:'모든 소환수 공격 +12%',f:()=>b.atk+=.12},{e:'⚡',n:'공격 속도 +12%',f:()=>b.spd+=.12},{e:'🔷',n:'스킬 충전 +30%',f:()=>b.mp+=.3},
 {e:'❤️',n:'모든 소환수 체력 +20%',f:()=>{const o=b.hp;b.hp+=.2;g.units.forEach(u=>{u.max*=b.hp/o;u.hp=u.max})}},{e:'💰',n:'코인 +70',f:()=>g.coins+=70},...(b.cap<4?[{e:'🚩',n:'소환 한도 +1',f:()=>b.cap++}]:[]),
 ...(has('c1')?[!b.burn2&&{e:'🔥',n:'특수: 화상 피해 2배',f:()=>b.burn2=1},b.disc<3&&{e:'🎲',n:'특수: 소환 비용 -3',f:()=>b.disc=3},!b.s1&&{e:'🐣',n:'특수: ★1·★2 소환수 공격 +30%',f:()=>b.s1=1}]:[]),
 ...(has('c2')?[!b.eDef&&{e:'🛡️',n:'특수: 흙 소환수 받는 피해 -30%',f:()=>b.eDef=1},!b.hcap&&{e:'✦',n:'특수: 숨은 소환수 한도 +1',f:()=>b.hcap=1},!b.chain&&{e:'💥',n:'특수: 쓰러진 적이 주변에 폭발',f:()=>b.chain=1}]:[])].filter(Boolean);{const CI={'⚔️':'c_atk','⚡':'c_spd','🔷':'i_mp','❤️':'n_hp1','💰':'iCoin','🚩':'n_cap1','🔥':'c_burn','🎲':'c_disc','🐣':'c_s1','🛡️':'c_def','✦':'c_hcap','💥':'c_chain'};pool.forEach(c=>{if(!c.i&&CI[c.e])c.i=CI[c.e]})}
 const pick=[];while(pick.length<3)pick.push(pool.splice(Math.floor(Math.random()*pool.length),1)[0]);g.paused=true;
 sheet(`<h2>${ICO('iCard')} 보상 카드</h2><p>한 장을 골라요 · 이번 판 동안 계속 적용돼요</p><div class="rc">`+pick.map((c,i)=>`<button class="card" data-c="${i}"><b class="ri">${c.i?ICO(c.i):c.e}</b><span>${c.n}</span></button>`).join('')+'</div>'+(g.rr>0?`<p style="display:flex;justify-content:center;margin:6px 0 0"><button class="btn sm" id="rrb">[[n_rr]] 다시 뽑기 · ${g.rr}번 남음</button></p>`:''),false);if($('rrb'))$('rrb').onclick=()=>{g.rr--;saveRun();cards()};$('sheet').classList.add('cmp');
 document.querySelectorAll('[data-c]').forEach(x=>x.onclick=()=>{pick[+x.dataset.c].f();g.cp=0;g.paused=false;closeSheet();banner(`${pick[+x.dataset.c].i?`[[${pick[+x.dataset.c].i}]]`:pick[+x.dataset.c].e} ${pick[+x.dataset.c].n}`);hud()})}
const ITEMS=[{id:'tk',e:'🎟️',n:'원소 소환권',d:'원하는 원소 ★1 소환',p:20},{id:'st',e:'⭐',n:'별 소환권',d:'무작위 ★2 소환',p:35},{id:'atk',e:'🧪',n:'힘의 물약',d:'이번 판 공격 +15%',p:45},{id:'mp',e:'🔷',n:'마나 물약',d:'이번 판 스킬 충전 +30%',p:40},{id:'cap',e:'🚩',n:'확장 깃발',d:'이번 판 소환 한도 +2',p:50},{id:'gem',e:'💎',n:'원소 결정 주머니',d:'판이 끝나면 💎 +8',p:30},{id:'fr',e:'🎲',n:'무료 주사위',d:'다음 주사위 2번 무료',p:25,nw:1},{id:'fe',e:'🪶',n:'부활 깃털',d:'쓰러지는 소환수를 한 번 되살려요',p:40,nw:1},{id:'mg',e:'🧲',n:'💰 자석',d:'이번 판 적을 쓰러뜨릴 때 💰 +1',p:35,nw:1},{id:'gd',e:'🎲',n:'황금 주사위',d:'다음 소환이 ★2로 확정',p:30,gd:1}];
const II={tk:'i_tk',st:'i_st',atk:'i_atk',mp:'i_mp',cap:'n_cap1',gem:'iGem',fr:'i_fr',fe:'i_fe',mg:'i_mg',gd:'n_gd'};ITEMS.forEach(i=>i.i=II[i.id]);
function rollStock(){const pool=ITEMS.filter(i=>(i.id!=='cap'||G.buff.cap<=2)&&(!i.nw||has('s1'))&&(!i.gd||has('gd'))&&(i.id!=='mg'||!G.buff.coinb));G.stock=[];while(G.stock.length<3)G.stock.push({...pool.splice(Math.floor(Math.random()*pool.length),1)[0],sold:false})}
function shopIn(){const g=G;if(!g||g.state!=='ready'||!has('shop'))return;if(g.rolling)return info('<small>주사위가 멈추면 상점을 열 수 있어요</small>');g.paused=true;
 sheet(`<h2>${ICO('iShop')} 상점 <small style="font-size:15px;color:var(--gold)">${ICO('iCoin')} ${g.coins}</small></h2><p>라운드를 깰 때마다 물건이 바뀌어요</p><div class="cards" style="grid-template-columns:repeat(3,minmax(0,1fr))">`+g.stock.map((it,i)=>`<button class="card" data-s="${i}" ${it.sold||g.coins<it.p?'disabled':''} style="flex-direction:column;text-align:center;padding:12px 6px;${it.sold?'opacity:.35':''}"><b style="font-size:30px">${it.i?ICO(it.i):it.e}</b><b>${it.n}</b><small>${it.d}</small><b style="color:var(--gold);margin-top:4px">${it.sold?'구매 완료':ICO('iCoin')+' '+it.p}</b></button>`).join('')+`</div><div id="tkp"></div><button class="btn wide" id="sx2">닫기</button>`,false);
 $('sx2').onclick=()=>{g.paused=false;closeSheet()};
 document.querySelectorAll('[data-s]').forEach(x=>x.onclick=()=>{const it=g.stock[+x.dataset.s];if(it.sold||g.coins<it.p)return;
  if((it.id==='tk'||it.id==='st')&&!empty()){$('tkp').innerHTML=TX('<p style="color:#ff8fa0">소환수가 꽉 찼어요</p>');return}
  if(it.id==='tk'){$('tkp').innerHTML=TX('<p>원소를 골라요</p><div style="display:flex;gap:6px">'+runEls().map(e=>`<button class="btn" style="flex:1" data-e="${e}">${EL[e].e} ${EL[e].n}</button>`).join('')+'</div>');
   document.querySelectorAll('[data-e]').forEach(y=>y.onclick=()=>{if(it.sold||g.coins<it.p)return;g.coins-=it.p;it.sold=true;const u=mkUnit(y.dataset.e,1);mark(u);place(u);burst(u.x,u.y-8,EL[u.el].c,14);shopIn();hud()});return}
  g.coins-=it.p;it.sold=true;const b=g.buff;
  if(it.id==='st'){const els=runEls(),u=mkUnit(els[Math.floor(Math.random()*els.length)],2);mark(u);place(u);burst(u.x,u.y-8,EL[u.el].c,14)}
  else if(it.id==='atk')b.atk+=.15;else if(it.id==='mp')b.mp+=.3;else if(it.id==='cap')b.cap+=2;else if(it.id==='gem')g.bonusGem=(g.bonusGem||0)+8;else if(it.id==='fr')g.free+=2;else if(it.id==='fe')g.feather++;else if(it.id==='mg')b.coinb=1;else if(it.id==='gd')g.gd=(g.gd||0)+1;
  shopIn();hud()})}

function end(win,quit){if(G.over)return;achCheck();G.over=true;clearRun();const gain=Math.round(((G.stage-1)*3+Math.floor(G.kills/10)+(win?G.L*2:0))*(G.mut?1.2:1))+(G.bonusGem||0),cg=Math.floor(Math.max(0,G.coins)/50);META.gem+=gain+cg;sfx(win?'win':'lose');{const r=win?G.L:G.stage-1;if(r>(META.br[G.map]||0))META.br[G.map]=r}saveMeta();
 sheet(`<img src="img/${win?'win':'lose'}.png" class="endimg" alt=""><h2>${win?`${MN[G.L]} 클리어! [[iTrophy]]`+(G.newL?`<br><small>이 맵의 ${MN[G.L+10]} 단계가 열렸어요</small>`:'')+(G.nm?`<br><small>${MAPS[G.nm].e} ${MAPS[G.nm].n}도 열렸어요</small>`:''):quit?'여기까지 했어요':'모든 소환수가 쓰러졌어요'}</h2><p>${MAPS[G.map].e} ${MAPS[G.map].n} · 라운드 ${G.stage}/${LAST} · 처치 ${G.kills} · 소환 ${G.sum}번</p><p style="font-size:18px;color:#9fe8ff;font-weight:800">${ICO('iGem')} 원소 결정 +${gain+cg} <small style="color:var(--sub);font-weight:400">(가진 원소 결정 ${META.gem})</small>${cg?`<br><small style="color:var(--sub);font-weight:400">남은 코인 ${ICO('iCoin')}${Math.floor(G.coins)} → 결정 +${cg} (50개마다 1개)</small>`:''}</p><p>처음 화면의 해금 트리에서 결정으로 새 기능을 열 수 있어요</p><button class="btn main wide" id="re">같은 설정으로 다시 하기</button><button class="btn wide" id="again">처음 화면으로</button>`,false);$('sheet').classList.add('dlg');$('again').onclick=home;{const m=G.map,L=G.L;$('re').onclick=()=>{META.sel={map:m,L:modeOpen(m,L)?L:10};saveMeta();start('normal')}}}
const HC={};function hs(id,k,v){if(HC[id+k]===v)return;HC[id+k]=v;const el=$(id);if(k==='h')el.innerHTML=TX(v);else if(k==='t')el.textContent=v;else if(k==='d')el.style.display=v;else if(k==='x')el.disabled=v;else el.classList.toggle(k,v)}
function hud(){if(!G)return;const g=G;saveRun();hs('stg','h',`${MAPS[g.map].e} 라운드 ${g.stage}/${LAST} `+g.els.map(e=>ICO('e'+e)).join('')+(g.mut?` <span title="${MUT[g.mut].n}: ${MUT[g.mut].d}">${ICO(MUT[g.mut].i)}</span>`:''));hs('coin','h',ICO('iCoin')+' '+g.coins);hs('cnt','h',`<svg class="ic" viewBox="0 0 24 20" width="20" height="17" aria-hidden="true" style="vertical-align:-3px"><circle cx="8" cy="6" r="4" fill="#cfe8ff"/><path d="M0 19c0-5 3.6-8 8-8s8 3 8 8z" fill="#cfe8ff"/><circle cx="17" cy="5" r="3.3" fill="#8fb4ff"/><path d="M13.5 10.5c1-.6 2.2-1 3.5-1 3.9 0 7 2.6 7 7.5h-6.2c-.3-2.6-1.8-4.9-4.3-6.5z" fill="#8fb4ff"/></svg> ${g.units.length}/${maxU()}`);
 const can=g.coins>=cost()&&!g.rolling&&empty();hs('tray','off',!can);hs('cost','h',g.rolling?'굴러가는 중…':cost()?ICO('iCoin')+` ${cost()}`:'첫 소환 무료');hs('hint','t',!empty()?'소환수가 꽉 찼어요':g.coins<cost()?'코인이 모자라요':'주사위를 눌러 굴려요');
 if(g.stage===1&&g.state!=='ready')try{localStorage.setItem('ea_help','1')}catch(e){}let hseen=0;try{hseen=localStorage.getItem('ea_help')==='1'}catch(e){}hs('help','d',hseen||g.stage>1||g.state!=='ready'?'none':'block');hs('go','x',g.state!=='ready');hs('shopb','d',has('shop')&&g.state==='ready'&&g.stage>1?'block':'none');hs('go','t',g.state==='ready'?`▶ ${g.stage}라운드`:'전투 중');
 const a=$('awb');if(a)a.disabled=g.coins<AWC;const ih=$('ihp');if(ih&&g.sel)ih.textContent=Math.max(0,Math.ceil(g.sel.hp))}
$('shopb').onclick=shopIn;$('go').onclick=()=>{if(G&&G.state==='ready'&&!G.paused&&!G.cp){if(!units().length){banner('소환수가 없어요. 주사위를 눌러 먼저 소환해요');return info('<small>소환수가 없어요. 먼저 소환해요</small>')}if(has('fork')&&G.stage%10!==0)return fork();nextStage()}};
function fork(){const g=G;g.paused=true;sheet(`<h2>[[n_fork]] 어느 길로 갈까요?</h2><div class="rc" style="grid-template-columns:repeat(2,1fr)"><button class="card" data-f="0"><b class="ri">${ICO('pathN')}</b><span>평범한 길</span></button><button class="card" data-f="1"><b class="ri">${ICO('pathR')}</b><span>위험한 길<br><small>적 체력 +35%<br>깨면 💰 ×2 · 💎 +2</small></span></button></div>`,false);$('sheet').classList.add('cmp');document.querySelectorAll('[data-f]').forEach(x=>x.onclick=()=>{g.risk=+x.dataset.f;g.paused=false;closeSheet();nextStage()})}
function wpos(e){const R=cv.getBoundingClientRect();return{x:(e.clientX-R.left)/SC,y:(e.clientY-R.top)/SC}}
function unitAt(p){let b=null;for(const u of G.units){const[w,h]=uDim(u);if(p.x>u.x-w/2-2&&p.x<u.x+w/2+2&&p.y>u.y-h-2&&p.y<u.y+3&&(!b||u.y>b.y))b=u}return b}
cv.addEventListener('pointerdown',e=>{if(!G||G.paused||G.over)return;const p=wpos(e),u=unitAt(p);if(!u)return;cv.setPointerCapture(e.pointerId);G.drag={u,ox:u.x-p.x,oy:u.y-p.y,sx:p.x,sy:p.y,x:u.x,y:u.y,moved:false}});
cv.addEventListener('pointermove',e=>{if(!G||!G.drag)return;const d=G.drag,p=wpos(e);d.x=p.x+d.ox;d.y=p.y+d.oy;if(Math.hypot(p.x-d.sx,p.y-d.sy)>3)d.moved=true});
cv.addEventListener('pointerup',e=>{if(!G||!G.drag)return;const d=G.drag,u=d.u;G.drag=null;if(!G.units.includes(u))return;
 if(!d.moved){G.sel=u;showInfo(u);return}
 const t=G.units.find(o=>o!==u&&Math.hypot(o.x-d.x,(o.y-d.y)*1.5)<9);if(t&&merge(u,t))return;
 if(t){info(hidKind(u,t)?`<small>숨은 소환수는 종류마다 ${hmax()}마리까지 둘 수 있어요</small>`:!t.hid&&!u.hid&&t.el===u.el&&t.st===u.st?(t.st>=3?'<small>★3은 더 진화하지 않아요</small>':'<small>같은 소환수가 3마리 있어야 진화해요</small>'):'<small>이 둘은 합체할 수 없어요</small>');G.sel=u;return}const z=zone();u.x=Math.max(z.x0,Math.min(z.x1,d.x));u.y=Math.max(z.y0,Math.min(z.y1,d.y));G.sel=u});
cv.addEventListener('pointercancel',()=>{if(G)G.drag=null});
let BGC=null,BGK='';function draw(){cx.clearRect(0,0,WW*SC,WH*SC);{const k=G&&MAPS[G.map]?MAPS[G.map].bg:'bg',i=IMG[k];if(ok(i)){const cw=Math.round(WW*SC),ch=Math.round(WH*SC),dw=cv.width,dh=cv.height,key=k+dw+'x'+dh;if(BGK!==key){BGC=document.createElement('canvas');BGC.width=dw;BGC.height=dh;const q=BGC.getContext('2d'),sc=Math.max(dw/i.naturalWidth,dh/i.naturalHeight),sw=dw/sc,sh=dh/sc;q.imageSmoothingEnabled=true;q.imageSmoothingQuality='high';q.drawImage(i,i.naturalWidth-sw,(i.naturalHeight-sh)/2,sw,sh,0,0,dw,dh);BGK=key}cx.drawImage(BGC,0,0,cw,ch)}else if(bg)cx.drawImage(bg,0,0,WW*SC,WH*SC)}const t=performance.now()/1000;
 
 const g=G;if(!g)return;const run=!g.paused&&!g.over;cx.save();
 const z=zone(),dr=g.drag&&g.drag.moved;if(dr){cx.globalAlpha=.16;px(z.x0-4,z.y0-12,z.x1-z.x0+8,z.y1-z.y0+13,'#ffffff');cx.globalAlpha=1;cx.globalAlpha=.4;cx.strokeStyle='#fff';cx.lineWidth=1.5;cx.setLineDash([5,6]);cx.beginPath();cx.moveTo((z.x1+4)*SC,(z.y0-12)*SC);cx.lineTo((z.x1+4)*SC,z.y1*SC);cx.stroke();cx.setLineDash([]);cx.globalAlpha=1}
 if(g.sel&&!dr){const R=g.sel.hid?75:stat(g.sel).melee?16:60;cx.globalAlpha=.1;cx.fillStyle=uCol(g.sel);cx.beginPath();cx.ellipse(g.sel.x*SC,g.sel.y*SC,R*SC,R*.55*SC,0,0,6.283);cx.fill();ring(g.sel.x,g.sel.y,R,R*.55,uCol(g.sel),.5,1.5)}
 if(!META.tut&&!dr&&g.state==='ready'){const gp={};let pr=null;for(const u of g.units){if(u.hid||u.st>=3)continue;const k=u.el+u.st;(gp[k]=gp[k]||[]).push(u);if(gp[k].length>=3){pr=gp[k];break}}
  if(pr){const[a,b]=pr,k=(t*.7)%1;cx.globalAlpha=.8;cx.strokeStyle='#fff';cx.lineWidth=2;cx.setLineDash([4,5]);cx.beginPath();cx.moveTo(a.x*SC,(a.y-6)*SC);cx.lineTo(b.x*SC,(b.y-6)*SC);cx.stroke();cx.setLineDash([]);cx.globalAlpha=1;glow(a.x+(b.x-a.x)*k,a.y-6+(b.y-a.y)*k,1.2,'#F5B400');const tx=Math.max(80,Math.min(WW*SC-80,(a.x+b.x)/2*SC)),ty=Math.max(16,(Math.min(a.y,b.y)-20)*SC);cx.font='800 13px sans-serif';cx.textAlign='center';cx.fillStyle='#000';cx.fillText('끌어서 겹치면 진화!',tx+1,ty+1);cx.fillStyle='#fff3a0';cx.fillText('끌어서 겹치면 진화!',tx,ty)}}
 const tgt=dr?g.units.find(o=>o!==g.drag.u&&Math.hypot(o.x-g.drag.x,(o.y-g.drag.y)*1.5)<9):null;
 const drawU=u=>{const[w,h]=uDim(u),isD=dr&&g.drag.u===u,fx=isD?g.drag.x:u.x,fy=isD?g.drag.y:u.y,bob=isD?-2:0,x=fx-w/2,y=fy-h+bob;
  if(isD)cx.globalAlpha=.85;{const ga=cx.globalAlpha;cx.globalAlpha=ga*.3;cx.fillStyle='#001';cx.beginPath();cx.ellipse(fx*SC,fy*SC,w*.42*SC,w*.12*SC,0,0,6.283);cx.fill();cx.globalAlpha=ga}
  if(u===tgt){const ok=canMerge(g.drag.u,u);ring(fx,fy,w*.6,w*.22,ok?'#F5B400':'#ff4d6d',.9,3);dot(fx,fy,w*.6,ok?'#F5B400':'#ff4d6d',.15)}
  if(g.sel===u&&!isD){ring(fx,fy,w*.55,w*.2,'#F5B400',.95,2)}
  const hi=u.hid?HIMG(u.hid):skinK(u.el,u.st),fl=u.flash>0?'brightness(2.5)':u.frz>0?'saturate(.3) brightness(1.3) hue-rotate(180deg)':hi[1],k=1;if(META.sk&&META.sk.sp&&run&&Math.random()<.08)g.parts.push({x:x+rnd(0,w),y:y+rnd(0,h),vx:0,vy:-10,l:.6,c:'#fff3a0'});dimg(hi[0],x-(w*(k-1))/2,y-h*(k-1),w*k,h*k,fl);
  if(!isD)bar2(fx*SC,(fy+1.5)*SC,Math.min(w*.75,14)*SC,u.hp/u.max,u.mp);
  if(u.aw){const r=w*1.1;cx.globalAlpha=.6;dimg('sAwk',fx-r/2,fy-r*.62,r,r*.75);cx.globalAlpha=1;if(run&&Math.random()<.4)g.parts.push({x:fx+rnd(-w/2,w/2),y:fy-rnd(0,h),vx:0,vy:-18,l:.5,c:'#ffd23f'})}
  if(u.rb){cx.globalAlpha=.3;cx.fillStyle=`hsl(${(t*200+u.id*40)%360},90%,60%)`;cx.beginPath();cx.ellipse(fx*SC,(fy-h/2)*SC,(w/2+2)*SC,(h/2+2)*SC,0,0,7);cx.fill();cx.globalAlpha=1}
  if(u.shield){const r=Math.max(w,h)+2;cx.globalAlpha=.7;dimg('sShield',fx-r/2,fy-h/2-r/2,r,r);cx.globalAlpha=1}
  if(run&&u.haste&&Math.random()<.5)g.parts.push({x:x+rnd(0,w),y:y+rnd(0,h),vx:-30,vy:0,l:.2,c:'#fff7a0'});
  cx.globalAlpha=1;if(!isD){cx.font=`800 ${Math.max(9,SC*3.2)}px sans-serif`;cx.textAlign='center';cx.fillStyle=u.hid?'#fff3a0':'#F5B400';cx.fillStyle=u.aw?'#ff8a3d':cx.fillStyle;cx.fillText(u.hid?'✦':'★'.repeat(u.st),fx*SC,(y-1)*SC)}
  if(run&&(u.hid||u.st===3)&&Math.random()<.25)g.parts.push({x:x+rnd(0,w),y:y+rnd(0,h),vx:0,vy:-14,l:.5,c:uCol(u)})};
 const drawE=e=>{const fl=e.flash>0?'brightness(2.5)':e.frz>0?'saturate(.3) brightness(1.3) hue-rotate(180deg)':null;
  const bob=0,lx=0;
  cx.globalAlpha=.3;cx.fillStyle='#001';cx.beginPath();cx.ellipse((e.x+e.w/2)*SC,efy(e)*SC,e.w*.42*SC,e.w*.12*SC,0,0,6.283);cx.fill();cx.globalAlpha=1;
    if(e.gh>0)cx.globalAlpha=.4;dimg(EK(e.type,g.map),e.x+lx,e.y+bob-(e.fly?8:0),e.w,e.h,fl||ET[e.type].f);cx.globalAlpha=1;if(run&&e.burn>0&&Math.random()<.5)g.parts.push({x:e.x+rnd(0,e.w),y:e.y+rnd(0,e.h/2),vx:0,vy:-16,l:.3,c:'#ff9a3d'});
  if(e.elite&&e.tr)dimg({shield:'tShield',split:'tSplit',heal:'tHeal',dash:'tDash'}[e.tr],e.x+e.w/2-3,e.y-8-(e.fly?8:0),6,6);{const fy2=e.fly?8:0;if(e.frz>0){cx.globalAlpha=.75;dimg('sFrz',e.x-1,e.y-1-fy2,e.w+2,e.h+2);cx.globalAlpha=1}if(e.burn>0)dimg('sBurn',e.x+e.w/2-4,efy(e)-8,8,8);if(e.stun>0)dimg('sStun',e.x+e.w/2-6,e.y-5-fy2,12,6)}
  if(e.hp<e.max&&!e.boss&&!(e.elite&&e===g.bo)){const W=Math.min(e.w*.8,16)*SC,X=(e.x+e.w/2)*SC-W/2,Y=(e.y-3-(e.fly?8:0))*SC;rr(X-1,Y-1,W+2,5,2,'#000a');rr(X,Y,W*e.hp/e.max,3,1.5,'#ff5d7d')}};
 const list=[...units().map(u=>({y:(dr&&g.drag.u===u?g.drag.y:u.y),f:()=>drawU(u)})),...g.en.map(e=>({y:efy(e),f:()=>drawE(e)}))].sort((a,b)=>a.y-b.y);list.forEach(o=>o.f());
 cx.globalCompositeOperation='lighter';for(const b of g.proj){const n=b.tr.length;b.tr.forEach((p,i)=>dot(p[0],p[1],b.r*.75*(i+1)/(n+1),b.c,.35*(i+1)/(n+1)));glow(b.x,b.y,b.r*.8,b.c)}cx.globalCompositeOperation='source-over'
 for(const m of g.delay){const k=Math.max(0,m.t);dot(m.x,m.y-4-k*120+3,1,m.c,.35);glow(m.x,m.y-4-k*120,1.6,m.c);ring(m.x,m.y,m.r,m.r*.5,m.c,.45,1.5,[4,5])}
 for(const o of g.lines){const al=Math.min(1,o.l*4);cx.lineCap='round';for(const[lw,c,a]of[[5,o.c,.25*al],[2,o.c,.9*al],[1,'#fff',.8*al]]){cx.globalAlpha=a;cx.strokeStyle=c;cx.lineWidth=lw;cx.beginPath();o.pts.forEach((p,i)=>i?cx.lineTo(p[0]*SC,p[1]*SC):cx.moveTo(p[0]*SC,p[1]*SC));cx.stroke()}cx.globalAlpha=1}
 for(const r of g.rain){cx.globalAlpha=.16;cx.fillStyle='#ff5a2a';cx.beginPath();cx.ellipse(r.x*SC,r.y*SC,14*SC,7*SC,0,0,7);cx.fill();ring(r.x,r.y,14,7,'#ff8a5a',.6,1.5,[6,5])}
 for(const o of g.fx){if(o.wave){const k=1-o.t/o.l,X=(WW*k)*SC,gr=cx.createLinearGradient(X-12*SC,0,X,0);gr.addColorStop(0,'rgba(140,210,255,0)');gr.addColorStop(1,'rgba(200,236,255,.55)');cx.fillStyle=gr;cx.fillRect(X-12*SC,TOP*SC,12*SC,(WH-TOP)*SC);continue}
  if(o.wind){const k=1-o.t/o.l;cx.lineCap='round';cx.strokeStyle=o.c;cx.lineWidth=2;cx.globalAlpha=.55*(1-k*.5);for(let i=0;i<10;i++){const X=(i*31+k*120)%WW,Y=TOP+4+(i*13)%(WH-TOP-6);cx.beginPath();cx.moveTo(X*SC,Y*SC);cx.quadraticCurveTo((X+4)*SC,(Y-1.5)*SC,(X+8)*SC,Y*SC);cx.stroke()}cx.globalAlpha=1;continue}
  if(o.quake){for(let i=0;i<14;i++)dot(rnd(20,WW),rnd(TOP,WH),.7,o.c,.5);continue}}
 for(const o of g.fx){if(o.flash||o.wave||o.wind||o.quake)continue;const k=o.t/o.l,r=o.r*(1-k*.6),a=Math.min(1,k*2);dot(o.x,o.y,r,o.c,.12*a);ring(o.x,o.y,r,r*.7,o.c,.85*a,2.5);ring(o.x,o.y,r,r*.7,'#fff',.5*a,1)}
 cx.globalCompositeOperation='lighter';for(const o of g.parts){const a=Math.min(1,o.l*3);dot(o.x,o.y,.38+.25*a,o.c,a*.8)}cx.globalCompositeOperation='source-over';cx.globalAlpha=1;cx.restore();
 for(const o of g.fx)if(o.flash){cx.globalAlpha=o.t;cx.fillStyle=o.c;cx.fillRect(0,0,WW*SC,WH*SC);cx.globalAlpha=1}
 {const bo=g.en.find(e=>e.boss&&e.hp>0)||g.en.find(e=>e.elite&&e.hp>0);g.bo=bo;if(bo){const bw=WW*.42*SC,bx=(WW*SC-bw)/2,by=2.5*SC;rr(bx-2,by-2,bw+4,SC*2.2+4,6,'#000c');rr(bx,by,bw*bo.hp/bo.max,SC*2.2,4,bo.rage?'#ff4d6d':bo.elite?'#ff8a4d':'#c04bff');cx.globalAlpha=.35;rr(bx,by,bw*bo.hp/bo.max,SC*.8,3,'#fff');cx.globalAlpha=1;cx.font=`800 ${Math.max(10,SC*2.8)}px sans-serif`;cx.textAlign='center';cx.fillStyle='#000';cx.fillText(bo.elite?'엘리트 '+TRN[bo.tr]:ET[bo.type].bn+(bo.rage?' · 화났어요!':''),WW/2*SC+1,10.5*SC+1);cx.fillStyle='#fff';cx.fillText(bo.elite?'엘리트 '+TRN[bo.tr]:ET[bo.type].bn+(bo.rage?' · 화났어요!':''),WW/2*SC,10.5*SC)}}
 cx.textAlign='center';for(const o of g.sp){const i=IMG[o.k];if(!ok(i))continue;const p=1-o.t/o.l,a=Math.min(1,p/.15,o.t/(o.l*.5)),r=i.naturalWidth/i.naturalHeight,w=r>=1?o.s:o.s*r,h=r>=1?o.s/r:o.s;cx.globalAlpha=Math.max(0,a);dimg(o.k,o.x-w/2,o.y-h/2,w,h)}cx.globalAlpha=1;
 for(const o of g.txt){cx.globalAlpha=Math.min(1,o.l*3);cx.font=`800 ${o.skill?14:o.big?15:12}px sans-serif`;cx.fillStyle='#000';cx.fillText(o.s,o.x*SC+1,o.y*SC+1);cx.fillStyle=o.c;cx.fillText(o.s,o.x*SC,o.y*SC)}cx.globalAlpha=1}
function sfx(){} // 효과음은 없앰(귀가 아프다는 의견)
let SPD=1;try{SPD=[1,2,3].includes(+localStorage.getItem('ea_spd'))?+localStorage.getItem('ea_spd'):1}catch(e){}
const spdT=()=>{$('spd').textContent=`⏩ ×${SPD}`;$('spd').setAttribute('aria-label',SPD+'배속')};spdT();$('spd').onclick=()=>{SPD=SPD%3+1;try{localStorage.setItem('ea_spd',SPD)}catch(e){}spdT()};
let last=performance.now(),infoPause=false;function loop(n){const dt=Math.min(.05,(n-last)/1000);last=n;if(window.AppInfo){const o=AppInfo.isOpen();if(o&&G&&!G.over&&!G.paused){G.paused=true;infoPause=true}else if(!o&&infoPause){infoPause=false;if(G&&$('ov').hidden)G.paused=false}}for(let i=0;i<SPD*2;i++)step(dt);draw();requestAnimationFrame(loop)}
let closable=true,menuPause=false;
document.addEventListener('visibilitychange',()=>{if(document.hidden&&window.onAppPause)window.onAppPause()});
function sheet(h,c=true){closable=c;$('sheet').className='sheet';$('sheet').innerHTML=TX((c?'<button class="xb" id="sxx" aria-label="닫기">✕</button>':'')+h+(c?'<button class="btn wide" id="sx">닫기</button>':''));$('ov').hidden=false;if(c){$('sx').onclick=closeSheet;$('sxx').onclick=closeSheet}else if($('back')){const x=document.createElement('button');x.className='xb';x.id='sxx';x.textContent='✕';x.setAttribute('aria-label','뒤로');x.onclick=()=>$('back').click();$('sheet').prepend(x)}}
function closeSheet(){$('ov').hidden=true;if(G&&menuPause&&!G.over){menuPause=false;G.paused=false}}
$('ov').onclick=e=>{if(e.target.id==='ov'&&closable)closeSheet()};
$('pause').onclick=()=>{if(!G||G.over)return;G.paused=true;menuPause=true;
 sheet(`<h2>일시정지</h2><button class="btn main wide" id="cg">계속하기</button><button class="btn wide" id="bk2">소환수 도감</button><button class="btn wide" id="quit">처음 화면으로</button>`,false);$('sheet').classList.add('dlg');
 $('cg').onclick=closeSheet;$('bk2').onclick=()=>book(true);$('quit').onclick=()=>{sheet(`<h2>그만할까요?</h2><p>지금까지 깬 만큼 💎 원소 결정을 받고 처음 화면으로 가요</p><button class="btn main wide" id="qy">그만하기</button><button class="btn wide" id="qn">계속하기</button>`,false);$('sheet').classList.add('dlg');$('qn').onclick=closeSheet;$('qy').onclick=()=>{menuPause=false;end(false,true)}}};
function home(){G=null;info('');const sv=loadRun(),sel=META.sel;if(!mapOpen(sel.map))sel.map='forest';if(!modeOpen(sel.map,sel.L))sel.L=10;
 sheet(`<div class="hd"><h2>엘리몽</h2><button class="btn sm" id="ul">${ICO('iTree')} 해금 ${ICO('iGem')} ${META.gem}</button><button class="btn sm" id="bk">${ICO('iBook')} 도감</button><button class="btn sm" id="ac">${ICO('iTrophy')} 도전 과제</button></div><img src="img/title.webp" class="ttl${Object.values(META.mc).some(v=>v)?'':' nw'}" alt="">${Object.values(META.mc).some(v=>v)?'':'<p>주사위로 소환수를 뽑아 배치하고, 같은 소환수 3마리를 모아 진화시켜 적을 막아요. 판이 끝나면 💎 원소 결정으로 새 기능을 해금해요</p>'}<div class="cards maps">`+MAPK.map(k=>{const m=MAPS[k],o=mapOpen(k);return`<button class="card" data-m="${k}" ${o?'':'disabled'} aria-label="${m.n}" style="${sel.map===k?'border-color:var(--gold);background:#3a2f22;':''}${o?'':'opacity:.5'}"><img src="img/${m.th}.webp" class="mth" alt=""><b>${o?'':ICO('iLock')}${m.n}</b><small>${o?(META.mc[k]?'✅ '+MN[META.mc[k]]:META.br[k]?'최고 '+META.br[k]:'&nbsp;'):'&nbsp;'}</small></button>`}).join('')+`</div><p class="mdesc">${(()=>{const m=MAPS[sel.map];return m.n+' · '+(META.mc[sel.map]?'✅ '+MN[META.mc[sel.map]]+' 클리어 · ':META.br[sel.map]?'최고 '+META.br[sel.map]+'라운드까지 · ':'')+m.d+((nx=>nx?`<br>[[iLock]] 다음 맵 ${nx.n}: ${MAPS[nx.need].n} Easy를 깨면 열려요`:'')(MAPK.map(k=>MAPS[k]).find((m,i)=>!mapOpen(MAPK[i]))))})()}</p><div>`+
 `</div><div style="display:flex;gap:8px;margin-top:8px">`+MODES.map(L=>{const o=modeOpen(sel.map,L);return`<button class="btn wide${sel.L===L?' main':''}" data-l="${L}" ${o?'':'disabled'} style="margin-top:0">${o?'':ICO('iLock')+' '}${MN[L]}${META.mc[sel.map]>=L?' ✅':''}</button>`}).join('')+`</div>${sv?`<button class="btn main wide" id="rs">▶ 이어하기 · ${MAPS[sv.map].e} ${MAPS[sv.map].n} ${sv.stage}/${sv.L}</button>`:''}<button class="btn ${sv?'':'main '}wide" id="st">[[dstar]] ${sv?'새로 시작':'시작하기'} · ${MAPS[sel.map].n} ${MN[sel.L]}</button>`,false);
 document.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{META.sel.map=b.dataset.m;if(!modeOpen(META.sel.map,META.sel.L))META.sel.L=10;saveMeta();home()});
 document.querySelectorAll('[data-l]').forEach(b=>b.onclick=()=>{META.sel.L=+b.dataset.l;saveMeta();home()});
 if($('rs'))$('rs').onclick=()=>start('normal',sv);$('st').onclick=()=>{if(!sv)return start('normal');sheet(`<h2>새로 시작할까요?</h2><p>하던 판(${MAPS[sv.map].e} ${MAPS[sv.map].n} ${sv.stage}/${sv.L})이 지워져요</p><button class="btn main wide" id="ny">새로 시작</button><button class="btn wide" id="nn">돌아가기</button>`,false);$('sheet').classList.add('dlg');$('ny').onclick=()=>start('normal');$('nn').onclick=home};$('bk').onclick=()=>book(false);$('ul').onclick=()=>shop();$('ac').onclick=achList}
const maxMc=()=>Math.max(...Object.values(META.mc)),hidSeen=()=>Object.keys(HU).filter(k=>seen.has(k)).length;
const ACH=[{id:'c10',n:'첫 클리어',d:'아무 맵이나 Easy 클리어',g:20,f:()=>maxMc()>=10},{id:'c20',n:'Normal 클리어',d:'아무 맵이나 Normal 클리어',g:40,f:()=>maxMc()>=20},{id:'c30',n:'Hard 클리어',d:'아무 맵이나 Hard 클리어',g:60,f:()=>maxMc()>=30},
 {id:'ice',n:'얼음 동굴 정복',d:'얼음 동굴 Easy 클리어',g:30,f:()=>META.mc.ice>=10},{id:'lava',n:'화산 정복',d:'화산 Easy 클리어',g:40,f:()=>META.mc.lava>=10},{id:'desert',n:'사막 정복',d:'사막 Easy 클리어',g:45,f:()=>META.mc.desert>=10},{id:'sea',n:'바다 정복',d:'바다 Easy 클리어',g:50,f:()=>META.mc.sea>=10},{id:'night',n:'밤 묘지 정복',d:'밤 묘지 Easy 클리어',g:60,f:()=>META.mc.night>=10},
 {id:'h4',n:'숨은 소환수 탐험가',d:'숨은 소환수 4종 발견',g:30,f:()=>hidSeen()>=4},{id:'h7',n:'숨은 소환수 박사',d:'숨은 소환수 7종 모두 발견',g:60,f:()=>hidSeen()>=7},
 {id:'k300',n:'사냥꾼',d:'한 판에 적 300마리 처치',g:20,f:()=>G&&G.kills>=300},{id:'s3',n:'최강 군단',d:'★3 소환수 5마리를 동시에',g:20,f:()=>G&&G.units.filter(u=>u.st===3&&!u.hid).length>=5},
 {id:'aw',n:'각성',d:'소환수 각성시키기',g:15,f:()=>G&&G.units.some(u=>u.aw)},{id:'full',n:'꽉 찬 전장',d:'소환 한도까지 소환수 채우기',g:10,f:()=>G&&G.units.length>=maxU()}];for(const k in META.ach)if(!ACH.some(a=>a.id===k))delete META.ach[k];
function achCheck(){for(const a of ACH)if(!META.ach[a.id]&&a.f()){META.ach[a.id]=1;META.gem+=a.g;saveMeta();banner(`[[iTrophy]] ${a.n} 달성! 💎+${a.g}`)}}
function achList(){sheet(`<h2>${ICO('iTrophy')} 도전 과제</h2><p>달성하면 💎 원소 결정을 받아요 · ${Object.keys(META.ach).length}/${ACH.length}</p>`+ACH.map(a=>`<div class="row" style="${META.ach[a.id]?'':'opacity:.7'}"><b style="width:30px;text-align:center;font-size:20px">${META.ach[a.id]?'✅':'⬜'}</b><div><b>${a.n} <span style="color:#9fe8ff">💎${a.g}</span></b><small>${a.d}</small></div></div>`).join('')+`<button class="btn main wide" id="back">뒤로</button>`,false);$('back').onclick=home}
function nodeState(ci,ri){const nd=TREE[ci].n[ri];if(has(nd.id))return'own';if(ri>0&&!has(TREE[ci].n[ri-1].id))return'lock';if(nd.need&&!(nd.need==='m20'?Object.values(META.mc).some(v=>v>=20):has(nd.need)))return'cond';return META.gem>=nd.c?'open':'poor'}
function shop(sel,fresh){const all=TREE.flatMap((c,ci)=>c.n.map((_,ri)=>[ci,ri])),own=all.filter(([c,r])=>nodeState(c,r)==='own').length,opn=all.filter(([c,r])=>nodeState(c,r)==='open');
 if(!sel&&opn.length){const m=opn.reduce((x,y)=>TREE[y[0]].n[y[1]].c<TREE[x[0]].n[x[1]].c?y:x);sel=TREE[m[0]].n[m[1]].id}
 const nb=(ci,ri)=>{const nd=TREE[ci].n[ri],st=nodeState(ci,ri),lk=st==='lock'||st==='cond';return`<button class="rn ${st}${sel===nd.id?' sel':''}${fresh===nd.id?' got':''}" data-n="${ci},${ri}" aria-label="${nd.n}"><span class="gm">${lk?ICO('iLock'):nd.i?ICO(nd.i):nd.e}</span><span class="tg">${st==='own'?'✓':lk?'':'💎'+nd.c}</span></button>`};
 let h=`<div class="uh"><h2>${ICO('iTree')} 해금</h2><span class="gp">${ICO('iGem')} ${META.gem}</span><div class="up"><i style="width:${Math.round(own/all.length*100)}%"></i></div><small>${own}/${all.length}</small></div><div class="ub"><div class="lanes">`;
 h+=TREE.map((col,ci)=>{const n=col.n.filter((_,ri)=>has(col.n[ri].id)).length;return`<div class="lane" style="--c:${col.c}"><b>${col.t}<em>${n}/${col.n.length}</em></b>`+col.n.map((nd,ri)=>(ri?`<i class="lk${has(col.n[ri-1].id)?' on':''}"></i>`:'')+nb(ci,ri)).join('')+'</div>'}).join('');
 h+=`</div><div class="dp"><div id="nd">${opn.length?'':'<p>판을 끝내면 💎 원소 결정을 받아요. 모아서 새 기능을 열어요</p>'}</div><button class="btn" id="back">뒤로</button></div></div>`;
 sheet(h,false);$('sheet').classList.add('ush');$('back').onclick=home;
 document.querySelectorAll('[data-n]').forEach(b=>b.onclick=()=>{const[ci,ri]=b.dataset.n.split(',').map(Number);shop(TREE[ci].n[ri].id)});
 if(sel){let ci,ri;TREE.forEach((c,i)=>c.n.forEach((x,j)=>{if(x.id===sel){ci=i;ri=j}}));const nd=TREE[ci].n[ri],st=nodeState(ci,ri);
  $('nd').innerHTML=TX(`<div class="dh" style="--c:${TREE[ci].c}"><span>${nd.i?ICO(nd.i):nd.e}</span><div><small>${TREE[ci].t}</small><b>${nd.n}</b></div></div><p>${nd.d}${nd.need?`<br><small>조건: ${nd.nd}</small>`:''}</p>${st==='own'?'<button class="btn" disabled>✓ 해금했어요</button>':st==='lock'?'<button class="btn" disabled>윗칸을 먼저 열어요</button>':st==='cond'?`<button class="btn" disabled>${nd.nd} 필요</button>`:`<button class="btn${META.gem>=nd.c?' main':''}" id="buy" ${META.gem<nd.c?'disabled':''}>${!nd.c?'무료로 열기':META.gem<nd.c?'💎 '+(nd.c-META.gem)+'개 더 필요해요':'💎 '+nd.c+'로 해금'}</button>`}`);
  if($('buy'))$('buy').onclick=()=>{if(META.gem<nd.c)return;META.gem-=nd.c;META.n[nd.id]=1;saveMeta();sfx('evo');banner(`해금! ${nd.i?`[[${nd.i}]]`:nd.e} ${nd.n}`);shop(sel,sel)}}}
function book(inGame){let h='<h2>소환수 도감</h2><p>같은 소환수 3마리를 모으면 진화하고 모습이 바뀌어요</p>';const ics=[];
 for(const el of ORDER){h+=`<div class="row">${[1,2,3].map(i=>seen.has(el+i)?`<span data-ic="${el}${i}"></span>`:'<b style="width:40px;text-align:center">?</b>').join('→')}<div><b>${[0,1,2].map(i=>seen.has(el+(i+1))?unm(el,i):'???').join(' → ')}</b><small>${UD[el]}</small></div>${has('k1')?`<button class="btn" data-sk="${el}" style="margin:0 0 0 auto;min-height:36px;padding:4px 10px;width:auto" aria-label="모습 바꾸기">${ICO('n_k1')}</button>`:''}</div>`}
 h+='<div class="grp">✦ 숨은 소환수 <small style="color:var(--sub);font-weight:400">· 종류마다 2마리까지</small></div>'+Object.entries(HU).map(([k,u])=>seen.has(k)?`<div class="row"><span data-ic="${k}"></span><div><b>${u.n}</b><small>${u.d} · ${u.from.map(f=>EL[f]?EL[f].e+'★2':HU[f].e).join(' + ')}</small></div></div>`:`<div class="row"><b style="width:40px;text-align:center">${u.lock&&!has(u.lock)?'[[iLock]]':'❔'}</b><div><b>숨은 소환수</b><small>${u.lock&&!has(u.lock)?'해금 트리에서 열 수 있어요':'힌트: '+u.h}</small></div></div>`).join('');
 if(has('k3'))h+=`<button class="btn wide" id="spk">[[n_k3]] 반짝이 ${META.sk.sp?'끄기':'켜기'}</button>`;sheet(h+`<button class="btn main wide" id="back">${inGame?'게임으로 돌아가기':'뒤로'}</button>`,false);
 document.querySelectorAll('[data-sk]').forEach(b=>b.onclick=()=>{const e=b.dataset.sk;META.sk[e]=(META.sk[e]+1)%(has('k2')?3:2);saveMeta();book(inGame)});if($('spk'))$('spk').onclick=()=>{META.sk.sp=META.sk.sp?0:1;saveMeta();book(inGame)};
 document.querySelectorAll('#sheet [data-ic]').forEach(s=>{const k=s.dataset.ic,pal=PAL[k.length>2?k:k[0]];s.replaceWith(icon(k,pal,2.4))});$('back').onclick=inGame?closeSheet:home}
$('port').onclick=()=>{document.body.classList.add('port');setTimeout(resize,50)};
resize();home();requestAnimationFrame(loop);
window.__t&&Object.defineProperties(window.__t,Object.getOwnPropertyDescriptors({cards,shopIn,rollStock,showInfo,maxU,META,makeFaces,get FACES(){return FACES},castSkill,SK,start,step,roll,cost,rolled,merge,canMerge,nextStage,units,zone,get G(){return G},stat}));
window.onBackKey=()=>{if(window.AppInfo&&AppInfo.close())return true;if(!$('ov').hidden){if(closable){closeSheet();return true}const b=$('sx2')||$('back')||$('qn')||$('again');if(b){b.click();return true}if(G&&!G.over&&menuPause){closeSheet();return true}return G?true:false}if(G&&!G.over){$('pause').click();return true}return false};
window.onAppPause=()=>{saveRun();if(G&&!G.over&&$('ov').hidden&&!G.paused)$('pause').click()};
document.addEventListener('keydown',e=>{if(e.key==='Escape')window.onBackKey()});
if(window.AppInfo)AppInfo.init();
}
