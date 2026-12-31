import { BufferAttribute, BufferGeometry, Mesh, NoBlending, ShaderMaterial, Vector2 } from "three";

/**
 * The macro shot of the iris. The portrait only holds about 19 pixels of it, so past a few
 * times magnification this draws the detail a camera would find there, in the same dark brown.
 * It is transparent outside the iris (the photo shows through) and turns into the page colour
 * inside the pupil, where the star field takes over.
 */
export type EyeView = {
  /** Iris centre and radius in CSS pixels, and the pupil radius as a fraction of the iris. */
  x: number; y: number; radius: number; pupil: number;
  /** 0..1: how far the drawn iris has replaced the photo's. */
  show: number;
  /** 0..1: how close the macro shot is, which is what lets light into the iris. */
  near: number;
  /** 0..1: progress through the pupil and out of the short passage behind it. */
  pass: number;
};

export function createEyePass() {
  const uniforms = {
    uTime: { value: 0 }, uCentre: { value: new Vector2() }, uRadius: { value: 1 }, uPupil: { value: 0.4 },
    uShow: { value: 0 }, uNear: { value: 0 }, uPass: { value: 0 }, uLook: { value: new Vector2() },
  };
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
  const material = new ShaderMaterial({
    uniforms, depthTest: false, depthWrite: false, blending: NoBlending,
    vertexShader: /* glsl */ `void main(){ gl_Position = vec4(position.xy, 0., 1.); }`,
    fragmentShader: /* glsl */ `
      uniform float uTime, uRadius, uPupil, uShow, uPass, uNear; uniform vec2 uCentre, uLook;
      const vec3 PAGE = vec3(.0431,.0431,.0549);
      float hash(vec3 p){ p = fract(p*.3183099+.1); p *= 17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
      float vn(vec3 x){ vec3 i=floor(x), f=fract(x); f=f*f*(3.-2.*f);
        return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x), mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x), f.y),
                   mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x), mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x), f.y), f.z); }
      // Strands run outwards: busy around the circle, slow along the radius.
      float strands(vec2 d, float s){
        float w = (vn(vec3(d*6., s*3.5)) - .5) * .085;
        d = mat2(cos(w),-sin(w),sin(w),cos(w)) * d;
        return vn(vec3(d*14., s*1.6))*.34 + vn(vec3(d*38., s*2.2+5.))*.32 + vn(vec3(d*92., s*3.0+9.))*.22 + vn(vec3(d*190., s*4.+13.))*.12; }
      float ridge(vec3 p){ return 1. - abs(vn(p)*2.-1.); }

      void main(){
        vec2 px = gl_FragCoord.xy - uCentre;
        vec2 u = px / uRadius;
        float r = length(u);
        vec2 d = u / max(r, 1e-4);

        // ---- iris
        float s = clamp((r - uPupil) / (1. - uPupil), 0., 1.);
        float f = strands(d, s);
        float fine = smoothstep(.34, .70, f);
        float frill = .27 + (vn(vec3(d*9., 2.)) - .5) * .13;
        float ridgeLine = exp(-pow((s - frill) * 11., 2.));
        float inner = 1. - smoothstep(frill - .05, frill + .10, s);
        float pits = smoothstep(.62, .80, vn(vec3(d*8., s*5.+20.))) * smoothstep(.30, .45, s) * (1. - smoothstep(.70, .9, s));
        vec3 iris = mix(vec3(.034,.024,.019), vec3(.150,.098,.068), fine);
        iris = mix(iris, vec3(.215,.140,.092) * (.45 + .75*fine), inner*.55);
        iris += vec3(.22,.145,.095) * ridgeLine * (.25 + .75*fine) * .55;
        iris += vec3(.34,.24,.165) * pow(fine, 4.) * .28 * (1. - s);
        iris *= 1. - pits*.62;
        iris *= .93 + .07*sin(s*46. + vn(vec3(d*5., 1.))*7.);
        // Light falls from the upper left, so the far side of the bowl catches it.
        vec2 key = normalize(vec2(-.62, .78));
        iris *= .62 + .62*smoothstep(-.9, 1., dot(u, -key)) + .16*fine;
        // The blue and red lamps of the portrait, just enough to belong to the same shot.
        iris += vec3(.10,.20,.42) * pow(max(0., -u.x), 2.) * (.10 + .22*fine);
        iris += vec3(.44,.07,.09) * pow(max(0., u.x), 2.) * (.10 + .20*fine);
        iris *= 1. - .86*smoothstep(.70, 1.0, r);
        // Shadow of the upper lid, tilted with the head.
        vec2 lid = mat2(.956,-.292,.292,.956) * u;
        iris *= 1. - .72*smoothstep(-.05, .92, lid.y);
        // From a distance his eyes read almost black; the brown only opens up in the macro shot.
        iris *= mix(.30, 1.25, uNear);

        // ---- pupil: a soft, slightly frayed edge
        float fray = (f - .5) * .035 + (vn(vec3(d*24., 3.)) - .5) * .018;
        float hole = 1. - smoothstep(uPupil - .035, uPupil + .03, r + fray);
        vec3 col = mix(iris, PAGE*.55, hole);
        col = mix(col, vec3(.10,.052,.03)*(.5+fine), (1. - hole) * exp(-max(0., r - uPupil)*46.) * .55 * uNear);

        // ---- behind the pupil: a short dark-red passage with fine vessels, then open space
        float h = r / uPupil;
        float wall = log(max(length(px), 1.)) * 1.7 - log(uRadius) * 1.0;
        vec3 v = vec3(d*3.1, wall*1.15);
        v += (vec3(vn(v*1.7), vn(v*1.7+11.), vn(v*1.7+23.)) - .5) * 1.1;
        float vessels = pow(ridge(v), 16.) + .5*pow(ridge(v*2.1 + 4.), 20.);
        float passage = smoothstep(.0, .35, uPass) * (1. - smoothstep(.55, 1., uPass));
        vec3 glow = vec3(.20,.026,.034) * smoothstep(.25, 1.05, h) * (.45 + .30*vn(vec3(d*2., wall*1.5)));
        glow += vec3(.40,.06,.06) * vessels * smoothstep(.45, .95, h) * .32;
        col = mix(col, mix(PAGE*.55, PAGE, smoothstep(.1,.8,uPass)) + glow*passage, hole);

        // ---- cornea: one soft window and a faint sheen, sliding against the iris as you move closer
        float near = 1. + uPass*1.6;
        vec2 c = mat2(.95,.31,-.31,.95) * (u - (vec2(-.30,.33) - uLook*.05) * near) / near;
        vec2 q = abs(c) - vec2(.085,.060);
        float pane = 1. - smoothstep(-.012, .030, length(max(q,0.)) + min(max(q.x,q.y),0.) - .02);
        float bars = smoothstep(.004, .012, abs(c.x)) * smoothstep(.004, .012, abs(c.y));
        float sheen = exp(-dot(c,c)*9.) * .10 + pow(max(0., 1. - abs(r-.80)*6.), 2.) * smoothstep(.1, .9, dot(d,-key)) * .05;
        float glass = mix(.18, .85, uNear) * uShow * (1. - smoothstep(.0, .45, uPass));
        col += vec3(.80,.88,1.) * (pane*(.35+.65*bars)*.62 + sheen) * glass;

        // ---- edges: the rim is out of focus, and his own upper lid stays in front
        float soft = .20*(1. - uNear);
        float a = 1. - smoothstep(.88 - soft, 1.10 + soft*.5, r + (vn(vec3(d*4., 8.)) - .5)*.05);
        a *= 1. - smoothstep(.56, .92, lid.y + .12*lid.x*lid.x);
        a *= 1. - smoothstep(.70, 1.02, -lid.y + .10*lid.x*lid.x);
        a *= smoothstep(0., .55, uShow);
        a = max(a, step(1., uPass));
        gl_FragColor = vec4(clamp(col, 0., 1.) * a, a);
      }`,
  });
  const mesh = new Mesh(geometry, material);
  mesh.frustumCulled = false;
  mesh.renderOrder = -1;
  return {
    mesh, uniforms,
    dispose() { geometry.dispose(); material.dispose(); },
  };
}
