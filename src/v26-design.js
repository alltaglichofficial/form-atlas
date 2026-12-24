// v26 디자인 정리: 보라·남보라·네온 핑크 색을 광물 안료 톤으로, 글로우·배지·화살표 제거, SNS 템플릿 교체
const lin = v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4
const lum = ([r, g, b]) => .2126 * lin(r) + .7152 * lin(g) + .0722 * lin(b)
const toHsl = ([r, g, b]) => { const M = Math.max(r, g, b), m = Math.min(r, g, b), d = M - m, l = (M + m) / 2; let h = 0; if (d) h = M === r ? ((g - b) / d + 6) % 6 : M === g ? (b - r) / d + 2 : (r - g) / d + 4; return [h * 60, d ? d / (1 - Math.abs(2 * l - 1)) : 0, l] }
const toRgb = (h, s, l) => { const f = n => { const k = (n + h / 30) % 12; return l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1)) }; return [f(0), f(8), f(4)] }
const cache = new Map()
// 밝기(대비)는 그대로 두고 색상만 옮김
function remap(hex6) {
  const key = hex6.toLowerCase(); if (cache.has(key)) return cache.get(key)
  const rgb = key.match(/../g).map(x => parseInt(x, 16) / 255), [h, s, l] = toHsl(rgb); let out = hex6
  if (h >= 222 && h <= 345 && s >= (l > .78 ? .06 : .22) && l < .985) {
    let H, S
    if (l < .24) { H = 40; S = .07 } else if (l > .88) { H = 40; S = s * .3 }
    else if (h < 262) { H = 176; S = Math.min(.42, s * .5) } else if (h < 300) { H = 36; S = Math.min(.66, s * .75) } else { H = 12; S = Math.min(.74, s * .82) }
    const want = lum(rgb); let a = 0, b = 1; for (let i = 0; i < 18; i++) { const m = (a + b) / 2; lum(toRgb(H, S, m)) < want ? a = m : b = m }
    out = toRgb(H, S, (a + b) / 2).map(v => Math.round(Math.max(0, Math.min(1, v)) * 255).toString(16).padStart(2, '0')).join('')
  }
  cache.set(key, out); return out
}
// 이름 자체가 색·광학 효과인 소스는 그대로 둠
const KEEP = /홀로|오로라|비눗방울|오팔|프리즘|네온|자수정|라벤더|보라|바이올렛|퍼플|핑크|로즈|블루베리|갤럭시|무지개|스펙트럼/
function recolor(text) {
  return text.split('\n').map(line => line.length < 600 && KEEP.test(line) ? line : line
    .replace(/#([0-9a-f]{6})([0-9a-f]{2})?(?![0-9a-z])/gi, (m, a, b = '') => '#' + remap(a) + b)
    .replace(/#([0-9a-f])([0-9a-f])([0-9a-f])(?![0-9a-z])/gi, (m, r, g, b) => { const x = r + r + g + g + b + b, y = remap(x); return y === x ? m : '#' + y })
    .replace(/(["'])([0-9a-f]{6})\1/gi, (m, q, a) => /[a-f]/i.test(a) || /\d{6}/.test(a) ? q + remap(a) + q : m)).join('\n')
}
function region(html, from, to) {
  const a = html.indexOf(from), b = to === null ? -1 : html.indexOf(to, a); if (a < 0 || b < 0) throw Error('v26 색 구간 없음: ' + from)
  return html.slice(0, a) + recolor(html.slice(a, b)) + html.slice(b)
}

const TEMPLATES = `[
['소재 카탈로그','손에 남는 표면','제3호  나무와 연장','#efece4','#23241f'],
['팝업 공지','성수에서 열흘만','12월 5일부터 14일까지  11시–20시','#a8401f','#f7efe2'],
['밀착 인화','스물네 장 중 여섯','동네 동물 사진전  필름 no. 0417','#f2f0ea','#1e1f1c'],
['신제품 견본','체크 울, 겨울 색','먼저 만져 보기  12월 11일','#dfd8ca','#26231d'],
['전시 초대','돌이 식는 동안','2027. 1. 9 – 2. 21  평일 10시–18시','#f6f3ec','#2a2924'],
['색 견본','솔잎 청록 07','새로 나온 색  벽 페인트','#fbfaf6','#24231f'],
['가격 안내','두 장부터 30% 할인','타일 전 품목  재고 소진 때까지','#2f4a45','#f1ead9'],
['작업 일지','비 온 다음 날','우산을 펴 말리는 아침','#e6dfd0','#37392f']]`
const PHOTOS = `['walnut','brick_wall_001','forest_leaves_02','wool_boucle','marble_cliff_02','coral_gravel','floor_tiles_06','mossy_rock']`
const SERIF = `"Nanum Myeongjo",Batang,"AppleMyungjo",serif`, SANS = `"Apple SD Gothic Neo","Malgun Gothic",sans-serif`
const DRAW = `case 0:art(0,0,1080,H*.6);type(title,64,H*.6+178,124*n,'700 ${SERIF}','left');rect(64,H-150,952,2,b);type(sub,64,H-78,34,'400 ${SANS}','left');break
case 1:type(title,64,196,120*n,'700 ${SANS}','left');type(sub,64,268,36,'400 ${SANS}','left');art(230,350,850,H-350);break
case 2:{let w=452,h=(H-400)/3,I0=img,cs=!o.user&&img.__set;for(let j=0;j<6;j++){if(cs)img=cs[j];let X=64+(j%2)*(w+48),Y=64+(j/2|0)*(h+34),O=o.x,P=o.y,Z=o.zoom;if(!cs){o.zoom=Z*(1.5+j%3*.35);o.x=O+[-22,18,8,-30,26,-6][j];o.y=P+[14,-20,26,-8,-24,18][j]}art(X,Y,w,h);o.x=O;o.y=P;o.zoom=Z;type(String(j+12),X,Y+h+25,20,'400 ${SANS}','left')}img=I0
g.strokeStyle='#b5401f';g.lineWidth=9;g.lineCap='round';g.beginPath();g.ellipse(64+w*1.5+48,64+h*1.5+34,w*.53,h*.57,-.06,.3,6.75);g.stroke()
type(title,64,H-118,84*n,'700 ${SANS}','left');type(sub,64,H-58,32,'400 ${SANS}','left')}break
case 3:art(0,0,1080,H);rect(64,H-420,640,356,a);g.fillStyle=b;g.beginPath();g.arc(652,H-372,13,0,7);g.fill();type(title,104,H-232,72*n,'700 ${SANS}','left',b,560);type(sub,104,H-120,30,'400 ${SANS}','left',b,560);break
case 4:art(64,64,420,H*.52);type(title,64,H-196,118*n,'700 ${SERIF}','left');type(sub,64,H-92,33,'400 ${SANS}','left');break
case 5:g.save();rect(0,0,1080,H,'#cfcabd');g.shadowColor='#0003';g.shadowBlur=26;g.shadowOffsetY=10;rect(150,H*.07,780,H*.86,a);g.shadowColor='transparent';art(150,H*.07,780,H*.62);type(title,192,H*.69+124,84*n,'700 ${SANS}','left',b,690);type(sub,192,H*.69+190,30,'400 ${SANS}','left',b,690);g.restore();break
case 6:art(0,H*.44,1080,H*.56);type(title,64,H*.21,100*n,'700 ${SANS}','left');rect(64,H*.21+52,120,6,b);type(sub,64,H*.21+136,36,'400 ${SANS}','left');break
case 7:for(let j=1;j<H/64;j++)rect(0,j*64,1080,1,b+'26');art(112,116,700,H*.56,-.025);g.save();g.translate(462,112);g.rotate(-.06);rect(-120,-26,240,52,'#d8c98fcc');g.restore();type(title,112,H-190,92*n,'400 ${SERIF}','left');type(sub,112,H-112,36,'400 ${SERIF}','left');break
`
module.exports = function (html, once, set) {
  // 제목: 메뉴 이름과 같은 한국어로
  for (const [a, b] of [["'Optical Buttons'", "'광학 버튼'"], ["'PBR Materials'", "'3D 소재'"], ["'Buttons'", "'버튼'"], ["'Surface Effects'", "'표면 효과'"], ["'Glass','배경", "'유리 버튼','배경"], ["'Motion Studies'", "'웹 모션'"], ["'Game Effects'", "'게임 이펙트'"], ["'Lucide Icons'", "'아이콘'"], ["'Bookmarks'", "'저장한 소스'"], ["types[k][0]+' +'+n+' ↗'", "types[k][0]+' '+n"], ["'radial-gradient(circle at 23% 68%,#ff9f77 1%,transparent 32%),radial-gradient(circle at 65% 34%,#78ffe9,transparent 35%),linear-gradient(125deg,'+s.back+',#333568)'", "'repeating-linear-gradient(104deg,#e9e1d0 0 20px,'+s.back+' 20px 46px)'"]]) if (set().includes(a)) once(a, b, '제목 ' + b)
  once("<div class=cap>Source library</div>", "", '영문 라벨'); once("<div class=cap>Workspace</div>", "", '영문 라벨 2')
  once("(i>=46?'NEW · ':'')", "''", 'NEW 2')
  {const m = /\(\(isStyle\?i>=arr\.length-\d+:false\)\?'NEW · ':''\)\+/.exec(set()); if (!m) throw Error('NEW 표시'); once(m[0], "", 'NEW 1')}
  once("a[1]+'  ↗')", "a[1])", '화살표 1'); once("'4:5  ·  1:1  ·  9:16   ↗'", "'4:5 · 1:1 · 9:16'", '화살표 2'); once("a[0]+' ↗')", "a[0])", '화살표 3')
  once("box-shadow:0 0 22px #9e73ff7d,", "box-shadow:", '글로우 1'); once("box-shadow:0 0 20px #8769ff80,", "box-shadow:", '글로우 2')
  // 카드마다 견본 번호
  once("audio:'WAV · '+s.group,icon:'SVG'})[s.cat])", "audio:'WAV · '+s.group,icon:'SVG'})[s.cat]).dataset.code=codeOf(s)", '견본 번호')
  once("function card(grid,s){", "const codeMap=new Map();function codeOf(s){if(!codeMap.has(s.key)){const n={};for(const o of db){const c=o.cat;n[c]=(n[c]||0)+1;codeMap.set(o.key,({pbr:'M',button:'B',glass:'G',surface:'S',optic:'O',motion:'W',fx:'E',audio:'A',icon:'I'}[c]||'X')+' '+String(n[c]).padStart(3,'0'))}}return codeMap.get(s.key)||''}\nfunction card(grid,s){", '견본 번호 함수')
  // SNS 템플릿 8종
  once('svg{width:19px;height:19px;', 'svg:where(:not(.xFit *,.xMountBig *)){width:19px;height:19px;', '샘플 안 아이콘 크기'); once('button.on,.primary{background:', 'button.on:where(:not(.xFit *,.xMountBig *)),.primary{background:', '샘플 안 선택 버튼')
  html = set()
  const last = "'COLLECTED MOMENTS','#e9deca','#3c4730']"; let a = html.indexOf("const templates=[\n['편집숍 표지'"), b = html.indexOf(last, a) + last.length; if (a < 0 || b < 0) throw Error('템플릿 목록')
  html = html.slice(0, a) + `const SNSPIC=${require('fs').readFileSync(__dirname + '/baked/sns-pics.json', 'utf8')};let snsPics=null\nasync function loadSns(){if(!snsPics)snsPics=Promise.all(${PHOTOS.replace("'walnut'", "'dark_wood'")}.map(async(id,i)=>{let one=async u=>{let im=new Image;im.src=u;await im.decode();return im},q=SNSPIC[i];if(Array.isArray(q)){let a=await Promise.all(q.map(one));a[0].__set=a;return a[0]}let m=mats.find(x=>x.id===id);return one(q||(m||mats[0]).files[0])}));return snsPics}\nconst templates=` + TEMPLATES.slice(0, -1) + html.slice(b)
  a = html.indexOf("case 0:art(68,220,944,H-390)"); b = html.indexOf('default:__more22.post', a); if (a < 0 || b < 0) throw Error('템플릿 그리기')
  html = html.slice(0, a) + DRAW + html.slice(b)
  set(html)
  once("let k=(o.user?Math.max:Math.min)(w/img.width", "let k=(o.user||i<8?Math.max:Math.min)(w/img.width", '사진 채우기')
  once("await ready;if(k==='board')await boardReady;", "await ready;const shots=await loadSns();social.shots=shots;if(k==='board')await boardReady;", '템플릿 사진')
  once("font:100},j>7?__more22.pic(j):pics[j%pics.length],true)", "font:100},j>7?__more22.pic(j):shots[j%shots.length],true)", '템플릿 썸네일')
  once("img=photo||(i>7?__more22.pic(i):pics[i%pics.length]),art", "img=photo||(i>7?__more22.pic(i):social.shots?.[i]||pics[i%pics.length]),art", '템플릿 편집')
  // 웹 모션·스타일 도감의 견본 물건: 뷰어로 구운 도자기·의자·벽돌 아치 등 8형태 × 3소재
  {const f = __dirname + '/baked/objects-20.json', h = html = set(), a = h.indexOf('>', h.indexOf('<script id="room"')) + 1, b = h.indexOf('</script>', a); const o = JSON.parse(require('fs').readFileSync(f, 'utf8')); const old = JSON.parse(h.slice(a, b)); if (o.length !== old.length) throw Error('견본 물건 수'); set(h.slice(0, a) + JSON.stringify(o) + h.slice(b))
    // 웹 모션은 같은 그림을 artpack에서 따로 읽음
    const g = set(), c = g.indexOf('>', g.indexOf('<script id="artpack"')) + 1, e = g.indexOf('</script>', c); let hit = 0; const pack = JSON.parse(g.slice(c, e)).map(x => { const i = old.indexOf(x); if (i < 0) return x; hit++; return o[i] }); if (!hit) throw Error('artpack'); console.log('견본 물건 교체', hit + '/' + pack.length); set(g.slice(0, c) + JSON.stringify(pack) + g.slice(e))}
  once("names=[s.text,'ORBIT','LOOP','FOLD','PULSE','TRACE']", "names=[s.text,'GLAZE','GRAIN','KILN','JOINT','TRACE']", '모션 문구')
  // 색
  html = set()
  html = region(html, '<script id="controls"', '</script>')
  html = region(html, 'function makeControl(', 'const types={'); html = region(html, 'const skins=[', 'const moves=[')
  html = region(html, 'const reels=(', '\n</script>')
  set(html)
}
// 목록 데이터에 들어 있는 색(문자열을 조합해 만드는 값)은 실행할 때 옮김
module.exports.recolor = recolor
module.exports.runtime = `{const lin=${lin},lum=${lum},toHsl=${toHsl},toRgb=${toRgb},cache=new Map();${remap}
const KEEP=${KEEP};for(const s of new Set([...allSources,...db]))if(!['pbr','fx','icon','audio'].includes(s.cat)&&!KEEP.test(s.name+' '+s.group))for(const k in s)if(typeof s[k]==='string'&&/^#[0-9a-f]{6}$/i.test(s[k]))s[k]='#'+remap(s[k].slice(1))}`
