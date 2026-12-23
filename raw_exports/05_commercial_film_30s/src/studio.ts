import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { led, vertex } from "./shaders";

export const formats = [
  { name: "Portrait", label: "3:4", w: 1080, h: 1440 },
  { name: "Reels", label: "9:16", w: 1080, h: 1920 },
  { name: "Cinema", label: "16:9", w: 1920, h: 1080 },
];
export type Format = (typeof formats)[number];
export type Media = HTMLVideoElement | HTMLImageElement;
export const ease = (a: number, b: number, t: number) => THREE.MathUtils.smoothstep(t, a, b);
const mix = THREE.MathUtils.lerp;

// World units are millimeters; y=0 is the studio floor.
function shot(t: number, aspect: number) {
  const wide = aspect > 1;
  const tall = aspect < 0.65;
  const fold = ease(5.85, 8.24, t);
  const pull = ease(19.3, 23.48, t);
  const recede = ease(24.85, 27.6, t);
  const first = ease(20.2, 21.68, t),
    last = ease(21.76, 23.48, t);
  const opening = ease(0, 4.93, t);
  const push = ease(9.28, 10.3, t);
  // target, vertical framing span, yaw, elevation, roll, screen-space anchor
  const frame =
    t < 5
      ? [
          -320,
          2047,
          20,
          mix(175, wide ? 475 : 455, opening),
          mix(-1.49, -0.53, opening),
          0.15,
          mix(-0.02, -0.065, opening),
          wide ? 0.55 : 0.185,
          mix(0.06, wide ? 0.36 : 0.475, ease(0, 2.6, t)),
        ]
      : t < 10
        ? [
            0,
            mix(580, 1020, fold) + push * 210,
            0,
            mix(mix(tall ? 2210 : 1840, tall ? 3430 : 3030, fold), 710, push),
            mix(-1.18, 0.26, ease(4.6, 10.9, t)),
            -0.035 - 0.08 * fold,
            0,
            0.5,
            0.565,
          ]
        : t < 15
          ? [
              mix(-12, 9, ease(9, 16, t)),
              1413 + 5 * (t - 12),
              20,
              wide ? 55 : 78,
              -0.42 + 0.042 * (t - 10),
              -0.37,
              -0.24,
              0.5,
              0.5,
            ]
          : [
              0,
              mix(1110, 1025, pull),
              0,
              mix(
                mix(1480, wide ? 2410 : 2650, ease(14, 20, t)),
                Math.max(2820, 4360 / aspect),
                pull,
              ) *
                (1 + recede * 0.86),
              mix(mix(-0.79, -0.13, ease(14, 21, t)), 0.025, pull),
              mix(-0.38, 0.015, pull),
              mix(-0.12, 0, ease(15, 20, t)),
              mix(wide ? 0.675 : 0.795, 0.5, ease(19, 20.95, t)),
              mix(0.52, wide ? 0.595 : 0.575, pull),
            ];
  const gap = mix(646, 640.2, ease(23.45, 24.02, t));
  const xs = [-2, -1, 0, 1, 2, 3].map((i) => {
    const enter = i === 0 ? 1 : Math.abs(i) === 1 ? first : last;
    return (i - 0.5 * last) * gap + Math.sign(i) * (1 - enter) * 3700;
  });
  const hinge = t < 5 ? 0 : -Math.PI * (1 - fold) - 0.018 * Math.sin(Math.PI * ease(8.24, 8.52, t));
  return { frame, xs, hinge };
}

export function createStudio(canvas: HTMLCanvasElement, image: HTMLImageElement) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(33, 1, 1, 40000);
  const gl = canvas.getContext("webgl2", {
    alpha: true,
    antialias: true,
    preserveDrawingBuffer: true,
  });
  const renderer = gl
    ? new THREE.WebGLRenderer({ canvas, context: gl, alpha: true, antialias: true })
    : null;
  const fallback = !renderer ? canvas.getContext("2d") : null;
  const silk: THREE.Texture = new THREE.Texture(image);
  silk.needsUpdate = true;
  const uniforms = {
    time: { value: 0 },
    wall: { value: 0 },
    custom: { value: 0 },
    mediaAspect: { value: 2 / 3 },
    source: { value: silk },
  };
  let media: Media | null = null;
  function setMedia(input: Media | null) {
    if (media) uniforms.source.value.dispose();
    media = input;
    const isClip = input instanceof HTMLVideoElement;
    const texture = !input
      ? silk
      : isClip
        ? new THREE.VideoTexture(input)
        : new THREE.Texture(input);
    texture.needsUpdate = true;
    uniforms.source.value = texture;
    uniforms.custom.value = input ? 1 : 0;
    uniforms.mediaAspect.value = !input
      ? 2 / 3
      : isClip
        ? input.videoWidth / input.videoHeight
        : input.naturalWidth / input.naturalHeight;
  }

  const metal = new THREE.MeshStandardMaterial({
    color: 0x454952,
    metalness: 0.81,
    roughness: 0.29,
  });
  const polished = new THREE.MeshStandardMaterial({
    color: 0xa3a4aa,
    metalness: 0.68,
    roughness: 0.23,
  });
  const dark = new THREE.MeshStandardMaterial({
    color: 0x1a1b21,
    roughness: 0.48,
    metalness: 0.46,
  });
  const rubber = new THREE.MeshStandardMaterial({ color: 0x111116, roughness: 0.86 });
  const rim = new THREE.MeshBasicMaterial({ color: 0xff273a });
  const key = new THREE.DirectionalLight(0xe7edff, 3.7);
  key.position.set(-5, 8, 3);
  const red = new THREE.DirectionalLight(0xff0925, 6);
  red.position.set(-4, 1, -6);
  const edge = new THREE.DirectionalLight(0xffeeee, 4);
  edge.position.set(6, 2, -3);
  const glint = new THREE.PointLight(0xff1826, 110000, 550, 2);
  scene.add(key, edge, red, glint, new THREE.HemisphereLight(0xeff4ff, 0x514e59, 1.1));
  const geos = new Map<string, THREE.BufferGeometry>();
  function mesh(
    parent: THREE.Object3D,
    geo: THREE.BufferGeometry,
    material: THREE.Material,
    x: number,
    y: number,
    z: number,
  ) {
    const item = new THREE.Mesh(geo, material);
    item.position.set(x, y, z);
    parent.add(item);
    return item;
  }
  function box(
    parent: THREE.Object3D,
    mat: THREE.Material,
    w: number,
    h: number,
    d: number,
    x: number,
    y: number,
    z: number,
    r = 0,
  ) {
    const id = [w, h, d, r].join(":");
    if (!geos.has(id))
      geos.set(id, r ? new RoundedBoxGeometry(w, h, d, 2, r) : new THREE.BoxGeometry(w, h, d));
    return mesh(parent, geos.get(id)!, mat, x, y, z);
  }
  const cylinder = new THREE.CylinderGeometry(1, 1, 1, 28);
  function axle(
    parent: THREE.Object3D,
    mat: THREE.Material,
    x: number,
    y: number,
    z: number,
    r: number,
    length: number,
  ) {
    const m = mesh(parent, cylinder, mat, x, y, z);
    m.scale.set(r, length, r);
    m.rotation.z = Math.PI * 0.5;
  }
  const face = new THREE.PlaneGeometry(640, 960);
  const shadow = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    vertexShader: vertex,
    fragmentShader: `
    varying vec2 vUv;
    void main(){
      vec2 p=vUv-.5;
      float contact=1.-smoothstep(.11,.33,length(p*vec2(1.3,2.8)));
      float spill=1.-smoothstep(.08,.48,length(p*vec2(1.28,1.)));
      gl_FragColor=vec4(mix(vec3(.53,.028,.082),vec3(.004,.002,.006),contact),.42*spill+.55*contact);
    }`,
  });
  const rail = new THREE.ShaderMaterial({
    vertexShader: vertex,
    uniforms: { time: uniforms.time },
    fragmentShader: `
    varying vec2 vUv; uniform float time;
    void main(){
      float stripe=fract(sin(floor(vUv.x*450.)*19.4)*3498.);
      float z=vUv.x;
      float sheen=.58+.45*sin(z*4.+vUv.y*6.+time*.72);
      float glint=exp(-abs(vUv.y-1.23+fract(time*.46)*1.6)*9.);
      vec3 c=vec3(.29,.3,.33)*sheen*(.68+stripe*.35)+vec3(.14,.01,.017)*exp(-z*5.);
      c+=vec3(.98,.08,.12)*(exp(-z*30.)+glint*(1.-z));
      c+=vec3(.67)*exp(-(1.-z)*52.);
      gl_FragColor=vec4(c,1.);
    }`,
  });
  const units = Array.from({ length: 6 }, (_, unit) => {
    const root = new THREE.Group(),
      pivot = new THREE.Group();
    scene.add(root);
    root.add(pivot);
    pivot.position.set(0, 1087, -19.5);
    const screens = [0, 1].map((halfIndex) => {
      const parent = halfIndex ? pivot : root;
      const y = halfIndex ? 480 : 607,
        z = halfIndex ? 19.5 : 0;
      box(parent, metal, 646, 963, 39, 0, y + (halfIndex ? 1.5 : -1.5), z, 2.5);
      box(parent, dark, 643, 961, 1, 0, y, z + 19.15, 0.45);
      const side = mesh(parent, new THREE.PlaneGeometry(35, 959), rail, -323.1, y, z);
      side.rotation.y = -Math.PI / 2;
      box(parent, rim, 0.7, 957, 0.65, -322.15, y, z - 18.55);
      box(parent, polished, 1.1, 959, 0.7, -321.1, y, z + 19.15);
      box(parent, polished, 640, 1.2, 0.65, 0, y + (halfIndex ? 481 : -481), z + 19.24);
      const mat = new THREE.ShaderMaterial({
        uniforms: { ...uniforms, unit: { value: unit }, halfIndex: { value: halfIndex } },
        vertexShader: vertex,
        fragmentShader: led,
        polygonOffset: true,
        polygonOffsetUnits: -2,
      });
      return mesh(parent, face, mat, 0, y, z + 19.75);
    });
    for (const x of [-300, 300]) {
      axle(root, metal, x, 1087, -19.5, 17, 46);
      axle(root, polished, x, 1087, -19.5, 9, 48);
    }
    box(root, metal, 642, 28, 180, 0, 110, 0, 6);
    for (const x of [-254, 254]) {
      box(root, metal, 68, 20, 425, x, 99, 0, 7);
      for (const z of [-174, 174]) {
        const caster = new THREE.Group();
        root.add(caster);
        caster.position.set(x, 0, z);
        caster.rotation.y = x * 0.0024 + z * 0.001;
        box(caster, polished, 30, 33, 30, 0, 77, 0, 4);
        box(caster, metal, 39, 44, 24, 0, 55, 10, 5);
        axle(caster, rubber, 0, 33, 18, 33, 37);
        axle(caster, metal, 0, 33, 18, 21, 40);
        axle(caster, polished, 0, 33, 18, 7, 43);
      }
    }
    mesh(root, new THREE.PlaneGeometry(1920, 2700), shadow, 0, 0, 0).rotation.x = -Math.PI / 2;
    return { root, pivot, screens };
  });
  const project = (x: number, y: number, z: number) => {
    const p = new THREE.Vector3(x, y, z).project(camera);
    return [(p.x + 1) * 0.5, (1 - p.y) * 0.5];
  };
  function draw(t: number, { w, h }: Format, playing: boolean) {
    const scale = playing ? Math.min(1, Math.max(0.5, (canvas.clientHeight * 1.4) / h)) : 1;
    const width = Math.round(w * scale),
      height = Math.round(h * scale);
    if (canvas.width !== width || canvas.height !== height) {
      if (renderer) renderer.setSize(width, height, false);
      else {
        canvas.width = width;
        canvas.height = height;
      }
    }
    const { frame, xs, hinge } = shot(t, w / h);
    const [x, y, z, span, yaw, elevation, roll, u, v] = frame;
    const center = new THREE.Vector3(x, y, z);
    const distance = span / (2 * Math.tan((camera.fov * Math.PI) / 360));
    camera.position.setFromSphericalCoords(distance, Math.PI / 2 - elevation, yaw).add(center);
    camera.lookAt(center);
    camera.rotateZ(roll);
    // Keep the 0.1 mm LED-to-backing gap resolvable even during the wall pullback.
    camera.near = distance * 0.25;
    camera.setViewOffset(w, h, w * (0.5 - u), h * (0.5 - v), w, h);
    camera.updateMatrixWorld();
    glint.position.set(-365, t < 5 ? 2200 - t * 410 : 2060 - (t - 8.3) * 1200, 15);
    glint.color.set(t < 5 ? 0xff1422 : 0xffffff);
    uniforms.time.value = t;
    uniforms.wall.value = ease(22.86, 23.86, t);
    if (media instanceof HTMLVideoElement) uniforms.source.value.needsUpdate = true;
    units.forEach(({ root, pivot }, i) => {
      root.visible = (t >= 20 || i === 2) && t < 27.5;
      root.position.x = xs[i];
      pivot.rotation.x = hinge;
    });
    if (renderer) renderer.render(scene, camera);
    if (fallback) {
      // Retain the camera, folding geometry and mapped footage without WebGL2.
      scene.updateMatrixWorld();
      fallback.clearRect(0, 0, width, height);
      const input = media || image;
      const sw = input instanceof HTMLVideoElement ? input.videoWidth : input.naturalWidth;
      const sh = input instanceof HTMLVideoElement ? input.videoHeight : input.naturalHeight;
      for (const [unit, { root, screens }] of units.entries()) {
        if (!root.visible) continue;
        screens.forEach((screen, j) => {
          const corner = (x: number, y: number) => {
            const p = screen.localToWorld(new THREE.Vector3(x, y, 0)).project(camera);
            return [((1 + p.x) * width) / 2, ((1 - p.y) * height) / 2];
          };
          const [a, b] = corner(-320, 480),
            [c, d] = corner(320, 480),
            [e, f] = corner(-320, -480);
          fallback.save();
          fallback.setTransform(c - a, d - b, e - a, f - b, a, b);
          fallback.fillStyle = "#303037";
          fallback.fillRect(-0.042, -0.004, 1.046, 1.008);
          const wall = uniforms.wall.value,
            fraction = 1 - (wall * 5) / 6;
          fallback.drawImage(
            input,
            (sw * unit * wall) / 6,
            (sh * (1 - j)) / 2,
            sw * fraction,
            sh / 2,
            0,
            0,
            1,
            1,
          );
          fallback.restore();
        });
      }
    }
    return [project(322, 1650, 20), project(-322, 945, 20), project(254, 46, 182)];
  }
  return {
    draw,
    setMedia,
    dispose() {
      scene.traverse((object) => {
        if (object instanceof THREE.Mesh) {
          object.geometry.dispose();
          object.material.dispose();
        }
      });
      setMedia(null);
      silk.dispose();
      renderer?.dispose();
    },
  };
}
