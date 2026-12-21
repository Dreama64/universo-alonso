import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

const T = window.__TEXTURAS__;
const cargador = new THREE.TextureLoader();
const tex = (k) => { const t = cargador.load(T[k]); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };

const lienzo = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas: lienzo, antialias: true, alpha: false });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
const escena = new THREE.Scene();
const camara = new THREE.PerspectiveCamera(40, 1, 0.1, 200);
camara.position.set(0, 0.3, 5.2);

// Fondo de estrellas (Vía Láctea)
const fondo = new THREE.Mesh(new THREE.SphereGeometry(80, 48, 24), new THREE.MeshBasicMaterial({ map: tex('estrellas'), side: THREE.BackSide, color: 0x9a9aa8 }));
escena.add(fondo);

escena.add(new THREE.AmbientLight(0xffffff, 0.55));
const sol = new THREE.DirectionalLight(0xfff4e0, 3.0);
sol.position.set(-6, 2.5, 5);
escena.add(sol);

const controles = new OrbitControls(camara, lienzo);
controles.enableDamping = true;
controles.dampingFactor = 0.08;
controles.enablePan = false;
controles.minDistance = 2.2;
controles.maxDistance = 14;
controles.rotateSpeed = 0.7;

const grupo = new THREE.Group();
escena.add(grupo);
let cuerpo = null, atmos = null, tiempoGiro = true, actual = null, objetivoDist = 5.2;

// inclinación del eje (grados) y velocidad de giro (rad/s) — solo estética
const DATOS = {
  sol:      { r: 1.5, inc: 7,   giro: 0.05, luz: false },
  mercurio: { r: 1.0, inc: 0,   giro: 0.10 },
  venus:    { r: 1.25, inc: 177, giro: 0.05, atm: [1.0, 0.8, 0.45] },
  tierra:   { r: 1.3, inc: 23.4, giro: 0.2, atm: [0.3, 0.6, 1.0] },
  luna:     { r: 0.9, inc: 6.7, giro: 0.06 },
  marte:    { r: 1.1, inc: 25,  giro: 0.19, atm: [1.0, 0.55, 0.35] },
  jupiter:  { r: 1.75, inc: 3,  giro: 0.42 },
  saturno:  { r: 1.45, inc: 27, giro: 0.38, anillo: true },
  urano:    { r: 1.35, inc: 98, giro: 0.28, atm: [0.5, 0.9, 1.0] },
  neptuno:  { r: 1.35, inc: 28, giro: 0.3,  atm: [0.3, 0.45, 1.0] },
};

function brillo(color, esc) {
  // halo suave alrededor de la silueta (fresnel)
  const m = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.BackSide, blending: THREE.AdditiveBlending,
    uniforms: { c: { value: new THREE.Color(...color) } },
    vertexShader: 'varying vec3 n; varying vec3 v; void main(){ n=normalize(normalMatrix*normal); vec4 p=modelViewMatrix*vec4(position,1.); v=normalize(-p.xyz); gl_Position=projectionMatrix*p; }',
    fragmentShader: 'uniform vec3 c; varying vec3 n; varying vec3 v; void main(){ float f=pow(max(0.72-dot(-n,v),0.0),3.0); gl_FragColor=vec4(c,1.)*clamp(f,0.,1.)*1.6; }',
  });
  return m;
}

function mostrar(id) {
  if (!DATOS[id] || id === actual) return;
  actual = id;
  while (grupo.children.length) { const o = grupo.children.pop(); o.traverse((x) => { if (x.geometry) x.geometry.dispose(); if (x.material) x.material.dispose(); }); }
  const d = DATOS[id];
  const mat = id === 'sol'
    ? new THREE.MeshBasicMaterial({ map: tex('sol') })
    : new THREE.MeshStandardMaterial({ map: tex(id), roughness: 1, metalness: 0 });
  cuerpo = new THREE.Mesh(new THREE.SphereGeometry(d.r, 96, 64), mat);
  const eje = new THREE.Group();
  eje.rotation.z = THREE.MathUtils.degToRad(d.inc > 90 ? 180 - d.inc : d.inc) * (d.inc > 90 ? -1 : 1);
  eje.add(cuerpo);
  if (d.atm) { const h = new THREE.Mesh(new THREE.SphereGeometry(d.r * 1.12, 64, 48), brillo(d.atm)); eje.add(h); }
  if (id === 'sol') { const h = new THREE.Mesh(new THREE.SphereGeometry(d.r * 1.25, 64, 48), brillo([1, 0.6, 0.15])); eje.add(h); }
  if (d.anillo) {
    const ri = d.r * 1.25, re = d.r * 2.3;
    const g = new THREE.RingGeometry(ri, re, 128, 1);
    const pos = g.attributes.position, uv = g.attributes.uv;
    for (let i = 0; i < pos.count; i++) { const rr = Math.hypot(pos.getX(i), pos.getY(i)); uv.setXY(i, 0.5, (rr - ri) / (re - ri)); }
    const t = cargador.load(T.anillo); t.colorSpace = THREE.SRGBColorSpace;
    const a = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: t, side: THREE.DoubleSide, transparent: true, depthWrite: false }));
    a.rotation.x = Math.PI / 2;
    eje.add(a);
  }
  grupo.add(eje);
  const mitad = Math.tan(THREE.MathUtils.degToRad(camara.fov / 2)) * Math.min(camara.aspect, 1.2);
  objetivoDist = Math.max((d.r * (d.anillo ? 2.5 : 1.4)) / mitad, d.r * 2.6);
  camara.position.setLength(objetivoDist);
  controles.minDistance = d.r * 1.8;
  controles.maxDistance = objetivoDist * 2.4;
  sol.intensity = id === 'sol' ? 0.0 : 3.0;
  document.getElementById('c').dataset.cuerpo = id;
}

function ajustar() {
  const w = lienzo.clientWidth || window.innerWidth, h = lienzo.clientHeight || window.innerHeight;
  renderer.setSize(w, h, false);
  camara.aspect = w / h; camara.updateProjectionMatrix();
}
window.addEventListener('resize', () => { ajustar(); const a = actual; actual = null; if (a) mostrar(a); });

function enviar(m) {
  const s = JSON.stringify(m);
  if (window.ReactNativeWebView) window.ReactNativeWebView.postMessage(s);
  else if (window.parent && window.parent !== window) window.parent.postMessage(s, '*');
}
function recibir(ev) {
  let m = ev.data;
  if (typeof m === 'string') { try { m = JSON.parse(m); } catch (e) { return; } }
  if (!m || typeof m !== 'object') return;
  if (m.tipo === 'mostrar') mostrar(m.id);
  if (m.tipo === 'giro') tiempoGiro = !!m.valor;
  if (m.tipo === 'reiniciar') { camara.position.set(0, 0.12, 1).setLength(objetivoDist); controles.update(); }
}
window.addEventListener('message', recibir);
document.addEventListener('message', recibir); // Android WebView

// toque corto (sin arrastrar) = señal para sonido; arrastrar = girar a mano
let abajo = null, ultimoZoom = camara.position.length(), tZoom = 0;
lienzo.addEventListener('pointerdown', (e) => { abajo = { x: e.clientX, y: e.clientY, t: performance.now() }; });
lienzo.addEventListener('pointerup', (e) => {
  if (abajo && Math.hypot(e.clientX - abajo.x, e.clientY - abajo.y) < 6 && performance.now() - abajo.t < 350) enviar({ tipo: 'toque' });
  else enviar({ tipo: 'arrastre' });
  abajo = null;
});

let t0 = performance.now();
function bucle(t) {
  const dt = Math.min(0.05, (t - t0) / 1000); t0 = t;
  if (cuerpo && tiempoGiro) cuerpo.rotation.y += dt * (DATOS[actual].giro);
  fondo.rotation.y += dt * 0.004;
  controles.update();
  const z = camara.position.length();
  if (Math.abs(z - ultimoZoom) > 0.25 && t - tZoom > 400) { enviar({ tipo: 'zoom' }); tZoom = t; }
  if (Math.abs(z - ultimoZoom) > 0.25) ultimoZoom = z;
  renderer.render(escena, camara);
  requestAnimationFrame(bucle);
}
ajustar();
mostrar('tierra');
requestAnimationFrame(bucle);
window.__mostrar = mostrar;
enviar({ tipo: 'listo' });
