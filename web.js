// 웹용 버전: 완성본 HTML에서 이미지·영상·소리를 파일로 빼서 필요할 때만 불러오게 함
// 사용: node build.js && node web.js <사이트 주소>   → dist/web/
const fs=require('fs'),path=require('path'),crypto=require('crypto'),R=__dirname
const base=(process.argv[2]||'http://localhost:5174/web').replace(/\/$/,''),out=path.join(R,'dist/web')
const EXT={'font/woff2':'woff2','image/webp':'webp','image/jpeg':'jpg','image/png':'png','audio/mpeg':'mp3','video/webm':'webm','application/x-atlas':'bin'}
let html=fs.readFileSync(path.join(R,'dist/Atlas-HD.html'),'latin1')
function once(a,b){a=Buffer.from(a).toString('latin1');b=Buffer.from(b).toString('latin1');if(html.split(a).length!==2)throw Error('위치 확인 필요: '+a);html=html.replace(a,()=>b)}
// 파일 주소도 바이트로 읽기 (맵 저장, 소재 ZIP, 소리 저장)
once("decode=x=>Uint8Array.from(atob(x.split(',')[1]),v=>v.charCodeAt(0))",
 "decode=x=>{if(x.startsWith('data:'))return Uint8Array.from(atob(x.split(',')[1]),v=>v.charCodeAt(0));const q=new XMLHttpRequest();q.open('GET',x,false);q.overrideMimeType('text/plain; charset=x-user-defined');q.send();if(q.status!==200)throw Error('파일을 불러오지 못했어요');return Uint8Array.from(q.responseText,v=>v.charCodeAt(0)&255)}")
// 내려받는 HTML·코드에는 파일을 다시 넣어 인터넷 없이도 열리게
once("function dl(b,name){","function dl(b,name){if(typeof b==='string')b=webInline(b);")
once("function dl(b,name)",`function webInline(t){const M={webp:'image/webp',jpg:'image/jpeg',png:'image/png',mp3:'audio/mpeg',webm:'video/webm',woff2:'font/woff2'};return t.split(${JSON.stringify(base+'/assets/')}).map((p,i)=>{const m=i&&/^[0-9a-f]{12}\\.(\\w+)/.exec(p);if(!m)return p;const u=decode(${JSON.stringify(base+'/assets/')}+m[0]);let s='';for(let k=0;k<u.length;k+=32768)s+=String.fromCharCode.apply(null,u.subarray(k,k+32768));return 'data:'+M[m[1]]+';base64,'+btoa(s)+p.slice(m[0].length)}).join('')}
function dl(b,name)`)
fs.rmSync(out,{recursive:true,force:true});fs.mkdirSync(path.join(out,'assets'),{recursive:true})
const seen=new Set();let bytes=0
html=html.replace(/data:([a-z]+\/[a-z0-9.+-]+);base64,([A-Za-z0-9+\/=]+)/gi,(all,mime,b64)=>{
  if(!EXT[mime]||b64.length<2000)return all
  const buf=Buffer.from(b64,'base64'),f=crypto.createHash('sha1').update(buf).digest('hex').slice(0,12)+'.'+EXT[mime]
  if(!seen.has(f)){fs.writeFileSync(path.join(out,'assets',f),buf);seen.add(f);bytes+=buf.length}
  return base+'/assets/'+f})
fs.writeFileSync(path.join(out,'index.html'),html,'latin1')
console.log('웹용 HTML',(html.length/1048576).toFixed(1)+'MB, 파일',seen.size+'개',(bytes/1048576).toFixed(0)+'MB')
