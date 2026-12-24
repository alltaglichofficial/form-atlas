/* 릴스 장면: 칸마다 다른 사진을 넣고, 화면에 보이면 한 번 재생해 변형별 차이가 드러나게 함 */
const __scenePics=window.__scenePics=(()=>{
 const SET=[['coast','노을 바다'],['dune','모래 언덕'],['pool','수영장'],['wall','거실 벽'],['tulip','튤립'],['coffee','아침 커피'],['dusk','새벽 능선'],['cat','창가 고양이'],['citrus','여름 과일'],['magpie','까치'],['plants','창가 화분'],['fox','눈밭 여우']]
 let D=null
 return o=>{try{D??=JSON.parse(document.getElementById('shotData').textContent)}catch{D={}}
  const at=(o.j*5+o.id.charCodeAt(2)*7+o.id.charCodeAt(1)*3)%SET.length,L=[0,1,2,3,4].map(i=>SET[(at+i)%SET.length]).filter(a=>D[a[0]]);return {pics:L.map(a=>D[a[0]]),pt:L.map(a=>a[1])}}
})();
{const base=live
live=function(root,o){
 if(o&&o.id)Object.assign(o,__scenePics(o));const r=base(root,o),host=root.host
 if(o&&o.id&&host?.closest?.('.cCard')&&host.demo&&o.motion!==false){const io=new IntersectionObserver(es=>{if(!es.some(e=>e.isIntersecting))return;io.disconnect();setTimeout(()=>{if(host.isConnected&&!host._played){host._played=1;try{host.demo()}catch{}}},400+(o.j||0)*140)},{threshold:.4});io.observe(host)}
 return r}
live.toString=()=>base.toString() // 내보내는 코드에는 원래 함수만
}
