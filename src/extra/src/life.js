// 실물 같은 표면: 물체 위치로 잡음을 만들어 색 얼룩·광택 차이·잔굴곡을 더함 (그림 파일 없음, 물체가 돌아도 무늬는 붙어 있음)
const NOISE = `varying vec3 vO;varying mat3 vNm;
float h31(vec3 p){p=fract(p*vec3(.1031,.1103,.0973));p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
float f3(vec3 p){return n3(p)*.53+n3(p*2.03+7.1)*.28+n3(p*4.1+3.7)*.19;}
vec2 w3(vec3 p){vec3 i=floor(p),f=fract(p);float a=9.,k=0.;for(int x=-1;x<2;x++)for(int y=-1;y<2;y++)for(int z=-1;z<2;z++){vec3 b=vec3(x,y,z),q=i+b;vec3 r=b+vec3(h31(q),h31(q+17.),h31(q+31.))*.9-f;float d=dot(r,r);if(d<a){a=d;k=h31(q+5.);}}return vec2(sqrt(a),k);}
`;
// 종류별 [높이, 색·광택]. p는 화면에 보이는 크기 기준 위치(물체 높이가 대략 7), up은 위를 보는 정도
const TYPE = {
  std: [null, 'float a=f3(p*.9+3.),b=f3(p*vec3(5.,2.4,5.));col*=1.+.13*(a-.5)+.05*(b-.5);rg=clamp(rg*(1.+.55*(b-.5)+.35*(a-.5)),.02,1.);'],
  baked: ['return .050*f3(p*2.4)+.016*f3(p*9.)+.005*n3(p*30.);', 'float a=f3(p*1.1),b=f3(p*6.),s=n3(p*36.);float t=clamp(.34+.62*(a-.5)+.42*(b-.5)+.34*up,0.,1.);vec3 mid=col*vec3(.92,1.02,1.22)+vec3(.008),pale=mix(mid,vec3(.70,.45,.20),.55),dark=col*vec3(.36,.27,.24);col=mix(pale,mid,smoothstep(.02,.42,t));col=mix(col,dark,smoothstep(.46,1.02,t)*.8);col*=.92+.16*s;rg=clamp(rg*(.75+.8*b),.2,1.);'],
  dough: ['return .06*f3(p*2.2)+.028*f3(p*8.)-.05*smoothstep(.16,.02,abs(f3(p*1.7+5.)-.5));', 'float a=f3(p*1.8),b=f3(p*9.),s=n3(p*42.);float t=clamp(.42+1.3*(a-.5)+.8*(b-.5),0.,1.);float cr=smoothstep(.16,.02,abs(f3(p*1.7+5.)-.5)*3.);col=mix(mix(col,vec3(.90,.66,.36),.40),col*vec3(.62,.42,.28),smoothstep(.2,1.,t));col*=(.86+.28*s)*(1.-.20*cr);'],
  crumb: ['vec2 a=w3(p*4.6+.6*f3(p*3.)),b=w3(p*10.);return -.034*smoothstep(.44,.08,a.x)*a.y-.012*smoothstep(.42,.08,b.x)*b.y+.006*n3(p*34.);', 'vec2 a=w3(p*4.6+.6*f3(p*3.)),b=w3(p*10.);float o=smoothstep(.44,.10,a.x)*a.y,q=smoothstep(.42,.10,b.x)*b.y;col*=(.93+.14*f3(p*1.3))*(1.-.20*o*vec3(.7,1.,1.5))*(1.-.10*q*vec3(.7,1.,1.4));col*=.96+.08*n3(p*40.);'],
  cloth: ['return .11*f3(p*vec3(.85,1.1,.85))+.030*f3(p*vec3(2.6,3.4,2.6)+9.)+.0055*n3(p*46.);', 'float a=f3(p*.8),s=n3(p*62.),l=n3(p*24.);col*=(.95+.12*a)*(.80+.26*s+.14*l);rg=1.;'],
  terry: ['return .09*f3(p*1.1)+.017*n3(p*15.)+.006*n3(p*30.);', 'float l=n3(p*15.),s=n3(p*30.);col*=(.84+.20*l+.10*s)*(.95+.1*f3(p));rg=1.;'],
  apple: ['return .010*f3(p*3.);', 'float a=atan(p.z,p.x);vec3 q=vec3(cos(a)*7.,p.y*.35,sin(a)*7.);float s=f3(q),b=f3(p*.7+2.);vec2 w=w3(p*4.6);col=mix(col,vec3(.80,.55,.16),smoothstep(.52,.86,s*.62+b*.55)*.72);col*=.80+.42*f3(q*1.9+4.);col=mix(col,vec3(.92,.74,.46),smoothstep(.11,.05,w.x)*step(.4,w.y)*.55);rg*=.8+.5*n3(p*6.);'],
  eggshell: ['return .006*n3(p*22.);', 'vec2 a=w3(p*5.),b=w3(p*13.);col*=.94+.12*f3(p*1.6);col=mix(col,col*vec3(.55,.40,.32),max(smoothstep(.17,.06,a.x)*step(.72,a.y),smoothstep(.2,.1,b.x)*step(.8,b.y)*.8)*.7);rg=.62;'],
  tuber: ['vec2 a=w3(p*2.1);return .10*f3(p*1.5)+.012*f3(p*11.)-.09*smoothstep(.22,.0,a.x)*step(.62,a.y);', 'vec2 a=w3(p*2.1);float b=f3(p*1.3),c=f3(p*12.);col*=(.74+.42*b)*(.86+.28*c);col=mix(col,col*vec3(.52,.42,.34),smoothstep(.24,.04,a.x)*step(.62,a.y)*.8+smoothstep(.6,.8,f3(p*4.+3.))*.45);rg=.86;'],
  shroom: ['return .02*f3(p*2.6)+.004*n3(p*24.);', 'float a=f3(p*2.2),b=f3(p*13.);col=mix(col,col*vec3(.80,.66,.50),smoothstep(.45,.8,a*.8+b*.25)*.75);col*=.94+.12*b;'],
  garlic: ['return .014*n3(vec3(atan(p.z,p.x)*9.,p.y*.5,1.))+.02*f3(p*2.);', 'float a=atan(p.z,p.x),q=n3(vec3(cos(a)*11.,p.y*.35,sin(a)*11.)),r=n3(vec3(cos(a)*27.,p.y*.5,sin(a)*27.));col*=.90+.16*r;col=mix(col,vec3(.52,.30,.42),smoothstep(.62,.9,q)*.42);col*=.95+.1*f3(p*3.);'],
  walnut: ['float a=abs(f3(p*1.25)-.5),b=abs(f3(p*2.7+4.)-.5);return .050*smoothstep(.0,.13,a)+.022*smoothstep(0.,.12,b)+.012*f3(p*9.);', 'float a=abs(f3(p*1.25)-.5),b=abs(f3(p*2.7+4.)-.5),c=f3(p*9.);col*=(.72+.28*smoothstep(0.,.12,a))*(.88+.12*smoothstep(0.,.10,b))*(.80+.40*c);'],
  scale: ['return .02*f3(p*4.)+.008*f3(p*17.);', 'float a=f3(p*1.6),b=f3(p*vec3(9.,3.,9.));col*=(.70+.40*a)*(.74+.52*b);col=mix(col,col*vec3(1.35,1.22,1.05)+.02,smoothstep(.55,.8,f3(p*5.+2.))*.5);'],
  sea: ['return .012*f3(p*7.)+.004*n3(p*30.);', 'float a=f3(p*1.7),b=f3(p*11.);col*=(.86+.20*a)*(.90+.2*b);rg=clamp(rg*(.8+.6*b),.1,1.);'],
  garment: ['return .085*f3(p*vec3(.9,1.3,.9))+.030*f3(p*vec3(3.,4.4,3.)+9.)+.0035*n3(p*34.);', 'float a=f3(p*.7),s=n3(p*46.),t=f3(p*vec3(2.2,3.,2.2)+4.);col*=(.92+.16*a)*(.92+.14*s)*(.95+.10*t);rg=1.;'],
  hair: ['float a=f3(p*vec3(1.2,.5,1.2));vec3 q=vec3(p.x*7.,p.y*1.1,p.z*7.)+a*2.6;return .055*f3(q)+.018*n3(q*3.1);', 'float a=f3(p*vec3(1.2,.5,1.2));vec3 q=vec3(p.x*7.,p.y*1.1,p.z*7.)+a*2.6;float b=f3(q),c=n3(q*3.1);col*=(.55+.62*b)*(.80+.36*c);rg=.62;'],
  fruit: ['return .020*f3(p*1.1)+.0016*n3(p*22.);', 'float a=f3(p*.9),b=f3(p*4.2+5.),s=n3(p*17.+3.);col*=(.86+.22*a)*(.93+.14*b);col=mix(col,col*1.35+.03,smoothstep(.80,.92,s)*.35);rg=clamp(rg*(.75+.6*b),.08,1.);'],
  petal: ['return .010*f3(p*2.6)+.0016*n3(p*24.);', 'float a=f3(p*1.7),b=n3(p*19.);col*=(.90+.18*a)*(.96+.07*b);rg=clamp(rg*(.85+.3*a),.2,1.);'],
  zest: ['float a=n3(p*7.5),b=n3(p*13.+4.);return .035*f3(p*.9)-.016*smoothstep(.52,.86,a)-.006*smoothstep(.5,.9,b);', 'float a=n3(p*7.5),b=f3(p*.9);col*=(.90+.16*b)*(1.-.16*smoothstep(.55,.9,a));rg=clamp(rg*(.8+.5*b),.1,1.);'],
  fuzz: ['return .015*f3(p*1.2)+.004*n3(p*16.)+.002*n3(p*39.);', 'float a=f3(p*1.1),s=n3(p*26.),t=n3(p*9.);col*=(.88+.2*a)*(.86+.24*s)*(.95+.1*t);rg=1.;'],
  water: ['vec3 q=vec3(p.x*.9+p.z*.35,p.y*.4,p.z*1.7-p.x*.2);float w=f3(q*.8);float a=f3(q*1.6+w*1.6),b=1.-abs(n3(q*vec3(3.4,1.,3.9)+a*2.4)*2.-1.),c=1.-abs(n3(q*vec3(9.,1.,11.)+b*1.7)*2.-1.);return .11*a+.034*b*b*(1.-smoothstep(.10,.34,lifeF))+.009*c*c*(1.-smoothstep(.03,.12,lifeF));', 'vec3 q=vec3(p.x*.9+p.z*.35,p.y*.4,p.z*1.7-p.x*.2);float w=f3(q*.8),a=f3(q*1.6+w*1.6),b=1.-abs(n3(q*vec3(3.4,1.,3.9)+a*2.4)*2.-1.);col*=mix(.62,.72+.55*a+.16*b*b,smoothstep(.2,.7,up));col+=vec3(.010,.022,.022)*b*b*smoothstep(.2,.7,up);rg=mix(rg,rg*2.2,smoothstep(.45,.75,f3(p*.55+6.)));rg=mix(.42,rg+.10*smoothstep(.03,.3,lifeF),smoothstep(.2,.7,up));', 'smoothstep(.25,.75,up)'],
  pit: ['return .02*f3(p*1.6);', 'float a=f3(vec3(p.x*2.,p.y*.7,p.z*2.)),b=f3(p*vec3(11.,3.,11.));col*=.74+.34*a+.22*(b-.5);rg=clamp(rg*(.8+.5*b),.1,1.);'],
  flesh: ['return .016*f3(p*6.)+.004*n3(p*30.);', 'float a=f3(p*1.2),b=f3(p*vec3(10.,3.,10.));col*=.92+.16*a+.10*(b-.5);col=mix(col,col*vec3(1.03,.94,.76),smoothstep(.5,.8,f3(p*2.+8.))*.5);rg=clamp(rg*(.7+.7*b),.1,1.);'],
};
export const lifeKey = m => m.userData.life || '';
export function live(s, type) {
  const T = TYPE[type]; if (!T) return;
  s.vertexShader = 'varying vec3 vO;varying mat3 vNm;\n' + s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nvO=position*length(modelMatrix[0].xyz);vNm=normalMatrix;');
  s.fragmentShader = NOISE + (T[0] ? `float lifeF=0.;float lifeH(vec3 p){${T[0]}}\n` : '') + s.fragmentShader.replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
  { vec3 p=vO;vec3 col=diffuseColor.rgb;float rg=roughnessFactor,up=(transpose(vNm)*normal).y/max(1e-5,length(transpose(vNm)*normal));
    ${T[2] ? 'lifeF=length(fwidth(p));' : ''}${T[1]}
    diffuseColor.rgb=clamp(col,0.,1.);roughnessFactor=rg;
    ${T[0] ? 'vec2 e=vec2(max(.012,lifeF),0.);float h=lifeH(p);vec3 g=vNm*(vec3(lifeH(p+e.xyy)-h,lifeH(p+e.yxy)-h,lifeH(p+e.yyx)-h)/e.x)/max(1e-5,length(vNm[0]));normal=normalize(normal-(g-dot(g,normal)*normal)' + (T[2] ? '*(' + T[2] + ')' : '') + ');' : ''}
  }`);
}
