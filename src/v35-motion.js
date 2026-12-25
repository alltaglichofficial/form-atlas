// v35 웹 모션: 같은 물건 8개와 고딕 한 가지로 돌려 쓰던 화면을 물건 묶음 8가지로 나눔
// 묶음마다 글꼴·문구·바탕색·이름과 값이 따로 있고, 포스터 배치는 네 가지를 번갈아 쓴다. 물건 그림은 baked/motion (bake-cuts.js)
const fs = require('fs'), path = require('path'), SETS = require('./motion-sets.js')
const pick = k => SETS[k].items.map(a => [a[2], a[3]])
const LOOKS = [
 { k: 'craft', ko: '공방', cap: '손으로 만든 물건', f: 'Syne', kf: 'BlackHanSans', ac: '#2f5d50', ink: '#1d1f1e', words: ['CLAY', '흙과 불', 'GRAIN', 'KILN', '손맛', 'GLAZE'], line: ['천천히', '깎고 굽고', '다시', '만져요.'],
   tones: ['#e8e2d6', '#c9d3cc', '#dcc9b6', '#b9c8cf', '#e5d4c8', '#cbcfb9', '#d5d8da', '#cfc0ae'], names: [['붉은 화병', '48,000원'], ['호두나무 볼', '36,000원'], ['쌓은 돌', '22,000원'], ['니트 스툴', '129,000원'], ['청자 머그', '28,000원'], ['세 발 의자', '98,000원'], ['벽돌 아치', '54,000원'], ['옹기 항아리', '62,000원']] },
 { k: 'market', cap: '오늘 들어온 과일', f: 'BowlbyOne', kf: 'BlackHanSans', ac: '#2e6b3e', ink: '#1f3020', words: ['FRESH', '제철', 'JUICY', 'RIPE', '한입', 'SWEET'], line: ['아침에 딴', '과일만', '골라서', '담아요.'], tones: ['#f4e6b4', '#cbe0bc', '#f2c8bc', '#b9d9d0', '#f3d588', '#d8cae5', '#e4edcb', '#efb6a5'] },
 { k: 'closet', cap: '이번 계절 옷장', f: 'Anton', kf: 'BlackHanSans', ac: '#8c2f2a', ink: '#1a1c22', words: ['OUTER', '새 옷', 'WALK', 'DAILY', '외출', 'LAYER'], line: ['오늘은', '무엇을', '입고', '나갈까.'], tones: ['#dcd6ca', '#b8c4cf', '#e6cfc6', '#a3b6a6', '#efe6d2', '#c9b6a4', '#d0d5d8', '#a9b8c9'] },
 { k: 'zoo', cap: '숲과 물가의 이웃', f: 'TitanOne', kf: 'Jua', ac: '#2c6e7a', ink: '#22302e', words: ['HELLO', '산책', 'WILD', 'FUZZY', '낮잠', 'PAWS'], line: ['살금살금', '다가가서', '가만히', '봐요.'], tones: ['#cde1d2', '#f2ddb0', '#c1d8e7', '#e8cbbd', '#dde4c1', '#d5cee3', '#b7d4cc', '#efe4d2'] },
 { k: 'sound', cap: '음악 듣는 방', f: 'Rubik', kf: 'DoHyeon', ac: '#b3402e', ink: '#17191c', words: ['PLAY', '볼륨', 'SIDE B', 'LOUD', '한 곡', 'ECHO'], line: ['바늘을', '내려놓고', '첫 곡을', '들어요.'], tones: ['#e4dccb', '#b7c6c4', '#d9bd96', '#c7cbd1', '#e0c5b6', '#9fb6b2', '#efe8da', '#c3baa8'] },
 { k: 'bakery', cap: '아침 일곱 시 오븐', f: 'Pacifico', kf: 'Jua', ac: '#9a4a2c', ink: '#3a241a', words: ['Butter', '갓 구움', 'Bakery', 'Crumb', '한 조각', 'Warm'], line: ['반죽하고', '기다리고', '노릇하게', '구워요.'], tones: ['#f7e7cf', '#f0cfc4', '#d6e2d2', '#f3dca6', '#e2cdb8', '#cddbe3', '#f3e3d8', '#e7bfa9'] },
 { k: 'play', cap: '여름 내내 놀기', f: 'BowlbyOne', kf: 'DoHyeon', ac: '#c8402c', ink: '#14303a', words: ['SPLASH', '여름', 'JUMP', 'WAVE', '풍덩', 'SUNNY'], line: ['튜브 끼고', '하나 둘', '셋 하면', '풍덩.'], tones: ['#bfe0e6', '#fbdf8e', '#f6bba9', '#8fcad0', '#fbeed1', '#a1d1ba', '#c8d8f0', '#f3d5c3'] },
 { k: 'room', cap: '거실에 두는 것', f: 'Playfair', kf: 'SongMyung', ac: '#5a3b28', ink: '#25211d', words: ['Home', '오래 쓴', 'Quiet', 'Corner', '저녁', 'Slow'], line: ['불을 낮추고', '의자에', '깊숙이', '앉아요.'], tones: ['#e5ddd0', '#c2ccbb', '#d9c2b0', '#b5c2c6', '#ece5d8', '#cdb9a5', '#d3d7cd', '#c1b0a0'] },
].map(o => ({ ko: SETS[o.k]?.ko, names: SETS[o.k] && pick(o.k), ...o }))
const BODY = `Inter,Pretendard,"Apple SD Gothic Neo","Noto Sans KR","Malgun Gothic",sans-serif`

module.exports = (get, set) => {
  const bad = []
  const swap = (a, b, n = 1) => { const h = get(), c = h.split(a).length - 1; if (c !== n) return bad.push(c + '곳: ' + a.slice(0, 90)); set(h.split(a).join(b)) }
  const cut = (a, b, to) => { const h = get(), i = h.indexOf(a), j = h.indexOf(b, i); if (i < 0 || j < 0) return bad.push('범위: ' + a.slice(0, 60)); set(h.slice(0, i) + to + h.slice(j)) }
  const looks = JSON.stringify(LOOKS)

  // ── 1. 캔버스 장면 ──
  swap('function engine(photos,shaders){\n', `function engine(photos,shaders){
const LOOKS35=${looks},BODY35=${JSON.stringify(BODY)}
function seat35(img){if(img.__b)return img.__b;let v=[0,0,1,1,.5,1];try{const n=64,c=document.createElement('canvas');c.width=c.height=n;const q=c.getContext('2d',{willReadFrequently:true});q.drawImage(img,0,0,n,n);const d=q.getImageData(0,0,n,n).data;let l=n,t=n,r=-1,b=-1;for(let i=0;i<n*n;i++)if(d[i*4+3]>50){const x=i%n,y=i/n|0;if(x<l)l=x;if(x>r)r=x;if(y<t)t=y;if(y>b)b=y}if(r>=0){let u=n,w=-1;for(let y=Math.max(t,Math.round(b-(b-t)*.09));y<=b;y++)for(let x=l;x<=r;x++)if(d[(y*n+x)*4+3]>50){if(x<u)u=x;if(x>w)w=x}v=[l/n,t/n,(r+1)/n,(b+1)/n,(u+w+1)/2/n,(w-u+1)/n]}}catch{}return img.__b=v}
`)
  cut("pal=[A,'#", 'let base=[canvas.width/800', `K=LOOKS35[s.set||0]||LOOKS35[0],pal=[A,...K.tones],labels=K.names.map((v,i,a)=>a[(i+s.asset)%8][0]),subs=K.names.map((v,i,a)=>a[(i+s.asset)%8][1]),face='"'+K.f+'","'+K.kf+'",Arial,sans-serif',tight=/Anton|Pacifico|Playfair/.test(K.f)?0:-.025
I=K.ink
let tone=i=>K.tones[mod(i+s.asset,8)],shots=photos.of?photos.of(s.set||0):photos
`)
  cut('function txt(t,x,y,z,c=I){', 'function fade(a,f){', `function fit(t,z,w,big){let f=v=>(big?'400 '+v+'px '+face:'700 '+v+'px '+BODY35),q;g.font=f(z);g.letterSpacing=(big?z*tight:-z*.012)+'px';q=g.measureText(t).width;if(q>w){z*=w/q;g.font=f(z);g.letterSpacing=(big?z*tight:-z*.012)+'px'}return z}
function tx(t,x,y,z,o={}){if(s.off?.words||z<1)return z;g.fillStyle=o.c||I;z=fit(t,z,o.w||755,o.big??z>=30);g.textBaseline='middle';g.textAlign=o.al||'left';g.fillText(t,x,y);return z}
function txt(t,x,y,z,c=I){tx(String(t),x,y,z,{c,al:'center'})}
`)
  swap("let idx=mod(i+s.asset,8),img=upload||photos[idx*3+finish]", "let idx=mod(i+s.asset,8),img=upload||shots[idx*3+finish]")
  cut('function card(i,x,y,w,r=0){', 'function bar(x,y,w,v){', `function stand(i,x,y,w,h,finish=0){if(s.off?.image)return;const img=upload||shots[mod(i+s.asset,8)*3+finish];if(!img?.naturalWidth)return;const [l,t,r,b,mx=.5,mw=1]=seat35(img),cw=(r-l)*img.width,ch=(b-t)*img.height,k=min(w/cw,h/ch),W2=cw*k,S2=max(W2*.36,mw*img.width*k*1.12);g.save();g.translate(x-W2/2+(mx-l)*img.width*k,y-ch*k*.012);g.scale(1,.11);let q=g.createRadialGradient(0,0,0,0,0,S2*.56);q.addColorStop(0,'rgba(24,18,12,.5)');q.addColorStop(.55,'rgba(24,18,12,.2)');q.addColorStop(1,'rgba(24,18,12,0)');g.fillStyle=q;g.fillRect(-S2*.6,-S2*.6,S2*1.2,S2*1.2);g.restore();g.drawImage(img,x-W2/2-l*img.width*k,y-b*img.height*k,img.width*k,img.height*k)}
function card(i,x,y,w,r=0){at(x,y,r,w/200,()=>{box(-100,-125,200,250,tone(i),12);g.save();g.beginPath();g.roundRect(-100,-125,200,250,12);g.clip();box(-100,38,200,87,'rgba(30,22,14,.06)');stand(i,0,66,158,158);g.restore();tx(labels[mod(i,8)],-84,88,17);tx(subs[mod(i,8)],-84,107,11.5,{c:'rgba(30,24,18,.62)'})})}
`)
  cut('function poster(i){', 'function pill(x,y,v){', `function poster(i){
const T=i===0?s.bg:tone(i),n=mod(i,8),v=mod(i+s.asset+(+id||0),4),word=i===0?title:K.words[mod(i+(+id||0),6)],soft='rgba(30,22,14,.07)',dim='rgba(30,24,18,.66)'
box(0,0,800,500,T)
if(v===0){box(0,392,800,108,soft);tx(word,400,158,250,{big:1,al:'center',w:724});stand(i,400,452,430,300);tx(K.ko,40,466,19);tx(labels[n],760,466,19,{al:'right'})}
if(v===1){box(424,0,376,500,tone(i+3));box(424,404,376,96,soft);stand(i,612,448,318,340);tx(K.ko,40,46,19);tx(word,38,212,150,{big:1,w:352});line(40,318,384,318,I,2);tx(labels[n],40,352,25);tx(subs[n],40,386,19,{c:dim});tx(K.cap,40,456,16,{c:dim})}
if(v===2){dot(292,262,212,tone(i+5));stand(i,292,462,430,390);tx(word,760,112,132,{big:1,w:250,al:'right'});tx(labels[n],760,406,25,{al:'right'});tx(subs[n],760,438,19,{al:'right',c:dim});tx(K.ko,40,46,19)}
if(v===3){box(0,306,800,194,tone(i+2));stand(i,400,330,420,270);tx(word,400,412,190,{big:1,al:'center',w:724});tx(K.ko,40,46,19);tx(K.cap,760,46,16,{al:'right',c:dim})}}
function grid(a,b){each(a*b,i=>{let w=800/a,h=500/b,x=w*(i%a),y=h*floor(i/a);box(x+4,y+4,w-8,h-8,tone(i),14);stand(i,x+w/2,y+h*.8,w*.78,h*.62);tx(labels[mod(i,8)],x+20,y+h-26,15)})}
`)
  cut('function pill(x,y,v){', 'function letters(str,fn){', `function pill(x,y,v){const z=fit(v,20,300,0),w=max(116,g.measureText(v).width+52);box(x-w/2,y-26,w,52,I,26);tx(v,x,y+1,z,{c:W,al:'center',big:0})}
function cardRow(x,y,i){box(x-314,y-51,628,102,W,16);box(x-302,y-39,78,78,tone(i),12);stand(i,x-263,y+31,60,60);tx(labels[mod(i,8)],x-202,y-13,24);tx(subs[mod(i,8)],x-202,y+18,16,{c:'rgba(30,24,18,.6)'});g.lineCap='round';line(x+270,y-10,x+280,y,I,3);line(x+280,y,x+270,y+10,I,3);g.lineCap='butt'}
function row(y,i){cardRow(400,y,i)}
`)
  swap("at(85+630*(i+.5)/n+u,250+v,r,k,()=>txt(c,0,0,585/n))", "at(85+630*(i+.5)/n+u,250+v,r,k,()=>tx(c,0,0,min(230,760/n),{big:1,al:'center'}))")

  // 장면 안의 문구
  for (const [a, b] of [
    ["txt('FORM INDEX',132,44,31);txt('COLLECTION   /   08',675,45,17)", "tx(K.ko,36,46,34);tx(K.cap,764,47,18,{al:'right'})"],
    ["txt('OBJECT   /   INDEX',588,53,18)", "tx(K.ko,480,53,20)"],
    ["txt(labels[i],588,y,37,j===i?A:I);txt('0'+(i+1),743,y,18)", "tx(labels[i],480,y,36,{c:j===i?A:I,w:180});tx(subs[i],768,y,16,{al:'right'})"],
    ["dot(493,142+j*82,7,A);break", "line(478,183+j*82,771,183+j*82,A,4);break"],
    ["txt('ZOOM   /   08',91,35,16)", "tx(K.ko,30,36,18)"],
    ["g.font='900 254px Arial';g.textAlign='center';g.fillStyle=I;if(!s.off?.words)g.fillText(title,400,339,756)", "g.fillStyle=I;tx(title,400,258,330,{big:1,al:'center',w:740})"],
    ["txt('TYPE   IN   MOTION',129,52,18);txt('05    /    08',719,447,18)", "tx(K.ko,36,46,18);tx(K.cap,764,460,18,{al:'right'})"],
    ["txt('PLAY',400,245-p*100,210,A)", "tx(title,400,245-p*100,240,{big:1,al:'center',c:A})"],
    ["let s=['A LITTLE','MORE PLAY','IN EVERY','DAY.'][j];txt(s,400,100+j*94,75,'#bfbeb5');clip(0,0,800*cl(p*4-j),500,()=>txt(s,400,100+j*94,75,I))", "let s=K.line[j];tx(s,60,92+j*106,92,{big:1,c:'rgba(30,24,18,.16)'});clip(0,0,800*cl(p*4-j),500,()=>tx(s,60,92+j*106,92,{big:1}))"],
    ["txt('0'+i+'   '+labels[i],400,250+(i-2.5)*r,24*p)", "txt(labels[i],400,250+(i-2.5)*r,26*p)"],
    ["'DETAIL '+(1+floor(p*4))", "['겉면','색','무게','마감'][min(3,floor(p*4))]"],
    ["txt(labels[i],176,87+80*i,19+13*cl(1-v),v<.5?A:I)", "tx(labels[i],70,87+80*i,24+16*cl(1-v),{c:v<.5?A:I,big:1})"], ["txt('0'+i,89+327*p*cos(a),407-327*p*sin(a),22,W)", "txt(i+1,89+327*p*cos(a),407-327*p*sin(a),24,W)"],
    ["txt('NEXT CHAPTER',400,720-500*t,68)", "txt(K.cap,400,720-500*t,68)"],
    ["['EDGE','BODY','CORE'][i]", "['윗부분','가운데','아랫부분'][i]"],
    ["['SURFACE','CORE','BASE'][i]", "['겉면','속','바닥'][i]"],
    ["txt('LIGHT  '+floor(p*100),400,470,17)", "txt('밝기 '+floor(p*100),400,470,20)"],
    ["txt('LIMITED',400,246,32)", "txt('한정판',400,246,40)"],
    ["['HEIGHT','WEIGHT','SIZE'][i]+'  '", "['높이','무게','너비'][i]+'  '"],
    ["['COLOR','IVORY','CHROME'][i]", "['원래 색','석고','크롬'][i]"],
    ["txt('GROUND PLANE',400,461,18)", "txt('바닥에 닿는 자리',400,484,18)"],
    ["'HUE '+round(x*.45)", "'색상 '+round(x*.45)"], ["txt('SAVE',622,246,28,W)", "txt('저장',622,250,30,W)"], ["txt(p>.93?'DONE':'SLIDE',400,250,26,W)", "txt(p>.93?'완료':'밀어서 열기',400,250,28,W)"],
    ["p>.5?'KEEP':'PASS'", "p>.5?'담기':'넘기기'"], ["txt('DROP',630,250,30)", "txt('여기에 놓기',630,250,27)"], ["pill(400,250,'UNLOCKED')", "pill(400,250,'열렸어요')"], ["txt('10% OFF',397,234,68,W)", "txt('10% 할인',345,236,68,W)"],
    ["['HOME','SHOP','NEWS','BAG'][i]", "['홈','상점','소식','가방'][i]"], ["txt('INDEX     SHOP     ABOUT',368,250,26,W)", "txt('목록      상점      소개',368,250,26,W)"], ["txt('Search…',350,250,23)", "txt('검색어 입력',350,250,23)"],
    ["g.font='900 95px Arial';g.textAlign='center';g.strokeText(title,400+sin(i+p*TAU)*25,148+31*i,720)", "fit(title,130,680,1);g.textAlign='center';g.textBaseline='middle';g.strokeText(title,400+sin(i+p*TAU)*25,126+31*i)"],
    ["txt(title,400,250,95);break}\ncase 111", "txt(title,400,250,130);break}\ncase 111"],
    ["letters(title+'  •  '+title+'  •  ',(c,i,n)=>at(400,250,TAU*(p+i/n),1,()=>txt(c,0,-171,41)))", "{const u=title+' · ';letters(u.repeat(max(2,round(20/u.length))),(c,i,n)=>at(400,250,TAU*(p+i/n),1,()=>tx(c,0,-178,64,{big:1,al:'center'})));stand(0,400,350,230,210)}"],
    ["at(400+150*sin(v),248-151*cos(v),v,1,()=>txt(c,0,0,26))", "at(400+126*sin(v),262-126*cos(v),v,1,()=>{g.globalAlpha=cl((1.35-abs(v))*4);tx(c,0,2,46,{big:1,al:'center',c:'rgba(20,12,6,.55)'});tx(c,0,0,46,{big:1,al:'center',c:W});g.globalAlpha=1})"],
    ["pic(1,400,250,222);arc(400,250,164", "pic(1,400,250,250);arc(400,250,184"],
    ["txt(labels[i+j],x+115,145+j*66,21,W)", "txt(labels[(i+j)%8],x+119,145+j*66,22,i?I:W)"], ["txt(title,400,250,76*a,W)", "txt(title,400,250,150*a,W)"], ["pic(4,400,250,190);each(5", "pic(4,400,270,250);each(5"], ["box(0,0,800,500,'#ff6720')", "box(0,0,800,500,'#d98a3a')"],
    ["{pic(4,400,250,455);g.globalCompositeOperation='multiply';let grad=g.createLinearGradient(175,0,625,0);grad.addColorStop(0,A);grad.addColorStop(p,W);box(175,25,450,450,grad);break}", "{pic(4,400,250,455);const img=upload||shots[mod(4+s.asset,8)*3];if(!img?.naturalWidth||s.off?.image)break;const c=document.createElement('canvas'),d=c.getContext('2d'),k=910/max(img.width,img.height);c.width=c.height=910;let grad=d.createLinearGradient(0,0,910,0);grad.addColorStop(0,A);grad.addColorStop(max(.01,p),W);d.fillStyle=grad;d.fillRect(0,0,910,910);d.globalCompositeOperation='destination-in';d.drawImage(img,455-img.width*k/2,455-img.height*k/2,img.width*k,img.height*k);g.globalCompositeOperation='multiply';g.drawImage(c,172.5,22.5,455,455);break}"],
    ["txt('GIFT  15%',375,244,68,W)", "txt('15% 할인권',352,250,68,W)"], ["p>.96?'FREE SHIPPING':'₩ '+Math.round(50000*p).toLocaleString()", "p>.96?'무료배송':Math.round(50000*p).toLocaleString()+'원'"],
    ["txt(50-floor(p*50)+' LEFT',400,431,26)", "txt((50-floor(p*50))+'개 남음',400,431,28)"], ["txt('₩ '+[19500,23500,28500,39500][i].toLocaleString(),604", "txt([19500,23500,28500,39500][i].toLocaleString()+'원',604"],
    ["'QTY  '+(1+floor(5*p))", "'수량 '+(1+floor(5*p))"], ["['ORDER','MAKE','SHIP','ARRIVE'][i]", "['주문','준비','배송','도착'][i]"], ["txt('For you',400,253-p*146,38)", "txt('축하해요',400,253-p*146,40)"],
    ["p>.96?'GIFT':'LOCKED'", "p>.96?'열렸어요':'잠김'"], ["txt(['BAG','SHIP','PAY'][i],u,250,18+a*24,W)", "tx(['장바구니','배송지','결제'][i],u,250,19+a*24,{al:'center',c:i?I:W})"],
    ["txt('PAID',400,415,39,A)", "txt('결제 완료',400,420,39,A)"], ["txt('TOTAL    ₩ 68,000',400,435-p*140,27,W)", "let sum=[0,1,2].reduce((v,i)=>v+(+String(subs[i]).replace(/\\D/g,'')||0),0);txt(sum?'합계 '+sum.toLocaleString('en-US')+'원':'모두 3',400,435-p*140,28,W)"], ["p<.5?'GIFT CARD':'FORM – 2486'", "p<.5?'선물 카드':'2486 1024'"],
  ]) swap(a, b)
  // 만화경은 가운데가 비면 무늬가 안 생겨서 물건을 가득 깔아 줌
  swap("default:poster(0);if(!s.off?.gpu)gpu(g,id-200,p,x,y)", "default:if(s.id===208)each(44,i=>pic(i,mod(i*137+p*90,900)-50,mod(i*89,580)-40,170,i*.7));else poster(0);if(!s.off?.gpu)gpu(g,id-200,p,x,y)", 2)
  // 작게 그려지던 제목
  for (const [a, b] of [["'px)';txt(title,400,250,94);break", "'px)';txt(title,400,250,190);break"], ["()=>txt(title,400+(i?1:-1)*200*(1-p),250,111)", "()=>txt(title,400+(i?1:-1)*200*(1-p),250,200)"], ["txt(title,0,0,114)});break", "txt(title,0,0,190)});break"], ["txt(title,400,250,108);clip(0,310-p*130,800,130,()=>txt(title,400,250,108,A))", "txt(title,400,250,200);clip(0,350-p*200,800,200,()=>txt(title,400,250,200,A))"], ["txt(title,400,222,92);", "txt(title,400,208,150);"]]) swap(a, b)

  // ── 2. 살아 있는 화면에 그림 묶음 붙이기 ──
  const data = {}; for (const L of LOOKS.slice(1)) data[L.k] = SETS[L.k].items.flatMap((_, i) => [0, 1, 2].map(f => { const p = `${__dirname}/baked/motion/${L.k}/${i}-${f}.webp`; if (!fs.existsSync(p)) { if (process.env.LOOSE) return ''; throw Error('v35 그림 없음 ' + p) } return 'data:image/webp;base64,' + fs.readFileSync(p).toString('base64') }))
  swap('<script id="artpack" type="application/json">', `<script id="motion35" type="application/json">${JSON.stringify(data)}</script><script id="artpack" type="application/json">`)
  swap("draw=engine(pics,shaders)", `draw=(()=>{const D=json('motion35'),keys=${JSON.stringify(LOOKS.map(o => o.k))},box=[pics];pics.src35=k=>k?D[keys[k]]:raw
pics.of=k=>{if(!k)return pics;if(box[k])return box[k];const a=box[k]=[];D[keys[k]].forEach((u,i)=>{let im;Object.defineProperty(a,i,{enumerable:true,get(){if(!im){im=new Image;im.src=u}return im}})});return a};return engine(pics,shaders)})(),LOOKS35=${looks}
const BOTH35=[56,59,60,62,67,75,196],fonts35=k=>window.AtlasExtra?.loadFonts([LOOKS35[k||0].f,LOOKS35[k||0].kf])
function wait35(s){if(s.cat!=='motion')return ready;const a=pics.of(s.set||0),L=[];for(let i=0;i<24;i++)if(i%3===0||BOTH35.includes(s.id))L.push(a[i].decode().catch(()=>{}));return Promise.all([ready,fonts35(s.set),...L])}
const face35=k=>{const d=json('fontData'),L=LOOKS35[k||0];return [[L.f,L.f,''],[L.f,L.f+'-kr','unicode-range:U+1100-11FF,U+3130-318F,U+AC00-D7A3;'],[L.kf,L.kf,''],[L.kf,L.kf+'-kr','unicode-range:U+1100-11FF,U+3130-318F,U+AC00-D7A3;']].filter(a=>d[a[1]]).map(a=>'@font-face{font-family:"'+a[0]+'";src:url('+d[a[1]]+') format("woff2");'+a[2]+'}').join('')}
function dress35(s,k){const K=LOOKS35[k],n=typeof s.id==='number'?s.id:s.n||0;s.set=k;s.bg=K.tones[n%8];s.text=K.words[n%6];if('accent' in s)s.accent=K.ac;if('ink' in s)s.ink=K.ink}
function pick35(d,s){field(d,'물건 묶음','set',LOOKS35.map(o=>o.ko),()=>{dress35(s,+s.set);d.querySelectorAll('[data-key]').forEach(c=>{const k=c.dataset.key;if(k==='asset'){[...c.options].forEach((o,i)=>o.textContent=LOOKS35[s.set].names[i][0])}if(k!=='set'&&k in s)c.value=s[k]});redraw()})}`)
  swap("ready.then(()=>{if(c.isConnected)frame(c,s,", "wait35(s).then(()=>{if(c.isConnected)frame(c,s,")
  swap("function mediaFor(s){let r=artpack.slice();", "function mediaFor(s){let r=[0,1,2,3,4,5].map(i=>pics.src35(s.set||0)[i*3]);")
  swap("function mountWeb(tile,s){", "function mountWeb(tile,s){fonts35(s.set);")
  swap("$('explain').textContent=s.hint;s.saturation??=100;", "$('explain').textContent=s.hint;s.set??=0;pick35(d,s);s.saturation??=100;")
  swap("['01','02','03','04','05','06'])", "LOOKS35[s.set].names.slice(0,6).map(a=>a[0]))")
  swap("if(k==='motion'){s.saturation??=100;s.contrast??=100;field(d,'채도'", "if(k==='motion'){s.set??=0;pick35(d,s);s.saturation??=100;s.contrast??=100;field(d,'채도'")
  swap("names('매듭 리본 버블 블룸 폴드 헤일로 축 웨이브')", "LOOKS35[s.set].names.map(a=>a[0])")
  // 저장하는 HTML: 고른 묶음의 그림과 글꼴만 담는다
  swap("'+JSON.stringify(raw)+'.map(load));", "'+JSON.stringify(pics.src35(s.set||0))+'.map(load));await Promise.all(['+JSON.stringify(LOOKS35[s.set||0].f)+','+JSON.stringify(LOOKS35[s.set||0].kf)+'].map(f=>document.fonts.load(\"40px \"+JSON.stringify(f),\"A가\").catch(()=>{})));")
  swap("let page='<!doctype html><meta charset=utf-8><meta name=viewport content=\"width=device-width,initial-scale=1\"><style>body{margin:0;display:grid;place-items:center;background:#191c23;min-height:100dvh}", "let page='<!doctype html><meta charset=utf-8><meta name=viewport content=\"width=device-width,initial-scale=1\"><style>'+(fx?'':face35(s.set))+'body{margin:0;display:grid;place-items:center;background:'+(fx?'#191c23':s.bg)+';min-height:100dvh}")
  swap("#demo,canvas{width:min(100vw,160dvh);touch-action:manipulation}</style>'", "#demo,canvas{width:min(100vw,160dvh);touch-action:manipulation}'+(fx?'':face35(s.set))+'</style>'")

  // ── 3. DOM 장면 ──
  swap("const {n,pace}=s,wrap=document.createElement('div');", `const LOOKS35=${looks},K=LOOKS35[s.set||0]||LOOKS35[0],{n,pace}=s,wrap=document.createElement('div');`)
  { const h = get(), m = /names=\[s\.text,[^\]]*\]/.exec(h); if (!m) throw Error('v35 DOM 문구'); swap(m[0], "names=[s.text,...K.words.filter(w=>w!==s.text)].slice(0,6),item=i=>K.names[mod(i+s.asset)]") }
  { const h = get(), m = /color=i=>\[[^\]]*\]\[mod\(i\+s\.asset\)\]/.exec(h); if (!m) throw Error('v35 DOM 색'); swap(m[0], "color=i=>K.tones[(mod(i+s.asset)+2)%8]") }
  swap("font:600 14px Arial,sans-serif;user-select:none;isolation:isolate}", "font:600 14px ${BODY};user-select:none;isolation:isolate}.wrap .big,.wrap .deck strong,.wrap .deckT{font-family:\"${K.f}\",\"${K.kf}\",Arial,sans-serif!important;font-weight:400!important;letter-spacing:-.01em!important}".replace('${BODY}', BODY))
  swap(".wrap .big{font-weight:900;letter-spacing:-.085em;font-size:14cqw;line-height:.9}", ".wrap .big{font-size:19cqw;line-height:1.02;white-space:nowrap}.wrap .middle>.big{align-self:start;padding-top:5cqw}.wrap .middle>.hero{top:26%;height:70%}")
  // 글꼴마다 폭이 달라 제목이 잘리지 않게 글자 수로 크기를 맞춤
  swap("let index=0\nconst style=document.createElement('style')", `let index=0
const EM={Syne:1.02,BowlbyOne:.86,Anton:.47,TitanOne:.66,Rubik:.72,Pacifico:.55,Playfair:.66}[K.f],sizeOf=(t,w,m)=>Math.min(m,w/[...t].reduce((a,c)=>a+(c===' '?.3:c>'가'?.98:EM),0)),fitT=()=>{if(n===10||n===15)return;const w=[1,3,4].includes(n)?48:90;all('.big,.deckT').forEach(e=>{e.style.fontSize=sizeOf(e.textContent,w,w<60?17:24)+'cqw'})}
new MutationObserver(fitT).observe(wrap,{childList:true,subtree:true,characterData:true})
const style=document.createElement('style')`)
  for (const [a, b] of [
    ["'<div class=\"bar\"><span>ATELIER　/　'+String(n+1).padStart(2,'0')+'</span><span>OBJECT STUDIES　✳</span></div>'", "'<div class=\"bar\"><span>'+safe(K.ko)+'</span><span>'+safe(K.cap)+'</span></div>'"],
    ["'<strong class=\"abs middle\" style=\"font-size:16cqw;letter-spacing:-.07em\">'", "'<strong class=\"abs deckT\" style=\"font-size:21cqw;line-height:1.05;text-align:center;padding-top:3cqw;white-space:nowrap\">'"],
    ["image.style.cssText='position:absolute;left:19%;top:0;width:62%;height:100%;object-fit:contain'", "image.style.cssText='position:absolute;left:19%;top:24%;width:62%;height:72%;object-fit:contain'"],
    ["tag.textContent='0'+(index+1)+'   /   06    ↗'", "tag.textContent=item(index)[0]+'  '+item(index)[1]"],
    ["font-size:2cqw;font-weight:700'", "font-size:2.2cqw;font-weight:700'"],
    ["$('.foot').textContent='0'+(index+1)+'   /   DRAG'", "$('.foot').textContent=(index+1)+' / 6　옆으로 밀기'"],
    ["$('.foot').textContent='↓ SCROLL   /   0'+(i+1)", "$('.foot').textContent=(i+1)+' / 4　아래로 내리기'"],
    ["safe(title(j))+'<small>0'+(j+1)+' ↗</small></button>'", "safe(item(j)[0])+'<small>'+safe(item(j)[1])+'</small></button>'"],
    ["b.textContent='Menu　＋'", "b.textContent='메뉴'"], [">Add　＋</button>'", ">담기</button>'"],
    ["$('.foot').textContent='DRAG    0'+(Math.round(v)+1)+' / 06'", "$('.foot').textContent=(Math.round(v)+1)+' / 6　옆으로 밀기'"],
    ["$('.foot').textContent='TAP   /   0'+(index+1)}\n$('button').onclick=()=>{index=mod(index+1);roll()}", "$('.foot').textContent='눌러서 넘기기　'+(index+1)+' / 6'}\n$('button').onclick=()=>{index=mod(index+1);roll()}"],
    ["$('.foot').textContent='TAP   /   0'+(index+1)}\n$('button').onclick=()=>{index=mod(index+1);mosaic()}", "$('.foot').textContent='눌러서 넘기기　'+(index+1)+' / 6'}\n$('button').onclick=()=>{index=mod(index+1);mosaic()}"],
    ["font-size:5cqw;letter-spacing:-.05em}.wrap .row small{font:1.6cqw monospace}", "font-size:4.4cqw;letter-spacing:-.03em}.wrap .row small{font-size:2cqw;opacity:.7}"],
    ["<span>'+safe(s.text)+'</span>　/　<span class=\"total\"></span><button style=\"float:right\">×</button><div class=\"middle\" style=\"display:flex;justify-content:center;gap:5cqw;height:70%\"><button>−</button><b>1</b><button>＋</button></div>'", "<button aria-label=\"닫기\" style=\"position:absolute;right:4cqw;top:3cqw;font-size:4cqw\">×</button><div style=\"display:flex;gap:4cqw;align-items:center\"><div style=\"width:21cqw;height:21cqw;flex:none;border-radius:2cqw;padding:1.5cqw;background:'+color(3)+'\">'+img(0)+'</div><div style=\"flex:1\"><div style=\"font-size:4.2cqw\">'+safe(item(0)[0])+'</div><div style=\"font-size:2.2cqw;opacity:.6;margin:.8cqw 0 2.4cqw\">'+safe(K.cap)+'</div><div style=\"display:inline-flex;align-items:center;gap:3cqw;border:1px solid #0002;border-radius:9cqw;padding:.8cqw 2.4cqw\"><button aria-label=\"하나 빼기\">−</button><b>1</b><button aria-label=\"하나 더\">＋</button></div></div><span class=\"total\" style=\"font-size:4.4cqw;align-self:end;padding-bottom:1cqw\"></span></div>'"],
    ["$('.total').textContent='₩'+(19500*qty).toLocaleString('en-US')", "$('.total').textContent=((+item(0)[1].replace(/\\D/g,'')||19500)*qty).toLocaleString('en-US')+'원'"],
    ["right:4%;bottom:5%;font-size:2.2cqw", "right:4%;bottom:5%;'+(z===11?'display:none;':'')+'font-size:2.2cqw"],
    ["$('.foot').textContent='0'+(index+1)+' / 06';if(n===15)", "$('.foot').textContent=(index+1)+' / 6';if(n===15)"], ["font-size:2.5cqw\">0'+(i+1)+'</b>'", "font-size:2.2cqw;white-space:nowrap\">'+safe(item(i)[0])+'</b>'"],
    ["wrap.innerHTML=top+'<button class=\"abs middle\"><div class=\"big\"></div></button>'+foot", "wrap.innerHTML=top+'<button class=\"abs\" style=\"display:grid;place-items:center\"><div class=\"big\"></div></button>'+foot"], ["$('.big').style.fontSize=Math.min(25,130/word.length)+'cqw'", "$('.big').style.fontSize=sizeOf(word,88,34)+'cqw'"],
    ["inset(0 '+(90-j*10)+'% 0 '+j*10+'%)", "inset(0 '+(89.6-j*10)+'% 0 '+j*10+'%)"], ["j?'inset(0 0 0 50%)':'inset(0 50% 0 0)'", "j?'inset(0 0 0 50%)':'inset(0 49.6% 0 0)'"], ["'% 0 '+(75-j*25)+'% 0)'", "'% 0 '+(74.5-j*25)+'% 0)'"], ["'% '+(75-x*25)+'% '+(66.666-y*33.333)+'% '", "'% '+(74.6-x*25)+'% '+(66.1-y*33.333)+'% '"], ["'% '+(1-x)*50+'% '+(1-y)*50+'% '", "'% '+((1-x)*50-.4)+'% '+((1-y)*50-.5)+'% '"],
    [(/background:#ffffffbb;border:1cqw solid #\w+'/.exec(get())||['없음'])[0], "background:#fffdf8;border:1cqw solid '+s.ink;image.style.cssText='position:absolute;left:8%;top:6%;width:84%;height:88%;object-fit:contain'"], ["object-fit:contain;background:#fffd;border-radius:3cqw", "object-fit:contain;background:#fffdf8;border-radius:3cqw"],
    ["font:600 1.65cqw monospace}", "font-size:1.9cqw}"], [";font-size:1.75cqw;letter-spacing:.03em;", ";font-size:2cqw;"],
    ["'+img(i)+safe(title(i))+'</div>'", "'+img(i)+safe(item(i)[0])+'</div>'"],
  ]) swap(a, b)
  if (bad.length) throw Error('v35 못 찾음\n' + bad.join('\n'))
}
// 목록이 다 만들어진 뒤 항목마다 묶음을 나눠 준다
module.exports.runtime = `{let q=0;for(const s of new Set([...allSources,...db]))if(s.cat==='motion'&&'asset' in s&&(typeof s.id==='number'||s.pro)){const n=typeof s.id==='number'?s.id:200+q++;dress35(s,(n*5+3)%8);if(typeof s.id==='number'){s.asset=(n*3+(n>>3)*5)%8;s.bg=LOOKS35[s.set].tones[(n*3+(n>>3))%8];s.text=LOOKS35[s.set].words[(n>>1)%6]}else{s.bg=LOOKS35[s.set].tones[q%8];s.text=LOOKS35[s.set].words[(q*2+(q>>2))%6]}}}`
