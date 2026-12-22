// ───────── v19: 소재 맵 생성 코어 (브라우저·Node 공용, 모든 무늬가 이음새 없이 반복) ─────────
function pbrCore(){
const {floor,sin,cos,abs,sqrt,min,max,PI,pow,round,atan2}=Math,T=PI*2
const hx=s=>s.slice(1).match(/../g).map(v=>parseInt(v,16))
const fr=x=>x-floor(x),cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,sm=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},mod=(a,b)=>((a%b)+b)%b
function H(x,y,s){let h=Math.imul(x,374761393)+Math.imul(y,668265263)+Math.imul(s,1442695041)|0;h=Math.imul(h^h>>>13,1274126177);h=Math.imul(h^h>>>15,1911520717);return((h^h>>>16)>>>0)/4294967296}
function vn(x,y,px,py,s){const xi=floor(x),yi=floor(y),xf=x-xi,yf=y-yi,u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf),x0=mod(xi,px),x1=mod(xi+1,px),y0=mod(yi,py),y1=mod(yi+1,py)
 const a=H(x0,y0,s),b=H(x1,y0,s),c=H(x0,y1,s),d=H(x1,y1,s);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v}
// n2: 가로 fx칸·세로 fy칸으로 반복되는 프랙털 노이즈 (0~1)
function n2(u,v,fx,fy,o=4,s=0){let t=0,a=.5,f=1,w=0;for(let i=0;i<o;i++){t+=a*vn(u*fx*f,v*fy*f,fx*f,fy*f,s+i*17);w+=a;a*=.5;f*=2}return t/w}
const V={d1:0,d2:0,e:0,id:0,dx:0,dy:0}
function vor(u,v,fx,fy=fx,s=0,j=1){const x=u*fx,y=v*fy,xi=floor(x),yi=floor(y);let d1=9,d2=9
 for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++){const mx=mod(xi+a,fx),my=mod(yi+b,fy),dx=xi+a+.5+(H(mx,my,s)-.5)*j-x,dy=yi+b+.5+(H(mx,my,s+3)-.5)*j-y,d=dx*dx+dy*dy
  if(d<d1){d2=d1;d1=d;V.id=mx*4099+my;V.dx=-dx;V.dy=-dy}else if(d<d2)d2=d}
 V.d1=sqrt(d1);V.d2=sqrt(d2);V.e=V.d2-V.d1;return V}
// 진짜 육각 격자
function hexc(u,v,n){const m=2*round(n*1.1547/2),k=n/m,x=u*n,y=v*m,yi=floor(y);let d1=9,d2=9
 for(let b=-1;b<=1;b++){const r=yi+b,o=mod(r,2)*.5,xi=floor(x-o);for(let a=-1;a<=1;a++){const dx=x-(xi+a+.5+o),dy=(y-r-.5)*k,d=dx*dx+dy*dy;if(d<d1){d2=d1;d1=d;V.id=mod(xi+a,n)*4099+mod(r,m);V.dx=dx;V.dy=dy}else if(d<d2)d2=d}}
 V.d1=sqrt(d1);V.d2=sqrt(d2);V.e=V.d2-V.d1;return V}
// 짧은 가닥(풀·짚·털·섬유)
const S={h:0,id:0,t:0,on:0,q:0},TB=new Map()
// 칸마다 위치·각도·높이를 한 번만 계산해 둠
function table(g,ang,spread,s){const k=s+'|'+g+'|'+ang+'|'+spread;let t=TB.get(k);if(t)return t;t=new Float32Array(g*g*5)
 for(let y=0;y<g;y++)for(let x=0;x<g;x++){const i=(y*g+x)*5,r=ang+(H(x,y,s+2)-.5)*spread;t[i]=.5+(H(x,y,s)-.5)*.6;t[i+1]=.5+(H(x,y,s+1)-.5)*.6;t[i+2]=cos(r);t[i+3]=sin(r);t[i+4]=.25+H(x,y,s+4)*.5}
 if(TB.size>40)TB.clear();TB.set(k,t);return t}
let lt=[]
function strands(u,v,g,len,w,ang,spread,s){let c=lt[s];if(!c||c.g!==g||c.a!==ang||c.p!==spread)c=lt[s]={g,a:ang,p:spread,t:table(g,ang,spread,s),ox:fr(s*.382),oy:fr(s*.618)}
 const tb=c.t,x=u*g+c.ox,y=v*g+c.oy,xi=floor(x),yi=floor(y);S.h=0;S.on=0;S.t=0;S.id=0;S.q=0
 for(let b=-1;b<=1;b++){const my=(yi+b+g)%g;for(let a=-1;a<=1;a++){const mx=(xi+a+g)%g,i=(my*g+mx)*5,dx=x-xi-a-tb[i],dy=y-yi-b-tb[i+1],l=(dx*tb[i+2]+dy*tb[i+3])/len;if(l*l>=1)continue
  const q=(-dx*tb[i+3]+dy*tb[i+2]+l*l*.12*len)/(w*(1.02-l*l*.8));if(q*q<1){const h=tb[i+4]+(1-q*q)*.25;if(h>S.h){S.h=h;S.on=1;S.t=l;S.q=q;S.id=mx*4099+my}}}}
 return S}
const O=[0,0,1,1,0,-1]
const set=(h,t=0,b=1,m=1,t3=0,pal=-1)=>{O[0]=h;O[1]=t;O[2]=b;O[3]=m;O[4]=t3;O[5]=pal}
const fib=(al,ac,f)=>vn(al*1.5+f*91,ac*26+f*57,4096,4096,5)*.6+vn(al*3+f*31,ac*60,4096,4096,6)*.4
const P={
// ── 목재 ──
 wood(u,v,q){const s=q.seed||3,N=q.n||6,pl=q.planks||0;let c=0,gap=0,vv=v
  if(pl){c=floor(u*pl)+1;const g=fr(u*pl);gap=min(g,1-g)<.004*pl;vv=v+H(c,1,s)}
  const w=(n2(u,vv,2,1,3,s+c)-.5)*(q.warp??5)+(n2(u,vv,9,3,2,s+40+c)-.5)*.5,r=fr(u*N+w),late=pow(r,2)*(1-sm(.9,1,r)),fi=n2(u,vv,190,5,2,s+20),po=sm(.68,.78,n2(u,vv,256,16,1,s+30))*(q.pore??.6),br=n2(u,vv,3,1,2,s+60+c)
  if(gap)return set(-1.2,1,.35,1.2);set(-late*.22-po*.45+(fi-.5)*.25,cl(late*(q.ring??.55)+(fi-.5)*.55+po*.45+(br-.5)*.35),.94+(br-.5)*.25+(pl?(H(c,4,s)-.5)*.16:0),1+late*.1+po*.2)},
 bamboo(u,v,q){const n=q.n||7,c=floor(u*n),x=fr(u*n),f=H(c,0,5),y=fr(v*2+f),nd=abs(y-.5),fi=n2(u,v,220,3,2,8),edge=min(x,1-x);if(edge<.018)return set(-1.4,1,.4,1.2)
  const node=nd<.012?1:nd<.03?.4:0;set(sm(.018,.1,edge)*.5+node*.5+(fi-.5)*.12,cl(f*.25+(fi-.5)*.5+node*.5),.95+f*.1,1)},
 rings(u,v,q){const n=q.n||2,x=fr(u*n)-.5,y=fr(v*n)-.5,a=atan2(y,x),d=sqrt(x*x+y*y),w=(n2(u,v,4,4,3,5)-.5)*.09,edge=sm(.5,.46,max(abs(x),abs(y))),r=fr((d+w)*(q.k||26)),late=pow(r,2.4),ck=sm(.996,1,cos(a*3+sin(d*14)*.4))*sm(.05,.2,d);set((-late*.15-ck*.8)*edge-(1-edge),cl(late*.6+ck+(1-edge)),1-(1-edge)*.4,1)},
 ply(u,v,q){const n=q.n||8,y=v*n,c=floor(y),g=fr(y),o=c%2,fi=o?n2(u,v,6,220,2,3):n2(u,v,260,60,2,4),gl=g<.05;set(gl?-.5:(fi-.5)*.35-(o?0:sm(.62,.75,fi)*.4),gl?1:cl((fi-.5)*.7+(o?.05:.4)),1,1)},
 osb(u,v){let h=0,id=0,t=0,ed=0;for(let k=0;k<5;k++){strands(u,v,8,.95,.26,k*.8,2.2,60+k*9);if(S.on&&S.h+k*.12>h){h=S.h+k*.12;id=S.id+k*77;t=S.t;ed=sm(.6,1,max(abs(S.q),abs(S.t)))}}const f=H(id,3,2),fi=n2(u,v,90,90,3,9);set(h*1.6+(fi-.5)*.25,h?cl(pow(f,1.6)*.75+(fi-.5)*.5+ed*.55):.9,h?.78+f*.34:.6,1)},
 herring(u,v,q){const L=q.L||4,N=(q.n||2)*2*L,x=u*N,y=v*N,X=floor(x),Y=floor(y),d=mod(X-Y,2*L);let al,ac,i,k;if(d<L){al=x-(X-d);ac=fr(y);i=mod(X-d,N);k=Y}else{al=y-(Y-(2*L-1-d));ac=fr(x);i=X+500;k=mod(Y-(2*L-1-d),N)}
  plank(al,ac,L,H(i,k,1),.022)},
 chevron(u,v,q){const n=q.n||4,x=u*n*2,c=floor(x),s=fr(x),dir=c%2?s:1-s,y=v*n*4+dir*1.0,r=floor(y);if(min(s,1-s)<.012)return set(-1,1,.4,1.2);plank(s*3,fr(y),3,H(c,mod(r,n*4),8),.03)},
 parquet(u,v,q){const n=q.n||4,X=floor(u*n),Y=floor(v*n),a=fr(u*n),b=fr(v*n),o=(X+Y)%2,al=o?b:a,ac=(o?a:b)*4,c=floor(ac);plank(al*4,fr(ac),4,H(X*4+c,Y,2),.035)},
 brickwood(u,v,q){const r=q.rows||8,y=v*r,R=floor(y),x=u*2+H(R,0,9),X=floor(x);plank(fr(x)*6,fr(y),6,H(mod(X,2),R,3),.025)},
 charred(u,v){vor(u,v,9,20,9,.9);const e=sm(0,.3,V.e),f=H(V.id,1,1),fi=n2(u,v,120,8,3,3);set(e*1.3+(fi-.5)*.5,1-e,.7+e*.5+f*.3+(fi-.5)*.6,1-e*.25-f*.2)},
 slat(u,v,q){const n=q.n||14,s=fr(u*n),f=H(floor(u*n),0,5),fi=n2(u,v,200,4,2,7),g=s<.12;set(g?-1.6:sin((s-.12)/.88*PI)*.35+(fi-.5)*.1,g?1:cl(f*.3+(fi-.5)*.6),g?.3:.9+f*.15,1)},
// ── 알갱이 ──
 grain(u,v,q){const g=q.g||120;vor(u,v,g,g,q.seed||2);const f=H(V.id,1,1),dome=1-min(1,V.d1*V.d1*2.2),L=n2(u,v,4,4,5,31),rip=q.rip?sin((v*q.rip+(n2(u,v,3,3,3,8)-.5)*2.4)*T):0
  set(dome*(.25+f*.75)*(q.a??.5)+rip*(q.ra??3),f>1-(q.mix??.12)?1:cl((L-.5)*1.1+.12+rip*.12),.86+f*.26+(L-.5)*.2,1,H(V.id,7,1)<(q.wh??.06)*.45?.6:0)},
 granite(u,v,q){const g=q.g||26;const wx=(n2(u,v,30,30,2,3)-.5)*.02,wy=(n2(u,v,30,30,2,4)-.5)*.02;vor(u+wx,v+wy,g,g,6);const a=H(V.id,1,1),e=V.e;vor(u-wx,v+wy,g*3,g*3,8);const b=H(V.id,2,1),L=n2(u,v,5,5,4,9),k=q.dark??.3,dk=a<k*.6||b<k*.45,wt=!dk&&(a>1-(q.light??.2)||b>.93);set((L-.5)*(q.relief??.2)+(b-.5)*.12,dk?.85+b*.15:cl((L-.5)*.7+b*.12),.9+a*.16,dk?.8:1,wt?.65:0)},
 rock(u,v,q){const s=q.seed||1,w=n2(u,v,3,3,3,s)-.5,r=1-abs(2*n2(u+w*.08,v+w*.1,4,6,6,s+5)-1),L=n2(u,v,4,4,7,s+11),fi=n2(u,v,90,90,3,s+20);set(L*3.4*(q.a??1)-pow(r,6)*1.4*(q.a??1)+(fi-.5)*.35,cl(.75-L*1.1+pow(r,7)*.5+(fi-.5)*.4),.72+L*.55,1)},
 pores(u,v,q){const g=q.g||12,L=n2(u,v,3,3,6,21),fi=n2(u,v,110,110,3,5);let hole=0;for(let k=0;k<3;k++){vor(u+(n2(u,v,24,24,2,k)-.5)*.012,v+(n2(u,v,24,24,2,k+5)-.5)*.012,g*(k+1),g*(k+1),40+k);const r=H(V.id,3,2);if(r>1-(q.p??.3)){const R=.12+.3*fr(r*37);hole=max(hole,sm(R,R*.55,V.d1)/(1+k*.35))}}
  set((L-.5)*(q.a??.6)+(fi-.5)*(q.f??.3)-hole*(q.dp??1.5),cl((L-.5)*(q.st??.8)+(fi-.5)*.25+hole*.75),.96+(L-.5)*.35-hole*.12,1+hole*.1)},
 strata(u,v,q){const w=(n2(u,v,2,2,4,3)-.5)*(q.w??1.6),n=q.n||9,y=v*n+w,b=n2(u+w*.05,fr(y/n),2,n*3,3,14),fi=n2(u,v,70,140,3,6),po=q.po?sm(.66,.74,n2(u,v,14,70,3,33)):0;set((b-.5)*(q.a??1)+(fi-.5)*.3-po*1.4,cl((b-.42)*2.2+(fi-.5)*.4+po*.6),.95+(fi-.5)*.2-po*.2,1+po*.1,cl((n2(u,fr(y/n),3,n*2,2,55)-.62)*4)*(q.c3??.5))},
 gravel(u,v,q){const g=q.g||12;vor(u+(n2(u,v,20,20,2,1)-.5)*.014,v+(n2(u,v,20,20,2,2)-.5)*.014,g,g,3,.85);const e=sm(.02,.42,V.e),f=H(V.id,1,1),fi=n2(u,v,70,70,3,8);set(e*(q.a??2.4)+(fi-.5)*.3,e<.12?1:cl(f*.7+(fi-.5)*.5),(e<.12?.45:.72+f*.4)*(.75+e*.3),1,f>.8?.5:0)},
 terrazzo(u,v,q){const g=q.g||15;vor(u,v,g,g,7);const f=H(V.id,5,1),k=V.e>.12+f*.35&&f>.18;let on=k,c=f,L=n2(u,v,5,5,4,3);if(!k){vor(u,v,g*3,g*3,17);c=H(V.id,6,1);on=V.e>.3&&c>.55}const m=n2(u,v,60,60,3,4);set(on?.03:0,on?(c>.72?1:c>.45?.45:.08):0,on?.88+fr(c*13)*.25+(m-.5)*.15:.97+(L-.5)*.12+(m-.5)*.08,on?.85:1,on&&fr(c*7)>.72?1:0)},
 asphalt(u,v,q){vor(u,v,58,58,3);const f=H(V.id,1,1),e=sm(0,.35,V.e),L=n2(u,v,4,4,4,5);set(e*(.4+f*.9),f<.35?1:cl((L-.5)*.8),.75+f*.5+e*.12,1,f>.93?.45:f>.8?.2:0)},
 snow(u,v,q){const L=n2(u,v,5,5,6,3),f=n2(u,v,220,220,2,8),s=H(floor(u*512),floor(v*512),2)>.993;set(L*(q.a??2)*3+(f-.5)*.7,cl(.62-L)*1.3,1+(f-.5)*.06,s?.15:1,s?1:0)},
// ── 돌결 ──
 marble(u,v,q){const s=q.seed||0,w1=n2(u,v,3,3,5,13+s)-.5,w2=n2(u,v,3,3,5,29+s)-.5;const rd=(f,sd,k)=>pow(1-abs(2*n2(u+w1*k,v+w2*k,f,f,5,sd+s)-1),1);const a=sm(.945,1,rd(2,41,.35)),b=sm(.965,1,rd(4,57,.25)),c=sm(.97,1,rd(8,71,.15)),cl0=n2(u+w1*.3,v+w2*.3,3,3,5,83+s);set(-(a*.1+b*.06),cl(a*.85+b*.5*(q.fine??1)+c*.28*(q.fine??1)+max(0,cl0-.52)*(q.cloud??.9)),1,1+a*.2,q.gold?sm(.5,1,a)*.7*sm(.45,.6,cl0):0)},
 agate(u,v,q){const n=q.n||2;const w=n2(u,v,3,3,3,6);let d=n2(u,v,n,n,2,4)*1.1+w*.35;const t=fr(d*(q.k||9)),band=sm(.1,.3,t)-sm(.6,.85,t),fine=.5+.5*sin(d*(q.k||9)*T*4);set(band*.04,cl(band*.8+fine*.18),1+(fine-.5)*.08,1,sm(.93,1,sin(d*T*3))*.5)},
 lapis(u,v,q,i,j){const w=n2(u,v,6,6,5,1),g=sm(.62,.7,n2(u,v,40,40,3,9))*sm(.5,.62,n2(u,v,4,4,3,12)),wh=sm(.62,.78,n2(u,v,5,5,5,18));set(w*.1,cl((w-.4)*1.8),1+wh*.4,g?.4:1,g)},
 chatoyant(u,v){const w=(n2(u,v,3,2,3,9)-.5)*3,fi=n2(u,v,4,180,2,3),t=.5+.5*sin((v*7+w)*T);set((fi-.5)*.1,cl(t*.8+(fi-.5)*.6),.9+(1-t)*.25,1,sm(.85,1,1-t)*.35)},
 crystal(u,v,q){const s=q.n||6;vor(u,v,s,s,11);const f=H(V.id,1,2),g=H(V.id,2,2),a=f*T,sl=V.dx*cos(a)+V.dy*sin(a),e=V.e,c=n2(u,v,8,8,5,5),cr=sm(.93,1,1-abs(2*n2(u,v,5,5,4,9)-1));set(sl*(q.a??3.2)+f*.6,cl(f*.5+cr*.7+(c-.5)*.8+sm(.05,0,e)*.6),.78+g*.4+(c-.5)*.25,1+cr*.6)},
// ── 갈라짐 ──
 crack(u,v,q){const n=q.n||6,wx=(n2(u,v,8,8,4,3)-.5)*.09,wy=(n2(u,v,8,8,4,4)-.5)*.09;vor(u+wx,v+wy,n,n,2);const g=sm(.012,.012+(q.w??.07),V.e),dome=sm(0,.5,V.e),f=H(V.id,1,1);vor(u+wx,v+wy,n*3,n*3,22);const g2=sm(0,.07,V.e),L=n2(u,v,60,60,4,8),k2=q.k2??.35;set((g-1)*2.4+dome*(q.cup??.7)+(g2-1)*k2+(L-.5)*.35,cl((1-g)+(1-g2)*k2*.7+(L-.5)*.4),.78+g*.2+f*.12+(L-.5)*.15,1)},
 crazing(u,v,q){const n=q.n||9,wx=(n2(u,v,10,10,3,3)-.5)*.05,wy=(n2(u,v,10,10,3,4)-.5)*.05;vor(u+wx,v+wy,n,n,2);const a=sm(.035,0,V.e);vor(u+wx,v+wy,n*2+1,n*2+1,8);const b=sm(.045,0,V.e)*.5,L=n2(u,v,3,3,4,5);set(-(a+b)*.2+(L-.5)*.6,cl((a+b)*(q.k??.6)),1+(L-.5)*.22,1)},
 lava(u,v){const wx=(n2(u,v,7,7,4,3)-.5)*.12,wy=(n2(u,v,7,7,4,4)-.5)*.12;vor(u+wx,v+wy,5,5,6);const e=V.e,g=sm(.01,.13,e),L=n2(u,v,14,14,5,5),hot=(1-g)*cl(.45+n2(u,v,4,4,3,8));set(g*2+L*1.6*g,0,.55+L*.7+hot*1.1,1,cl(hot*1.25))},
 ice(u,v,q){const a=sm(.93,1,1-abs(2*n2(u,v,3,3,5,3)-1)),b=sm(.95,1,1-abs(2*n2(u,v,6,6,4,9)-1)),L=n2(u,v,4,4,5,6);vor(u,v,40,40,7);const bub=H(V.id,1,1)>.88?sm(.3,.12,V.d1):0;set((L-.5)*(q.a??.7)-a*.3,cl(.45-L*.7),1,1+a*2+bub,cl(a*.75+b*.4+bub*.6+(L-.5)*.7))},
// ── 금속 ──
 smooth(u,v,q){const L=n2(u,v,3,3,4,5),f=n2(u,v,200,200,2,6);set((f-.5)*(q.f??.02),cl((L-.5)*(q.st??.06)),1+(f-.5)*(q.c??.02),1+(L-.5)*(q.rv??.25))},
 hair(u,v,q){const a=n2(u,v,2,400,2,3),b=n2(u,v,6,220,2,8);set((a-.5)*.34+(b-.5)*.15,0,.94+(a-.5)*.22,.9+(a-.5)*.7)},
 crumple(u,v,q){const f=(k,s)=>abs(2*n2(u,v,k,k,1,s)-1);const x=(n2(u,v,4,4,2,1)-.5)*.1;let h=0,a=1;for(let i=0;i<4;i++){const k=(q.n||4)*(1<<i);h+=a*abs(2*vn((u+x)*k,(v-x)*k,k,k,i+7)-1);a*=.5}set(h*(q.a??3.4),0,1,.8+h*.2)},
 patina(u,v,q){const L=n2(u,v,4,4,6,3),M=n2(u,v,9,14,5,8),f=n2(u,v,100,100,3,5),r=q.r??.5,t=sm(r-.08,r+.1,L*.6+M*.4);vor(u,v,34,34,5);const pit=sm(.35,.1,V.d1)*(H(V.id,1,1)>.6?1:0)*t;set(t*.7+(f-.5)*.5*t-pit*.7,t,.88+(f-.5)*.4+(M-.5)*.3,cl(.5+t*.7,0,1.3),sm(.55,.75,M)*t*(q.c3??.6))},
 cast(u,v){const f=n2(u,v,120,120,3,3),L=n2(u,v,5,5,4,8);set((f-.5)*1.1+(L-.5)*.6,cl((L-.5)*.8),.9+f*.25,1)},
 diamond(u,v,q){const n=q.n||8,X=floor(u*n),Y=floor(v*n),x=fr(u*n)-.5,y=fr(v*n)-.5,a=(X+Y)%2?PI/4:-PI/4,lx=x*cos(a)+y*sin(a),ly=-x*sin(a)+y*cos(a),r=(lx/.52)**2+(ly/.12)**2,f=n2(u,v,6,180,2,4),e=sm(1,.55,r);set(e*1.5+(f-.5)*.05,0,.92+e*.12,1.05-e*.3+(f-.5)*.3)},
 dots(u,v,q){const n=q.n||16;hexc(u,v,n);const h=sm(.29,.25,V.d1);set(-h*2,h,1-h*.8,1+h*.3)},
 dimple(u,v,q){const n=q.n||11;let h=0;for(let k=0;k<2;k++){vor(u,v,n+k*3,n+k*3,4+k*9,.8);h=min(h,-(1-min(1,V.d1*V.d1*2.4)))}set(h*1.5,0,.97+h*-.06,1)},
 damascus(u,v){const w=(n2(u,v,3,3,4,2)-.5)*7+(n2(u,v,9,9,3,7)-.5)*1.6,t=sin((v*9+w)*T);set(sm(-.3,.3,t)*.12,sm(-.35,.35,t),1,1+sm(-.3,.3,t)*.5)},
 heat(u,v){const t=.5+.5*sin((v+(n2(u,v,3,3,3,5)-.5)*.5)*T),f=n2(u,v,2,300,2,3);const p=t*4.99;set((f-.5)*.12,fr(p),1,1,0,floor(p)+fr(p)*.999)},
 corrug(u,v,q){const n=q.n||10,t=sin(u*T*n),sp=n2(u,v,14,14,4,4);set(t*(q.a??3),0,.95+(sp-.5)*.25,1+(sp-.5)*.6)},
 mesh(u,v,q){hexc(u,v,q.n||12);const s=sm(.2,.13,V.e);set(s?s*1:-2,0,s>.5?1:.04,1)},
 weld(u,v,q){const n=q.n||9,d=fr((u+v)*n),e=fr((u-v)*n),a=min(d,1-d),b=min(e,1-e),m=min(a,b),w=sm(.17,.08,m);set(w>0?w*(a<b?1.4:1):-2,0,w>.4?.95:.04,1)},
 grating(u,v,q){const n=q.n||10,m=3,x=fr(u*n),y=fr(v*m),a=x<.2,b=y<.07;set(a?1.4:b?.8:-2.5,0,a||b?1:.04,1)},
 panel(u,v,q){const n=q.n||3,X=floor(u*n),r=2*n,Y=floor(v*r),off=Y%2*.5,ux=u*n+off,XX=mod(floor(ux),n),gx=fr(ux),gy=fr(v*r),f=H(XX,Y,3),seam=min(gx,1-gx)*2<.014||min(gy,1-gy)<.014,ry=fr(gy*4)-.5,rx=min(gx,1-gx)-.045,rv=sm(.0135,.009,sqrt(rx*rx+(ry/8)**2)),br=n2(u,v,3,240,2,XX*7+Y),sc=sm(.975,1,1-abs(2*n2(u,v,3,3,5,44)-1));set(seam?-1.6:rv*.8+(br-.5)*.06,0,seam?.25:.86+f*.24+(br-.5)*.1-sc*.2,seam?1.3:.9+f*.25+(br-.5)*.3)},
// ── 도장·플라스틱 ──
 flake(u,v,q){const g=q.g||150;vor(u,v,g,g,9);const f=H(V.id,1,1),a=H(V.id,2,1)*T,sl=(V.dx*cos(a)+V.dy*sin(a));set(sl*f*(q.a??.8),0,.8+f*.45,.8+f*.5,f>.9?(q.w??.25):0)},
 stucco(u,v,q){const s=q.n||20,a=n2(u,v,s,s,3,3);set((sm(.3,.7,a))*(q.a??1),0,1+(a-.5)*(q.c??.06),1+(a-.5)*.2)},
 spark(u,v,q){const s=q.n||90;vor(u,v,s,s,3);const f=H(V.id,1,1);set((1-min(1,V.d1*1.4))*(.4+f*.6)*(q.a??.7)*1.8,cl(V.d1*.35),.95+f*.07,1)},
 trowel(u,v,q){const w=n2(u,v,3,3,4,5),r=1-abs(2*n2(u+w*.2,v,3,6,5,9)-1),L=n2(u,v,3,3,6,13),f=n2(u,v,120,120,3,2);set(pow(r,4)*(q.a??1.2)+(f-.5)*.18+(L-.5)*.6,cl((L-.45)*(q.st??.9)),.95+(L-.5)*.3+pow(r,5)*.06,1+(L-.5)*.3)},
 boardform(u,v,q){const n=q.n||6,x=fr(u*n),X=floor(u*n),f=H(X,1,3),w=n2(u,v,90,3,3,X),r=fr(u*n*2+(n2(u,v,3,2,3,X+9)-.5)*3),L=n2(u,v,5,5,5,4),g=min(x,1-x)<.012;vor(u,v,22,22,5);const po=H(V.id,1,1)>.86?sm(.22,.1,V.d1):0;set(g?.9:f*.5+pow(r,4)*-.25+(w-.5)*.5-po*1.3,cl((L-.5)*.9+(w-.5)*.35+po*.5+(g?.15:0)),.9+f*.14,1)},
// ── 타일·벽돌 ──
 brick(u,v,q){const r=q.rows||8,c=q.cols||4,g=q.g??.06,y=v*r,R=floor(y),x=u*c+R%2*.5,gy=fr(y),gx=fr(x),k=c/r,wob=(n2(u,v,40,40,3,4)-.5)*(q.wob??.03),dx=min(gx,1-gx)/k,dy=min(gy,1-gy),d=min(dx,dy)+wob,e=sm(g*.7,g*1.7,d),f=H(mod(floor(x),c),R,2),n=n2(u,v,60,60,4,9),L=n2(u,v,6,6,4,3);
  set(e*(q.a??1.8)+(n-.5)*(q.f??.5)*(e>.5?1:1.4),e<.5?1:cl((f-.5)*.35+(L-.5)*.3),e<.5?.9+(n-.5)*.3:.82+f*.3+(n-.5)*(q.f??.5)*.5,e<.5?1.2:1,e>.5&&f>.86?(q.c3??0):0)},
 tiles(u,v,q){const n=q.n||8,X=floor(u*n),Y=floor(v*n),gx=fr(u*n),gy=fr(v*n),d=min(gx,1-gx,gy,1-gy),e=sm(.018,.055,d),f=H(X,Y,3),g=H(X,Y,4)-.5,k=H(X,Y,5)-.5,w=n2(u,v,n*2,n*2,3,3);set(e<.5?-1.2:1+((gx-.5)*g+(gy-.5)*k)*(q.tilt??1.2)+(w-.5)*(q.w??.7),e<.5?1:0,e<.5?.95:.78+f*.36+(w-.5)*.3,e<.5?4:.9+(w-.5)*.4)},
 hex(u,v,q){const n=q.n||9;hexc(u,v,n);const e=sm(.03,q.raise?.3:.09,V.e),f=H(V.id,4,0),w=n2(u,v,50,50,3,3);set(e*(q.a??1.4)+(w-.5)*(q.f??.06),V.e<.05?1:0,V.e<.05?.95:.86+f*.22+(w-.5)*(q.f??.06),V.e<.05?1.3:1)},
 comb(u,v,q){hexc(u,v,q.n||10);const e=V.e,w=sm(.16,.08,e),f=H(V.id,1,1),L=n2(u,v,20,20,3,3);set(w*1.8-(1-w)*.6*sm(.1,.8,e)+(L-.5)*.2,w>.5?.0:.25+f*.55,w>.5?1.12:.8+f*.3+sm(.2,.8,e)*.12,w>.5?1.6:.6)},
 checker(u,v,q){const n=q.n||8,X=floor(u*n),Y=floor(v*n),c=(X+Y)%2,gx=fr(u*n),gy=fr(v*n),mo=min(gx,1-gx,gy,1-gy)<.008,w=n2(u,v,3,3,5,X*3+Y),r=sm(.92,1,1-abs(2*n2(u,v,3,3,5,c*9+4)-1));set(mo?-.4:0,mo?.6:c?1-r*.35:r*.25,mo?.7:.97+(w-.5)*.1,1)},
 mosaic(u,v,q){const n=q.n||20,X=floor(u*n),Y=floor(v*n),gx=fr(u*n),gy=fr(v*n),f=H(X,Y,6),d=min(gx,1-gx,gy,1-gy),e=sm(.05,.12,d),a=H(X,Y,7)-.5,b=H(X,Y,8)-.5;set(e<.5?-.8:.4+(gx*a+gy*b)*.9,e<.5?0:f<.5?f*2:0,e<.5?1.05:.75+H(X,Y,2)*.45,e<.5?4:.8,e<.5?.7:f>.8?.8:0)},
 flagstone(u,v,q){const wx=(n2(u,v,10,10,3,1)-.5)*.03,wy=(n2(u,v,10,10,3,2)-.5)*.03;vor(u+wx,v+wy,q.n||5,q.n||5,12,.9);const e=sm(.03,.09,V.e),f=H(V.id,2,3),L=n2(u,v,8,8,6,5);set(e*2+L*1.6*e,e<.4?1:cl((L-.5)*.9),e<.4?.55:.72+f*.38+(L-.5)*.3,1,f>.72?.25:0)},
 giwa(u,v,q){const n=q.n||6,x=fr(u*n),r=n*2,y=fr(v*r),L=n2(u,v,30,30,4,3),im=x<.42;const h=im?sqrt(max(0,1-((x-.21)/.21)**2))*15:-sqrt(max(0,1-((x-.71)/.29)**2))*5;const st=im?fr(v*n):y;set(h+st*3.5+(L-.5)*.25,cl(.3-st*.35+(L-.5)*.6+(im?0:.45)+(st<.06?.6:0)),(im?1:.62)*(.7+st*.4)*(im?.6+.4*sqrt(max(0,1-((x-.21)/.21)**2)):1),1)},
 louver(u,v,q){const n=q.n||12,y=fr(v*n);set(y*2.6,0,y<.1?.3:.85+y*.15,1)},
 acoustic(u,v,q){const n=q.n||7,x=fr(u*n)-.5,y=fr(v*n)-.5,p=1-2*max(abs(x),abs(y)),f=n2(u,v,150,150,2,3);set(p*4+(f-.5)*.5,0,.5+p*.55+(f-.5)*.25,1)},
// ── 직물 ──
 weave(u,v,q){const n=q.n||24,tw=q.tw||0,x=u*n,y=v*n,X=floor(x),Y=floor(y),over=tw?mod(X+Y,tw+1)!==0:(X+Y)%2===0,a=fr(x)-.5,b=fr(y)-.5,ac=over?a:b,al=over?b:a,R=sqrt(max(0,1-(ac/.47)**2)),bend=cos(al*PI*.9),f=H(over?X:Y,over?1:2,4),t=n2(u,v,n*8,n*8,2,6),tws=.5+.5*sin((al*2.2+ac*(q.ply??3))*T);
  const h=R*(.35+bend*.65),gap=R<.05;set((gap?-.6:h*(q.a??1.1))+(tws-.5)*.16+(t-.5)*.25,over?cl((f-.5)*(q.var??.3)):q.mono?cl(.12+(f-.5)*.3):1,gap?.4:(.66+h*.36)*(1+(f-.5)*(q.slub??.18))+(tws-.5)*.08+(t-.5)*.14,1)},
 knit(u,v,q){const n=q.n||20,m=round(n*1.25),x=fr(u*n)-.5,ax=abs(x)-.24,y=fr(v*m-abs(x)*1.25),R=sqrt(max(0,1-(ax/.25)**2)),E=pow(sin(y*PI),.45),t=.5+.5*sin((y*1.6+ax*4)*T),f=n2(u,v,n*9,n*9,2,3),h=R*E;set(h*(q.a??2)+(t-.5)*.25*h+(f-.5)*.3,cl(.75-h),.52+h*.5+(t-.5)*.1+(f-.5)*.16,1)},
 rib(u,v,q){const n=q.n||18,x=fr(u*n+(n2(u,v,4,2,2,3)-.5)*(q.w??0)),d=sin(x*PI),f=n2(u,v,170,60,2,5);set(pow(d,.7)*(q.a??1.6)+(f-.5)*(q.f??.6),cl(.75-d*1.1),.68+d*.36+(f-.5)*(q.f??.6)*.35,1)},
 folds(u,v,q){const w=(n2(u,v,2,2,3,4)-.5)*(q.w??3),n=q.n||3,a=sin((u*n+v+w)*T),b=sin((u*n*2-v+w*1.7)*T)*.35,f=n2(u,v,3,420,1,8);set((a+b)*(q.a??5)+(f-.5)*.05,0,.98+(a+b)*.03+(f-.5)*.06,1+(f-.5)*.2)},
 tweed(u,v,q){const n=q.n||60,X=floor(u*n),Y=floor(v*n),d=mod(X+(floor(Y/8)%2?Y:-Y),4)<2,a=fr(u*n)-.5,b=fr(v*n)-.5,f=H(X,Y,3),t=n2(u,v,200,200,2,5),h=1-(a*a+b*b)*2;set(h*(.5+f*.4)+(t-.5)*.5,cl((d?.75:.1)+(f-.5)*.6),.8+h*.18+(t-.5)*.3,1,f>(q.nep??.965)?1:0)},
 hound(u,v,q){const n=q.n||8,x=fr(u*n)*8,y=fr(v*n)*8,X=floor(x),Y=floor(y),wa=X<4,we=Y<4,tw=mod(X+Y,4)<2,c=tw?wa:we;thread(u,v,n*16,c?1:0,tw)},
 tartan(u,v,q){const band=x=>{x=fr(x);x=x>.5?1-x:x;return x<.03?3:x<.1?0:x<.2?1:x<.225?2:x<.36?0:x<.38?3:x<.46?2:0},n=q.n||3,N=192,tw=mod(floor(u*N)+floor(v*N),4)<2,c=tw?band(u*n):band(v*n);thread(u,v,N,c===1?1:c===2?.55:0,tw,c===2?.6:1,c===3?1:0)},
 gingham(u,v,q){const n=q.n||10,N=160,tw=(floor(u*N)+floor(v*N))%2,c=tw?fr(u*n)<.5:fr(v*n)<.5;thread(u,v,N,c?1:0,tw)},
 basket(u,v,q){const n=q.n||8,X=floor(u*n),Y=floor(v*n),o=(X+Y)%2,a=fr(u*n),b=fr(v*n),al=o?a:b,ac=(o?b:a)*(q.k||4),c=fr(ac),R=sqrt(max(0,1-((c-.5)/.5)**2)),bend=sin(al*PI),fi=n2(u,v,o?20:220,o?220:20,2,5);set(R*.6+bend*1.4+(fi-.5)*.3,cl(.6-R*.5-bend*.25+(fi-.5)*.6),.62+R*.2+bend*.22,1)},
 cane(u,v,q){const n=q.n||7,x=fr(u*n)-.5,y=fr(v*n)-.5,a=fr((u+v)*n)-.5,b=fr((u-v)*n)-.5,st=(d,w)=>sm(w,w*.7,abs(d));const p=max(st(abs(x)-.09,.045),0)*1,r=st(abs(y)-.09,.045)*1.15,d1=st(a,.075)*.8,d2=st(b,.075)*.7,h=max(p,r,d1,d2);const fi=n2(u,v,90,90,2,3);set(h>.3?h*1.5:-2.4,h>.3?cl((fi-.5)*.6+.2-h*.15):1,h>.3?.82+h*.18:.05,1)},
 sequin(u,v,q){const n=q.n||14,r=2*round(n*.75)*1;let best=null;for(let k=0;k<3;k++){const Y=floor(v*r)-k+1,o=mod(Y,2)*.5,x=u*n+o,X=floor(x),dx=x-X-.5,dy=(v*r-Y-.5+.35)*n/r*.9,d=sqrt(dx*dx+dy*dy);if(d<.52){best=[d,X,mod(Y,r),dx,dy];break}}if(!best)return set(-1,1,.4,1.4);const [d,X,Y,dx,dy]=best,a=H(mod(X,n),Y,7)-.5,b=H(mod(X,n),Y,8)-.5,ho=d<.06;set((dx*a+dy*b)*5+(ho?-.6:sm(.52,.47,d)*.4),ho?1:0,ho?.3:.72+H(mod(X,n),Y,2)*.5,ho?1.3:.7)},
 quilt(u,v,q){const n=q.n||4,a=fr((u+v)*n),b=fr((u-v)*n),d=min(a,1-a,b,1-b),st=(sin(((a<.5&&a===d||1-a===d)?(u-v):(u+v))*n*T*7)>0)&&d<.012,puff=pow(sin(a*PI)*sin(b*PI),.5),w=n2(u,v,18,18,4,3);set(puff*(q.a??7)+(w-.5)*(q.wr??1.1)*(1-puff*.6)+(st?.5:0),0,.72+puff*.3+(st?.25:0),1)},
 quiltbox(u,v,q){const n=q.n||5,y=fr(v*n),d=min(y,1-y),puff=pow(sin(y*PI),.55),w=n2(u,v,26,10,4,3);set(puff*26+(w-.5)*5*(1.1-puff*.6),0,.62+puff*.4+(w-.5)*.15,1)},
 pile(u,v,q){const g=q.g||70;let h=0,id=0;for(let k=0;k<2;k++){strands(u,v,g,.95,.24,q.ang??1.5,q.sp??1.6,3+k*9);if(S.h>h){h=S.h;id=S.id+k}}const L=n2(u,v,4,4,4,8),f=H(id,1,1);set(h*(q.a??1.1),cl(.62-h*.75),.62+h*.42+(L-.5)*(q.L??.5)+f*.1,1)},
 boucle(u,v,q){const g=q.g||26;let h=0,f=0;for(let k=0;k<2;k++){vor(u,v,g+k*7,g+k*7,3+k*5);const r=abs(V.d1-.3),t=sm(.2,.05,r)*(.6+H(V.id,1,1)*.4);if(t>h){h=t;f=H(V.id,2,1)}}const n=n2(u,v,200,200,2,3);set(h*2.6+(n-.5)*.6,cl(.55-h*.6),.62+h*.42+(n-.5)*.2+f*.06,1)},
 felt(u,v,q){const a=1-abs(2*n2(u,v,60,60,2,3)-1),b=1-abs(2*n2(u,v,90,90,2,8)-1),L=n2(u,v,6,6,4,4),s=H(floor(u*300),floor(v*300),2);set((pow(a,5)+pow(b,5))*.7,cl(.35-pow(a,5)*.4),.88+(L-.5)*.3+pow(b,6)*.16,1,s>(q.mel??1)?.55:0)},
 crush(u,v){const w=n2(u,v,3,3,3,4)-.5,r=n2(u+w*.3,v+w*.25,5,5,5,9),e=1-abs(2*r-1);set(r*3,0,.45+pow(e,2)*.95,1)},
 lace(u,v,q){const n=q.n||4,x=fr(u*n)-.5,y=fr(v*n)-.5,d=sqrt(x*x+y*y),a=atan2(y,x),pet=.3+.09*cos(a*8),r1=abs(d-pet)<.022,r2=abs(d-.13)<.02,sp=d<.3&&d>.13&&abs(sin(a*8))<.16,co=abs(abs(x)-.5)+abs(abs(y)-.5),r3=abs(sqrt((abs(x)-.5)**2+(abs(y)-.5)**2)-.17)<.025,net=min(fr((u+v)*n*9),fr((u-v)*n*9+4))<.24,fill=d<.08||sqrt((abs(x)-.5)**2+(abs(y)-.5)**2)<.09,on=r1||r2||sp||r3||fill;const t=n2(u,v,220,220,2,3);set(on?1.4+(t-.5)*.4:net&&d>pet?.6:-1,on?0:net&&d>pet?.25:1,1,1)},
 damask(u,v,q){const n=q.n||3,Y=v*n,o=floor(Y)%2*.5,x=fr(u*n+o)-.5,y=fr(Y)-.5,ax=abs(x),d=sqrt(x*x+y*y),a=atan2(y,ax),og=abs(ax-(.25+.2*cos(y*T)))<.018,lf=.17+.11*cos(a*5)+.05*cos(a*10),fl=d<lf&&d>.05,ve=abs(sin(a*5))<.12&&fl,cu=abs(sqrt((ax-.27)**2+(abs(y)-.28)**2)-.075)<.022,on=(fl&&!ve)||og||cu,N=260,th=on?.5+.5*sin(v*T*N):.5+.5*sin(u*T*N);set((on?.5:0)+th*.1,on?1:0,.95+th*.07,on?.6:1)},
 camo(u,v,q){const a=n2(u,v,5,6,4,3),b=n2(u,v,6,5,4,19),c=n2(u,v,6,7,4,37),i=c>.6?3:b>.56?2:a>.5?1:0,N=170,tw=(floor(u*N)+floor(v*N))%3<1;thread(u,v,N,0,tw,1,0,i)},
 jogak(u,v,q){const n=6;let X=floor(u*n),Y=floor(v*n),x=u*n-X,y=v*n-Y,id;const f=H(X,Y,11);if(f<.35){const k=x<.5?0:1;id=H(X*2+k,Y,12);x=fr(x*2)}else if(f<.7){const k=y<.5?0:1;id=H(X,Y*2+k,13);y=fr(y*2)}else id=H(X,Y,14);const d=min(x,1-x,y,1-y),s=d<.035,N=140,a=sin(u*T*N),b=sin(v*T*N);set(s?.9:(a+b)*.09,0,(s?.8:.95+(a*b)*.05)*(.94+fr(id*17)*.12),1,0,floor(id*7.99))},
// ── 가죽·동물 ──
 leather(u,v,q){const n=q.n||24,wx=(n2(u,v,10,10,3,2)-.5)*.05,wy=(n2(u,v,10,10,3,5)-.5)*.05;vor(u+wx,v+wy,n,n,2);const e1=sm(0,.3,V.e),f=H(V.id,1,1);vor(u+wx,v+wy,n*2,n*2,12);const e2=sm(0,.3,V.e),L=n2(u,v,3,3,5,7),wr=q.wr?sm(.8,1,1-abs(2*n2(u,v,3,5,4,33)-1)):0,h=e1*.7+e2*.35;set(h*(q.a??1.5)-wr*(q.wr||0)*2,cl(.5-h*.55+wr*.3+(L-.5)*(q.st??.7)),.86+h*.13+f*.05,1.1-h*.2+(L-.5)*.3)},
 nubuck(u,v,q){const f=n2(u,v,230,230,2,3),L=n2(u,v,3,4,4,8),M=n2(u,v,7,9,3,18);set((f-.5)*.5,cl((L-.5)*.8),.95+(L-.5)*.35+(M-.5)*.2+(f-.5)*.14,1)},
 pebble(u,v,q){vor(u,v,q.n||34,q.n||34,2,.9);const e=sm(.02,.4,V.e);set(pow(e,.6)*1.4,cl(.6-e),.8+e*.24,1.15-e*.25)},
 croc(u,v,q){const wx=(n2(u,v,5,5,2,1)-.5)*.05;vor(u+wx,v,5,10,5,.45);const e=sm(.02,.22,V.e),w=n2(u,v,30,60,3,3);set(pow(e,.55)*3+(w-.5)*.3*e,1-e,.72+e*.36,1.2-e*.35)},
 ostrich(u,v){const L=n2(u,v,40,40,4,5),d=n2(u,v,2,2,2,8);vor(u,v,11,11,1,.75);const on=H(V.id,2,2)<.3+d*.9,b=on?sm(.2,.06,V.d1):0,hole=on?sm(.05,.02,sqrt(V.dx**2+(V.dy-.03)**2)):0;set(b*2.6-hole*2+(L-.5)*.5,cl(b*.25+hole+(L-.5)*.4),1-b*.06-hole*.4,1-b*.15)},
 leopard(u,v){const wx=(n2(u,v,20,20,3,1)-.5)*.03,wy=(n2(u,v,20,20,3,2)-.5)*.03;vor(u+wx,v+wy,8,8,3,.8);const d=V.d1,f=H(V.id,2,9),a=atan2(V.dy,V.dx),R=.27+f*.07,gap=sin(a*3+f*T)>.62||sin(a*2+f*9)>.93,ring=d>R-.09&&d<R+.03&&!gap,fi=n2(u,v,240,40,2,4),bg=n2(u,v,3,3,3,6);set((fi-.5)*.5,ring?1:d<R?.0:0,.88+(fi-.5)*.3+(bg-.5)*.3,1,!ring&&d<R-.05?.65:0)},
 zebra(u,v){const w=(n2(u,v,3,2,3,2)-.5)*2.4,t=sin((v*8+w+sin(u*T*2)*.25)*T),k=n2(u,v,4,4,3,8),fi=n2(u,v,30,240,2,4);set((fi-.5)*.5,sm(-.06,.06,t+(k-.5)*1.1),.95+(fi-.5)*.25,1)},
 giraffe(u,v){const wx=(n2(u,v,9,9,3,3)-.5)*.035,wy=(n2(u,v,9,9,3,4)-.5)*.035;vor(u+wx,v+wy,6,6,8,.8);const l=sm(.13,.09,V.e),fi=n2(u,v,240,40,2,4),c=sm(.1,.6,V.e);set((fi-.5)*.4,1-l,l>.5?1:.82+c*.22+H(V.id,1,1)*.14+(fi-.5)*.2,1)},
 cow(u,v){const a=n2(u,v,2,2,5,5),fi=n2(u,v,240,50,2,4);set((fi-.5)*.5,sm(.5,.52,a),.95+(fi-.5)*.22,1)},
 scales(u,v,q){const n=q.n||12,r=2*n;let bd=null;for(let k=0;k<3;k++){const Y=floor(v*r)-k+1,o=mod(Y,2)*.5,x=u*n+o,X=floor(x),dx=x-X-.5,dy=(v*r-Y)*.5+.05,d=sqrt(dx*dx+dy*dy*.72);if(d<.54){bd=[d,mod(X,n),mod(Y,r),dx,dy];break}}if(!bd)return set(-1,1,.4,1);const [d,X,Y,dx,dy]=bd,f=H(X,Y,2),e=sm(.54,.44,d),g=n2(u,v,60,60,2,3),keel=q.keel?sm(.05,0,abs(dx))*.5:0;set(e*(.6+(1-d))*(q.a??1.3)+keel,cl(1-e*.95+(.3-dy)*.35),.72+f*.22+dy*.35+(g-.5)*.1,1-e*.15)},
 python(u,v,q){P.scales(u,v,{n:q.n||22,a:.9});const w=(n2(u,v,8,8,2,3)-.5)*.1,x=abs(fr(u*3+w)-.5),y=abs(fr(v*3+w)-.5),d=x+y,b=d<.2?.0:d<.3?1:d<.42?.35:.0;O[1]=cl(O[1]*.5+b*.85);O[4]=d>.42?.45:0},
// ── 자연·식품 ──
 grass(u,v,q){let h=0,id=0,t=0;for(let k=0;k<3;k++){strands(u,v,q.g||26,1,.1,1.57+(q.lean||0),q.sp??1.3,7+k*11);const z=S.h+k*.18;if(S.on&&z>h){h=z;id=S.id*3+k;t=S.t}}const f=H(id,1,1),L=n2(u,v,4,4,3,5);set(h*2.2,h?cl(.5-h*.45+(f-.5)*.3):1,h?.55+h*.45+(L-.5)*.3+t*-.12:.4,1,f>.88?(q.dry??.35):0)},
 straw(u,v,q){let h=0,id=0;for(let k=0;k<6;k++){strands(u,v,q.g||13,1,.11,q.ang??0,q.sp??1.1,5+k*7);const z=S.h+k*.2;if(S.on&&z>h){h=z;id=S.id*3+k}}const f=H(id,2,1);const bg=n2(u,v,8,90,3,4);set(h*2.4,h?cl(.6-h*.5+(f-.5)*.5):cl(.55+(bg-.5)),h?.62+h*.35+f*.16:.62+(bg-.5)*.5,1)},
 moss(u,v){const a=n2(u,v,8,8,3,3);vor(u,v,46,46,4);const d=1-min(1,V.d1*1.5),f=H(V.id,1,1),s=n2(u,v,200,200,2,9);set(a*4+d*1.6+(s-.5)*.8,cl(.95-a*.7-d*.5),.6+a*.35+d*.3+(s-.5)*.35,1,f>.9?.3:0)},
 bark(u,v,q){const w=(n2(u,v,5,3,3,2)-.5)*.12;vor(u+w,v+w*.4,q.n||9,3,6,.95);const e=sm(.02,.38,V.e),f=n2(u,v,60,12,5,4),L=n2(u,v,14,5,4,9);set(e*3+f*1.8+L,cl(1-e*.8-(f-.5)*.6),.55+e*.38+(f-.5)*.6,1)},
 leaf(u,v,q){const n=q.n||2,x=fr(u*n)-.5,ax=abs(x),m=q.m||7,s=fr(v*m+(x>0?.5:0)-ax*(q.sl??2)),mid=sm(.022,.006,ax),sv=sm(.06,.015,min(s,1-s))*sm(.5,.3,ax);vor(u,v,44,44,3);const net=sm(.12,0,V.e)*.35,L=n2(u,v,4,4,4,8),p=sin(s*PI);set(p*1.6+mid*1.4-net*.5-sv*.6,cl(.35-p*.35+(L-.5)*.5),.86+p*.16+(L-.5)*.2,1+(L-.5)*.3,cl(mid*.75+sv*.5+net*.12))},
 coral(u,v){vor(u,v,18,18,13,.7);const d=V.d1,h=sm(.34,.22,d),a=atan2(V.dy,V.dx),sp=(.5+.5*cos(a*10)),L=n2(u,v,60,60,3,2);set(sm(.24,.4,d)*2.2+(L-.5)*.5+h*sp*.6,cl(h*(1-sp*.45)),.95+(L-.5)*.2-h*.15,1)},
 orange(u,v){vor(u,v,40,40,3,.9);const d=sm(.38,.05,V.d1),L=n2(u,v,4,4,4,6),f=H(V.id,1,1);vor(u,v,75,75,5);const d2=sm(.35,.05,V.d1);set(-d*(.7+f*.7)-d2*.3+L*.6,cl(d*.45+(L-.5)*.5),1+(L-.5)*.12,1)},
 seeds(u,v,q){hexc(u,v,q.n||10);const w=sm(.38,.16,V.d1),dx=V.dx,dy=V.dy,s=sqrt((dx/.06)**2+((dy)/.1)**2)<1,L=n2(u,v,5,5,4,4);set(s?-.1:-w*2.2+(L-.5)*.4,s?1:0,s?.8+dy*2:.8+(1-w)*.2+(L-.5)*.2,s?1.4:1)},
 waffle(u,v,q){const n=q.n||5,x=fr(u*n),y=fr(v*n),d=min(x,1-x,y,1-y),r=sm(.2,.09,d),L=n2(u,v,8,8,5,3),f=n2(u,v,90,90,3,5);set(r*3.2+(f-.5)*.7,cl(.55-r*.5+(L-.5)*1.1),.78+r*.25+(L-.5)*.3,1)},
 cracker(u,v,q){const n=q.n||5,x=fr(u*n)-.5,y=fr(v*n)-.5,d=sqrt(x*x+y*y),h=sm(.075,.045,d),L=n2(u,v,7,7,5,3),f=n2(u,v,70,70,4,5),s=H(floor(u*170),floor(v*170),2)>.985;set((L-.5)*2-h*2.4-sm(.2,.06,d)*.6+(f-.5)*.8+(s?.8:0),cl((L-.45)*1.7+h*.6),.94-h*.3+(f-.5)*.25,1,s?.8:0)},
 crumb(u,v,q){const g=q.g||10,L=n2(u,v,5,5,5,3),f=n2(u,v,60,60,4,5);let ho=0;for(let k=0;k<3;k++){vor(u+(n2(u,v,20,20,2,k)-.5)*.03,v+(n2(u,v,20,20,2,k+4)-.5)*.03,g*(k+1),g*(k+1),30+k);ho=max(ho,sm(.36*H(V.id,1,1)+.05,.05,V.d1)*(1-k*.2))}set((L-.5)*1.4+(f-.5)*.9-ho*2.2,cl((L-.42)*1.3+ho*.5),.95+(f-.5)*.3-ho*.1,1)},
 cookie(u,v,q){const L=n2(u,v,8,8,5,3),f=n2(u,v,70,70,4,5),c=sm(.9,1,1-abs(2*n2(u,v,5,5,3,9)-1));vor(u,v,7,7,4,.9);const ch=H(V.id,1,1)>.35&&V.e>.22&&V.d1<.3;set(ch?1.6+(f-.5)*.3:(L-.5)*2.6+(f-.5)*1.1-c*1.6,ch?1:cl((L-.5)*.6+c*.4),ch?.9+(f-.5)*.3:.95+(f-.5)*.3,ch?.5:1)},
 choco(u,v,q){const n=q.n||3,X=fr(u*n),Y=fr(v*n),d=min(X,1-X,Y,1-Y),b=sm(0,.13,d),L=n2(u,v,6,6,4,3),x=X-.5,y=Y-.5,in_=abs(max(abs(x),abs(y))-.27)<.012;set(b*4+(L-.5)*.3-(in_?.5:0),0,.84+b*.16+(L-.5)*.1,1)},
 sprinkle(u,v,q){let c=-1,h=0;for(let k=0;k<2;k++){strands(u,v,15,.4,.075,0,6.28,4+k*9);if(S.on&&H(S.id,8,k)>.3){c=floor(H(S.id,3,k)*4.99);h=S.h}}const L=n2(u,v,4,4,4,3);set(c>=0?2+h*2:L*1.4,0,c>=0?.85+h*.25:1,c>=0?.7:1,0,c)},
 melon(u,v){const w=(n2(u,v,14,7,4,7)-.5)*.75,x=fr(u*8)-.5,d=abs(x)+w*.28,L=n2(u,v,30,30,4,3),n=sm(.27,.2,d);set((L-.5)*.35,cl(n*(.75+(L-.5)*1.3)),.95+(L-.5)*.35,1)},
 cream(u,v,q){const w=(n2(u,v,2,2,3,3)-.5)*2.2,a=fr(v*(q.n||5)+w),h=pow(sin(a*PI),.7),b=(n2(u,v,3,20,3,8)-.5);set(h*(q.a??5)+b*2,cl(.3-h*.35),.94+h*.07,1)},
 sponge(u,v){let ho=0;for(let k=0;k<4;k++){const g=[8,14,24,40][k];vor(u,v,g,g,k*7+2);ho=max(ho,sm(.42*H(V.id,1,1)+.08,.1,V.d1)*(1-k*.12))}const f=n2(u,v,120,120,2,3);set(-ho*3+(f-.5)*.6,ho,.95-ho*.2+(f-.5)*.12,1)},
 water(u,v,q){let h=0;for(let k=0;k<4;k++){const f=2<<k;h+=(1-abs(2*n2(u,v,f,f,2,k*9+3)-1))/(k*1.4+1)}set(h*(q.a??3),cl(h*.5-.6),1,1,sm(1.9,2.3,h)*(q.foam??0))},
// ── 종이·포장 ──
 paper(u,v,q){const f=n2(u,v,200,200,3,3),L=n2(u,v,6,6,5,5);let fi=0,t=0;const D=q.fib??.4;for(let k=0;k<2;k++){strands(u,v,q.g||16,1,.018,k*1.3,6.28,8+k*5);if(S.on&&H(S.id,3,k)<D){fi=1;t=H(S.id,5,k)}}set((f-.5)*(q.a??.4)+(L-.5)*(q.L??.4)+fi*.4,cl((L-.5)*.5+(fi&&t>.5?(q.dk??.35):0)),.98+(f-.5)*(q.c??.07)+(L-.5)*.1,1,fi&&t<=.5?(q.lt??.4):0)},
 bubble(u,v,q){hexc(u,v,q.n||7);const d=V.d1/.44,h=d<1?pow(1-d*d*d*d,.5):0,w=n2(u,v,20,20,3,3);set(h*(q.a??6)+(w-.5)*(q.w??.5),0,d<1?1:.95,d<1?.8:1.2)},
 studs(u,v,q){const n=q.n||20,x=fr(u*n)-.5,y=fr(v*n)-.5,d=sqrt(x*x+y*y)/(q.r??.36),h=d<1?sqrt(1-d*d):0;set(h*(q.a??2),0,.88+h*.14,1-h*.15)},
 lattice(u,v,q){const n=q.n||14,a=abs(fr((u+v)*n)-.5)*2,b=abs(fr((u-v)*n)-.5)*2;set((min(a,b))*(q.a??2),0,.92+min(a,b)*.1,1)},
 bead(u,v,q){vor(u,v,q.g||26,q.g||26,3,.55);const r=min(1,V.d1/.56),h=sqrt(1-r*r),f=H(V.id,1,1);set(h*(q.a??5),cl(1-h*1.5),(.62+h*.38)*(.88+f*.2),1,f>.85?.35:0)},
// ── 광학 ──
 pearl(u,v,q){const L=n2(u,v,2,2,4,3),M=n2(u,v,5,7,4,9);set((L-.5)*(q.a??1.2)+(M-.5)*.25,cl((L-.4)*(q.st??1)),1+(M-.5)*.06,1+(M-.5)*.4,cl((M-.55)*3)*(q.c3??.5))},
 nacre(u,v,q){vor(u+(n2(u,v,6,6,3,1)-.5)*.05,v+(n2(u,v,6,6,3,2)-.5)*.05,q.n||6,q.n||6,3);const f=H(V.id,1,1),a=f*T,b=n2(u+V.dx*.03,v,3,26,3,4),e=V.e<.025;set((V.dx*cos(a)+V.dy*sin(a))*1.1+(b-.5)*1.2,0,(e?.55:1)*(.9+(b-.5)*.35),1,0,cl(f*2.6+b*2.4,0,4.99))},
 glitter(u,v,q){const g=q.g||70;hexc(u,v,g);const f=H(V.id,1,1),a=H(V.id,2,1)*T,k=V.e>.12;set(k?(V.dx*cos(a)+V.dy*sin(a))*(.5+f)*(q.a??2.2):-.3,k?cl(f*1.2-.2):1,k?.65+f*.7:.5,k?.7:1.5,f>.86?.7:0)},
 holo(u,v,q){const n=q.n||4,x=fr(u*n)-.5,y=fr(v*n)-.5,a=(atan2(y,x)/T+1)*2,d=sqrt(x*x+y*y);set(sin(d*T*30)*.05,0,1,1,0,fr(a+d*2)*4.99)},
 waferp(u,v,q){const n=q.n||10,x=fr(u*n),y=fr(v*n),l=min(x,1-x,y,1-y)<.025;const X=floor(x*24),Y=floor(y*24),b=H(floor(X/6),floor(Y/4),3),ce=(X%(2+floor(b*4))===0)||(Y%(3+floor(b*3))===0);set(l?-.4:ce?.1:0,l?1:b*.7,l?.45:ce?1.25:.85,l?1.6:1,!l&&ce?.35:0)},
 carbon(u,v,q){const n=(q.n||10)*4,x=u*n,y=v*n,X=floor(x),Y=floor(y),o=mod(X-Y,4)<2,ac=o?fr(x):fr(y),R=sin(ac*PI),al=o?mod(Y-X,4)+fr(y):mod(X-Y,4)+fr(x),f=n2(u,v,o?700:60,o?60:700,1,3);set(R*.55+(f-.5)*.15,0,(o?1.25:.72)*(.72+R*.35)+(f-.5)*.3,1)},
 forged(u,v,q){let h=0,id=0,l=0;for(let k=0;k<3;k++){vor(u+(n2(u,v,12,12,2,k)-.5)*.03,v,7+k*2,7+k*2,4+k*5);const z=H(V.id,7,k);if(z>h){h=z;id=V.id+k;const a=H(id,2,1)*T;l=sin((V.dx*cos(a)+V.dy*sin(a))*46)}}const f=H(id,9,1);set(l*.05,0,.45+f*1.1+l*.12,.85+f*.3)},
 circuit(u,v,q){const g=q.n||36,X=floor(u*g),Y=floor(v*g),x=fr(u*g)-.5,y=fr(v*g)-.5,B=H(floor(X/6),floor(Y/6),5),dir=B>.5,p=dir?X:Y,on=H(p,floor((dir?Y:X)/(4+floor(B*8))),3)>.38,li=on&&abs(dir?x:y)<.17,d=sqrt(x*x+y*y),via=H(X,Y,2)>.93,pad=via&&d<.4,ho=via&&d<.17,chip=H(floor(X/6),floor(Y/6),9)>.86,cx=fr(u*g/6),cy=fr(v*g/6);
  if(chip&&cx>.2&&cx<.8&&cy>.25&&cy<.75)return set(2.4,1,.5,1.1);if(chip&&cx>.2&&cx<.8&&cy>.15&&cy<.85&&fr(cx*15)<.55)return set(1,0,1.1,.5,1);set(ho?-1:pad?.6:li?.35:0,ho?1:0,ho?.2:li&&!pad?1.35:1,pad?.4:1,pad&&!ho?1:0)},
 grid(u,v,q){const n=q.n||10,x=fr(u*n),y=fr(v*n),d=min(x,1-x,y,1-y),l=sm(.03,.012,d),g=sm(.16,0,d)*.35,d2=min(fr(u*n*4),fr(v*n*4))<.04?.12:0;set(l*.2,cl(l+g+d2),1,1-l*.4)},
// ── 한국 전통 ──
 najeon(u,v,q){const n=q.n||3,X=floor(u*n),Y=floor(v*n),x=fr(u*n)-.5,y=fr(v*n)-.5,d=sqrt(x*x+y*y),a=atan2(y,x),pt=.27+.075*abs(cos(a*3)),fl=d<pt&&d>.075&&abs(sin(a*3))>.09,co=d<.055,sx=abs(x)-.5,sy=abs(y)-.5,ds=sqrt(sx*sx+sy*sy),sm2=ds<.13+.04*abs(cos(atan2(sy,sx)*2.5))&&ds>.035,st=abs(ds-.24)<.007||abs(d-.4)<.006,on=fl||co||sm2||st;const g=n2(u,v,46,46,2,3),k=floor((a/T+.5)*6);set(on?.12:0,0,on?.9+(g-.5)*.4:1,on?.7:1,0,on?1+cl(fr(k*.37+g*1.2)*4,0,3.9):0)},
 dancheong(u,v,q){const n=q.n||2,x=fr(u*n)-.5,y=fr(v*n)-.5,d=sqrt(x*x+y*y),a=atan2(y,x),p=abs(cos(a*4)),R=(b,w)=>b+w*p;let c;if(d<.05)c=3;else if(d<.075)c=5;else if(d<R(.13,.05))c=d>R(.13,.05)-.014?5:1;else if(d<R(.21,.055))c=d>R(.21,.055)-.014?5:2;else if(d<R(.3,.06))c=d>R(.3,.06)-.014?5:4;else if(d<.4)c=d>.386?5:0;else{const e=sqrt((abs(x)-.5)**2+(abs(y)-.5)**2);c=e<.07?3:e<.12?1:e<.135?5:e<.2?2:e<.215?5:0}const f=n2(u,v,3,150,2,4);set((c===5?.25:0)+(f-.5)*.2,0,.95+(f-.5)*.2,1,0,c)},
 changho(u,v,q){const n=q.n||4,x=fr(u*n),y=fr(v*n),w=.045,a=min(x,1-x)<w,b=min(y,1-y)<w,c=min(abs(x-.5),abs(y-.5))<w*.7,on=a||b||c;if(on){const f=n2(u,v,a?200:8,a?8:200,2,3);return set(3,1,.85+(f-.5)*.4,1)}P.paper(u,v,{fib:.7,g:14,a:.5})},
 buncheong(u,v,q){const br=n2(u,v,3,90,3,4),m=n2(u,v,4,6,5,9),t=sm(.42,.56,br*.6+m*.4);set(t*.5+(br-.5)*.5,1-t,.95+(br-.5)*.2,1)},
 onggi(u,v,q){const w=(n2(u,v,3,3,3,4)-.5),y=fr(v*(q.n||7)+w*.25),r=pow(abs(sin(y*PI)),.5),L=n2(u,v,5,7,5,6),dr=sm(.55,.7,n2(u,v,14,3,4,12));set(r*1.1+(L-.5)*.6,cl((L-.45)*1.2+dr*.4),.9+(L-.5)*.35,1+(L-.5)*.5)},
}
function thread(u,v,N,t,over,b=1,t3=0,pal=-1){const a=fr(u*N)-.5,c=fr(v*N)-.5,R=sqrt(max(0,1-((over?a:c)/.5)**2)),f=n2(u,v,240,240,1,5);set(R*.7+(f-.5)*.35,t,b*(.8+R*.2+(f-.5)*.2),1,t3,pal)}
function plank(al,ac,L,f,g){const e=min(ac,1-ac),e2=min(al,L-al),mo=e<g||e2<g,fi=fib(al,ac,f),r=fr(ac*(1.5+f*2)+vn(al*.5+f*40,ac*2,999,999,3)*2),lt=pow(r,3);if(mo)return set(-1.4,1,.3,1.2);set((fi-.5)*.22-lt*.08+sm(g,g*3,min(e,e2))*.25,cl(lt*.3+(fi-.5)*.7+(f-.5)*.35+.1),.86+f*.26,1)}
// 색·노멀·거칠기 픽셀 (n×n RGBA 3장)
function gen(s,n){
 const N=n*n,color=new Uint8ClampedArray(N*4),normal=new Uint8ClampedArray(N*4),rough=new Uint8ClampedArray(N*4),h=new Float32Array(N)
 const q=s.q||{},A=hx(s.hex),B=s.hex2?hx(s.hex2):A.map(v=>v*.42),C=hx(s.hex3||'#ffffff'),pal=q.pal&&q.pal.map(hx),f=P[s.pattern],dim=q.dim??((s.metal||0)>.5?1:.86)
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){f(i/n,j/n,q,i,j);const k=j*n+i,a=k*4,t=O[1],t3=O[4];h[k]=O[0];let X=A,Y=B,tt=t
  if(pal&&O[5]>=0){const p=O[5],p0=floor(p);X=pal[min(p0,pal.length-1)];Y=q.blend?pal[(p0+1)%pal.length]:X;tt=q.blend?p-p0:0}
  for(let c=0;c<3;c++){let v=X[c]*(1-tt)+Y[c]*tt;color[a+c]=(v*(1-t3)+C[c]*t3)*O[2]}
  for(let c=0;c<3;c++)color[a+c]*=dim
  rough[a]=rough[a+1]=rough[a+2]=200*O[3];color[a+3]=rough[a+3]=255}
 const k=(q.bump??1)*n/512
 for(let j=0;j<n;j++){const u=(j+n-1)%n*n,d=(j+1)%n*n,r=j*n;for(let i=0;i<n;i++){const a=(r+i)*4,x=(h[r+(i+n-1)%n]-h[r+(i+1)%n])*k,y=(h[d+i]-h[u+i])*k,z=127/sqrt(x*x+y*y+1);normal[a]=128+x*z;normal[a+1]=128+y*z;normal[a+2]=128+z;normal[a+3]=255}}
 return {color,normal,rough,n}}
return {P,gen}}
if(typeof module!=='undefined')module.exports=pbrCore
