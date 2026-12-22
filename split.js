// 단일 HTML → 코드(source/base.html) + 실제 파일(assets/). 처음 한 번만 사용
const fs=require('fs'),path=require('path'),crypto=require('crypto')
const [input]=process.argv.slice(2),R=__dirname,EXT={'image/webp':'webp','image/jpeg':'jpg','image/png':'png','audio/mpeg':'mp3','video/webm':'webm'}
const seen=new Map();let n=0
const out=fs.readFileSync(input,'latin1').replace(/data:([a-z]+\/[a-z0-9.+-]+);base64,([A-Za-z0-9+\/=]+)/gi,(all,mime,b64)=>{
  const buf=Buffer.from(b64,'base64');if(!EXT[mime]||buf.toString('base64')!==b64)return all
  const id=crypto.createHash('sha1').update(buf).digest('hex').slice(0,12),f=mime.split('/')[0]+'/'+id+'.'+EXT[mime]
  if(!seen.has(f)){fs.mkdirSync(path.join(R,'assets',path.dirname(f)),{recursive:true});fs.writeFileSync(path.join(R,'assets',f),buf);seen.set(f,1)}
  n++;return '@@asset:'+f+'@@'})
fs.mkdirSync(path.join(R,'source'),{recursive:true});fs.writeFileSync(path.join(R,'source/base.html'),out,'latin1');console.log('참조',n,'파일',seen.size)
