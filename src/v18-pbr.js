// ───────── v18: 3D 소재 확장 · 새 패턴 생성기 + 소재 120종 ─────────
(()=>{
if(typeof surfaceMaps!=='function'||typeof mats==='undefined')return
const {floor,sin,cos,abs,sqrt,min,max,PI,pow,exp}=Math,T=PI*2
const hx=s=>s.slice(1).match(/../g).map(v=>parseInt(v,16))
const fr=x=>x-floor(x),cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,sm=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)}
function H(x,y,s){let h=Math.imul(x*374761393+y*668265263+s*1442695041,1274126177);h^=h>>>13;h=Math.imul(h,1274126177);return((h^h>>>16)>>>0)/4294967296}
// 주기 노이즈 (타일 이음새 없음)
function vn(x,y,P,s=0){const xi=floor(x),yi=floor(y),xf=x-xi,yf=y-yi,u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf),m=k=>((k%P)+P)%P
 const a=H(m(xi),m(yi),s),b=H(m(xi+1),m(yi),s),c=H(m(xi),m(yi+1),s),d=H(m(xi+1),m(yi+1),s);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v}
function fbm(x,y,P,o=4,s=0){let t=0,a=.5,f=1;for(let i=0;i<o;i++){t+=a*vn(x*f,y*f,P*f,s+i*7);a*=.5;f*=2}return t/(1-pow(.5,o))}
const V={d1:0,d2:0,id:0,cx:0,cy:0}
function vor(x,y,P,s=0,jit=1){const xi=floor(x),yi=floor(y);let d1=9,d2=9,id=0,cx=0,cy=0
 for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){const gx=xi+i,gy=yi+j,mx=((gx%P)+P)%P,my=((gy%P)+P)%P,px=gx+.5+(H(mx,my,s)-.5)*jit,py=gy+.5+(H(mx,my,s+3)-.5)*jit,d=(px-x)**2+(py-y)**2
  if(d<d1){d2=d1;d1=d;id=mx*131+my;cx=px;cy=py}else if(d<d2)d2=d}
 V.d1=sqrt(d1);V.d2=sqrt(d2);V.id=id;V.cx=cx;V.cy=cy;return V}
// 패턴: (u,v ∈ 0~1, q = 소재) → O = [높이, 섞임(0=색1,1=색2), 밝기, 거칠기, 색3 섞임]
const O=[0,0,1,1,0]
const set=(h,t,b=1,m=1,t3=0)=>{O[0]=h;O[1]=t;O[2]=b;O[3]=m;O[4]=t3}
const P={
 diamond(u,v){const n=10,x=u*n,y=v*n,cx=fr(x)-.5,cy=fr(y)-.5,odd=(floor(x)+floor(y))%2,a=odd?.7:-.7,lx=cx*cos(a)-cy*sin(a),ly=cx*sin(a)+cy*cos(a),r=(lx/.36)**2+(ly/.09)**2;set(r<1?(1-r)*1.6:0,0,r<1?1.06:.96,r<1?.8:1.05)},
 dots(u,v,q){const n=q.n||16,x=fr(u*n+(floor(v*n)%2)*.5)-.5,y=fr(v*n)-.5,d=sqrt(x*x+y*y),hole=d<.27;set(hole?-1.4:0,hole?1:0,hole?.15:1,hole?1.2:1)},
 dimple(u,v){vor(u*14,v*14,14,4,.9);const d=V.d1;set(-(1-d*d)*1.4+V.d2*.2,0,.94+d*.1,.9+d*.25)},
 damascus(u,v){const w=fbm(u*4,v*4,4,4,2)*2.2,t=sin((v*14+w)*T*.5+sin(u*T*2)*1.2);set(t*.25,sm(-.2,.2,t),1,1+t*.15)},
 heat(u,v){const t=fr(u*.9+v*.6+fbm(u*3,v*3,3,3,5)*.5);set(fbm(u*30,v*30,30,2)*.2,t,1,.9,0)},
 corrug(u,v){const t=sin(u*T*12);set(t*1.6,0,.94+t*.06,1)},
 mesh(u,v){const n=12,x=u*n,y=v*n*1.1547,row=floor(y),cx=fr(x+(row%2)*.5)-.5,cy=fr(y)-.5,d=max(abs(cx)*1.15+abs(cy)*.5,abs(cy))*1.4;const hole=d<.55;set(hole?-1.6:.1,0,hole?.08:1,1)},
 flake(u,v,q,i,j){const f=H(i,j,9),s=f>.86;set(s?.6:fbm(u*8,v*8,8,2,1)*.06,0,s?1.35:1+(f-.5)*.06,s?.55:1)},
 stucco(u,v,q){const s=q.n||20;set(fbm(u*s,v*s,s,5,3)*1.4,0,.95+fbm(u*s,v*s,s,3,8)*.1,1)},
 crystal(u,v,q){const s=q.n||7;vor(u*s,v*s,s,11,1);const e=sm(0,.08,V.d2-V.d1),f=H(V.id,1,2);set((f*.8+.2)*e+(1-e)*-.4,f*.6,.75+f*.45+(1-e)*-.25,.7+(1-e)*.5)},
 agate(u,v){const w=fbm(u*3,v*3,3,4,6)*3,t=fr(w*3);set(t*.2,sm(.4,.6,t)*.6+sm(.85,.95,t)*.4,1,1)},
 lapis(u,v,q,i,j){const w=fbm(u*6,v*6,6,4,1),fl=H(i,j,4)>.985;set(w*.3,cl(w*1.4-.3),fl?1:1,fl?.4:1,fl?1:0)},
 marble(u,v){let w=fbm(u*4,v*4,4,5,13)*5;const t=abs(sin((u+v)*T+w)),vein=pow(1-t,9)+pow(1-abs(sin((u*2-v)*T+w*1.7)),24)*.6;set(-vein*.15,cl(vein*1.3),1,1+vein*.3)},
 chatoyant(u,v){const w=fbm(u*2,v*6,2,4,9)*4,t=sin(v*T*8+w);set(t*.2,sm(-.6,.6,t),1+t*.12,1)},
 terrazzo(u,v,q){vor(u*18,v*18,18,7,1);const f=H(V.id,5,1),chip=V.d1<.26+f*.12&&f>.35;set(chip?.05:0,chip?(f>.7?1:.5):0,chip?1:.97+fbm(u*40,v*40,40,2)*.06,1,chip&&f>.86?1:0)},
 crack(u,v){vor(u*8,v*8,8,2,1);const e=V.d2-V.d1,g=sm(0,.07,e);set(g*1.2-1.2+fbm(u*20,v*20,20,3)*.3,1-g,.85+g*.15,1)},
 lava(u,v){vor(u*7,v*7,7,6,1);const e=V.d2-V.d1,g=sm(0,.1,e);set(g*1.4+fbm(u*24,v*24,24,3)*.3,0,g*.9+.1+(1-g)*1.6,1,1-g)},
 brick(u,v,q){const r=q.rows||8,c=q.cols||4,y=v*r,row=floor(y),x=u*c+(row%2)*.5,gx=fr(x),gy=fr(y),gr=q.g||.05,mo=gx<gr*.5||gx>1-gr*.5||gy<gr||gy>1-gr,f=H(floor(x)%c,row,2);set(mo?-1:fbm(u*30,v*30,30,2)*.3,mo?1:0,mo?1:.9+f*.18,mo?1.2:1)},
 tiles(u,v,q){const n=q.n||8,gx=fr(u*n),gy=fr(v*n),g=.04,mo=gx<g||gx>1-g||gy<g||gy>1-g,f=H(floor(u*n),floor(v*n),3),bow=sin(gx*PI)*sin(gy*PI);set(mo?-1:bow*.5+fbm(u*n*3,v*n*3,n*3,2)*.3,mo?1:0,mo?1:.82+f*.3+bow*.05,mo?1.2:.9)},
 hex(u,v,q){const n=q.n||9,x=u*n,y=v*n*1.1547,row=floor(y),cx=fr(x+(row%2)*.5)-.5,cy=(fr(y)-.5),d=max(abs(cx)+abs(cy)*.577*0,abs(cx)*.866+abs(cy)*.5*1.15)*1.2;vor(u*n,v*n*1.1547,n,0,0);const e=V.d2-V.d1,mo=e<.06,f=H(V.id,4,0);set(mo?-1:(q.raise?sm(.06,.3,e)*1.2:.2),mo?1:0,mo?1:.9+f*.15,mo?1.2:1)},
 herring(u,v,q){const n=8,x=u*n,y=v*n*2,col=floor(x),dir=col%2?1:-1,s=fr(x),yy=y+dir*s,row=floor(yy),gy=fr(yy),f=H(col,row,1),mo=gy<.04||s<.03||s>.97;const w=sin((gy*6+f*20+fbm(u*20,v*60,20,2)*2)*T);set(mo?-1:w*.12,mo?1:.15+w*.1+f*.2,mo?.7:.85+f*.25,1)},
 chevron(u,v){const n=8,x=u*n,col=floor(x),s=fr(x),yy=v*n*2+abs(s-.5)*1.6,row=floor(yy),gy=fr(yy),f=H(col,row,8),mo=gy<.04||s<.02||s>.98;set(mo?-1:sin((gy*5+f*9)*T)*.1,mo?1:f*.3,mo?.7:.85+f*.25,1)},
 parquet(u,v){const n=6,cx=floor(u*n),cy=floor(v*n),sx=fr(u*n),sy=fr(v*n),vert=(cx+cy)%2,a=vert?sx:sy,b=vert?sy:sx,slat=floor(a*4),ga=fr(a*4),f=H(cx*4+slat,cy,2),mo=ga<.04||sx<.015||sy<.015;set(mo?-1:sin((b*3+f*7)*T)*.1,mo?1:f*.3,mo?.7:.85+f*.25,1)},
 checker(u,v){const n=8,c=(floor(u*n)+floor(v*n))%2,gx=fr(u*n),gy=fr(v*n),mo=gx<.02||gy<.02;set(mo?-.6:0,c,mo?.85:1,.9)},
 mosaic(u,v){const n=22,gx=fr(u*n),gy=fr(v*n),f=H(floor(u*n),floor(v*n),6),mo=gx<.08||gy<.08;set(mo?-1:.2,mo?0:f<.5?1:0,mo?.95:.85+f*.3,mo?1.2:.6,!mo&&f>.75?1:0)},
 flagstone(u,v){vor(u*5,v*5,5,12,1);const e=V.d2-V.d1,mo=e<.05,f=H(V.id,2,3);set(mo?-1:fbm(u*20,v*20,20,4)*.8,mo?1:0,mo?.6:.8+f*.3,1)},
 wood(u,v,q){const w=fbm(u*2,v*8,2,4,q.seed||3)*2.5,r=fr((u*7+w)*3),ring=pow(r,3),pl=floor(v*5),pg=fr(v*5)<.012;set(pg?-1:ring*.2,ring*.55+H(pl,1,2)*.25,pg?.55:.95+ring*.06,1)},
 charred(u,v){vor(u*10,v*22,10,9,1);const e=V.d2-V.d1;set(e*.8+fbm(u*6,v*24,6,3)*.5,0,.8+e*.4+sm(.3,.5,e)*.2,.8+e*.3)},
 slat(u,v){const n=14,s=fr(u*n),f=H(floor(u*n),0,5),mo=s<.05,node=abs(fr(v*3+f)-.5)<.02;set(mo?-1:sin(s*PI)*.4+(node?.3:0),mo?1:f*.3,mo?.6:.9+f*.15+(node?-.1:0),1)},
 quilt(u,v){const n=5,a=fr((u+v)*n),b=fr((u-v)*n),d=min(a,1-a,b,1-b),seam=d<.02,puff=sin(a*PI)*sin(b*PI);set(seam?-.5:puff*2.2,0,seam?.75:.85+puff*.18,seam?1.1:1)},
 knit(u,v,q){const n=q.n||22,x=u*n,y=v*n*1.3,cx=fr(x)-.5,cy=fr(y),side=cx<0?-1:1,ll=abs(cx)*2,arm=abs(cy-.5-ll*.4*side*0-(ll-.5)*.6);const loop=sm(.45,.1,abs(abs(cx)-.25-(cy-.5)*.35));set(loop*.9+fbm(u*n*4,v*n*4,n*4,2)*.12,0,.78+loop*.25,1)},
 tweed(u,v,q,i,j){const w=sin(u*T*60)*sin(v*T*60),f=H(i,j,3);set(w*.3+fbm(u*50,v*50,50,2)*.3,f>.7?1:0,.85+f*.25,1,f>.93?1:0)},
 hound(u,v){const n=10,x=fr(u*n)*4,y=fr(v*n)*4,xi=floor(x),yi=floor(y),base=(floor(u*n)+floor(v*n))%2;let c=(xi<2&&yi<2)?1:(xi>=2&&yi>=2)?0:((xi+yi)%2);const w=sin(u*T*160)*sin(v*T*160);set(w*.15,c,1,1)},
 tartan(u,v){const band=x=>{x=fr(x);return x<.12?1:x<.2?0:x<.24?2:x<.5?0:x<.62?1:x<.66?3:0},a=band(u*3),b=band(v*3),tw=(floor(u*120)+floor(v*120))%2,c=tw?a:b,w=sin(u*T*120)*sin(v*T*120);set(w*.15,c===1?1:0,c===2?.6:c===3?1.25:1,1,c===3?1:0)},
 gingham(u,v){const n=10,a=fr(u*n)<.5,b=fr(v*n)<.5,w=sin(u*T*140)*sin(v*T*140);set(w*.15,(a&&b)?1:(a||b)?.5:0,1,1)},
 weave(u,v,q){const n=q.n||14,x=u*n,y=v*n,ox=floor(x),oy=floor(y),over=(ox+oy)%2,s=over?fr(x):fr(y),t=over?fr(y):fr(x),thread=sin(s*PI),gap=(t<.06||t>.94);set(gap?-.8:thread*.8*(over?1:.8),over?0:.35,gap?.5:.86+thread*.16,1)},
 cane(u,v){const n=8,a=fr((u+v)*n),b=fr((u-v)*n),x=fr(u*n*2),y=fr(v*n*2),strand=min(abs(a-.5),abs(b-.5),abs(x-.5),abs(y-.5)),hole=strand>.2&&abs(a-.5)>.18&&abs(b-.5)>.18;set(hole?-1.5:sm(.25,0,strand)*.8,0,hole?.1:.9+sm(.2,0,strand)*.15,1)},
 sequin(u,v){const n=14,y=v*n,row=floor(y),x=u*n+(row%2)*.5,cx=fr(x)-.5,cy=fr(y)-.2,d=sqrt(cx*cx+cy*cy),f=H(floor(x)%n,row,7);set(d<.62?(1-d)*.8+f*.3:-.5,0,d<.62?.75+f*.5:.4,d<.62?.5:1)},
 crush(u,v){const w=fbm(u*5,v*5,5,5,4);set(w*.6,0,.7+w*.5,1)},
 leopard(u,v){vor(u*9,v*9,9,3,1);const d=V.d1,f=H(V.id,2,9),ring=d>.18&&d<.32+f*.05&&(fr(V.id*.13+atan(u,v))>.25),core=d<.2;set(0,core?.45:ring?1:0,1,1)},
 zebra(u,v){const w=fbm(u*3,v*3,3,4,2)*2.4,t=sin((u*7+w)*T);set(0,t>0?1:0,1,1)},
 giraffe(u,v){vor(u*7,v*7,7,8,1);const e=V.d2-V.d1,line=e<.12;set(line?-.1:.05,line?0:1,line?1:.9+H(V.id,1,1)*.2,1)},
 scales(u,v,q){const n=q.n||12,y=v*n,row=floor(y),x=u*n+(row%2)*.5,cx=fr(x)-.5,cy=fr(y);const d=sqrt(cx*cx+(cy+.15)**2);const edge=sm(.5,.62,d);set((1-edge)*(cy*.8)+.1,edge*.7,.8+cy*.3,1-cy*.2)},
 croc(u,v){vor(u*6,v*9,6,5,.85);const e=V.d2-V.d1,b=sm(0,.25,e);set(b*1.6,1-b,.7+b*.35,1-b*.3)},
 ostrich(u,v){vor(u*9,v*9,9,1,1);const d=V.d1,bump=d<.16;set(bump?(.16-d)*8:fbm(u*30,v*30,30,2)*.2,0,bump?.86:1,bump?.8:1)},
 pebble(u,v){vor(u*26,v*26,26,2,1);const e=V.d2-V.d1;set(sm(0,.3,e)*1,0,.9+sm(0,.3,e)*.12,1)},
 carbon(u,v,q){const n=q.n||16,x=u*n*2,y=v*n*2,d=(floor(x)+floor(y)*1)%4,over=floor((floor(x)+floor(y))/2)%2,s=over?fr(x):fr(y),t=sin((over?fr(y):fr(x))*PI);set(t*.5,0,.6+t*.55*(over?1:.75),.8)},
 forged(u,v){vor(u*7,v*7,7,4,1);const f=H(V.id,9,1),a=f*T,str=sin(((u*cos(a)+v*sin(a))*80)*T);set(str*.06,0,.55+f*.5+str*.08,.9)},
 circuit(u,v,q,i,j){const g=40,cx=floor(u*g),cy=floor(v*g),f=H(cx,cy,1),gx=fr(u*g),gy=fr(v*g),hz=f<.35&&abs(gy-.5)<.16,vt=f>.65&&abs(gx-.5)<.16,pad=H(cx,cy,2)>.94&&(gx-.5)**2+(gy-.5)**2<.12,tr=hz||vt||pad;set(tr?.4:fbm(u*80,v*80,80,2)*.05,0,tr?1:.95,tr?.45:1,tr?1:0)},
 grid(u,v){const n=12,gx=fr(u*n),gy=fr(v*n),l=min(gx,1-gx,gy,1-gy)<.04;set(l?.3:0,l?1:0,l?1.2:1,l?.6:1)},
 panel(u,v,q){const n=q.n||3,cx=floor(u*n),cy=floor(v*n*1.5),f=H(cx,cy,3),gx=fr(u*n),gy=fr(v*n*1.5),seam=gx<.008||gy<.012,rv=(abs(gx-.05)<.012||abs(gx-.95)<.012)&&abs(fr(gy*6)-.5)<.06;set(seam?-1.2:rv?.5:fbm(u*20,v*20,20,2)*.08,0,seam?.4:.9+f*.12,seam?1.2:1+f*.1)},
 wafer(u,v){const n=12,gx=fr(u*n),gy=fr(v*n),l=gx<.05||gy<.05,dx=fr(u*n*8),dy=fr(v*n*8),cell=dx<.15||dy<.15;set(l?-.3:cell?.05:0,fr(u+v),l?.6:1,.4,0)},
 coral(u,v){vor(u*16,v*16,16,13,1);const d=V.d1;set(d<.28?-1:sm(.28,.45,d)*.8+fbm(u*30,v*30,30,2)*.2,d<.28?1:0,d<.28?.6:1,1)},
 seeds(u,v,q,i,j){vor(u*12,v*12,12,6,.8);const d=V.d1,s=d<.08,pit=d<.13;set(s?.2:pit?-.3:fbm(u*20,v*20,20,2)*.2,s?1:0,s?1:pit?.8:1,s?.6:1)},
 waffle(u,v){const n=6,gx=fr(u*n),gy=fr(v*n),w=min(gx,1-gx,gy,1-gy),ridge=w<.12;set(ridge?.8:-.6+fbm(u*30,v*30,30,2)*.2,ridge?0:.4,ridge?1.06:.85,1)},
 cracker(u,v){const n=7,gx=fr(u*n)-.5,gy=fr(v*n)-.5,hole=gx*gx+gy*gy<.012;set(hole?-1:fbm(u*20,v*20,20,4)*.5,hole?1:fbm(u*10,v*10,10,3,4)*.6,hole?.75:1,1)},
 choco(u,v){const n=3,gx=fr(u*n),gy=fr(v*n),e=min(gx,1-gx,gy,1-gy),bev=sm(0,.12,e);set(bev*1.2,0,.8+bev*.25,.7)},
 sprinkle(u,v,q,i,j){vor(u*24,v*24,24,5,1);const f=H(V.id,1,1),a=f*T,dx=u*24-V.cx,dy=v*24-V.cy,lx=dx*cos(a)+dy*sin(a),ly=-dx*sin(a)+dy*cos(a),on=abs(lx)<.28&&abs(ly)<.08&&f>.2;set(on?.5:fbm(u*20,v*20,20,2)*.1,on?(f>.6?1:.5):0,on?1:.98,on?.5:1,on&&f>.8?1:0)},
 melon(u,v){const w=fbm(u*4,v*8,4,4,7)*1.2,t=sin((u*10+w)*T),s=t>.2;set(fbm(u*30,v*30,30,2)*.15,s?1:0,1,.8)},
}
function atan(u,v){return Math.atan2(v-.5,u-.5)/T}
// 맵 생성 (색 · 노멀 · 거칠기, 1024 기준)
function moreMaps(s,n){
 const mk=()=>{const a=document.createElement('canvas');a.width=a.height=n;return a.getContext('2d')},c=mk(),g=mk(),r=mk()
 const color=c.createImageData(n,n),normal=g.createImageData(n,n),rough=r.createImageData(n,n),h=new Float32Array(n*n)
 const A=hx(s.hex),B=hx(s.hex2||'#'+A.map(v=>Math.round(v*.35).toString(16).padStart(2,'0')).join('')),C=hx(s.hex3||'#ffffff'),f=P[s.pattern],q=s.q||{}
 const sc=n/1024
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){
  f(i/n,j/n,q,floor(i/sc),floor(j/sc));const k=j*n+i,a=k*4,t=O[1],b=O[2],t3=O[4]
  h[k]=O[0]
  for(let ch=0;ch<3;ch++){let v=(A[ch]*(1-t)+B[ch]*t);v=v*(1-t3)+C[ch]*t3;color.data[a+ch]=cl(v*b,0,255)}
  const m=cl(O[3],0,1.6);rough.data[a]=rough.data[a+1]=rough.data[a+2]=cl(200*m,0,255)
  color.data[a+3]=rough.data[a+3]=255
 }
 const k=(q.bump||1)*1.0*sc
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){
  const ix=j*n+i,a=ix*4,x=(h[j*n+(i+n-1)%n]-h[j*n+(i+1)%n])*k*n/256,y=(h[((j+1)%n)*n+i]-h[((j+n-1)%n)*n+i])*k*n/256,z=127/sqrt(x*x+y*y+1)
  normal.data[a]=128+x*z;normal.data[a+1]=128+y*z;normal.data[a+2]=128+z;normal.data[a+3]=255
 }
 if(n<=256)moreMaps.last={color:color.data,normal:normal.data,rough:rough.data,n}
 return [[c,color],[g,normal],[r,rough]].map(([ctx,im])=>{ctx.putImageData(im,0,0);return ctx.canvas.toDataURL('image/webp',.95)})
}
// 목록용 구체 썸네일: 맵을 구에 감싸고 키라이트·림·환경 반사로 근사
function sphere(s){
 moreMaps(s,192);const M=moreMaps.last,mn=M.n,W=360,c=document.createElement('canvas');c.width=c.height=W;const x=c.getContext('2d')
 x.fillStyle=s.screen?'#eeece7':'#e5e5e5';x.fillRect(0,0,W,W)
 const R=W*.36,cx=W*.5,cy=W*.46
 const sh=x.createRadialGradient(cx+R*.18,cy+R*1.02,1,cx+R*.18,cy+R*1.02,R*1.1);sh.addColorStop(0,'rgba(0,0,0,.28)');sh.addColorStop(1,'rgba(0,0,0,0)')
 x.save();x.scale(1,.28);x.fillStyle=sh;x.beginPath();x.arc(cx+R*.18,(cy+R*1.02)/.28,R*1.1,0,T);x.fill();x.restore()
 const im=x.getImageData(0,0,W,W),d=im.data,L=[-.45,-.6,.66],Ln=sqrt(L[0]**2+L[1]**2+L[2]**2);L.forEach((v,i)=>L[i]=v/Ln)
 const metal=s.metal||0,coat=s.coat||0,irid=s.irid||0,sheen=s.sheen||0,trans=s.trans||0
 for(let py=0;py<W;py++)for(let px=0;px<W;px++){
  const nx=(px-cx)/R,ny=(py-cy)/R,r2=nx*nx+ny*ny;if(r2>1)continue
  const nz=sqrt(1-r2),u=fr(.5+Math.atan2(nx,nz)/T*2+.25),v=cl(.5+Math.asin(ny)/PI*1.6*.8+.1),ti=(floor(v*mn)%mn)*mn+floor(u*mn)%mn,a=ti*4
  const tx=(M.normal[a]-128)/127,ty=(M.normal[a+1]-128)/127,bs=(s.normal||.6)*1.4
  let Nx=nx+tx*bs*.5,Ny=ny+ty*bs*.5,Nz=nz;const nl=sqrt(Nx*Nx+Ny*Ny+Nz*Nz);Nx/=nl;Ny/=nl;Nz/=nl
  const rough=cl(M.rough[a]/255*(s.rough/.5)*.9,.03,1),dif=max(0,Nx*L[0]+Ny*L[1]+Nz*L[2]),Hx=L[0],Hy=L[1],Hz=L[2]+1,hn=sqrt(Hx*Hx+Hy*Hy+Hz*Hz),nh=max(0,(Nx*Hx+Ny*Hy+Nz*Hz)/hn)
  const sp=pow(nh,2/(rough*rough+.002))*(1.2-rough),fres=pow(1-Nz,3),ry=Ny-2*Nz*0,env=.55+.45*cl(-ry*.9+.1)  // 위쪽 밝은 하늘
  const cc=pow(nh,600)*coat*1.4
  const ir=irid?[.5+.5*sin(Nz*9+0),.5+.5*sin(Nz*9+2.1),.5+.5*sin(Nz*9+4.2)]:[1,1,1]
  const o=(py*W+px)*4
  for(let ch=0;ch<3;ch++){const base=M.color[a+ch]/255*(irid?1-irid*.5+irid*.5*ir[ch]*1.5:1)
   let val=metal?base*(.22+env*.75*(1-rough*.5)+sp*2.2)+sp*.2:base*(.18+dif*.85)+sp*.35*(1-rough)
   val+=fres*(metal?base*.4:.12+coat*.2)+cc+sheen*fres*base*1.2+trans*(1-Nz)*.15
   d[o+ch]=cl(pow(cl(val,0,1.4)/1.4,1/1.05)*1.4*255*.82,0,255)}
 }
 x.putImageData(im,0,0)
 // 가장자리 계단 완화
 x.globalCompositeOperation='source-over';x.strokeStyle='rgba(0,0,0,.08)';x.lineWidth=1.5;x.beginPath();x.arc(cx,cy,R-.4,0,T);x.stroke()
 return c.toDataURL('image/webp',.9)
}
const baseMaps=surfaceMaps
surfaceMaps=function(s,n){return P[s.pattern]?moreMaps(s,n):baseMaps(s,n)}

// ── 소재 목록: 이름|그룹|패턴|색1|색2|금속|거칠기|코팅|투과|무지개|광택(sheen)|이방성|검색어|옵션(JSON) ──
const LIST=`체크 철판|금속|diamond|#9aa0a6||1|.34|0|0|0|0|0|checker plate 줄무늬강판 미끄럼방지
알루미늄 체크판|금속|diamond|#cfd3d7||1|.24|0|0|0|0|0|aluminum tread plate
타공 철판|금속|dots|#9aa0a7|#111214|1|.3|0|0|0|0|0|perforated metal 펀칭메탈|{"n":16}
블랙 타공판|금속|dots|#2c2e33|#060607|1|.45|0|0|0|0|0|perforated black 스피커 그릴|{"n":22}
해머톤 구리|금속|dimple|#bf7748||1|.22|0|0|0|0|0|hammered copper 망치 두드림 단조
해머톤 실버|금속|dimple|#c9cdd2||1|.18|0|0|0|0|0|hammered silver 은 단조
다마스커스 강|금속|damascus|#b5b9be|#45484d|1|.22|0|0|0|0|0|damascus steel 칼날 물결
열변색 티타늄|금속|heat|#d9a441|#3b4fb8|1|.2|0|0|.35|0|0|heat tinted titanium 번트 티타늄 무지개
골강판 갈바륨|금속|corrug|#b9bec2||1|.36|0|0|0|0|.2|corrugated galvalume 함석
금속 메시|금속|mesh|#a9adb2|#0c0c0d|1|.3|0|0|0|0|0|metal mesh 그릴 육각
메탈릭 레드|도장·코팅|flake|#b3121b||.55|.2|1|0|0|0|0|metallic red car paint 자동차 도장 펄
메탈릭 블루|도장·코팅|flake|#1d3f9e||.55|.2|1|0|0|0|0|metallic blue car paint
캔디 그린|도장·코팅|flake|#0f7a43||.5|.18|1|0|0|0|0|candy green paint 캔디 컬러
펄 화이트|도장·코팅|flake|#efebe4||.3|.22|1|0|.35|0|0|pearl white paint 진주 도장
카멜레온 도장|도장·코팅|flake|#4b2a7a||.6|.2|1|0|1|0|0|chameleon color shift paint 변색 도장
샴페인 골드 도장|도장·코팅|flake|#c8a978||.7|.24|1|0|.1|0|0|champagne gold paint
무광 블랙 랩핑|도장·코팅|stucco|#1b1b1d||0|.72|0|0|0|0|0|matte black wrap 무광 필름|{"n":60}
세라믹 코팅 블루|도장·코팅|stucco|#2c5fa8||0|.08|1|0|0|0|0|ceramic coat glossy 광택 코팅|{"n":40}
파우더 코팅 그린|도장·코팅|stucco|#3f6b4a||0|.55|0|0|0|0|0|powder coat 분체 도장|{"n":50}
파우더 코팅 옐로|도장·코팅|stucco|#e0b324||0|.55|0|0|0|0|0|powder coat yellow|{"n":50}
자수정 결정|보석·결정|crystal|#7a3fb0|#c9a8ea|0|.1|.8|.3|.1|0|0|amethyst crystal 보석
에메랄드|보석·결정|crystal|#16855a|#6fd6a4|0|.08|.8|.35|0|0|0|emerald gem 녹색 보석
루비|보석·결정|crystal|#a8122c|#f2617a|0|.08|.8|.3|0|0|0|ruby gem 붉은 보석
사파이어|보석·결정|crystal|#1f3fb0|#6e8cf2|0|.08|.8|.3|0|0|0|sapphire gem 푸른 보석
시트린|보석·결정|crystal|#d99a1e|#f7d77a|0|.08|.8|.3|0|0|0|citrine 황수정
로즈쿼츠|보석·결정|crystal|#eaa8b4|#fbe2e6|0|.12|.7|.35|0|0|0|rose quartz 장미 수정
래브라도라이트|보석·결정|crystal|#34444f|#6d8a99|0|.1|.9|0|1|0|0|labradorite 무지개 광물
공작석|보석·결정|agate|#22845a|#083a22|0|.18|.8|0|0|0|0|malachite 말라카이트 줄무늬
마노|보석·결정|agate|#c9774a|#f3e6d4|0|.14|.8|.15|0|0|0|agate 아게이트 띠
오닉스 밴드|보석·결정|agate|#191615|#efe7dc|0|.12|.8|0|0|0|0|onyx band 오닉스
청금석|보석·결정|lapis|#1e3a91|#0c1a4d|0|.25|.6|0|0|0|0|lapis lazuli 라피스 금 반점|{"hex3":"#e2b84a"}
터키석|보석·결정|marble|#3dbcab|#1d4a46|0|.3|.4|0|0|0|0|turquoise 터키석 핏줄
호안석|보석·결정|chatoyant|#b06c1e|#3a2008|0|.16|.8|0|0|0|.7|tiger eye 타이거아이 비단광
칼라카타 대리석|암석·광물|marble|#f3f0eb|#8a7a62|0|.16|.6|0|0|0|0|calacatta marble 백색 대리석
네로 마르퀴나|암석·광물|marble|#161616|#f2f0ec|0|.16|.6|0|0|0|0|nero marquina 블랙 대리석
그린 대리석|암석·광물|marble|#1d4a3a|#e3eee7|0|.18|.6|0|0|0|0|verde marble 녹색 대리석
로소 대리석|암석·광물|marble|#8a2a22|#f0d8c8|0|.18|.6|0|0|0|0|rosso marble 붉은 대리석
핑크 오닉스|암석·광물|marble|#f1c7b8|#c4836f|0|.14|.6|.2|0|0|0|pink onyx 핑크 대리석
테라조 그레이|건축·바닥|terrazzo|#d8d4cd|#3a3a3a|0|.3|.3|0|0|0|0|terrazzo grey 테라조 바닥|{"hex3":"#c77650"}
테라조 핑크|건축·바닥|terrazzo|#efd3cb|#b55a4a|0|.3|.3|0|0|0|0|terrazzo pink|{"hex3":"#f4efe6"}
테라조 그린|건축·바닥|terrazzo|#2f5547|#e8e2d4|0|.3|.3|0|0|0|0|terrazzo green|{"hex3":"#d9a14a"}
갈라진 진흙|모래·흙|crack|#a1805a|#3d2b1a|0|.9|0|0|0|0|0|cracked mud 가뭄 땅
갈라진 페인트|표면 가공|crack|#e6e1d6|#5b544a|0|.7|0|0|0|0|0|cracked paint 크랙 도장
현무암 주상절리|암석·광물|hex|#3a3a3d|#141416|0|.7|0|0|0|0|0|basalt columns 육각 기둥|{"n":5,"raise":1}
서브웨이 타일|건축·바닥|brick|#f4f2ed|#bdb8ae|0|.1|.7|0|0|0|0|subway tile 화이트 타일|{"rows":12,"cols":4}
그린 젤리지 타일|건축·바닥|tiles|#2f7a5c|#d9d3c4|0|.1|.8|0|0|0|0|zellige green 모로코 타일
블루 젤리지 타일|건축·바닥|tiles|#1f4f8a|#d9d3c4|0|.1|.8|0|0|0|0|zellige blue
테라코타 타일|건축·바닥|tiles|#b8613d|#cdbba3|0|.6|0|0|0|0|0|terracotta tile 토분 바닥|{"n":5}
헥사곤 타일|건축·바닥|hex|#efece6|#a8a39a|0|.15|.6|0|0|0|0|hexagon tile 육각 타일|{"n":10}
블랙 헥사곤 타일|건축·바닥|hex|#262628|#8b8a87|0|.2|.5|0|0|0|0|black hex tile|{"n":10}
체커보드 타일|건축·바닥|checker|#f0ede6|#1c1c1c|0|.12|.6|0|0|0|0|checkerboard 흑백 체크 바닥
유리 모자이크|건축·바닥|mosaic|#2b7bbf|#57b4d6|0|.1|.8|0|0|0|0|glass mosaic 수영장 타일|{"hex3":"#f0f6f8"}
포장 석판|건축·바닥|flagstone|#8f8a80|#3c3a36|0|.8|0|0|0|0|0|flagstone 판석 마당
붉은 벽돌|건축·바닥|brick|#9c3f2b|#b9b0a2|0|.85|0|0|0|0|0|red brick 벽돌 쌓기|{"g":0.07}
흰 페인트 벽돌|건축·바닥|brick|#ebe8e0|#cdc7bb|0|.75|0|0|0|0|0|painted brick 화이트 벽돌|{"g":0.07}
콘크리트 블록|건축·바닥|brick|#a7a49e|#6f6c66|0|.9|0|0|0|0|0|cmu concrete block 블록 벽|{"rows":5,"cols":3,"g":0.05}
헤링본 마루|목재|herring|#a87443|#5c3a1e|0|.45|.2|0|0|0|0|herringbone parquet 헤링본 바닥
셰브론 마루|목재|chevron|#c08a55|#6b4524|0|.45|.2|0|0|0|0|chevron parquet 쉐브론
파케이 블록|목재|parquet|#8d5b33|#4a2d17|0|.5|.2|0|0|0|0|parquet block 체크 마루
월넛 판재|목재|wood|#5c3b23|#2a170b|0|.45|.2|0|0|0|0|walnut plank 호두나무|{"seed":4}
화이트 오크 판재|목재|wood|#cba97b|#8a6a44|0|.5|.1|0|0|0|0|white oak plank|{"seed":8}
에보니 판재|목재|wood|#2b1b13|#0c0604|0|.35|.3|0|0|0|0|ebony plank 흑단|{"seed":12}
체리 판재|목재|wood|#9a4b2b|#4e1f0d|0|.4|.25|0|0|0|0|cherry plank|{"seed":16}
탄화 삼나무|목재|charred|#1a1714|#050404|0|.8|0|0|0|.2|0|shou sugi ban 탄화목 야키스기
대나무 슬랫|목재|slat|#cda563|#8a6a32|0|.45|.2|0|0|0|0|bamboo slat 대나무 발
퀼팅 패딩 네이비|원단 패턴|quilt|#1e2738||0|.35|0|0|0|.6|0|quilted puffer 패딩
퀼팅 레더 크림|원단 패턴|quilt|#e7dbc9||0|.4|.3|0|0|.2|0|quilted leather 퀼팅 가방
니트 크림|원단 패턴|knit|#e9dfcc||0|.9|0|0|0|.7|0|knit sweater 니트 스웨터|{"n":22}
니트 버건디|원단 패턴|knit|#6e2131||0|.9|0|0|0|.7|0|knit burgundy|{"n":22}
청키 니트|원단 패턴|knit|#cfc6b4||0|.9|0|0|0|.7|0|chunky knit 굵은 니트|{"n":9,"bump":1.6}
트위드|원단 패턴|tweed|#6b6158|#2a2420|0|.9|0|0|0|.4|0|tweed 트위드 재킷|{"hex3":"#c9532e"}
하운드투스|원단 패턴|hound|#efe9de|#1b1b1b|0|.85|0|0|0|.4|0|houndstooth 하운드투스 체크
타탄 체크|원단 패턴|tartan|#1f3b2c|#a8202b|0|.85|0|0|0|.4|0|tartan plaid 타탄 스코틀랜드|{"hex3":"#e8c84a"}
깅엄 체크|원단 패턴|gingham|#f5f3ee|#2f5fa8|0|.85|0|0|0|.3|0|gingham 깅엄 피크닉
바스켓 위브|원단 패턴|weave|#b98a55|#7a5530|0|.8|0|0|0|0|0|basket weave 바구니 짜임|{"n":8,"bump":1.4}
캔버스 직조|원단 패턴|weave|#d8cdb4|#a99d82|0|.9|0|0|0|.2|0|canvas weave 캔버스 원단|{"n":36}
라탄 케인|원단 패턴|cane|#cda26a|#0d0a07|0|.6|.2|0|0|0|0|rattan cane webbing 라탄 의자
골드 스팽글|원단 패턴|sequin|#c9a24a||.9|.25|.3|0|.1|0|0|gold sequin 스팽글 시퀸
블랙 스팽글|원단 패턴|sequin|#2a2a2e||.9|.22|.3|0|.5|0|0|black sequin 홀로그램 스팽글
크러시 벨벳|원단 패턴|crush|#5c1a3c||0|.7|0|0|0|1|0|crushed velvet 벨벳 주름
레오파드|동물 무늬|leopard|#d6a25a|#1d140c|0|.9|0|0|0|.6|0|leopard print 호피 무늬|{"hex3":"#8a5a2a"}
지브라|동물 무늬|zebra|#f1ede5|#141414|0|.85|0|0|0|.5|0|zebra print 얼룩말
기린|동물 무늬|giraffe|#f3e6cc|#b4692e|0|.85|0|0|0|.4|0|giraffe print 기린 무늬
뱀피|동물 무늬|scales|#7d7a58|#2b2a1c|0|.5|.3|0|0|0|0|snakeskin 파이톤 비늘|{"n":20}
물고기 비늘|동물 무늬|scales|#9cc2d1|#355a6b|.5|.2|.5|0|.6|0|0|fish scale 물고기 비늘 반짝임|{"n":14}
드래곤 비늘|동물 무늬|scales|#2c5e3d|#0c1f12|.2|.3|.6|0|.2|0|0|dragon scale 용 비늘|{"n":8,"bump":1.6}
악어가죽|가죽|croc|#3b3f2c|#141509|0|.4|.4|0|0|0|0|crocodile leather 크로커다일
블랙 악어가죽|가죽|croc|#151515|#030303|0|.25|.7|0|0|0|0|black croc embossed 에나멜 크록
타조 가죽|가죽|ostrich|#b07a4a||0|.55|.1|0|0|0|0|ostrich leather 오스트리치 돌기
페블 가죽|가죽|pebble|#2b2b2d||0|.55|.1|0|0|0|0|pebbled leather 페블 그레인
탄소섬유 트윌|테크·SF|carbon|#1c1d21||.2|.18|1|0|0|0|.5|carbon fiber twill 카본 트윌|{"n":16}
포지드 카본|테크·SF|forged|#26272a||.3|.2|1|0|0|0|0|forged carbon 포지드 카본
케블라|테크·SF|carbon|#c9a43a||0|.35|.5|0|0|0|.5|kevlar aramid 케블라 섬유|{"n":12}
회로 기판|테크·SF|circuit|#1f5a32|#174426|0|.5|.6|0|0|0|0|pcb circuit board 회로 기판|{"hex3":"#d6a24c"}
블랙 회로 기판|테크·SF|circuit|#18191c|#0d0e10|0|.5|.6|0|0|0|0|black pcb|{"hex3":"#e8eaed"}
헥스 아머|테크·SF|hex|#3b4048|#16181c|.7|.3|0|0|0|0|0|hex armor 육각 장갑|{"n":8,"raise":1}
홀로 그리드|테크·SF|grid|#151a2a|#5ef0ff|0|.2|.5|0|.8|0|0|holographic grid 홀로그램 격자
스텔스 패널|테크·SF|panel|#2a2d31||0|.65|0|0|0|0|0|stealth panel 무광 판넬|{"n":3}
우주선 판금|테크·SF|panel|#b9bec4||1|.3|0|0|0|0|0|spaceship hull 판금 리벳|{"n":2}
실리콘 웨이퍼|테크·SF|wafer|#2f3d63|#7a3fb0|.6|.08|1|0|1|0|0|silicon wafer 반도체 웨이퍼 무지개
용암 균열|테크·SF|lava|#1a1210|#000000|0|.8|0|0|0|0|0|lava crack 마그마 판타지|{"hex3":"#ff5a1f"}
얼음 결정|액체·얼음|crystal|#cfeaf6|#ffffff|0|.06|.9|.6|0|0|0|ice crystal 얼음 결정|{"n":5}
산호 표면|자연·식물|coral|#e8735a|#7a2a1f|0|.7|0|0|0|0|0|coral 산호 구멍
벌집|공예와 식품|hex|#e0a13a|#7a4a10|0|.25|.7|.2|0|0|0|honeycomb 꿀 벌집|{"n":12,"raise":1}
귤 껍질|공예와 식품|cracker|#e8861f|#b9560c|0|.5|.3|0|0|0|0|orange peel 귤 껍질
딸기 표면|공예와 식품|seeds|#c81e2b|#f2d35a|0|.25|.6|0|0|0|0|strawberry 딸기 씨
와플|공예와 식품|waffle|#d0954b|#9a5e20|0|.7|0|0|0|0|0|waffle 와플 격자
크래커|공예와 식품|cracker|#dcaf6c|#9a6a2c|0|.8|0|0|0|0|0|cracker biscuit 비스킷 구멍
초콜릿 바|공예와 식품|choco|#4a2617||0|.3|.5|0|0|0|0|chocolate bar 판 초콜릿
스프링클|공예와 식품|sprinkle|#f6dfe6|#e4507a|0|.4|.3|0|0|0|0|sprinkles 도넛 스프링클|{"hex3":"#4fb6e8"}
수박 껍질|공예와 식품|melon|#5b9a3a|#163d14|0|.35|.4|0|0|0|0|watermelon rind 수박
마카롱|공예와 식품|stucco|#f2b8c6||0|.6|0|0|0|0|0|macaron 마카롱 표면|{"n":70}`
const start=mats.length,mi=thumbs.length
const NEW=LIST.trim().split('\n').map((line,k)=>{
 const [name,group,pattern,hex,hex2,metal,rough,coat,trans,irid,sheen,aniso,label,opt]=line.split('|'),o=opt?JSON.parse(opt):{}
 const s={id:'v18-'+pattern+'-'+k,name,group,pattern,hex,hex2:hex2||undefined,hex3:o.hex3,q:o,proc:true,studio:true,liquid:false,glass:false,label:name+' '+label,
  metal:+metal,rough:+rough,coat:+coat,trans:+trans,irid:+irid,sheen:+sheen,aniso:+aniso,normal:.6,ior:1.5,thickness:1.1,viscosity:0,wave:0,rate:0,flow:0,screen:0,tile:o.tile||1,ratio:1,angle:0,tint:'#ffffff',author:'Form Atlas',url:'',i:mi+k,v18:1}
 mats.push(add('pbr',s));return s})
// 썸네일은 처음 보일 때 구체로 그림 (보이는 카드만 계산)
NEW.forEach(s=>{const oi=mats.indexOf(s);let cache=null;const get=()=>cache||(cache=sphere(s))
 Object.defineProperty(orbs,oi,{get,configurable:true});Object.defineProperty(thumbs,s.i,{get,configurable:true})})
window.__pbr18=NEW
types.pbr[3]='액체는 구체에서 점도와 흐름을, 유리는 뒷면 무늬로 굴절을 확인하세요. 전체 '+mats.length+'종 · 소재 맵 1024px'
if(tab==='pbr'){grid();nav()}else nav()
})();
