import React, { useLayoutEffect, useMemo, useRef } from "react";
import { interpolate, Easing, random } from "remotion";
import * as THREE from "three";
import { geoEquirectangular, geoPath, geoGraticule10 } from "d3-geo";
import { feature } from "topojson-client";
import land from "world-atlas/land-50m.json";
export { THREE };
export const io = Easing.inOut(Easing.cubic), out = Easing.out(Easing.cubic), lin = Easing.linear, back = Easing.out(Easing.back(1.6));
export const k = (t: number, a: number, b: number, x = 0, y = 1, e: (n: number) => number = io) => interpolate(t, [a, b], [x, y], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: e });
export type Stage = { scene: THREE.Scene; cam: THREE.PerspectiveCamera; update: (t: number) => void };
/** Draws a three.js stage for time t and gives back a 3D-to-pixel projector. */
export const useStage = (build: () => Stage, t: number) => {
  const st = useMemo(build, []); const ref = useRef<HTMLCanvasElement>(null); const r = useRef<THREE.WebGLRenderer | null>(null);
  st.update(t); st.cam.updateMatrixWorld(); st.scene.updateMatrixWorld();
  useLayoutEffect(() => { if (!r.current) { r.current = new THREE.WebGLRenderer({ canvas: ref.current!, alpha: true, antialias: true, preserveDrawingBuffer: true }); r.current.setPixelRatio(1); r.current.shadowMap.enabled = true; r.current.shadowMap.type = THREE.PCFSoftShadowMap; r.current.setSize(1920, 1080, false); } r.current.render(st.scene, st.cam); });
  useLayoutEffect(() => () => { r.current?.dispose(); r.current?.forceContextLoss(); r.current = null; }, []);
  const project = (v: THREE.Vector3) => { const p = v.clone().project(st.cam); return { x: (p.x + 1) * 960, y: (1 - p.y) * 540 }; };
  return { canvas: <canvas ref={ref} width={1920} height={1080} style={{ position: "absolute", inset: 0, width: 1920, height: 1080 }} />, project };
};
export const camera = (fov: number, cx = 1080, cy = 520) => { const c = new THREE.PerspectiveCamera(fov, 1920 / 1080, 0.02, 400); c.setViewOffset(1920, 1080, 960 - cx, 540 - cy, 1920, 1080); return c; };
export const lights = (s: THREE.Scene, sky = 0xffffff, ground = 0x667788, a = 1.6, sun = 0xffffff, b = 2.2, p: [number, number, number] = [4, 5, 6]) => { s.add(new THREE.HemisphereLight(sky, ground, a)); const d = new THREE.DirectionalLight(sun, b); d.position.set(...p); s.add(d); return d; };
export const mat = (c: string, flat = false) => new THREE.MeshLambertMaterial({ color: c, flatShading: flat });
export const ll = (lon: number, lat: number, r = 1) => { const f = ((90 - lat) * Math.PI) / 180, h = ((lon + 180) * Math.PI) / 180; return new THREE.Vector3(-r * Math.sin(f) * Math.cos(h), r * Math.cos(f), r * Math.sin(f) * Math.sin(h)); };
export const earth = (ocean: string, ground: string, grid: string, edge: string) => {
  const c = document.createElement("canvas"); c.width = 4096; c.height = 2048; const g = c.getContext("2d")!; g.fillStyle = ocean; g.fillRect(0, 0, 4096, 2048);
  const pr = geoEquirectangular().translate([2048, 1024]).scale(4096 / (2 * Math.PI)); const pa = geoPath(pr, g);
  g.strokeStyle = grid; g.lineWidth = 2.5; g.beginPath(); pa(geoGraticule10()); g.stroke();
  g.fillStyle = ground; g.strokeStyle = edge; g.lineWidth = 4; g.beginPath(); pa(feature(land as any, (land as any).objects.land) as any); g.fill(); g.stroke();
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4; return new THREE.Mesh(new THREE.SphereGeometry(1, 96, 64), new THREE.MeshLambertMaterial({ map: tx }));
};
export const airliner = (body: string, accent: string, dark: string) => {
  const g = new THREE.Group(), B = mat(body), A = mat(accent), D = mat(dark);
  const f = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 3.4, 28), B); f.rotation.z = Math.PI / 2; g.add(f);
  const n = new THREE.Mesh(new THREE.SphereGeometry(0.34, 28, 18), B); n.scale.set(1.9, 1, 1); n.position.x = 1.7; g.add(n);
  const tl = new THREE.Mesh(new THREE.ConeGeometry(0.34, 1.25, 28), B); tl.rotation.z = Math.PI / 2; tl.position.set(-2.32, 0.0, 0); g.add(tl);
  const cock = new THREE.Mesh(new THREE.SphereGeometry(0.345, 24, 12, 0, Math.PI * 2, 0.5, 0.42), D); cock.scale.set(1.5, 1, 1); cock.position.x = 1.78; cock.rotation.z = -0.62; g.add(cock);
  const ex = (pts: [number, number][], th: number, m: THREE.Material) => { const s = new THREE.Shape(); pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); return new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: th, bevelEnabled: false }), m); };
  for (const s of [1, -1]) {
    const w = ex([[0.75, 0], [-0.35, 0], [-1.25, 2.75], [-0.85, 2.75]], 0.07, B); w.rotation.x = s * Math.PI / 2 - s * 0.09; w.position.set(0.1, -0.12, s * 0.2); g.add(w);
    const tip = ex([[-0.85, 0], [-1.25, 0], [-1.45, 0.34], [-1.25, 0.34]], 0.05, A); tip.position.set(0.1, 0.1, s * 2.93); g.add(tip);
    const h = ex([[0.2, 0], [-0.35, 0], [-0.75, 1.05], [-0.5, 1.05]], 0.05, B); h.rotation.x = s * Math.PI / 2; h.position.set(-2.15, 0.1, s * 0.1); g.add(h);
    const e = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.16, 0.72, 20), A); e.rotation.z = -Math.PI / 2; e.position.set(0.42, -0.4, s * 1.0); g.add(e); const ef = new THREE.Mesh(new THREE.CircleGeometry(0.165, 20), D); ef.rotation.y = Math.PI / 2; ef.position.set(0.785, -0.4, s * 1.0); g.add(ef);
    for (let i = 0; i < 17; i++) { const q = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.1, 0.02), D); q.position.set(1.4 - i * 0.18, 0.09, s * 0.332); g.add(q); }
    const st = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.05, 0.02), A); st.position.set(0, -0.06, s * 0.336); g.add(st);
  }
  const fin = ex([[0.35, 0], [-0.65, 0], [-1.0, 1.15], [-0.6, 1.15]], 0.06, A); fin.position.set(-1.75, 0.2, -0.03); g.add(fin); return g;
};
export const cloud = (seed: string, c: string) => { const g = new THREE.Group(); for (let i = 0; i < 6; i++) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.5 + random(seed + i) * 0.45, 1), mat(c, true)); m.position.set((i - 2.5) * 0.55, random(seed + "y" + i) * 0.35 + (i > 1 && i < 4 ? 0.25 : 0), (random(seed + "z" + i) - 0.5) * 0.6); g.add(m); } return g; };
export const mountain = (H: number, R: number, seed: string, rock: string, rock2: string, snow: string, line: number) => {
  const N = 26, Q = 15, pts: THREE.Vector3[][] = []; for (let q = 0; q <= Q; q++) { const r = q / Q, row: THREE.Vector3[] = []; for (let n = 0; n < N; n++) { const a = (n / N) * 6.2832 + (q % 2 ? 0.12 : 0); const ridge = 0.5 + 0.5 * Math.sin(a * 5 + random(seed) * 6); const j = (random(`${seed}${q}-${n}`) - 0.5); const h = q === 0 ? H : H * Math.max(0, Math.pow(1 - r, 1.25) * (0.86 + 0.2 * ridge * Math.sin(r * 3.14)) + j * 0.07 * Math.sin(r * 3.14)); row.push(new THREE.Vector3(Math.cos(a) * R * r * (1 + j * 0.1 * (q ? 1 : 0)), q === Q ? 0 : h, Math.sin(a) * R * r * (1 + j * 0.1 * (q ? 1 : 0)))); } pts.push(row); }
  const v: number[] = [], col: number[] = [], C1 = new THREE.Color(rock), C2 = new THREE.Color(rock2), S = new THREE.Color(snow); const tri = (a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3, s: string) => { [a, b, c].forEach((p) => v.push(p.x, p.y, p.z)); const h = (a.y + b.y + c.y) / 3 / H; const cc = h > line + (random(s) - 0.5) * 0.16 ? S : random(s + "r") > 0.5 ? C1 : C2; for (let i = 0; i < 3; i++) col.push(cc.r, cc.g, cc.b); };
  for (let q = 0; q < Q; q++) for (let n = 0; n < N; n++) { const m = (n + 1) % N; tri(pts[q][n], pts[q + 1][m], pts[q + 1][n], `${seed}a${q}${n}`); if (q) tri(pts[q][n], pts[q][m], pts[q + 1][m], `${seed}b${q}${n}`); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(v, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals(); return new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, side: THREE.DoubleSide }));
};
export const climber = (coat: string, dark: string, flag: string) => { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.CapsuleGeometry(0.13, 0.22, 4, 10), mat(coat)); b.position.y = 0.42; g.add(b); const h = new THREE.Mesh(new THREE.SphereGeometry(0.1, 14, 10), mat("#E8B68E")); h.position.y = 0.74; g.add(h); const hat = new THREE.Mesh(new THREE.SphereGeometry(0.108, 14, 8, 0, 6.3, 0, 1.4), mat(flag)); hat.position.y = 0.76; g.add(hat); for (const s of [-1, 1]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.3, 8), mat(dark)); l.position.set(s * 0.065, 0.14, 0); g.add(l); } const p = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 1.2, 6), mat(dark)); p.position.set(0.27, 0.6, 0); g.add(p); const f = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.26, 6, 1), new THREE.MeshLambertMaterial({ color: flag, side: THREE.DoubleSide })); f.name = "flag"; f.position.set(0.5, 1.05, 0); g.add(f); return g; };

/** soft rim of air around a sphere */
export const glow = (r: number, color: string, power: number, gain: number) => new THREE.Mesh(new THREE.SphereGeometry(r, 128, 96), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { c: { value: new THREE.Color(color) }, p: { value: power }, g: { value: gain } }, vertexShader: "varying vec3 n; varying vec3 v; void main(){ vec4 m = modelViewMatrix * vec4(position,1.0); n = normalize(normalMatrix * normal); v = normalize(-m.xyz); gl_Position = projectionMatrix * m; }", fragmentShader: "uniform vec3 c; uniform float p; uniform float g; varying vec3 n; varying vec3 v; void main(){ float f = pow(1.0 - abs(dot(n, v)), p); float e = smoothstep(0.0, 0.16, abs(dot(n, v))); gl_FragColor = vec4(c, f * e * g); }" }));
