// 사물 모델을 재질·카메라와 함께 Blender로 넘길 파일로 저장
// 사용: node serve.js 를 켜고  node src/blender/glb.js <폴더> object id,id   → <폴더>/<id>.glb, <id>.json
const fs = require('fs'), path = require('path'), { chromium } = require('playwright')
const [dir, kind, pick] = process.argv.slice(2), SITE = process.env.SITE || 'http://localhost:5174/web/', COPY = process.env.COPY; // COPY: 뽑는 동안 다시 빌드해도 되게 따로 둔 dist/web 사본
 fs.mkdirSync(dir, { recursive: true })
;(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 900, height: 700 } }); p.setDefaultTimeout(0)
  if (COPY) await p.route('**/web/**', r => { const f = path.join(COPY, new URL(r.request().url()).pathname.replace(/^\/web\/?/, '') || 'index.html'); return fs.existsSync(f) ? r.fulfill({ path: f }) : r.abort() })
  await p.goto(SITE + '#/guide'); await p.waitForFunction(() => window.AtlasExtra?.bakeCard)
  if (process.env.EXTRA) await p.addScriptTag({ path: process.env.EXTRA }); await p.waitForTimeout(1500)
  for (const id of pick.split(',')) try {
    if (fs.existsSync(`${dir}/${id}.json`)) continue
    const n = await p.evaluate(async ([k, i, plain]) => { const r = await AtlasExtra.bakeGlb(k, i, 1120 / 880, plain); window._g = r.glb; delete r.glb; return [JSON.stringify(r), window._g.length] }, [kind, id, !!process.env.PLAIN]), P = []
    for (let i = 0; i < n[1]; i += 48e6) P.push(Buffer.from(await p.evaluate(([a, b]) => window._g.slice(a, b), [i, i + 48e6]), 'base64'))
    fs.writeFileSync(`${dir}/${id}.glb`, Buffer.concat(P)); fs.writeFileSync(`${dir}/${id}.json`, n[0])
  } catch (e) { console.log('실패', id, e.message.slice(0, 200)) }
  await b.close()
})()
