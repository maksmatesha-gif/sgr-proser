/**
 * «ПроСерт»: интерактивный 3D-сертификат ЕАЭС в <canvas id="hero-3d-canvas">.
 * Подключение: <script defer src="js/hero3d.js"></script>
 */
let THREE;

{
const canvas = document.getElementById('hero-3d-canvas');
if (canvas) {
  import('https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js')
    .then((lib) => { THREE = lib; init(canvas); })
    .catch((e) => { console.warn('3D-сцена недоступна:', e); canvas.style.display = 'none'; });
}

function init(canvas) {
  const W = 2.1, H = 2.97, D = 0.07; // пропорции А4 и толщина бланка
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasMouse = matchMedia('(hover: hover) and (pointer: fine)').matches;

  // --- Рендерер, сцена, камера ---
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setClearColor(0x000000, 0);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 50);

  // --- Свет и окружение (отражения нужны для стекла и голограммы) ---
  scene.add(new THREE.HemisphereLight(0xffffff, 0x8a9bb5, 1.1));
  const sun = new THREE.DirectionalLight(0xffffff, 1.6);
  sun.position.set(2, 3, 4);
  const glint = new THREE.PointLight(0x9ff5ea, 3, 6); // блик на печати
  scene.add(sun, glint);
  scene.environment = canvasTexture(512, 256, (g) => {
    const grad = g.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, '#ffffff'); grad.addColorStop(0.55, '#b9c6da'); grad.addColorStop(1, '#3a4356');
    g.fillStyle = grad; g.fillRect(0, 0, 512, 256);
    g.fillStyle = '#fff'; g.fillRect(90, 40, 60, 90); g.fillRect(330, 60, 110, 30);
  });
  scene.environment.mapping = THREE.EquirectangularReflectionMapping;

  // --- Бланк: стекло + металлическая рамка ---
  const doc = new THREE.Group();
  scene.add(doc);
  const glass = new THREE.ExtrudeGeometry(roundedRect(W, H, 0.12), {
    depth: D, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015, curveSegments: 12,
  });
  glass.translate(0, 0, -D / 2);
  doc.add(new THREE.Mesh(glass, new THREE.MeshPhysicalMaterial({
    color: 0xf2f4f8, roughness: 0.2, metalness: 0.05, clearcoat: 1,
    transparent: true, opacity: 0.86,
  })));

  const frameShape = roundedRect(W + 0.06, H + 0.06, 0.145);
  frameShape.holes.push(roundedRect(W - 0.01, H - 0.01, 0.115));
  const rimGeo = new THREE.ExtrudeGeometry(frameShape, { depth: D + 0.02, bevelEnabled: false, curveSegments: 12 });
  rimGeo.translate(0, 0, -(D + 0.02) / 2);
  doc.add(new THREE.Mesh(rimGeo, new THREE.MeshStandardMaterial({ color: 0xaab4c4, metalness: 0.95, roughness: 0.28 })));

  // --- Лицевая сторона: сетка, знак EAC, строки ---
  const face = canvasTexture(1448, 2048, drawFace);
  face.anisotropy = renderer.capabilities.getMaxAnisotropy();
  const faceMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(W - 0.08, H - 0.08),
    new THREE.MeshBasicMaterial({ map: face, transparent: true, depthWrite: false, toneMapped: false }),
  );
  faceMesh.position.z = D / 2 + 0.02;
  doc.add(faceMesh);

  // --- Голографическая печать с галочкой ---
  const seal = new THREE.Group();
  seal.position.set(0.55, -0.93, D / 2 + 0.05);
  const holo = new THREE.MeshPhysicalMaterial({
    color: 0xdfe6f2, metalness: 0.85, roughness: 0.18, clearcoat: 1,
    iridescence: 1, iridescenceIOR: 1.8, iridescenceThicknessRange: [200, 700],
    // неравномерная толщина плёнки даёт перламутровые разводы
    iridescenceThicknessMap: canvasTexture(256, 256, (g) => {
      const grad = g.createLinearGradient(0, 0, 256, 256);
      for (let i = 0; i <= 6; i++) grad.addColorStop(i / 6, i % 2 ? '#0f0' : '#020');
      g.fillStyle = grad; g.fillRect(0, 0, 256, 256);
    }),
  });
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.36, 0.05, 64), holo);
  disc.rotation.x = Math.PI / 2;
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.29, 0.012, 12, 64), holo);
  rim.position.z = 0.03;
  const check = new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(
      [[-0.14, 0.01], [-0.045, -0.09], [0.15, 0.11]].map(([x, y]) => new THREE.Vector3(x, y, 0.065)),
      false, 'catmullrom', 0), 40, 0.03, 10),
    new THREE.MeshStandardMaterial({ color: 0x16a34a, emissive: 0x0d6b30, roughness: 0.4 }),
  );
  seal.add(disc, rim, check);
  doc.add(seal);

  // --- Орбиты (реестр) и узлы (страны ЕАЭС) ---
  const nodeGeo = new THREE.SphereGeometry(0.035, 16, 16);
  const orbits = [
    { r: 1.85, tilt: [1.25, 0.2],  speed: 0.16,  arc: Math.PI * 2 },
    { r: 2.05, tilt: [1.0, -0.55], speed: -0.11, arc: Math.PI * 1.55 },
    { r: 2.25, tilt: [1.45, 0.65], speed: 0.08,  arc: Math.PI * 1.25 },
  ].map(({ r, tilt, speed, arc }) => {
    const pivot = new THREE.Group();
    pivot.rotation.set(tilt[0], tilt[1], 0);
    const spin = new THREE.Group();
    // тонкая линия и мягкий ореол вокруг неё
    for (const [tube, opacity] of [[0.006, 0.8], [0.025, 0.12]]) {
      spin.add(new THREE.Mesh(
        new THREE.TorusGeometry(r, tube, 8, 160, arc),
        new THREE.MeshBasicMaterial({ color: 0x14b8a6, transparent: true, opacity, depthWrite: false }),
      ));
    }
    for (const a of [0.1, arc * 0.45, arc * 0.8]) {
      const node = new THREE.Mesh(nodeGeo, new THREE.MeshBasicMaterial({ color: 0x0f9d8c }));
      node.position.set(Math.cos(a) * r, Math.sin(a) * r, 0);
      spin.add(node);
    }
    pivot.add(spin);
    scene.add(pivot);
    return { spin, speed };
  });

  // --- Адаптив: вписываем сцену в любой формат canvas ---
  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const half = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    camera.position.z = Math.max(1.85 / half, 2.0 / (half * camera.aspect));
    camera.updateProjectionMatrix();
    renderer.render(scene, camera);
  }
  new ResizeObserver(resize).observe(canvas);

  // --- Мышь (только на десктопе) ---
  const target = new THREE.Vector2(), mouse = new THREE.Vector2();
  if (hasMouse && !calm) {
    window.addEventListener('pointermove', (e) => {
      const r = canvas.getBoundingClientRect();
      target.set(
        THREE.MathUtils.clamp((e.clientX - r.left - r.width / 2) / (window.innerWidth / 2), -1, 1),
        THREE.MathUtils.clamp((e.clientY - r.top - r.height / 2) / (window.innerHeight / 2), -1, 1),
      );
    }, { passive: true });
    document.documentElement.addEventListener('pointerleave', () => target.set(0, 0));
  }

  // --- Анимация ---
  const clock = new THREE.Clock();
  let t = 0;
  function frame() {
    const dt = Math.min(clock.getDelta(), 0.05);
    t += dt;
    mouse.lerp(target, 1 - Math.exp(-5 * dt)); // демпфирование, не зависит от FPS
    doc.position.y = Math.sin(t * 0.9) * 0.08;
    doc.rotation.set(
      mouse.y * 0.22 + Math.sin(t * 0.7) * 0.025,
      mouse.x * 0.35 + Math.sin(t * 0.5) * 0.09 - 0.12,
      Math.sin(t * 0.4) * 0.012,
    );
    orbits.forEach((o) => { o.spin.rotation.z += o.speed * dt; });
    glint.position.set(0.6 + mouse.x * 1.5 + Math.sin(t) * 0.3, -0.7 - mouse.y * 1.2, 1.1);
    holo.iridescenceIOR = 1.8 + mouse.x * 0.25 + Math.sin(t * 0.8) * 0.12;
    renderer.render(scene, camera);
  }

  // --- Пауза вне экрана (в скрытой вкладке rAF останавливает сам браузер) ---
  resize();
  if (calm) return; // пользователь просил меньше движения: статичный кадр
  new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting) { clock.getDelta(); renderer.setAnimationLoop(frame); }
    else renderer.setAnimationLoop(null);
  }).observe(canvas);
}

/* ---------- Вспомогательные функции ---------- */
function canvasTexture(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'));
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function roundedRect(w, h, r) {
  const x = -w / 2, y = -h / 2, s = new THREE.Shape();
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

function drawFace(g) {
  const W = 1448, H = 2048;
  // Гильоширная сетка: переплетающиеся волны
  g.lineWidth = 1.5;
  g.strokeStyle = 'rgba(52,100,140,.16)';
  for (let y = 80; y < H - 60; y += 34) {
    for (const phase of [0, Math.PI]) {
      g.beginPath();
      for (let x = 60; x <= W - 60; x += 8) g.lineTo(x, y + Math.sin(x / 55 + phase + y / 200) * 22);
      g.stroke();
    }
  }
  // Розетка в центре
  g.strokeStyle = 'rgba(20,150,136,.2)';
  for (let i = 0; i < 36; i++) {
    g.beginPath();
    g.ellipse(W / 2, 1080, 430, 130, (i * Math.PI) / 36, 0, Math.PI * 2);
    g.stroke();
  }
  g.strokeStyle = 'rgba(22,26,34,.35)'; g.lineWidth = 4;
  g.strokeRect(50, 50, W - 100, H - 100);
  g.lineWidth = 1.5; g.strokeRect(68, 68, W - 136, H - 136);

  // Знак EAC: строим прямоугольными штрихами
  g.fillStyle = '#161a22';
  const bar = (x, y, w, h) => g.fillRect(x, y, w, h);
  const s = 55, top = 200, size = 270, e = 299, a = 589, c = 879;
  [0, (size - s) / 2, size - s].forEach((dy) => bar(e, top + dy, 270, s)); bar(e, top, s, size); // E
  bar(a, top, s, size); bar(a + 215, top, s, size); bar(a, top, 270, s); bar(a, top + 135, 270, s); // A
  bar(c, top, s, size); bar(c, top, 270, s); bar(c, top + size - s, 270, s); // C

  // Заголовок и поля реестра (абстрактные строки)
  const line = (x, y, w, h, color) => {
    g.fillStyle = color; g.beginPath(); g.roundRect(x, y, w, h, h / 2); g.fill();
  };
  line(274, 590, 900, 46, '#2a3140');
  line(394, 670, 660, 30, '#4a5263');
  [620, 840, 560, 760, 500].forEach((w, i) => {
    const y = 830 + i * 135;
    line(160, y, 260, 20, '#8b93a3');
    line(160, y + 44, w, 30, '#3d4658');
  });
  [520, 440, 480].forEach((w, i) => line(160, 1650 + i * 80, w, 18, '#8b93a3'));
}
}
