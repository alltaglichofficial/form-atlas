// node serve.js → http://localhost:5173 (개발용)
const http=require('http'),fs=require('fs'),path=require('path'),R=__dirname,S=path.join(R,'src')
const MIME={'.html':'text/html; charset=utf-8','.js':'text/javascript'}
http.createServer((q,r)=>{const u=decodeURIComponent(q.url.split('?')[0])
 // 썸네일 굽기용: 이 페이지에서만 src/baked/ 에 저장 가능
 if(q.method==='POST'&&/^\/baked\/[\w-]+\.json$/.test(u)&&q.headers.origin==='http://localhost:5173'){const w=fs.createWriteStream(path.join(S,u));q.pipe(w);w.on('finish',()=>r.end('ok'));return}
 const f=u==='/'?path.join(R,'dist/Atlas-HD.html'):path.join(S,u),m=MIME[path.extname(f)]
 if(!m||(u!=='/'&&!f.startsWith(S+path.sep))||!fs.existsSync(f)){r.writeHead(404);return r.end()}
 r.writeHead(200,{'content-type':m,'cache-control':'no-store'});fs.createReadStream(f).pipe(r)}).listen(5173,'127.0.0.1',()=>console.log('http://localhost:5173'))
