// 3D 카드 그림 미리 찍기 → src/baked/cards/<묶음>/<이름>.webp
// 사용: node serve.js 를 켜고  node src/bake-cards.js object            (없는 것만)
//                            node src/bake-cards.js object mug,chair   (고른 것만 다시)
//                            node src/bake-cards.js blendmodel         (블렌더 모델 보기의 카드)
// 모형·소재·조명을 바꾸면 해당 카드를 다시 찍고 build.js를 실행
const fs = require('fs'), path = require('path'), { chromium } = require('playwright')
const SIZE = { object: [560, 440], blendmodel: [560, 440], place: [560, 440], wear: [560, 500], light: [640, 400], scene: [640, 400], text3d: [640, 400], hdri: [640, 400], camera: [640, 400] }
const [kind, pick, part = '0/1'] = process.argv.slice(2), SITE = process.env.SITE || 'http://localhost:5174/web/', COPY = process.env.COPY // COPY: 굽는 동안 다시 빌드해도 되게 따로 둔 dist/web 사본
if (!SIZE[kind]) throw Error('묶음 이름: ' + Object.keys(SIZE).join(', '))
const dir = path.join(__dirname, 'baked/cards', kind); fs.mkdirSync(dir, { recursive: true })
;(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 900, height: 700 } }); p.setDefaultTimeout(0)
  if (COPY) await p.route('**/web/**', r => { const f = path.join(COPY, new URL(r.request().url()).pathname.replace(/^\/web\/?/, '') || 'index.html'); return fs.existsSync(f) ? r.fulfill({ path: f }) : r.abort() })
  await p.goto(SITE + '#/guide'); await p.waitForFunction(() => window.AtlasExtra?.bakeCard); await p.waitForTimeout(2500)
  const [m, n] = part.split('/').map(Number), all = kind === 'blendmodel' ? await p.evaluate(() => Object.keys(window.__blend)) : await p.evaluate(k => AtlasExtra.bakeList(k) || AtlasExtra.LIGHT_LIST.map(l => l.id), kind)
  const ids = (pick && pick !== '-' ? pick.split(',') : all).filter((_, i) => i % n === m).filter(i => (pick && pick !== '-') || !fs.existsSync(`${dir}/${i}.webp`)); let done = 0
  for (const id of ids) try { const u = await p.evaluate(([k, i, w, h]) => k === 'blendmodel' ? AtlasExtra.bakeCard('object', i, w, h, 1.5, 1) : AtlasExtra.bakeCard(k, i, w, h), [kind, id, ...SIZE[kind]]); fs.writeFileSync(`${dir}/${id}.webp`, Buffer.from(u.split(',')[1], 'base64')); if (++done % 10 === 0) console.log(kind, part, done + '/' + ids.length) } catch (e) { console.log('실패', id, e.message.slice(0, 160)) }
  console.log(kind, part, '끝', done + '/' + ids.length); await b.close()
})()
