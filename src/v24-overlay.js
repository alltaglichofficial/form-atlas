// ───────── v24: 이미지 오버레이 렌더러 ─────────
// 표면의 높이 → 기울기 → 굴절·반사·그림자를 픽셀마다 계산하는 WebGL2 셰이더.
// 좌표 단위는 긴 변 = 1000. 그래서 미리보기와 8K 저장의 무늬 크기가 같음.
const __ov24=(()=>{
const HEAD=`#version 300 es
precision highp float;precision highp int;
uniform vec2 uOff,uRes,uWH;uniform float uK,uRot,uFlip,uSeed,uTile;uniform float v[16];
uniform sampler2D uBase,uPic;uniform int uHas;uniform vec4 uReg;
out vec4 O;
#define PI 3.14159265
#define sat(x) clamp(x,0.,1.)
#define ss smoothstep
float aa;
uvec3 pcg(uvec3 x){x=x*1664525u+1013904223u;x.x+=x.y*x.z;x.y+=x.z*x.x;x.z+=x.x*x.y;x^=x>>16u;x.x+=x.y*x.z;x.y+=x.z*x.x;x.z+=x.x*x.y;return x;}
vec3 h3(vec2 i,float s){return vec3(pcg(uvec3(ivec3(floor(i),int(s)+int(uSeed)*31))))*(1./4294967295.);}
float h1(float a,float s){return h3(vec2(a,17.),s).x;}
float sq(float x){return x*x;}
float mx(vec3 c){return max(c.r,max(c.g,c.b));}
float lum(vec3 c){return dot(c,vec3(.2126,.7152,.0722));}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
float gn(vec2 p,float s){vec2 i=floor(p),f=p-i,u=f*f*f*(f*(f*6.-15.)+10.);
 #define GG(o) dot(h3(i+o,s).xy*2.-1.,f-o)
 return 1.35*mix(mix(GG(vec2(0,0)),GG(vec2(1,0)),u.x),mix(GG(vec2(0,1)),GG(vec2(1,1)),u.x),u.y);}
float vn(vec2 p,float s){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return mix(mix(h3(i,s).x,h3(i+vec2(1,0),s).x,f.x),mix(h3(i+vec2(0,1),s).x,h3(i+vec2(1,1),s).x,f.x),f.y);}
float fbm(vec2 p,float s,int o){float t=0.,a=.5;for(int i=0;i<o;i++){t+=a*gn(p,s+float(i)*7.);p=p*2.03+17.1;a*=.5;}return t;}
vec4 vor(vec2 p,float s,float j){vec2 i=floor(p),f=p-i;float a=9.,b=9.;vec2 id=vec2(0);for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=vec2(x,y);vec2 r=g+.5+(h3(i+g,s).xy-.5)*j-f;float d=dot(r,r);if(d<a){b=a;a=d;id=i+g;}else if(d<b)b=d;}return vec4(sqrt(a),sqrt(b),id);}
// 무지개: 0(빨강) → 1(보라)
vec3 spec(float t){vec3 c=vec3(1.-sq((t-.16)*3.1),1.-sq((t-.47)*3.3),1.-sq((t-.78)*3.4));c=max(c,0.);c.r+=.45*max(0.,1.-sq((t-.99)*6.));return c*ss(-.06,.06,t)*ss(1.08,.9,t);}
vec3 hue(vec3 c,float a){const vec3 k=vec3(.57735);float s=sin(a),q=cos(a);return max(c*q+cross(k,c)*s+k*dot(k,c)*(1.-q),0.);}
vec2 toPx(vec2 P){vec2 c=rot(uRot)*(P-uWH*.5);c.x*=uFlip;return c*uK+uRes*.5;}
vec3 img(vec2 P){return texture(uBase,(clamp(toPx(P),vec2(.5),uRes-.5)-uReg.xy)/uReg.zw).rgb;}
vec3 imgB(vec2 P,float r){float px=r*uK;if(px<.7)return img(P);vec3 t=vec3(0);float l=max(0.,log2(px*.62));vec2 c=toPx(P);float a0=0.;
 for(int i=0;i<16;i++){float f=sqrt((float(i)+.5)/16.),a=float(i)*2.39996+a0;t+=textureLod(uBase,(clamp(c+px*f*vec2(cos(a),sin(a)),vec2(.5),uRes-.5)-uReg.xy)/uReg.zw,l).rgb;}return t/16.;}
bool has(){return uHas==1;}
// 그늘 S와 빛 L을 사진 C 위에 얹음. 사진이 없으면 그늘·빛만 투명 배경으로 냄 (반환값은 알파를 곱한 색)
vec4 lay(vec3 C,float S,vec3 L){S=sat(S);L=max(L,0.);if(has()){vec3 r=C*(1.-S);return vec4(1.-(1.-min(r,1.))*(1.-min(L,1.)),1);}float a=sat(max(S,mx(L)));return vec4(min(L,a),a);}
vec4 weave(vec2 P,vec3 c,float k){float d=lum(c)-.60;vec3 t=c/max(.05,lum(c));return lay(has()?img(P)*mix(vec3(1),t,.55):vec3(0),max(0.,-d)*1.5*k,t*max(0.,d)*.42*k);}
vec4 lit(vec3 L){L=1.-exp(-max(L,0.)*1.15);return vec4(L,mx(L));}
vec4 paint(vec3 c,float a){a=sat(a);return vec4(sat3(c)*a,a);}
vec4 over(vec4 a,vec4 b){return b+a*(1.-b.a);}
// 네모난 조명이 비치는 자리
float box(vec2 g,vec2 c,vec2 r,float s){vec2 d=abs(g-c)-r;return ss(s,-s,max(d.x,d.y));}
`.replace('vec4 paint(','vec3 sat3(vec3 c){return clamp(c,0.,1.);}\nvec4 paint(')
const FACET=`
vec2 fc(vec2 q,float s,float k){vec2 i=floor(q),f=q-i,t=vec2(0);float w=0.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=vec2(x,y);vec3 h=h3(i+g,s),m=h3(i+g,s+9.);vec2 r=g+h.xy-f;float e=exp(-dot(r,r)*k);t+=e*(m.xy*2.-1.);w+=e;}return t/w;}
`
const F={}
// 비닐의 당겨진 주름: 한 방향으로 길고 능선이 날카로움
const WRAP=`
float crease(vec2 q,float s,float amt){vec2 w=vec2(fbm(q*.55,s+50.,3),fbm(q*.55+9.7,s+60.,3));float h=0.,a=1.,f=1.;
 for(int i=0;i<7;i++){float t=h1(float(i),s+3.)*PI+(amt<0.?0.:w.x*(.18+.5*amt));vec2 u=rot(t)*(q+w*(.05+.22*amt));float n=gn(vec2(u.x*.20,u.y*1.05)*f+float(i)*3.7,s+float(i)*5.),m=ss(.02,.55,gn(q*.62+float(i)*4.,s+90.)+.12);h+=a*m*exp(-abs(n)*5.5)*(1.-.25*abs(n));a*=.80;f*=1.30;}
 return h+.42*fbm(q*.8+w*.4,s+30.,3);}
`
F[0]=WRAP+`vec4 fx(vec2 P){float z=v[1]/100.,am=v[0]/100.;vec2 q=(P-uWH*.5)/235.*z-vec2(v[3],v[4])*.02;float e=max(aa,.55)/235.*z;
 float h=crease(q,1.,am),hx=crease(q+vec2(e,0),1.,am),hy=crease(q+vec2(0,e),1.,am);vec2 g=vec2(hx-h,hy-h)/e*(.20+.14*am)*v[5]/100.;
 float gl=v[2]/100.;vec2 l=normalize(vec2(-.6,-.8));float a=dot(g,l),b=dot(g,vec2(-l.y,l.x));
 float s1=exp(-sq((a-.44)/.12))*exp(-sq((b-.05)/.45)),s2=exp(-sq((a+.50)/.09))*exp(-sq((b+.1)/.35)),s3=exp(-sq((length(g-vec2(.30,-.42)))/.13))*.8,sheen=pow(sat(.5+.5*fbm(q*.9+3.,71.,3)*1.6),3.)*.13;
 float S=.30*ss(.12,1.1,length(g))*ss(.6,-.6,a)+.05;
 vec3 L=vec3(.96,.985,1.)*gl*(s1*1.05+s2*.55+s3*.75+sheen+.05*ss(.1,.9,a));
 vec3 C=has()?img(P+g*9.):vec3(0);return lay(C,S,L);}`
F[33]=WRAP+`vec4 fx(vec2 P){float z=v[1]/100.,am=v[0]/100.;vec2 q=(P-uWH*.5)/250.*z-vec2(v[3],v[4])*.02;float ed=min(P.y,uWH.y-P.y),bw=min(46.,uWH.y*.12),e=max(aa,.5);
 float seal=ss(bw+1.2,bw-1.2,ed);vec2 g=vec2(0);
 #define HH(p) crease((p-uWH*.5)/250.*z-vec2(v[3],v[4])*.02,5.,am)*.55
 float pk=exp(-max(0.,ed-bw)/(26.+95.*sq(vn(vec2(P.x/26.,1.),4.))));
 #define PK(p) pk*1.5*exp(-abs(gn(vec2((p.x+(ed-bw)*.22*gn(vec2(p.x/90.,3.),8.))/19.*z,(min(p.y,uWH.y-p.y))/300.),12.))*4.)
 float h=HH(P)+PK(P)*.42,hx=HH(P+vec2(e,0))+PK((P+vec2(e,0)))*.42,hy=HH(P+vec2(0,e))+PK((P+vec2(0,e)))*.42;g=vec2(hx-h,hy-h)/e*26.*v[5]/100.;
 vec2 t=vec2(sin(P.y*1.55),0);vec2 dd=vec2(P.x+P.y,P.x-P.y)*.95;g=mix(g,vec2(0.,cos(P.y*1.9)*.62)+.22*vec2(cos(dd.x)+cos(dd.y),0.)+.35*g,seal);
 vec2 l=normalize(vec2(-.5,-.85));float a=dot(g,l),b=dot(g,vec2(-l.y,l.x)),gl=v[2]/100.;
 float sp=exp(-sq((a-.5)/.14))*exp(-sq(b/.6))+.6*exp(-sq((a+.6)/.12))*exp(-sq(b/.45))+.12*pow(sat(.5+fbm(q*.8,71.,3)),3.);
 float edge=exp(-sq((ed-bw)/.9))*.5+exp(-sq((ed-2.)/1.))*.35;
 float S=.28*ss(.15,1.2,length(g))*ss(.5,-.6,a)+seal*.10+.25*exp(-sq((ed-bw-2.4)/1.6));
 return lay(has()?imgB(P+g*7.,seal*1.6):vec3(0),S,vec3(.97,.985,1.)*gl*(sp*.95+edge+seal*.10));}`
F[35]=`float lu(vec2 q){return textureLod(uPic,abs(q-2.*round(q*.5)),max(0.,log2(1.1*v[1]/100./uK)-.4)).r;}
vec4 fx(vec2 P){float z=v[1]/100.,am=v[0]*.00095,ph=mod(uSeed,751.)*.09*step(.5,abs(uSeed-27231.));vec2 b=(P-uWH*.5)/uWH;vec2 q=.5+rot(ph)*b*z-vec2(v[3],v[4])/100.+am*vec2(sin(6.*b.x+ph)+sin(b.y*11.+ph)+.29*cos(b.y*26.),sin(b.x*13.+ph)+cos(b.y*7.+ph));
 float e=1.3/1000.*z,c=lu(q),x=lu(q+vec2(e,0))-lu(q-vec2(e,0)),y=lu(q+vec2(0,e))-lu(q-vec2(0,e));vec2 g=rot(-ph)*vec2(x,y);
 float t=pow(c,v[5]/100.);vec3 L=vec3(.97,.99,1.)*v[2]/100.*(t*.92+.55*pow(t,3.));
 return lay(has()?img(P+g*16.):vec3(0),sat(.05+length(g)*.55*(1.-t)),L);}`
F[1]=`vec4 fx(vec2 P){float s=max(aa*1.05,v[0]*.42);vec2 p=P/s;float a=0.;vec3 c=vec3(0);
 for(int i=0;i<3;i++){vec2 q=rot(float(i)*1.1+.4)*p*(i==0?1.:i==1?1.73:.52)+float(i)*31.;float w=i==2?.35:.62;a+=w*(vn(q,float(i))+vn(q*1.31+9.,float(i)+9.)-1.);c+=w*(vec3(vn(q+3.,20.+float(i)),vn(q+5.,30.+float(i)),vn(q+7.,40.+float(i)))-.5);}
 float l=has()?lum(img(P)):.45,k=(.45+1.1*exp(-sq((l-.42)/.33)));k*=.94+.12*vn(P/190.,60.);
 vec3 g=.5+(vec3(a)*1.05+(c-dot(c,vec3(.333)))*v[2]/42.)*k*v[1]/100.*.40;return paint(g,1.);}`
F[2]=`float seg(vec2 p,vec2 a,vec2 b){p-=a;b-=a;return length(p-b*sat(dot(p,b)/dot(b,b)));}
vec4 fx(vec2 P){float A=0.,D=0.,area=uWH.x*uWH.y,z=v[1]/100.;
 for(int l=0;l<4;l++){float c=l==0?9.:l==1?20.:l==2?52.:150.,n=v[0]*(l==0?.66:l==1?.27:l==2?.06:.012);float pr=min(.95,n*c*c/area);vec2 i=floor(P/c);
  for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 j=i+vec2(x,y);vec3 h=h3(j,float(l)),k=h3(j,float(l)+40.);if(h.z>pr)continue;vec2 d=P-(j+.2+.6*h.xy)*c;float o=.35+.65*k.y;
   if(l<3){float r=(l==0?.42:l==1?.9:1.9)*z*(.45+.9*k.x);d*=rot(k.z*6.3);d.x*=.55+.45*k.y;float q=length(d)+r*.55*gn(d/r*1.4+j,7.);float m=ss(r+aa*.7,r-aa*.7,q)*min(1.,r/aa*1.4);A=max(A,m*o*(l==0?.62:.95));D=max(D,.35*ss(r*2.2,r*.8,length(d-r*.6))*o);}
   else{d*=rot(k.z*6.3);float L=14.+38.*k.x;float t=clamp(d.x,-L,L)/L,b=(k.y-.5)*26.;vec2 e=vec2(clamp(d.x,-L,L),b*(t*t-.33)+7.*gn(vec2(t*1.6,k.x*9.),5.));float w=(.34+.4*k.y)*z,q=length(d-e);A=max(A,ss(w+aa*.6,w-aa*.4,q)*min(1.,w/aa*1.5)*.8);D=max(D,.3*ss(w*4.,0.,length(d-e-.8)));}
  }}
 float N=v[2],wd=v[3]/100.;for(int l=0;l<3;l++){float n=max(1.,N*(l==0?.6:l==1?.3:.1)),c=uWH.x/n;float i=floor(P.x/c);
  for(int x=-1;x<2;x++){float j=i+float(x);vec3 h=h3(vec2(j,3.),70.+float(l)),k=h3(vec2(j,5.),80.+float(l));if(N<.5||h.z>.92)continue;float X=(j+h.x)*c+2.2*gn(vec2(P.y/170.,j),9.)+.5*gn(vec2(P.y/19.,j),10.)+(k.x-.5)*.02*P.y;
   float y0=k.y*uWH.y*1.2-.2*uWH.y,len=uWH.y*(l==2?1.5:.06+.5*k.z*k.z),y=(P.y-y0)/len;float on=l==2?1.:ss(0.,.06,y)*ss(1.,.8,y);on*=ss(.18,.5,vn(vec2(P.y/7.,j),11.)+.35*vn(vec2(P.y/60.,j),12.));
   float w=(l==0?.22:l==1?.4:.3)*wd*(.6+.8*k.x),q=abs(P.x-X);A=max(A,on*ss(w+aa*.8,w-aa*.3,q)*min(1.,w/aa*1.3)*(.4+.55*h.y));D=max(D,on*.28*ss(w*3.5,0.,abs(q-w*1.4)));}}
 A*=.92+.16*vn(P/1.3,15.);return lay(has()?img(P):vec3(0),D*(1.-A),vec3(1.,.985,.95)*A);}`
F[3]=`vec4 fx(vec2 P){vec2 q=(P-vec2(v[1],v[2])*uWH/100.)/uWH;float a=uWH.x/uWH.y,s=v[0]/100.;vec2 w=vec2(q.x*a,q.y);float n=fbm(w*1.3,1.,4),n2=fbm(w*2.7+n,9.,4),n3=fbm(vec2(w.x*.7+n,w.y*4.5),15.,3);
 float d=q.x*(1.15-.25*n)+.16*n2+.10*sin(q.y*3.1+1.2+uSeed)-.02;float e=exp(-max(0.,d)/(.25*s))*(.80+.55*n2+.35*n3)*ss(-.35,.5,1.05-q.y*.35+n);
 float r=exp(-max(0.,(1.-q.x)-.02+.12*n)/(.15*s))*ss(.85,.05,q.y+.25*n2)*.9;
 float band=exp(-sq((q.x-.62-.10*n-.07*q.y)/(.055*s)))*ss(.95,.1,q.y+.3*n)*.30+exp(-sq((q.y-1.02+.07*n)/(.10*s)))*.42*ss(.0,.7,q.x);
 vec3 L=vec3(1.,.16,.035)*e*1.5+vec3(1.,.52,.10)*pow(max(e,0.),2.2)*1.55+vec3(1.,.93,.66)*pow(max(e,0.),5.)*1.7;L+=vec3(1.,.12,.09)*r*1.2+vec3(1.,.55,.2)*pow(max(r,0.),2.4)*1.1+vec3(1.,.30,.11)*band;
 L*=1.7;L*=1.+.05*gn(P/1.1,33.);return lit(hue(L,v[3]*PI/180.));}`
F[4]=`vec4 fx(vec2 P){float sc=v[2]/100.,D=v[4]/100.,W=v[5]/100.,R=v[6]/100.,la=v[7]*PI/180.;vec2 l=vec2(cos(la),sin(la));vec2 g=vec2(0);float wear=0.,near=0.,line=0.;vec2 wob=vec2(fbm(P/90.,3.,3),fbm(P/90.+30.,4.,3))*3.2*R+vec2(gn(P/9.,5.),gn(P/9.+50.,6.))*.8*R;
 float crossN=0.;
 for(int a=0;a<2;a++){float n=v[a],len=a==0?uWH.x:uWH.y,pp=v[8+a];float x=a==0?P.x:P.y,y=a==0?P.y:P.x,wo=a==0?wob.x:wob.y;vec2 ax=a==0?vec2(1,0):vec2(0,1);float pn=0.;
  for(int i=0;i<8;i++){if(float(i)>=n)break;float x0=len*(float(i)+1.+pp/100.)/(n+1.),d=x-x0-wo,s=mod(float(i)+float(a),2.)<.5?1.:-1.,A=abs(d);float vary=.75+.5*vn(vec2(y/55.,float(i)*3.),float(a)+20.);
   g+=ax*s*sign(d)*(.50*exp(-A/(3.2*sc))+.20*exp(-A/(22.*sc))+.085*exp(-A/(110.*sc)))*vary*ss(0.,.7,A);line+=exp(-sq(d/.62))*vary;
   near=max(near,exp(-A/(15.*sc)));crossN+=exp(-A/(20.*sc));wear=max(wear,exp(-A/(1.5+4.2*W*vn(vec2(y/23.,float(i)+7.),8.+float(a)))));}}
 crossN=max(0.,crossN-1.);
 vec2 q=P/21.;float e=.06;
 #define RU(p) (exp(-abs(fbm((p)*vec2(1.,1.3),31.,3))*9.)*.62+exp(-abs(fbm((p)*.37+4.,35.,3))*11.)*1.5)
 float rh=RU(q);vec2 rg=vec2(RU(q+vec2(e,0))-rh,RU(q+vec2(0,e))-rh)/e;g+=rg*.055*R*(.10+1.5*near+1.4*crossN)*ss(.1,.7,near+.35+.9*fbm(P/160.,37.,2));
 g+=vec2(fbm(P/330.,41.,2),fbm(P/330.+9.,42.,2))*.24*min(1.,(v[0]+v[1])*.4);
 float gr=fbm(P/1.7,51.,3)+.55*gn(vec2(P.x/5.5,P.y/1.1),53.);vec2 l2=l;float sh=-dot(g,l2)*D*.80;sh+=gr*v[3]/100.*.085;
 float ch=wear*(.62+.55*crossN)+.30*(fbm(P/3.4,61.,4))+.16*gn(P/1.15,63.);float wm=W*ss(.44,.66,ch*(.62+.38*W));wm=max(wm,sat(line*.85*W*(.70+.9*gn(P/2.2,64.))));
 float S=max(0.,-sh)*.95+line*.20*D*(1.-W*.5),Lm=max(0.,sh)*.62;vec3 pap=vec3(.965,.95,.915)*(.93+.10*gr);
 vec4 o=lay(has()?img(P+g*1.2):vec3(0),S,vec3(1.,.985,.95)*Lm);return over(o,paint(pap*(1.-max(0.,-sh)*.6),wm*.93));}`
F[5]=`float spot(vec2 q){return .5+.25*(cos(q.x*2.*PI)+cos(q.y*2.*PI));}
float ink(vec2 P,float g,float a,float t,float s){vec2 q=rot(a)*P/g;float k=aa/g*2.4,n=.02*gn(P/(g*.3),s);return ss(1.-t-k-.02,1.-t+k+.02,spot(q)+n)*ss(.01,.09,t);}
vec4 fx(vec2 P){float g=max(v[1],aa*2.6),sz=v[0]/100.,b=v[2]*PI/180.;vec3 c=has()?sat3(imgB(P,g*.42)*1.10+.015):vec3(.52);c=mix(c,c*c*(3.-2.*c),.45);c=mix(vec3(lum(c)),c,v[3]/100.);
 float gain=mix(.75,1.12,ss(.1,1.4,sz));float k=1.-mx(c),col=v[3]/100.;vec3 cmy=(1.-c-k)/max(.001,1.-k);float kk=mix(k,pow(k,1.7),col);
 vec3 pap=vec3(.975,.962,.93)*(1.+.025*fbm(P/2.,5.,2)),r=pap;vec2 m=vec2(.55,.35)*col;
 #define TT(x) pow(sat((x)*gain*mix(1.,sz,.75)),.92)
 float y=ink(P+m*1.4,g*1.02,b,TT(cmy.z+k*.30*col),1.),mg=ink(P-m,g,b+1.309,TT(cmy.y+k*.30*col),2.),cy=ink(P+m.yx*vec2(-1.,1.),g,b+.2618,TT(cmy.x+k*.30*col),3.),bk=ink(P,g,b+.7854,TT(col>0.?kk:k),4.);
 float mt=.93+.09*gn(P/1.6,9.);r*=mix(vec3(1),vec3(1.,.93,.06),y*.95*mt*col);r*=mix(vec3(1),vec3(.90,.07,.46),mg*.93*mt*col);r*=mix(vec3(1),vec3(.03,.62,.88),cy*.93*mt*col);r*=mix(vec3(1),vec3(.10,.09,.12),bk*.96*mt);
 if(has())return vec4(r,1);return paint(vec3(.08,.06,.1),bk);}`
F[6]=FACET+`vec4 fx(vec2 P){vec2 q=P/uWH.yy;float cr=v[3]/100.;vec2 w=vec2(fbm(q*.9,2.,2),fbm(q*.9+5.,3.,2));vec2 d=vec2(.80,.60),z=q*rot(.5)+.05*vec2(fbm(q*5.,4.,2),fbm(q*5.+3.,5.,2));
 vec2 g=(fc(z*4.2,10.,13.)*.75+fc(z*9.5,11.,13.)*.50+fc(z*23.,12.,12.)*.26)*cr;
 float u=dot(q+w*.30,d)*v[0]*.62+dot(g,vec2(.13,.08)),y=dot(q+w*.22,vec2(-d.y,d.x));
 vec3 r=.5+.5*cos(6.2832*(u+vec3(0.,.33,.67)));r=mix(r,vec3(lum(r)),.12);vec3 r2=.5+.5*cos(6.2832*(u*2.+y*.7+.4+g.x*.10+vec3(0.,.33,.67)));r=hue(mix(r,r2,.28),v[1]*PI/180.);r=max(mix(vec3(lum(r)),r,v[2]/100.),0.);
 float m=.5+.5*cos(6.2832*(y*1.35+dot(g,vec2(-.20,.30))+w.x*.6));float a=dot(g,normalize(vec2(-.6,-.8)));
 vec3 foil=mix(vec3(.80,.81,.86),r*1.05+.18,.62)*(.66+.36*m)*(1.+.34*a);float sp=pow(m,9.)*.16+.42*exp(-sq((a-.62)/.16))*cr;
 vec3 k=h3(floor(P/1.25),20.);sp+=step(.972,k.x)*pow(k.y,3.)*v[4]/100.*(.3+m);foil=foil/(1.+.16*foil*foil);foil*=.97+.05*sin(dot(P,vec2(-.6,.8))*2.6)*ss(1.6,.5,aa*2.);
 if(!has())return paint(foil+sp,.88);vec3 b=img(P);float l=lum(b);return vec4(sat3(foil*(b*1.05+.05)+b*.06+sp*(.16+.60*l)),1);}`
F[7]=`float bar(float x,float w,float s){return ss(-s,s,x+w)*ss(-s,s,w-x);}
vec4 fx(vec2 P){vec2 q=P-uWH*vec2(.52,.46);float t=tan(v[3]*PI/180.);q.y-=q.x*t*.62;q.x+=q.y*.24;float k=max(uWH.x*v[1]/100.,30.),b=v[0]*.32;
 float far=sat(.5+.0011*(q.x*.6+q.y));float s=v[2]*(.32+1.25*far)+aa;vec2 half_=vec2(k*1.5,k*1.52);
 q+=2.2*vec2(gn(P/140.,3.),gn(P/140.+7.,4.));
 float L=bar(q.x,half_.x,s*1.15)*bar(q.y,half_.y,s*1.15);vec2 c=abs(mod(q+half_,vec2(k,k*.76))-vec2(k,k*.76)*.5)-vec2(k,k*.76)*.5;
 float g=bar(c.x,b*.5,s*.8)+bar(c.y,b*.36,s*.8);L*=1.-sat(g);
 float cur=ss(-half_.x+k*.55,-half_.x+k*.18,q.x+9.*sin(q.y*.021))*.55*(.7+.3*sin(q.x*.22+2.*gn(q/60.,8.)));L*=1.-cur;
 float refl=.12*bar(q.x-half_.x*1.35,k*.22,s*3.)*bar(q.y+k*.3,half_.y*.7,s*3.);
 float lf=0.;for(int i=0;i<9;i++){vec3 h=h3(vec2(i,2),30.);vec2 d=q-half_*vec2(.55+.75*h.x,-1.0+.62*h.y);d*=rot(h.z*3.-1.2);float r=26.+20.*h.x;float w=r*.34*sqrt(max(0.,1.-sq(d.x/r)));lf=max(lf,ss(s*.75,-s*.75,abs(d.y)-w)*step(abs(d.x),r));}
 L*=1.-.72*lf;L=sat(L+refl);vec3 sh=mix(vec3(.20,.19,.32),vec3(1.,.985,.95),L);return paint(sh,1.);}`
const WATER=`
struct Dr{vec3 C;float S;vec3 L;};
vec2 LD;float SH,AS,RM,BD,RO;
// 방울 하나: d=중심에서의 거리, r=반지름
void drop(inout Dr o,vec2 P,vec2 d,float r,vec3 h,float tail){
 vec2 e=d;e.y/=AS;if(tail>0.&&e.y<0.)e.y/=1.+tail;float ph=atan(e.y,e.x),an=1.+RO*(.085*sin(2.*ph+h.x*6.3)+.055*sin(3.*ph+h.y*6.3)+.03*sin(5.*ph+h.z*6.3));
 e.x*=1.+.16*sat(-e.y/r)*(1.+tail);float q=length(e)/(r*an);if(q>1.75)return;float k=max(aa*.75/r,.012);
 float qs=length(e-LD*-r*.16*vec2(1.,1.))/(r*an);float m=ss(1.+k,1.-k,q);
 o.S=mix(o.S,o.S+(1.-o.S)*.52*RM*ss(1.32,.86,qs),1.-m);float ca=exp(-sq((length(e+LD*r*.72))/(r*.34)))*(1.-m);o.L+=.20*SH*ca*vec3(1.);
 if(m<=0.)return;vec2 n=e/(r*an);float z=sqrt(max(0.,1.-min(q*q,1.)));vec3 C=o.C;
 if(has()){vec2 rp=P-d*(.35+2.05*q*q)*BD;C=imgB(rp,r*.05*BD);C=mix(C,img(P),sat(1.-BD*2.));}
 float up=dot(n,LD),sd=dot(n,vec2(-LD.y,LD.x));
 float S=RM*(.62*pow(q,5.)*(.62+.5*up)+.24*ss(-.1,.95,up)*q)+.03;
 float w=box(vec2(up,sd),vec2(.56,.02),vec2(.095,.20),.05+k)*(1.-.75*box(vec2(up,sd),vec2(.56,.02),vec2(.2,.012),.012+k));
 float rim=exp(-sq((q-.90)/.055))*(.25+.75*ss(.2,-.9,up));float cr=exp(-sq((q-.66)/.24))*pow(sat(-up),2.2);
 float dt=exp(-sq(length(vec2(up-.30,sd-.42))/.075));
 vec3 L=SH*(vec3(1.)*(1.05*w+.62*dt+.30*rim)+vec3(1.,.985,.96)*.62*cr);
 o.C=mix(o.C,C,m);o.S=mix(o.S,S,m);o.L=mix(o.L,L,m);}
void field(inout Dr o,vec2 P,float R,float share,float s){float c=R*2.5;vec2 i=floor(P/c);float pr=min(.93,v[1]*share*c*c/(uWH.x*uWH.y));
 for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 j=i+vec2(x,y);vec3 h=h3(j,s),k=h3(j,s+50.);if(h.z>pr)continue;float r=R*mix(1.,.45+.62*k.x,v[2]/100.);if(r<aa*.6)continue;vec2 ct=(j+.5+(h.xy-.5)*.5)*c;drop(o,P,P-ct,r,k,0.);}}
void setup(){float t=v[8]*PI/180.;LD=vec2(cos(t),sin(t));SH=v[3]/100.;AS=mix(1.,v[4]/100.,.8);RM=v[5]/100.;BD=v[6]/100.;RO=v[7]/50.;}
`
F[8]=WATER+`vec4 fx(vec2 P){setup();float z=v[0]/100.;Dr o;o.C=has()?img(P):vec3(0);o.S=0.;o.L=vec3(0);field(o,P,3.2*z,1.9,1.);field(o,P,6.5*z,.9,2.);field(o,P,13.*z,.42,3.);field(o,P,24.*z,.15,4.);field(o,P,40.*z,.035,5.);return lay(o.C,o.S,o.L);}`
F[23]=WATER+`vec4 fx(vec2 P){setup();float z=v[0]/100.;float cl=0.;Dr o;
 for(int l=0;l<2;l++){float c=l==0?92.:150.;float i=floor(P.x/c);for(int x=-1;x<2;x++){float j=i+float(x);vec3 h=h3(vec2(j,1.),60.+float(l));if(h.z>.42)continue;float w=(2.6+4.*h.y)*(l==0?1.:1.5),X=(j+.2+.6*h.x)*c+9.*gn(vec2(P.y/120.,j),9.)+2.*gn(vec2(P.y/24.,j),10.),yb=uWH.y*(.25+.75*h1(j,70.+float(l)));cl=max(cl,ss(w+1.,w-1.4,abs(P.x-X)*(1.+.25*gn(vec2(P.y/16.,j),12.)))*ss(yb+3.,yb-3.,P.y));}}
 float fog=(1.-cl*.93)*(.80+.28*fbm(P/190.,4.,3));vec3 C=vec3(0);if(has()){C=mix(img(P),imgB(P,11.)*.76+vec3(.74,.80,.86)*.24,sat(fog));}
 o.C=C;o.S=has()?0.:0.;o.L=has()?vec3(0):vec3(.80,.86,.92)*.22*fog;
 float m=gn(P/1.5,6.)*.5+gn(P/.8,7.)*.35;o.L+=vec3(.05)*max(0.,m)*fog;o.S+=.10*max(0.,-m)*fog;
 vec2 PP=P;field(o,P,2.3*z,2.2,1.);field(o,P,4.2*z,1.25,2.);field(o,P,8.*z,.34,3.);field(o,P,15.*z,.055,4.);
 for(int l=0;l<2;l++){float c=l==0?92.:150.;float i=floor(P.x/c);for(int x=-1;x<2;x++){float j=i+float(x);vec3 h=h3(vec2(j,1.),60.+float(l));if(h.z>.42)continue;float w=(2.6+4.*h.y)*(l==0?1.:1.5),yb=uWH.y*(.25+.75*h1(j,70.+float(l))),X=(j+.2+.6*h.x)*c+9.*gn(vec2(yb/120.,j),9.)+2.*gn(vec2(yb/24.,j),10.);drop(o,P,P-vec2(X,yb),w*1.65*max(.7,z),h,.7);}}
 return lay(o.C,o.S,o.L);}`
F[24]=WATER+`vec4 fx(vec2 P){setup();float z=v[0]/100.;Dr o;o.C=has()?mix(img(P),imgB(P,3.),.55):vec3(0);o.S=0.;o.L=vec3(0);
 field(o,P,2.4*z,2.6,1.);field(o,P,4.6*z,1.1,2.);
 float tr=v[9]/100.;for(int l=0;l<3;l++){float c=l==0?46.:l==1?78.:140.;float i=floor(P.x/c);for(int x=-1;x<2;x++){float j=i+float(x);vec3 h=h3(vec2(j,1.),60.+float(l)),k=h3(vec2(j,2.),64.+float(l));if(h.z>.80)continue;
   float r=(3.6+4.4*h.y)*(l==0?.8:l==1?1.3:2.)*sqrt(z),yb=uWH.y*(.08+1.02*k.x),len=uWH.y*(.16+.55*k.y)*tr;
   #define XX(y) ((j+.2+.6*h.x)*c+11.*gn(vec2((y)/105.,j),9.)+3.*gn(vec2((y)/27.,j),10.))
   float X=XX(P.y),t=(yb-P.y)/max(1.,len);if(tr>0.&&t>0.&&t<1.){float w=r*(.80*pow(1.-t,.45)+.10)*(.72+.42*gn(vec2(P.y/13.,j),13.));float d=(P.x-X)/max(w,.01),m=ss(1.+aa/w,1.-aa/w,abs(d))*ss(1.,.82,t);
    if(m>0.){vec3 C=has()?img(P-vec2(d*w*1.9*BD,0.)):vec3(0);float e=pow(abs(d),3.);o.C=mix(o.C,C,m);o.S=mix(o.S,RM*(.42*e*ss(-.6,.9,d*LD.x*-1.)+.04),m);o.L=mix(o.L,vec3(1.)*SH*(.55*exp(-sq((d-LD.x*.5)/.16))*(.5+.5*vn(vec2(P.y/9.,j),15.))+.16*exp(-sq((d+LD.x*.72)/.2))),m);}}
   for(int b=0;b<4;b++){float yy=yb-len*(.22+.21*float(b)+.12*h1(j*7.+float(b),66.));if(tr>.05&&yy>0.)drop(o,P,P-vec2(XX(yy),yy),r*(.52-.08*float(b)),h3(vec2(j,b),67.),.35);}
   drop(o,P,P-vec2(XX(yb),yb),r*1.12,k,.75);}}
 field(o,P,10.*z,.10,3.);return lay(o.C,o.S,o.L);}`
F[9]=`vec4 fx(vec2 P){vec3 L=vec3(0);float z=v[0]/100.;vec2 C=uWH*.5;
 for(int l=0;l<4;l++){float R=(l==0?13.:l==1?27.:l==2?48.:80.)*z,c=R*2.7,pr=min(.9,v[1]*(l==0?1.2:l==1?.8:l==2?.45:.18)*c*c/(uWH.x*uWH.y));vec2 i=floor(P/c);
  for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 j=i+vec2(x,y);vec3 h=h3(j,float(l)),k=h3(j,float(l)+30.);if(h.z>pr)continue;vec2 ct=(j+.5+(h.xy-.5)*.55)*c,d=P-ct;float r=R*(.62+.42*k.x);
   vec2 o=(ct-C)/length(C);float cat=dot(o,o);vec2 u=length(o)>.001?normalize(o):vec2(1,0);float a=atan(d.y,d.x),pg=cos(PI/9.)/cos(mod(a+.3,2.*PI/9.)-PI/9.);
   float q=length(d)/r/mix(1.,pg,.55);float q2=length(d+u*r*.62*cat)/(r*1.10);q=max(q,q2);float s=max(aa/r,.008+.20*v[2]/100.*(l==3?1.:.55));float m=ss(1.+s,1.-s,q);if(m<=0.&&q>2.4)continue;
   float ring=exp(-sq((q-.93+s*.5)/(.055+s*.6)))*.62,on=.05*sin(q*34.+k.z*9.),tx=.92+.10*vn(d/r*5.+j*7.,9.);
   float ty=k.z;vec3 col=ty<.45?vec3(1.,.55,.20):ty<.70?vec3(1.,.74,.42):ty<.84?vec3(1.,.28,.42):ty<.93?vec3(.30,.62,1.):vec3(.45,1.,.82);
   vec3 fr=mix(vec3(1.),vec3(1.05,.95,1.08),q);float br=(.10+.62*k.y*k.y)*(l==3?.42:l==2?.65:1.);L+=hue(col,v[3]*PI/180.)*fr*br*(m*(.58+on+ring)*tx+.07*exp(-max(0.,q-1.)*2.2));}}
 return lit(L);}`
F[10]=`vec4 fx(vec2 P){float g=max(v[0],aa*2.2);vec2 c=(P-uWH*.5)/(uWH*.5);float bn=v[3]/100.*.10;vec2 w=c*(1.+bn*vec2(c.y*c.y,c.x*c.x));vec2 Q=uWH*.5+w*uWH*.5/(1.+bn*.35);
 vec2 d=abs(Q-uWH*.5)-uWH*.5+20.*v[3]/100.;float ed=length(max(d,0.))-20.*v[3]/100.+min(max(d.x,d.y),0.);float in_=v[3]>0.?ss(.9,-.9,ed):1.;
 float ly=Q.y/g,yy=(floor(ly)+.5)*g;float ph=fract(ly)-.5;float th=v[1]/100.;float vg=1.-v[2]/100.*pow(sat(dot(c,c)*.52),1.35);
 float px=max(g*.72,aa*3.),m=fract(Q.x/px);vec3 tri=vec3(ss(.30,.16,abs(m-.1667)),ss(.30,.16,abs(m-.5)),ss(.30,.16,abs(m-.8333)));float ta=v[4]/100.*ss(1.2,2.6,px/aa);tri=mix(vec3(1),tri*1.75+.22,ta);
 if(!has()){float s=exp(-sq(ph/mix(.55,.20,th)));return paint(vec3(.03,.02,.05),1.-(s*.9+.1)*vg*in_);}
 vec3 C;C.r=img(vec2(Q.x+.9*bn*10.+.55,mix(Q.y,yy,.75))).r;C.g=img(vec2(Q.x,mix(Q.y,yy,.75))).g;C.b=img(vec2(Q.x-.9*bn*10.-.55,mix(Q.y,yy,.75))).b;C=pow(C,vec3(1.18));
 float l=mx(C);float s=exp(-sq(ph/mix(.62,.20,th)/(.72+.55*l)));vec3 o=C*(s*1.28+.06)*tri;vec3 bl=imgB(Q,9.);o+=bl*bl*.34+vec3(.012,.014,.02);o*=1.+.02*gn(vec2(Q.y/90.,1.),3.);
 float gl=exp(-sq((c.x*.8+c.y+1.05)/.32))*.05*v[3]/100.;return vec4(sat3((o*vg*1.16+gl)*in_),1);}`
F[11]=`float slub(float u,float j,float s){return .88+.16*gn(vec2(u*.018,j*7.1),s)+.10*gn(vec2(u*.11,j*3.3),s+1.);}
vec4 fx(vec2 P){vec2 st=max(vec2(v[0],v[1]),aa*1.9)*1.0;vec2 w=vec2(gn(P/70.,1.),gn(P/70.+9.,2.))*1.6;vec2 q=(P+w)/st;vec2 j=floor(q),f=q-j-.5;float od=mod(j.x+j.y,2.)<.5?1.:0.;
 float wd=v[2]/100.*.56;float a=slub(P.y,j.x,5.)*wd,b=slub(P.x,j.y,8.)*wd;
 float hv=sqrt(max(0.,1.-sq(f.x/a))),hh=sqrt(max(0.,1.-sq(f.y/b)));float uv=cos(f.y*PI)*.55+.45,uh=cos(f.x*PI)*.55+.45;
 float V=hv>0.?(od>.5?uv+.45*hv:.42*hv*(1.-uh*.8)):0.,H=hh>0.?(od<.5?uh+.45*hh:.42*hh*(1.-uv*.8)):0.;bool vt=V>H;float h=max(V,H);
 float fib=vt?gn(vec2(P.x*1.9+P.y*.55,P.y*.16),20.):gn(vec2(P.x*.16,P.y*1.9+P.x*.55),21.);float nx=vt?f.x/a:f.y/b;
 float tone=vt?.96+.18*(h1(j.x,30.)-.5)+.10*gn(vec2(P.y*.02,j.x*3.),31.):.99+.20*(h1(j.y,32.)-.5)+.10*gn(vec2(P.x*.02,j.y*3.),33.);
 float s=.5+(h*.44-.36)*.86+fib*.085-(nx*.12)*step(.01,h)+(tone-.97)*.55;s=mix(s,.22,step(h,.001)*.6);s+=.05*fbm(P/120.,40.,2);
 return weave(P,mix(vec3(.36,.33,.28),vec3(1.,.985,.95),sat(s))-.16,1.05);}`
F[12]=`vec4 fx(vec2 P){vec2 q=rot(-v[2]*PI/180.)*(P-uWH*.5);q.y-=uWH.y*(v[3]/100.-.5);vec3 L=vec3(0);float W=v[0]*1.05;
 for(int i=0;i<8;i++){if(float(i)>=v[1])break;float f=float(i);vec3 h=h3(vec2(f,3),4.);float y0=(f-(v[1]-1.)*.5)*125.*(.8+.5*h.x)+(h.y-.5)*34.,sp=(.6+.9*h.z)*W;float fan=1.+.00075*(q.x+500.)*(.5+h.x);
  float y=q.y-y0-q.x*(h.y-.5)*.12-7.*gn(vec2(q.x/210.,f),6.);float t=y/(sp*fan)+.5;float den=1./fan;
  float along=ss(-.55,.15,gn(vec2(q.x/330.,f*3.),8.)+.18)*(.68+.32*gn(vec2(q.x/60.,f*5.),9.));float fine=.86+.20*gn(vec2(q.x/420.,y/2.3+f*9.),10.)+.10*gn(vec2(q.x/500.,y/.9),11.);
  vec3 c=pow(spec(t),vec3(1.15))*1.05+vec3(1.,.97,.9)*.30*exp(-sq((t-.47)/.30));L+=c*along*fine*den*(i==0?1.:.75-.05*f);
  L+=spec(sat(t*.5+.25))*.10*exp(-sq((t-.5)/1.1))*along;}
 return lit(L*.82);}`
F[13]=`vec4 fx(vec2 P){vec3 L=vec3(0);float z=v[0]/100.,ar=uWH.x*uWH.y;float cl=.12+1.9*sq(ss(-.40,.45,fbm(P/230.,3.,4)));
 for(int l=0;l<4;l++){float r=(l==0?.75:l==1?1.25:l==2?2.1:3.6)*z,c=max(r*3.,3.2),pr=min(.95,v[1]*(l==0?5.:l==1?2.6:l==2?.9:.22)*c*c/ar)*cl;vec2 i=floor(P/c);
  for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 j=i+vec2(x,y);vec3 h=h3(j,float(l)),k=h3(j,float(l)+20.);if(h.z>pr)continue;vec2 d=rot(k.x*6.3)*(P-(j+.25+.5*h.xy)*c);d.y/=.45+.55*k.z;
   vec2 q=abs(d);float hx=max(q.x*.866+q.y*.5,q.y)/r;float m=ss(1.+aa/r,1.-aa/r,hx)*min(1.,sq(r/aa*1.6));float fl=pow(k.y,2.6);float gr=.7+.5*(d.x/r)*(k.x-.5)*2.;
   vec3 col=mix(vec3(1.,.90,.72),k.z<.33?vec3(1.,.72,.45):k.z<.66?vec3(.86,.93,1.):vec3(1.,.97,.90),.7);L+=col*m*(.22+2.4*fl)*gr;}}
 float n=v[1]*v[3]/100.*.42;for(int l=0;l<2;l++){float c=l==0?95.:210.,pr=min(.95,n*(l==0?.8:.3)*c*c/ar);vec2 i=floor(P/c);
  for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 j=i+vec2(x,y);vec3 h=h3(j,40.+float(l)),k=h3(j,50.+float(l));if(h.z>pr*cl)continue;vec2 d=P-(j+.2+.6*h.xy)*c;float len=(l==0?9.:24.)*(.4+1.1*k.x*k.x)*v[2]/100.*sqrt(z);if(length(d)>len*3.4)continue;d=rot(.22+.12*k.y)*d;
   float w=.30+len*.013,b=length(d);vec2 q=abs(d);float st=exp(-q.y/w)*exp(-q.x/(len*.42))+exp(-q.x/w)*exp(-q.y/(len*.42));vec2 e=abs(rot(.785)*d);st+=.42*(exp(-e.y/w)*exp(-e.x/(len*.17))+exp(-e.x/w)*exp(-e.y/(len*.17)));
   vec3 col=mix(vec3(1.,.93,.80),vec3(.88,.95,1.),k.y);L+=col*(st*1.15+2.2*exp(-sq(b/(len*.075+.5)))+.30*exp(-b/(len*.20)));L+=spec(sat(q.x>q.y?q.x/len*.9:q.y/len*.9))*st*.35*ss(.12*len,.5*len,b);}}
 return lit(L*.95);}`
F[14]=`vec4 fx(vec2 P){float a=v[2]*PI/180.;vec2 d=vec2(cos(a),sin(a));float g=v[0],u=dot(P,d)/g,z=fract(u)-.5,b=v[3]/100.,id=floor(u);float t=z*2.;
 float nx=t*.94,nz=sqrt(1.-nx*nx);float dis=-g*b*(.55*t+.60*t*abs(t)*(1.-nz*.35))*1.15;float wv=.7*gn(vec2(dot(P,vec2(-d.y,d.x))/90.,id),4.);
 vec3 C=vec3(0);if(has()){float r=.7+g*.018*b;vec2 q=P+d*(dis+wv*b);C=vec3(imgB(q+d*g*.022*b*t,r).r,imgB(q,r).g,imgB(q-d*g*.022*b*t,r).b);}
 float l=v[1]/100.;float edge=ss(.80,1.,abs(t));float e2=exp(-sq((1.-abs(t))*g*.5/.85));
 float S=.13*ss(-.1,.95,t)+.30*edge*step(0.,t)+.10*edge+.24*e2;float s1=exp(-sq((t+.58)/.075))*.62+exp(-sq((t+.36)/.20))*.13+exp(-sq((t-.72)/.035))*.30+exp(-sq((t+.93)/.03))*.34;s1*=.86+.18*gn(vec2(dot(P,vec2(-d.y,d.x))/130.,id*3.),6.);
 return lay(C,S*(.55+.6*l),vec3(1.,.995,.98)*s1*l);}`
F[34]=`float hm(vec2 q){q+=.22*vec2(gn(q*.9,1.),gn(q*.9+5.,2.));float h=0.;vec2 i=floor(q),f=q-i;float w=0.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=vec2(x,y);vec3 k=h3(i+g,3.);vec2 r=g+.5+(k.xy-.5)*.75-f;float d=dot(r,r);float e=exp(-d*5.2);h+=e*d*(1.1+.5*k.z);w+=e;}return .30*h/w+.44*gn(q*.95,8.)+.07*gn(q*1.9+4.,9.);}
vec4 fx(vec2 P){float g=v[0]*.72,e=.03;vec2 q=P/g;float h=hm(q);vec2 n=vec2(hm(q+vec2(e,0))-h,hm(q+vec2(0,e))-h)/e*.62;float a=v[2]*PI/180.;vec2 l=vec2(-sin(a)-.35,-cos(a));l=normalize(l);float b=v[3]/100.;
 vec3 C=vec3(0);if(has()){vec2 o=-n*g*.50*b;C=vec3(imgB(P+o*1.05,1.1).r,imgB(P+o,1.1).g,imgB(P+o*.95,1.1).b);}
 float t=dot(n,l),u=dot(n,vec2(-l.y,l.x)),gl=v[1]/100.;float s=exp(-sq((t-.42)/.085))*exp(-sq((u-.05)/.12))*.95+exp(-sq((t+.44)/.05))*exp(-sq(u/.10))*.22+.10*ss(.1,.6,t);
 float S=.20*ss(.05,.7,-t)+.10*ss(.35,.7,length(n));return lay(C,S,vec3(1.)*s*gl*1.35);}`
F[15]=`vec4 fx(vec2 P){vec4 o=vec4(0);float z=v[1]/100.,ar=uWH.x*uWH.y;
 for(int l=0;l<4;l++){float r=(l==0?2.6:l==1?5.5:l==2?10.5:18.)*z,c=r*2.35,pr=min(.93,v[0]*(l==0?2.2:l==1?1.05:l==2?.42:.13)*c*c/ar);vec2 i=floor(P/c);
  for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 j=i+vec2(x,y);vec3 h=h3(j,float(l)),k=h3(j,float(l)+20.),m=h3(j,float(l)+30.);if(h.z>pr)continue;vec2 d=P-(j+.5+(h.xy-.5)*.4)*c;d=rot((k.x-.5)*v[2]*PI/180.)*d;d.y/=.55+.45*k.y;
   float s=-9.;for(int n=0;n<6;n++){vec3 e=h3(j*3.+float(n),60.+float(l));float a=(float(n)+e.x*.85)*PI/3.;s=max(s,dot(d,vec2(cos(a),sin(a)))-r*(.42+.46*e.y));}
   s+=r*.045*gn(d/r*5.+j,70.);float M=ss(aa*.7,-aa*.7,s);float sh=ss(1.6,-.8,s-.5)*.14*(1.-M);
   vec3 col=m.x<.17?vec3(.13,.20,.29):m.x<.33?vec3(.86,.42,.32):m.x<.48?vec3(.93,.70,.42):m.x<.62?vec3(.22,.52,.47):m.x<.76?vec3(.96,.93,.87):m.x<.88?vec3(.66,.63,.60):vec3(.75,.52,.47);
   float vein=exp(-abs(fbm(d/r*1.5+j*5.,80.,3))*17.);float tx=1.+.16*fbm(P/3.3+j,83.,3)+.07*gn(P/.9,84.);col=mix(col*tx,vec3(.95,.93,.90),vein*.30*step(.35,m.y));col*=1.-.20*exp(s/(r*.07+.35));
   o=over(o,paint(vec3(.1,.08,.07),sh));o=over(o,paint(col,M));}}
 return o;}`
F[16]=`float ap(vec2 d,float n,float r){float a=atan(d.y,d.x)+.35;return length(d)*cos(mod(a,2.*PI/n)-PI/n)/cos(PI/n)*mix(1.,.985,r);}
vec4 fx(vec2 P){vec2 s=uWH*vec2(v[0],v[1])/100.,c=uWH*.5,d=P-s;float R=v[2],r=length(d)/R,an=atan(d.y,d.x);vec3 L=vec3(0);
 L+=vec3(1.,.95,.86)*(1.9*exp(-sq(r/.055))+.62*exp(-r/.085)+.20*exp(-r/.34)*vec3(1.,.80,.56)+.055*exp(-r/1.1)*vec3(1.,.62,.38));
 float ray=0.;for(int i=0;i<3;i++){float f=i==0?7.:i==1?23.:61.;float n=vn(vec2(an/(2.*PI)*f+f,float(i)*3.),4.);n=mix(n,vn(vec2(fract(an/(2.*PI)+.5)*f,float(i)*3.),4.),0.);ray+=pow(n,i==0?5.:4.)*(i==0?.7:i==1?.55:.30)*exp(-r/(i==0?.42:i==1?.26:.17));}
 float st=pow(abs(cos(an*7.+.4)),90.)*exp(-r/.34)*.85;L+=vec3(1.,.90,.74)*(ray*.42+st*.50)*ss(.0,.06,r);
 L+=vec3(.48,.66,1.)*(exp(-abs(d.y)/(R*.0085))*exp(-abs(d.x)/(R*1.35))*.50+exp(-abs(d.y)/(R*.045))*exp(-abs(d.x)/(R*.9))*.085);
 float hl=abs(r-1.02);L+=spec(sat((r-.93)/.18))*.20*ss(.10,.0,hl)*(.55+.6*vn(vec2(an*14.,1.),7.));
 vec2 ax=c-s;for(int i=0;i<13;i++){vec3 h=h3(vec2(i,1),9.),k=h3(vec2(i,2),10.);float f=.45+float(i)*.155+.05*h.x;vec2 g=P-(s+ax*f);float q=R*(.025+.20*h.y*h.y),b=(.028+.10*k.x*k.x)*(i==6?1.7:1.);
  vec3 col=k.y<.3?vec3(1.,.56,.26):k.y<.55?vec3(.36,.92,.70):k.y<.8?vec3(.40,.60,1.):vec3(.86,.42,1.);
  float e=max(aa/q,.035);float mr=ss(1.+e,1.-e,ap(g,7.,0.)/q),mg=ss(1.+e,1.-e,ap(g,7.,0.)/(q*1.03)),mb=ss(1.+e,1.-e,ap(g,7.,0.)/(q*1.06));float pr=.45+.75*pow(sat(length(g)/q),2.5);L+=col*vec3(mr,mg,mb)*b*pr*2.1;}
 return lit(L);}`
F[17]=`vec4 fx(vec2 P){vec2 d=P-uWH*vec2(v[0],v[1])/100.;float an=atan(d.y,d.x)/(2.*PI)+.5,r=length(d*vec2(1.,uWH.x/uWH.y*.72)),R=length(d);float A=0.;
 for(int l=0;l<4;l++){float n=max(3.,floor(v[2]*(l==0?.55:l==1?1.:l==2?1.7:2.6))),u=an*n;float i=floor(u);for(int x=-1;x<2;x++){float j=mod(i+float(x)+n,n);vec3 h=h3(vec2(j,l),3.),k=h3(vec2(j,l),4.);if(h.z>(l==0?.45:l==1?.7:.62))continue;float cl=.45+1.1*vn(vec2(j/n*9.,float(l)),6.);
   float dx=u-(i+float(x)+.25+.5*h.x),w=(l==0?.34:l==1?.22:l==2?.15:.10)*(.35+.9*k.x)*cl;float st=v[3]*(.62+.75*k.y*k.y+(l==0?.18:0.));float t=max(0.,(r-st)/(uWH.x*.62));float g=w*min(1.,pow(t*2.1,.85));
   float px=2.*PI*R/n;g*=1.+.05*gn(vec2(r/17.,j),7.);float m=ss(aa*.7,-aa*.7,(abs(dx)-g)*px)*step(st,r);m*=min(1.,g*px/aa*1.4);A=max(A,m);}}
 A*=.985-.05*step(.74,vn(P/1.4,12.));return paint(vec3(.055,.05,.075),A);}`
F[18]=`vec4 fx(vec2 P){float s=.5+.115*fbm(P/95.,1.,4)+.05*fbm(P/16.,2.,3)+.03*gn(P/1.3,3.);vec3 c=vec3(s)*vec3(1.02,1.,.955);float ln=max(v[1],3.),ar=uWH.x*uWH.y;
 for(int l=0;l<5;l++){float L=ln*(l==0?.5:l==1?.8:l==2?1.2:l==3?1.9:.35),C=L*1.25,pr=min(.96,v[0]*(l==0?.75:l==1?.55:l==2?.35:l==3?.12:.35)*C*C/ar);vec2 i=floor(P/C);
  for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 j=i+vec2(x,y);vec3 h=h3(j,10.+float(l)),k=h3(j,20.+float(l)),m=h3(j,30.+float(l));if(h.z>pr)continue;vec2 d=P-(j+.5+(h.xy-.5)*.8)*C;d=rot(-(v[2]*PI/180.+(k.x-.5)*3.0))*d;float t=d.x/(L*.6);if(abs(t)>1.)continue;
   float y0=L*((k.y-.5)*.55*(t*t-.3)+.09*sin(t*3.+k.z*6.)+(m.x-.5)*.16*t*t*t),w=(.28+.62*m.y*m.y)*(1.-.75*t*t)*(l==4?.8:1.);float q=abs(d.y-y0);float a=ss(w+aa*.7,w-aa*.5,q)*min(1.,w/aa*1.6);
   bool dk=m.z>.80;c=mix(c,dk?vec3(.33,.25,.19):vec3(.90,.885,.83),a*(dk?.26:.45+.35*k.z));c-=dk?0.:.09*exp(-sq((d.y-y0-w-.5)/.55))*(1.-a);}}
 vec4 f=vor(P/13.,50.,1.);float fl=step(.945,h3(f.zw,51.).x)*ss(.12,.05,f.x+.05*gn(P/1.5,52.));c=mix(c,vec3(.36,.28,.22),fl*.55);return weave(P,c+.115,1.15);}`
F[19]=`float ht(vec2 P){vec2 q=P/uWH.y;float a=v[2]/65.;vec2 w=vec2(fbm(q*1.1+3.,2.,3),fbm(q*1.1+8.,4.,3));return q.y*.62+q.x*.18+a*(.62*fbm(q*1.25+w*.7,6.,4)+.05*fbm(q*5.,12.,2));}
vec4 fx(vec2 P){float n=v[0],e=.7;float h=ht(P);vec2 g=vec2(ht(P+vec2(e,0))-h,ht(P+vec2(0,e))-h)/e*n;float gl=max(length(g),1e-4),u=h*n;float i=floor(u+.5),d=abs(u-i)/gl;bool ix=mod(i,5.)<.5;float w=v[1]*(ix?.36:.17);
 float gp=1./gl;float a=ss(w+aa*.75,w-aa*.5,d)*min(1.,w/aa*1.8)*(ix?1.:.66)*ss(1.6,3.4,gp/max(w,.3));float t=sat(h*.95+.12);
 vec3 c=mix(vec3(.45,.62,1.),vec3(.42,1.,.90),ss(.05,.34,t));c=mix(c,vec3(1.,.88,.50),ss(.34,.62,t));c=mix(c,vec3(1.,.46,.50),ss(.62,.98,t));
 float f=fract(u);vec3 L=c*(a*1.6+.055*(1.-f)+.26*exp(-d/2.6)*(ix?.5:.2));return lit(L);}`
F[20]=`float fern(vec2 q,float s){if(q.x<-.02||q.x>1.03)return 0.;q.y+=.05*sin(q.x*3.+s*6.);float y=abs(q.y),w=max(.0055*(1.25-q.x),.0016);float a=ss(w*2.4,0.,y)*.95;float dn=.052;float sd=q.y<0.?.5:0.;
 float t=q.x-y*.577,k=t/dn+sd,id=floor(k),f=(fract(k)-.5)*dn*.866;float lim=(1.02-t)*.40*(.62+.55*fract(sin(id*12.99+s*78.2+sd)*437.5));float s1=y*1.1547;if(t>0.&&s1<lim){float ta=1.-s1/lim;a=max(a,ss(.0052*ta+.002,0.,abs(f))*(.55+.4*ta));
  float d2=.0175,u=s1-abs(f)*.577,k2=u/d2,f2=(fract(k2)-.5)*d2*.866;float l2=dn*.46*ta;if(u>0.&&abs(f)*1.15<l2)a=max(a,ss(.0030,0.,abs(f2))*(.42+.3*ta));}
 return a;}
vec4 fx(vec2 P){vec2 c=P-uWH*.5;vec2 b=min(P,uWH-P);float eg=v[1]/100.*uWH.y*1.25;float ed=length(max(eg*1.25-b,0.))/(eg*1.25);float n=fbm(P/70.,3.,4),n2=fbm(P/15.,8.,3);float cover=ed+.40*n+.10*n2;float dn=v[0]/3200.;
 float mask=ss(.16,.92,cover*(.72+.28*min(dn,2.)));float A=0.;
 for(int l=0;l<3;l++){float L=(l==0?66.:l==1?120.:190.)*v[2]/100.+4.,C=L*.60;vec2 i=floor(P/C);for(int y=-2;y<3;y++)for(int x=-2;x<3;x++){vec2 j=i+vec2(x,y);vec3 h=h3(j,20.+float(l));vec2 o=(j+h.xy)*C;vec2 bb=min(o,uWH-o);float e=length(max(eg*1.15-bb,0.))/(eg*1.15);if(h.z>e*1.05*min(1.6,.35+dn*.75)||e<.12)continue;vec2 to=normalize(uWH*.5-o+vec2(.01));float a=atan(to.y,to.x)+(h1(j.x*13.+j.y*7.,30.)-.5)*2.3;vec2 q=rot(-a)*(P-o)/(L*(.65+.5*h.x));if(q.x>-.05&&q.x<1.05&&abs(q.y)<.5)A=max(A,fern(q,h.y)*(.60+.40*e));}}
 float cr=pow(1.-abs(gn(P/3.1,40.)),5.)*.35+pow(1.-abs(gn(P/7.3+3.,41.)),7.)*.30;float gr=vn(P/1.0,42.);vec3 k=h3(floor(P/1.4),43.);float sp=step(.985,k.x)*k.y*mask;
 float M=sat(mask*(.52+.32*cr+.16*gr)+A*.18);vec3 ice=vec3(.80,.90,.98);float L=A*.74+mask*cr*.55+sp*.8;
 if(!has())return lay(vec3(0),0.,ice*sat(M*.42+L*.8));
 vec3 C=img(P+A*2.);vec3 B=imgB(P,8.)*.72+ice*.26;C=mix(C,B,sat(M*1.12));return lay(C,.12*mask*(1.-cr)*(1.-A),ice*L*.92);}`
F[21]=`vec4 fx(vec2 P){vec2 q=rot(-v[2]*PI/180.)*(P-uWH*.5)+1.3*vec2(gn(P/85.,1.),gn(P/85.+4.,2.));float y=max(1.55,aa*2.1);float g=max(y*4.,floor(v[0]/y+.5)*y);vec2 t=q/y,j=floor(t),f=t-j-.5;vec2 bn=vec2(mod((j.x+.5)*y,g)/g,mod((j.y+.5)*y,g)/g);float wb=v[1]/100.;float a=step(bn.x,wb),b=step(bn.y,wb);
 bool warp=mod(j.x+j.y,2.)<.5;float on=warp?a:b;vec3 col=hue(vec3(.66,.13,.20),v[3]*PI/180.);col=mix(col,vec3(lum(col)),.10);vec3 wh=vec3(.985,.975,.95);vec3 c=mix(wh,col,on*.92);c=mix(c,c*mix(vec3(1),col*1.1,(a+b)*.16),.6);
 float al=warp?f.y:f.x,ac=warp?f.x:f.y;float h=sqrt(max(0.,1.-sq(ac/.56)))*(.72+.28*cos(al*PI));float id=warp?j.x:j.y;float sl=.10*(h1(id,warp?20.:21.)-.5)+.07*gn(vec2((warp?j.y:j.x)*.12,id*3.),22.);float tw=.08*sin((al*1.2+ac)*6.*1.5);
 c*=.66+.40*h+sl+tw*ss(1.6,.6,aa/y*2.5);c*=1.+.10*fbm(P/140.,30.,3);return paint(c,1.);}`
F[22]=`vec4 fx(vec2 P){vec2 b=min(P,uWH-P)-v[1];bool rx=P.x>uWH.x*.5,ry=P.y>uWH.y*.5;float d=v[0];float s=max((b.x+b.y-d)*.7071,max(-b.x,-b.y));vec2 o=vec2(rx?-1.:1.,ry?-1.:1.);
 vec2 sb=b-vec2(1.6,2.4)*o;float s2=max((sb.x+sb.y-d)*.7071,max(-sb.x,-sb.y));float sh=.46*exp(-max(0.,s2)/3.2)+.09*exp(-max(0.,s2)/8.);
 float m=ss(aa*.7,-aa*.7,s);float hyp=(d-b.x-b.y)*.7071;float g=.5*fbm(P/1.9,3.,3)+.35*gn(vec2((b.x+b.y)/1.0,(b.x-b.y)/9.),5.);float l=v[2]/100.;
 float fold=exp(-sq((hyp-d*.085)/.8)),em=exp(-sq((hyp-d*.125)/.7));float pu=sat(hyp/(d*.7));float dome=.045*cos((b.x-b.y)/d*2.4)+.05*ss(.0,.35,pu)-.07*ss(.6,1.,pu);
 float lt=(rx?-.02:.03)+(ry?-.035:.03);float t=l*(.93+dome+lt+.075*g)-.16*fold+.085*em;t+=.20*exp(-sq((hyp-.9)/.65))-.20*exp(-sq((hyp-2.3)/.8));t-=.10*exp(min(0.,s)/1.4)*step(hyp,d*.7)*step(2.,hyp);
 vec3 c=vec3(1.,.985,.945)*t;vec4 r=paint(vec3(.07,.05,.06),sh*ss(-1.,1.5,s2+3.));return over(r,paint(c,m));}`
F[25]=`float ca(vec2 q,float b){float t=1.7+b+uSeed*.013;vec2 p=mod(q*2.*PI,2.*PI)-250.,i=p;float c=1.;for(int n=0;n<5;n++){float a=t*(1.-3.5/float(n+1));i=p+vec2(cos(a-i.x)+sin(a+i.y),sin(a-i.y)+cos(a+i.x));c+=1./length(vec2(p.x/(sin(i.x+a)/.005),p.y/(cos(i.y+a)/.005)));}c/=5.;c=1.17-pow(c,1.4);return pow(abs(c),8.);}
vec4 fx(vec2 P){vec2 q=rot(-v[2]*PI/180.)*(P-uWH*.5);float w=v[0]*1.25,s=v[1]/100.;vec2 d=vec2(fbm(q/230.,3.,3),fbm(q/230.+5.,5.,3));q+=d*62.*s;q.x*=.78;vec2 u=q/w;float e=.006;
 float r=ca(u+vec2(e,0),0.),g=ca(u,0.),b=ca(u-vec2(e,0),0.);float g2=ca(u*1.63+.4,2.1);vec3 L=vec3(r,g,b)*vec3(1.,1.02,.98)*1.12+vec3(.65,.92,1.)*g2*.26;L*=.62+.75*ss(-.4,.5,fbm(P/260.,9.,2));L=pow(L,vec3(1.35))*1.35;L=L/(1.+L*.30);
 vec3 C=vec3(0);if(has()){C=img(P+vec2(ca(u+vec2(.02,0),0.)-g,ca(u+vec2(0,.02),0.)-g)*3.5*s+d*7.*s);C=C*mix(vec3(1),vec3(.90,.98,1.03),.7);}return lay(C,.07,L*vec3(.93,1.,.98));}`
F[26]=`vec4 fx(vec2 P){float T=1.,z=v[2]/100.;vec2 w=P+vec2(3.*gn(P/60.,2.),3.*gn(P/60.+5.,3.));
 for(int i=0;i<90;i++){if(float(i)>=v[0])break;vec3 h=h3(vec2(i,1),5.),k=h3(vec2(i,2),6.);float R=(46.+64.*h.z)*z;float dp=k.x*k.x;float s=max(v[1]*(.35+2.4*dp),aa);vec2 c=vec2(h.x,h.y)*(uWH+120.)-60.;c=mix(c,c*vec2(.62,.8)-vec2(20.,40.),step(.45,k.z));vec2 d=w-c;if(length(d)>R*2.1+s)continue;
  d=rot(-(k.y*1.7-.35+(k.z>.45?0.:2.6)))*d/R;float sr=s/R;float x=d.x+1.45,yb=.20*sin(x*1.15+h.x*6.);float st=abs(d.y-yb)-.020*(1.6-x*.4);float D=max(st,max(-x,x-2.95));
  for(int n=0;n<11;n++){float f=float(n);float x0=.18+f*.262;float sd=mod(f,2.)<.5?1.:-1.;vec3 q=h3(vec2(i,n),9.);float y0=.20*sin(x0*1.15+h.x*6.);vec2 e=vec2(x-x0,d.y-y0);float a=n==10?.1:sd*(.70+.45*(q.x-.5));e=rot(-a)*e;float L=(.62+.30*q.y)*(1.-.035*f);float u=sat(e.x/L);float wd=L*.21*(.7+.6*q.z)*pow(sin(PI*pow(u,.72)),.85);float g=abs(e.y-.07*sin(u*3.))-wd;if(e.x<0.)g=length(e);if(e.x>L)g=length(e-vec2(L,0.));D=min(D,g);}
  float a=ss(sr,-sr*.85,D)*mix(.92,.55,dp);T*=1.-a;}
 float pool=ss(-.35,.35,fbm(P/150.,20.,2)+.12);float sh=1.-T*mix(.82,1.,pool);vec3 c=mix(vec3(1.,.99,.955),vec3(.17,.20,.27),sh*.97);return paint(c,1.);}`
F[27]=`vec4 fx(vec2 P){vec2 q=rot(-v[1]*PI/180.)*(P-uWH*.5);vec3 L=vec3(0);float sp=v[2]/100.;
 for(int i=0;i<22;i++){if(float(i)>=v[0])break;vec3 h=h3(vec2(i,1),3.),k=h3(vec2(i,2),4.);float y0=((float(i)+.5)/v[0]-.5+(h.x-.5)*.16)*uWH.y*1.25;float x=q.x/1000.;float cv=y0+(h.y-.5)*300.*x*x+(h.z-.5)*170.*x+34.*sin(x*4.2+k.x*6.3);
  float w=(34.+74.*k.y)*sp*(1.+.45*sin(x*2.6+k.z*6.3)+x*.5);float tw=.42+.58*sq(sin(x*2.3+k.y*6.3));w*=.25+.9*tw;float y=(q.y-cv)*(k.x<.5?-1.:1.);vec3 c=vec3(0);
  for(int n=0;n<18;n++){float t=(float(n)+.5)/18.;float e=y/w-(t-.5)*1.05;float I=e>0.?exp(-e*2.4)*.80:exp(-sq(e/.09));I+=.40*exp(-sq(e/.075));c+=spec(t)*I;}c*=8./18.;
  float al=ss(-.62,-.12,x+.12*(h.x-.5))*ss(.68,.1,x-.1*(h.y-.5))*(.55+.45*vn(vec2(x*7.,float(i)),7.));L+=c*.40*al*(.45+.75*k.z)*min(1.6,.55/(.30+abs(tw)));}
 L*=.94+.10*gn(vec2(q.x/300.,q.y/1.4),9.);return lit(L);}`
F[28]=`float sk(vec2 q){vec2 w=vec2(fbm(q*vec2(.55,.8),2.,3),fbm(q*vec2(.55,.8)+7.,3.,3));float x=q.x+w.x*1.25+.30*sin(q.y*.9+w.y*3.);float a=sin(x*PI)*.5+.5;float b=sin(x*PI*2.3+q.y*.8+w.y*4.)*.5+.5;return pow(a,1.5)*.85+.26*pow(b,1.7)*ss(-.3,.4,w.y)+.10*sin((x*1.3-q.y*.6)*PI*1.7+w.x*5.);}
vec4 fx(vec2 P){float f=1000./v[0]*v[1]/100.*2.05;vec2 q=rot(-(v[3]*PI/180.+.0))*(P-uWH*.5)/f;q.y*=.42;float e=.012;float h=sk(q);vec2 g=vec2(sk(q+vec2(e,0))-h,(sk(q+vec2(0,e))-h)*.42)/e*.42;
 vec3 n=normalize(vec3(-g,1.));vec3 l=normalize(vec3(-.55,-.35,.75)),l2=normalize(vec3(.8,.2,.45));float d=sat(dot(n,l)),sl=v[2]/100.;vec3 t=normalize(vec3(1.,0.,-n.x/max(n.z,.2)));vec3 hv=normalize(l+vec3(0,0,1)),h2=normalize(l2+vec3(0,0,1));float th=dot(t,hv),t2=dot(t,h2);
 float an=pow(sqrt(max(0.,1.-th*th)),46.),a2=pow(sqrt(max(0.,1.-t2*t2)),70.)*.45;float cav=ss(.30,-.12,h);float wv=1.+.035*sin(dot(P,vec2(.8,.6))*2.4)*ss(1.4,.5,aa)+.03*gn(vec2(q.x*160.,q.y*14.),9.);
 float S=sat(.52*(1.-d)*1.25-.06+.34*cav);vec3 L=vec3(1.,.985,.97)*sl*(an*.44+a2*.30+.07*d)*wv;return lay(has()?img(P-g*5.):vec3(0),S,L);}`
const GOLD=`vec3 gold(float t){t=sat(t);vec3 c=mix(vec3(.20,.10,.025),vec3(.62,.37,.09),ss(0.,.34,t));c=mix(c,vec3(.95,.70,.26),ss(.30,.62,t));c=mix(c,vec3(1.,.90,.56),ss(.60,.84,t));return mix(c,vec3(1.,.985,.88),ss(.84,1.,t));}`
F[29]=GOLD+`vec4 fx(vec2 P){vec4 o=vec4(0);float z=v[1]/100.,ar=uWH.x*uWH.y;float cl=.30+1.25*ss(-.3,.4,fbm(P/230.,2.,3));
 for(int l=0;l<5;l++){float r=(l==0?1.1:l==1?2.6:l==2?6.5:l==3?15.:30.)*z,c=r*2.7,pr=min(.9,v[0]*(l==0?1.9:l==1?.85:l==2?.32:l==3?.12:.05)*c*c/ar*cl);vec2 i=floor(P/c);
  for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 j=i+vec2(x,y);vec3 h=h3(j,float(l)),k=h3(j,float(l)+20.);if(h.z>pr)continue;vec2 d=P-(j+.5+(h.xy-.5)*.42)*c;d=rot(k.x*6.3)*d;d.y/=.42+.58*k.y;float R=r*(.55+.45*k.z);
   vec2 u=d/R;float n=.46*fbm(u*1.2+j*3.,30.,4)+.10*gn(u*6.,34.);float cut=max(dot(u,vec2(.8,.6))-.72,-dot(u,vec2(.35,.93))-.80);float s=max(length(u)-.86-n*1.15,cut+n*.5)*R;
   float M=ss(aa*.7,-aa*.7,s);if(l>1){vec2 e=d-rot(k.x*6.3)*vec2(1.2,1.8)*(.5+R*.03);float ns=(length(e)-R*.92);o=over(o,paint(vec3(.05,.03,.02),.34*ss(R*.12+1.5,-R*.1,ns+n*-R*.8)*(1.-M)));}
   if(M<=0.)continue;float f=l>2?1.:.8;vec2 w=P/(6.5+R*.12);float e=.08;
   #define CR(p) (fbm((p)*.55+j,40.,2)*1.3+.50*exp(-abs(gn((p)*vec2(.45,.8)+j*2.,44.))*4.)+.05*gn((p)*2.6,46.))
   float H=CR(w);vec2 g=vec2(CR(w+vec2(e,0))-H,CR(w+vec2(0,e))-H)/e;float a=dot(g,normalize(vec2(-.6,-.8)));float t=.54+(k.y-.5)*.55+a*.20*f+.10*gn(P/60.,48.);t+=.34*exp(-sq((a-.62)/.22));
   vec3 col=gold(t);float ed=exp(s/(.45+R*.012));col=mix(col,vec3(1.,.93,.66),ed*v[2]/100.*.62);col*=1.-.20*ss(.0,.8,-a);o=over(o,paint(col,M));}}
 return o;}`
F[30]=`vec4 fx(vec2 P){float s=.09*fbm(P/60.,1.,4)+.07*fbm(P/9.,2.,3)+.055*gn(P/1.2,3.)+.035*gn(vec2(P.x/26.,P.y/2.),4.);vec3 c=vec3(.795,.610,.420)*(1.+s*1.5);float ln=max(2.,v[1]*1.15),dn=v[0]*42.,ar=uWH.x*uWH.y;
 for(int l=0;l<5;l++){float L=ln*(l==0?.45:l==1?.75:l==2?1.1:l==3?1.8:2.7),C=L*1.2,pr=min(.97,dn*(l==0?.5:l==1?.4:l==2?.26:l==3?.09:.022)*C*C/ar);vec2 i=floor(P/C);
  for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 j=i+vec2(x,y);vec3 h=h3(j,10.+float(l)),k=h3(j,20.+float(l)),m=h3(j,30.+float(l));if(h.z>pr)continue;vec2 d=P-(j+.5+(h.xy-.5)*.8)*C;d=rot((k.x-.5)*2.5)*d;float t=d.x/(L*.6);if(abs(t)>1.)continue;float y0=L*(k.y-.5)*.42*(t*t-.3)+L*.05*sin(t*4.+k.z*6.),w=(.20+.50*m.x*m.x)*(1.-.7*t*t);float a=ss(w+aa*.7,w-aa*.5,abs(d.y-y0))*min(1.,w/aa*1.6);bool lt=m.y<v[2]/100.;c=mix(c,lt?vec3(.93,.80,.62):vec3(.42,.27,.15),a*(lt?.50:.55)*(.4+.6*m.z));c*=1.-.10*exp(-sq((d.y-y0-w-.4)/.5))*(1.-a);}}
 vec4 f=vor(P/7.5,50.,1.);vec3 k=h3(f.zw,51.);float r=.05+.10*k.y;c=mix(c,vec3(.29,.18,.10),step(.90,k.x)*ss(r+.05,r,f.x+.05*gn(P/.9,52.))*.62);return paint(c,1.);}`
F[31]=`vec4 fx(vec2 P){float A=0.,z=v[2]/100.,ar=uWH.x*uWH.y;float cl=ss(-.25,.5,fbm(P/120.,1.,4))*1.5+.18;
 for(int l=0;l<4;l++){float r=(l==0?.42:l==1?.75:l==2?1.35:2.5)*z,c=max(2.4,r*3.1),pr=min(.94,v[0]*(l==0?17.:l==1?6.:l==2?1.1:.16)*c*c/ar*cl);vec2 i=floor(P/c);for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 j=i+vec2(x,y);vec3 h=h3(j,float(l)),k=h3(j,float(l)+9.);if(h.z>pr)continue;vec2 d=P-(j+.2+.6*h.xy)*c;float R=r*(.5+.8*k.x);float q=length(d)+R*.6*gn(d/R*1.3+j,12.);A=max(A,ss(R+aa*.6,R-aa*.6,q)*min(1.,R/aa*1.7)*(.55+.45*k.y));}}
 float sc=v[1];vec2 ce=vec2(150.);vec2 i=floor(P/ce);for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 j=i+vec2(x,y);vec3 h=h3(j,30.),k=h3(j,31.);if(h.z>.22)continue;vec2 d=P-(j+h.xy)*ce;d=rot(k.y*6.)*d;d.x*=.35+.5*k.z;float r=(length(d)+sc*1.3*fbm(d/(sc*1.6)+j,35.,3))/(sc*(.8+2.6*k.x));float dn=exp(-r*r*1.6);vec3 g=h3(floor(P/(.95*max(z,.5))),33.);A=max(A,step(1.-dn*.40,g.x)*(.5+.5*g.y));}
 float bd=.045*ss(.55,.9,vn(vec2(P.x/2.2,1.),40.))+.05*exp(-sq((mod(P.y+uSeed,uWH.y*.8)-60.)/1.1))+.03*vn(vec2(P.y/3.,2.),41.);A=max(A,bd);
 vec3 T=vec3(.075,.07,.085);if(!has())return paint(T,A);vec3 C=img(P);float l=lum(C);float dk=ss(.42,.10,l);float dr=dk*(.42*step(.80,vn(P/(1.15*max(z,.6)),50.))+.24*ss(.05,.5,fbm(P/38.,52.,4))+.10*ss(.4,.9,vn(vec2(P.x/80.,P.y/1.3),53.)));C=mix(C,vec3(.93,.92,.90),sat(dr));return vec4(mix(C,T,sat(A)),1);}`
// ── 유리·호일 7종 (100번대): v = 크기, 깊이, 반사, 흐림|비침, 광원, 색 갈라짐
const GL=`vec2 LL(){float a=v[4]*PI/180.;return vec2(cos(a),sin(a));}`
const METAL=`vec3 env(vec2 g,vec3 lo,vec3 mi,vec3 hi){vec2 l=LL();float a=dot(g,l),b=dot(g,vec2(-l.y,l.x));float t=.5+.5*a/(.6+abs(a));float w=ss(.52,.60,t)*ss(.80,.70,t)+.62*ss(.10,.05,abs(t-.30))+.35*ss(.90,.99,t);w*=.72+.28*cos(b*2.2);vec3 c=mix(lo,mi,ss(.05,.62,t));return mix(c,hi,sat(w));}`
F[100]=GL+METAL+`float tr(vec2 q,float s){vec2 k=q+(q.x+q.y)*.36602540378,i=floor(k),f=k-i;float a=h3(i,s).x,d=h3(i+1.,s).x;return f.x>f.y?a+(h3(i+vec2(1,0),s).x-a)*(f.x-f.y)+(d-a)*f.y:a+(h3(i+vec2(0,1),s).x-a)*(f.y-f.x)+(d-a)*f.x;}
float fo(vec2 q){vec2 w=vec2(fbm(q*.8,2.,2),fbm(q*.8+5.,3.,2));q+=.42*w;return tr(q*1.25*rot(.3),1.)*.60+tr(q*2.7*rot(1.2)+w*.8,2.)*.30+tr(q*6.3*rot(2.4)+w,3.)*.085+tr(q*15.*rot(.9),4.)*.012;}
vec4 fx(vec2 P){float s=235.*v[0]/100.,e=max(aa,1.4)/s;vec2 q=P/s;float h=fo(q);vec2 g=vec2(fo(q+vec2(e,0))-h,fo(q+vec2(0,e))-h)/e*.62*v[1]/100.;g+=.40*vec2(fbm(q*1.1,50.,2),fbm(q*1.1+3.,51.,2));
 vec2 l=LL();float a=dot(g,l),b=dot(g,vec2(-l.y,l.x));float gl=v[2]/100.;float t=.55+.45*a/(.85+abs(a))+.13*b/(.6+abs(b));vec3 m=mix(vec3(.17,.175,.19),vec3(.66,.67,.695),ss(.04,.60,t));m=mix(m,vec3(.90,.905,.92),ss(.52,.88,t));
 float sp=exp(-sq((a-.46)/.13))*exp(-sq((b-.05)/.40))*.62+exp(-sq((a+.30)/.055))*exp(-sq(b/.3))*.30;m+=sp*gl*.8;m*=.97+.05*gn(P/1.1,60.);
 if(!has())return paint(m,1.);vec3 r=imgB(P+g*40.,7.);float k=sat(v[3]/100.*1.5);return vec4(sat3(mix(m,m*(.42+1.10*r)+r*.10,k)),1);}`
F[101]=GL+METAL+`float cm(vec2 q){vec2 w=vec2(fbm(q*.8,2.,2),fbm(q*.8+5.,3.,2));vec2 u=q+w*1.15;w=vec2(fbm(u*.7+2.,4.,2),fbm(u*.7+9.,5.,2));u+=w*.9;return 1.25*fbm(u*.75,6.,2)+.34*sin(u.x*2.4+u.y*1.1+w.x*4.)+.10*sin(u.y*5.+w.y*6.);}
vec4 fx(vec2 P){float s=190.*v[0]/100.,e=.012;vec2 q=P/s;float h=cm(q);vec2 g=vec2(cm(q+vec2(e,0))-h,cm(q+vec2(0,e))-h)/e*v[1]/100.*.92;vec2 l=LL();float a=dot(g,l),b=dot(g,vec2(-l.y,l.x));
 float t=a*1.15+.35*h;vec3 c=mix(vec3(.10,.085,.075),vec3(.52,.47,.40),ss(-1.1,-.1,t));c=mix(c,vec3(.90,.86,.76),ss(-.10,.34,t));c=mix(c,vec3(.34,.29,.24),ss(.40,.52,t)*ss(1.05,.74,t));c=mix(c,vec3(1.,.98,.92),ss(.82,1.22,t));
 float sp=exp(-sq((a-.62)/.16))*exp(-sq((b-.1)/.5))+.6*exp(-sq((a+.85)/.10))*exp(-sq(b/.5));c+=vec3(1.,.97,.90)*sp*.72*v[2]/130.;c+=.05*vec3(1.,.72,.45)*ss(.2,.9,b);
 if(!has())return paint(c,1.);vec3 r=imgB(P+g*62.,5.);float k=sat(v[3]/100.*1.5);return vec4(sat3(mix(c,c*(.30+1.35*r)+r*.10,k)),1);}`
const GLASSY=`vec4 glass(vec2 P,vec2 g,float refr,float S,vec3 L){float b=v[3]*1000./720.*.62,sp=v[5]/100.;vec3 C=vec3(0);if(has()){vec2 o=g*refr;if(sp>.01)C=vec3(imgB(P+o*(1.+sp*.20),b).r,imgB(P+o,b).g,imgB(P+o*(1.-sp*.17),b).b);else C=imgB(P+o,b);}return lay(C,S,L*v[2]/100.);}`
F[102]=GL+GLASSY+`vec4 fx(vec2 P){float s=15.*v[0]/100.;vec2 q=P/s,f=(fract(q)-.5)*2.;vec2 id=floor(q);vec2 g=f*(.55+.45*f*f)*v[1]/100.;float ed=max(abs(f.x),abs(f.y));float gr=exp(-sq((1.-ed)*s*.5/.75));vec2 l=LL();float a=dot(f,l),b=dot(f,vec2(-l.y,l.x));
 float sp=exp(-sq((a-.62)/.13))*exp(-sq(b/.30))*.95+.22*ss(.3,1.,a)*ss(1.,.8,ed)+.20*exp(-sq((a+.80)/.1))*ss(.9,.4,abs(b));float S=.20*ss(.2,1.2,-a)+.30*gr;return glass(P,g,-s*.78,S,vec3(1.)*sp*(.8+.3*h3(id,3.).x));}`
F[103]=GL+GLASSY+`float wh(vec2 P,float s){float y=P.y+26.*gn(vec2(P.x/210.,P.y/330.),2.)+13.*sin(P.x/118.+2.*gn(P/300.,3.));return sin(y/s*PI)+.22*sin(y/s*PI*2.+1.3+P.x/160.);}
vec4 fx(vec2 P){float s=50.*v[0]/100.,e=.8;float h=wh(P,s);vec2 g=vec2(wh(P+vec2(e,0),s)-h,wh(P+vec2(0,e),s)-h)/e*s*.30*v[1]/100.;vec2 l=LL();float a=dot(g,-l);
 float sp=exp(-sq((a-.60)/.085))*.62+exp(-sq((a-.36)/.20))*.18+exp(-sq((a+.72)/.06))*.18;return glass(P,g,s*.92,.24*ss(.1,1.,-a)+.05,vec3(1.,.995,.98)*sp);}`
F[104]=GL+GLASSY+`float fr(vec2 q){return fbm(q,2.,3)+.45*exp(-abs(gn(q*.55,8.))*5.);}
vec4 fx(vec2 P){float s=3.1*v[0]/100.,e=.12;vec2 q=P/s;float h=fr(q);vec2 g=vec2(fr(q+vec2(e,0))-h,fr(q+vec2(0,e))-h)/e*v[1]/100.;vec2 l=LL();float a=dot(g,-l);float sp=pow(sat(a*.75),2.)*.34;vec3 k=h3(floor(P/1.3),9.);sp+=step(.994,k.x)*k.y*.4;
 float S=.20*sat(-a);vec3 L=vec3(1.)*sp*.8;vec3 mk=vec3(.92,.955,.985)*(.17+.05*fbm(P/140.,12.,2));vec4 o=glass(P,g,s*1.9,S,L);return over(o,paint(vec3(.93,.96,.99),mk.g*(has()?1.:.8)));}`
F[105]=GL+GLASSY+`vec4 fx(vec2 P){float s=25.*v[0]/100.;vec2 a=P/vec2(s,s*1.7320508),b=a+.5;vec2 A=(a-floor(a)-.5)*vec2(s,s*1.7320508),B=(b-floor(b)-.5)*vec2(s,s*1.7320508);vec2 d=dot(A,A)<dot(B,B)?A:B;float R=s*.465,q=length(d)/R;float m=ss(1.+aa/R,1.-aa/R,q);vec2 n=d/R;vec2 l=LL();float u=dot(n,l),w=dot(n,vec2(-l.y,l.x));
 vec2 g=n*(.55+1.15*q*q)*v[1]/100.*m;float ring=exp(-sq((q-1.)*R/.7));float sp=m*(box(vec2(u,w),vec2(.54,0.),vec2(.10,.17),.06)*1.05+.45*exp(-sq((q-.80)/.10))*pow(sat(-u),1.5)+.14*ss(.9,.2,q)*sat(u+.4));
 float S=m*(.42*pow(q,5.)*(.55+.6*u))+.26*ring+(1.-m)*(.14+.26*ss(1.5,1.,length(d+l*R*.16)/R));return glass(P,g,-R*1.75,S,vec3(1.)*sp);}`
F[106]=GL+GLASSY+`vec4 fx(vec2 P){float s=47.*v[0]/100.;vec2 d=normalize(vec2(1.,.45));float u=dot(P,d)/s,t=fract(u),y=dot(P,vec2(-d.y,d.x));float sd=t<.5?1.:-1.,f=abs(t-.5)*2.;vec2 g=d*sd*.62*v[1]/120.;vec2 l=LL();float a=dot(d,l)*sd;float id=floor(u);
 float rd=exp(-sq((1.-f)*s*.25/.55)),vl=exp(-sq(f*s*.25/.6));float sp=rd*.95+.17*sat(a)*(.6+.5*f)+.10*sat(a)*gn(vec2(y/170.,id),3.)+.35*exp(-sq((f-.80)/.05))*sat(a);
 vec3 rb=spec(sat((f-.1)/.62))*v[5]/100.*.30*step(sd,0.)*ss(0.,.15,f)*ss(.95,.7,f)*(.55+.6*vn(vec2(y/90.,id),5.));float S=.24*sat(-a)+.06+.34*vl;vec4 o=glass(P,g*(1.+.35*(1.-f)),s*.72,S,vec3(1.)*sp);return has()?vec4(1.-(1.-o.rgb)*(1.-rb),1):lay(vec3(0),S,vec3(sp)*v[2]/100.+rb);}`

/*V30*/
const MAIN=`void main(){aa=1./uK;vec2 px=uOff+vec2(gl_FragCoord.x,uTile-gl_FragCoord.y);vec2 c=(px-uRes*.5)/uK;c.x*=uFlip;O=fx(rot(-uRot)*c+uWH*.5);}`
let cv,gl,buf,dead=false,picTex,maxT
const progs=new Map()
function boot(){if(dead)return false;if(gl&&!gl.isContextLost())return true
 progs.clear();picTex=null;cv=document.createElement('canvas');gl=cv.getContext('webgl2',{alpha:true,premultipliedAlpha:true,preserveDrawingBuffer:true,antialias:false})
 if(!gl){dead=true;return false}
 maxT=Math.min(gl.getParameter(gl.MAX_TEXTURE_SIZE),gl.getParameter(gl.MAX_RENDERBUFFER_SIZE));buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);return true}
function prog(i){if(progs.has(i))return progs.get(i)
 const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS)&&!gl.isContextLost())throw Error('오버레이 '+i+': '+gl.getShaderInfoLog(o));return o}
 const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,'#version 300 es\nin vec2 a;void main(){gl_Position=vec4(a,0,1);}'));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,HEAD+F[i]+'\n'+MAIN));gl.bindAttribLocation(p,0,'a');gl.linkProgram(p)
 if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error('오버레이 '+i+': '+gl.getProgramInfoLog(p))
 const u={};for(const n of ['uOff','uRes','uWH','uK','uRot','uFlip','uSeed','uTile','v','uBase','uPic','uHas','uReg'])u[n]=gl.getUniformLocation(p,n);const o={p,u};progs.set(i,o);return o}
function tex(src,wrap){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);return t}
// 필름 테두리는 글자가 있어서 2D 벡터로 그림
function filmGate(g,w,h,v){const a=v[0],m=v[1],hole=(v[3]??100)/100,TAU=Math.PI*2;let s=7;const r=()=>(s=s*16807%2147483647)/2147483647
 g.save();const fr=a+5,rr=9;g.beginPath();g.rect(0,0,w,h);g.roundRect(fr,5,w-fr*2,h-10,rr);g.fillStyle='#0c0a0b';g.fill('evenodd')
 g.save();g.beginPath();g.rect(0,0,w,h);g.roundRect(fr,5,w-fr*2,h-10,rr);g.clip('evenodd');for(const x of [0,w-a]){const l=g.createLinearGradient(x,0,x+a,0);l.addColorStop(0,'#2b221d');l.addColorStop(.18,'#15110f');l.addColorStop(.82,'#110e0d');l.addColorStop(1,'#231b17');g.fillStyle=l;g.fillRect(x,0,a,h)}
 for(let j=0;j<240;j++){const x=r()<.5?r()*a:w-r()*a,y=r()*h;g.strokeStyle='rgba(255,235,210,'+r()*.10+')';g.lineWidth=.2+r()*.35;g.beginPath();g.moveTo(x,y);g.lineTo(x+(r()-.5)*2,y+8+r()*70);g.stroke()}g.restore()
 g.save();g.beginPath();g.roundRect(fr,5,w-fr*2,h-10,rr);g.clip();g.shadowColor='#000';g.shadowBlur=9*g.getTransform().a;g.lineWidth=5;g.strokeStyle='rgba(0,0,0,.55)';g.beginPath();g.roundRect(fr-2.5,2.5,w-fr*2+5,h-5,rr+2);g.stroke();g.restore()
 g.lineWidth=.7;g.strokeStyle='rgba(255,150,70,.32)';g.beginPath();g.roundRect(fr+.4,5.4,w-fr*2-.8,h-10.8,rr);g.stroke()
 const n=Math.max(1,Math.round(h/m)),st=h/n,pw=a*.46,ph=Math.min(st*.52,a*.62),pr=Math.min(pw,ph)*.24
 for(const x of [a*.40,w-a*.40])for(let j=0;j<n;j++){const y=(j+.5)*st;g.globalCompositeOperation='destination-out';g.fillStyle='#000';g.beginPath();g.roundRect(x-pw/2,y-ph/2,pw,ph,pr);g.fill();g.globalCompositeOperation='source-over';g.fillStyle='rgba(250,247,240,'+hole+')';g.fill()
  const l=g.createLinearGradient(0,y-ph/2,0,y+ph/2);l.addColorStop(0,'rgba(0,0,0,.42)');l.addColorStop(.16,'rgba(0,0,0,.06)');l.addColorStop(1,'rgba(255,255,255,.05)');g.fillStyle=l;g.fill();g.lineWidth=.9;g.strokeStyle='rgba(255,226,196,.38)';g.beginPath();g.roundRect(x-pw/2-.3,y-ph/2-.3,pw+.6,ph+.6,pr);g.stroke()}
 const fs=Math.max(5,a*.155),amber='#ffb04a';g.fillStyle=amber;g.shadowColor='#ff7a1e';g.shadowBlur=2.2*g.getTransform().a;g.textBaseline='middle'
 for(let y=st*.5,t=0;y<h+v[2];y+=v[2]/2,t++){for(const sd of [0,1]){g.save();g.translate(sd?w-a*.085:a*.085,y);g.rotate(Math.PI/2);g.font='700 '+fs+'px "Arial Narrow",Arial,sans-serif';g.textAlign='center';g.fillText(sd?(t%2?'▷ '+(12+(t>>1))+'A':'▷ '+(12+(t>>1))):(t%2?'ATLAS  400':'SAFETY FILM'),0,0);g.restore()}
  g.save();g.translate(w-a*.79,y+v[2]*.24);for(let q=0;q<16;q++)if(r()<.62)g.fillRect(0,q*fs*.23,a*.07,fs*.15);g.restore()}
 g.restore()}
function render(i,W,H,rot,opt,base,pic){
 const src=F[i];if(!src&&i!==32)return null
 const out=document.createElement('canvas');out.width=W;out.height=H;const g=out.getContext('2d'),K=Math.max(W,H)/1000,q=rot%180!==0,w=(q?H:W)/K,h=(q?W:H)/K
 if(i===32){g.translate(W/2,H/2);if(opt.flip)g.scale(-1,1);g.rotate(rot*Math.PI/180);g.scale(K,K);g.translate(-w/2,-h/2);filmGate(g,w,h,opt.v);return out}
 if(!boot())return null
 const {p,u}=prog(i),T=Math.min(2048,maxT),mg=Math.ceil(150*K);gl.useProgram(p)
 gl.uniform2f(u.uRes,W,H);gl.uniform2f(u.uWH,w,h);gl.uniform1f(u.uK,K);gl.uniform1f(u.uRot,rot*Math.PI/180);gl.uniform1f(u.uFlip,opt.flip?-1:1);gl.uniform1f(u.uSeed,opt.seed%65536);const vv=new Float32Array(16);vv.set(opt.v.slice(0,16));gl.uniform1fv(u.v,vv);gl.uniform1i(u.uHas,base?1:0);gl.uniform1i(u.uBase,0);gl.uniform1i(u.uPic,1)
 if(pic){gl.activeTexture(gl.TEXTURE1);if(!picTex)picTex=tex(pic);gl.bindTexture(gl.TEXTURE_2D,picTex)}
 gl.activeTexture(gl.TEXTURE0);let bt,breg=''
 for(let y=0;y<H;y+=T)for(let x=0;x<W;x+=T){const tw=Math.min(T,W-x),th=Math.min(T,H-y)
  if(base){const rx=Math.max(0,x-mg),ry=Math.max(0,y-mg),rw=Math.min(W,x+tw+mg)-rx,rh=Math.min(H,y+th+mg)-ry,key=[rx,ry,rw,rh].join()
   if(key!==breg){if(bt)gl.deleteTexture(bt);const f=Math.min(1,Math.min(maxT,4096)/Math.max(rw,rh));let s=base;if(f<1||rw!==base.width||rh!==base.height){s=document.createElement('canvas');s.width=Math.max(1,Math.round(rw*f));s.height=Math.max(1,Math.round(rh*f));s.getContext('2d').drawImage(base,rx,ry,rw,rh,0,0,s.width,s.height)}bt=tex(s);breg=key}
   gl.bindTexture(gl.TEXTURE_2D,bt);gl.uniform4f(u.uReg,rx,ry,rw,rh)}
  if(cv.width<tw||cv.height<th){cv.width=Math.max(cv.width,tw);cv.height=Math.max(cv.height,th)}
  gl.viewport(0,0,tw,th);gl.disable(gl.BLEND);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0)
  gl.uniform2f(u.uOff,x,y);gl.uniform1f(u.uTile,th);gl.drawArrays(gl.TRIANGLES,0,3);g.drawImage(cv,0,cv.height-th,tw,th,x,y,tw,th)}
 if(bt)gl.deleteTexture(bt);return gl.isContextLost()?null:out}
// 예시 사진: 노을 능선 · 수영장 타일 · 흑백 필름
function photo(k,W,H,X){const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d')
if(k==='film')return X.mono(photo('dusk',W,H,X),1.1,12)
let s=9;const r=()=>(s=s*16807%2147483647)/2147483647,lin=(y0,y1,...a)=>{const l=g.createLinearGradient(0,y0,0,y1);a.forEach((q,i)=>l.addColorStop(i/(a.length-1),q));return l}
if(k==='dusk'){g.fillStyle=lin(0,H*.72,'#141c3c','#34356a','#8a4f7c','#e07a62','#f7b377');g.fillRect(0,0,W,H)
 for(let i=0;i<260;i++){g.globalAlpha=r()*.7;g.fillStyle='#fff';const z=r()*W/900;g.fillRect(r()*W,r()**2*H*.34,z,z)}g.globalAlpha=1
 for(let l=0;l<5;l++){const y0=H*(.55+l*.085),a=H*(.085-.006*l),f=2.2+l*.8,ph=l*2.3;g.beginPath();g.moveTo(0,H);for(let x=0;x<=W;x+=2){const u=x/W;let y=0,q=1,fr=f;for(let o=0;o<6;o++){y+=q*Math.sin(u*fr*3.1+ph+o*1.9);q*=.48;fr*=2.1}g.lineTo(x,y0-a*y)}g.lineTo(W,H);const m=['#a5647c','#744f74','#473d61','#28294a','#12162c'][l],n=['#c9806f','#8d5c78','#5b4a6d','#333557','#1b2038'][l];g.fillStyle=lin(y0-a*1.6,y0+H*.16,m,n);g.fill()}return X.grain?X.grain(c,7,3):c}
if(k==='dune'){g.fillStyle=lin(0,H*.6,'#5f8fb4','#a9c6d2','#f1dfc6');g.fillRect(0,0,W,H);const sun=g.createRadialGradient(W*.74,H*.22,0,W*.74,H*.22,W*.3);sun.addColorStop(0,'#fff6df');sun.addColorStop(.12,'#fff0cfcc');sun.addColorStop(1,'#fff0cf00');g.fillStyle=sun;g.fillRect(0,0,W,H)
 const D=[[.50,.05,1.3,.4,'#e2b184','#c98e62'],[.58,.09,.9,2.4,'#e0a06b','#a9643f'],[.70,.13,.75,4.4,'#dd9156','#8a472c'],[.88,.15,.6,.9,'#d17f45','#6d3422']]
 for(const [y0,a,f,ph,m,n] of D){const Y=u=>H*(y0-a*(Math.sin(u*6.28*f+ph)*.62+Math.sin(u*6.28*f*2.1+ph*1.7)*.22)),ed=u=>u*W+W*.05*Math.sin(u*7+ph);g.beginPath();g.moveTo(0,H);for(let x=0;x<=W;x+=2)g.lineTo(x,Y(x/W));g.lineTo(W,H);g.closePath();g.save();g.clip();g.fillStyle=lin(H*(y0-a),H*(y0+.34),m,n);g.fillRect(0,0,W,H)
  g.beginPath();const cr=[];for(let x=0;x<=W;x+=2){const u=x/W,d=(Y(u+.002)-Y(u-.002));if(d>0)cr.push([x,Y(u),Math.min(1,d/H/.0014)**1.5])}for(const [x,y,z] of cr){g.globalAlpha=.5*z;const h=H*.42;const q=g.createLinearGradient(0,y,0,y+h);q.addColorStop(0,n);q.addColorStop(1,n+'00');g.fillStyle=q;g.fillRect(x,y,2.6,h)}
  g.globalAlpha=.13;g.lineWidth=W/1100;for(let j=0;j<70;j++){g.strokeStyle=j%2?'#fff0d8':'#5b2a18';g.beginPath();for(let x=0;x<=W;x+=8){const u=x/W,y=Y(u)+(j*j*.05+j)*H*.0052+Math.sin(u*46+j*.55)*H*.0022;x?g.lineTo(x,y):g.moveTo(x,y)}g.stroke()}g.restore()}return X.grain?X.grain(c,8,3):c}
if(k==='citrus'){g.fillStyle=lin(0,H,'#1f6f6b','#134c4d');g.fillRect(0,0,W,H);const C=[['#f58a1f','#ffb04a','#fff0d0'],['#e8475a','#ff7f86','#ffe9e4'],['#f2c21a','#ffe066','#fffbe0'],['#8dbb2c','#c3df6a','#f7fbdc']],P=[[.17,.30,.19,0],[.50,.20,.15,2],[.80,.33,.20,1],[.34,.72,.20,1],[.66,.74,.19,0],[.95,.80,.15,3],[.03,.80,.14,2],[.50,.47,.085,3]]
 for(const [px,py,pr,ci] of P){const [a,b,w]=C[ci],R=pr*H*1.15,rot=r()*6;g.save();g.translate(px*W,py*H);g.save();g.shadowColor='#04201fcc';g.shadowBlur=R*.22;g.shadowOffsetX=R*.10;g.shadowOffsetY=R*.16;g.fillStyle=a;g.beginPath();g.arc(0,0,R,0,7);g.fill();g.restore()
  g.fillStyle=w;g.beginPath();g.arc(0,0,R*.93,0,7);g.fill();const n=ci===1?11:ci===3?9:10;for(let j=0;j<n;j++){g.save();g.rotate(rot+j*Math.PI*2/n);const t=Math.PI/n*.90,q=g.createRadialGradient(0,0,0,0,0,R*.86);q.addColorStop(0,b);q.addColorStop(.75,a);q.addColorStop(1,b);g.beginPath();g.moveTo(R*.07,0);g.quadraticCurveTo(R*.45,-R*.45*Math.tan(t)-R*.02,R*.80*Math.cos(t*.86),-R*.80*Math.sin(t*.86));g.quadraticCurveTo(R*.92,0,R*.80*Math.cos(t*.86),R*.80*Math.sin(t*.86));g.quadraticCurveTo(R*.45,R*.45*Math.tan(t)+R*.02,R*.07,0);g.fillStyle=q;g.fill();g.clip()
   for(let m=0;m<46;m++){const d=R*(.15+.70*r()),e=(r()-.5)*t*1.9;g.save();g.rotate(e);g.fillStyle=r()<.5?'#ffffff30':a+'88';g.beginPath();g.ellipse(d,0,R*(.04+.06*r()),R*.013,0,0,7);g.fill();g.restore()}g.restore()}
  g.restore()}return X.grain?X.grain(c,7,3):c}
if(k==='pool'){g.fillStyle=lin(0,H,'#5fc4cf','#2f9fb8');g.fillRect(0,0,W,H);const t=W/15;for(let y=0;y<H/t+1;y++)for(let x=0;x<15;x++){const v=r();g.fillStyle=`hsla(${186+v*9},${52+v*16}%,${56+v*9}%,.75)`;g.fillRect(x*t+t*.035,y*t+t*.035,t*.93,t*.93);const l=g.createLinearGradient(x*t,y*t,x*t+t,y*t+t);l.addColorStop(0,'#ffffff2e');l.addColorStop(.5,'#fff0');l.addColorStop(1,'#0b566a2e');g.fillStyle=l;g.fillRect(x*t+t*.035,y*t+t*.035,t*.93,t*.93)}return X.grain?X.grain(c,6,3):c}}
return {render,photo,ready:()=>boot(),has:i=>i===32||!!F[i]}
})()
window.__ov24=__ov24
