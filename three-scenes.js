/**
 * THREE.JS 3D FOOTER GLOBE HORIZON
 * ---------------------------------
 * 3D Particle Earth Horizon & Orbiting Satellite (#footer-canvas)
 * Falls back gracefully to 2D canvas if WebGL or CDN is unavailable.
 */

const THREE_CDN = "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js";

async function initThreeFooter() {
  let THREE;
  try {
    THREE = await import(THREE_CDN);
  } catch (err) {
    window.__drawFooterHorizonFallback?.();
    return;
  }

  const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
  const footerCanvas = document.getElementById("footer-canvas");
  if (!footerCanvas) return;

  try {
    const wrap = footerCanvas.parentElement;
    const renderer = new THREE.WebGLRenderer({
      canvas: footerCanvas,
      alpha: true,
      antialias: true
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, 768 / 110, 0.1, 100);
    camera.position.set(0, 3.05, 5.2);
    camera.lookAt(0, 2.25, 0);

    const count = 2200;
    const positions = new Float32Array(count * 3);
    const radius = 3.2;
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));

    for (let i = 0; i < count; i++) {
      const y = 1 - (i / (count - 1)) * 2;
      const rAtY = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = goldenAngle * i;
      positions[i * 3] = Math.cos(theta) * rAtY * radius;
      positions[i * 3 + 1] = y * radius;
      positions[i * 3 + 2] = Math.sin(theta) * rAtY * radius;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));

    const pointsMat = new THREE.PointsMaterial({
      size: 0.055,
      color: 0x3b82f6,
      transparent: true,
      opacity: 0.84
    });

    const globe = new THREE.Points(geo, pointsMat);
    globe.position.y = -0.75;
    scene.add(globe);

    const satGroup = new THREE.Group();
    const satBody = new THREE.Mesh(
      new THREE.BoxGeometry(0.11, 0.08, 0.11),
      new THREE.MeshBasicMaterial({ color: 0x93c5fd })
    );
    const satWing = new THREE.Mesh(
      new THREE.BoxGeometry(0.36, 0.02, 0.08),
      new THREE.MeshBasicMaterial({ color: 0x3b82f6 })
    );
    satGroup.add(satBody, satWing);
    scene.add(satGroup);

    function syncFooterSize() {
      const rect = wrap.getBoundingClientRect();
      const w = Math.max(320, Math.floor(rect.width));
      const h = Math.max(80, Math.floor(rect.height));
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }

    function syncFooterTheme() {
      const isDark = document.documentElement.classList.contains("dark");
      pointsMat.color.setHex(isDark ? 0x3b82f6 : 0x0066cc);
      pointsMat.opacity = isDark ? 0.84 : 0.65;
    }

    syncFooterSize();
    syncFooterTheme();
    window.addEventListener("resize", syncFooterSize);
    window.addEventListener("portfolio:themechange", syncFooterTheme);

    let mouseX = 0;
    wrap.addEventListener("mousemove", (e) => {
      const r = wrap.getBoundingClientRect();
      mouseX = ((e.clientX - r.left) / r.width - 0.5) * 0.35;
    });

    let angle = 0;
    function animateFooter() {
      requestAnimationFrame(animateFooter);
      if (!reducedMotion) {
        angle += 0.0022;
        globe.rotation.y = angle + mouseX;
        globe.rotation.x = 0.12;
        satGroup.position.set(
          Math.cos(angle * 2.4) * 3.55,
          2.7 + Math.sin(angle * 2.4) * 0.18,
          Math.sin(angle * 2.4) * 0.9
        );
        satGroup.rotation.y = -angle * 2.4;
      }
      renderer.render(scene, camera);
    }

    animateFooter();
  } catch (e) {
    window.__drawFooterHorizonFallback?.();
  }
}

initThreeFooter();
