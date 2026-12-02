/**
 * 3D MINECRAFT DENJI -> CHAINSAW MAN (THREE.JS)
 * ---------------------------------------------
 * Replaces video/spritesheet toggle with live WebGL 3D character rig.
 * Clicking or pulling down on Denji triggers the 8-frame transformation
 * (Ripcord Grab -> Yank & Sprout -> Devil Burst -> Chainsaw Man Idle).
 */

import * as THREE from "./assets/vendor/three.module.min.js";

const DURATION = 3.56;
const P = 0.0625;

// Embedded 64x64 Denji skin sheet provided by user
const EMBEDDED_DENJI_SKIN =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEAAAABACAYAAACqaXHeAAAFXklEQVR4AexaXWgcVRQ+M7XNdn+aNkETE1tiLGKgoRWpYi0VFYIIPhRfxAcRxQoVqWBbEbVN+6BgG4OgEQQbf6gIPij4kBdBKFo0UFCIDWoLYtW429pkN9vdpNn26jdypzd3786dv81OuxP4uN89555zzzlz585k7pqk+SuN9LGFj25n02/cwtind7GpwR5myT7YyM6+3sv+3L3aERr3DVdrC6CLMPXAflqz/U0loNPZN1qvLQC7ME2slKdLs9NE5QJV8ufJlhXONzr+wPNrCxB4hog7iAugu0DF4mUqzlaoVLpMs4UFKs8xsmVlpjOPvD5eAUEv0UKpSHP/bYwqQBfUP7dno7cyEVwetDWtZ7rDcz7T0U5OSGU/ocy5o2RMvEtrCp/R/PjblPjtfcrkPib6ZZR0/t0kgMTlcSqZPMZNX3sL2I+8Oj8GLxzq1G4opXMFAtwk5sYf/Ji6BO0Nr8YmqLPX6RGEDDF4cCQN8HHgAHRchlbuQyZCpdeuAO6gZfNznBL1PXOFh8RSe/42ZFd4zZ7Jzsliuw8dxtgCgaj8CWrixdAWIJ02KbFlkDJrb6ZlF4vU3ZuyeGLrQeroXin6rBtHMgCfABzg/SCtKS/xzMABMra8RpWN+yixbb/lu3/7XgIgB8ABKBc2vEiV/lco+eBhynfuqHpPkP07vUfwq8KT6z48YwCYB4AcAAegA8ABUYe+DFHPuXYFIMFT2bM0siJh+wOHDDpbeJWSqgLg2c2f6eDA9NgQbX7vecr9NGkBHDLoAHF8kDrwqxLEh85W1psdB3JG257fjXVDM8aqXaeMTc+O0J07R6j/ySG6+4VRWp5MU6K1zcLqtV3Us+OQ0fbQbgvXP/KqAYj9dYM/U+vOHyj5xDh1vTT5P3/8O7ph70la8egxuu/zNN3zYZr6hy/RwBft1N15I1vf08t4Kwco9+eyfzERM2PDrPTtEQvg8nhdv2oF6Azc6Ev5vD2sFrcH+CCiTx/mi0xCL8D8bIEq5TKhBWS+aHYfHdmnDxeLTLQF8HOPt6SS9iS1uD3ABxF9+olPnNLk9x5vRSW4vCfwcbwV70fwlswq4mC/jhHA+2hP/3iCJr7/hmq18OEE+BCR2foUJe94zAK4bIscnKBdAU7GXCfek5zf1LeBcHUAcC6HzVJyzOeEUAqgmuCPyQm6/+Wj1Pf0MIGrxkRBVrcCRCE5NzFEvgDyri8/VaAHasl1RQilAOW3HqZ/Dm7TzeVbL+76Xrlu0lAKoJskiB5PkeXZ4+QHsNXNHUoBVu76ktr3HdPNFUl9KAWIZGYug6oqwJHrltE7lYvEW5d+lMOmcjmlPEpCkyfKWwQ3cOYMAeBcXqt12oFPfv0VnR4/bv1fUGuX1skRQz1h3ntinGTM56YIkOWqPoLzujN7GY83Sf69wWsLW8TnBDPR0WUEQev624x6QvzewL87uG1h65Q8dFV7AITNhLgAzXS1VbnGK0BVlWaSxSugma62Ktd4Baiq0kyyeAU009VW5RqvAFVVmkkWr4Br7Wp7zSf0FcDPDHmLM3sv5/fy2Z5X+4YXwGsAqvHi2aFKH6Ys9BUQNDj5G2NQfzr7uhcA3+X4tzxwXUDQi98MYePVHj7cInAB+L3OW3niTdJvjvg43sr3vHj2D44z/yDn/3I8cj9wAWSHfvriPe+V+5lPtIlEAcSAlprHBVjqisvzybu+7qRIHi/789qPxAoQd32v3GvC8viGFwBn+H7O/mEDWzkhr/2GF8BrwGGPjwsQdkXlY/Sw/YftL/AKUCWM3xYACFbWy32MaSQCF0D1mwH8tgBQ6WSZ+K7P3/ndtrANWrx/AQAA//+g9pp9AAAABklEQVQDAAXbd/IzrT2MAAAAAElFTkSuQmCC";

const KEYFRAMES = [
  { t: 0.00, rootY: 0, rootRotY: 0.02, torsoRotX: 0.04, torsoRotY: -0.02, torsoRotZ: -0.01, headRotX: 0.14, headRotY: -0.03, headRotZ: -0.02, rArmRotX: -0.03, rArmRotY: 0.0, rArmRotZ: -0.04, lArmRotX: 0.02, lArmRotY: 0.0, lArmRotZ: 0.04, rLegRotX: 0.0, rLegRotZ: -0.01, lLegRotX: 0.0, lLegRotZ: 0.01 },
  { t: 0.36, rootY: -0.018, rootRotY: 0.0, torsoRotX: 0.06, torsoRotY: 0.04, torsoRotZ: 0.0, headRotX: 0.03, headRotY: 0.0, headRotZ: 0.0, rArmRotX: -0.18, rArmRotY: 0.05, rArmRotZ: 0.12, lArmRotX: 0.04, lArmRotY: 0.0, lArmRotZ: 0.08, rLegRotX: -0.04, rLegRotZ: -0.02, lLegRotX: 0.03, lLegRotZ: 0.02 },
  { t: 0.68, rootY: -0.028, rootRotY: 0.08, torsoRotX: 0.08, torsoRotY: 0.16, torsoRotZ: 0.04, headRotX: 0.08, headRotY: -0.08, headRotZ: 0.02, rArmRotX: -1.48, rArmRotY: 0.22, rArmRotZ: 1.36, lArmRotX: 0.12, lArmRotY: 0.0, lArmRotZ: 0.22, rLegRotX: -0.08, rLegRotZ: -0.08, lLegRotX: 0.06, lLegRotZ: 0.07 },
  { t: 1.04, rootY: 0.035, rootRotY: -0.10, torsoRotX: -0.16, torsoRotY: -0.14, torsoRotZ: -0.07, headRotX: -0.24, headRotY: 0.08, headRotZ: 0.06, rArmRotX: -0.28, rArmRotY: -0.18, rArmRotZ: -1.12, lArmRotX: 0.14, lArmRotY: -0.08, lArmRotZ: 0.28, rLegRotX: -0.10, rLegRotZ: -0.09, lLegRotX: 0.08, lLegRotZ: 0.08 },
  { t: 1.44, rootY: -0.075, rootRotY: 0.10, torsoRotX: 0.26, torsoRotY: 0.16, torsoRotZ: -0.06, headRotX: 0.32, headRotY: 0.06, headRotZ: -0.07, rArmRotX: 0.22, rArmRotY: 0.08, rArmRotZ: -0.32, lArmRotX: -0.24, lArmRotY: 0.16, lArmRotZ: 0.96, rLegRotX: -0.16, rLegRotZ: -0.07, lLegRotX: 0.14, lLegRotZ: 0.06 },
  { t: 1.85, rootY: 0.0, rootRotY: 0.0, torsoRotX: 0.03, torsoRotY: 0.02, torsoRotZ: 0.0, headRotX: 0.04, headRotY: 0.02, headRotZ: 0.0, rArmRotX: 0.14, rArmRotY: 0.0, rArmRotZ: -0.22, lArmRotX: -0.08, lArmRotY: 0.0, lArmRotZ: 0.09, rLegRotX: -0.05, rLegRotZ: -0.03, lLegRotX: 0.03, lLegRotZ: 0.03 },
  { t: 2.55, rootY: 0.004, rootRotY: 0.0, torsoRotX: 0.02, torsoRotY: 0.01, torsoRotZ: 0.0, headRotX: 0.03, headRotY: 0.02, headRotZ: 0.0, rArmRotX: 0.14, rArmRotY: 0.0, rArmRotZ: -0.22, lArmRotX: -0.08, lArmRotY: 0.0, lArmRotZ: 0.09, rLegRotX: -0.05, rLegRotZ: -0.03, lLegRotX: 0.03, lLegRotZ: 0.03 },
  { t: 3.56, rootY: 0.0, rootRotY: 0.0, torsoRotX: 0.02, torsoRotY: 0.01, torsoRotZ: 0.0, headRotX: 0.03, headRotY: 0.02, headRotZ: 0.0, rArmRotX: 0.14, rArmRotY: 0.0, rArmRotZ: -0.22, lArmRotX: -0.08, lArmRotY: 0.0, lArmRotZ: 0.09, rLegRotX: -0.05, rLegRotZ: -0.03, lLegRotX: 0.03, lLegRotZ: 0.03 }
];

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function smoothstep(t) {
  const x = clamp(t, 0, 1);
  return x * x * (3 - 2 * x);
}

function sampleKeyframes(t) {
  let idx = 0;
  while (idx < KEYFRAMES.length - 2 && t >= KEYFRAMES[idx + 1].t) idx++;
  const k0 = KEYFRAMES[idx];
  const k1 = KEYFRAMES[Math.min(idx + 1, KEYFRAMES.length - 1)];
  const span = Math.max(0.0001, k1.t - k0.t);
  const rawAlpha = clamp((t - k0.t) / span, 0, 1);

  let alpha = smoothstep(rawAlpha);
  if (idx === 3) {
    alpha = Math.pow(rawAlpha, 2.8);
  } else if (idx === 4) {
    const c4 = (2 * Math.PI) / 3;
    alpha = rawAlpha === 0 ? 0 : rawAlpha === 1 ? 1 : 1 - Math.pow(2, -8 * rawAlpha) * Math.cos((rawAlpha * 6 - 0.75) * c4);
  }

  const out = { activeIdx: idx };
  for (const key of Object.keys(k0)) {
    if (key === "t") continue;
    out[key] = lerp(k0[key], k1[key], alpha);
  }
  return out;
}

function createPixelTexture(w, h, drawFn) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  ctx.imageSmoothingEnabled = false;
  drawFn(ctx, w, h);

  const tex = new THREE.CanvasTexture(canvas);
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function buildFallbackSkinSheet() {
  const c = document.createElement("canvas");
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext("2d");
  ctx.imageSmoothingEnabled = false;
  ctx.fillStyle = "#f58b18";
  ctx.fillRect(0, 0, 64, 64);
  ctx.fillStyle = "#f6c59e";
  ctx.fillRect(8, 8, 8, 8);
  ctx.fillStyle = "#f8e9e6";
  ctx.fillRect(16, 20, 24, 12);
  ctx.fillStyle = "#1b1819";
  ctx.fillRect(0, 20, 16, 12);
  ctx.fillRect(16, 52, 16, 12);
  return c;
}

function createBoxMaterials({ front, back, left, right, top, bottom }) {
  return [
    new THREE.MeshLambertMaterial({ map: left }),
    new THREE.MeshLambertMaterial({ map: right }),
    new THREE.MeshLambertMaterial({ map: top }),
    new THREE.MeshLambertMaterial({ map: bottom }),
    new THREE.MeshLambertMaterial({ map: front }),
    new THREE.MeshLambertMaterial({ map: back })
  ];
}

function initDenji3D() {
  const stage = document.getElementById("denji-stage");
  const handle = document.getElementById("denji-handle");
  if (!stage || !handle) return;

  try {
    const scene = new THREE.Scene();
    const w = stage.clientWidth || 320;
    const h = stage.clientHeight || 250;

    const camera = new THREE.PerspectiveCamera(38, w / h, 0.1, 100);
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.NoToneMapping;
    renderer.shadowMap.enabled = false;
    renderer.domElement.className = "denji-webgl-canvas";
    stage.appendChild(renderer.domElement);

    const fb = document.getElementById("character-fallback-img");
    if (fb) fb.hidden = true;
    let skinLoaded = false;
    let canvasShown = false;
    function showCanvasReady() {
      if (canvasShown) return;
      canvasShown = true;
      renderer.domElement.classList.add("is-ready");
    }

    // Vibrant Studio Lighting calibrated for Three.js r170 physical light units
    const hemiLight = new THREE.HemisphereLight(0xffffff, 0xf1f5f9, 2.35);
    hemiLight.position.set(0, 10, 0);
    scene.add(hemiLight);

    const dirLight = new THREE.DirectionalLight(0xffffff, 2.15);
    dirLight.position.set(4.5, 8.5, 6.0);
    dirLight.castShadow = false;
    scene.add(dirLight);

    const fillLight = new THREE.DirectionalLight(0xfff1e6, 0.9);
    fillLight.position.set(-3.5, 3.0, 5.5);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0xffb703, 0.75);
    rimLight.position.set(-4, 4, -5);
    scene.add(rimLight);

    const textures = {};
    const rig = {};

    function sliceSkinToTextures(skinCanvas) {
      const slice = (sx, sy, sw, sh) =>
        createPixelTexture(sw * 8, sh * 8, (ctx, cw, ch) => {
          ctx.imageSmoothingEnabled = false;
          ctx.drawImage(skinCanvas, sx, sy, sw, sh, 0, 0, cw, ch);
        });

      textures.denjiHairRight = slice(0, 8, 8, 8);
      textures.denjiFace = slice(8, 8, 8, 8);
      textures.denjiHairLeft = slice(16, 8, 8, 8);
      textures.denjiHairBack = slice(24, 8, 8, 8);
      textures.denjiHairTop = slice(8, 0, 8, 8);
      textures.denjiHeadBottom = slice(16, 0, 8, 8);

      textures.denjiHatFront = createPixelTexture(64, 64, (ctx) => ctx.drawImage(skinCanvas, 40, 8, 8, 8, 0, 0, 64, 64));
      textures.denjiHatLeft = createPixelTexture(64, 64, (ctx) => ctx.drawImage(skinCanvas, 48, 8, 8, 8, 0, 0, 64, 64));
      textures.denjiHatRight = createPixelTexture(64, 64, (ctx) => ctx.drawImage(skinCanvas, 32, 8, 8, 8, 0, 0, 64, 64));
      textures.denjiHatBack = createPixelTexture(64, 64, (ctx) => ctx.drawImage(skinCanvas, 56, 8, 8, 8, 0, 0, 64, 64));
      textures.denjiHatTop = createPixelTexture(64, 64, (ctx) => ctx.drawImage(skinCanvas, 40, 0, 8, 8, 0, 0, 64, 64));

      textures.denjiFacePull = createPixelTexture(64, 64, (ctx) => {
        ctx.drawImage(skinCanvas, 8, 8, 8, 8, 0, 0, 64, 64);
        ctx.fillStyle = "#231614";
        ctx.fillRect(8, 38, 16, 4);
        ctx.fillRect(40, 38, 16, 4);
        ctx.fillStyle = "#2d1210";
        ctx.fillRect(20, 52, 24, 8);
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(22, 54, 20, 4);
        ctx.fillStyle = "#cbd5e1";
        ctx.fillRect(28, 54, 2, 4);
        ctx.fillRect(34, 54, 2, 4);
        ctx.fillStyle = "#b91c1c";
        ctx.fillRect(30, 20, 4, 20);
      });

      textures.shirtRight = slice(16, 20, 4, 12);
      textures.shirtFront = slice(20, 20, 8, 12);
      textures.shirtLeft = slice(28, 20, 4, 12);
      textures.shirtBack = slice(32, 20, 8, 12);
      textures.shirtTop = slice(20, 16, 8, 4);
      textures.shirtBottom = slice(28, 16, 8, 4);

      textures.shirtFrontBloody = createPixelTexture(64, 96, (ctx) => {
        ctx.drawImage(skinCanvas, 20, 20, 8, 12, 0, 0, 64, 96);
        ctx.fillStyle = "#b91c1c";
        ctx.fillRect(18, 8, 6, 8);
        ctx.fillRect(40, 12, 6, 6);
        ctx.fillRect(8, 28, 4, 8);
        ctx.fillRect(50, 32, 6, 8);
      });

      textures.rArmRight = slice(40, 20, 4, 12);
      textures.rArmFront = slice(44, 20, 4, 12);
      textures.rArmLeft = slice(48, 20, 4, 12);
      textures.rArmBack = slice(52, 20, 4, 12);
      textures.rArmTop = slice(44, 16, 4, 4);
      textures.rArmBottom = slice(48, 16, 4, 4);

      textures.lArmRight = slice(32, 52, 4, 12);
      textures.lArmFront = slice(36, 52, 4, 12);
      textures.lArmLeft = slice(40, 52, 4, 12);
      textures.lArmBack = slice(44, 52, 4, 12);
      textures.lArmTop = slice(36, 48, 4, 4);
      textures.lArmBottom = slice(40, 48, 4, 4);

      textures.rLegRight = slice(0, 20, 4, 12);
      textures.rLegFront = slice(4, 20, 4, 12);
      textures.rLegLeft = slice(8, 20, 4, 12);
      textures.rLegBack = slice(12, 20, 4, 12);
      textures.rLegTop = slice(4, 16, 4, 4);
      textures.rLegBottom = slice(8, 16, 4, 4);

      textures.lLegRight = slice(16, 52, 4, 12);
      textures.lLegFront = slice(20, 52, 4, 12);
      textures.lLegLeft = slice(24, 52, 4, 12);
      textures.lLegBack = slice(28, 52, 4, 12);
      textures.lLegTop = slice(20, 48, 4, 4);
      textures.lLegBottom = slice(24, 48, 4, 4);

      if (rig.denjiHeadMats) {
        rig.denjiHeadMats[0].map = textures.denjiHairLeft;
        rig.denjiHeadMats[1].map = textures.denjiHairRight;
        rig.denjiHeadMats[2].map = textures.denjiHairTop;
        rig.denjiHeadMats[3].map = textures.denjiHeadBottom;
        rig.denjiHeadMats[4].map = textures.denjiFace;
        rig.denjiHeadMats[5].map = textures.denjiHairBack;
        rig.denjiHeadMats.forEach((m) => (m.needsUpdate = true));
      }
      if (rig.denjiHatMats) {
        rig.denjiHatMats[0].map = textures.denjiHatLeft;
        rig.denjiHatMats[1].map = textures.denjiHatRight;
        rig.denjiHatMats[2].map = textures.denjiHatTop;
        rig.denjiHatMats[4].map = textures.denjiHatFront;
        rig.denjiHatMats[5].map = textures.denjiHatBack;
        rig.denjiHatMats.forEach((m) => (m.needsUpdate = true));
      }
      if (rig.torso?.material) {
        const m = rig.torso.material;
        m[0].map = textures.shirtLeft;
        m[1].map = textures.shirtRight;
        m[2].map = textures.shirtTop;
        m[3].map = textures.shirtBottom;
        m[4].map = textures.shirtFront;
        m[5].map = textures.shirtBack;
        m.forEach((mat) => (mat.needsUpdate = true));
      }
      if (rig.rightArmMesh?.material) {
        const m = rig.rightArmMesh.material;
        m[0].map = textures.rArmLeft;
        m[1].map = textures.rArmRight;
        m[2].map = textures.rArmTop;
        m[3].map = textures.rArmBottom;
        m[4].map = textures.rArmFront;
        m[5].map = textures.rArmBack;
        m.forEach((mat) => (mat.needsUpdate = true));
      }
      if (rig.leftArmMesh?.material) {
        const m = rig.leftArmMesh.material;
        m[0].map = textures.lArmLeft;
        m[1].map = textures.lArmRight;
        m[2].map = textures.lArmTop;
        m[3].map = textures.lArmBottom;
        m[4].map = textures.lArmFront;
        m[5].map = textures.lArmBack;
        m.forEach((mat) => (mat.needsUpdate = true));
      }
      if (rig.rightLegMesh?.material) {
        const m = rig.rightLegMesh.material;
        m[0].map = textures.rLegLeft;
        m[1].map = textures.rLegRight;
        m[2].map = textures.rLegTop;
        m[3].map = textures.rLegBottom;
        m[4].map = textures.rLegFront;
        m[5].map = textures.rLegBack;
        m.forEach((mat) => (mat.needsUpdate = true));
      }
      if (rig.leftLegMesh?.material) {
        const m = rig.leftLegMesh.material;
        m[0].map = textures.lLegLeft;
        m[1].map = textures.lLegRight;
        m[2].map = textures.lLegTop;
        m[3].map = textures.lLegBottom;
        m[4].map = textures.lLegFront;
        m[5].map = textures.lLegBack;
        m.forEach((mat) => (mat.needsUpdate = true));
      }
    }

    // Build textures
    sliceSkinToTextures(buildFallbackSkinSheet());
    const embeddedImg = new Image();
    embeddedImg.decoding = "sync";
    const applyRealSkin = () => {
      const ec = document.createElement("canvas");
      ec.width = 64;
      ec.height = 64;
      const ectx = ec.getContext("2d");
      ectx.imageSmoothingEnabled = false;
      ectx.drawImage(embeddedImg, 0, 0, 64, 64);
      sliceSkinToTextures(ec);
      skinLoaded = true;
    };
    embeddedImg.onload = applyRealSkin;
    embeddedImg.src = EMBEDDED_DENJI_SKIN;
    if (embeddedImg.complete && embeddedImg.naturalWidth > 0) {
      applyRealSkin();
    }

    const drawDevilSide = (flip) =>
      createPixelTexture(32, 32, (ctx) => {
        ctx.save();
        if (flip) {
          ctx.translate(32, 0);
          ctx.scale(-1, 1);
        }
        ctx.fillStyle = "#241b1b";
        ctx.fillRect(0, 0, 32, 32);
        ctx.fillStyle = "#ff5e1f";
        ctx.fillRect(10, 0, 22, 14);
        ctx.fillStyle = "#e03e12";
        ctx.fillRect(10, 0, 22, 2);
        ctx.fillRect(28, 2, 4, 12);
        ctx.fillStyle = "#1c1515";
        ctx.fillRect(14, 3, 14, 2);
        ctx.fillRect(12, 5, 3, 9);
        ctx.fillRect(18, 6, 10, 2);
        ctx.fillRect(16, 8, 3, 6);
        ctx.fillRect(22, 9, 6, 2);
        ctx.fillRect(20, 11, 3, 3);
        ctx.fillStyle = "#161111";
        ctx.fillRect(12, 14, 19, 12);
        ctx.fillStyle = "#faf8f2";
        for (let x = 13; x <= 29; x += 3) {
          ctx.fillRect(x, 14, 2, 5);
          ctx.fillRect(x + 1, 21, 2, 5);
        }
        ctx.fillStyle = "#ff551a";
        ctx.fillRect(10, 26, 21, 5);
        ctx.fillStyle = "#c93510";
        ctx.fillRect(10, 30, 22, 2);
        ctx.fillStyle = "#362c2c";
        ctx.fillRect(2, 2, 7, 10);
        ctx.fillRect(1, 16, 9, 3);
        ctx.fillRect(1, 21, 9, 3);
        ctx.restore();
      });

    textures.csmSideRight = drawDevilSide(false);
    textures.csmSideLeft = drawDevilSide(true);
    textures.csmTop = createPixelTexture(32, 32, (ctx) => {
      ctx.fillStyle = "#241b1b";
      ctx.fillRect(0, 0, 32, 32);
      ctx.fillStyle = "#ff5e1f";
      ctx.fillRect(2, 10, 28, 22);
      ctx.fillStyle = "#d93b12";
      ctx.fillRect(13, 10, 6, 22);
    });
    textures.csmBack = createPixelTexture(32, 32, (ctx) => {
      ctx.fillStyle = "#241b1b";
      ctx.fillRect(0, 0, 32, 32);
      ctx.fillStyle = "#3b3131";
      ctx.fillRect(4, 4, 24, 6);
      ctx.fillRect(4, 14, 24, 4);
      ctx.fillRect(4, 21, 24, 4);
    });
    textures.csmFront = createPixelTexture(32, 32, (ctx) => {
      ctx.fillStyle = "#171111";
      ctx.fillRect(0, 0, 32, 32);
      ctx.fillStyle = "#ff5e1f";
      ctx.fillRect(1, 0, 30, 14);
      ctx.fillStyle = "#e03e12";
      ctx.fillRect(11, 0, 10, 14);
      ctx.fillStyle = "#faf8f2";
      for (let x = 3; x <= 27; x += 4) {
        ctx.fillRect(x, 14, 2, 5);
        ctx.fillRect(x + 1, 21, 2, 5);
      }
      ctx.fillStyle = "#ff551a";
      ctx.fillRect(2, 26, 28, 5);
    });
    textures.bladeBar = createPixelTexture(64, 16, (ctx) => {
      ctx.fillStyle = "#5c5e66";
      ctx.fillRect(0, 0, 64, 16);
      ctx.fillStyle = "#c7cad1";
      ctx.fillRect(2, 2, 58, 12);
      ctx.fillStyle = "#e5e7eb";
      ctx.fillRect(4, 3, 54, 4);
      ctx.fillStyle = "#a3a6b0";
      ctx.fillRect(4, 10, 54, 3);
      ctx.fillStyle = "#c7cad1";
      ctx.fillRect(60, 4, 2, 8);
      ctx.fillStyle = "#dc2626";
      ctx.fillRect(6, 5, 4, 3);
      ctx.fillRect(24, 8, 5, 3);
      ctx.fillRect(44, 4, 4, 2);
    });

    function createChainsawBlade({ lengthPx, heightPx, thicknessPx, toothCount }) {
      const bladeGroup = new THREE.Group();
      const barGeo = new THREE.BoxGeometry(thicknessPx * P, heightPx * P, lengthPx * P);
      const barMesh = new THREE.Mesh(barGeo, new THREE.MeshLambertMaterial({ map: textures.bladeBar }));
      barMesh.position.set(0, 0, lengthPx * P * 0.5);
      bladeGroup.add(barMesh);

      const toothGeo = new THREE.BoxGeometry((thicknessPx + 0.12) * P, 1.05 * P, 1.15 * P);
      const toothLightMat = new THREE.MeshLambertMaterial({ color: 0xe2e4e9 });
      const toothDarkMat = new THREE.MeshLambertMaterial({ color: 0x9ca3af });

      const teeth = [];
      const L = lengthPx * P;
      const H = heightPx * P;
      const halfH = H * 0.5;
      const perim = 2 * L + 2 * H;

      for (let i = 0; i < toothCount; i++) {
        const mesh = new THREE.Mesh(toothGeo, i % 2 === 0 ? toothLightMat : toothDarkMat);
        bladeGroup.add(mesh);
        teeth.push({ mesh, offset: i / toothCount });
      }

      bladeGroup.userData.updateTeeth = (scrollPhase) => {
        for (let i = 0; i < teeth.length; i++) {
          const item = teeth[i];
          const d = (((item.offset + scrollPhase) % 1) + 1) % 1 * perim;
          let y = 0, z = 0, rotX = 0;
          if (d < L) {
            y = halfH + 0.45 * P; z = d; rotX = 0;
          } else if (d < L + H) {
            y = halfH - (d - L); z = L + 0.45 * P; rotX = Math.PI * 0.5;
          } else if (d < 2 * L + H) {
            y = -halfH - 0.45 * P; z = L - (d - (L + H)); rotX = Math.PI;
          } else {
            y = -halfH + (d - (2 * L + H)); z = -0.2 * P; rotX = -Math.PI * 0.5;
          }
          item.mesh.position.set(0, y, z);
          item.mesh.rotation.x = rotX;
        }
      };

      bladeGroup.userData.updateTeeth(0);
      return bladeGroup;
    }

    // Build Character Rig
    rig.root = new THREE.Group();
    scene.add(rig.root);

    rig.pelvis = new THREE.Group();
    rig.pelvis.position.set(0, 12 * P, 0);
    rig.root.add(rig.pelvis);

    const legGeo = new THREE.BoxGeometry(4 * P, 12 * P, 4 * P);
    rig.rightLegPivot = new THREE.Group();
    rig.rightLegPivot.position.set(-2 * P, 0, 0);
    rig.pelvis.add(rig.rightLegPivot);
    rig.rightLegMesh = new THREE.Mesh(legGeo, createBoxMaterials({
      front: textures.rLegFront, back: textures.rLegBack, left: textures.rLegLeft,
      right: textures.rLegRight, top: textures.rLegTop, bottom: textures.rLegBottom
    }));
    rig.rightLegMesh.position.set(0, -6 * P, 0);
    rig.rightLegPivot.add(rig.rightLegMesh);

    rig.leftLegPivot = new THREE.Group();
    rig.leftLegPivot.position.set(2 * P, 0, 0);
    rig.pelvis.add(rig.leftLegPivot);
    rig.leftLegMesh = new THREE.Mesh(legGeo, createBoxMaterials({
      front: textures.lLegFront, back: textures.lLegBack, left: textures.lLegLeft,
      right: textures.lLegRight, top: textures.lLegTop, bottom: textures.lLegBottom
    }));
    rig.leftLegMesh.position.set(0, -6 * P, 0);
    rig.leftLegPivot.add(rig.leftLegMesh);

    rig.torsoPivot = new THREE.Group();
    rig.pelvis.add(rig.torsoPivot);
    rig.torso = new THREE.Mesh(
      new THREE.BoxGeometry(8 * P, 12 * P, 4 * P),
      createBoxMaterials({
        front: textures.shirtFront, back: textures.shirtBack, left: textures.shirtLeft,
        right: textures.shirtRight, top: textures.shirtTop, bottom: textures.shirtBottom
      })
    );
    rig.torso.position.set(0, 6 * P, 0);
    rig.torsoPivot.add(rig.torso);

    const tieMat = new THREE.MeshLambertMaterial({ color: 0x141212 });
    rig.tiePivot = new THREE.Group();
    rig.tiePivot.position.set(0, 10.2 * P, 2.04 * P);
    rig.torsoPivot.add(rig.tiePivot);
    const tieTail = new THREE.Mesh(new THREE.BoxGeometry(1.0 * P, 6.2 * P, 0.2 * P), tieMat);
    tieTail.position.set(0, -3.1 * P, 0);
    rig.tiePivot.add(tieTail);

    rig.ripcordAnchor = new THREE.Group();
    rig.ripcordAnchor.position.set(0, 7.2 * P, 2.15 * P);
    rig.torsoPivot.add(rig.ripcordAnchor);
    const cordGeo = new THREE.BoxGeometry(0.28 * P, 0.28 * P, 1);
    cordGeo.translate(0, 0, 0.5);
    const cordMat = new THREE.MeshLambertMaterial({ color: 0x1b1b1f });
    rig.ripcordLine = new THREE.Mesh(cordGeo, cordMat);
    rig.ripcordAnchor.add(rig.ripcordLine);

    rig.ripcordHandle = new THREE.Group();
    const hTop = new THREE.Mesh(new THREE.BoxGeometry(1.4 * P, 0.28 * P, 0.28 * P), cordMat);
    hTop.position.set(0, 0.55 * P, 0);
    const hLeft = new THREE.Mesh(new THREE.BoxGeometry(0.28 * P, 1.15 * P, 0.28 * P), cordMat);
    hLeft.position.set(-0.42 * P, 0.05 * P, 0);
    hLeft.rotation.z = -0.35;
    const hRight = new THREE.Mesh(new THREE.BoxGeometry(0.28 * P, 1.15 * P, 0.28 * P), cordMat);
    hRight.position.set(0.42 * P, 0.05 * P, 0);
    hRight.rotation.z = 0.35;
    rig.ripcordHandle.add(hTop, hLeft, hRight);
    rig.ripcordAnchor.add(rig.ripcordHandle);
    rig.ripcordAnchor.visible = false;

    rig.headPivot = new THREE.Group();
    rig.headPivot.position.set(0, 12 * P, 0);
    rig.torsoPivot.add(rig.headPivot);

    rig.denjiHeadGroup = new THREE.Group();
    rig.headPivot.add(rig.denjiHeadGroup);

    rig.denjiHeadMats = createBoxMaterials({
      front: textures.denjiFace, back: textures.denjiHairBack, left: textures.denjiHairLeft,
      right: textures.denjiHairRight, top: textures.denjiHairTop, bottom: textures.denjiHeadBottom
    });
    const denjiHeadMesh = new THREE.Mesh(new THREE.BoxGeometry(8 * P, 8 * P, 8 * P), rig.denjiHeadMats);
    denjiHeadMesh.position.set(0, 4 * P, 0);
    rig.denjiHeadGroup.add(denjiHeadMesh);

    const makeHatMat = (map) => new THREE.MeshLambertMaterial({ map, transparent: true, alphaTest: 0.1, side: THREE.DoubleSide });
    rig.denjiHatMats = [
      makeHatMat(textures.denjiHatLeft),
      makeHatMat(textures.denjiHatRight),
      makeHatMat(textures.denjiHatTop),
      new THREE.MeshBasicMaterial({ visible: false }),
      makeHatMat(textures.denjiHatFront),
      makeHatMat(textures.denjiHatBack)
    ];
    const denjiHatMesh = new THREE.Mesh(new THREE.BoxGeometry(8.48 * P, 8.48 * P, 8.48 * P), rig.denjiHatMats);
    denjiHatMesh.position.set(0, 4 * P, 0);
    rig.denjiHeadGroup.add(denjiHatMesh);

    rig.sproutBlade = createChainsawBlade({ lengthPx: 8.5, heightPx: 4.2, thicknessPx: 0.7, toothCount: 16 });
    rig.sproutBlade.position.set(0, 4.9 * P, 3.6 * P);
    rig.sproutBlade.rotation.x = -0.82;
    rig.sproutBlade.visible = false;
    rig.denjiHeadGroup.add(rig.sproutBlade);

    // Chainsaw Man Devil Head
    rig.csmHeadGroup = new THREE.Group();
    rig.csmHeadGroup.visible = false;
    rig.headPivot.add(rig.csmHeadGroup);

    const csmHeadMesh = new THREE.Mesh(
      new THREE.BoxGeometry(8.2 * P, 8.2 * P, 8.4 * P),
      createBoxMaterials({
        front: textures.csmFront, back: textures.csmBack, left: textures.csmSideLeft,
        right: textures.csmSideRight, top: textures.csmTop, bottom: textures.csmBack
      })
    );
    csmHeadMesh.position.set(0, 4.1 * P, 0);
    rig.csmHeadGroup.add(csmHeadMesh);

    const hoodOrangeMat = new THREE.MeshLambertMaterial({ color: 0xff5e1f });
    const hoodDarkOrangeMat = new THREE.MeshLambertMaterial({ color: 0xd93b12 });
    const engineMat = new THREE.MeshLambertMaterial({ color: 0x1b1515 });
    const engineSteelMat = new THREE.MeshLambertMaterial({ color: 0x453e3e });
    const toothMat = new THREE.MeshLambertMaterial({ color: 0xfaf8f2 });

    const browHood = new THREE.Mesh(new THREE.BoxGeometry(8.55 * P, 2.8 * P, 6.2 * P), hoodOrangeMat);
    browHood.position.set(0, 7.1 * P, 1.4 * P);
    rig.csmHeadGroup.add(browHood);

    for (const side of [-1, 1]) {
      const cheek = new THREE.Mesh(new THREE.BoxGeometry(0.5 * P, 3.6 * P, 5.4 * P), hoodOrangeMat);
      cheek.position.set(side * 4.18 * P, 6.2 * P, 1.4 * P);
      rig.csmHeadGroup.add(cheek);
      for (let v = 0; v < 3; v++) {
        const ventRib = new THREE.Mesh(new THREE.BoxGeometry(0.28 * P, 0.42 * P, (3.2 - v * 0.65) * P), engineMat);
        ventRib.position.set(side * 4.42 * P, (6.9 - v * 0.9) * P, (1.5 + v * 0.25) * P);
        ventRib.rotation.x = 0.25;
        rig.csmHeadGroup.add(ventRib);
      }
      const sideExhaust = new THREE.Mesh(new THREE.BoxGeometry(0.65 * P, 1.4 * P, 2.4 * P), engineSteelMat);
      sideExhaust.position.set(side * 4.25 * P, 2.2 * P, -2.5 * P);
      rig.csmHeadGroup.add(sideExhaust);
    }

    for (let f = 0; f < 3; f++) {
      const rearFin = new THREE.Mesh(new THREE.BoxGeometry(7.6 * P, 0.65 * P, 0.7 * P), engineSteelMat);
      rearFin.position.set(0, (2.2 + f * 1.6) * P, -4.35 * P);
      rig.csmHeadGroup.add(rearFin);
    }

    const lowerJaw = new THREE.Mesh(new THREE.BoxGeometry(8.4 * P, 1.5 * P, 5.8 * P), hoodDarkOrangeMat);
    lowerJaw.position.set(0, 0.65 * P, 1.5 * P);
    rig.csmHeadGroup.add(lowerJaw);

    for (const side of [-1, 1]) {
      for (let i = 0; i < 5; i++) {
        const zPos = (0.3 + i * 0.95) * P;
        const u = new THREE.Mesh(new THREE.BoxGeometry(0.5 * P, 1.3 * P, 0.52 * P), toothMat);
        u.position.set(side * 4.0 * P, 3.6 * P, zPos);
        const l = new THREE.Mesh(new THREE.BoxGeometry(0.5 * P, 1.3 * P, 0.52 * P), toothMat);
        l.position.set(side * 4.0 * P, 2.0 * P, zPos + 0.42 * P);
        rig.csmHeadGroup.add(u, l);
      }
    }
    for (let i = -3; i <= 3; i++) {
      const xPos = i * 1.02 * P;
      const fu = new THREE.Mesh(new THREE.BoxGeometry(0.52 * P, 1.3 * P, 0.5 * P), toothMat);
      fu.position.set(xPos, 3.6 * P, 4.15 * P);
      const fl = new THREE.Mesh(new THREE.BoxGeometry(0.52 * P, 1.3 * P, 0.5 * P), toothMat);
      fl.position.set(xPos + 0.45 * P, 2.0 * P, 4.15 * P);
      rig.csmHeadGroup.add(fu, fl);
    }

    const handleTop = new THREE.Mesh(new THREE.BoxGeometry(1.4 * P, 1.1 * P, 6.8 * P), engineMat);
    handleTop.position.set(0, 10.1 * P, -1.0 * P);
    handleTop.rotation.x = 0.08;
    const handleRear = new THREE.Mesh(new THREE.BoxGeometry(1.4 * P, 2.7 * P, 1.25 * P), engineMat);
    handleRear.position.set(0, 8.9 * P, -3.9 * P);
    const handleFront = new THREE.Mesh(new THREE.BoxGeometry(1.4 * P, 1.5 * P, 1.1 * P), engineMat);
    handleFront.position.set(0, 9.1 * P, 1.9 * P);
    rig.csmHeadGroup.add(handleTop, handleRear, handleFront);

    const eyeGlowMat = new THREE.MeshBasicMaterial({ color: 0xffb703 });
    const lEye = new THREE.Mesh(new THREE.BoxGeometry(0.4 * P, 0.75 * P, 1.5 * P), eyeGlowMat);
    lEye.position.set(3.85 * P, 4.55 * P, 2.3 * P);
    lEye.rotation.x = 0.22;
    const rEye = new THREE.Mesh(new THREE.BoxGeometry(0.4 * P, 0.75 * P, 1.5 * P), eyeGlowMat);
    rEye.position.set(-3.85 * P, 4.55 * P, 2.3 * P);
    rEye.rotation.x = 0.22;
    rig.csmHeadGroup.add(lEye, rEye);

    rig.fullHeadBlade = createChainsawBlade({ lengthPx: 14.5, heightPx: 5.2, thicknessPx: 0.85, toothCount: 24 });
    rig.fullHeadBlade.position.set(0, 6.4 * P, 3.0 * P);
    rig.fullHeadBlade.rotation.x = -0.25;
    rig.csmHeadGroup.add(rig.fullHeadBlade);

    // Arms
    const armGeo = new THREE.BoxGeometry(4 * P, 12 * P, 4 * P);
    const addSlit = (armPivot) => {
      const slit = new THREE.Mesh(new THREE.BoxGeometry(0.95 * P, 4.4 * P, 0.22 * P), new THREE.MeshLambertMaterial({ color: 0x7f1d1d }));
      slit.position.set(0, -6.2 * P, 1.98 * P);
      slit.visible = false;
      armPivot.add(slit);
      return slit;
    };

    rig.rightArmPivot = new THREE.Group();
    rig.rightArmPivot.position.set(-6 * P, 10 * P, 0);
    rig.torsoPivot.add(rig.rightArmPivot);
    rig.rightArmMesh = new THREE.Mesh(armGeo, createBoxMaterials({
      front: textures.rArmFront, back: textures.rArmBack, left: textures.rArmLeft,
      right: textures.rArmRight, top: textures.rArmTop, bottom: textures.rArmBottom
    }));
    rig.rightArmMesh.position.set(0, -4 * P, 0);
    rig.rightArmPivot.add(rig.rightArmMesh);
    rig.rightSlitGlow = addSlit(rig.rightArmPivot);

    rig.rightHandGrip = new THREE.Object3D();
    rig.rightHandGrip.position.set(0.8 * P, -9.2 * P, 1.4 * P);
    rig.rightArmPivot.add(rig.rightHandGrip);

    rig.rightArmBlade = createChainsawBlade({ lengthPx: 17.5, heightPx: 4.5, thicknessPx: 0.7, toothCount: 26 });
    rig.rightArmBlade.position.set(0, -3.2 * P, 1.8 * P);
    rig.rightArmBlade.rotation.x = Math.PI * 0.5;
    rig.rightArmBlade.visible = false;
    rig.rightArmPivot.add(rig.rightArmBlade);

    rig.leftArmPivot = new THREE.Group();
    rig.leftArmPivot.position.set(6 * P, 10 * P, 0);
    rig.torsoPivot.add(rig.leftArmPivot);
    rig.leftArmMesh = new THREE.Mesh(armGeo, createBoxMaterials({
      front: textures.lArmFront, back: textures.lArmBack, left: textures.lArmLeft,
      right: textures.lArmRight, top: textures.lArmTop, bottom: textures.lArmBottom
    }));
    rig.leftArmMesh.position.set(0, -4 * P, 0);
    rig.leftArmPivot.add(rig.leftArmMesh);
    rig.leftSlitGlow = addSlit(rig.leftArmPivot);

    rig.leftArmBlade = createChainsawBlade({ lengthPx: 17.5, heightPx: 4.5, thicknessPx: 0.7, toothCount: 26 });
    rig.leftArmBlade.position.set(0, -3.2 * P, 1.8 * P);
    rig.leftArmBlade.rotation.x = Math.PI * 0.5;
    rig.leftArmBlade.visible = false;
    rig.leftArmPivot.add(rig.leftArmBlade);

    // Particle & Burst FX
    const particles = [];
    const exhaustParticles = [];
    let shockwaveRing = null;
    let shockwaveLife = 0;
    let cameraShake = 0;

    function spawnBurstEffects() {
      const colors = [0xb91c1c, 0xdc2626, 0x991b1b, 0xf05a28, 0xfbbf24, 0xfffbeb];
      for (let i = 0; i < 40; i++) {
        const size = (0.45 + Math.random() * 0.7) * P;
        const mesh = new THREE.Mesh(
          new THREE.BoxGeometry(size, size, size),
          new THREE.MeshBasicMaterial({ color: colors[i % colors.length], transparent: true, opacity: 0.95 })
        );
        mesh.position.set((Math.random() - 0.5) * 0.45, 0.95 + Math.random() * 0.7, (Math.random() - 0.5) * 0.45);
        const angle = Math.random() * Math.PI * 2;
        const speed = 1.6 + Math.random() * 3.2;
        mesh.userData = {
          vx: Math.cos(angle) * speed,
          vy: 1.5 + Math.random() * 3.0,
          vz: Math.sin(angle) * speed,
          life: 0.5 + Math.random() * 0.45
        };
        scene.add(mesh);
        particles.push(mesh);
      }

      if (shockwaveRing) scene.remove(shockwaveRing);
      shockwaveRing = new THREE.Mesh(
        new THREE.RingGeometry(0.18, 0.34, 32),
        new THREE.MeshBasicMaterial({ color: 0xf05a28, side: THREE.DoubleSide, transparent: true, opacity: 0.9 })
      );
      shockwaveRing.rotation.x = -Math.PI * 0.5;
      shockwaveRing.position.set(0, 0.04, 0);
      shockwaveLife = 0.5;
      scene.add(shockwaveRing);
      cameraShake = 0.08;
    }

    function updateEffects(dt) {
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.userData.life -= dt;
        if (p.userData.life <= 0) {
          scene.remove(p);
          p.geometry.dispose();
          p.material.dispose();
          particles.splice(i, 1);
          continue;
        }
        p.userData.vy -= 10.5 * dt;
        p.position.x += p.userData.vx * dt;
        p.position.y = Math.max(0.02, p.position.y + p.userData.vy * dt);
        p.position.z += p.userData.vz * dt;
        p.rotation.x += 8 * dt;
        p.rotation.y += 7 * dt;
        p.material.opacity = clamp(p.userData.life * 1.5, 0, 1);
      }

      for (let i = exhaustParticles.length - 1; i >= 0; i--) {
        const ep = exhaustParticles[i];
        ep.userData.life -= dt;
        if (ep.userData.life <= 0) {
          scene.remove(ep);
          ep.geometry.dispose();
          ep.material.dispose();
          exhaustParticles.splice(i, 1);
          continue;
        }
        ep.position.x += ep.userData.vx * dt;
        ep.position.y += ep.userData.vy * dt;
        ep.position.z += ep.userData.vz * dt;
        if (ep.userData.isSpark) ep.userData.vy -= 7.5 * dt;
        ep.material.opacity = clamp(ep.userData.life / ep.userData.maxLife, 0, 1) * (ep.userData.isSpark ? 0.9 : 0.35);
      }

      if (shockwaveRing) {
        shockwaveLife -= dt;
        if (shockwaveLife <= 0) {
          scene.remove(shockwaveRing);
          shockwaveRing.geometry.dispose();
          shockwaveRing.material.dispose();
          shockwaveRing = null;
        } else {
          const prog = 1 - shockwaveLife / 0.5;
          const s = 1 + prog * 4.8;
          shockwaveRing.scale.set(s, s, 1);
          shockwaveRing.material.opacity = (1 - prog) * 0.85;
        }
      }

      if (cameraShake > 0) cameraShake = Math.max(0, cameraShake - dt * 0.25);
    }

    // Animation & Interaction State
    let currentTime = 0;
    let direction = 0; // 0 = idle, +1 = transforming to CSM, -1 = reverting to Human Denji
    let isTransformed = false;
    let burstTriggered = false;
    let idleClock = 0;

    let tieAngleX = 0, tieAngleZ = 0, tieVelX = 0, tieVelZ = 0;
    let lastTorsoRotX = 0, lastTorsoRotZ = 0;

    const tmpAnchorWorld = new THREE.Vector3();
    const tmpGripWorld = new THREE.Vector3();

    // Camera Orbit + Pull State
    const camTarget = new THREE.Vector3(0, 1.18, 0);
    const defaultTheta = 0.34;
    const defaultPhi = 1.44;
    const defaultRadius = 4.25;
    let camTheta = defaultTheta;
    let camPhi = defaultPhi;
    let camRadius = defaultRadius;
    let hoverTilt = 0;
    let headLookYaw = 0;
    let pressSquash = 0;

    function applyPose(t, nowSec) {
      const pose = sampleKeyframes(t);
      const csmActive = t >= 1.44;
      const breath = csmActive
        ? Math.abs(Math.sin(nowSec * 9.5)) * 0.014
        : Math.sin(nowSec * 3.4) * 0.008;

      // Disney Principle: Squash & Stretch + Anticipation across transformation phases
      let squashY = 1.0;
      if (t >= 0.36 && t < 0.78) {
        const p = Math.sin(((t - 0.36) / 0.42) * Math.PI);
        squashY = 1 - 0.075 * p; // Anticipation crouch before pull
      } else if (t >= 0.78 && t < 1.24) {
        const p = Math.sin(((t - 0.78) / 0.46) * Math.PI);
        squashY = 1 + 0.095 * p; // Upward yank stretch
      } else if (t >= 1.44 && t < 1.92) {
        const norm = (t - 1.44) / 0.48;
        squashY = 1 - 0.13 * Math.exp(-norm * 4.5) * Math.cos(norm * Math.PI * 2.5); // Devil burst impact squash + elastic rebound
      }
      squashY -= pressSquash * 0.065;
      const squashXZ = 1 / Math.sqrt(Math.max(0.75, squashY));
      rig.root.scale.set(squashXZ, squashY, squashXZ);

      rig.root.position.y = pose.rootY + breath;
      rig.root.rotation.y = pose.rootRotY;
      rig.torsoPivot.rotation.set(pose.torsoRotX, pose.torsoRotY, pose.torsoRotZ);
      rig.headPivot.rotation.set(pose.headRotX, pose.headRotY + headLookYaw, pose.headRotZ);

      const torsoVelX = pose.torsoRotX - lastTorsoRotX;
      const torsoVelZ = pose.torsoRotZ - lastTorsoRotZ;
      lastTorsoRotX = pose.torsoRotX;
      lastTorsoRotZ = pose.torsoRotZ;
      tieVelX += (-tieAngleX * 0.22 - torsoVelX * 2.8) - tieVelX * 0.18;
      tieVelZ += (-tieAngleZ * 0.22 - torsoVelZ * 2.8) - tieVelZ * 0.18;
      tieAngleX = clamp(tieAngleX + tieVelX, -0.55, 0.12);
      tieAngleZ = clamp(tieAngleZ + tieVelZ, -0.45, 0.45);
      const forwardGravity = Math.max(0, pose.torsoRotX) * 0.85;
      rig.tiePivot.rotation.set(-forwardGravity + tieAngleX, 0, tieAngleZ);

      rig.rightArmPivot.rotation.set(pose.rArmRotX, pose.rArmRotY, pose.rArmRotZ);
      rig.leftArmPivot.rotation.set(pose.lArmRotX, pose.lArmRotY, pose.lArmRotZ);
      rig.rightLegPivot.rotation.set(pose.rLegRotX, 0, pose.rLegRotZ);
      rig.leftLegPivot.rotation.set(pose.lLegRotX, 0, pose.lLegRotZ);

      rig.denjiHeadGroup.visible = !csmActive;
      rig.csmHeadGroup.visible = csmActive;
      rig.rightArmBlade.visible = csmActive;
      rig.leftArmBlade.visible = csmActive;
      rig.rightSlitGlow.visible = csmActive;
      rig.leftSlitGlow.visible = csmActive;

      if (csmActive) {
        const bladePop = t < 1.65 ? 1 + Math.sin(((t - 1.44) / 0.21) * Math.PI) * 0.16 : 1;
        rig.rightArmBlade.scale.set(1, 1, bladePop);
        rig.leftArmBlade.scale.set(1, 1, bladePop);
        rig.fullHeadBlade.scale.set(1, 1, bladePop);
      }

      const isPulling = !csmActive && t >= 0.56 && t < 1.44;
      const targetFace = isPulling ? textures.denjiFacePull : textures.denjiFace;
      if (rig.denjiHeadMats[4].map !== targetFace) {
        rig.denjiHeadMats[4].map = targetFace;
        rig.denjiHeadMats[4].needsUpdate = true;
      }

      const targetShirt = csmActive ? textures.shirtFrontBloody : textures.shirtFront;
      if (rig.torso.material[4].map !== targetShirt) {
        rig.torso.material[4].map = targetShirt;
        rig.torso.material[4].needsUpdate = true;
      }

      const showSprout = t >= 0.92 && !csmActive;
      rig.sproutBlade.visible = showSprout;
      if (showSprout) {
        const sproutProg = smoothstep((t - 0.92) / 0.36);
        rig.sproutBlade.scale.set(1, 1, 0.25 + 0.75 * sproutProg);
      }

      const showRipcord = t >= 0.52 && t < 1.42;
      rig.ripcordAnchor.visible = showRipcord;
      if (showRipcord) {
        rig.root.updateMatrixWorld(true);
        rig.ripcordAnchor.getWorldPosition(tmpAnchorWorld);
        rig.rightHandGrip.getWorldPosition(tmpGripWorld);
        const dist = tmpAnchorWorld.distanceTo(tmpGripWorld);
        rig.ripcordAnchor.lookAt(tmpGripWorld);
        rig.ripcordLine.scale.set(1, 1, Math.max(0.04, dist));
        rig.ripcordHandle.position.set(0, 0, Math.max(0.04, dist));
      }

      if (csmActive) {
        rig.csmHeadGroup.position.x = Math.sin(nowSec * 78) * 0.005;
        rig.csmHeadGroup.position.y = Math.cos(nowSec * 64) * 0.004;
        const toothSpeed = nowSec * 2.1;
        rig.fullHeadBlade.userData.updateTeeth(toothSpeed);
        rig.rightArmBlade.userData.updateTeeth(toothSpeed * 1.05);
        rig.leftArmBlade.userData.updateTeeth(toothSpeed * 1.05);

        if (Math.random() < 0.22 && exhaustParticles.length < 24) {
          const isSpark = Math.random() < 0.35;
          const sz = (isSpark ? 0.35 : 0.7) * P;
          const ep = new THREE.Mesh(
            new THREE.BoxGeometry(sz, sz, sz),
            new THREE.MeshBasicMaterial({ color: isSpark ? 0xfbbf24 : 0x64748b, transparent: true, opacity: isSpark ? 0.9 : 0.35 })
          );
          ep.position.set((Math.random() - 0.5) * 0.25, isSpark ? 1.55 : 1.48, isSpark ? 0.45 : -0.32);
          ep.userData = {
            vx: (Math.random() - 0.5) * (isSpark ? 1.6 : 0.3),
            vy: isSpark ? 0.7 + Math.random() * 1.2 : 0.5 + Math.random() * 0.4,
            vz: isSpark ? 0.7 + Math.random() * 1.2 : -0.45 - Math.random() * 0.3,
            life: isSpark ? 0.25 : 0.5,
            maxLife: isSpark ? 0.25 : 0.5,
            isSpark
          };
          scene.add(ep);
          exhaustParticles.push(ep);
        }
      } else if (showSprout) {
        rig.sproutBlade.userData.updateTeeth(nowSec * 1.5);
      }

      if (csmActive && direction > 0 && !burstTriggered) {
        burstTriggered = true;
        spawnBurstEffects();
        window.__denjiThemeToggle?.();
      } else if (!csmActive && direction < 0 && burstTriggered) {
        burstTriggered = false;
        window.__denjiThemeToggle?.();
      }
    }

    function triggerTransformation() {
      if (direction !== 0) return;
      const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
      if (reduced) {
        isTransformed = !isTransformed;
        currentTime = isTransformed ? DURATION : 0;
        burstTriggered = isTransformed;
        applyPose(currentTime, idleClock);
        window.__denjiThemeToggle?.();
        return;
      }

      if (!isTransformed) {
        currentTime = 0;
        direction = 1;
        burstTriggered = false;
      } else {
        currentTime = DURATION;
        direction = -1;
        burstTriggered = true;
      }
    }

    // Pointer pull / click / gentle orbit
    let dragging = false;
    let moved = false;
    let startX = 0;
    let startY = 0;
    let currentPull = 0;

    handle.addEventListener("pointerdown", (e) => {
      if (e.button !== 0 && e.pointerType === "mouse") return;
      dragging = true;
      moved = false;
      startX = e.clientX;
      startY = e.clientY;
      handle.setPointerCapture(e.pointerId);
    });

    handle.addEventListener("pointerenter", () => stage.classList.add("is-hovered"));
    handle.addEventListener("pointermove", (e) => {
      const rect = handle.getBoundingClientRect();
      hoverTilt = clamp(((e.clientX - rect.left) / rect.width - 0.5) * 0.35, -0.25, 0.25);

      if (!dragging) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      if (Math.abs(dx) > 4 || Math.abs(dy) > 4) moved = true;

      camTheta = clamp(defaultTheta - dx * 0.01, -1.2, 1.4);
      currentPull = clamp(dy * 0.55, 0, 26);
      stage.style.transform = `translateX(-50%) translateY(${currentPull}px) rotate(${clamp(-dx * 0.08, -8, 8) + 3.12}deg)`;
    });

    function endDrag(e) {
      if (!dragging) return;
      dragging = false;
      try { handle.releasePointerCapture(e.pointerId); } catch (_) {}

      const pulledEnough = currentPull >= 14;
      currentPull = 0;
      stage.style.transform = "";

      if (!moved || pulledEnough) {
        triggerTransformation();
      }
    }

    handle.addEventListener("pointerup", endDrag);
    handle.addEventListener("pointercancel", endDrag);
    handle.addEventListener("mouseleave", () => {
      hoverTilt = 0;
      stage.classList.remove("is-hovered");
    });
    handle.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        triggerTransformation();
      }
    });

    // Render loop
    let lastMs = performance.now();
    function tick(nowMs) {
      requestAnimationFrame(tick);
      const dt = Math.min(0.05, (nowMs - lastMs) * 0.001);
      lastMs = nowMs;
      idleClock += dt;

      if (direction === 1) {
        currentTime += dt * 1.15;
        if (currentTime >= DURATION) {
          currentTime = DURATION;
          direction = 0;
          isTransformed = true;
        }
      } else if (direction === -1) {
        currentTime -= dt * 1.65;
        if (currentTime <= 0) {
          currentTime = 0;
          direction = 0;
          isTransformed = false;
          burstTriggered = false;
        }
      }

      if (!dragging) {
        const targetR = currentTime >= 1.44 ? 4.65 : defaultRadius;
        camTheta = lerp(camTheta, defaultTheta + hoverTilt, 0.08);
        camPhi = lerp(camPhi, defaultPhi, 0.08);
        camRadius = lerp(camRadius, targetR, 0.08);
        pressSquash = lerp(pressSquash, 0, 0.18);
      } else {
        pressSquash = lerp(pressSquash, 1, 0.25);
      }
      headLookYaw = lerp(headLookYaw, hoverTilt * 0.85, 0.12);

      applyPose(currentTime, idleClock);
      updateEffects(dt);

      const sinPhi = Math.sin(camPhi);
      let cx = camTarget.x + camRadius * sinPhi * Math.sin(camTheta);
      let cy = camTarget.y + camRadius * Math.cos(camPhi);
      let cz = camTarget.z + camRadius * sinPhi * Math.cos(camTheta);
      if (cameraShake > 0) {
        cx += (Math.random() - 0.5) * cameraShake;
        cy += (Math.random() - 0.5) * cameraShake;
      }
      camera.position.set(cx, cy, cz);
      camera.lookAt(camTarget);
      renderer.render(scene, camera);
      if (skinLoaded && !canvasShown) {
        showCanvasReady();
      }
    }

    window.addEventListener("resize", () => {
      const nw = stage.clientWidth || 260;
      const nh = stage.clientHeight || 196;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    });

    applyPose(0, 0);
    requestAnimationFrame(tick);
  } catch (err) {
    console.warn("Denji 3D init failed, using fallback:", err);
    const fb = document.getElementById("character-fallback-img");
    if (fb) fb.hidden = false;
  }
}

initDenji3D();
