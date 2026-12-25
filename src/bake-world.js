// 지구본에 쓰는 나라·지역·도시 자료를 한 파일로 묶음 → src/baked/world.bin (gzip)
// 자료: Natural Earth 1:10m (공개 도메인). https://github.com/nvkelso/natural-earth-vector 의 geojson 폴더
// 1) node src/bake-world.js prep <받은 폴더>            이름과 소속을 다듬어 a1.json 으로
//    한국의 시도 경계는 통계청 자료(자유 이용): southkorea/southkorea-maps 의 kostat/2018/json/skorea-provinces-2018-geo.json 을 kr.json 으로 저장
// 2) node src/bake-world.js join <받은 폴더>          mapshaper(npm i mapshaper)로 줄여 world.json 으로
// 3) node src/bake-world.js pack <받은 폴더>            world.bin 으로
// 지구본 겉그림(globe.webp)은 Natural Earth II 1:50m 음영 기복도(공개 도메인)를 4096×2048로 줄인 것
const fs=require('fs'),path=require('path'),zlib=require('zlib'),[,,step,dir]=process.argv,read=f=>JSON.parse(fs.readFileSync(path.join(dir,f),'utf8'))
const J={C:'ne_50m_admin_0_countries.json',R:'ne_10m_admin_1_states_provinces.json',P:'ne_10m_populated_places.json'}
const cs=read(J.C).features.map(f=>f.properties),iso=Object.fromEntries(cs.map(p=>[p.ADM0_A3,p.ISO_A2_EH]));iso.GIB='GI';iso.KOS='XK'
// 따로 이름이 없는 기지와 섬, 다툼이 있는 곳은 널리 인정되는 나라에 붙임
const TO={USG:'CUB',ESB:'CYP',WSB:'CYP',CYN:'CYP',KAB:'KAZ',SOL:'SOM',IOA:'AUS',CSI:'AUS'},DROP=new Set(['KAS','PGA','CLP','UMI'])
const FIX={강원도:'강원특별자치도',전라북도:'전북특별자치도',광주광역시:'전남광주통합특별시',전라남도:'전남광주통합특별시'}
const NAME={HK:'홍콩',MO:'마카오',PS:'팔레스타인',CD:'콩고민주공화국',CG:'콩고공화국',VA:'바티칸',AQ:'남극'},KO=new Intl.DisplayNames(['ko'],{type:'region'}),CONT={Asia:'아시아',Europe:'유럽',Africa:'아프리카','North America':'북아메리카','South America':'남아메리카',Oceania:'오세아니아',Antarctica:'남극'}
if(step==='prep'){
  const A=read(J.R),O=[];for(const f of A.features){const p=f.properties;let a=p.adm0_a3;if(DROP.has(a))continue;if(a==='RUS'&&(p.name==='Crimea'||p.name==='Sevastopol'))a='UKR';a=TO[a]||a;let n=p.name_ko||p.name||'',e=p.name||p.name_en||'';if(a==='KOR'){n=FIX[n]||n;if(n.startsWith('전남광주'))e='Jeonnam-Gwangju'}if(a==='MLT'){n='몰타';e='Malta'}f.properties={c:iso[a]||p.iso_a2,n,e};O.push(f)}
  A.features=O.filter(f=>f.properties.c!=='KR'&&f.properties.c!=='KP');const kp=O.filter(f=>f.properties.c==='KP'||f.properties.c==='KR');fs.writeFileSync(path.join(dir,'kp.json'),JSON.stringify({type:'FeatureCollection',features:kp}));const E={서울특별시:'Seoul',부산광역시:'Busan',대구광역시:'Daegu',인천광역시:'Incheon',대전광역시:'Daejeon',울산광역시:'Ulsan',세종특별자치시:'Sejong',경기도:'Gyeonggi',강원특별자치도:'Gangwon',충청북도:'North Chungcheong',충청남도:'South Chungcheong',전북특별자치도:'Jeonbuk',경상북도:'North Gyeongsang',경상남도:'South Gyeongsang',제주특별자치도:'Jeju',전남광주통합특별시:'Jeonnam-Gwangju'},kr=read('kr.json');for(const f of kr.features){const n=FIX[f.properties.name]||f.properties.name;f.properties={c:'KR',n,e:E[n]}}fs.writeFileSync(path.join(dir,'kr1.json'),JSON.stringify(kr));fs.writeFileSync(path.join(dir,'a1.json'),JSON.stringify(A));console.log('지역',O.length)
}else if(step==='join'){
  // 통계청 경계와 북한 땅 사이에 틈이 없게, 휴전선 띠를 북한에 붙인 뒤 남한만큼 잘라 냄
  const run=(...a)=>require('child_process').execFileSync('npx',['mapshaper',...a],{cwd:dir,stdio:['ignore','ignore','inherit'],env:{...process.env,NODE_OPTIONS:'--max-old-space-size=6000'}})
  run('kp.json','-filter','c=="KR"','-clip','bbox=126.66,37.7,128.4,38.7','-each','c="KP";n="";e=""','-o','band.json')
  run('kr1.json','-clean','-dissolve','fields=c,n,e','-simplify','interval=120','keep-shapes','-filter-islands','min-area=0.12km2','-clean','-o','kr2.json')
  run('kp.json','-filter','c=="KP"','-erase','kr2.json','-o','kp1.json');run('band.json','-erase','kr2.json','-o','band1.json')
  // 띠는 가장 가까운 북한 지역으로
  const K=JSON.parse(fs.readFileSync(path.join(dir,'kp1.json'))),B=JSON.parse(fs.readFileSync(path.join(dir,'band1.json'))),pts=f=>(f.geometry.type==='Polygon'?[f.geometry.coordinates]:f.geometry.coordinates).flat(2),N=K.features.map(f=>[f.properties,pts(f)])
  const bits=B.features.flatMap(f=>(f.geometry?.type==='Polygon'?[f.geometry.coordinates]:f.geometry?.coordinates||[]).map(c=>{const m=c[0].reduce((s,p)=>[s[0]+p[0]/c[0].length,s[1]+p[1]/c[0].length],[0,0]);let b=null,d=9;for(const[p,L]of N)for(const q of L){const e=Math.hypot(q[0]-m[0],q[1]-m[1]);if(e<d){d=e;b=p}}return{type:'Feature',properties:b,geometry:{type:'Polygon',coordinates:c}}}))
  K.features.push(...bits);fs.writeFileSync(path.join(dir,'kp2.json'),JSON.stringify(K))
  run('a1.json','-dissolve','fields=c,n,e','-clean','-simplify','variable','keep-shapes','interval=Math.max(200, Math.min(5000, Math.sqrt(this.area)*.02))','-filter-islands','min-area=1.5km2','-o','rest.json')
  run('-i','rest.json','kr2.json','kp2.json','combine-files','-merge-layers','force','-snap','interval=0.0004','-dissolve','fields=c,n,e','-clean','gap-fill-area=1km2','-o','world.json','format=topojson','quantization=360000')
}else{
  const t=read('world.json'),{scale:[sx,sy],translate:[tx,ty]}=t.transform,rad=Math.PI/180,abs=t.arcs.map(a=>{let x=0,y=0;return a.map(p=>[(x+=p[0])*sx+tx,(y+=p[1])*sy+ty])}),xyz=([l,b])=>[Math.cos(b*rad)*Math.cos(l*rad),Math.cos(b*rad)*Math.sin(l*rad),Math.sin(b*rad)],ang=(a,b)=>Math.acos(Math.min(1,Math.max(-1,a[0]*b[0]+a[1]*b[1]+a[2]*b[2])))/rad,unit=v=>{const l=Math.hypot(...v)||1;return v.map(q=>q/l)}
  const ring=R=>R.flatMap((i,k)=>{const a=i<0?[...abs[~i]].reverse():abs[i];return k?a.slice(1):a})
  // 덩어리마다 넓이·가운데·반지름. 가장 큰 덩어리에서 가까운 것부터 묶어 화면에 담을 범위를 정함
  const part=R=>{const P=ring(R),c=unit(P.reduce((s,p)=>xyz(p).map((v,i)=>v+s[i]),[0,0,0]));let a=0;for(let i=0;i<P.length-1;i++)a+=(P[i][0]-P[i+1][0])*(Math.sin(P[i][1]*rad)+Math.sin(P[i+1][1]*rad));let r=0;for(const p of P)r=Math.max(r,ang(c,xyz(p)));return{P,c,a:Math.abs(a),r}}
  const view=(L,k,least)=>{L=L.slice().sort((a,b)=>b.a-a.a);let{c,r}=L[0];const inn=[L[0]],out=L.slice(1).filter(q=>q.a>L[0].a*least);for(let go=1;go;){go=0;for(let i=0;i<out.length;i++){const q=out[i],d=ang(c,q.c);if(d<Math.max(r*k,.05)+q.r*.3){inn.push(q);out.splice(i--,1);go=1;const w=inn.reduce((s,q)=>s+q.a**.5,0);c=unit(inn.reduce((s,q)=>s.map((v,j)=>v+q.c[j]*q.a**.5/w),[0,0,0]));r=Math.max(...inn.map(q=>ang(c,q.c)+q.r))}}}
    r=0;for(const q of inn)for(const p of q.P)r=Math.max(r,ang(c,xyz(p)));return[+(Math.atan2(c[1],c[0])/rad).toFixed(3),+(Math.asin(c[2])/rad).toFixed(3),+r.toFixed(3)]}
  const G=Object.values(t.objects)[0].geometries.filter(g=>g.arcs),C={},R=[];for(const g of G){const{c,n,e}=g.properties,polys=g.type==='Polygon'?[g.arcs]:g.arcs,L=polys.map(p=>part(p[0])),k=C[c]||=(({i:Object.keys(C).length,L:[]}));L.forEach((q,i)=>q.arcs=polys[i].flat().map(a=>a<0?~a:a));k.L.push(...L);R.push([k.i,n,e===n?'':e,...view(L,1.3,.06),polys.flat()])}
  // 맞닿은 지역은 한 땅덩이로 합쳐서 나라의 본토를 찾음
  const land=L=>{const own=new Map(),up=L.map((_,i)=>i),root=i=>{while(up[i]!==i)i=up[i]=up[up[i]];return i};L.forEach((q,i)=>q.arcs.forEach(a=>{if(own.has(a))up[root(i)]=root(own.get(a));else own.set(a,i)}));const M=new Map();L.forEach((q,i)=>{const k=root(i);if(!M.has(k))M.set(k,[]);M.get(k).push(q)});return[...M.values()].map(Q=>{const a=Q.reduce((s,q)=>s+q.a,0),c=unit(Q.reduce((s,q)=>s.map((v,j)=>v+q.c[j]*q.a),[0,0,0]));return{a,c,P:Q.flatMap(q=>q.P),r:Math.max(...Q.map(q=>ang(c,q.c)+q.r))}})}
  const K=Object.entries(C).map(([c,k])=>{const p=cs.find(p=>iso[p.ADM0_A3]===c);return[c,NAME[c]||KO.of(c),p?.NAME_EN||p?.NAME||new Intl.DisplayNames(['en'],{type:'region'}).of(c),CONT[p?.CONTINENT]||({GI:'유럽'})[c]||'섬과 바다',...view(land(k.L),1.3,.004)]})
  // 도시: 경도·위도(0.001도), 이름, 영문, 나타날 확대 단계, 수도
  const inside=(x,y,R)=>{let s=0;for(const r of R[6]){const P=ring(r);for(let i=0,j=P.length-1;i<P.length;j=i++)if((P[i][1]>y)!==(P[j][1]>y)&&x<(P[j][0]-P[i][0])*(y-P[i][1])/(P[j][1]-P[i][1])+P[i][0])s^=1}return s}
  const seen=new Set(),P=read(J.P).features.map(f=>f.properties).filter(p=>p.ISO_A2!=='KR').map(p=>{const x=p.LONGITUDE,y=p.LATITUDE,v=xyz([x,y]),near=R.map((r,i)=>[ang(v,xyz([r[3],r[4]]))-r[5],i]).filter(q=>q[0]<.3).sort((a,b)=>a[0]-b[0]).map(q=>q[1]);let r=near.find(i=>inside(x,y,R[i]));if(r===undefined)r=near[0]??-1;const n=(p.NAME_KO||p.NAME).replace(/\s*\(.*\)/,''),k=n+Math.round(x*8)+'/'+Math.round(y*8);if(seen.has(k))return null;seen.add(k);return[Math.round(x*1000),Math.round(y*1000),n,p.NAMEASCII===n?'':p.NAMEASCII,Math.round(p.MIN_ZOOM*10),r,/Admin-0 capital/.test(p.FEATURECLA)?1:0]}).filter(Boolean).sort((a,b)=>a[4]-b[4])
  const KR=R.map((r,i)=>[r,i]).filter(([r])=>K[r[0]][0]==='KR'),short={경기:'경기',강원:'강원',경북:'경상북',경남:'경상남',충북:'충청북',충남:'충청남',전북:'전북',전남광주:'전남광주',서울:'서울',부산:'부산',인천:'인천',대구:'대구',대전:'대전',울산:'울산',세종:'세종',제주:'제주'},S=Object.fromEntries(Object.entries(short).map(([k,v])=>[k,KR.find(([r])=>r[1].startsWith(v))[1]]))
  const b=[],put=v=>{v=v<0?-v*2-1:v*2;while(v>127){b.push(v%128+128);v=Math.floor(v/128)}b.push(v)};for(const a of t.arcs){put(a.length);for(const p of a){put(p[0]);put(p[1])}}
  const h=Buffer.from(JSON.stringify({t:[sx,sy,tx,ty],n:t.arcs.length,C:K,R,P,S})),l=Buffer.alloc(4);l.writeUInt32LE(h.length);const z=zlib.gzipSync(Buffer.concat([l,h,Buffer.from(b)]),{level:9});fs.writeFileSync(__dirname+'/baked/world.bin',z);console.log('나라',K.length,'지역',R.length,'도시',P.length,'점',abs.reduce((s,a)=>s+a.length,0),(z.length/1024).toFixed(0)+'KB');for(const c of['KR','US','JP','FR','ID','RU','NZ','FJ'])console.log(JSON.stringify(K.find(k=>k[0]===c)));console.log(R.filter(r=>/서울|인천|^도쿄|제주|알래스카|경상북/.test(r[1])).map(r=>r.slice(1,6).join()).join(' / '),S)
}
