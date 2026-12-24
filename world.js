/* The painted world: every chapter is a layered painting with modern props in front.
   Pass 1 draws the current chapter (and the next one while it burns in).
   Pass 2 puts them on screen with the burn, the torn paper and the chalk sketch. */
(() => {
const T = window.THREE, root = document.documentElement, still = matchMedia('(prefers-reduced-motion:reduce)').matches;
let gl; try { gl = new T.WebGLRenderer({ canvas: document.getElementById('world'), antialias: false, powerPreference: 'high-performance' }); } catch (e) { root.classList.add('nogl'); window.READY(); return; }
const small = innerWidth < 1000, PINK = 0xff0f86, ORANGE = 0xff5a1f, V = 7.28; // V = view height at depth 0
gl.setPixelRatio(Math.min(devicePixelRatio, small ? 1.5 : 1.25)); gl.autoClear = true;
const loader = new T.TextureLoader(), tex = (u, cb) => { const t = loader.load(u, cb, undefined, cb); t.encoding = T.sRGBEncoding; t.anisotropy = 4; return t; };
const cam = new T.PerspectiveCamera(40, 1, .1, 80); cam.position.z = 10;

/* props, built from simple shapes */
const mat = (c, o) => new T.MeshStandardMaterial({ color: c, roughness: .45, metalness: 0, ...o });
const mesh = (g, m, x = 0, y = 0, z = 0) => { const k = new T.Mesh(g, m); k.position.set(x, y, z); return k; };
const grp = (...a) => { const g = new T.Group(); g.add(...a); return g; };
const slab = (w, h, d, r) => { const s = new T.Shape(), a = w / 2, b = h / 2; s.moveTo(-a + r, -b); s.lineTo(a - r, -b); s.quadraticCurveTo(a, -b, a, -b + r); s.lineTo(a, b - r); s.quadraticCurveTo(a, b, a - r, b); s.lineTo(-a + r, b); s.quadraticCurveTo(-a, b, -a, b - r); s.lineTo(-a, -b + r); s.quadraticCurveTo(-a, -b, -a + r, -b); const g = new T.ExtrudeGeometry(s, { depth: d, bevelSize: .025, bevelThickness: .025, bevelSegments: 3, curveSegments: 10 }); g.translate(0, 0, -d / 2); return g; };
const draw = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 4; return t; };
const flat = (w, h, map, z) => mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map, transparent: true }), 0, 0, z);
const phone = (n, c = 0x17171a) => grp(mesh(slab(1, 2, .1, .16), mat(c, { roughness: .25, metalness: .4 })), flat(.92, 1.9, draw(8, 8, x => { x.fillStyle = '#000'; x.fillRect(0, 0, 8, 8); }), .078), flat(.9, 1.6, tex(`work/${n}.jpg`), .082));
const clapper = () => { const board = draw(512, 400, (x, w, h) => { x.fillStyle = '#ff2d9b'; x.fillRect(0, 0, w, h); x.fillStyle = '#f7f7ee'; x.font = '700 92px "Inter Tight",Helvetica'; x.fillText('Biscoff', 34, 130); x.fillRect(34, 180, 444, 5); x.fillRect(34, 290, 444, 5); x.fillRect(250, 180, 5, 112); x.font = '700 40px "Inter Tight",Helvetica'; x.fillText('Take 1', 36, 252); x.fillText('24 hours', 276, 252); }), bars = draw(512, 80, (x, w, h) => { x.fillStyle = '#f7f7ee'; x.fillRect(0, 0, w, h); x.fillStyle = '#ff2d9b'; for (let i = -1; i < 7; i++) { x.beginPath(); x.moveTo(i * 90, h); x.lineTo(i * 90 + 45, h); x.lineTo(i * 90 + 95, 0); x.lineTo(i * 90 + 50, 0); x.fill(); } });
  const arm = grp(mesh(slab(1.6, .22, .09, .02), mat(PINK), .8, .11), Object.assign(flat(1.6, .23, bars, .075), {})); arm.children[1].position.set(.8, .11, .075); arm.position.set(-.8, .64, 0); arm.rotation.z = .32; const g = grp(mesh(slab(1.6, 1.24, .1, .03), mat(PINK)), flat(1.6, 1.24, board, .08), arm); g.userData.arm = arm; return g; };
const biscuit = () => { const s = new T.Shape(); for (let i = 0; i <= 240; i++) { const a = i / 240 * Math.PI * 2, r = 1 + .055 * Math.cos(a * 24); s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } const g = new T.ExtrudeGeometry(s, { depth: .16, bevelSize: .05, bevelThickness: .05, bevelSegments: 3 }), o = grp(mesh(g, mat(0xd08a3a, { roughness: .8 }))); for (let i = 0; i < 6; i++) { const d = mesh(new T.CylinderGeometry(.15, .15, .06, 24), mat(0x43200f, { roughness: .9 }), Math.cos(i * Math.PI / 3) * .56, Math.sin(i * Math.PI / 3) * .56, .22); d.rotation.x = Math.PI / 2; o.add(d); } return o; };
const mic = () => { const g = grp(mesh(new T.SphereGeometry(.34, 28, 20), mat(0xd9d9d2, { metalness: .8, roughness: .35 })), mesh(new T.TorusGeometry(.33, .05, 12, 36), mat(PINK)), mesh(new T.CylinderGeometry(.24, .15, 1.5, 28), mat(PINK), 0, -.95)); g.children[1].rotation.x = Math.PI / 2; return g; };
const headset = () => { const h = mesh(new T.TorusGeometry(1, .09, 14, 60, Math.PI), mat(PINK)), c = x => { const m = mesh(new T.CylinderGeometry(.36, .36, .26, 34), mat(PINK), x, -.05); m.rotation.z = Math.PI / 2; const p = mesh(new T.TorusGeometry(.28, .1, 12, 30), mat(0x2a1020), x * .86, -.05); p.rotation.y = Math.PI / 2; return [m, p]; }; return grp(h, ...c(1), ...c(-1)); };
const cup = () => grp(mesh(new T.CylinderGeometry(.42, .3, 1, 36), mat(PINK)), mesh(new T.CylinderGeometry(.46, .46, .1, 36), mat(0xf7f7ee), 0, .54), mesh(new T.CylinderGeometry(.38, .42, .1, 36), mat(0xf7f7ee), 0, .62));
const bag = () => { const h = mesh(new T.TorusGeometry(.26, .025, 10, 30, Math.PI), mat(0xb3126a), 0, .62, .2), k = h.clone(); k.position.z = -.2; return grp(mesh(slab(1, 1.24, .5, .02), mat(PINK)), h, k); };
const parcel = () => grp(mesh(slab(1.1, .8, .8, .03), mat(ORANGE)), mesh(slab(.16, .83, .84, .01), mat(PINK)), mesh(slab(1.13, .14, .84, .01), mat(PINK)));
const playbtn = () => { const s = new T.Shape(); s.moveTo(-.55, -.75); s.lineTo(.8, 0); s.lineTo(-.55, .75); s.closePath(); return grp(mesh(new T.ExtrudeGeometry(s, { depth: .3, bevelSize: .1, bevelThickness: .1, bevelSegments: 5 }), mat(PINK))); };
const key = () => { const r = mesh(new T.TorusGeometry(.34, .1, 14, 40), mat(PINK, { metalness: .3 })), b = mat(PINK, { metalness: .3 }); return grp(r, mesh(slab(.14, 1.3, .1, .02), b, 0, -1), mesh(slab(.34, .13, .1, .02), b, .2, -1.32), mesh(slab(.26, .13, .1, .02), b, .17, -1.05)); };
const laptop = () => { const s = mesh(slab(2.1, 1.3, .05, .06), mat(PINK), 0, .66), k = mesh(slab(2.1, 1.35, .06, .06), mat(PINK), 0, 0, .68), g = grp(s, k, flat(1.2, .7, draw(8, 8, x => {}), 0)); k.rotation.x = -Math.PI / 2; g.remove(g.children[2]); const b = biscuit(); b.scale.setScalar(.22); b.position.set(0, .7, -.05); b.rotation.y = Math.PI; g.add(b); return g; };
const billboard = () => { const v = document.createElement('video'); Object.assign(v, { muted: true, loop: true, playsInline: true, preload: 'none', crossOrigin: 'anonymous' }); const t = new T.VideoTexture(v); t.encoding = T.sRGBEncoding; const still = tex('work/meta-ads-4.jpg'); [t, still].forEach(q => { q.repeat.set(1, .36); q.offset.set(0, .4); }); const face = flat(3, 1.9, still, .1), g = grp(mesh(slab(3.2, 2.1, .12, .03), mat(0x2b241b)), face, mesh(new T.CylinderGeometry(.1, .12, 4, 14), mat(0x2b241b), 0, -3)); g.userData.wake = on => { if (still.image && !g.userData.on && on) { g.userData.on = 1; v.src = 'work/meta-ads-4.mp4'; v.onplaying = () => { face.material.map = t; }; v.play().catch(() => {}); } else if (!on && g.userData.on) { g.userData.on = 0; face.material.map = still; v.pause(); v.removeAttribute('src'); v.load(); } }; return g; };

/* scenes. bg: painting, dim: brightness, pair: figure shares the painting's frame,
   fig: [file, x from centre, height, bottom], props: [make, x, y, z, size, turn], x is a share of the half width */
const S = [
 { bg: 'storm', dim: .85, fig: ['storm-f', .36, .98, -.03], mx: .1, props: [[clapper, -.52, -1.7, 1, 1.15, [.1, .5, -.22], [-.42, -3.05]], [() => phone('meta-ads-4', PINK), -.62, 1, .5, .9, [.1, .55, .25], [-.5, 2.75]], [biscuit, .86, 1.7, .6, .62, [.2, -.5, 0], [.62, 2.6]]] },
 { stars: 1, fig: ['bronzino-f', .48, .92, 0], mx: .32, props: [[mic, .06, -.9, 1.4, 1.05, [.2, 0, -.5], [-.62, 2.2]], [biscuit, -.55, 1.5, -1, .6, [.3, .6, 0], [.9, 3]]] },
 { bg: 'mona', dim: .55, fig: ['mona-f', .42, .95, 0], mx: .3, props: [[() => phone('ai-product-video'), .8, .2, 1.4, 1.05, [0, -.42, -.12]], [() => phone('ai-video-cafe-restaurants', PINK), -.02, 1.5, 0, .62, [.1, .5, .3]]] },
 { bg: 'wander', up: .3, dim: .74, pair: 'wander-f', props: [[playbtn, -.42, 1.5, .5, .95, [.2, .5, .1]], [biscuit, .8, .6, .6, .6, [.3, -.6, 0]]] },
 { bg: 'smokers', up: .95, dim: 1.05, props: [[cup, .68, -.4, 1.2, 1.25, [.25, 0, -.25]], [biscuit, -.5, 1.9, .6, .55, [.4, .5, 0]]] },
 { bg: 'ads', dim: .85, props: [[billboard, .5, 1.5, 0, 1, [0, -.3, 0]]] },
 { bg: 'ermine', dim: .7, tint: [.72, .95, 1], fig: ['ermine-f', .4, 1.02, 0], mx: .28, props: [[bag, -.36, 1.3, .8, .95, [.1, .5, -.15]], [bag, .92, -1.6, 1.2, .8, [0, -.5, .1]]] },
 { bg: 'amb', up: 1, dim: .9, pair: 'amb-f', props: [[laptop, .2, .25, .6, .85, [.12, .45, 0]]] },
 { solid: [.035, .04, .045], fig: ['pearl-f', .4, 1.06, 0], mx: .25, props: [[headset, -.42, 1.35, .8, .85, [.15, .55, .2]], [() => phone('trending-topics-video-1', PINK), .93, -.9, 1.2, .95, [0, -.5, -.12]]] },
 { bg: 'estate', dim: .82, props: [[key, .5, 1.3, 1, 1.15, [.2, .5, -.6]], [key, -.1, 1.9, 0, .6, [.1, -.5, .5]]] },
 { bg: 'horse', dim: .95, pair: 'horse-f', props: [[parcel, .5, 1.15, .8, 1.1, [.3, .6, .12]], [parcel, -.3, 1.9, -.4, .7, [.2, -.5, -.2]]] },
 { solid: [.863, .863, .816], light: 1, bg: 'sibyl', mult: 1, props: [[headset, -.42, 1.7, .4, .7, [.2, .5, .2]]] }
];
const starMap = () => draw(2048, 1200, (x, w, h) => { const g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#05060f'); g.addColorStop(.5, '#0a1a2b'); g.addColorStop(1, '#04050c'); x.fillStyle = g; x.fillRect(0, 0, w, h); const R = (() => { let s = 7; return () => (s = s * 16807 % 2147483647) / 2147483647; })();
  for (let i = 0; i < 60; i++) { const a = w * (.2 + R() * .55), b = h * R(), r = 80 + R() * 220, q = x.createRadialGradient(a, b, 0, a, b, r); q.addColorStop(0, ['#1d5a6430', '#5a341a28', '#2b225a30'][i % 3]); q.addColorStop(1, '#0000'); x.fillStyle = q; x.fillRect(0, 0, w, h); }
  for (let i = 0; i < 1500; i++) { x.fillStyle = `rgba(255,${215 + R() * 40 | 0},${170 + R() * 70 | 0},${R() * .8})`; const r = R() ** 5 * 3 + .5; x.beginPath(); x.arc(w * R(), h * R(), r, 0, 7); x.fill(); }
  for (let i = 0; i < 24; i++) { const a = w * R(), b = h * R(), r = 10 + R() * 34; x.strokeStyle = '#ffd9a0b0'; x.lineWidth = 1.3; x.beginPath(); x.moveTo(a - r, b); x.lineTo(a + r, b); x.moveTo(a, b - r); x.lineTo(a, b + r); x.stroke(); x.fillStyle = '#fff3da'; x.beginPath(); x.arc(a, b, 2.6, 0, 7); x.fill(); } });
let W, H, asp;
const cover = (m, z, ar, extra = 1.14, up = 0) => { const h = V * (10 - z) / 10, w = h * asp, k = Math.max(w / ar, h) * extra; m.scale.set(k * ar, k, 1); m.position.set(0, -Math.max(0, k - h * 1.06) / 2 * up, z); };
const make = (d, i) => {
  if (d.scene) return d; const s = d.scene = new T.Scene(); d.items = []; d.fit = []; d.left = 0;
  s.background = new T.Color().setRGB(...(d.solid || [0, 0, 0])).convertSRGBToLinear();
  const add = (f, z, fig) => { d.left++; const m = mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ transparent: true, depthWrite: false, color: new T.Color().setRGB(...(fig ? [1, 1, 1] : (d.tint || [1, 1, 1]).map(v => v * (d.dim || 1)))) })); m.renderOrder = fig ? 1 : 0; m.visible = false; const t = tex(`art/${f}.webp`, () => { d.left--; if (!t.image) return; m.material.map = t; m.material.needsUpdate = true; m.visible = true; m.userData.ar = t.image.width / t.image.height; fit(d); }); s.add(m); return m; };
  if (d.stars) { const m = mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: starMap(), depthWrite: false })); m.userData.ar = 2048 / 1200; s.add(m); d.back = m; } else if (d.bg) d.back = add(d.bg, -6);
  if (d.pair) d.front = add(d.pair, -4.6, 1); if (d.fig) d.man = add(d.fig[0], 0, 1);
  s.add(new T.HemisphereLight(0xfff1dc, 0x4a2a1a, .42)); const k = new T.DirectionalLight(0xfff0d6, .95); k.position.set(-4, 6, 7); const r = new T.DirectionalLight(0xffb27a, .35); r.position.set(6, -2, 2); s.add(k, r);
  d.props.forEach(([f, x, y, z, sc, rot, m], n) => { const o = f(); o.rotation.set(...rot); o.traverse(q => { if (q.isMesh) q.renderOrder = 2; }); const h = grp(o); h.userData = { x, y, z, sc, n, o, rot, m }; s.add(h); d.items.push(h); });
  const n = small ? 50 : 110, p = new Float32Array(n * 3); for (let j = 0; j < n; j++) { p[j * 3] = (Math.random() - .5) * 18; p[j * 3 + 1] = (Math.random() - .5) * 10; p[j * 3 + 2] = Math.random() * 7 - 3; }
  const pg = new T.BufferGeometry(); pg.setAttribute('position', new T.BufferAttribute(p, 3)); d.dust = new T.Points(pg, new T.PointsMaterial({ map: dot, size: .07, transparent: true, opacity: d.light ? .5 : .75, depthWrite: false, color: 0xfff0c8 })); d.dust.renderOrder = 3; s.add(d.dust); fit(d); return d; };
const dot = draw(32, 32, x => { const g = x.createRadialGradient(16, 16, 0, 16, 16, 16); g.addColorStop(0, '#fff'); g.addColorStop(.4, '#fff8'); g.addColorStop(1, '#fff0'); x.fillStyle = g; x.fillRect(0, 0, 32, 32); });
function fit(d) {
  if (!d.scene) return; const tall = asp < 1, hw = V * asp / 2;
  if (d.back?.userData.ar) { if (d.mult) { const h = V * 1.6, k = tall ? h * .62 : h * .82; d.back.scale.set(k * d.back.userData.ar, k, 1); d.back.position.set(tall ? hw * .2 : hw * .36, tall ? V * .1 : V * .02, -6); } else cover(d.back, -6, d.back.userData.ar, 1.14, d.up); }
  if (d.front?.userData.ar) { const a = d.front; cover(a, -4.6, a.userData.ar, 1.16, d.up); }
  if (d.man?.userData.ar) { const [, x, hh, b] = d.fig, k = V * hh * (tall ? .84 : 1.08); d.man.scale.set(k * d.man.userData.ar, k, 1); d.man.position.set(tall ? hw * d.mx : hw * x, -V / 2 + k / 2 + b * V - (tall ? 0 : V * .05), 0); d.man.userData.y = d.man.position.y; }
  d.items.forEach(h => { const u = h.userData, f = (10 - u.z) / 10; const m = tall && u.m; h.position.set((m ? m[0] : u.x * (tall ? .92 : 1)) * hw * f, (m ? m[1] : tall ? Math.max(1.9, u.y + .5) : u.y) * (m ? f : 1), u.z); h.scale.setScalar(u.sc * (tall ? .7 : 1)); u.py = h.position.y; u.px = h.position.x; });
}

/* pass 2 */
const rt = () => { const r = new T.WebGLRenderTarget(4, 4, { samples: small ? 0 : 4 }); r.texture.encoding = T.sRGBEncoding; return r; };
const A = rt(), B = rt(), U = { a: { value: A.texture }, b: { value: B.texture }, res: { value: new T.Vector2() }, burn: { value: 0 }, sk: { value: 0 }, lightA: { value: 0 }, top: { value: 1e5 }, bot: { value: 1e5 }, dpr: { value: 1 }, seed: { value: 0 }, t: { value: 0 } };
const quad = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ uniforms: U, depthTest: false, depthWrite: false, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: `
varying vec2 v;uniform sampler2D a,b;uniform vec2 res;uniform float burn,sk,top,bot,dpr,seed,t,lightA;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float s=0.,m=.5;for(int i=0;i<5;i++){s+=m*n(p);p=p*2.03+7.1;m*=.5;}return s;}
vec3 g(vec3 c){return mix(c*12.92,1.055*pow(max(c,0.),vec3(1./2.4))-.055,step(.0031308,c));}
float lum(vec2 p){return dot(g(texture2D(a,p).rgb),vec3(.3,.59,.11));}
void main(){
 vec3 c=g(texture2D(a,v).rgb);
 vec2 px=vec2(v.x*res.x,(1.-v.y)*res.y);
 if(sk>.001){vec2 e=1.3/res;float x=lum(v+vec2(e.x,0.))-lum(v-vec2(e.x,0.)),y=lum(v+vec2(0.,e.y))-lum(v-vec2(0.,e.y));float k=smoothstep(.035,.26,length(vec2(x,y)))*(.55+.6*n(px*.35));vec3 q=vec3(.13)+.04*(fbm(px*.01)-.5)+k*.72;c=mix(c,q,sk);}
 if(burn>.001){vec2 q=(v-vec2(.52,.56))*vec2(res.x/res.y,1.);float d=length(q)*.72+fbm(v*vec2(res.x/res.y,1.)*4.+seed)*.55-.12;float k=burn*1.75;float e=d-k;vec3 nb=g(texture2D(b,v).rgb);c=mix(nb,c,smoothstep(0.,.012,e));float fl=smoothstep(.0,.15,burn)*(1.-smoothstep(.85,1.,burn));c+=fl*(exp(-abs(e)*46.)*vec3(1.,.96,.86)*1.5+exp(-abs(e)*11.)*vec3(.34,.27,.17));c=mix(c,vec3(1.),fl*step(.93,h(floor(px*.5)))*exp(-abs(e)*24.)*.8);}
 vec3 paper=vec3(.863,.863,.816)+(h(px+3.)-.5)*.02+(fbm(px*.006)-.5)*.03;
 float w=(fbm(vec2(px.x*.0045+seed,seed))-.5)*190.+(fbm(vec2(px.x*.03,seed*3.))-.5)*34.+(n(vec2(px.x*.25,seed))-.5)*6.;
 float w2=(fbm(vec2(px.x*.0052+seed*2.,seed+4.))-.5)*170.+(fbm(vec2(px.x*.034,seed*5.))-.5)*30.+(n(vec2(px.x*.27,seed))-.5)*6.;
 float inn=min(px.y-(top+w),(bot+w2)-px.y);
 float rim=7.+12.*fbm(px*.02);
 if(inn<0.)c*=1.-.42*exp(inn*.045);
 float sp=fbm(px*.09);if(inn<0.&&inn>-22.)c=mix(c,vec3(.96,.95,.9),step(.6+(-inn)*.012,sp)*.8);
 vec3 pc=mix(vec3(1.,1.,.98)*(.93+.07*n(px*.4)),paper,smoothstep(rim*.45,rim,inn));pc-=.1*exp(-abs(inn-rim)*.35);
 c=mix(c,pc,smoothstep(-.8,.8,inn));
 c+=(h(px+fract(t))-.5)*.028;
 gl_FragColor=vec4(c,1.);}` }));
quad.frustumCulled = false; const post = new T.Scene().add(quad), flatCam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);

const secs = window.CHAPTERS ? CHAPTERS.map(c => document.getElementById(c.id)) : [...document.querySelectorAll('.chap')], feats = secs.map(s => s.querySelector('.feat'));
const size = () => { const w = innerWidth, h = document.getElementById('world').clientHeight; if (w === W && h === H) return; W = w; H = h; asp = W / H; cam.aspect = asp; cam.updateProjectionMatrix(); gl.setSize(W, H, false); const r = gl.getPixelRatio(); A.setSize(W * r, H * r); B.setSize(W * r, H * r); U.res.value.set(W, H); S.forEach(fit); };
let mx = 0, my = 0, cx = 0, cy = 0, first = 0, dirty = 1, py = -1; addEventListener('pointermove', e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; }, { passive: true });
addEventListener('resize', () => { size(); dirty = 1; });
const show = (i, target, prog, t) => { const d = make(S[i], i), a = still ? 0 : t;
  cam.position.set(cx * 1.3, -cy * .7 + (prog - .4) * -.55, 10 - prog * .5); cam.lookAt(cx * .25, (prog - .4) * -.2, -2);
  d.items.forEach(h => { const u = h.userData; h.position.y = u.py + Math.sin(a * .8 + u.n * 1.7) * .09 - (prog - .35) * (1 + u.z) * .5; u.o.rotation.set(u.rot[0] + Math.sin(a * .5 + u.n) * .12 + prog * .5, u.rot[1] + Math.sin(a * .4 + u.n * 2) * .22 + prog * .9, u.rot[2] + Math.sin(a * .6 + u.n) * .06); if (u.o.userData.arm) u.o.userData.arm.rotation.z = .3 + Math.max(0, Math.sin(a * 1.3)) * .14; });
  d.dust.rotation.z = a * .008; d.dust.position.y = Math.sin(a * .15) * .4 + prog; gl.setRenderTarget(target); gl.render(d.scene, cam); };
size();
const frame = ms => { requestAnimationFrame(frame); if (document.hidden || document.getElementById('player').open) return; const y = scrollY; if (still && y === py && !dirty) return; if (y !== py) dirty = 2;
  py = y; if (dirty > 0) dirty--; const t = ms / 1000, tops = secs.map(s => s.getBoundingClientRect().top); cx += (mx - cx) * .05; cy += (my - cy) * .05; if (still) cx = cy = 0;
  // chapter i owns the screen once its top has passed 30% of it; the burn runs before that
  let i = 0; tops.forEach((v, k) => { if (v <= H * .3) i = k + 1; }); const next = i < secs.length ? tops[i] : 1e6, burn = Math.min(1, Math.max(0, (H * 1.12 - next) / (H * .82))), start = i ? tops[i - 1] : -y, prog = Math.min(2, Math.max(-.2, (H * .3 - start) / (H * 1.4)));
  let top = 1e5, bot = 1e5; if (i && feats[i - 1]) { const f = feats[i - 1].getBoundingClientRect(); top = f.top + 10; bot = f.bottom + 20; }
  U.sk.value = i && i < secs.length && bot < H + 200 ? 1 : 0; U.top.value = top; U.bot.value = bot; U.burn.value = burn; U.seed.value = i * 3.7 + 1; U.t.value = still ? 0 : t % 10;
  const covered = top < -120 && bot > H + 120; if (!covered) { show(i, A, prog, t); if (burn > 0) show(i + 1, B, 0, t); }
  S.forEach((d, k) => d.items && d.items.forEach(h => h.userData.o.userData.wake?.(!still && !covered && (k === i || (k === i + 1 && burn > 0)))));
  if (i + 1 < S.length && first && !S[i + 1].scene && next < H * 4) make(S[i + 1], i + 1);
  gl.setRenderTarget(null); gl.render(post, flatCam); if (S.some(d => d.left > 0)) dirty = 2;
  if (!first && S[i].left === 0) { first = 1; window.READY(); } };
window.WORLD = { S, U }; (document.fonts?.ready || Promise.resolve()).then(() => requestAnimationFrame(frame));
})();
