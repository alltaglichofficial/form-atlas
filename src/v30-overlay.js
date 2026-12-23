// v30 이미지 오버레이 16종 (36~51번). build-v12.js가 v24-overlay.js 안에 이어 붙임
// 이름 목록 한 줄: 한국어|영어|설명|영문 검색어|한글 검색어|합성|불투명도
exports.names = `구겨진 종이|Crumpled Paper|손에 쥐었다 편 종이처럼 각진 면마다 음영이 달라져요.|crumpled paper texture overlay|구겨진 종이 질감|source-over|100
커피 자국|Coffee Stain|잔 바닥이 남긴 고리와 튄 방울.|coffee ring stain overlay|커피 얼룩|multiply|92
동판화 선|Engraving Lines|사진의 밝기에 따라 선이 굵어지는 옛 지폐풍 판화.|engraving line halftone effect|동판화 선 효과|source-over|100
리소그래프|Risograph|세 가지 잉크를 거친 알갱이로 겹쳐 찍고 판을 조금 어긋나게 했어요.|risograph print effect grain|리소그래프 인쇄|source-over|100
비디오테이프|VHS Tape|색이 옆으로 번지고 화면 한 줄이 떨리는 옛 비디오.|vhs tape distortion effect|비디오테이프 화면|source-over|100
수채화|Watercolor|물감이 번진 가장자리와 종이 결이 드러나는 수채화.|watercolor painting effect photo|수채화 효과|source-over|100
유화 붓질|Oil Brushwork|사진 색을 붓 자국 하나하나로 다시 칠하고 물감 두께에 빛을 비춰요.|oil painting brush stroke effect|유화 효과|source-over|100
도트 화면|Dot Matrix|사진을 볼록한 동그란 점으로 바꿔요.|dot matrix pixel photo effect|도트 픽셀 효과|source-over|100
눈 내리는 날|Falling Snow|가까운 눈송이는 크고 흐리게, 먼 눈은 작게.|falling snow overlay|눈 내리는 효과|screen|100
불티|Fire Embers|아래에서 날아오르는 불씨와 붉은 기운.|fire embers sparks overlay|불티 불꽃|screen|100
안개|Drifting Fog|아래쪽에 깔려 천천히 흐르는 안개.|fog mist overlay|안개 효과|source-over|100
붓 테두리|Brushed Edge|마른 붓으로 쓸어 바른 듯 양끝이 갈라지는 테두리.|brush stroke photo border|붓 터치 테두리|source-over|100
셀로판 색종이|Cellophane Sheets|겹치는 곳마다 색이 진해지는 투명 색종이.|colored cellophane gel overlay|셀로판지 색|source-over|100
연필 스케치|Pencil Sketch|어두운 곳일수록 빗금을 겹쳐 그은 연필 그림.|pencil sketch crosshatch effect|연필 스케치|source-over|100
금 간 유리|Shattered Glass|한 점에서 퍼진 금과 조각마다 어긋난 사진.|broken glass crack overlay|깨진 유리|source-over|100
빗줄기|Rain Streaks|비스듬히 긋는 빗줄기와 옅은 물안개.|rain streaks overlay|비 내리는 효과|screen|100`
exports.specs = [
[['구김',0,200,100],['크기',40,250,100],['밝은 면',0,200,100]],
[['고리 수',0,8,3,'개'],['크기',40,250,100],['진하기',0,150,100],['튄 방울',0,100,45]],
[['선 간격',4,24,7,''],['기울기',-90,90,-28,'°'],['대비',40,200,115],['사진 색',0,100,0]],
[['알갱이',8,60,17,''],['판 어긋남',0,300,100],['색상 회전',-180,180,0,'°']],
[['색 번짐',0,250,100],['떨리는 줄',0,200,100],['주사선',0,100,55],['잡티',0,200,100]],
[['여백',0,160,46,''],['번짐',0,250,100],['종이 결',0,200,100]],
[['붓 크기',14,120,36,''],['물감 두께',0,250,100],['방향 변화',0,200,100]],
[['점 크기',6,60,16,''],['둥글기',0,100,100],['볼록함',0,200,100]],
[['눈의 양',0,100,46],['크기',40,250,100],['바람',-70,70,18,'°']],
[['불티 양',0,100,50],['크기',40,250,100],['붉은 기운',0,200,100]],
[['짙기',0,150,90],['높이',0,120,62],['크기',40,250,100]],
[['여백',0,160,40,''],['갈라짐',0,250,100],['마른 결',0,200,100]],
[['장 수',1,6,4,'장'],['크기',40,180,100],['진하기',0,130,88],['색상 회전',-180,180,0,'°']],
[['선 간격',3,16,5.5,''],['진하기',30,200,115],['윤곽',0,250,110],['사진 색',0,100,0]],
[['금 개수',7,40,17,'개'],['가로 위치',0,100,60],['세로 위치',0,100,42],['어긋남',0,300,100]],
[['비의 양',0,100,50],['길이',40,250,100],['기울기',-60,60,14,'°'],['물안개',0,200,100]],
]
const M = 'source-over'
exports.list = {
36:[M,100,[100,100,100],[],'invite'], 37:['multiply',96,[3,100,100,45],[],'sunday'], 38:[M,100,[7,-28,125,0],[],'perfume'], 39:[M,100,[17,100,0],[],'shapes'],
40:[M,100,[100,100,55,100],[],'night'], 41:[M,100,[46,100,100],[],'tulip'], 42:[M,100,[36,100,100],[],'citrus'], 43:[M,100,[16,100,100],[],'pool'],
44:['screen',100,[46,100,18],[],'dusk'], 45:['screen',100,[50,100,100],[],'dusk'], 46:[M,100,[90,62,100],[],'dusk'], 47:[M,100,[40,100,100],[],'coast'],
48:[M,100,[4,100,88,0],[],'wall'], 49:[M,100,[5.5,115,110,0],[],'coffee'], 50:[M,100,[17,60,42,100],[],'pool'], 51:['screen',100,[50,100,14,100],[],'night'],
}
exports.quick = {
36:[['살짝',{0:45}],['기본',{}],['잘게',{1:190}]],
37:[['고리 하나',{0:1,3:15}],['기본',{}],['엎지름',{0:6,3:95,2:130}]],
38:[['고운 선',{0:5.5}],['기본',{}],['굵은 선',{0:15}],['사진 색',{3:100}]],
39:[['고운 알갱이',{0:10,1:50}],['기본',{}],['거칠게',{0:34,1:200}]],
40:[['은은하게',{0:50,1:30,3:40}],['기본',{}],['심하게',{0:200,1:190,3:200}]],
42:[['잔붓',{0:22}],['기본',{}],['큰 붓',{0:80,1:140}]],
43:[['작은 점',{0:9}],['기본',{}],['네모 픽셀',{0:26,1:0,2:40}]],
44:[['첫눈',{0:20}],['기본',{}],['눈보라',{0:92,2:58}]],
46:[['옅게',{0:50}],['기본',{}],['짙게',{0:135,1:95}]],
48:[['두 장',{0:2}],['기본',{}],['여섯 장',{0:6,1:75}]],
49:[['고운 심',{0:4}],['기본',{}],['색연필',{3:100,1:140}]],
50:[['살짝 금',{0:9,3:40}],['기본',{}],['산산조각',{0:34,3:220}]],
51:[['보슬비',{0:26,1:60}],['기본',{}],['소나기',{0:95,1:190}]],
}
const PAPER = 'vec3(.965,.945,.90)'
const PIXL = `vec3 one(vec2 c,float r){return textureLod(uBase,(clamp(toPx(c),vec2(.5),uRes-.5)-uReg.xy)/uReg.zw,max(0.,log2(max(1.,r*uK)))).rgb;}\n`
exports.shaders = {
36: ['', `float tl(vec2 q,float s){vec2 k=q+(q.x+q.y)*.36602540378,i=floor(k),f=k-i;float a=h3(i,s).x,d=h3(i+1.,s).x;return f.x>f.y?a+(h3(i+vec2(1,0),s).x-a)*(f.x-f.y)+(d-a)*f.y:a+(h3(i+vec2(0,1),s).x-a)*(f.y-f.x)+(d-a)*f.x;}
float ph(vec2 q){vec2 w=vec2(fbm(q*.7,2.,3),fbm(q*.7+6.,3.,3));q+=w*.55;float h=tl(rot(.3)*q,1.)*1.+tl(rot(1.2)*q*1.7+3.,4.)*.62+tl(rot(2.1)*q*3.3+7.,5.)*.30+tl(rot(.8)*q*6.7+11.,6.)*.12;h+=.32*exp(-abs(gn(q*.55+w*.6,8.))*9.)+.16*exp(-abs(gn(q*1.2+4.,9.))*8.);return h;}
vec4 fx(vec2 P){float z=v[1]/100.,am=v[0]/100.,s=150./z,e=max(1.3,aa*.8);vec2 q=(P-uWH*.5)/s;float d=e/s;vec2 g=vec2(ph(q+vec2(d,0))-ph(q-vec2(d,0)),ph(q+vec2(0,d))-ph(q-vec2(0,d)))/(2.*d)*am;
 float a=dot(g,normalize(vec2(-.6,-.8))),n=gn(P/1.6,9.)*.5+gn(P/4.,8.)*.5;float S=.36*ss(0.,2.3,-a)+.05*ss(0.,.7,-a)+.02+.022*n;vec3 L=vec3(1.,.985,.95)*(.30*ss(0.,2.2,a)+.07*ss(0.,.6,a))*v[2]/100.;
 return lay(has()?img(P+g*1.2)*vec3(.955,.94,.91):vec3(0),S,L);}`],37: ['', `vec4 fx(vec2 P){float A=0.;for(int k=0;k<8;k++){float f=float(k);if(f>=v[0])break;vec3 h=h3(vec2(f,3.),1.),m=h3(vec2(f,5.),2.);vec2 c=(vec2(.08)+h.xy*.84)*uWH;c=mix(c,vec2(.70,.30)*uWH,f<.5?1.:0.);float R=(96.+52.*h.z)*v[1]/100.;vec2 d=P-c,u=normalize(d+1e-4);
  float r=length(d)+R*.035*gn(u*1.7,f+4.)+R*.010*gn(u*9.,f+7.),gap=ss(-.42,.18,gn(u*1.3+f,f+20.)+.08);
  float e=r-R,w=1.+1.6*vn(u*3.+9.,f);A+=(.95*exp(-sq(e/(w*1.25)))+.34*exp(-sq((e+5.)/6.))+.20*exp(-sq((e+R*.075)/1.6)))*gap*(.65+.5*fbm(P/26.,f+2.,3)+.25);
  A+=(.07+.13*sat(fbm(P/70.,f+11.,3)))*ss(2.,-3.,e)*m.x;
  vec2 q=c+rot(m.y*6.28)*vec2(R*1.02,0);float t=length((P-q)*vec2(1.,.8))-R*.05*m.z;A+=.5*ss(1.2,-1.2,t)*step(.4,m.z);}
 float z=v[1]/100.;for(int k=0;k<3;k++){float s=(k==0?92.:k==1?44.:19.)*z;vec4 o=vor(P/s,float(k)+30.,.9);vec3 h=h3(o.zw,float(k)+41.);float r=.05+.17*h.y*h.y;float cl=ss(-.1,.5,gn(o.zw*s/310.,51.)+(v[3]-55.)/110.);float on=step(h.x,cl*v[3]/100.*.9);float d=(o.x-r)*s;A+=on*(.42*ss(aa,-aa,d)+.40*exp(-sq((d+1.2)/1.3)));}
 A=sat(A)*v[2]/100.;return paint(mix(vec3(.70,.43,.20),vec3(.34,.165,.06),sat(A*1.05)),A*.95);}`],
38: ['', `float ln(vec2 P,float an,float g,float k,float s){vec2 q=rot(-an*PI/180.)*(P-uWH*.5);float u=(q.y+7.*sin(q.x/95.+s)+3.*gn(q/70.,s))/g,d=abs(fract(u)-.5),w=k*.52,e=max(aa*.8,.35)/g;return ss(e,-e,d-w);}
vec4 fx(vec2 P){float g=v[0];vec3 C=has()?imgB(P,g*.40):vec3(.55);float l=sat((lum(sqrt(C))-.5)*1.45*v[2]/100.+.46);
 float a=ln(P,v[1],g,sat(.97-l)*1.02*ss(.96,.86,l),1.),b=ln(P,v[1]+62.,g,sat(.52-l)*1.45,2.),c=ln(P,v[1]-64.,g*.9,sat(.20-l)*2.,3.);float ed=has()?ss(.05,.28,abs(lum(sqrt(imgB(P,1.2)))-lum(sqrt(imgB(P,5.))))):0.;float k=max(max(a,ed*.9),max(b,c));k*=.93+.07*gn(P/1.5,6.);
 vec3 ink=mix(vec3(.095,.15,.145),C*C*.62,v[3]/100.),pa=${PAPER}*(1.+.016*gn(P/2.2,7.)+.02*fbm(P/60.,8.,3));return has()?vec4(sat3(mix(pa,ink,k)),1):paint(ink,k);}`],
39: ['', `float gr(vec2 P,float s,float z){vec2 q=P/z;return (vn(q,s)*.55+h3(q*1.7,s+3.).x*.45);}
vec4 fx(vec2 P){float z=max(aa*1.2,v[0]*.075),o=v[1]/100.*2.6;vec3 A=has()?img(P+vec2(o,-o*.6)):vec3(.5),B=has()?img(P+vec2(-o,o*.4)):vec3(.5),D=has()?img(P+vec2(o*.2,o)):vec3(.5);
 float uneven=.94+.10*fbm(P/140.,5.,3);vec3 k=vec3(1.-A.r,1.-B.g,1.-D.b);k=pow(sat3((k-.08)*1.16),vec3(1.05,1.1,1.2))*uneven;
 k.x=ss(-.26,.26,k.x*1.16-gr(P,1.,z)-.03);k.y=ss(-.26,.26,k.y*1.12-gr(P,2.,z)-.04);k.z=ss(-.26,.26,k.z*1.05-gr(P,3.,z)-.04);
 float h=v[2]*PI/180.;vec3 pa=${PAPER}*(1.+.02*gn(P/3.,8.)),c=pa*mix(vec3(1),hue(vec3(.05,.42,.44),h),k.x*.94)*mix(vec3(1),hue(vec3(.93,.27,.22),h),k.y*.92)*mix(vec3(1),hue(vec3(1.,.79,.20),h),k.z*.90);
 if(has())return vec4(sat3(c),1);return paint(vec3(.97,.94,.88),ss(.60,.86,gr(P,1.,z))*.6);}`],
40: ['', `vec4 fx(vec2 P){float y=floor(P.y/2.1),bn=uWH.y*(.64+.10*gn(vec2(1.7,3.3),uSeed*.01)),b=exp(-sq((P.y-bn)/(uWH.y*.030)))*v[1]/100.,hs=ss(uWH.y-26.,uWH.y-22.,P.y)*step(.01,v[1]);
 float of=1.3*gn(vec2(y*.31,1.),2.)+3.2*gn(vec2(P.y/210.,4.),3.);of+=b*(34.*(vn(vec2(y*.7,7.),4.)-.35))+hs*(30.+30.*vn(vec2(y,9.),5.)+(P.y-uWH.y+26.)*2.);
 float c=v[0]/100.;vec2 Q=P+vec2(of,0);vec3 Y=has()?imgB(Q,1.7):vec3(0),K=has()?imgB(Q+vec2(7.*c,1.),1.+7.*c):vec3(0),K2=has()?imgB(Q-vec2(5.*c,1.),1.+6.*c):vec3(0);
 float l=lum(Y),sh=has()?lum(Y)-lum(imgB(Q-vec2(3.5,0),2.4)):0.;vec3 cc=vec3(K.r-lum(K),K.g*.5+K2.g*.5-lum(mix(K,K2,.5)),K2.b-lum(K2));vec3 r=vec3(l*.94+.045+sh*.55)+cc*1.22;r=pow(sat3(r),vec3(.94,1.,.95));
 float nz=v[3]/100.,n=h3(vec2(floor(P.x/2.4),y),6.).x-.5;r+=n*.085*nz;vec3 h=h3(vec2(floor(P.x/54.+y*.37),y),8.);float dr=step(1.-.0035*nz-(b*.16+hs*.22),h.x)*ss(1.,0.,fract(P.x/54.+y*.37)*(1.+2.*h.y));
 r+=vec3(.85,.88,.9)*dr*.85+b*.05;r*=1.-v[2]/100.*.24*(.5+.5*cos(P.y*2.*PI/4.2))*ss(3.,1.,aa*2.);r*=1.-.25*pow(length((P-uWH*.5)/uWH*1.3),3.);
 if(has())return vec4(sat3(r),1);return paint(vec3(.9),dr*.8+abs(n)*.10*nz);}`],
41: ['', `vec4 fx(vec2 P){float w=v[1]/100.;vec2 d=vec2(fbm(P/46.,1.,4),fbm(P/46.,2.,4))*17.*w+vec2(gn(P/9.,3.),gn(P/9.,4.))*2.*w;vec3 A=has()?imgB(P+d,3.2*w):vec3(.6),B=has()?imgB(P+d,15.*w+1.):vec3(.6);
 float n=fbm(P/4.2,5.,3)*.8+gn(P/1.8,6.)*.35,pg=v[2]/100.,pool=fbm(P/120.,7.,4);float e=sat((lum(B)-lum(A))*2.6);vec3 C=mix(A,B,.32);float m=mx(C);C=mix(vec3(lum(C)),C,1.22);C=mix(C,vec3(.985,.965,.925),.12+.30*ss(.0,.5,pool)*(1.-lum(C)*.4));
 C*=1.-e*.42;C*=1.-sat(n)*.30*pg*(1.-lum(C)*.75);C+=sat(-n)*.10*pg;
 vec2 b=min(P,uWH-P);float ed=min(b.x,b.y)-v[0]+30.*fbm(P/95.,8.,4)*step(.5,v[0])+5.*gn(P/12.,9.)*step(.5,v[0]),k=v[0]<.5?1.:ss(-.7,1.4,ed);C*=1.-.34*exp(-sq((ed-2.2)/2.6))*k*step(.5,v[0]);
 vec3 pa=vec3(.985,.97,.935)*(1.-.045*n*pg);float sp=ss(.55,.62,vn(P/7.,12.)*.4+vn(P/33.,13.)*.75)*ss(-60.,-6.,ed)*ss(4.,-6.,ed)*.35;pa=mix(pa,C*.6+.4,sp);if(has())return vec4(sat3(mix(pa,C,k)),1);return paint(vec3(.985,.97,.935),1.-k);}`],
42: ['', PIXL + `vec4 fx(vec2 P){vec3 C=has()?one(P,v[0]*.7):vec3(0);float H=0.,ed=0.;vec2 G=vec2(0);for(int l=0;l<4;l++){float s=v[0]*(l==0?1.5:l==1?1.:l==2?.68:.46);vec2 q=P/s;vec2 i0=floor(q);float best=-1.;vec3 cb=vec3(0);float hb=0.,eb=0.;vec2 gb=vec2(0);
  for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 i=i0+vec2(x,y);vec3 h=h3(i,float(l)*7.+1.),m=h3(i,float(l)*7.+3.);if(l>1&&h.z<.30)continue;vec2 c=(i+.5+(h.xy-.5)*.9)*s;float a=(gn(c/260.,30.)*3.4+gn(c/90.,31.)*.9)*v[2]/100.+(m.x-.5)*.6+.5;vec2 d=rot(-a)*(P-c)/s;float wv=gn(vec2(d.x*1.6,m.y*40.),33.)*.07;d.y+=wv;
   float br=gn(vec2(d.y*30.,d.x*1.1+m.y*50.),34.),en=.80+.16*br,W=.33+.03*gn(vec2(d.x*5.,m.z*30.),35.);float k=min((en-abs(d.x)),(W-abs(d.y))*1.6)*s;if(k<0.||h.z<best)continue;best=h.z;vec3 cc=has()?one(c,s*.30):vec3(.5);cb=cc*(1.+(m.z-.5)*.17+br*.09)+(m-.5)*.03;hb=br;eb=exp(-k/(1.2+s*.022));vec2 n=vec2(0,1)*(cos(d.y*30.*.9+m.y*9.)*.35*br+sign(d.y)*eb*.95);gb=rot(a)*n;}
  if(best>=0.){C=cb;H=hb;ed=eb;G=gb;}}
 float a=dot(G,normalize(vec2(-.5,-.85)))*v[1]/100.;float S=.34*sat(a*-1.)+.03;vec3 L=vec3(1.,.97,.92)*(.24*sat(a)+.10*pow(sat(a),4.));return lay(C,S*step(.01,v[1]),L);}`],
43: ['', PIXL + `vec4 fx(vec2 P){float s=v[0];vec2 o=mod(uWH*.5,s),q=(P-o)/s,i=floor(q),f=(fract(q)-.5)*2.;vec3 C=has()?one((i+.5)*s+o,s*.5):vec3(.6);float r=v[1]/100.,R=mix(.10,.88,r),B=.90;vec2 d=abs(f)-B+R;float D=length(max(d,0.))+min(max(d.x,d.y),0.)-R,e=aa*2./s;float k=ss(e,-e,D);
 vec2 g=f*ss(-.55,.0,D);float b=v[2]/100.,a=dot(g,normalize(vec2(-.6,-.8)));C=pow(C,vec3(.95))*1.06;float S=.34*b*sat(-a)*ss(-.6,0.,D);float sp=exp(-dot(f-vec2(-.34,-.38),f-vec2(-.34,-.38))/.045)*b*.42;
 vec3 bg=vec3(.075,.085,.085)+.05*exp(-sq((D)/.10));if(has()){vec3 c=C*(1.-S)+(1.-C)*(sp+.16*b*sat(a)*ss(-.5,0.,D));return vec4(sat3(mix(bg*(.7+.6*lum(C)),c,k)),1);}return over(paint(vec3(.075,.085,.085),1.-k),lay(vec3(0),S*k,vec3(sp*k)));}`],
44: ['', `vec4 fx(vec2 P){float L=0.,dn=v[0]/100.,z=v[1]/100.,wa=v[2]*PI/180.;for(int k=0;k<8;k++){float f=float(k)/7.,sc=mix(15.,175.,f*f)*z;vec2 q=rot(wa)*(P+vec2(28.*gn(P/300.,float(k)),0))/sc+float(k)*13.7,i=floor(q),u=q-i;vec3 h=h3(i,float(k)+2.),m=h3(i,float(k)+20.);if(h.z>dn*1.25*mix(1.,.42,f))continue;
  float r=mix(.05,.13,m.x)*mix(1.,.85,f),so=mix(.035,.09,f)*(.6+.8*m.y);vec2 d=u-.5-(h.xy-.5)*.5;d=rot(m.z*6.)*d;d.x*=1.+.35*m.y;d.y*=mix(1.,.72,ss(20.,60.,abs(v[2])));float t=length(d)*(1.+.10*gn(d*14./r*.12,float(k)));L+=ss(r+so,max(0.,r-so*.9),t)*mix(.95,.42,f)*(.55+.45*m.y);}
 L+=.07*dn*ss(.0,1.,fbm(P/260.,4.,3)+.4);return lit(vec3(.96,.985,1.)*L*1.35);}`],
45: ['', `vec4 fx(vec2 P){vec3 L=vec3(0);float dn=v[0]/100.,z=v[1]/100.,y=P.y/uWH.y;for(int k=0;k<7;k++){float f=float(k)/6.,sc=mix(26.,190.,f*f)*z;vec2 w=P+vec2(34.*gn(P/150.+float(k),3.)+60.*gn(vec2(P.y/330.,float(k)),5.),0);vec2 q=rot(-.18)*w/vec2(sc,sc*1.5)+float(k)*9.1,i=floor(q),u=q-i;vec3 h=h3(i,float(k)+2.),m=h3(i,float(k)+20.);float den=dn*(.18+1.15*pow(y,1.6))*mix(1.,.45,f);if(h.z>den)continue;
  vec2 d=(u-.5-(h.xy-.5)*.55)*vec2(1.,1.5);d=rot((m.x-.5)*1.3)*d;float r=mix(.026,.070,m.x);d.x+=.5*d.y*d.y*8.*(m.z-.5);float t=length(d*vec2(1.,mix(.28,.8,m.y))),so=mix(.6,2.0,f);float c=exp(-sq(t/(r*so))),gl=exp(-t/(r*3.6))*.22;float hot=m.y*(1.-.35*f);vec3 cl=mix(vec3(1.,.26,.05),vec3(1.,.74,.32),hot);L+=(cl*(c*2.6+gl*1.6)+vec3(1.,.9,.7)*c*c*hot*1.8)*mix(1.,.55,f);}
 float n=fbm(P/vec2(260.,190.)+vec2(0,2.),6.,4);L+=vec3(.95,.26,.07)*v[2]/100.*(.55*pow(sat(y*1.12-.08),2.4)*(1.+1.1*n)+.05*sat(n)*y);return lit(L);}`],
46: ['', `vec4 fx(vec2 P){float z=v[2]/100.;vec2 q=P/vec2(420.,210.)*1./z;vec2 w=vec2(fbm(q*.8,2.,4),fbm(q*.8+5.,3.,4));float n=fbm(q+w*.9,1.,6),m=fbm(q*2.1+w*1.4+9.,4.,5),h=1.-v[1]/100.;float y=P.y/uWH.y;float g=ss(h-.26,h+.44,y+.26*n+.07*m);float a=g*(.60+.62*n+.26*m)+.10*ss(.1,.6,n+m*.3)*ss(h-.6,h,y);a=sat(a*v[0]/100.*1.18);a=1.-exp(-a*1.7);
 vec3 c=mix(vec3(.80,.835,.84),vec3(.965,.965,.95),sat(.5+n*.9+m*.4));vec4 o=paint(c,a*.93);return has()?over(vec4(mix(img(P),imgB(P,5.),a),1),o):o;}`],
47: ['', `vec4 fx(vec2 P){float m=v[0],s=v[1]/100.,dr=v[2]/100.;float yl=P.y+5.*gn(vec2(P.x/170.,1.),3.);float b1=vn(vec2(yl/3.1,1.),4.),b2=vn(vec2(yl/9.,2.),5.),b3=gn(vec2(yl/62.,3.),6.),c1=vn(vec2(yl/3.1,8.),14.),c2=vn(vec2(yl/9.,8.),15.),c3=gn(vec2(yl/62.,9.),16.);
 float l=P.x-m*.55-s*(95.*b1*b1*b2+34.*b3+16.),r=(uWH.x-P.x)-m*.55-s*(150.*c1*c2+44.*c3+16.);float t=P.y-m-6.*gn(vec2(P.x/120.,2.),7.)-1.6*gn(vec2(P.x/9.,2.),8.),b=(uWH.y-P.y)-m-7.*gn(vec2(P.x/140.,5.),9.)-1.8*gn(vec2(P.x/8.,5.),10.);
 float e=min(min(l,r)*.9,min(t,b)),k=ss(-1.,1.2,e);float st=vn(vec2(P.x/240.,yl/1.9),11.)*.62+vn(vec2(P.x/60.,yl/1.1),12.)*.38,near=max(ss(230.*s+1.,0.,r),ss(90.*s+1.,0.,l)*.75);float band=sin(P.y/uWH.y*PI*4.+.8*gn(vec2(P.x/300.,1.),2.));near=max(near,.34*ss(.93,1.,abs(band))*(1.-P.x/uWH.x*.2));
 float gapk=ss(.70-.36*near,.60-.36*near,st-.10*(1.-dr))*1.;k*=mix(1.,gapk,ss(.0,.25,near)*sat(dr));vec3 pa=${PAPER}*(1.+.015*gn(P/2.,7.)+.02*fbm(P/50.,8.,3));
 if(has()){vec3 C=img(P)*(1.+.07*dr*(vn(vec2(P.x/300.,yl/1.6),13.)-.5));return vec4(sat3(mix(pa,C,k)),1);}return paint(${PAPER},1.-k);}`],
48: ['', `vec4 fx(vec2 P){vec3 T=vec3(1),L=vec3(0);float S=0.;vec3 cs[6]=vec3[6](vec3(.93,.30,.17),vec3(.98,.76,.18),vec3(.10,.50,.47),vec3(.88,.42,.46),vec3(.30,.55,.72),vec3(.62,.70,.24));for(int k=0;k<6;k++){float f=float(k);if(f>=v[0])break;vec3 h=h3(vec2(f,2.),1.),m=h3(vec2(f,4.),2.);vec2 c=vec2(.5)+vec2(cos(f*2.4+.6),sin(f*2.4+.6))*vec2(.25,.22)+(h.xy-.5)*.12;c*=uWH;float a=(h.z-.5)*1.5+f*.4;vec2 d=rot(-a)*(P-c),r=vec2(.27+.10*m.x,.21+.08*m.y)*uWH.y*1.25*v[1]/100.;d+=1.6*vec2(gn(d.yx/80.,f),gn(d/80.,f+3.));
  vec2 q=abs(d)-r;float D=max(q.x,q.y),K=ss(aa,-aa,D);vec3 cl=hue(cs[k],v[3]*PI/180.);cl=mix(vec3(1),sat3(cl),v[2]/100.);vec2 g=vec2(gn(d/95.+f*3.,f+5.),gn(d/95.+f*3.+4.,f+6.));float cr=exp(-abs(gn(rot(.5+f)*d/vec2(230.,40.),f+7.))*16.);T*=mix(vec3(1),cl*(1.-.10*sat(g.x)),K);L+=K*vec3(1.,.98,.95)*(.045*sat(g.y*1.6)+.10*cr*ss(.0,.5,g.x+.2)+.42*exp(-sq((D+1.1)/.9))*ss(-.2,.6,dot(sign(d)*step(q.yx,q),vec2(-.6,-.8))));S=max(S,(1.-K)*.20*exp(-max(D,0.)/7.)*ss(-.6,.8,dot(normalize(d),rot(-a)*vec2(.5,.85))));}
 if(has())return lay(img(P)*T,S,L);float a=1.-min(T.r,min(T.g,T.b));vec3 c=(T-(1.-a))/max(a,.001);vec4 o=paint(c,a*.86);return over(o,vec4(L,mx(L)));}`],
49: ['', `float ha(vec2 P,float an,float g,float s){vec2 q=rot(-an)*P;q.y+=2.2*gn(q/vec2(130.,40.),s);float u=q.y/g,i=floor(u);vec3 h=h3(vec2(i,s),s+2.);float d=abs(u-i-.5-(h.x-.5)*.35);float pr=.62+.38*gn(vec2(q.x/85.+h.y*40.,i),s+4.)+.2*h.z;return ss(.44,.10,d)*pr;}
vec4 fx(vec2 P){float g=max(v[0],aa*2.5);vec3 C=has()?imgB(P,g*.35):vec3(.5);float l=pow(sat(lum(sqrt(C))*1.12-.06),1.1),tooth=vn(P/1.25,9.)*.6+vn(P/3.1,10.)*.4,E=0.;if(has()){float o=1.5;vec2 G=vec2(lum(sqrt(imgB(P+vec2(o,0),1.4)))-lum(sqrt(imgB(P-vec2(o,0),1.4))),lum(sqrt(imgB(P+vec2(0,o),1.4)))-lum(sqrt(imgB(P-vec2(0,o),1.4))));E=ss(.05,.34,length(G))*v[2]/100.;}
 float k=0.;k+=ha(P,.72,g,1.)*ss(.90,.42,l)*.62;k+=ha(P,.38,g*.95,2.)*ss(.62,.22,l)*.62;k+=ha(P,-.62,g*1.05,3.)*ss(.42,.08,l)*.62;k+=ss(.95,.0,l)*.16;k*=v[1]/100.;k=max(k,E*(.8+.3*gn(P/14.,5.)));k*=ss(.05,.62,1.12-tooth*.85);k=1.-exp(-k*1.35);
 vec3 ink=mix(vec3(.15,.155,.16),pow(C,vec3(1.35))*.86,v[3]/100.),pa=vec3(.968,.952,.918)*(1.-.035*(tooth-.5));return has()?vec4(sat3(mix(pa,ink,sat(k))),1):paint(ink,sat(k));}`],
50: ['', `vec4 fx(vec2 P){vec2 c=vec2(v[1],v[2])/100.*uWH,d=P-c;d+=vec2(gn(P/60.,1.),gn(P/60.,2.))*5.*ss(0.,120.,length(d));float r=max(length(d),.5),N=max(7.,floor(v[0])),a=atan(d.y,d.x)/(2.*PI)*N+N;vec2 q=vec2(a,log(r/9.)*2.15),i0=floor(q),f=q-i0;float A=9.,B=9.;vec2 id=vec2(0),ra=vec2(0),rb=vec2(0);
 for(int y=-1;y<2;y++)for(int x=-2;x<3;x++){vec2 g=vec2(x,y),i=i0+g;i.x=mod(i.x,N);vec2 p=g+.5+(h3(i,3.).xy-.5)*vec2(.62,.95)-f;float e=dot(p*vec2(1.,.62),p*vec2(1.,.62));if(e<A){B=A;rb=ra;A=e;ra=p;id=i;}else if(e<B){B=e;rb=p;}}
 vec2 mv=vec2(1.,.62);float ds=dot((ra+rb)*.5*mv,normalize((rb-ra)*mv)),w=abs(ds)*r*2.*PI/N;vec3 h=h3(id,5.),m=h3(id,6.);float am=v[3]/100.*(.35+.65*exp(-r/420.));vec2 of=(h.xy-.5)*40.*am;vec2 tl=(m.xy-.5)*2.;float th=.55+.75*vn(P/40.,8.);
 float ck=exp(-sq(w/(.75*th))),hl=exp(-sq((w-2.1*th)/(.8*th))),far=ss(1100.,260.,r+160.*gn(vec2(a*.7,1.),4.));float cr=ss(17.,5.,r+7.*gn(d/5.,7.))+.55*ss(46.,8.,r+22.*gn(d/7.,9.))*step(.55,vn(d/2.6,10.));
 float tone=dot(tl,vec2(-.6,-.8)),S=.20*sat(-tone)*am+.30*exp(-sq(w/(3.2*th)))*far;vec3 L=vec3(.94,.985,.98)*(ck*.72*far*(.35+.65*vn(P/55.+3.,18.))+hl*.40*far*sat(tone+.5)+.12*sat(tone)*am+.10*am*sat(fbm(P/vec2(260.,60.)+h.xy*9.,11.,3))+cr*.85*(.55+.6*vn(d/2.2,12.)));
 return lay(has()?img(P+of*far):vec3(0),S,L);}`],
51: ['', `vec4 fx(vec2 P){float L=0.,dn=v[0]/100.,z=v[1]/100.;vec2 p=rot(-v[2]*PI/180.)*(P-uWH*.5);for(int k=0;k<9;k++){float f=float(k)/8.,wx=mix(4.5,34.,f*f),ly=mix(70.,330.,f)*z;vec2 q=vec2(p.x/wx+float(k)*7.3,0);float ix=floor(q.x);float sh=h1(ix,float(k)+3.);q.y=p.y/ly+sh*19.;vec2 i=vec2(ix,floor(q.y));vec3 h=h3(i,float(k)+6.),m=h3(i,float(k)+16.);if(h.z>dn*mix(.62,.26,f)*.8)continue;
  float x=(fract(q.x)-.5-(h.x-.5)*.5)*wx,y=fract(q.y),wd=mix(.40,1.9,f)*(.7+.6*m.x)+aa*.3;float ta=ss(0.,.35+.3*m.y,y)*ss(1.,.93,y);L+=exp(-sq(x/wd))*ta*mix(.62,.34,f)*(.45+.7*m.z);}
 float n=fbm(p/vec2(300.,520.),4.,4)+.3*fbm(p/vec2(40.,500.),5.,3);L+=v[3]/100.*(.10+.18*n+.07*P.y/uWH.y);return lit(vec3(.90,.955,.975)*L*1.05);}`],
}
