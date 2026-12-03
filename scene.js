/* ============================================
   WebGL 3D animated background — AI neural
   particle constellation rendered on pure black.
   Requires the Three.js UMD build (three.min.js) loaded before this script.
   Pure black & white output; respects prefers-reduced-motion.
   ============================================ */
(function () {
  'use strict';

  var container = document.getElementById('three-canvas');
  if (!container) return;
  var THREE = window.THREE;
  if (!THREE || typeof THREE.WebGLRenderer !== 'function') return;

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var scene = null;
  var camera = null;
  var renderer = null;
  var points = null;
  var particles = [];
  var velocities = [];
  var pointer = { x: 0, y: 0 };
  var rafId = 0;
  var clock = null;
  var bounds = 14;
  var particleCount = 140;

  function init() {
    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(60, 1, 0.1, 200);
    camera.position.set(0, 0, 30);

    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    } catch (e) {
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0x000000, 1);
    container.appendChild(renderer.domElement);

    var material = new THREE.PointsMaterial({
      color: 0xffffff,
      size: 0.06,
      sizeAttenuation: true,
      transparent: true,
      opacity: 0.75,
      depthWrite: false
    });

    var geometry = new THREE.BufferGeometry();
    var positionsAttr = new THREE.BufferAttribute(new Float32Array(particleCount * 3), 3);
    geometry.setAttribute('position', positionsAttr);
    points = new THREE.Points(geometry, material);
    scene.add(points);

    for (var i = 0; i < particleCount; i++) {
      particles.push(new THREE.Vector3(
        (Math.random() * 2 - 1) * bounds,
        (Math.random() * 2 - 1) * bounds,
        (Math.random() * 2 - 1) * bounds
      ));
      velocities.push(new THREE.Vector3(
        (Math.random() - 0.5) * 0.35,
        (Math.random() - 0.5) * 0.35,
        (Math.random() - 0.5) * 0.35
      ));
    }

    var pa = positionsAttr.array;
    for (var j = 0; j < particles.length; j++) {
      pa[j * 3] = particles[j].x;
      pa[j * 3 + 1] = particles[j].y;
      pa[j * 3 + 2] = particles[j].z;
    }
    positionsAttr.needsUpdate = true;

    function resize() {
      var w = container.clientWidth || window.innerWidth;
      var h = container.clientHeight || window.innerHeight;
      camera.aspect = w / (h || 1);
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      if (reduceMotion) {
        renderer.render(scene, camera);
      }
    }
    resize();

    var resizeHandler = resize;
    var moveHandler = function (e) {
      pointer.x = (e.clientX / (window.innerWidth || 1)) * 2 - 1;
      pointer.y = -((e.clientY / (window.innerHeight || 1)) * 2 - 1);
    };

    var renderLoop = function () {
      rafId = requestAnimationFrame(renderLoop);
      var dt = Math.min(clock.getDelta(), 0.05);

      var positionsAttr = geometry.getAttribute('position');
      var arr = positionsAttr.array;
      for (var i = 0; i < particles.length; i++) {
        var p = particles[i];
        var v = velocities[i];
        v.multiplyScalar(Math.exp(-1.6 * dt));
        var nx = p.x + v.x * dt;
        var ny = p.y + v.y * dt;
        var nz = p.z + v.z * dt;

        if (nx > bounds) { nx = 2 * bounds - nx; v.x *= -0.9; }
        if (nx < -bounds) { nx = -2 * bounds - nx; v.x *= -0.9; }
        if (ny > bounds) { ny = 2 * bounds - ny; v.y *= -0.9; }
        if (ny < -bounds) { ny = -2 * bounds - ny; v.y *= -0.9; }
        if (nz > bounds) { nz = 2 * bounds - nz; v.z *= -0.9; }
        if (nz < -bounds) { nz = -2 * bounds - nz; v.z *= -0.9; }

        p.set(nx, ny, nz);
        arr[i * 3] = nx;
        arr[i * 3 + 1] = ny;
        arr[i * 3 + 2] = nz;
      }
      positionsAttr.needsUpdate = true;

      camera.position.x += (pointer.x * 6 - camera.position.x) * 0.05;
      camera.position.y += (pointer.y * 4 - camera.position.y) * 0.05;
      camera.lookAt(0, 0, 0);
      points.rotation.y += dt * 0.02;
      points.rotation.x += dt * 0.004;

      renderer.render(scene, camera);
    };

    clock = new THREE.Clock();
    if (reduceMotion) {
      renderer.render(scene, camera);
    } else {
      rafId = requestAnimationFrame(renderLoop);
    }

    window.addEventListener('resize', resizeHandler);
    document.addEventListener('mousemove', moveHandler);

    var onVisibility = function () {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = 0;
      if (!document.hidden && !reduceMotion) {
        rafId = requestAnimationFrame(renderLoop);
      }
    };
    document.addEventListener('visibilitychange', onVisibility);

    window.addEventListener('pagehide', function () {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = 0;
      window.removeEventListener('resize', resizeHandler);
      document.removeEventListener('mousemove', moveHandler);
      document.removeEventListener('visibilitychange', onVisibility);
      if (renderer) {
        try { renderer.dispose(); } catch (e) {}
        if (renderer.domElement && renderer.domElement.parentNode) {
          renderer.domElement.parentNode.removeChild(renderer.domElement);
        }
      }
    });
  }

  init();
})();
