// node serve.js → http://localhost:5174 완성본, /web/ 웹용 (개발용)
const http=require('http'),fs=require('fs'),path=require('path'),R=__dirname,S=path.join(R,'src'),W=path.join(R,'dist'),PORT=5174
const MIME={'.html':'text/html; charset=utf-8','.js':'text/javascript','.webp':'image/webp','.jpg':'image/jpeg','.png':'image/png','.mp3':'audio/mpeg','.webm':'video/webm','.woff2':'font/woff2','.bin':'application/octet-stream'}
http.createServer((q,r)=>{let u;try{u=decodeURIComponent(q.url.split('?')[0])}catch{r.writeHead(400);return r.end()}
 // 썸네일 굽기용: 이 페이지에서만 src/baked/ 에 저장 가능
 if(q.method==='POST'&&/^\/baked\/[\w-]+\.json$/.test(u)&&q.headers.origin==='http://localhost:'+PORT){const w=fs.createWriteStream(path.join(S,u));q.pipe(w);w.on('finish',()=>r.end('ok'));return}
 const web=u.startsWith('/web/'),root=web||u==='/'?W:S
 const f=path.join(root,u==='/'?'Atlas-HD.html':u==='/web/'?'web/index.html':u),m=MIME[path.extname(f)]
 if(!m||!f.startsWith(root+path.sep)||!fs.existsSync(f)){r.writeHead(404);return r.end()}
 const size=fs.statSync(f).size,g=/^bytes=(\d+)-(\d*)$/.exec(q.headers.range||''),h={'content-type':m,'cache-control':'no-store','accept-ranges':'bytes'}
 if(g){const a=+g[1],b=Math.min(g[2]?+g[2]:size-1,size-1);if(a>b){r.writeHead(416);return r.end()}r.writeHead(206,{...h,'content-range':`bytes ${a}-${b}/${size}`,'content-length':b-a+1});return fs.createReadStream(f,{start:a,end:b}).pipe(r)}
 r.writeHead(200,{...h,'content-length':size});fs.createReadStream(f).pipe(r)}).listen(PORT,'127.0.0.1',()=>console.log('http://localhost:'+PORT))
