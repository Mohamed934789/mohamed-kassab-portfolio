import {
  AdditiveBlending, BufferAttribute, BufferGeometry, Color, Group, LineSegments, PerspectiveCamera,
  Points, Scene, ShaderMaterial, WebGLRenderer,
} from "three";
import { createEyePass, type EyeView } from "./eye-pass";

/**
 * One particle cloud, three shapes: a tunnel of raw data, a layered network,
 * and a cursor (the "agent"). `render(q)` takes the scroll position, 0 to 1.
 */
const LAYERS = [6, 10, 14, 14, 10, 6, 3];
const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

function networkNodes() {
  const layers: [number, number, number][][] = [];
  LAYERS.forEach((n, l) => {
    const x = (l - (LAYERS.length - 1) / 2) * 4.6;
    const row: [number, number, number][] = [];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + l * 0.6;
      const r = 1.6 + n * 0.36 * (i % 2 ? 1 : 0.62);
      row.push([x, Math.cos(a) * r, Math.sin(a) * r]);
    }
    layers.push(row);
  });
  return layers;
}

const CURSOR: [number, number][] = [[0, 0], [0, 13.5], [3.6, 10.4], [9.6, 10]];
function inCursor(x: number, y: number) {
  let inside = false;
  for (let i = 0, j = CURSOR.length - 1; i < CURSOR.length; j = i++) {
    const [xi, yi] = CURSOR[i], [xj, yj] = CURSOR[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

export function createNeuralScene(canvas: HTMLCanvasElement, light: boolean) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: false, powerPreference: "high-performance" });
  // Clear to nothing: until the pupil has opened, the photo shows through around the iris.
  renderer.setClearColor(new Color("#0b0b0e"), 0);
  const eye = createEyePass();
  const scene = new Scene();
  const camera = new PerspectiveCamera(62, 1, 0.1, 160);
  const COUNT = light ? 3600 : 11000;

  const data = new Float32Array(COUNT * 3), net = new Float32Array(COUNT * 3), act = new Float32Array(COUNT * 3);
  const seed = new Float32Array(COUNT * 2);
  const nodes = networkNodes();
  const flat = nodes.flat();
  for (let i = 0; i < COUNT; i++) {
    const a = Math.random() * Math.PI * 2;
    const r = 3.2 + Math.pow(Math.random(), 0.7) * 17;
    data.set([Math.cos(a) * r, Math.sin(a) * r, -Math.random() * 120], i * 3);
    const n = flat[(Math.random() * flat.length) | 0];
    const s = Math.pow(Math.random(), 2.2) * 0.62, b = Math.random() * 6.283, c = Math.acos(2 * Math.random() - 1);
    net.set([n[0] + s * Math.sin(c) * Math.cos(b), n[1] + s * Math.sin(c) * Math.sin(b), n[2] + s * Math.cos(c)], i * 3);
    let x = 0, y = 0;
    if (Math.random() < 0.5) {
      const e = (Math.random() * CURSOR.length) | 0, p = CURSOR[e], q = CURSOR[(e + 1) % CURSOR.length], t = Math.random();
      x = p[0] + (q[0] - p[0]) * t; y = p[1] + (q[1] - p[1]) * t;
    } else do { x = Math.random() * 9.6; y = Math.random() * 13.5; } while (!inCursor(x, y));
    act.set([(x - 4) * 0.95, (6.6 - y) * 0.95, (Math.random() - 0.5) * 2.4], i * 3);
    seed.set([Math.random(), Math.random()], i * 2);
  }

  const uniforms = {
    uTime: { value: 0 }, uTravel: { value: 0 }, uNet: { value: 0 }, uAct: { value: 0 }, uWarp: { value: 0 },
    uAlpha: { value: 1 }, uPx: { value: 1 }, uSpin: { value: 0 }, uFit: { value: 1 }, uSide: { value: 0 },
    uHole: { value: 1e5 }, uCentre: eye.uniforms.uCentre, uIn: { value: 1 },
  };
  const spinGlsl = /* glsl */ `
    uniform float uTime, uTravel, uNet, uAct, uWarp, uPx, uSpin, uFit, uSide;
    vec3 turn(vec3 p, float a){ float c=cos(a), s=sin(a); return vec3(c*p.x+s*p.z, p.y, -s*p.x+c*p.z); }`;
  const cloud = new BufferGeometry();
  cloud.setAttribute("position", new BufferAttribute(data, 3));
  cloud.setAttribute("aNet", new BufferAttribute(net, 3));
  cloud.setAttribute("aAct", new BufferAttribute(act, 3));
  cloud.setAttribute("aSeed", new BufferAttribute(seed, 2));
  const points = new Points(cloud, new ShaderMaterial({
    uniforms, transparent: true, depthWrite: false, blending: AdditiveBlending,
    vertexShader: /* glsl */ `${spinGlsl}
      attribute vec3 aNet, aAct; attribute vec2 aSeed;
      varying vec3 vC; varying float vA;
      float stag(float k){ return smoothstep(aSeed.x*.45, aSeed.x*.45+.55, k); }
      void main(){
        vec3 d = position;
        d.z = -mod(-d.z - uTravel, 120.);
        float tw = d.z*.02 + uTime*.05;
        d.xy = mat2(cos(tw),-sin(tw),sin(tw),cos(tw)) * d.xy;
        vec3 n = turn(aNet*uFit*1.12, uSpin) + vec3(uSide*2.,2.6,-24.);
        vec3 c = turn(aAct*uFit, sin(uTime*.7)*.45) + vec3(uSide*8.,1.6-uSide*1.2,-19.);
        float kn = stag(uNet), kc = stag(uAct);
        vec3 p = mix(d, n, kn);
        p = mix(p, c, kc);
        float mid = kn*(1.-kn)*4.*(1.-uAct) + kc*(1.-kc)*4.;
        p += mid * 1.7 * vec3(sin(aSeed.y*40.+uTime), cos(aSeed.x*50.+uTime*1.2), sin(aSeed.y*70.));
        p.z += uWarp*uWarp*(16.+aSeed.x*22.);
        p.xy *= 1. + uWarp*aSeed.y*1.6;
        vec4 mv = modelViewMatrix * vec4(p,1.);
        gl_Position = projectionMatrix * mv;
        float tws = .65 + .35*sin(uTime*2.4 + aSeed.x*60.);
        float size = mix(.10+.16*aSeed.y*aSeed.y, .10, max(kn,kc));
        gl_PointSize = clamp(size * uPx / max(.4,-mv.z), 1., 46.);
        vec3 cold = mix(vec3(.35,.60,1.), vec3(.92,.95,1.), step(.6,aSeed.y));
        cold = mix(cold, vec3(.95,.28,.32), step(.93,aSeed.x));
        float side = clamp(aNet.x/28.+.5, 0., 1.);
        vec3 mind = mix(vec3(.30,.58,1.), vec3(.95,.27,.30), smoothstep(.25,.8,side));
        vec3 hot = mix(vec3(.85,.13,.17), vec3(1.,.55,.55), aSeed.y);
        vC = mix(mix(cold, mind, kn), hot, kc);
        float fog = smoothstep(-118., -30., p.z);
        vA = mix(fog*tws, .62*tws, max(kn,kc)) * smoothstep(-.3,-2.2,mv.z);
      }`,
    fragmentShader: /* glsl */ `
      uniform float uAlpha, uHole, uIn; uniform vec2 uCentre; varying vec3 vC; varying float vA;
      void main(){ float r=length(gl_PointCoord-.5)*2.; float g=exp(-r*r*3.2)*step(r,1.);
        // The stars live behind the pupil, so its edge hides them.
        float seen = uIn * (1. - smoothstep(uHole*.55, uHole*.98, length(gl_FragCoord.xy - uCentre)));
        gl_FragColor=vec4(vC*(g+pow(g,6.)*.8), g*vA*uAlpha*seen); }`,
  }));
  points.frustumCulled = false;

  const seg: number[] = [], along: number[] = [], rand: number[] = [];
  for (let l = 0; l < nodes.length - 1; l++)
    nodes[l].forEach((a) => nodes[l + 1].forEach((b) => {
      if (Math.random() > (light ? 0.34 : 0.52)) return;
      const r = Math.random();
      seg.push(...a, ...b); along.push(l, l + 1); rand.push(r, r);
    }));
  const wires = new BufferGeometry();
  wires.setAttribute("position", new BufferAttribute(new Float32Array(seg), 3));
  wires.setAttribute("aT", new BufferAttribute(new Float32Array(along), 1));
  wires.setAttribute("aR", new BufferAttribute(new Float32Array(rand), 1));
  const lines = new LineSegments(wires, new ShaderMaterial({
    uniforms, transparent: true, depthWrite: false, blending: AdditiveBlending,
    vertexShader: /* glsl */ `${spinGlsl}
      attribute float aT, aR; varying float vT, vR;
      void main(){ vT=aT; vR=aR; vec3 p=turn(position*uFit*1.12,uSpin)+vec3(uSide*2.,2.6,-24.);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.); }`,
    fragmentShader: /* glsl */ `
      uniform float uTime, uNet, uAct, uAlpha; varying float vT, vR;
      void main(){
        float k = vT/${LAYERS.length - 1}.;
        float wave = fract(uTime*.26 + vR*.5) * 1.5 - .2;
        float pulse = exp(-pow((k-wave)*16.,2.));
        vec3 c = mix(vec3(.30,.55,1.), vec3(.95,.27,.30), smoothstep(.25,.8,k));
        float on = smoothstep(.62,1.,uNet)*(1.-smoothstep(0.,.35,uAct));
        gl_FragColor = vec4(c*(1.+pulse*2.4), (.10+pulse*.75)*on*uAlpha); }`,
  }));
  lines.frustumCulled = false;
  const group = new Group();
  group.add(points, lines);
  scene.add(eye.mesh, group);

  let mx = 0, my = 0, time = 0, last = performance.now(), ratio = 1, tall = 1;
  return {
    resize(w: number, h: number) {
      const dpr = Math.min(light ? 1.5 : 1.75, window.devicePixelRatio || 1);
      ratio = dpr;
      tall = h;
      renderer.setPixelRatio(dpr);
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      uniforms.uPx.value = h * dpr * 1.25;
      // Narrow screens see less width, so shrink the network to fit.
      uniforms.uFit.value = Math.min(1, Math.max(0.5, (w / h) * 0.72));
      // Wide screens have room beside the headline, so the shapes move over.
      uniforms.uSide.value = smooth(1, 1.5, w / h);
    },
    render(q: number, pointerX: number, pointerY: number, view: EyeView) {
      const now = performance.now();
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      time += dt;
      mx += (pointerX - mx) * 0.05;
      my += (pointerY - my) * 0.05;
      const through = view.pass >= 1;
      const e = eye.uniforms;
      e.uTime.value = time;
      e.uCentre.value.set(view.x * ratio, (tall - view.y) * ratio);
      e.uRadius.value = view.radius * ratio;
      e.uPupil.value = view.pupil + Math.sin(time * 1.7) * 0.006;
      e.uShow.value = view.show;
      e.uNear.value = view.near;
      e.uPass.value = view.pass;
      e.uLook.value.set(mx, -my);
      // Once through, the iris is behind the camera: a plain clear is cheaper than drawing it.
      eye.mesh.visible = !through;
      renderer.setClearAlpha(through ? 1 : 0);
      uniforms.uHole.value = through ? 1e5 : view.radius * ratio * view.pupil;
      uniforms.uIn.value = through ? 1 : smooth(0.12, 0.8, view.pass);
      uniforms.uTime.value = time;
      uniforms.uTravel.value = time * 5 + q * 90;
      uniforms.uNet.value = smooth(0.3, 0.5, q);
      uniforms.uAct.value = smooth(0.62, 0.78, q);
      uniforms.uWarp.value = smooth(0.88, 1, q);
      uniforms.uAlpha.value = 1 - smooth(0.95, 1, q);
      uniforms.uSpin.value = -0.75 + smooth(0.34, 0.72, q) * 1.35 + mx * 0.25;
      camera.position.set(mx * 1.1, -my * 0.8, 0);
      camera.rotation.set(-my * 0.04, -mx * 0.05, Math.sin(time * 0.2) * 0.02);
      renderer.render(scene, camera);
    },
    dispose() {
      cloud.dispose(); wires.dispose(); eye.dispose();
      (points.material as ShaderMaterial).dispose(); (lines.material as ShaderMaterial).dispose();
      renderer.dispose();
    },
  };
}
export type NeuralScene = ReturnType<typeof createNeuralScene>;
