// 게임 그래픽 그리기 엔진. 화면마다 색·방향·거리·번호를 따로 적어 두고(지버퍼), 빛을 계산한 뒤, 스타일마다 다른 마무리로 그림
// 멈춰 있으면 카메라·해·하늘 방향을 조금씩 옮겨 찍은 장면을 겹쳐 부드러운 그늘과 렌즈 흐림을 얻음
import * as THREE from 'three';
import { KIND } from './gkit.js';
import { POST, POST_HEAD } from './gpost.js';
import { pixelate } from './gpixel.js';
const { min, max, PI, sin, cos, sqrt, tan, round } = Math, rad = PI / 180, GOLD = PI * (3 - sqrt(5));
const K = Object.entries(KIND).map(([k, i]) => `#define K_${k} ${i}`).join('\n');
export const NOISE = `
float h11(float p){p=fract(p*.1031);p*=p+33.33;p*=p+p;return fract(p);}
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec2 h22(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
float h31(vec3 p){p=fract(p*vec3(.1031,.1103,.0973));p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
float f2(vec2 p){return n2(p)*.53+n2(p*2.03+7.1)*.28+n2(p*4.1+3.7)*.19;}
float f3(vec3 p){return n3(p)*.53+n3(p*2.03+7.1)*.28+n3(p*4.1+3.7)*.19;}
`;
// ───── 지버퍼 ─────
const GV = `
in vec4 aC,aI;in float aL;in vec4 aE;
#ifdef INST
in vec4 iC;in vec4 iI;
#endif
uniform float unit,snap,boil,seed;uniform vec2 res;uniform vec4 grp;
out vec3 vP,vN,vQ;out vec2 vU;out vec4 vC;flat out vec4 vI;flat out float vL;out vec4 vE;
${NOISE}
void main(){vec4 p=vec4(position,1.);vec3 n=normal;
#ifdef INST
 mat4 I=instanceMatrix;p=I*p;n=normalize(mat3(I)*(n/vec3(dot(I[0],I[0]),dot(I[1],I[1]),dot(I[2],I[2]))));
 vC=vec4(aC.rgb*iC.rgb,aC.a);vI=vec4(iI.x,iI.y,iI.z,iI.w);vL=iC.a;
#else
 vC=aC;vI=aI;vL=aL;
#endif
 vQ=p.xyz*unit;vU=uv;vE=aE;
 if(boil>0.){vec3 q=vQ*3.;p.xyz+=(vec3(n3(q+seed*17.),n3(q+31.+seed*23.),n3(q+77.+seed*29.))-.5)*boil/unit;}
 vec4 w=modelMatrix*p;vP=w.xyz;vN=normalize(mat3(modelMatrix)*n);gl_Position=projectionMatrix*viewMatrix*w;
 if(snap>0.){vec2 g=res/snap;gl_Position.xy=(floor(gl_Position.xy/gl_Position.w*g+.5)/g)*gl_Position.w;}
}`;
const GF = `
layout(location=0) out vec4 o0;layout(location=1) out vec4 o1;layout(location=2) out vec4 o2;
in vec3 vP,vN,vQ;in vec2 vU;in vec4 vC;flat in vec4 vI;flat in float vL;in vec4 vE;
uniform float det,bump,texel,time,wire,skinAmt;uniform int skin;uniform vec4 grp;uniform vec3 tintC;uniform float tintK;
${K}
${NOISE}
vec3 worley(vec2 p){vec2 i=floor(p),f=fract(p);float a=9.,b=9.;vec2 id=i;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y),o=h22(i+g)*.76+.12;vec2 r=g+o-f;float d=dot(r,r);if(d<a){b=a;a=d;id=i+g;}else if(d<b)b=d;}return vec3(sqrt(a),sqrt(b),h21(id+3.7));}
// 벽돌 쌓기: 칸의 번호와 줄눈까지 거리
vec4 course(vec2 p,vec2 s,float jit){float r=floor(p.y/s.y);p.x+=s.x*(.5*mod(r,2.)+h11(r+2.)*jit);float c=floor(p.x/s.x);vec2 f=vec2(fract(p.x/s.x),fract(p.y/s.y))*s,e=min(f,s-f);return vec4(min(e.x,e.y),h21(vec2(c,r)+1.3),f/s);}
vec2 faceUV(vec3 q,vec3 n){vec3 a=abs(n);return a.y>.62?q.xz:a.x>a.z?q.zy:q.xy;}
float el,vC2;
// 표면의 높이. 색과 거칠기도 함께 손봄
float surf(int k,vec3 q,vec2 u,vec3 n,inout vec3 c,inout float ro){
 float d=det;vec2 f=faceUV(q,n);
 if(k==K_plaster){float a=f3(q*1.4),b=f3(q*9.);c*=1.-d*(.16*smoothstep(.45,.75,a)+.07*(b-.5));c=mix(c,c*vec3(.86,.78,.66),d*.5*smoothstep(.9,.0,q.y)*smoothstep(.35,.7,f3(q*3.)));return .010*b+.0035*n3(q*70.)+.012*f3(q*3.3);}
 if(k==K_rubble){vec3 w=worley(f*vec2(2.5,3.4)+.25*vec2(n2(f*3.),n2(f*3.+9.)));float m=smoothstep(.03,.16,w.y-w.x);el=w.z;c=mix(c*vec3(.72,.69,.64),c*(.78+.42*w.z)*mix(vec3(1.),vec3(1.06,.99,.9),fract(w.z*7.)),mix(1.,m,min(1.,d*1.2)));c*=1.-d*.22*(f3(q*14.)-.4);return .055*sqrt(m)+.010*f3(q*16.);}
 if(k==K_ashlar){if(vC.a>.5){c*=1.-d*.2*(f3(q*11.)-.4);return .009*f3(q*15.);}vec4 w=course(f,vec2(.62,.31),.6);float m=smoothstep(.0,.022,w.x);el=w.y;c=mix(c*.62,c*(.86+.26*w.y),mix(1.,m,min(1.,d*1.3)));c*=1.-d*.22*(f3(q*10.)-.4);c=mix(c,c*vec3(.72,.78,.6),d*.55*smoothstep(.5,.8,f3(q*1.7)));return .022*m+.010*f3(q*14.);}
 if(k==K_brick){vec4 w=course(f,vec2(.24,.082),.1);float m=smoothstep(.0,.009,w.x);el=w.y;c=mix(vec3(.72,.68,.61)*.8,c*(.76+.46*w.y),m);c*=1.-d*.2*(f3(q*22.)-.4);return .011*m+.004*f3(q*40.);}
 if(k==K_wood){float s=vL*17.;float g=f2(vec2(u.x*1.3+s,u.y*26.+s*3.)),r=sin((u.y*15.+f2(vec2(u.x*1.1+s,u.y*4.+s))*5.)*6.283)*.5+.5;c*=1.+d*(.26*(g-.5)-.16*r*r);float kn=smoothstep(.10,.0,length(fract(vec2(u.x*.8+s,u.y*3.+s*.7))-.5)*vec2(1.,1.).x)*step(.6,h11(floor(u.x*.8+s)+floor(vL*250.)));c*=1.-d*.4*kn;return .0045*g+.0028*r;}
 if(k==K_bark){float a=f2(vec2(u.x*9.,u.y*1.7)),b=abs(n2(vec2(u.x*15.+a*3.,u.y*2.6))*2.-1.);c*=1.+d*(.55*(a-.5)-.42*(1.-smoothstep(.0,.35,b)));c=mix(c,vec3(.33,.42,.2),d*.35*smoothstep(.55,.75,f3(q*1.6+3.))*smoothstep(-.3,.6,n.y+.4));return .05*smoothstep(.0,.5,b)+.02*a;}
 if(k==K_tile){float g=f3(q*7.);c*=1.+d*.3*(g-.5);c=mix(c,c*vec3(.62,.6,.55),d*.5*smoothstep(.55,.8,f3(q*2.1+5.)));if(vC.a>.5){vec2 w=vec2(u.x,u.y);vec4 e=course(abs(n.y)>.96?q.xz:vec2(abs(n.x)>.9?q.z:q.x,q.y*1.35),vec2(.42,.34),.0);el=e.y;c*=mix(1.,(.84+.3*e.y)*mix(.72,1.,smoothstep(0.,.03,e.x)),min(1.,d*1.1));return .02*smoothstep(0.,.05,e.x);}return .005*g;}
 if(k==K_ground){float p=smoothstep(.5-pathS,.5+pathS,vC.a+pathN*(f2(q.xz*(pathS>.05?6.:2.2))-.5));vC2=p;c=mix(c,pathC*(1.+.10*(f2(q.xz*.9)-.5)),p);float a=f2(q.xz*5.),b=n2(q.xz*22.);vec3 w=worley(q.xz*4.6);float pb=smoothstep(.34,.12,w.x)*step(.74,w.z);c*=1.+d*(mix(.32,.12,p)*(a-.5)+.16*(b-.5));c=mix(c,vec3(.68,.61,.5)*(.8+.4*fract(w.z*9.)),d*pb*p*.75);return p*(.012*pb+.006*b+.02*a)+.02*a*(1.-p);}
 if(k==K_pave){vec2 p=q.xz;vec4 w=course(p+.03*vec2(n2(p*2.),n2(p*2.+7.)),vec2(.74,.52),.7);float m=smoothstep(.004,.032,w.x);el=w.y;c=mix(c*vec3(.55,.56,.46),c*(.83+.3*w.y)*mix(vec3(1.),vec3(1.05,1.,.93),fract(w.y*5.)),mix(1.,m,min(1.,d*1.3)));c*=1.-d*.2*(f2(p*7.)-.4);return .02*m+.006*f2(p*13.);}
 if(k==K_rock){float a=f3(q*3.1+vL*9.),b=f3(q*11.),cr=smoothstep(.05,.0,abs(f3(q*1.9+4.)-.5));c*=1.+d*(.36*(a-.5)+.24*(b-.5)-.22*cr);c=mix(c,vec3(.36,.42,.2),d*.55*smoothstep(.35,.85,n.y)*smoothstep(.5,.68,f3(q*2.4+8.)));return .03*a+.013*b-.02*cr;}
 if(k==K_sprig||k==K_foliage||k==K_grass||k==K_petal){c*=1.+(texel>0.?1.1:.12*d)*(n3(q*(texel>0.?9.:5.))-.5);return 0.;}
 if(k==K_far){float g=f2(vec2(q.x*2.+f2(q.xz*.6)*2.,q.z*26.));c*=1.+.5*(g-.5);return .004*g;}
 if(k==K_cloth){vec2 w=f*vec2(90.);c*=1.-d*.10*(f3(q*7.)-.4);return .0016*(sin(w.x*3.14)*sin(w.y*3.14))+.007*f3(q*8.);}
 if(k==K_leather){vec3 w=worley(f*46.);c*=1.-d*.3*(f3(q*9.)-.45);return .0014*w.x+.004*f3(q*15.);}
 if(k==K_skin)return .0008*n3(q*90.);
 if(k==K_hair){float g=n2(vec2(atan(n.x,n.z)*13.+q.y*3.,q.y*9.));c*=1.+d*.35*(g-.5);return .0035*g;}
 if(k==K_water){float t=time;vec2 p=q.xz;float w=f2(p*2.2+vec2(t*.35,t*.2))+.6*f2(p*5.1-vec2(t*.3,-t*.42));ro=.05;float fo=vC.a;c=mix(c,vec3(.93,.97,1.),fo>.95?smoothstep(.42,.60,n2(vec2(u.x*5.,u.y*1.2-t*2.))+.25*u.y):smoothstep(.42,.72,fo*(.55+.9*f2(p*vec2(7.)+vec2(0.,t)))));return .032*w;}
 if(k==K_metal){c*=1.+d*.2*(f3(q*8.)-.5);ro=clamp(ro+d*.22*(f3(q*13.)-.5),.05,1.);return .0012*f3(q*30.);}
 if(k==K_brass){float a=f3(q*4.);c*=1.+d*.35*(a-.5);c=mix(c,vec3(.2,.31,.26),d*.3*smoothstep(.62,.82,f3(q*3.+4.)));ro=clamp(ro+.25*(f3(q*9.)-.45),.08,1.);return .0025*f3(q*26.);}
 if(k==K_thatch){float g=n2(vec2(u.x*46.,u.y*2.6+vL)),b=n2(vec2(u.x*15.,u.y*1.3));c*=1.+d*(.55*(g-.5)+.4*(b-.5));return .022*g+.025*b;}
 if(k==K_marble){float v=abs(f3(q*1.3+f3(q*2.1)*1.6)-.5);c=mix(c*vec3(.74,.74,.8),c,mix(1.,smoothstep(0.,.07,v),d*.8));return 0.;}
 if(k==K_pooltile){vec2 g=abs(fract(f/.25)-.5)*.25;float m=smoothstep(.125,.114,max(g.x,g.y));el=h21(floor(f/.25));c=mix(c*vec3(.72,.76,.84),c*(.95+.08*el),m);return .004*m;}
 if(k==K_track){float s=n3(q*70.);c*=1.+d*.3*(s-.5);return .003*s;}
 if(k==K_concrete){float a=f3(q*2.);c*=1.+d*(.2*(a-.5)+.1*(n3(q*30.)-.5));return .006*f3(q*9.);}
 if(k==K_mountain){float a=f2(q.xy*.55+q.z*.2);c*=1.+d*.35*(a-.5);return .5*f2(q.xy*.9);}
 if(k==K_fur){float w=n3(q*4.)*.9;float a=n3(vec3(q.x*30.+w,q.y*11.+w*2.,q.z*13.+q.y*5.)),b=f3(q*5.);c*=1.+d*(.30*(a-.5)+.30*(b-.5));return .005*a+.008*b;}
 if(k==K_moss){float a=f3(q*16.);c*=1.+d*.7*(a-.5);return .03*a;}
 if(k==K_sand){c*=1.+d*.16*(n3(q*60.)-.5);return .004*n3(q*50.)+.02*f2(q.xz*2.);}
 if(k==K_voxel){vec2 e=min(vU,1.-vU);float m=min(e.x,e.y);c*=mix(.80,1.,smoothstep(.0,.05,m));c*=1.+.05*(n3(q*24.)-.5);c*=.93+.14*vL;return .06*smoothstep(0.,.09,m);}
 if(k==K_yarn){float t=sin((vU.x*2.+vU.y*3.2)*6.283);c*=.86+.14*t+.18*(n3(q*160.)-.5);return .002*t;}
 return 0.;}
void main(){
 int k=int(vI.x*255.+.5);if(clipC.w>0.&&k!=K_far&&length(vP.xz-clipC.xy)>clipC.w-(k==K_grass||k==K_petal?.02:0.))discard;vec3 n=normalize(vN);if(!gl_FrontFacing&&k!=K_sprig&&k!=K_foliage&&k!=K_grass&&k!=K_petal&&k!=K_fur)n=-n;if(!(dot(n,n)>.5))n=vec3(0.,1.,0.);if(k==K_glass&&vC.a>0.){float fz=1.-abs(dot(n,normalize(cameraPosition-vP)));if(glassT>0.){if(vC.a<.6&&fz<.74)discard;}else if(h31(vec3(gl_FragCoord.xy,seedA*7.3+vI.y*91.))>vC.a+(1.-vC.a)*.75*fz*fz*fz)discard;}
 vec3 c=vC.rgb;
#ifdef MAP
 vec4 mt=texture(map,vU);if(mt.a<.5)discard;c*=pow(mt.rgb,vec3(1./2.2));
#endif
 float ro=vI.z,em=vI.w*4.;el=vL;vec3 q=vQ;
 if(texel>0.){q=(floor(q/texel)+.5)*texel;}
 vec2 u=texel>0.?(floor(vU/texel)+.5)*texel:vU;
 float h=0.;bool lit=em>0.01;
 if(tintK>0.&&!lit)c=mix(c,tintC*(.35+dot(c,vec3(.3,.6,.1))),tintK);
 if(skin==0||k==K_water||k==K_voxel||k==K_yarn||k==K_glass)h=surf(k,q,u,n,c,ro);
 else if(!lit){ // 전체를 한 가지 재료로
  if(k==K_ground)c=mix(c,pathC,smoothstep(.46,.54,vC.a+.2*(f2(q.xz*2.2)-.5)));
  if(skin==1){float a=f3(q*2.6+vL*5.),b=n3(q*9.);vec2 f=faceUV(q,n)*1.;vec2 g=floor(f*2.2+h11(vL*91.)*4.),l=fract(f*2.2+h11(vL*91.)*4.)-.5;float has=step(.52,h21(g+vL*37.));vec2 z=l*vec2(1.25,.95)+.12*(h22(g)-.5);float rr=length(z),ring=sin((rr*22.+n2(l*5.+g)*2.2)*6.283)*smoothstep(.42,.26,rr)*has;h=.05*a+.012*b+.0021*ring;c*=.95+.1*a;ro=.78;}
  else if(skin==2){ro=.16;h=.0;}
  else if(skin==3){float a=n3(q*vec3(130.,60.,130.)),b=f3(q*7.),fi=smoothstep(.72,.9,n3(q*vec3(38.,160.,38.)));h=.0028*a+.010*b;c*=.95+.09*b+.05*fi;ro=1.;vec3 w=max(fwidth(vE.xyz),1e-6)*1.7,ew=vE.xyz/w;float e=1.-smoothstep(0.,1.,min(min(ew.x,ew.y),ew.z));c=mix(c,min(vec3(1.),c*1.25+.10),e*.55);}
  else if(skin==4){float a=f3(q*34.),b=f3(q*5.);h=.012*a+.03*b;c*=.84+.32*a;ro=1.;}
  else if(skin==5){float a=f3(q*1.4);c*=.97+.06*a;ro=max(ro,.5);h=.012*f3(q*3.);}
  else if(skin==7){vec2 f=faceUV(q,n)*knit;if(k==K_ground)f=q.xz*knit;float cx=floor(f.x),s=fract(f.x)-.5;float yy=f.y-abs(s)*1.15;float r=floor(yy),t=fract(yy)-.5;float side=abs(s)-.25;vec2 e=vec2(side/.27,t/.56);float b=sqrt(max(0.,1.-dot(e,e)*.92));float ply=sin((yy*3.+abs(s)*5.)*6.283);float hj=h21(vec2(cx,r));h=(.62*b+.030*ply*b+.05*n3(q*60.))/knit;c*=(.42+.66*b)*(.93+.14*hj)*(1.+.10*ply)*(1.+.24*(n3(q*90.)-.5));el=0.;ro=1.;}
  else if(skin==6){h=surf(k,q,u,n,c,ro);float a=f3(q*26.);if(k==K_cloth||k==K_hair||k==K_grass||k==K_foliage){c*=.82+.36*a;h+=.008*a;}ro=max(ro,.8);}
 }
 if(bump>0.&&h!=0.){vec3 sx=dFdx(vP),sy=dFdy(vP);float hx=dFdx(h)/unitF(),hy=dFdy(h)/unitF();float lx=length(sx)*.85,ly=length(sy)*.85;hx=clamp(hx,-lx,lx);hy=clamp(hy,-ly,ly);vec3 r1=cross(sy,n),r2=cross(n,sx);float D=dot(sx,r1);vec3 g=sign(D)*(hx*r1+hy*r2);vec3 m=normalize(abs(D)*n-bump*g*step(1e-12,abs(D)));n=normalize(mix(n,m,step(.0,dot(m,n)+.6)));}
 float e=0.;if(wire>0.){vec3 w=max(fwidth(vE.xyz),1e-6)*wire;vec3 a=smoothstep(w,w*.35,vE.xyz);e=max(max(a.x,a.y),a.z);}
 float D=-(viewMatrix*vec4(vP,1.)).z;
 o0=vec4(c,(float(k)+64.*floor(e*3.+.5))/255.);o1=vec4(n,D);o2=vec4(vI.y,el,ro,vI.w);
}`.replace(/unitF\(\)/g, 'unitV').replace('uniform float det', 'uniform sampler2D map;uniform float seedA,glassT;uniform float knit,unitV,pathS,pathN;uniform vec4 clipC;uniform vec3 pathC;uniform float det');
const DV = `uniform float unit,thinCast;uniform vec4 clipC;attribute vec4 aI,aC;varying float cut;void main(){vec4 p=vec4(position,1.);if(int(aI.x*255.+.5)==${KIND.glass}&&aC.a>0.){gl_Position=vec4(9.);return;}if(thinCast>0.&&int(aI.x*255.+.5)==${KIND.grass}){gl_Position=vec4(9.);return;}
#ifdef INST
 p=instanceMatrix*p;
#endif
 vec4 w=modelMatrix*p;cut=clipC.w>0.&&int(aI.x*255.+.5)!=${KIND.far}?length(w.xz-clipC.xy)-clipC.w:-1.;gl_Position=projectionMatrix*viewMatrix*w;}`;

// ───── 하늘 ─────
const SKY = `${NOISE}
in vec2 v;out vec4 o;uniform vec3 top,hor,gnd,sunC,sunD,cloudC,cloudS;uniform float cloud,stars,moon,glow,band,seedS;uniform int type;
float dens(vec3 p){float h=(p.y-1.2)/1.0;float b=f3(p*vec3(.62,.9,.62)+seedS)*1.0+.42*(f3(p*2.6+3.)-.5)+.16*(n3(p*9.)-.5);return smoothstep(0.,.22,b-(1.-cloud*.62)+.0-.55*h*h+.10*(1.-h));}
void main(){float az=(v.x-.5)*6.28318,e=(v.y-.5)*3.14159;vec3 d=vec3(sin(az)*cos(e),sin(e),cos(az)*cos(e));
 float y=d.y;vec3 c=mix(hor,top,pow(clamp(y,0.,1.),.55));if(band>0.)c=mix(hor,top,floor(pow(clamp(y,0.,1.),.6)*band)/band);
 c=mix(c,gnd,smoothstep(0.,-.12,y));float s=max(0.,dot(d,sunD));c+=sunC*glow*(.22*pow(s,6.)+.5*pow(s,60.));
 if(stars>0.&&y>0.){vec2 g=vec2(az,e)*70.;vec2 i=floor(g);float r=h21(i);vec2 f=fract(g)-h22(i);c+=vec3(.9,.92,1.)*stars*step(.965,r)*smoothstep(.12,.0,length(f*vec2(cos(e),1.)))*(.4+1.6*h21(i+9.));}
 if(type==1&&y>.015&&cloud>0.){float a=0.;vec3 L=vec3(0.);float t0=1.2/y,t1=2.1/y;t1=min(t1,t0+6.);if(t0<26.){float st=(t1-t0)/26.;for(int i=0;i<26;i++){vec3 p=d*(t0+(float(i)+h21(v*811.))*st);float q=dens(p);if(q>.01){float sh=dens(p+sunD*.16)+dens(p+sunD*.36);float l=exp(-sh*1.5);vec3 cc=mix(cloudS,cloudC,l*(.55+.45*clamp((p.y-1.2)*1.3,0.,1.)));cc+=sunC*.35*pow(s,8.)*l;float k=1.-exp(-q*st*5.5);L+=(1.-a)*k*cc;a+=(1.-a)*k;if(a>.98)break;}}float fade=smoothstep(26.,9.,t0);c=mix(c,L+c*(1.-a),fade);}}
 if(type==2&&cloud>0.){float n=f2(vec2(az*1.6+seedS,e*7.))*.7+.3*f2(vec2(az*5.,e*22.));float m=smoothstep(.62-cloud*.25,.80,n)*smoothstep(-.02,.12,y)*smoothstep(1.2,.35,y);c=mix(c,mix(cloudS,cloudC,smoothstep(.55,.85,n)),m*.85);}
 if(type==3){float n=f2(vec2(az*1.3+seedS,e*3.2))*.6+.4*f2(vec2(az*3.7,e*8.+n2(vec2(az*2.,e*3.))*2.));c=mix(c,mix(cloudS,cloudC,smoothstep(.35,.75,n)),cloud*smoothstep(-.05,.1,y));}
 o=vec4(c,1.);}`;

// ───── 빛 ─────
const LIGHT = `${K}
${NOISE}
layout(location=0) out vec4 a0;layout(location=1) out vec4 a1;in vec2 v;
uniform sampler2D G0,G1,G2,SM,DM,SKYT,PREV;uniform mat4 sunM,domM,camW,camV;uniform vec4 pj;uniform vec3 sunD,sunC,skyU,skyD,domD,domC,fogC,fogS,shade,shade2,inkF;uniform vec2 res;
uniform float mistS,thin,sunB,ambK,domOn,aoK,aoR,fogN,fogF,fogMax,fogH,bias,dbias,seed,bands,th,soft,spec,rimK,refl,sat,exposure,foliageK,refY,nPrev,lineD,creaseT,sunSize,stripes,envK,lineK,plast,layers,warmK,blk,mist,mistY,sscat,toonAO,lite;uniform vec2 lineW;uniform int mode;
uniform vec4 lp[12];uniform vec4 lc[12];uniform int nl;uniform vec3 bgA,bgB,inkG,tone;uniform vec2 wireObj;uniform float bgK;uniform vec3 sunCol2;
vec3 vpos(vec2 u,float d){vec2 n=u*2.-1.;return vec3((n.x+pj.z)*d/pj.x,(n.y+pj.w)*d/pj.y,-d);}
vec3 skyAt(vec3 d,float r){vec2 u=vec2(atan(d.x,d.z)/6.28318+.5,asin(clamp(d.y,-1.,1.))/3.14159+.5);return textureLod(SKYT,u,r*7.).rgb;}
float sm(sampler2D S,mat4 M,vec3 p,float b,float r){vec4 q=M*vec4(p,1.);vec3 c=q.xyz*.5+.5;if(c.x<0.||c.y<0.||c.x>1.||c.y>1.||c.z>1.)return 1.;vec2 t=1./vec2(textureSize(S,0));float s=0.;vec2 f=fract(c.xy/t-.5),o=(floor(c.xy/t-.5)+.5)*t;vec4 z=vec4(texture(S,o).r,texture(S,o+vec2(t.x,0.)).r,texture(S,o+vec2(0.,t.y)).r,texture(S,o+t).r);vec4 k=step(vec4(c.z-b),z);return mix(mix(k.x,k.y,f.x),mix(k.z,k.w,f.x),f.y);}
vec3 toLin(vec3 c){return pow(c,vec3(2.2));}
vec3 satu(vec3 c,float s){float l=dot(c,vec3(.25,.65,.1));return max(vec3(0.),mix(vec3(l),c,s));}
vec3 bgAt(){vec2 e=vec2((v.x-.46)*1.25,v.y-.62);return mix(bgB,bgA,smoothstep(.05,.85,length(e)));}
void main(){
 ivec2 ip=ivec2(gl_FragCoord.xy);vec4 g0=texelFetch(G0,ip,0),g1=texelFetch(G1,ip,0),g2=texelFetch(G2,ip,0);vec2 px=1./res;
 float D=g1.w;vec3 vp=vpos(v,D>0.?D:1.),vd=normalize(vp),wd=normalize(mat3(camW)*vd);
 // ── 선 ──
 float outer=0.,inner=0.;if(lineW.x>0.||lineW.y>0.){float far=D>0.?clamp(lineD/D,.0,1.):1.;float wv=.62+.76*n2(gl_FragCoord.xy*.013/res.y*900.+seed*0.);
  for(int i=0;i<8;i++){float a=float(i)*.7854;vec2 dir=vec2(cos(a),sin(a));
   if(lineW.x>0.){vec2 u=v+dir*px*lineW.x*wv*max(.35,far);vec4 h1=textureLod(G1,u,0.),h2=textureLod(G2,u,0.);float dd=h1.w>0.?h1.w:1e5,d0=D>0.?D:1e5;if((thin<.5||d0<=dd)&&(abs(h2.r-g2.r)>.001||(dd>1e4)!=(d0>1e4))){float nr=min(dd,d0);float hit=(dd<1e4&&d0<1e4&&abs(dd-d0)<nr*.012)?.55:1.;int k2=int(textureLod(G0,u,0.).a*255.+.5)&63,k0=int(g0.a*255.+.5)&63;if(k2==K_petal||k0==K_petal)hit*=thin>.5?0.:.22;if(k2==K_sprig||k0==K_sprig)hit*=k2==k0||D>0.&&k0!=K_sprig?0.:.8;if(k2==K_net||k0==K_net)hit=0.;if(k2==K_grass||k0==K_grass)hit*=.16;if((k2==K_foliage||k0==K_foliage)&&foliageK<.5&&lineK>0.)hit*=lineK;outer=max(outer,hit*step(nr,lineD*3.4)*(d0<=dd*1.0005||true?1.:0.));}
    else if(D>0.){float rel=abs(dd-d0)/d0;if((int(g0.a*255.+.5)&63)!=K_grass){vec2 u2=v-dir*px*lineW.x*wv*max(.35,far);float d2=textureLod(G1,u2,0.).w;float curv=abs(dd+d2-2.*d0)/d0;outer=max(outer,smoothstep(.02,.05,curv)*step(d0,lineD*2.6)*.8);}}}
   if(lineW.y>0.&&D>0.){vec2 u=v+dir*px*lineW.y*wv*max(.4,far);vec4 h1=textureLod(G1,u,0.),h2=textureLod(G2,u,0.);if(abs(h2.r-g2.r)<.001){float ne=smoothstep(creaseT,creaseT+.25,1.-dot(h1.xyz,g1.xyz));float ee=step(.004,abs(h2.g-g2.g));inner=max(inner,max(ne*.9,ee)*smoothstep(lineD*1.5,lineD*.45,D));}}}
  int kk=int(g0.a*255.+.5)&63;if(kk==K_sprig||kk==K_net)inner=0.;if(kk==K_foliage)inner*=foliageK;if(kk==K_grass){outer*=foliageK*.9;inner=0.;}}
 float edge=float((int(g0.a*255.+.5))>>6)/3.;
 vec3 col;float shadeA=1.,sky=0.,fogOff=0.;
 if(D<=0.){sky=1.;col=skyAt(wd,0.);
  if(sunSize>0.){float a=acos(clamp(dot(wd,normalize(sunD)),-1.,1.));float dsk=smoothstep(sunSize,sunSize-.004,a);if(stripes>0.){float yy=(wd.y-sunD.y)/sunSize;float s=1.;if(yy<.12){float k=fract((.12-yy)*5.2);s=step(k,1.-(.12-yy)*.62)*1.;s=smoothstep(.0,.0,0.)+step(.10+(.12-yy)*.42,k);}dsk*=s;col=mix(col,mix(sunCol2,sunC,smoothstep(-.9,.75,yy)),dsk);}else col=mix(col,sunCol2,dsk);}
  if(bgK>0.)col=mix(col,bgAt(),bgK);
  a0=vec4(col*exposure,1.);a1=vec4(outer,inner,1.,1.);return;}
 int k=int(g0.a*255.+.5)&63;vec3 P=(camW*vec4(vp,1.)).xyz,N=normalize(g1.xyz),V=-wd,L=sunD;vec3 al=toLin(g0.rgb);al=satu(al,sat);float ro=g2.b,em=g2.a*4.;
 bool leaf=k==K_sprig||k==K_foliage||k==K_grass||k==K_petal;if(!leaf&&dot(N,V)<0.)N=normalize(N-V*dot(N,V)*1.02);
 float ndl=dot(N,L),vis=ndl>-.3||leaf?sm(SM,sunM,P+N*bias*3.,bias*.0,0.):0.;
 // ── 가까운 그늘 ──
 float ao=1.;if(aoK>0.){float s=0.,w=0.;float rot=6.283*h21(gl_FragCoord.xy+seed*31.7);vec3 vn=mat3(camV)*N;float R=aoR;for(int i=0;i<10;i++){float f=(float(i)+h21(gl_FragCoord.yx+seed*13.+float(i)))/10.,a=float(i)*2.4+rot;vec2 u=v+vec2(cos(a)*pj.x,sin(a)*pj.y)*.5*R*f/max(D,.001);if(u.x<0.||u.y<0.||u.x>1.||u.y>1.)continue;float d=textureLod(G1,u,0.).w;if(d<=0.){w+=1.;continue;}vec3 e=vpos(u,d)-vp;float l=length(e);s+=max(0.,dot(e,vn)/l-.12)*smoothstep(R*1.6,R*.2,l);w+=1.;}ao=clamp(1.-aoK*1.9*s/max(w,1.),0.,1.);}
 vec3 R=reflect(-V,N);
 if(mode==0){
  float dv=1.;vec3 amb;vec3 irr=mix(skyD,skyU,N.y*.5+.5);
  if(domOn>.5){float nd=dot(N,domD);float w=leaf?max(0.,nd*.6+.4):max(0.,nd);dv=w>0.?sm(DM,domM,P+N*dbias*2.5,dbias*.2,0.):0.;amb=domC*w*2.*dv*mix(1.,ao,.55)+skyD*max(0.,.5-.5*N.y)*ao;}else amb=irr*ao*mix(.72,1.,ao);
  float wrap=k==K_skin||k==K_cloud?.35:sscat;float dl=max(0.,(ndl+wrap)/(1.+wrap));if(leaf)dl=max(0.,ndl*.72+.28)+.42*pow(max(0.,-dot(N,L)),1.)*1.;vec3 aoc=mix(vec3(ao),vec3(1.),al*.5*(1.-ao));
  vec3 sun=sunC*dl*vis;if(leaf)sun*=mix(vec3(1.),vec3(1.12,1.1,.62),.5);if(k==K_skin||sscat>0.)sun*=mix(vec3(1.),vec3(1.18,.96,.88),.5*smoothstep(.5,.0,ndl));
  float metal=k==K_metal?.85:k==K_brass?.95:0.;vec3 dif=al*(1.-metal);
  col=dif*(sun+amb*ambK*mix(vec3(1.),aoc,.25));
  vec3 F0=mix(vec3(k==K_glass||k==K_water?.05:.04),al,metal);float nv=clamp(dot(N,V),.02,1.);vec3 H=normalize(L+V);float r2=max(.0025,ro*ro);float a2=r2*r2,nh=max(0.,dot(N,H)),dg=nh*nh*(a2-1.)+1.,ggx=a2/(3.1416*dg*dg),kv=r2*.5,gs=1./mix(1.,4.*max(.05,ndl)*nv,.9);vec3 F=F0+(1.-F0)*pow(1.-clamp(dot(H,V),0.,1.),5.);
  col+=spec*min(ggx*gs,28.)*F*sunC*max(0.,ndl)*vis;
  vec3 Fe=F0+(max(vec3(1.-ro),F0)-F0)*pow(1.-nv,5.);vec3 er=skyAt(R,ro);if(R.y<0.)er=mix(er,skyD*1.1,min(1.,-R.y*2.5));
  if(plast>0.&&!leaf&&metal<.5){float s=pow(max(0.,dot(R,normalize(L+vec3(.0,.25,.0)))),900.);vec2 q=vec2(dot(R,normalize(cross(L,vec3(0,1,0)))),dot(R,L));vec3 bx=normalize(cross(L,vec3(0,1,0))),by=cross(bx,L);vec2 b=vec2(dot(R,bx),dot(R,by));float w=step(.0,dot(R,L))*smoothstep(.17,.13,abs(b.x))*smoothstep(.22,.18,abs(b.y));col+=plast*w*vec3(1.)*(.55+.3*vis)*(.35+.65*ao)+plast*er*pow(1.-nv,3.)*.5*ao;}
  // 물과 젖은 바닥: 화면 안에 보이는 것을 비춤
  if((k==K_water||refl>0.&&N.y>.9&&abs(P.y-refY)<.06||k==K_ice)&&nPrev>.5){vec3 Rj=normalize(R+(vec3(h21(gl_FragCoord.xy+seed),h21(gl_FragCoord.yx+seed+5.),h21(gl_FragCoord.xy*1.3+seed+9.))-.5)*ro*.35);vec3 vr=mat3(camV)*Rj;float t=max(.02,D*.004),st=t;vec3 hit=er;float got=0.;for(int i=0;i<42;i++){vec3 s=vp+vr*t;if(s.z>-.05)break;vec2 u=vec2(s.x*pj.x/-s.z-pj.z,s.y*pj.y/-s.z-pj.w)*.5+.5;if(u.x<0.||u.y<0.||u.x>1.||u.y>1.)break;float d=textureLod(G1,u,0.).w;float df=-s.z-(d>0.?d:1e5);if(df>0.&&df<st*2.5+.12){hit=textureLod(PREV,u,0.).rgb/exposure;got=1.;break;}t+=st;st*=1.11;}er=mix(er,hit,got);}
  float gl=k==K_water?1.:1.;float wet=refl>0.&&N.y>.9&&abs(P.y-refY)<.06?refl:0.;vec3 Fr=mix(Fe*(k==K_water||k==K_glass?1.6:envK),vec3(1.),wet*(.25+.75*pow(1.-nv,2.)));if(k==K_water)Fr=vec3(.04+.96*pow(1.-nv,3.6))*1.;col=mix(col,vec3(0.),k==K_water||wet>0.?min(.96,Fr.g):0.)+er*Fr*mix(1.,ao,.7)*mix(1.,min(1.,.25+dv),metal*.6);
  for(int i=0;i<nl;i++){vec3 e=lp[i].xyz-P;float d2=dot(e,e),r=lp[i].w;float at=max(0.,1.-d2/(r*r*9.));at*=at;vec3 l=e/sqrt(d2);float b=max(0.,dot(N,l)*.8+.2)/(1.+d2/(r*r)*7.);col+=dif*lc[i].rgb*lc[i].w*b*at*6.*ao;vec3 h=normalize(l+V);col+=lc[i].rgb*lc[i].w*at*pow(max(0.,dot(N,h)),mix(120.,8.,ro))*(1.-ro)*1.2/(1.+d2/(r*r)*4.)*mix(vec3(.3),al,metal);}
  shadeA=clamp(dl*vis*.8+.2*ao,0.,1.);
  if(rimK>0.){float f=pow(1.-nv,3.)*smoothstep(-.3,.6,dot(N,normalize(L*.4+vec3(0,1,0))));col+=rimK*f*(al*.6+.12)*sunC*.5*ao;}
 }else{
  // ── 만화 채색 ── 빛을 몇 단으로 나누고, 그늘은 어둡게만 하지 않고 색을 기울임
  float t=(leaf?ndl*.7+.22:ndl)*.5+.5;if(k==K_foliage||k==K_sprig)t=N.y*.30+ndl*.24+.60-.07*(1.-vis);else if(k==K_grass)t=mix(.40,.8,vis);else t=min(t,mix(.36,1.,vis));if(toonAO>0.)t-=toonAO*(1.-ao)*.5;float f=0.,b=0.;
  float a=smoothstep(th-soft,th+soft,t);float c2=bands>2.5?smoothstep(th*.62-soft,th*.62+soft,t):1.;float hi=bands>3.5?smoothstep(.90-soft,.90+soft,t):0.;
  vec3 s1=al*shade,s2=al*shade2;col=mix(mix(s2,s1,c2),al,a);col=mix(col,min(vec3(1.),al*1.16+.05),hi);shadeA=mix(mix(.0,.45,c2),.85,a)+.15*hi;
  bool shiny=k==K_metal||k==K_brass||k==K_plastic||k==K_glass||k==K_water||ro<.36;if(spec>0.&&shiny){vec3 H=normalize(L+V);float s=smoothstep(.93,.95,dot(N,H)+.02*0.);col=mix(col,min(vec3(1.),col*1.3+.35),s*spec*vis);}
  if(k==K_glass){float g=step(.5,fract((v.x*res.x/res.y+v.y)*7.));col=mix(al*1.0,min(vec3(1.),al*1.25+.12),g*.35*(.5+.5*spec));}
  if(k==K_water){vec3 r=skyAt(R,.0);float s=n2(P.xz*vec2(2.2,5.)+seed*0.);col=mix(al,min(vec3(1.),al*1.25+.18),step(.68,s)*.7);col=mix(col,r,.12);}
  if(rimK>0.){float f=smoothstep(.62,.72,1.-max(0.,dot(N,V)))*vis*step(.1,ndl);col=mix(col,min(vec3(1.),al*1.3+.12),f*rimK);}
  if(k==K_cloud){col=mix(shade2*.0+mix(vec3(.62,.74,.9),vec3(1.),.35),vec3(1.),smoothstep(.42-soft,.42+soft,N.y*.5+.5+.12*ndl));if(bands<2.5)col=mix(vec3(.86,.93,1.),vec3(1.),step(.38,N.y*.5+.5));}
  for(int i=0;i<nl;i++){vec3 e=lp[i].xyz-P;float d2=dot(e,e),r=lp[i].w;float at=max(0.,1.-d2/(r*r*5.));float b=max(0.,dot(N,normalize(e))*.7+.3)*at*at;col+=al*lc[i].rgb*lc[i].w*(floor(b*4.+.5)/4.)*1.5;}
 }
 if(blk>0.){if(k==K_glass||k==K_glow&&em>.8){fogOff=1.;col=vec3(1.,.62,.13)*1.1;}else if(bgK>0.&&g2.r<.002)col=mix(toLin(g0.rgb),vec3(.05,.012,.06),(1.-shadeA)*.8);else col=mix(col,vec3(.004,.001,.008),blk);}
 if(em>.01&&blk<=0.)col=mix(col,toLin(g0.rgb)*(mode==1?1.05:em*1.6),mode==1?.95:1.);
 if(inkF.x>=0.){vec3 ec=inkF;if(k==K_plastic||wireObj.x>0.&&g2.r*255.>wireObj.x-.5&&g2.r*255.<wireObj.y+.5)ec=inkG;col=mix(vec3(.0005,.0012,.002),ec*mix(1.,.55,smoothstep(lineD*.7,lineD*4.,D)),edge);if(D>lineD*4.6)col*=.45;}
 col*=tone;if(em>.01&&tone.x<.7)col/=max(tone,vec3(.4));
 // ── 거리에 따른 공기 ──
 float fg=1.-exp(-pow(max(0.,D-fogN)/fogF,1.25));if(layers>0.)fg=floor(fg*layers+.5)/layers;fg=min(fogMax,fg)*(1.-fogOff);if(bgK>0.){if(D<=0.)fg=1.;outer*=1.-smoothstep(.75,.97,fg);inner*=1.-fg;shadeA=mix(shadeA,1.,fg);}float sg=pow(max(0.,dot(wd,L)),6.);col=mix(col,bgK>0.?bgAt():mix(fogC,fogS,sg),fg);
 if(mist>0.){float m=mist*smoothstep(mistY+2.2,mistY-.4,P.y+2.2*(f3(vec3(P.xz*.16,seed*0.))-.5))*(1.-exp(-D*.07*mistS));col=mix(col,fogC*1.15,min(.93,m));}
 if(!(col.r+col.g+col.b<1e4))col=vec3(0.);a0=vec4(col*exposure,1.);a1=vec4(outer,inner,shadeA,bgK>0.&&g2.r<.002?fg:0.);
}`;

export function engine(r) {
  const scene = new THREE.Scene(), root = new THREE.Group(), flat = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), qs = new THREE.Scene(), qm = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); scene.add(root); scene.matrixWorldAutoUpdate = true; qm.frustumCulled = false; qs.add(qm);
  const VS = 'out vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}', mk = (fs, uniforms, o) => new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: VS, fragmentShader: 'precision highp float;\n' + fs, uniforms, depthTest: false, depthWrite: false, toneMapped: false, blending: THREE.NoBlending, ...o });
  const near = { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }, lin = { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter };
  const gU = Object.fromEntries(['unit', 'unitV', 'snap', 'boil', 'seed', 'det', 'bump', 'texel', 'time', 'wire', 'skinAmt', 'tintK', 'thinCast', 'knit', 'seedA', 'glassT'].map(k => [k, { value: 0 }])); Object.assign(gU, { res: { value: new THREE.Vector2() }, skin: { value: 0 }, grp: { value: new THREE.Vector4() }, tintC: { value: new THREE.Color() }, pathC: { value: new THREE.Vector3(.8, .7, .5) }, pathS: { value: .1 }, pathN: { value: .3 }, clipC: { value: new THREE.Vector4() } });
  // 물체와 장면은 결의 크기(unit)가 달라 재질을 따로 둠
  const mats = new Map(), matFor = (unit, inst, scale = 1, map = null, cut = 0) => { const k = [unit.toPrecision(5), inst, scale.toPrecision(5), map?.uuid].join('|'); let m = mats.get(k); if (!m) { const def = inst ? { INST: '' } : map ? { MAP: '' } : {}, u = { ...gU, unit: { value: unit }, unitV: { value: unit / scale }, map: { value: map } }; m = { g: new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: GV, fragmentShader: 'precision highp float;\n' + GF, uniforms: u, defines: def, side: THREE.DoubleSide, toneMapped: false, polygonOffset: !!map, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }), d: new THREE.ShaderMaterial({ vertexShader: DV, fragmentShader: 'varying float cut;void main(){if(cut>0.)discard;gl_FragColor=vec4(1.);}', uniforms: u, defines: def, side: THREE.DoubleSide, colorWrite: false }) }; mats.set(k, m); } return m; };
  const V3 = () => ({ value: new THREE.Vector3() }), F = v => ({ value: v });
  const lU = { G0: F(null), G1: F(null), G2: F(null), SM: F(null), DM: F(null), SKYT: F(null), PREV: F(null), sunM: F(new THREE.Matrix4()), domM: F(new THREE.Matrix4()), camW: F(new THREE.Matrix4()), camV: F(new THREE.Matrix4()), pj: F(new THREE.Vector4()), res: F(new THREE.Vector2()), lineW: F(new THREE.Vector2()), mode: F(0), nl: F(0), wireObj: F(new THREE.Vector2()), lp: F([...Array(12)].map(() => new THREE.Vector4())), lc: F([...Array(12)].map(() => new THREE.Vector4())) };
  for (const k of ['sunD', 'sunC', 'skyU', 'skyD', 'domD', 'domC', 'fogC', 'fogS', 'shade', 'shade2', 'tone', 'inkF', 'inkG', 'bgA', 'bgB', 'sunCol2']) lU[k] = V3(); for (const k of ['mistS', 'thin', 'sunB', 'ambK', 'domOn', 'aoK', 'aoR', 'fogN', 'fogF', 'fogMax', 'fogH', 'bias', 'dbias', 'seed', 'bands', 'th', 'soft', 'spec', 'rimK', 'refl', 'sat', 'exposure', 'foliageK', 'refY', 'nPrev', 'lineD', 'creaseT', 'sunSize', 'stripes', 'envK', 'lineK', 'plast', 'layers', 'warmK', 'blk', 'mist', 'mistY', 'sscat', 'toonAO', 'lite', 'bgK']) lU[k] = F(0);
  const light = mk(LIGHT, lU, { blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneFactor, transparent: true });
  const sU = { type: F(0) }; for (const k of ['top', 'hor', 'gnd', 'sunC', 'sunD', 'cloudC', 'cloudS']) sU[k] = V3(); for (const k of ['cloud', 'stars', 'moon', 'glow', 'band', 'seedS']) sU[k] = F(0); const skyMat = mk(SKY, sU);
  const sky = new THREE.WebGLRenderTarget(1024, 512, { type: THREE.HalfFloatType, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: true, depthBuffer: false, wrapS: THREE.RepeatWrapping });
  const shadow = n => { const t = new THREE.WebGLRenderTarget(n, n, near); t.depthTexture = new THREE.DepthTexture(n, n, THREE.UnsignedIntType); return t; }; let sunMap = null, domMap = null;
  const avgU = { T: F(null), k: F(1) }, avg = mk('in vec2 v;out vec4 o;uniform sampler2D T;uniform float k;void main(){o=texture(T,v)*k;}', avgU);
  const oc = new THREE.OrthographicCamera(-1, 1, 1, -1, .1, 10), v2 = new THREE.Vector2(), t1 = new THREE.Vector3(), t2 = new THREE.Vector3(), t3 = new THREE.Vector3(), cam2 = new THREE.PerspectiveCamera();
  let gb, acc, prev, W = 0, H = 0, n = 0, sun0 = new THREE.Vector3(), skyKey = '', posts = new Map(), look = null, tex2 = null;
  const quad = (m, t) => { qm.material = m; r.setRenderTarget(t); r.render(qs, flat); };
  function size(w, h) { if (W === w && H === h) return; W = w; H = h; gb?.dispose(); acc?.dispose(); prev?.dispose(); gb = new THREE.WebGLRenderTarget(w, h, { count: 3, ...near }); gb.textures[1].type = THREE.FloatType; acc = new THREE.WebGLRenderTarget(w, h, { count: 2, type: THREE.HalfFloatType, depthBuffer: false, ...lin }); prev = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, depthBuffer: false, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: true }); n = 0; }
  const col = (u, c, k = 1) => { if (Array.isArray(c)) u.value.set(...c); else { const q = parseInt(c.slice(1), 16); u.value.set(...[q >> 16, q >> 8 & 255, q & 255].map(v => (v / 255) ** 2.2)); } u.value.multiplyScalar(k); };
  const dir = (u, az, el) => u.set(sin(az * rad) * cos(el * rad), sin(el * rad), cos(az * rad) * cos(el * rad));
  // soup → 메시. inst가 있으면 같은 조각을 여러 번 찍음
  function meshOf(q, unit = 1, { scale = 1, map = null, cut = 0 } = {}) {
    const g = new THREE.BufferGeometry(), once = function () { this.array = null; }, put = (k, a, n, norm) => g.setAttribute(k, new THREE.BufferAttribute(a, n, norm).onUpload(once)); // 그래픽 장치로 넘긴 뒤에는 메모리를 비움
    let N = q.N; if (N instanceof Float32Array) { N = new Int16Array(q.n * 4); for (let i = 0, a = 0, b = 0; i < q.n; i++, a += 3, b += 4) { N[b] = round(q.N[a] * 32767); N[b + 1] = round(q.N[a + 1] * 32767); N[b + 2] = round(q.N[a + 2] * 32767); } }
    put('position', q.P, 3); put('normal', N, 4, true); put('uv', q.U, 2); put('aC', q.C, 4, true); put('aI', q.I, 4, true); put('aL', q.el, 1, true); put('aE', q.E || new Uint8Array(q.n * 4).fill(255), 4, true);
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1); // 비운 배열에서 다시 재지 않도록
    let m; const inst = !!q.inst; if (inst) { m = new THREE.InstancedMesh(g, matFor(unit, true, scale).g, q.inst.n); m.instanceMatrix = new THREE.InstancedBufferAttribute(q.inst.M, 16); g.setAttribute('iC', new THREE.InstancedBufferAttribute(q.inst.C, 4, true)); g.setAttribute('iI', new THREE.InstancedBufferAttribute(q.inst.I, 4, true)); } else m = new THREE.Mesh(g, matFor(unit, false, scale, map).g); m.frustumCulled = false; m.userData = { unit, inst, scale, map, noCast: !!map }; return m;
  }
  const swap = k => root.traverse(o => { if (o.isMesh) { const m = matFor(o.userData.unit, o.userData.inst, o.userData.scale, o.userData.map); o.material = k === 'd' ? (o.userData.noCast ? hidden : m.d) : m.g; } }), hidden = new THREE.MeshBasicMaterial({ visible: false });
  function shot(map, d, U, S) { const R = S.r; oc.left = oc.bottom = -R; oc.right = oc.top = R; oc.near = .01; oc.far = R * 6; oc.up.set(Math.abs(d.y) > .97 ? 1 : 0, Math.abs(d.y) > .97 ? 0 : 1, 0); oc.position.copy(S.c).addScaledVector(d, R * 3); oc.lookAt(S.c); oc.updateMatrixWorld(); oc.updateProjectionMatrix(); r.setRenderTarget(map); r.clear(); r.render(scene, oc); U.value.multiplyMatrices(oc.projectionMatrix, oc.matrixWorldInverse); }
  function hold(fn) { const a = [r.autoClear, r.shadowMap.autoUpdate, r.getClearAlpha(), r.toneMapping], c = r.getClearColor(new THREE.Color()).clone(); r.setClearColor(0, 0); r.shadowMap.autoUpdate = false; try { fn(); } finally { r.autoClear = a[0]; r.shadowMap.autoUpdate = a[1]; r.toneMapping = a[3]; r.setClearColor(c, a[2]); r.setRenderTarget(null); } }
  /* L: 스타일 값(gstyle.js의 look), S: { c, r } 그림자 범위 */
  function begin(L, w, h) { look = L; size(w, h); n = 0; hold(() => { r.setRenderTarget(acc); r.clear(); }); if (!sunMap) { sunMap = shadow(2048); domMap = shadow(1024); }
    dir(sun0, L.sun[0], L.sun[1]); const s = L.sky, key = JSON.stringify([s, L.sun, L.sunC]); if (key !== skyKey) { skyKey = key; sU.type.value = s.type || 0; col(sU.top, s.top); col(sU.hor, s.hor); col(sU.gnd, s.gnd || s.hor, s.gnd ? 1 : .55); col(sU.sunC, L.sunC); sU.sunD.value.copy(sun0); col(sU.cloudC, s.cloudC || '#ffffff'); col(sU.cloudS, s.cloudS || '#9db0c6'); for (const k of ['cloud', 'stars', 'glow', 'band']) sU[k].value = s[k] || 0; sU.seedS.value = s.seed || 0; if (sky.height !== (s.type === 1 ? 512 : 256)) sky.setSize(s.type === 1 ? 1024 : 512, s.type === 1 ? 512 : 256); hold(() => quad(skyMat, sky)); }
  }
  function sample(cam, S, { total = 1, t = 0, lights = [], hq = false } = {}) {
    const L = look, i = n, g = gU; r.getDrawingBufferSize(v2); scene.updateMatrixWorld(true);
    // 유니폼
    g.res.value.set(W, H); g.snap.value = L.snap || 0; g.boil.value = L.boil || 0; g.seed.value = L.fps ? Math.floor(t * L.fps) % 97 : 0; g.det.value = L.det ?? 1; g.bump.value = L.bump ?? 1; g.texel.value = L.texel || 0; g.time.value = t; g.wire.value = (L.wire || 0) * H / 800; g.skin.value = L.skin || 0; g.tintK.value = L.tint ? L.tint[1] : 0; if (L.tint) col(g.tintC, L.tint[0]); g.knit.value = L.knit || 9; g.seedA.value = i; g.glassT.value = L.mode === 1 || L.rows ? 1 : 0; g.thinCast.value = L.mode === 1 ? 1 : 0; g.pathS.value = L.hard ? .012 : L.mode === 1 ? .02 : .16; g.pathN.value = L.hard ? 0 : L.mode === 1 ? .28 : .55; g.clipC.value.set(...(S.clip || [0, 0, 0, 0])); if (S.path) { const q = parseInt(S.path.slice(1), 16); g.pathC.value.set((q >> 16) / 255, (q >> 8 & 255) / 255, (q & 255) / 255); }
    // 카메라: 가장자리 다듬기와 렌즈 흐림
    cam2.copy(cam, false); cam2.matrixAutoUpdate = false; cam2.matrixWorldAutoUpdate = false; cam2.near = max(.02, cam.near); cam2.far = 3000; cam2.updateProjectionMatrix(); const p = cam2.projectionMatrix.elements, hal = (a, b) => { let f = 1, q = 0; while (a) { f /= b; q += f * (a % b); a = Math.floor(a / b); } return q; }, jx = i ? hal(i, 2) - .5 : 0, jy = i ? hal(i, 3) - .5 : 0; cam2.matrixWorld.copy(cam.matrixWorld);
    if (L.lens && total > 6) { const q = sqrt((i + .5) / total), a = i * GOLD, ox = cos(a) * q * L.lens * S.lens, oy = sin(a) * q * L.lens * S.lens, f = S.focus; t1.setFromMatrixColumn(cam.matrixWorld, 0); t2.setFromMatrixColumn(cam.matrixWorld, 1); t3.setFromMatrixPosition(cam.matrixWorld).addScaledVector(t1, ox).addScaledVector(t2, oy); cam2.matrixWorld.setPosition(t3); p[8] -= ox * p[0] / f; p[9] -= oy * p[5] / f; }
    const ja = L.crisp ?? 1; p[8] += jx * 2 / W * ja; p[9] += jy * 2 / H * ja; cam2.projectionMatrixInverse.copy(cam2.projectionMatrix).invert(); cam2.matrixWorldInverse.copy(cam2.matrixWorld).invert(); cam2.isPerspectiveCamera = true;
    hold(() => {
      r.autoClear = false; r.toneMapping = THREE.NoToneMapping; // 해: 넓은 빛이면 방향을 조금씩 옮김
      const U = lU, sd = U.sunD.value.copy(sun0); if (L.pen && total > 3) { const q = sqrt((i + .5) / total) * L.pen, a = i * GOLD + 1; t1.set(0, 1, 0).cross(sun0).normalize(); t2.crossVectors(sun0, t1); sd.addScaledVector(t1, cos(a) * q).addScaledVector(t2, sin(a) * q).normalize(); }
      swap('d'); shot(sunMap, sd, U.sunM, S); const dome = L.mode !== 1 && total > 7; if (dome) { const u = (i + .5) / total, y = 1 - u * .97, q = sqrt(1 - y * y), a = i * GOLD + .4; U.domD.value.set(cos(a) * q, y, sin(a) * q); shot(domMap, U.domD.value, U.domM, S); }
      swap('g'); r.setRenderTarget(gb); r.clear(); r.render(scene, cam2);
      U.G0.value = gb.textures[0]; U.G1.value = gb.textures[1]; U.G2.value = gb.textures[2]; U.SM.value = sunMap.depthTexture; U.DM.value = domMap.depthTexture; U.SKYT.value = sky.texture; U.PREV.value = prev.texture; U.nPrev.value = i; U.camW.value.copy(cam2.matrixWorld); U.camV.value.copy(cam2.matrixWorldInverse); U.pj.value.set(p[0], p[5], p[8], p[9]); U.res.value.set(W, H); U.mode.value = L.mode || 0; U.domOn.value = dome ? 1 : 0; U.seed.value = i;
      col(U.sunC, L.sunC, L.sunI ?? 3); col(U.skyU, L.amb?.[0] || L.sky.top); col(U.skyD, L.amb?.[1] || '#8a8270'); const ai = L.ambI ?? 1; U.skyU.value.multiplyScalar(ai); U.skyD.value.multiplyScalar(ai * .5); U.domC.value.copy(U.skyU.value); if (dome) { const y = U.domD.value.y; col(U.domC, L.sky.hor); t1.copy(U.domC.value); col(U.domC, L.amb?.[0] || L.sky.top); U.domC.value.lerp(t1, (1 - y) * .55).multiplyScalar(ai); }
      col(U.fogC, L.fog?.c || L.sky.hor); col(U.fogS, L.fog?.s || L.fog?.c || L.sky.hor); U.fogN.value = (L.fog?.n ?? 1e5) * S.k; U.fogF.value = (L.fog?.f ?? 1e5) * S.k; U.fogMax.value = L.fog?.max ?? 1; col(U.shade, L.shade || '#c0c0c0'); col(U.shade2, L.shade2 || L.shade || '#909090'); if (L.inkF) { col(U.inkF, L.inkF, 1.5); col(U.inkG, L.inkG || L.inkF, 1.5); U.wireObj.value.set(...(S.hero || [0, 0])); } else U.inkF.value.set(-1, 0, 0); if (L.bg) { col(U.bgA, L.bg[0]); col(U.bgB, L.bg[1] || L.bg[0]); U.bgK.value = 1; } else U.bgK.value = 0; col(U.sunCol2, L.disc || '#fff3d0');
      const D = { ambK: 1, aoK: 1, aoR: .5, bands: 3, th: .5, soft: .02, spec: 1, sat: 1, exposure: 1, foliageK: .4, lineD: 14, creaseT: .5, envK: 1, sunSize: 0 }; for (const k of ['ambK', 'aoK', 'aoR', 'bands', 'th', 'soft', 'spec', 'rimK', 'refl', 'sat', 'exposure', 'foliageK', 'refY', 'lineD', 'creaseT', 'sunSize', 'stripes', 'envK', 'lineK', 'plast', 'layers', 'blk', 'mist', 'mistY', 'sscat', 'toonAO']) U[k].value = L[k] ?? D[k] ?? 0; U.aoR.value *= S.k; U.lineD.value *= S.k; U.tone.value.set(...(L.tone || [1, 1, 1])); U.mistS.value = 1 / S.k; U.thin.value = L.low ? 1 : 0; U.refY.value = S.y0 + (L.refY || 0) * S.k; U.mistY.value = S.y0 + (L.mistY || 0) * S.k;
      const ls = H / 800; U.lineW.value.set((L.line?.[0] || 0) * (L.low ? 1 : ls), (L.line?.[1] || 0) * (L.low ? 1 : ls)); U.bias.value = S.r * 2 / 2048 * 1.1; U.dbias.value = S.r * 2 / 1024 * 1.1; const n_ = min(12, lights.length); U.nl.value = L.noLights ? 0 : n_; for (let j = 0; j < n_; j++) { const q = lights[j]; U.lp.value[j].set(q.p.x, q.p.y, q.p.z, q.r); U.lc.value[j].set(...q.c, q.i * (L.lampK ?? 1)); }
      quad(light, acc); n++; avgU.T.value = acc.textures[0]; avgU.k.value = 1 / n; quad(avg, prev);
    });
  }
  function postMat(id) { let m = posts.get(id); if (!m) { const U = { C: F(null), X: F(null), G0: F(null), G1: F(null), G2: F(null), kX: F(1), res: F(new THREE.Vector2()), S: F(1), time: F(0), seed: F(0), ink: V3(), paper: V3(), p: F(new THREE.Vector4()), grade: F(new THREE.Vector4()), lift: V3(), gain: V3(), bloom: F(0), grain: F(0), vig: F(0), hold: F(0), focus: F(1), lineA: F(1), pal: F([...Array(6)].map(() => new THREE.Vector3())) }; m = mk(POST_HEAD + NOISE + POST[id], U); posts.set(id, m); } return m; }
  const strokes = { mesh: null };
  function show(target, { t = 0, focus = 10 } = {}) {
    const L = look; if (L.pixel) { tex2 = pixelate({ r, quad, mk, near, acc, gb, n, L, W, H, target, t, F, hold }); return; }
    const m = postMat(L.post || 'plain'), U = m.uniforms; U.C.value = prev.texture; U.X.value = acc.textures[1]; U.kX.value = 1 / n; U.G0.value = gb.textures[0]; U.G1.value = gb.textures[1]; U.G2.value = gb.textures[2]; U.res.value.set(W, H); U.S.value = H / 800; U.time.value = t; U.seed.value = L.fps ? Math.floor(t * L.fps) % 53 : 0; col(U.ink, L.ink || '#1c1512'); col(U.paper, L.paper || '#f7f2e6'); U.p.value.set(...(L.p || [0, 0, 0, 0])); U.grade.value.set(...(L.grade || [1, 1, 1, 0])); U.lift.value.set(...(L.lift || [0, 0, 0])); U.gain.value.set(...(L.gain || [1, 1, 1])); U.bloom.value = L.bloom || 0; U.grain.value = L.grain || 0; U.vig.value = L.vig || 0; U.focus.value = focus; U.lineA.value = L.lineA ?? 1; (L.pal || []).forEach((c, i) => col(U.pal.value[i], c));
    hold(() => { r.toneMapping = THREE.NoToneMapping; r.autoClear = true; quad(m, target || null); });
    if (L.post === 'paint') paint(target, L, t);
  }
  // ── 붓질 ── 그림 위에 큰 붓부터 작은 붓까지 겹겹이 칠함. 붓은 색이 바뀌는 방향을 따라 눕힘
  function paint(target, L, t) {
    if (!strokes.mesh) { const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); const U = strokes.U = { C: F(null), G1: F(null), res: F(new THREE.Vector2()), cell: F(20), lay: F(0), S: F(1), grade: F(new THREE.Vector4(1, 1, 1, 0)), cols: F(1), thr: F(0) }; const m = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: U, transparent: true, depthTest: false, depthWrite: false, toneMapped: false, vertexShader: `${NOISE}
uniform sampler2D C,G1;uniform vec2 res;uniform float cell,lay,cols,thr,S;out vec2 q;out vec3 c;flat out float id;out float asp;
float L(vec2 u,float l){return dot(textureLod(C,u,l).rgb,vec3(.3,.6,.1));}
void main(){float i=float(gl_InstanceID);vec2 g=vec2(mod(i,cols),floor(i/cols));vec2 h=h22(g+lay*17.);vec2 P=(g+h)*cell;vec2 u=P/res;float lv=max(0.,log2(cell*.55));vec2 e=max(cell*.9,9.*S)/res;float gx=L(u+vec2(e.x,0.),lv)-L(u-vec2(e.x,0.),lv),gy=L(u+vec2(0.,e.y),lv)-L(u-vec2(0.,e.y),lv);float m=length(vec2(gx,gy));float a=m>.012?atan(gy,gx)+1.5708:(n2(u*vec2(5.,4.)+lay)*3.2+.4);a+=(h21(g+5.+lay)-.5)*.42;
 c=textureLod(C,u,max(0.,lv-1.)).rgb;float dt=length(textureLod(C,u,max(0.,lv-1.2)).rgb-textureLod(C,u,lv+1.6).rgb);float keep=lay<1.5?1.:step(thr*(.6+.8*h.x),dt);
 vec2 sz=cell*vec2(1.7+.9*h.x,.50+.18*h.y)*keep;asp=sz.x/max(1.,sz.y);vec2 o=position.xy*sz;vec2 p=P+vec2(o.x*cos(a)-o.y*sin(a),o.x*sin(a)+o.y*cos(a));q=position.xy;id=h21(g+lay*3.+1.);gl_Position=vec4(p/res*2.-1.,0.,1.);}`, fragmentShader: `precision highp float;${NOISE}
in vec2 q;in vec3 c;flat in float id;in float asp;out vec4 o;uniform vec4 grade;
void main(){float b=n2(vec2(q.x*1.7+id*40.,q.y*7.+id*90.)),b2=n2(vec2(q.x*3.+id*11.,q.y*17.+id*31.));float ed=1.-smoothstep(.62,.98,abs(q.y)+.22*(b-.5));float en=1.-smoothstep(.45+.5*b2,1.,abs(q.x));float a=ed*en;if(a<.06)discard;vec3 k=max(c,0.);k=k/(1.+max(max(k.r,k.g),k.b)*.18);k=pow(k,vec3(1./2.2));float l=dot(k,vec3(.3,.6,.1));k=mix(vec3(l),k,grade.y);k=(k-.5)*grade.x+.5;k*=grade.z;k+=(id-.5)*vec3(.075,.05,-.045)+(b2-.5)*.10+.07*smoothstep(.35,.75,q.y+.3*(b-.5))-.05*smoothstep(-.3,-.8,q.y);o=vec4(clamp(k,0.,1.),a*.93);}` }); strokes.mesh = new THREE.Mesh(g, m); strokes.mesh.frustumCulled = false; strokes.scene = new THREE.Scene(); strokes.scene.add(strokes.mesh); }
    const U = strokes.U, g = strokes.mesh.geometry, S = H / 800; U.C.value = prev.texture; U.res.value.set(W, H); U.grade.value.set(...(L.grade || [1, 1, 1, 0])); hold(() => { r.toneMapping = THREE.NoToneMapping; r.autoClear = false; r.setRenderTarget(target || null); for (const [k, [cell, thr]] of [[34, 0], [19, 0], [11, .035], [6.4, .075], [4.2, .13]].entries()) { const c = cell * S; U.cell.value = c; U.lay.value = k; U.thr.value = thr; U.cols.value = Math.ceil(W / c) + 1; g.instanceCount = U.cols.value * (Math.ceil(H / c) + 1); r.render(strokes.scene, flat); } });
  }
  const maskM = mk('in vec2 v;out vec4 o;uniform sampler2D X;uniform float k;void main(){float a=1.-texture(X,v).a*k;o=vec4(a);}', { X: F(null), k: F(1) });
  return { mask() { maskM.uniforms.X.value = acc.textures[1]; maskM.uniforms.k.value = 1 / n; hold(() => { r.autoClear = true; quad(maskM, null); }); }, scene, root, meshOf, begin, sample, show, get n() { return n; }, get size() { return [W, H]; }, clear() { root.traverse(o => { if (o.isMesh) o.geometry.dispose(); }); root.clear(); }, dispose() { gb?.dispose(); acc?.dispose(); prev?.dispose(); } };
}
