// 개발용: 실제 뷰어로 소재 구체를 렌더 (숨은 창에서도 동작하도록 메시지 기반 타이머 사용)
{const mc=new MessageChannel;let q=[];const tick=()=>mc.port2.postMessage(0);mc.port1.onmessage=()=>{const n=performance.now(),a=q;q=[];for(const j of a)j[0]<=n?j[1](n):q.push(j);if(q.length)tick()}
window.later=(f,ms)=>{q.push([performance.now()+ms,f]);if(q.length===1)tick()};window.requestAnimationFrame=f=>{later(f,8);return 1};window.zz=ms=>new Promise(r=>later(r,ms))}
let opened;{const o=pbr.open;pbr.open=s=>opened=o.call(pbr,s)}
// 카드와 같은 4:3으로 저장 (그림자·무늬판이 옆에서 잘리지 않음). 미리보기 창(#view)도 4:3으로 맞춰 두고 실행
window.shot=async(s,W=512)=>{opened=0;openItem(s);await opened;const c=document.getElementById("canvas");await zz(s.liquid?700:s.fur?160:70)
 const H=W*3/4,o=document.createElement('canvas');o.width=W;o.height=H;const k=Math.min(c.width/4,c.height/3)*.98,g=o.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(c,c.width/2-k*2,c.height/2-k*1.5,k*4,k*3,0,0,W,H);return o.toDataURL('image/webp',.86)}
window.sheet2=(items,cols)=>{document.querySelectorAll('.cs').forEach(e=>e.remove());const o=document.createElement('div');o.className='cs';o.style.cssText=`position:fixed;inset:0;background:#222;display:grid;grid-template-columns:repeat(${cols},1fr);align-content:start;gap:2px;z-index:99999;color:#fff;font:11px sans-serif;overflow:auto`;document.body.append(o);for(const [n,u] of items){const d=document.createElement('div');d.innerHTML='<img style="width:100%;display:block"><div style="white-space:nowrap;overflow:hidden"></div>';d.firstChild.src=u;d.lastChild.textContent=n;o.append(d)}}
window.RES={};window.BST={n:0,of:0,err:[]}
window.bake=async list=>{BST={n:0,of:list.length,err:[],t:performance.now()};for(const s of list){try{RES[s.id]=await shot(s)}catch(e){BST.err.push(s.name+': '+e.message)}BST.n++}BST.sec=(performance.now()-BST.t)/1000}
// 맵 생성은 워커 3개, 메인 스레드는 렌더만
window.bakeP=async(list,N=512)=>{const st=window.BST={n:0,of:list.length,err:[],stop:false},t0=performance.now(),src=await(await fetch('/pbr-core.js?'+Date.now())).text()
 const code=src+`;const co=pbrCore();onmessage=async e=>{const {k,s,n}=e.data;try{const r=co.gen(s,n),out=[];for(const d of [r.color,r.normal,r.rough]){const c=new OffscreenCanvas(n,n);c.getContext('2d').putImageData(new ImageData(d,n,n),0,0);out.push(await c.convertToBlob({type:'image/webp',quality:.95}))}postMessage({k,out})}catch(x){postMessage({k,err:x.message})}}`
 const url=URL.createObjectURL(new Blob([code])),got=[],wait=[];let next=0
 const ws=[0,1,2].map(()=>{const w=new Worker(url);const give=()=>{if(next<list.length&&!st.stop){const k=next++,s=list[k];if(!s.v18){got[k]={keep:1};wait[k]?.();return give()}w.postMessage({k,n:N,s:{hex:s.hex,hex2:s.hex2,hex3:s.hex3,pattern:s.pattern,metal:s.metal,q:s.q}})}};w.onmessage=e=>{got[e.data.k]=e.data;wait[e.data.k]?.();give()};give();return w})
 for(let k=0;k<list.length&&!st.stop;k++){if(!got[k])await new Promise(r=>wait[k]=r);const s=list[k],g=got[k];got[k]=1;try{if(g.keep){RES[s.id]=await shot(s);st.n++;continue}if(g.err)throw Error(g.err);const u=g.out.map(b=>URL.createObjectURL(b)),old=s.files;s.files=u;RES[s.id]=await shot(s);if(old)s.files=old;else delete s.files;setTimeout(()=>u.forEach(URL.revokeObjectURL),3000)}catch(e){st.err.push(s.name+': '+e.message)}st.n++}
 ws.forEach(w=>w.terminate());st.sec=(performance.now()-t0)/1000}
window.swapCore=async()=>{(0,eval)(await(await fetch('/pbr-core.js?'+Date.now())).text()+';window.pbrCore=pbrCore');__pbr19.core=pbrCore()}
window.show=(a,b,cols)=>sheet2(mats.filter(s=>s.v18).slice(a,b).filter(s=>RES[s.id]).map(s=>[mats.indexOf(s)+' '+s.name,RES[s.id]]),cols)
