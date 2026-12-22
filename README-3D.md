# 3D-сертификат в Hero

Уже подключено в index.html. Для другой страницы нужны три части.

HTML:

    <div class="hero-3d" aria-hidden="true"><canvas id="hero-3d-canvas"></canvas></div>

CSS:

    .hero-3d { height: 380px; }
    .hero-3d canvas { display: block; width: 100%; height: 100%; }

JS (перед </body>):

    <script defer src="js/hero3d.js"></script>

Работает и при открытии index.html двойным кликом (нужен интернет).

Настройки в js/hero3d.js: размер бланка (W, H, D), орбиты (массив orbits), сила наклона (doc.rotation.set).
Three.js 0.170.0 загружается с cdn.jsdelivr.net, сборка не нужна.
