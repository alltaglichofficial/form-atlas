// 스타일마다 다른 마무리. C = 겹쳐 평균 낸 그림(빛 계산이 끝난 색), X = (바깥 선, 안쪽 선, 밝기 0~1, 하늘), G0~G2 = 지버퍼
export const POST_HEAD = `
in vec2 v;out vec4 o;uniform sampler2D C,X,G0,G1,G2;uniform float kX,S,time,seed,bloom,grain,vig,hold,focus,lineA;uniform vec2 res;uniform vec3 ink,paper,lift,gain;uniform vec4 p,grade;uniform vec3 pal[6];
vec3 L2S(vec3 c){return pow(max(c,0.),vec3(1./2.2));}
vec3 S2L(vec3 c){return pow(max(c,0.),vec3(2.2));}
float lum(vec3 c){return dot(c,vec3(.27,.66,.07));}
// 밝은 곳이 하얗게 날아가지 않게 눌러 줌. 색은 유지
vec3 film(vec3 c){float m=max(c.r,max(c.g,c.b)),k=m<.62?m:.62+(1.-exp(-(m-.62)*1.35))*.38;c*=k/max(m,1e-5);return mix(c,vec3(k),smoothstep(.8,3.5,m)*.55);}
vec4 aux(vec2 u){return texture(X,u)*kX;}
`;
const UTIL = `
vec3 graded(vec3 c){float l=lum(c);c=mix(vec3(l),c,grade.y);c=(c-.45)*grade.x+.45;c*=grade.z;c=c*gain+lift*(1.-c);return clamp(c,0.,1.);}
vec3 bloomAt(vec2 u){vec3 s=vec3(0.);float w=0.;for(int i=0;i<30;i++){float a=float(i)*2.4,q=sqrt(float(i)+.5)*7.*S;vec2 d=vec2(cos(a),sin(a))*q/res;float lv=1.5+q/(9.*S);vec3 c=textureLod(C,u+d,lv).rgb;float k=exp(-float(i)*.075);s+=max(vec3(0.),c-vec3(.85))*k;w+=k;}return s/w;}
vec3 finish(vec3 c,vec2 u){vec2 d=u-.5;c*=1.-vig*dot(d,d)*1.9;if(grain>0.)c+=grain*(n2(gl_FragCoord.xy/max(1.,S*1.1)+fract(seed*.37)*719.)-.5);return c+(h21(gl_FragCoord.xy)-.5)/255.;}
float hatch(vec2 q,float ang,float gap,float wob){float s=sin(ang),c=cos(ang);vec2 r=vec2(q.x*c-q.y*s,q.x*s+q.y*c);r.y+=wob*(n2(r*vec2(.012,.05)/S)-.5)*gap*2.;float i=floor(r.y/gap);float f=abs(fract(r.y/gap)-.5);float br=n2(vec2(r.x*.02/S+i*7.3,i*3.1));return smoothstep(.34,.12,f+.16*(1.-br))*smoothstep(.12,.42,br);}
`;
const KUWA = `
// 결을 살리며 뭉개기: 여덟 방향 중 가장 고른 쪽의 평균
vec3 kuwa(vec2 u,float R){vec3 best=vec3(0.);float W=0.;for(int k=0;k<8;k++){float a=float(k)*.7854;vec3 m=vec3(0.),m2=vec3(0.);float n=0.;for(int i=0;i<4;i++)for(int j=-1;j<=1;j++){float r=(float(i)+.5)/4.*R;float b=a+float(j)*.26;vec3 c=L2S(min(textureLod(C,u+vec2(cos(b),sin(b))*r/res,max(0.,log2(R*.22))).rgb,vec3(1.4)));m+=c;m2+=c*c;n+=1.;}m/=n;m2=abs(m2/n-m*m);float w=1./(1.+pow(1400.*(m2.r+m2.g+m2.b),4.));best+=m*w;W+=w;}return best/W;}
`;
export const POST = {
  // 사진처럼: 입체감 있는 스타일들이 함께 씀
  plain: UTIL + `void main(){vec3 c=texture(C,v).rgb;if(bloom>0.)c+=bloomAt(v)*bloom;c=graded(L2S(film(c)));vec4 x=aux(v);float k=clamp(max(x.x,x.y*.75),0.,1.)*lineA;if(p.x>0.)c=mix(c,L2S(ink),k*p.x);o=vec4(finish(c,v),1.);}`,
  // 셀 셰이딩·벡터·애니메: 색면과 선
  cel: UTIL + KUWA + `void main(){vec2 u=v;vec3 c=p.y>0.?kuwa(u,p.y*S):L2S(min(texture(C,u).rgb,vec3(1.)));if(bloom>0.)c=1.-(1.-c)*(1.-L2S(textureLod(C,u,4.5).rgb*bloom*.35)*.42);c=graded(c);if(p.z>0.){float f=f2(u*res/S*vec2(.010,.018));c*=1.+p.z*(f-.5);}vec4 x=aux(v);float k=clamp(max(x.x,x.y*p.x),0.,1.)*lineA;c=mix(c,mix(L2S(ink),c*.32,p.w),k);o=vec4(finish(c,v),1.);}`,
  // 손그림: 흔들리는 펜 선, 덧칠한 물감, 그늘의 빗금
  hand: UTIL + `void main(){vec2 q=gl_FragCoord.xy/S;vec2 w=(vec2(n2(q*.035+seed),n2(q*.035+40.+seed))-.5)*2.6+(vec2(n2(q*.16+seed*3.),n2(q*.16+9.))-.5)*.9;vec2 u=v+w*S/res;vec4 x=aux(u),x2=aux(v-w*.7*S/res+vec2(1.1,-.8)*S/res);
 vec3 c=L2S(min(texture(C,v+w*1.8*S/res).rgb,vec3(1.)));float l=lum(c);c=mix(c,vec3(l),.03);float fib=n2(q*vec2(.9,1.3))*.5+n2(q*.33)*.5,wash=f2(q*.017);c*=1.-.16*(wash-.45)-.07*(fib-.5);c=mix(c,L2S(paper),.20+.10*smoothstep(.4,.7,f2(q*.03+9.)));
 float sh=1.-x.z,h=hatch(gl_FragCoord.xy,.82,6.2*S,1.)*smoothstep(.42,.72,sh)+hatch(gl_FragCoord.xy,-.62,6.8*S,1.)*smoothstep(.80,.95,sh);if(x.w<.5)c=mix(c,L2S(ink)*1.15+c*.18,clamp(h,0.,1.)*.36);else c=mix(c,c*.93,hatch(gl_FragCoord.xy,.32,8.5*S,1.4)*.5);
 float k=clamp(max(max(x.x,x2.x*.45),max(x.y,x2.y*.3)*.8),0.,1.);k*=.74+.34*n2(q*.55);c=graded(c);c=mix(c,L2S(ink),clamp(k,0.,1.)*lineA);o=vec4(finish(c,v),1.);}`,
  // 수채: 번진 얼룩, 물감이 고인 가장자리, 종이의 오톨도톨한 결
  water: UTIL + KUWA + `void main(){vec2 q=gl_FragCoord.xy/S;float ph=n2(q*.42)*.5+n2(q*.85+7.)*.32+n2(q*.17)*.3;vec2 w=(vec2(f2(q*.022),f2(q*.022+31.))-.5)*15.+(vec2(n2(q*.11),n2(q*.11+9.))-.5)*4.;vec2 u=v+w*S/res;vec3 c=kuwa(u,9.*S),b=L2S(textureLod(C,u,4.2).rgb);c=mix(c,b,.22);
 vec2 e=2.4*S/res;vec3 gx=L2S(textureLod(C,u+vec2(e.x,0.),1.2).rgb)-L2S(textureLod(C,u-vec2(e.x,0.),1.2).rgb),gy=L2S(textureLod(C,u+vec2(0.,e.y),1.2).rgb)-L2S(textureLod(C,u-vec2(0.,e.y),1.2).rgb);float g=length(gx)+length(gy);
 float l=lum(c),dens=(1.-l);float bl=f2(q*.0125+3.),bl2=f2(q*.043+17.);dens*=.62+.72*bl;dens+=.16*(bl2-.5);dens*=.84;dens+=.15*smoothstep(.10,.6,g);dens+=.13*(.55-ph)*smoothstep(.02,.4,dens);dens=clamp(dens,0.,1.);
 vec3 hue=c/max(l,.06);hue=mix(vec3(1.),hue,1.08);vec3 P=L2S(paper);vec3 t=P*mix(vec3(1.),clamp(hue*(1.-dens),0.,1.12),clamp(dens*1.7+.10,0.,1.));t=mix(t,P,.10);
 vec4 x=aux(v+w*.10*S/res);float k=clamp(max(x.x*.55,x.y*.34),0.,1.)*(.35+.65*n2(q*.3));t=mix(t,L2S(ink),k*lineA);
 vec2 d=abs(v-.5)*2.;float ed=max(d.x+.05*(f2(q*.02)-.5),d.y+.09*(f2(q*.02+5.)-.5));t=mix(t,P,smoothstep(.93,1.0,ed)*.85);t*=1.+.075*(ph-.55);t=graded(t);o=vec4(finish(t,v),1.);}`,
  // 유화 붓질의 밑칠 (붓 자국은 엔진이 위에 얹음)
  paint: UTIL + `void main(){vec3 c=L2S(film(textureLod(C,v,4.).rgb));o=vec4(graded(c)*.96,1.);}`,
  // 만화책: 굵은 먹선, 망점, 인쇄 잉크
  comic: UTIL + `float dots(vec2 q,float ang,float cell,float a){float s=sin(ang),c=cos(ang);vec2 r=vec2(q.x*c-q.y*s,q.x*s+q.y*c)/cell;vec2 f=fract(r)-.5;float R=sqrt(clamp(a,0.,1.))*.62;return smoothstep(R+.07,R-.07,length(f));}
void main(){vec4 x=aux(v);vec3 c=L2S(min(texture(C,v).rgb,vec3(1.)));c=graded(c);vec2 q=gl_FragCoord.xy;float cell=6.4*S,sh=1.-x.z;vec3 k=c;if(x.w>.5){k=mix(c,vec3(1.),.10);k=mix(k,c*vec3(.45,.62,.86),dots(q,.785,cell,.10+.38*smoothstep(.15,1.,v.y)));}else{vec3 hi=mix(c,vec3(1.,.97,.86),.10);k=hi;float a=smoothstep(.12,.85,sh)*.62;k=mix(k,mix(c*.42,L2S(ink),.25),dots(q,.785,cell,a));k=mix(k,c*.80,dots(q+cell*.5,.785,cell*1.0,.055)*step(sh,.3));}
 float mis=.9*S;vec4 y=aux(v+vec2(mis,-mis)/res);k*=mix(vec3(1.),vec3(.98,.95,.86),.55);k*=.97+.06*n2(q/S*.7);float l=clamp(max(x.x*1.15,x.y),0.,1.);k=mix(k,L2S(ink),smoothstep(.15,.6,l)*lineA);o=vec4(finish(k,v),1.);}`,
  // 1930년대 만화: 흑백 필름, 펜 빗금
  hose: UTIL + `void main(){vec2 q=gl_FragCoord.xy/S;vec2 w=(vec2(n2(q*.03),n2(q*.03+40.))-.5)*1.8;vec4 x=aux(v+w*S/res);vec3 c=L2S(min(texture(C,v).rgb,vec3(1.)));float l=lum(c);l=mix(.70,1.,smoothstep(.04,.62,l))*.98;float dk=smoothstep(.20,.07,lum(c));l=mix(l,.07,dk);if(x.w>.5)l=.93+.05*n2(q*.012);float sh=1.-x.z;float t=smoothstep(.30,.85,sh)*(1.-x.w);
 float h=hatch(gl_FragCoord.xy,.95,5.2*S,1.2)*smoothstep(.15,.6,t)+hatch(gl_FragCoord.xy,-.5,5.6*S,1.2)*smoothstep(.75,1.,t);l=mix(l,l*.42,clamp(h,0.,1.)*.72*(1.-dk));l*=1.-.07*(f2(q*.02)-.4);float g=n2(q*.8)*.6+n2(q*2.)*.4;l+=(g-.5)*.10;float k=clamp(max(x.x,x.y*.72),0.,1.)*(.82+.25*n2(q*.4));l=mix(l,.055,clamp(k,0.,1.)*lineA);
 vec2 d=v-.5;l*=1.-dot(d,d)*.62;float sc=smoothstep(.997,1.,n2(vec2(q.x*1.1+seed*91.,seed*7.)))*step(.5,n2(vec2(q.y*.01,seed)));l=mix(l,.95,sc*.4);vec3 r=mix(vec3(l),vec3(l)*vec3(1.02,1.,.955),.8);o=vec4(finish(r,v),1.);}`,
  // 오려 붙인 색종이: 겹친 종이마다 그림자와 단면
  cut: UTIL + `void main(){vec2 q=gl_FragCoord.xy/S;vec3 c=L2S(min(textureLod(C,v,.4).rgb,vec3(1.)));vec4 g1=texture(G1,v),g2=texture(G2,v);float D=g1.w>0.?g1.w:4e3;float s=0.;for(int i=0;i<22;i++){float f=(float(i)+.5)/22.,a=float(i)*2.4;vec2 off=(vec2(-7.,9.)*(.25+f*1.0)+vec2(cos(a),sin(a))*5.5*sqrt(f))*S/res;float d=textureLod(G1,v+off,0.).w;float id=textureLod(G2,v+off,0.).r;if(d>0.&&d<D*.988&&abs(id-g2.r)>.001)s+=1.-.55*f;}s/=15.;
 float e1=0.,e2=0.;for(int i=1;i<=2;i++){vec2 k=vec2(-1.,1.)*float(i)*.95*S/res;float d=textureLod(G1,v+k,0.).w,i1=textureLod(G2,v+k,0.).r;d=d>0.?d:4e3;if(abs(i1-g2.r)>.001&&d>D*1.01)e1=1.;d=textureLod(G1,v-k,0.).w;i1=textureLod(G2,v-k,0.).r;d=d>0.?d:4e3;if(abs(i1-g2.r)>.001&&d>D*1.01)e2=1.;}
 float id=g2.r*255.;vec2 r=vec2(q.x*cos(id)-q.y*sin(id),q.x*sin(id)+q.y*cos(id));float fb=n2(r*vec2(.16,1.05))*.5+n2(r*vec2(.9,.22)+id)*.3+n2(q*1.7)*.2;float fl=smoothstep(.80,.93,n2(r*vec2(.10,1.6)+id*3.));c=graded(c);c*=1.+.17*(fb-.5);c+=.05*fl;c*=1.-.09*(f2(q*.012+id)-.5);
 c*=1.-.62*clamp(s,0.,1.);c=mix(c,min(vec3(1.),c*1.22+.10),e1*.75);c=mix(c,c*.72,e2*.55*(1.-e1));o=vec4(finish(c,v),1.);}`,
  // 연필 스케치
  sketch: UTIL + `void main(){vec2 q=gl_FragCoord.xy/S,f=gl_FragCoord.xy;vec2 w=(vec2(n2(q*.03+seed),n2(q*.03+40.))-.5)*3.2+(vec2(n2(q*.14),n2(q*.14+9.))-.5)*1.;vec4 x=aux(v+w*S/res),y=aux(v-w*S/res+vec2(1.6,1.2)*S/res);vec3 c=L2S(min(texture(C,v).rgb,vec3(1.)));float l=lum(c)*.55+.45*x.z*lum(c)+.0;if(x.w>.5)l=.90+.09*smoothstep(.35,.7,f2(v*vec2(5.,9.)));float t=(1.-smoothstep(.02,.72,l))*(x.w>.5?.5:1.);
 float gr=n2(q*.95)*.55+n2(q*.45)*.45;float h=hatch(f,.92,4.3*S,1.5)*smoothstep(.16,.5,t)*.5+hatch(f,.72,3.7*S,1.5)*smoothstep(.36,.62,t)*.7+hatch(f,-.55,4.1*S,1.5)*smoothstep(.58,.8,t)*.75+hatch(f,1.62,3.5*S,1.4)*smoothstep(.78,1.,t)*.8;float a=h*(.35+.95*smoothstep(.22,.78,gr))+t*.16*(.4+gr);
 float k=max(max(x.x,y.x*.55),max(x.y*.72,y.y*.32));k*=.52+.62*smoothstep(.2,.75,n2(q*.6)+.2);a=clamp(max(a*.86,k*lineA),0.,1.);vec3 P=L2S(paper)*(1.+.045*(gr-.5));vec3 r=mix(P,L2S(ink),a*.90);r*=1.-.05*(f2(q*.008)-.5);o=vec4(finish(r,v),1.);}`,
  // 선만 남긴 화면: 물체와 배경의 색을 나누고 번지는 빛을 더함
  wire: UTIL + `float E(vec2 u){float a=texture(G0,u).a*255.+.5;return float(int(a)>>6)/3.;}void main(){vec3 c=texture(C,v).rgb;vec3 b=vec3(0.);float w=0.;for(int i=0;i<26;i++){float a=float(i)*2.4,q=sqrt(float(i)+.5)*3.6*S;float k=exp(-float(i)*.10);b+=textureLod(C,v+vec2(cos(a),sin(a))*q/res,1.+q/(7.*S)).rgb*k;w+=k;}b/=w;c=L2S(c*1.5+b*1.6*bloom);c=max(c,L2S(ink)*.0);o=vec4(finish(graded(c),v),1.);}`,
  // 초기 3D: 낮은 해상도, 15비트 색, 점 섞기
  retro: UTIL + `float B(ivec2 p){int x=p.x&3,y=p.y&3;int m[16]=int[16](0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5);return (float(m[y*4+x])+.5)/16.-.5;}void main(){float px=p.x;vec2 g=vec2(floor(px*res.x/res.y),px);vec2 i=floor(v*g);vec2 u=(i+.5)/g;vec3 c=graded(L2S(film(textureLod(C,u,0.).rgb)));c=floor(c*p.y+.5+B(ivec2(i))*1.)/p.y;vec2 f=fract(v*g);c*=1.-.10*smoothstep(.55,1.,f.y);o=vec4(finish(c,v),1.);}`,
};
