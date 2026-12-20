import * as T from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
let renderer,
  scene,
  camera,
  controls,
  light,
  obj,
  canvas,
  last,
  zoom = 1;
export function view(action = "fit") {
  if (!renderer) return;
  let [p, res] = last,
    a = canvas.clientWidth / canvas.clientHeight,
    d = Math.max(p.printW, p.printH * a) * 0.67;
  if (action == "projection" || !camera) {
    let old = camera?.isPerspectiveCamera;
    controls?.dispose();
    camera =
      old || !camera
        ? new T.OrthographicCamera(-d, d, d / a, -d / a, 0.01, 10000)
        : new T.PerspectiveCamera(32, a, 0.01, 10000);
    controls = new OrbitControls(camera, canvas);
    controls.addEventListener("change", render);
    action = "fit";
  }
  if (action == "resize" || action == "fit") {
    renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
    Object.assign(camera, {
      left: -d,
      right: d,
      top: d / a,
      bottom: -d / a,
      aspect: a,
    });
  }
  if (action == "fit" || ["front", "side", "top", "bottom"].includes(action)) {
    camera.up.set(0, 1, 0);
    controls.target.set(0, 0, 0);
    camera.position
      .set(
        ...({
          top: [0, 0, 1],
          bottom: [0, 0, -1],
          side: [1, 0, 0.001],
          front: [0, -1, 0.001],
        }[action] || [0.24, -0.62, 1]),
      )
      .normalize()
      .multiplyScalar((d / a) * 3.7);
    camera.zoom = 1;
  }
  if (action == "wire") obj.material.wireframe = !obj.material.wireframe;
  if (action == "section")
    renderer.clippingPlanes = renderer.clippingPlanes.length
      ? []
      : [new T.Plane(new T.Vector3(0, 1, 0), 0)];
  if (action == "rake") light.position.set(-70, 0, 6);
  if (action == "normal") light.position.set(-40, 70, 90);
  if (action == "+" || action == "-") camera.zoom *= action == "+" ? 1.25 : 0.8;
  if (["←", "↑", "→", "↓"].includes(action))
    camera.position.applyAxisAngle(
      new T.Vector3(...("←→".includes(action) ? [0, 1, 0] : [1, 0, 0])),
      "↑→".includes(action) ? 0.2 : -0.2,
    );
  camera.updateProjectionMatrix();
  controls.update();
  render();
}
function render() {
  renderer.render(scene, camera);
}
export function display(el, p, res) {
  canvas = el;
  last = [p, res];
  if (!renderer) {
    renderer = new T.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      preserveDrawingBuffer: true,
    });
    renderer.setPixelRatio(Math.min(2, devicePixelRatio));
    scene = new T.Scene();
    light = new T.DirectionalLight(0xffffff, 2.3);
    light.position.set(-40, 70, 90);
    scene.add(light, new T.AmbientLight(0xffffff, 1.48));
    new ResizeObserver(() => {
      if (canvas.clientWidth) view("resize");
    }).observe(el);
  }
  obj?.geometry.dispose();
  obj?.material.dispose();
  if (obj) scene.remove(obj);
  let { v, f } = res.data,
    geo = new T.BufferGeometry(),
    colors = new Float32Array(f.length * 3),
    base = new T.Color(p.color),
    ink = new T.Color(p.ink);
  geo.setAttribute("position", new T.BufferAttribute(v, 3));
  geo.setIndex(new T.BufferAttribute(f, 1));
  geo = geo.toNonIndexed();
  for (let i = 0; i < f.length; i += 3) {
    let color =
      Math.max(...[0, 1, 2].map((j) => v[f[i + j] * 3 + 2])) >
      p.t * p.scale[2] + 0.001
        ? ink
        : base;
    for (let k = 0; k < 3; k++) color.toArray(colors, (i + k) * 3);
  }
  geo.setAttribute("color", new T.BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  obj = new T.Mesh(
    geo,
    new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.68 }),
  );
  scene.add(obj);
  view();
}
