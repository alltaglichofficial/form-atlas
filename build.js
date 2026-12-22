// node build.js → dist/Atlas-HD.html
const fs=require('fs'),path=require('path'),os=require('os'),{execFileSync}=require('child_process'),R=__dirname,S=path.join(R,'src')
const MIME={webp:'image/webp',jpg:'image/jpeg',png:'image/png',mp3:'audio/mpeg',webm:'video/webm'}
// 1) assets/ 파일을 base.html에 다시 넣기
const base=fs.readFileSync(path.join(R,'source/base.html'),'latin1').replace(/@@asset:([a-z]+\/[\w-]+\.(\w+))@@/g,(_,f,e)=>'data:'+MIME[e]+';base64,'+fs.readFileSync(path.join(R,'assets',f)).toString('base64'))
const tmp=path.join(os.tmpdir(),'form-atlas-base-'+process.pid+'.html');fs.writeFileSync(tmp,base,'latin1')
try{
  // 2) 소재 코드 합치기
  const cut=f=>fs.readFileSync(path.join(S,f),'utf8').replace(/\nif\(typeof module.*\n/,'\n')
  const L=fs.readFileSync(path.join(S,'v18-pbr.js'),'utf8').split('LIST=`')[1].split('`')[0]
  fs.writeFileSync(path.join(S,'v19-pbr.js'),cut('pbr-core.js')+cut('pbr-list.js')+'const PBR_V18=`'+L+'`;\n'+fs.readFileSync(path.join(S,'v19-glue.tpl.js'),'utf8'))
  // 3) 기능 패치 적용
  const out=path.resolve(process.argv[2]||path.join(R,'dist/Atlas-HD.html'));fs.mkdirSync(path.dirname(out),{recursive:true})
  execFileSync('node',[path.join(S,'build-v12.js'),tmp,out],{stdio:'inherit'})
}finally{fs.unlinkSync(tmp)}
