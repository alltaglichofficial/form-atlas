// 웹 모션 견본 물건 굽기 → src/baked/motion/<묶음>/<번호>-<마감>.webp
// 사용: node serve.js 를 켜고  node src/bake-cuts.js [묶음,묶음|-] [물건 id,…|-] [몇째/몇]   (있는 그림은 건너뜀, id를 고르면 다시 구움)
const fs = require('fs'), path = require('path'), { chromium } = require('playwright'), SETS = require('./motion-sets.js')
const [sets = '-', pick = '-', part = '0/1'] = process.argv.slice(2), [m, n] = part.split('/').map(Number), COPY = process.env.COPY
;(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 900, height: 700 } }); p.setDefaultTimeout(0)
  if (COPY) await p.route('**/web/**', r => { const f = path.join(COPY, new URL(r.request().url()).pathname.replace(/^\/web\/?/, '') || 'index.html'); return fs.existsSync(f) ? r.fulfill({ path: f }) : r.abort() })
  await p.goto((process.env.SITE || 'http://localhost:5174/web/') + '#/guide'); await p.waitForFunction(() => window.AtlasExtra?.bakeCut); await p.waitForTimeout(2500)
  const jobs = []; for (const k in SETS) if (sets === '-' || sets.split(',').includes(k)) SETS[k].items.forEach((it, i) => { for (const f of [0, 1, 2]) jobs.push([k, i, f, it]) })
  for (const [k, i, f, it] of jobs.filter((_, j) => Math.floor(j / 3) % n === m)) {
    const dir = path.join(__dirname, 'baked/motion', k), out = `${dir}/${i}-${f}.webp`; if (pick === '-' ? fs.existsSync(out) : !pick.split(',').includes(it[0])) continue; fs.mkdirSync(dir, { recursive: true })
    try { const u = await p.evaluate(a => AtlasExtra.bakeCut(...a), [it[0], f ? 420 : 700, f, it[4] || 0, it[5] ?? null]); fs.writeFileSync(out, Buffer.from(u.split(',')[1], 'base64')) } catch (e) { console.log('실패', it[0], f, e.message.slice(0, 200)) }
  }
  console.log('끝', part); await b.close()
})()
