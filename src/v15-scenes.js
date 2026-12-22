// ───────── v15: 품질이 낮던 웹 모션 장면 15개를 새로 그림 ─────────
// 같은 콘셉트를 유지하되 가는 선·작은 점 대신 큰 형태, 입체 공, 굵은 타이포로 다시 그립니다.
(()=>{
const TAU=Math.PI*2,cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),eo=u=>1-Math.pow(1-u,3),eio=u=>u<.5?4*u*u*u:1-Math.pow(-2*u+2,3)/2
const spring=u=>u<=0?0:u>=1?1:1-Math.exp(-7*u)*Math.cos(11*u)
const C={paper:'#f4efe7',peach:'#ffd6bf',lav:'#e2ddff',sky:'#c9dbff',lime:'#eef39a',mint:'#cff3e3',ink:'#17182b',blue:'#3557ff',orange:'#ff6a2b',purple:'#7a5cff',green:'#1fbf86',yellow:'#ffc930',pink:'#ff6fae',red:'#ff4b3e'}
const PAL=[C.blue,C.orange,C.purple,C.green,C.pink,C.yellow]
function mix(h,t,a){const p=x=>parseInt(x,16),r=[p(h.slice(1,3)),p(h.slice(3,5)),p(h.slice(5,7))],q=[p(t.slice(1,3)),p(t.slice(3,5)),p(t.slice(5,7))];return'#'+r.map((v,i)=>Math.round(v+(q[i]-v)*a).toString(16).padStart(2,'0')).join('')}
function ball(g,x,y,r,c,shadowY){
 if(shadowY!=null){g.save();g.globalAlpha=.18*cl(1-(shadowY-y-r)/260);g.fillStyle=C.ink;g.beginPath();g.ellipse(x,shadowY,r*.95,r*.22,0,0,TAU);g.fill();g.restore()}
 const gr=g.createRadialGradient(x-r*.38,y-r*.42,r*.08,x,y,r*1.05);gr.addColorStop(0,mix(c,'#ffffff',.55));gr.addColorStop(.45,c);gr.addColorStop(1,mix(c,'#0b0c1c',.38))
 g.fillStyle=gr;g.beginPath();g.arc(x,y,r,0,TAU);g.fill()
 g.fillStyle='rgba(255,255,255,.75)';g.beginPath();g.ellipse(x-r*.36,y-r*.46,r*.24,r*.14,-.6,0,TAU);g.fill()}
function rr(g,x,y,w,h,r,fill,stroke,lw){g.beginPath();g.roundRect(x,y,w,h,r);if(fill){g.fillStyle=fill;g.fill()}if(stroke){g.lineWidth=lw||3;g.strokeStyle=stroke;g.stroke()}}
function card(g,x,y,w,h,r=26,fill='#fff'){g.save();g.shadowColor='rgba(23,24,43,.16)';g.shadowBlur=34;g.shadowOffsetY=14;rr(g,x,y,w,h,r,fill);g.restore()}
function txt(g,s,x,y,size,col=C.ink,align='center',w=900){g.font=w+' '+size+'px "Arial Black",Arial,sans-serif';g.textAlign=align;g.textBaseline='middle';g.fillStyle=col;g.fillText(s,x,y)}
function bg(g,c){g.fillStyle=c;g.fillRect(0,0,800,500);const v=g.createRadialGradient(400,230,80,400,250,560);v.addColorStop(0,'rgba(255,255,255,.35)');v.addColorStop(1,'rgba(0,0,0,.06)');g.fillStyle=v;g.fillRect(0,0,800,500)}
const sim=p=>({x:400+230*Math.sin(p*TAU),y:250+110*Math.sin(p*TAU*2)})
const P=(p,point,lag=0)=>point&&!lag?point:sim(p-lag)

const S={
'시간축 연표'(g,p){bg(g,C.paper);const years=['2018','2019','2020','2021','2022','2023'],k=p*6,i=Math.min(5,Math.floor(k)),f=k-i,m=i+eio(cl(f*2.4)),x=110+116*m,pop=spring(cl(f*2.4))
 txt(g,'OUR STORY',70,58,18,mix(C.ink,'#ffffff',.45),'left',800)
 rr(g,110,352,580,14,7,'#e2dacd');rr(g,110,352,x-110,14,7,C.ink)
 years.forEach((y,j)=>{const on=j<=m+.01;g.beginPath();g.arc(110+116*j,359,on?13:11,0,TAU);g.fillStyle=on?C.ink:'#fff';g.fill();g.lineWidth=4;g.strokeStyle=C.ink;g.stroke();txt(g,y,110+116*j,404,19,on?C.ink:'#a39d93','center',800)})
 g.save();g.translate(x,300);g.scale(.7+.3*pop,.7+.3*pop);g.translate(-x,-300);card(g,x-130,118,260,168);txt(g,years[i],x-28,176,54);txt(g,['시작','첫 출시','100만 사용자','해외 진출','새 브랜드','다음 장'][i],x-28,234,19,'#6b6660','center',800);ball(g,x+78,190,40,PAL[i]);g.restore()
 g.beginPath();g.moveTo(x-14,290);g.lineTo(x,312);g.lineTo(x+14,290);g.fillStyle='#fff';g.fill()},
'스크롤 지도'(g,p){bg(g,'#dce8d3');const off=p*260
 g.save();for(let r=-1;r<6;r++)for(let c=0;c<7;c++){const y=r*120-off%120+20,x=c*122-30+(r%2)*40;rr(g,x,y,98,92,18,'#f6f1e6')}g.restore()
 const pts=[[120,520],[180,380],[330,330],[380,200],[560,170],[620,40],[700,-80]].map(([x,y])=>[x,y-off+60]),seg=[];let L=0;for(let j=1;j<pts.length;j++){const d=Math.hypot(pts[j][0]-pts[j-1][0],pts[j][1]-pts[j-1][1]);seg.push(d);L+=d}
 const reach=L*(.25+.6*eio(cl(p*1.1)))
 g.lineCap='round';g.lineJoin='round';g.beginPath();g.moveTo(...pts[0]);pts.slice(1).forEach(q=>g.lineTo(...q));g.lineWidth=26;g.strokeStyle='rgba(23,24,43,.12)';g.stroke()
 g.setLineDash([reach,99999]);g.lineWidth=18;g.strokeStyle=C.blue;g.stroke();g.setLineDash([2,20]);g.lineWidth=5;g.strokeStyle='#fff';g.stroke();g.setLineDash([])
 let acc=0,head=pts[0];for(let j=0;j<seg.length;j++){if(acc+seg[j]>=reach){const u=(reach-acc)/seg[j];head=[pts[j][0]+(pts[j+1][0]-pts[j][0])*u,pts[j][1]+(pts[j+1][1]-pts[j][1])*u];break}acc+=seg[j]}
 [pts[1],pts[3],pts[5]].forEach((q,j)=>{const drop=spring(cl((reach-[seg[0],seg[0]+seg[1]+seg[2],L-seg[5]][j])/120));if(drop<=0)return;const y=q[1]-60*(1-drop);g.beginPath();g.arc(q[0],y-34,22,Math.PI*.82,Math.PI*.18);g.lineTo(q[0],y);g.closePath();g.fillStyle=[C.red,C.orange,C.purple][j];g.fill();g.beginPath();g.arc(q[0],y-34,9,0,TAU);g.fillStyle='#fff';g.fill()})
 ball(g,head[0],head[1],20,C.blue);g.beginPath();g.arc(head[0],head[1],30+6*Math.sin(p*40),0,TAU);g.lineWidth=4;g.strokeStyle='rgba(53,87,255,.35)';g.stroke()
 card(g,560,26,210,74,22);txt(g,(reach/L*4.8).toFixed(1)+' km',665,56,30);txt(g,'남은 거리 '+(4.8-reach/L*4.8).toFixed(1)+' km',665,84,14,'#7b776f','center',700)},
'코트 선 그리기'(g,p){bg(g,C.paper);g.save();g.translate(400,262);g.transform(1,0,-.18,1,0,0)
 rr(g,-300,-170,600,340,28,'#ff8550');rr(g,-280,-150,560,300,10,'#f1743d')
 const lines=[[-260,-130,260,-130],[260,-130,260,130],[260,130,-260,130],[-260,130,-260,-130],[0,-130,0,130],[-260,-70,-120,-70],[-120,-70,-120,70],[-120,70,-260,70],[260,-70,120,-70],[120,-70,120,70],[120,70,260,70]]
 const prog=eio(cl(p*1.6))*lines.length;g.lineCap='round';g.strokeStyle='#fff';g.lineWidth=7
 lines.forEach((l,j)=>{const u=cl(prog-j);if(u<=0)return;g.beginPath();g.moveTo(l[0],l[1]);g.lineTo(l[0]+(l[2]-l[0])*u,l[1]+(l[3]-l[1])*u);g.stroke()})
 g.fillStyle='rgba(23,24,43,.25)';g.fillRect(-4,-150,8,300);g.restore()
 const b=cl((p-.45)/.5),bx=180+440*b,by=300-170*Math.abs(Math.sin(b*Math.PI*3))*(1-b*.4);if(b>0&&b<1)ball(g,bx,by,22,'#d9f04a',318)
 txt(g,'COURT',110,60,30,C.ink,'left');txt(g,'라인이 그려지면 공이 튀어요',110,92,15,'#7b776f','left',700)},
'원근 통로'(g,p){bg(g,C.sky);g.save();g.translate(400,250);const N=10
 for(let j=N;j>=0;j--){const z=((j-p*2)%N+N)%N+.6,s=1/(z*.32),w=520*s,h=330*s;if(w>1400)continue;g.globalAlpha=cl(1.6-z/N*1.4);rr(g,-w/2,-h/2,w,h,40*s,null,[C.blue,C.orange,C.purple,'#ffffff'][(j+Math.floor(p*2*N))%4],Math.max(2,14*s))}
 g.globalAlpha=1;const pul=1+.08*Math.sin(p*TAU*4);g.scale(pul,pul);txt(g,'GO',0,4,96,C.ink);g.restore()},
'무한 복도 줌'(g,p){bg(g,C.paper);g.save();g.translate(400,250);const z=Math.pow(2,p*3)
 for(let j=9;j>=-2;j--){const s=Math.pow(2,j)/z*70;if(s>1500||s<3)continue;g.fillStyle=PAL[((j%6)+6)%6];g.globalAlpha=.95;rr(g,-s,-s*.66,s*2,s*1.32,s*.22,mix(PAL[((j%6)+6)%6],'#ffffff',.25))}
 g.globalAlpha=1;g.rotate(p*TAU);ball(g,0,0,34,C.ink);g.restore()},
'자력 버튼'(g,p,pt){bg(g,C.sky);const q=P(p,pt),dx=q.x-400,dy=q.y-250,d=Math.hypot(dx,dy),pull=d<300?(1-d/300):0,ox=dx*.28*pull,oy=dy*.28*pull
 for(let j=0;j<4;j++){const r=(80+j*46+((p*180)%46));g.beginPath();g.ellipse(400,250,r*1.6,r,0,0,TAU);g.lineWidth=3;g.strokeStyle=`rgba(23,24,43,${.1*(1-j/4)+.12*pull})`;g.setLineDash([10,12]);g.stroke()}g.setLineDash([])
 g.save();g.translate(400+ox,250+oy);g.rotate(dx*.0006*pull);card(g,-140,-52,280,104,52,C.ink);txt(g,'FOLD',-8,2,40,'#fff');ball(g,92,0,22,C.orange);g.restore()
 ball(g,q.x,q.y,16,C.orange);g.beginPath();g.arc(q.x,q.y,26,0,TAU);g.lineWidth=3;g.strokeStyle='rgba(255,106,43,.4)';g.stroke()},
'중력 잔상'(g,p){bg(g,'#ebe7f6');g.fillStyle='rgba(23,24,43,.08)';g.fillRect(0,420,800,80)
 const pos=t=>{t=((t%1)+1)%1;const b=Math.abs(Math.cos(t*Math.PI*2.5))*(1-t*.55);return 420-28-300*b}
 ;[[220,0,C.blue],[400,.18,C.orange],[580,.36,C.purple]].forEach(([x,o,c])=>{for(let j=7;j>=1;j--){const y=pos(p+o-j*.018);g.globalAlpha=.09*(8-j);ball(g,x,y,28,c)}g.globalAlpha=1;const y=pos(p+o),hit=cl(1-(392-y)/24),sq=1-.28*hit;g.save();g.translate(x,y+28*(1-sq));g.scale(1+.25*hit,sq);ball(g,0,0,28,c);g.restore();g.globalAlpha=.2*(1-(392-y)/300);g.fillStyle=C.ink;g.beginPath();g.ellipse(x,424,30,7,0,0,TAU);g.fill();g.globalAlpha=1})},
'물결 발자국'(g,p,pt){bg(g,C.peach)
 for(let k=7;k>=0;k--){const t0=p-k*.07,q=sim(t0),age=k*.07/.56;if(age>1)continue;const c=PAL[(Math.floor(t0*20)%6+6)%6]
  for(let r=0;r<2;r++){const R=14+age*130-r*26;if(R<4)continue;g.beginPath();g.ellipse(q.x,q.y,R,R*.62,0,0,TAU);g.lineWidth=5*(1-age);g.strokeStyle=c;g.globalAlpha=(1-age)*(1-r*.3);g.stroke()}
  g.globalAlpha=(1-age);g.save();g.translate(q.x+(k%2?12:-12),q.y);g.rotate(Math.cos(t0*TAU)*.6);g.fillStyle=C.ink;g.beginPath();g.ellipse(0,0,8,13,0,0,TAU);g.fill();g.beginPath();g.ellipse(0,-19,5,5,0,0,TAU);g.fill();g.restore()}
 g.globalAlpha=1;const q=P(p,pt);ball(g,q.x,q.y,15,C.ink)},
'관성 꼬리'(g,p,pt){bg(g,'#dfe5ff');const N=16
 for(let j=N-1;j>=0;j--){const q=sim(p-j*.014),r=34*(1-j/N)+6;ball(g,q.x,q.y,r,mix(C.blue,C.pink,j/N))}
 const h=sim(p),n=sim(p+.01),a=Math.atan2(n.y-h.y,n.x-h.x);for(const s of [-1,1]){const ex=h.x+Math.cos(a+s*.5)*14,ey=h.y+Math.sin(a+s*.5)*14;g.beginPath();g.arc(ex,ey,7,0,TAU);g.fillStyle='#fff';g.fill();g.beginPath();g.arc(ex+Math.cos(a)*2.5,ey+Math.sin(a)*2.5,3.5,0,TAU);g.fillStyle=C.ink;g.fill()}},
'자석 나침반'(g,p,pt){bg(g,'#e8e6ef');const q=P(p,pt)
 for(let r=0;r<5;r++)for(let c=0;c<9;c++){const x=80+c*80,y=90+r*80,a=Math.atan2(q.y-y,q.x-x),d=Math.hypot(q.x-x,q.y-y),s=1+.35*cl(1-d/260);g.save();g.translate(x,y);g.rotate(a);g.scale(s,s);rr(g,-26,-6,26,12,6,'#c9c6d6');rr(g,0,-6,28,12,6,d<200?C.red:C.ink);g.beginPath();g.arc(0,0,5,0,TAU);g.fillStyle='#fff';g.fill();g.restore()}
 ball(g,q.x,q.y,26,C.orange)},
'커서 리본'(g,p,pt){bg(g,C.paper);const N=44,pts=Array.from({length:N},(_,j)=>sim(p-j*.006))
 for(let j=N-2;j>=0;j--){const a=pts[j],b=pts[j+1],w=46*(1-j/N)+3,an=Math.atan2(b.y-a.y,b.x-a.x)+Math.PI/2,nx=Math.cos(an)*w/2,ny=Math.sin(an)*w/2;g.beginPath();g.moveTo(a.x+nx,a.y+ny);g.lineTo(b.x+nx*.95,b.y+ny*.95);g.lineTo(b.x-nx*.95,b.y-ny*.95);g.lineTo(a.x-nx,a.y-ny);g.closePath();const u=j/N;g.fillStyle=u<.33?mix(C.orange,C.pink,u*3):u<.66?mix(C.pink,C.purple,(u-.33)*3):mix(C.purple,C.blue,(u-.66)*3);g.fill()}
 g.beginPath();pts.slice(0,30).forEach((q,j)=>j?g.lineTo(q.x,q.y-3):g.moveTo(q.x,q.y-3));g.lineWidth=3;g.strokeStyle='rgba(255,255,255,.6)';g.stroke();const h=P(p,pt);ball(g,h.x,h.y,17,C.ink)},
'탄성 연결선'(g,p,pt){bg(g,C.sky);const q=P(p,pt),cx=400+(q.x-400)*.55,cy=250+(q.y-250)*.55
 const nodes=Array.from({length:7},(_,j)=>{const a=j/7*TAU-Math.PI/2;return[400+Math.cos(a)*270,250+Math.sin(a)*170]})
 nodes.forEach(([x,y],j)=>{const mx=(x+cx)/2,my=(y+cy)/2+40*Math.sin(p*TAU*3+j)*.6+30;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(mx,my,cx,cy);g.lineWidth=6;g.strokeStyle=C.ink;g.stroke();g.lineWidth=2;g.strokeStyle='rgba(255,255,255,.5)';g.stroke()})
 nodes.forEach(([x,y],j)=>ball(g,x,y,22,PAL[j%6]));ball(g,cx,cy,42,C.orange);txt(g,'7',cx,cy+2,26,'#fff')},
'밀어서 확인'(g,p){bg(g,C.paper);const s=eio(cl((p-.12)/.42)),done=cl((p-.56)/.06)*(1-cl((p-.9)/.08)),k=p>.9?eio(1-cl((p-.9)/.1)):s
 const x0=150,w=500,kx=x0+46+(w-92)*k;card(g,x0,204,w,92,46,done>.5?C.green:C.ink)
 g.save();g.beginPath();g.roundRect(x0,204,w,92,46);g.clip();const gr=g.createLinearGradient(x0,0,kx,0);gr.addColorStop(0,'rgba(31,191,134,.15)');gr.addColorStop(1,'rgba(31,191,134,.9)');g.fillStyle=gr;g.fillRect(x0,204,kx-x0,92);g.restore()
 g.globalAlpha=1-cl(k*2.2);txt(g,'밀어서 결제하기  ›››',x0+w/2+30,250,24,'rgba(255,255,255,.9)','center',800);g.globalAlpha=done;txt(g,'결제 완료',x0+w/2-20,250,28,'#fff');g.globalAlpha=1
 ball(g,kx,250,38,'#ffffff');g.lineWidth=6;g.lineCap='round';g.strokeStyle=done>.5?C.green:C.ink;g.beginPath();if(done>.5){g.moveTo(kx-14,250);g.lineTo(kx-3,262);g.lineTo(kx+16,238)}else{g.moveTo(kx-12,250);g.lineTo(kx+12,250);g.moveTo(kx+2,240);g.lineTo(kx+12,250);g.lineTo(kx+2,260)}g.stroke()
 txt(g,'₩ 32,000',400,150,40);txt(g,'주문 3건 · 무료배송',400,350,16,'#7b776f','center',700)},
'정지점 자석 스냅'(g,p){bg(g,C.peach);const xs=[160,280,400,520,640],k=p*5,i=Math.floor(k)%5,f=k-Math.floor(k),from=xs[i],to=xs[(i+1)%5],u=spring(cl((f-.35)/.65)),x=f<.35?from:from+(to-from)*u,lift=f<.35?0:Math.sin(cl((f-.35)/.4)*Math.PI)*60
 xs.forEach((sx,j)=>{const near=cl(1-Math.abs(x-sx)/90);g.beginPath();g.arc(sx,270,44+8*near,0,TAU);g.fillStyle=`rgba(255,255,255,${.35+.4*near})`;g.fill();g.setLineDash([8,8]);g.lineWidth=3;g.strokeStyle=C.ink;g.stroke();g.setLineDash([]);txt(g,String(j+1),sx,346,18,'#8b6f62','center',800)})
 ball(g,x,270-lift,36,C.blue,316);txt(g,'SNAP',400,110,46)},
'원형 서브 메뉴'(g,p){bg(g,'#ebe7f6');const open=p<.5?eio(cl(p/.25)):1-eio(cl((p-.62)/.25)),gl=['♥','★','✎','⚑','☾','✦']
 for(let j=0;j<6;j++){const u=spring(cl(open*1.3-j*.06)),a=-Math.PI/2+(j-2.5)*.52,r=170*u,x=400+Math.cos(a)*r,y=330+Math.sin(a)*r;if(u<=.01)continue;g.globalAlpha=cl(u);ball(g,x,y,36*Math.min(1,u),PAL[j]);txt(g,gl[j],x,y+2,26*Math.min(1,u),'#fff','center',400)}
 g.globalAlpha=1;ball(g,400,330,52,C.ink);g.save();g.translate(400,330);g.rotate(open*Math.PI*.75);g.lineWidth=8;g.lineCap='round';g.strokeStyle='#fff';g.beginPath();g.moveTo(-18,0);g.lineTo(18,0);g.moveTo(0,-18);g.lineTo(0,18);g.stroke();g.restore()},
'배송비 달성 바'(g,p){bg(g,C.paper);const v=eio(cl(p/.6))*30000,done=v>=29999,cx=400
 card(g,130,120,540,260,30);txt(g,done?'무료배송 달성!':'무료배송까지',cx,172,24,done?C.green:C.ink);txt(g,done?'배송비 0원':'₩ '+Math.round(30000-v).toLocaleString(),cx,226,44,done?C.green:C.ink)
 rr(g,180,280,440,24,12,'#ece6dc');const w=440*v/30000,gr=g.createLinearGradient(180,0,620,0);gr.addColorStop(0,C.orange);gr.addColorStop(1,C.green);rr(g,180,280,Math.max(24,w),24,12,gr)
 const tx=180+w;g.save();g.translate(tx,262+Math.sin(p*80)*1.5);rr(g,-30,-18,40,28,6,C.ink);rr(g,8,-10,22,20,5,C.ink);g.fillStyle='#fff';g.fillRect(-24,-12,26,6);for(const wx of [-18,18]){g.beginPath();g.arc(wx,12,7,0,TAU);g.fillStyle=C.ink;g.fill();g.beginPath();g.arc(wx,12,3,0,TAU);g.fillStyle='#fff';g.fill()}g.restore()
 txt(g,'₩ '+Math.round(v).toLocaleString()+' / 30,000',cx,340,16,'#7b776f','center',700)
 if(done){const a=cl((p-.6)/.4);for(let j=0;j<26;j++){const an=j*2.399,d=60+a*240,x=cx+Math.cos(an)*d,y=200+Math.sin(an)*d*.6+a*a*160;g.globalAlpha=1-a;g.fillStyle=PAL[j%6];g.save();g.translate(x,y);g.rotate(j+a*8);g.fillRect(-6,-3,12,6);g.restore()}g.globalAlpha=1}},
}
const prev=frame
frame=function(c,s,p,point=null,hist=[],img=null){
 const f=s&&s.cat==='motion'&&!s.pro&&S[s.name]
 if(!f)return prev(c,s,p,point,hist,img)
 const g=c.getContext('2d');g.save();g.setTransform(c.width/800,0,0,c.height/500,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';g.filter='none';g.lineCap='butt';g.setLineDash([])
 try{f(g,((p%1)+1)%1,point)}catch(e){console.warn('[v15 scene]',s.name,e)}
 g.restore()}
window.__v15Scenes=Object.keys(S)
})();
