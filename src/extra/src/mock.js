// 목업 합성: 흰 디자인·검은 디자인으로 두 번 렌더한 장면과 좌표표를 써서, 사용자의 그림을 실제 빛·주름·반사까지 살려 얹는다.
import { canvas } from './photos.js';
let gl, prog, U, cv, aniso, maxT; const store = new Map();
const VS = `#version 300 es
in vec2 p;void main(){gl_Position=vec4(p,0,1);}`, FS = `#version 300 es
precision highp float;precision highp sampler2D;uniform sampler2D W,K,T,D;uniform vec2 src,outS;uniform vec2 rg;uniform vec3 avg;uniform float flip,tone;out vec4 o;
vec3 L(vec3 c){return mix(c/12.92,pow((c+.055)/1.055,vec3(2.4)),step(.04045,c));}vec3 S(vec3 c){c=clamp(c,0.,1.);return mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));}
vec3 uvAt(ivec2 q){q=clamp(q,ivec2(0),ivec2(src)-1);vec3 c=floor(texelFetch(T,q,0).rgb*255.+.5);float b=c.b;float a=c.r*16.+floor(b/16.),v=c.g*16.+mod(b,16.);return a<.5?vec3(0):vec3(rg.x+(a-1.)/4094.*rg.y,rg.x+(v-1.)/4094.*rg.y,1);}
vec2 df(vec3 c,vec3 a,vec3 b){vec2 x=vec2(1e3),y=vec2(1e3);if(a.z>.5)x=c.xy-a.xy;if(b.z>.5)y=b.xy-c.xy;vec2 r=dot(x,x)<dot(y,y)?x:y;return dot(r,r)>1e3?vec2(0):r;}
void main(){vec2 f=vec2(gl_FragCoord.x,mix(gl_FragCoord.y,outS.y-gl_FragCoord.y,flip)),s=f/outS*src;vec3 w=L(texture(W,s/src).rgb),k=L(texture(K,s/src).rgb);
 vec2 g=s-.5;ivec2 b=ivec2(floor(g));vec2 t=fract(g);ivec2 n=ivec2(floor(s));vec3 c=uvAt(n);vec3 d=avg;
 if(c.z>.5){vec2 a=vec2(0);float q=0.;float lim=.035*rg.y;for(int j=0;j<2;j++)for(int i=0;i<2;i++){vec3 e=uvAt(b+ivec2(i,j));if(e.z>.5&&distance(e.xy,c.xy)<lim){float m=(i==0?1.-t.x:t.x)*(j==0?1.-t.y:t.y);a+=e.xy*m;q+=m;}}
  vec2 uv=q>.001?a/q:c.xy;vec2 dx=df(c,uvAt(n-ivec2(1,0)),uvAt(n+ivec2(1,0))),dy=df(c,uvAt(n-ivec2(0,1)),uvAt(n+ivec2(0,1)));float z=src.x/outS.x;dx=clamp(dx*z,-.03,.03);dy=clamp(dy*z,-.03,.03);
  d=textureGrad(D,vec2(uv.x,1.-uv.y),dx*vec2(1,-1),dy*vec2(1,-1)).rgb;}
 vec3 r=k+max(d-.012,0.)/.888*(w-k);r*=mix(1.,1.06,tone);vec3 z=S(r);z=mix(z,z*z*(3.-2.*z),.16*tone);o=vec4(z,1);}`;
function boot() {
  if (gl !== undefined) return !!gl; cv = document.createElement('canvas'); gl = cv.getContext('webgl2', { preserveDrawingBuffer: true, antialias: false, alpha: false }) || null; if (!gl) return false;
  const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) console.warn(gl.getShaderInfoLog(x)); return x; };
  prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog); if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { gl = null; return false; }
  U = n => gl.getUniformLocation(prog, n); const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); aniso = gl.getExtension('EXT_texture_filter_anisotropic'); maxT = gl.getParameter(gl.MAX_TEXTURE_SIZE);
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); store.forEach(s => s.tex = null); gl = undefined; }); return true;
}
function tex(img, kind) { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, kind === 'data' ? gl.NONE : gl.BROWSER_DEFAULT_WEBGL); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  gl.texImage2D(gl.TEXTURE_2D, 0, kind === 'art' ? gl.SRGB8_ALPHA8 : gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, img); const w = kind === 'art' ? gl.REPEAT : gl.CLAMP_TO_EDGE; gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, w); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, w);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, kind === 'data' ? gl.NEAREST : gl.LINEAR); if (kind === 'art') { gl.generateMipmap(gl.TEXTURE_2D); if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 8); } gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, kind === 'art' ? gl.LINEAR_MIPMAP_LINEAR : kind === 'data' ? gl.NEAREST : gl.LINEAR); return t; }
let DATA = null; export const mockData = () => DATA ??= JSON.parse(document.getElementById('mockData')?.textContent || '{}');
const pic = src => new Promise((y, n) => { const i = new Image(); i.onload = () => y(i); i.onerror = () => n(new Error('목업 이미지를 불러오지 못했어요')); i.src = src; });
export function loadMock(id) { let s = store.get(id); if (!s) { const d = mockData()[id]; if (!d) return Promise.reject(new Error('목업 없음 ' + id)); s = { ready: null, tex: null }; s.wait = Promise.all([pic(d.w), pic(d.k), pic(d.uv)]).then(im => { s.im = im; s.range = d.range; s.w = im[0].naturalWidth; s.h = im[0].naturalHeight; return s; }); s.wait.catch(() => store.delete(id)); store.set(id, s); } return s.wait; }
export const mockReady = id => !!store.get(id)?.im;
export const canMock = () => boot();
// sheet: 디자인을 펼친 종이(캔버스). scale 1 = 1400px, 2 = 2800px
export function renderMock(id, sheet, scale = 1, tone = 1) {
  const s = store.get(id); if (!s?.im) return null; if (!boot()) return null; const w = Math.round(s.w * scale), h = Math.round(s.h * scale);
  if (!s.tex) { for (const [k, v] of store) if (k !== id && v.tex) { v.tex.forEach(t => gl.deleteTexture(t)); v.tex = null; } s.tex = [tex(s.im[0], 'pic'), tex(s.im[1], 'pic'), tex(s.im[2], 'data')]; }
  if (Math.max(sheet.width, sheet.height) > maxT) { const k = maxT / Math.max(sheet.width, sheet.height), c = canvas(Math.floor(sheet.width * k), Math.floor(sheet.height * k)); c.getContext('2d').drawImage(sheet, 0, 0, c.width, c.height); sheet = c; }
  const tiny = canvas(1, 1), tg = tiny.getContext('2d', { willReadFrequently: true }); const m = canvas(24, 24), mg = m.getContext('2d'); mg.imageSmoothingQuality = 'high'; mg.drawImage(sheet, 0, 0, 24, 24); tg.drawImage(m, 0, 0, 1, 1); const a = [...tg.getImageData(0, 0, 1, 1).data].slice(0, 3).map(v => Math.pow(v / 255, 2.2));
  if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } gl.viewport(0, 0, w, h); gl.useProgram(prog); const art = tex(sheet, 'art');
  s.tex.concat(art).forEach((t, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(U(['W', 'K', 'T', 'D'][i]), i); });
  gl.uniform2f(U('src'), s.w, s.h); gl.uniform2f(U('outS'), w, h); gl.uniform2f(U('rg'), s.range[0], s.range[1]); gl.uniform3f(U('avg'), ...a); gl.uniform1f(U('flip'), 1); gl.uniform1f(U('tone'), tone); const l = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.deleteTexture(art); return cv;
}
