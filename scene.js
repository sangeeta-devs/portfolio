(function () {
  'use strict';

  var container = document.getElementById('hero-art');
  var canvas = document.getElementById('hero-canvas');
  var fallback = document.getElementById('orb-fallback');
  var toggleBtn = document.getElementById('orb-toggle');

  if (!container || !canvas || typeof window.THREE === 'undefined') {
    if (fallback) fallback.hidden = false;
    if (canvas) canvas.hidden = true;
    if (toggleBtn) toggleBtn.hidden = true;
    return;
  }

  var THREE = window.THREE;
  var reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas: canvas,
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance'
    });
  } catch (err) {
    if (fallback) fallback.hidden = false;
    canvas.hidden = true;
    if (toggleBtn) toggleBtn.hidden = true;
    return;
  }

  if (fallback) fallback.hidden = true;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

  var scene = new THREE.Scene();
  var camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
  camera.position.z = 6.9;

  var group = new THREE.Group();
  scene.add(group);

  // Outer wireframe geodesic orb (matching the clean sculptural aesthetic)
  var orbMat = new THREE.MeshPhysicalMaterial({
    color: 0x9dbd62,
    roughness: 0.28,
    metalness: 0.55,
    clearcoat: 0.75,
    clearcoatRoughness: 0.24,
    wireframe: true,
    transparent: true,
    opacity: 0.88
  });
  var orb = new THREE.Mesh(new THREE.IcosahedronGeometry(1.38, 20), orbMat);
  group.add(orb);

  // Inner faceted wireframe core
  var innerOrbMat = new THREE.MeshStandardMaterial({
    color: 0x43583a,
    roughness: 0.42,
    metalness: 0.45,
    flatShading: true,
    wireframe: true,
    transparent: true,
    opacity: 0.26
  });
  var innerOrb = new THREE.Mesh(new THREE.IcosahedronGeometry(1.16, 3), innerOrbMat);
  group.add(innerOrb);

  // Two delicate tilted orbital rings
  var orbitOneMat = new THREE.MeshBasicMaterial({
    color: 0xc7f36b,
    transparent: true,
    opacity: 0.54
  });
  var orbitOne = new THREE.Mesh(new THREE.TorusGeometry(1.88, 0.008, 10, 140), orbitOneMat);
  orbitOne.rotation.set(1.06, 0.36, -0.2);
  group.add(orbitOne);

  var orbitTwoMat = new THREE.MeshBasicMaterial({
    color: 0xc7f36b,
    transparent: true,
    opacity: 0.28
  });
  var orbitTwo = new THREE.Mesh(new THREE.TorusGeometry(1.68, 0.006, 10, 140), orbitTwoMat);
  orbitTwo.rotation.set(0.38, 1.12, 0.72);
  group.add(orbitTwo);

  // Subtle ambient dust particles around the orb
  var particleCount = 320;
  var positions = new Float32Array(particleCount * 3);
  for (var i = 0; i < particleCount; i += 1) {
    positions[i * 3] = (Math.random() - 0.5) * 6.4;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 6.4;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 3.0;
  }
  var particleGeo = new THREE.BufferGeometry();
  particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  var particleMat = new THREE.PointsMaterial({
    color: 0xb9c7a2,
    size: 0.022,
    transparent: true,
    opacity: 0.55
  });
  var particles = new THREE.Points(particleGeo, particleMat);
  scene.add(particles);

  // Lighting rig
  var ambient = new THREE.AmbientLight(0xffffff, 1.2);
  scene.add(ambient);
  var keyLight = new THREE.PointLight(0xe5ffc2, 22, 16);
  keyLight.position.set(3.2, 3.2, 4.2);
  scene.add(keyLight);
  var fillLight = new THREE.PointLight(0x638d76, 14, 14);
  fillLight.position.set(-3.2, -2.2, 1.4);
  scene.add(fillLight);

  function applySceneTheme(mode) {
    if (mode === 'light') {
      orbMat.color.setHex(0x4b6e24);
      orbMat.opacity = 0.72;
      innerOrbMat.color.setHex(0x6c8d36);
      innerOrbMat.opacity = 0.28;
      orbitOneMat.color.setHex(0x527626);
      orbitOneMat.opacity = 0.55;
      orbitTwoMat.color.setHex(0x527626);
      orbitTwoMat.opacity = 0.3;
      particleMat.color.setHex(0x526b36);
      particleMat.opacity = 0.42;
      keyLight.color.setHex(0xd4eb9b);
      keyLight.intensity = 16;
      fillLight.color.setHex(0x8ba86b);
      fillLight.intensity = 10;
    } else {
      orbMat.color.setHex(0x9dbd62);
      orbMat.opacity = 0.88;
      innerOrbMat.color.setHex(0x43583a);
      innerOrbMat.opacity = 0.26;
      orbitOneMat.color.setHex(0xc7f36b);
      orbitOneMat.opacity = 0.54;
      orbitTwoMat.color.setHex(0xc7f36b);
      orbitTwoMat.opacity = 0.28;
      particleMat.color.setHex(0xb9c7a2);
      particleMat.opacity = 0.55;
      keyLight.color.setHex(0xe5ffc2);
      keyLight.intensity = 22;
      fillLight.color.setHex(0x638d76);
      fillLight.intensity = 14;
    }
    renderer.render(scene, camera);
  }

  applySceneTheme(document.documentElement.dataset.mode === 'light' ? 'light' : 'dark');
  window.addEventListener('sangeeta-themechange', function (e) {
    applySceneTheme(e.detail && e.detail.mode === 'light' ? 'light' : 'dark');
  });

  // Resize observer
  function resize() {
    var rect = container.getBoundingClientRect();
    var w = rect.width || 420;
    var h = rect.height || 420;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }

  resize();
  if (typeof ResizeObserver !== 'undefined') {
    new ResizeObserver(resize).observe(container);
  } else {
    window.addEventListener('resize', resize);
  }

  // Smooth pointer follow + drag to rotate
  var targetX = 0.14;
  var targetY = -0.32;
  var isDragging = false;
  var lastX = 0;
  var lastY = 0;
  var isPaused = Boolean(reducedMotion);
  var isVisible = true;

  function syncToggle() {
    if (!toggleBtn) return;
    toggleBtn.textContent = isPaused ? 'Play orb' : 'Pause orb';
    toggleBtn.setAttribute('aria-pressed', String(isPaused));
  }
  syncToggle();

  canvas.addEventListener('pointerdown', function (e) {
    isDragging = true;
    lastX = e.clientX;
    lastY = e.clientY;
    canvas.setPointerCapture(e.pointerId);
  });

  canvas.addEventListener('pointermove', function (e) {
    if (isDragging) {
      targetY += (e.clientX - lastX) * 0.008;
      targetX = Math.max(-1.0, Math.min(1.0, targetX + (e.clientY - lastY) * 0.006));
      lastX = e.clientX;
      lastY = e.clientY;
    } else if (!isPaused) {
      var bounds = canvas.getBoundingClientRect();
      targetY = ((e.clientX - bounds.left) / bounds.width - 0.5) * 0.55;
      targetX = ((e.clientY - bounds.top) / bounds.height - 0.5) * 0.42;
    }
  });

  function stopDrag() {
    isDragging = false;
  }
  canvas.addEventListener('pointerup', stopDrag);
  canvas.addEventListener('pointercancel', stopDrag);

  if (toggleBtn) {
    toggleBtn.addEventListener('click', function () {
      isPaused = !isPaused;
      syncToggle();
    });
  }

  if (typeof IntersectionObserver !== 'undefined') {
    new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        isVisible = entry.isIntersecting;
      });
    }, { threshold: 0.05 }).observe(container);
  }

  var clock = new THREE.Clock();
  renderer.render(scene, camera);

  function animate() {
    requestAnimationFrame(animate);
    if (!isVisible) return;

    var elapsed = clock.getElapsedTime();
    if (!isPaused) {
      orb.rotation.y = elapsed * 0.1;
      innerOrb.rotation.y = -elapsed * 0.05;
      orbitOne.rotation.z = -0.2 + elapsed * 0.04;
      orbitTwo.rotation.x = 0.38 + Math.sin(elapsed * 0.25) * 0.08;
      particles.rotation.y = elapsed * 0.012;
    }

    group.rotation.y += (targetY - group.rotation.y) * 0.05;
    group.rotation.x += (targetX - group.rotation.x) * 0.05;
    renderer.render(scene, camera);
  }

  requestAnimationFrame(animate);
})();
