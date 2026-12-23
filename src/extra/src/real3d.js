// 실제 사진 같은 빛: 여러 방향에서 가려진 정도(그늘)를 재고, 넓은 조명처럼 자리를 조금씩 옮겨 찍은 장면을 겹쳐 평균 냄
import * as THREE from 'three';
import { live, lifeKey } from './life.js';
const { max, min, PI, sqrt, sin, cos } = Math, UP = new THREE.Vector3(0, 1, 0), GOLD = PI * (3 - sqrt(5));
export const U = { tAO: { value: null }, aoRes: { value: new THREE.Vector2(1, 1) }, aoOn: { value: 0 }, back: { value: new THREE.Color(.8, .78, .74) }, keyDir: { value: new THREE.Vector3(0, 1, 0) }, keyCol: { value: new THREE.Color(1, 1, 1) }, glowPos: { value: new THREE.Vector3() }, glowCol: { value: new THREE.Color(0, 0, 0) } };
const PICK = 'float aoAt(float side){vec2 u=gl_FragCoord.xy/aoRes,q=1./vec2(textureSize(tAO,0));vec4 a=texture2D(tAO,u),b=texture2D(tAO,u+vec2(q.x,0.)),c=texture2D(tAO,u-vec2(q.x,0.)),d=texture2D(tAO,u+vec2(0.,q.y)),e=texture2D(tAO,u-vec2(0.,q.y));vec4 k=max(vec4(0.),1.-abs(vec4(b.g,c.g,d.g,e.g)-side)*2.);float m=4.*max(0.,1.-abs(a.g-side)*2.),w=m+k.x+k.y+k.z+k.w;return w>.01?mix(1.,(a.r*m+dot(vec4(b.r,c.r,d.r,e.r),k))/w,aoOn):1.;}\n';
const HEAD = 'uniform sampler2D tAO;uniform vec2 aoRes;uniform float aoOn;uniform vec3 back;uniform vec3 keyDir;uniform vec3 keyCol;\n' + PICK;
// 재질에 그늘을 넣음. extra(shader)로 유리·액체 같은 고유 계산을 더함
export function shade(m, tag = '', extra) {
  m.onBeforeCompile = s => { Object.assign(s.uniforms, U); live(s, lifeKey(m)); s.fragmentShader = HEAD + s.fragmentShader.replace('#include <aomap_fragment>', `
  { float ao = aoAt(0.); vec3 al = material.diffuseColor; vec3 mb = max(vec3(ao), ((ao * (2.0404 * al - .3324) + (-4.7951 * al + .6417)) * ao + (2.7552 * al + .6903)) * ao);
    reflectedLight.indirectDiffuse *= mb; reflectedLight.directDiffuse *= mix(vec3(1.), mb, .4); float so = clamp(pow(saturate(dot(geometryNormal, geometryViewDir)) + ao, exp2(-16. * material.roughness - 1.)) - 1. + ao, 0., 1.); reflectedLight.indirectSpecular *= mix(1., so, .85);
    #ifdef USE_CLEARCOAT
    clearcoatSpecularIndirect *= mix(1., so, .6);
    #endif
  }`); extra?.(s); }; m.customProgramCacheKey = () => 'real' + tag + lifeKey(m); return m;
}
const quadScene = () => { const s = new THREE.Scene(), m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); m.frustumCulled = false; s.add(m); return [s, m]; };
const VS = 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
const pass = (fs, uniforms, o) => new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: fs, uniforms, depthTest: false, depthWrite: false, toneMapped: false, ...o });
export const SOLID = 1, GLASS = 2, FLOOR_L = 3;

export function realStage(g) {
  const { renderer: r, scene } = g, key = scene.children.find(o => o.isSpotLight && o.castShadow), [qs, qm] = quadScene(), flat = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), sun = new THREE.OrthographicCamera(-1, 1, 1, -1, .1, 10);
  const SZ = 1024, depth = new THREE.WebGLRenderTarget(SZ, SZ, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }); depth.depthTexture = new THREE.DepthTexture(SZ, SZ, THREE.FloatType);
  const gmat = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, side: THREE.DoubleSide, vertexShader: 'out vec3 p;out vec3 n;void main(){vec4 w=modelMatrix*vec4(position,1.);p=w.xyz;n=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*w;}', fragmentShader: 'in vec3 p;in vec3 n;layout(location=0) out vec4 a;layout(location=1) out vec4 b;void main(){vec3 q=normalize(n);if(dot(q,cameraPosition-p)<0.)q=-q;a=vec4(p,1.);b=vec4(q,1.);}' });
  const dmat = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, colorWrite: false });
  const add = { blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneFactor, transparent: true };
  const domeU = { P: { value: null }, N: { value: null }, D: { value: depth.depthTexture }, M: { value: new THREE.Matrix4() }, L: { value: new THREE.Vector3() }, w: { value: 1 }, blur: { value: 1 }, seed: { value: 0 }, bias: { value: .01 } };
  const dome = pass(`varying vec2 v;uniform sampler2D P,N,D;uniform mat4 M;uniform vec3 L;uniform float w,blur,seed,bias;float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233))+seed)*43758.5453);}
  void main(){vec4 p=texture2D(P,v);if(p.a<.5){gl_FragColor=vec4(w,w,0.,0.);return;}vec3 n=texture2D(N,v).xyz;float d=max(0.,dot(n,L));if(d<=0.){gl_FragColor=vec4(0.);return;}
  vec4 q=M*vec4(p.xyz+n*bias*3.,1.);vec3 c=q.xyz*.5+.5;float s=0.;for(int i=0;i<4;i++){float a=6.2832*(h(gl_FragCoord.xy)+float(i)*.25),k=sqrt(h(gl_FragCoord.yx+float(i)*7.1));vec2 u=c.xy+vec2(cos(a),sin(a))*k*blur/${SZ}.;float z=texture2D(D,u).r;s+=(u.x<0.||u.y<0.||u.x>1.||u.y>1.||z>=1.||c.z-.0006<z)?1.:0.;}
  gl_FragColor=vec4(d*w*s*.25,d*w,0.,0.);}`, domeU, add);
  const endU = { A: { value: null }, P: domeU.P, N: domeU.N, y0: { value: 0 }, sz: { value: 1 }, plane: { value: 1 } };
  const end = pass(`varying vec2 v;uniform sampler2D A,P,N;uniform float y0,sz,plane;void main(){vec2 a=texture2D(A,v).rg;vec4 p=texture2D(P,v);float o=1.,fl=plane;if(p.a>.5){fl=plane*step(p.y,y0+.0035)*step(.99,texture2D(N,v).y);if(fl>.5){vec2 t=1./vec2(textureSize(A,0));for(int i=0;i<16;i++){float k=float(i)*2.4,q=sqrt(float(i)+.7)*1.25;vec2 u=v+vec2(cos(k),sin(k))*q*t;vec4 z=texture2D(P,u);if(z.a>.5&&abs(z.y-p.y)<.004)a+=texture2D(A,u).rg;}}float up=a.y>1e-4?a.x/a.y:1.,ny=texture2D(N,v).y;float low=.34+.5*smoothstep(0.,sz*.5,p.y-y0);o=mix(low*mix(1.,up,.5),up,.5+.5*ny);}gl_FragColor=vec4(o,fl,0.,1.);}`, endU);
  const sumU = { T: { value: null }, w: { value: 1 } }, sum = pass('varying vec2 v;uniform sampler2D T;uniform float w;void main(){vec4 c=texture2D(T,v);gl_FragColor=vec4(c.rgb*c.rgb,c.a)*w;}', sumU, add);
  const outU = { T: { value: null }, k: { value: 1 } }, out = pass('varying vec2 v;uniform sampler2D T;uniform float k;void main(){vec4 c=texture2D(T,v)*k;float d=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5;gl_FragColor=vec4(sqrt(max(c.rgb,0.))+(c.a>.99?d/255.:0.),c.a);}', outU, { blending: THREE.NoBlending });
  let gb, acc, ao, fin, shot, AW = 0, AH = 0, FW = 0, FH = 0, n = 0; const v2 = new THREE.Vector2(), c = new THREE.Vector3(), box = new THREE.Box3(), dir = new THREE.Vector3(), M = new THREE.Matrix4(), home = new THREE.Vector3(), t1 = new THREE.Vector3(), t2 = new THREE.Vector3();
  const quad = (mat, target) => { qm.material = mat; r.setRenderTarget(target); r.render(qs, flat); };
  function hold(fn) { const k = [scene.background, scene.environment, scene.overrideMaterial, scene.fog, r.shadowMap.autoUpdate, r.autoClear, r.getClearAlpha(), r.toneMapping]; r.getClearColor(c0); scene.background = null; scene.environment = null; scene.fog = null; r.shadowMap.autoUpdate = false; r.setClearColor(0, 0); try { fn(); } finally { [scene.background, scene.environment, scene.overrideMaterial, scene.fog, r.shadowMap.autoUpdate, r.autoClear] = k; r.setClearColor(c0, k[6]); r.setRenderTarget(null); } }
  const c0 = new THREE.Color();
  function sizeAO(w, h) { if (AW === w && AH === h) return; AW = w; AH = h; gb?.dispose(); acc?.dispose(); ao?.dispose(); const o = { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }; gb = new THREE.WebGLRenderTarget(w, h, { ...o, count: 2, type: THREE.FloatType }); acc = new THREE.WebGLRenderTarget(w, h, { ...o, type: THREE.HalfFloatType, depthBuffer: false }); ao = new THREE.WebGLRenderTarget(w, h, { ...o, type: THREE.HalfFloatType, depthBuffer: false }); }
  // 그늘 재기: 하늘 반구의 여러 방향에서 물체에 가려지는지 확인
  function occlude(cam, count, blur, reach) {
    r.getDrawingBufferSize(v2); const k = min(1, 1920 / max(v2.x, v2.y)); sizeAO(max(2, Math.round(v2.x * k)), max(2, Math.round(v2.y * k))); U.aoRes.value.copy(v2); U.tAO.value = ao.texture;
    box.makeEmpty(); for (const o of g.objG.children) box.expandByObject(o); if (box.isEmpty()) { U.aoOn.value = 0; return; } box.getCenter(c); const R = max(.5, box.getSize(t1).length() / 2) * reach, far = R * 5; sun.left = sun.bottom = -R; sun.right = sun.top = R; sun.near = .01; sun.far = far * 2; sun.updateProjectionMatrix();
    hold(() => {
      const L = cam.layers.mask; scene.overrideMaterial = gmat; cam.layers.set(SOLID); cam.layers.enable(FLOOR_L); r.setRenderTarget(gb); r.clear(); r.render(scene, cam); cam.layers.mask = L; domeU.P.value = gb.textures[0]; domeU.N.value = gb.textures[1]; r.setRenderTarget(acc); r.clear(); domeU.blur.value = blur; domeU.bias.value = R * 2 / SZ * 1.5;
      for (let i = 0; i < count; i++) { const y = 1 - (i + .5) / count * .97, q = sqrt(1 - y * y), a = i * GOLD; dir.set(cos(a) * q, y, sin(a) * q); sun.position.copy(c).addScaledVector(dir, far); sun.up.set(Math.abs(y) > .95 ? 1 : 0, Math.abs(y) > .95 ? 0 : 1, 0); sun.lookAt(c); sun.updateMatrixWorld(); sun.layers.set(SOLID); if (i % 4 === 1) sun.layers.enable(GLASS); scene.overrideMaterial = dmat; r.autoClear = true; r.setRenderTarget(depth); r.clear(); r.render(scene, sun); scene.overrideMaterial = null; r.autoClear = false; domeU.M.value.multiplyMatrices(sun.projectionMatrix, sun.matrixWorldInverse); domeU.L.value.copy(dir); domeU.w.value = (.55 + .45 * y) / count * 2; domeU.seed.value = i * 1.37; quad(dome, acc); }
      endU.A.value = acc.texture; endU.y0.value = g.floorY; endU.plane.value = g.contact.visible ? 1 : 0; endU.sz.value = box.max.y - g.floorY; r.autoClear = true; quad(end, ao);
    }); U.aoOn.value = 1;
  }
  const sizeFin = () => { r.getDrawingBufferSize(v2); if (FW === v2.x && FH === v2.y) return; FW = v2.x; FH = v2.y; fin?.dispose(); shot?.dispose(); fin = new THREE.WebGLRenderTarget(FW, FH, { type: THREE.HalfFloatType, depthBuffer: false, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }); shot = new THREE.FramebufferTexture(FW, FH); shot.minFilter = shot.magFilter = THREE.NearestFilter; };
  const glassShadow = on => g.root.traverse(o => { if (o.isMesh && o.userData.glass) o.castShadow = on; });
  const aimKey = cam => { U.keyDir.value.copy(key.position).sub(key.target.position).normalize().transformDirection(cam.matrixWorldInverse); U.keyCol.value.copy(key.color).multiplyScalar(key.intensity); };
  const plain = cam => { aimKey(cam); r.render(scene, cam); };
  // 넓은 조명 + 계단 없는 가장자리: i번째 장면을 찍어 평균에 더함
  function sample(cam, i, total, soft) {
    if (!i) { sizeFin(); n = 0; const k = r.getClearAlpha(); r.getClearColor(c0); r.setClearColor(0, 0); r.setRenderTarget(fin); r.clear(); r.setRenderTarget(null); r.setClearColor(c0, k); }
    home.copy(key.position); const a = i * GOLD + .7, q = sqrt((i + .5) / total); t1.copy(key.target.position).sub(home); const D = t1.length(); t1.normalize(); t2.crossVectors(t1, UP).normalize(); dir.crossVectors(t2, t1); key.position.addScaledVector(t2, cos(a) * q * D * soft).addScaledVector(dir, sin(a) * q * D * soft); glassShadow(i % 4 === 1);
    const fx = ((i * .7548777) % 1) - .5, fy = ((i * .5698403) % 1) - .5; cam.setViewOffset(FW, FH, fx, fy, FW, FH); try { plain(cam); } finally { cam.clearViewOffset(); key.position.copy(home); glassShadow(false); }
    r.setRenderTarget(null); r.copyFramebufferToTexture(shot); const auto = r.autoClear; r.autoClear = false; sumU.T.value = shot; sumU.w.value = 1 / total; quad(sum, fin); r.autoClear = auto; n++; r.setRenderTarget(null);
  }
  function show(k = 1) { outU.k.value = k; const auto = r.autoClear; r.autoClear = false; outU.T.value = fin.texture; r.setRenderTarget(null); r.clear(); quad(out, null); r.autoClear = auto; }
  return { key, occlude, sample, show, plain, free() { fin?.dispose(); shot?.dispose(); FW = 0; gb?.dispose(); acc?.dispose(); ao?.dispose(); AW = 0; } };
}
// 바닥 그늘: 배경 바닥 위에 물체 둘레의 그늘만 어둡게
export const floorShade = () => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, toneMapped: false, uniforms: U, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor, vertexShader: 'varying vec3 w;void main(){w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 w;uniform sampler2D tAO;uniform vec2 aoRes;uniform float aoOn;uniform vec3 glowPos;uniform vec3 glowCol;' + PICK + 'void main(){float o=aoAt(1.),a=clamp((1.-o)*.72,0.,.85);vec3 d=glowPos-w;float r=dot(d,d),e=2.2*d.y/sqrt(r)/(1.+r*.16);gl_FragColor=vec4(vec3(.06,.045,.03)*a+glowCol*e*o*o,a);}' });
