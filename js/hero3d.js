/**
 * AMOHA — Upgraded Studio-Grade Three.js 3D Coffee Scene (v3)
 * Features:
 *  - Double-wall bone-china porcelain cup with variable-radius sculpted handle
 *  - 1024x1024 procedural Rosetta latte art + subtle animated crema shimmer shader
 *  - Fluted dark Emperador veined marble plinth with engraved AMOHA brass collar
 *  - Brushed brass contoured spoon + glossy dark chocolate square on saucer
 *  - Grounded resting beans + floating depth-layered roasted coffee beans
 *  - 5-ribbon volumetric fBm curl steam catching warm studio rim light
 *  - Soft backlight halo disc + ACESFilmicToneMapping + PMREM studio softboxes
 *  - 3 interactive GSAP camera presets: Studio / Latte Art / Macro
 */
(function () {
  'use strict';

  function initHero3D() {
    const container = document.getElementById('hero-3d-stage');
    if (!container || !window.THREE) return;

    const THREE = window.THREE;
    const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
        preserveDrawingBuffer: true,
      });
    } catch {
      const root = document.body?.dataset?.root || './';
      container.innerHTML = `<img class="webgl-fallback" src="${root}assets/espresso-moody.jpg" alt="Handcrafted cappuccino with glossy latte art at Amoha cafe and turf" />`;
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    const w0 = Math.max(200, container.clientWidth);
    const h0 = Math.max(200, container.clientHeight);
    const camera = new THREE.PerspectiveCamera(35, w0 / h0, 0.1, 60);
    const camState = { x: 0.25, y: 2.85, z: 6.15, tx: 0, ty: 0.42, tz: 0 };
    camera.position.set(camState.x, camState.y, camState.z);
    camera.lookAt(camState.tx, camState.ty, camState.tz);

    // ── Studio Softbox PMREM Environment Reflections ──
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envScene = new THREE.Scene();
    envScene.background = new THREE.Color(0x160f0a);
    const addBox = (hex, power, pos, size) => {
      const m = new THREE.Mesh(
        new THREE.PlaneGeometry(size[0], size[1]),
        new THREE.MeshBasicMaterial({ color: new THREE.Color(hex).multiplyScalar(power), side: THREE.DoubleSide })
      );
      m.position.set(pos[0], pos[1], pos[2]);
      m.lookAt(0, 0, 0);
      envScene.add(m);
    };
    addBox(0xfff4e2, 5.8, [6, 6, 5], [7.5, 5]);      // Crisp main softbox
    addBox(0xffc985, 3.2, [-7, 2.8, -3], [6, 4.5]);  // Warm amber kicker
    addBox(0xf8f0e4, 3.4, [0, 9, 1], [11, 5]);       // Overhead scrim
    addBox(0x6c8d74, 1.15, [-5, -1, 6], [6, 3]);     // Subtle turf-sage bounce
    addBox(0xe4a862, 1.8, [4, -1.5, -5], [5, 3]);    // Rim edge glow
    const envRT = pmrem.fromScene(envScene, 0.035);
    scene.environment = envRT.texture;
    pmrem.dispose();

    // ── 3-Point Warm Editorial Lighting ──
    scene.add(new THREE.HemisphereLight(0xfff0da, 0x26170d, 0.62));

    const key = new THREE.DirectionalLight(0xffecd2, 2.4);
    key.position.set(4.8, 6.8, 4.4);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.camera.near = 1;
    key.shadow.camera.far = 18;
    const sd = 3.6;
    key.shadow.camera.left = -sd; key.shadow.camera.right = sd;
    key.shadow.camera.top = sd; key.shadow.camera.bottom = -sd;
    key.shadow.radius = 4.5;
    key.shadow.bias = -0.0003;
    scene.add(key);

    const rim = new THREE.DirectionalLight(0xe6a85c, 1.65);
    rim.position.set(-5.2, 3.4, -4.0);
    scene.add(rim);

    const fill = new THREE.PointLight(0xd99b52, 0.95, 11);
    fill.position.set(2.4, 1.2, 3.4);
    scene.add(fill);

    // ── Procedural High-Res Textures ──
    function makeRosettaTexture() {
      const S = 1024;
      const c = document.createElement('canvas');
      c.width = S; c.height = S;
      const ctx = c.getContext('2d');

      const rg = ctx.createRadialGradient(512, 512, 40, 512, 512, 512);
      rg.addColorStop(0.0, '#7c4520');
      rg.addColorStop(0.38, '#a46431');
      rg.addColorStop(0.72, '#733e1c');
      rg.addColorStop(0.90, '#46230f');
      rg.addColorStop(1.0, '#271206');
      ctx.fillStyle = rg;
      ctx.fillRect(0, 0, S, S);

      // Tiger-stripe espresso crema flecks
      for (let i = 0; i < 950; i++) {
        const a = Math.random() * Math.PI * 2;
        const r = Math.random() * 485;
        ctx.fillStyle = i % 3 === 0
          ? `rgba(248, 222, 184, ${Math.random() * 0.14})`
          : `rgba(60, 26, 10, ${Math.random() * 0.18})`;
        ctx.beginPath();
        ctx.arc(512 + Math.cos(a) * r, 512 + Math.sin(a) * r, 1.5 + Math.random() * 7, 0, Math.PI * 2);
        ctx.fill();
      }

      // Layered velvety milk rosetta art
      ctx.save();
      ctx.translate(512, 512);
      ctx.rotate(-0.22);

      const drawPair = (y, w, h, alpha) => {
        ctx.fillStyle = `rgba(250, 241, 226, ${alpha})`;
        for (const dir of [-1, 1]) {
          ctx.beginPath();
          ctx.moveTo(0, y + h * 0.34);
          ctx.bezierCurveTo(dir * w * 0.62, y + h * 0.85, dir * w * 1.18, y - h * 0.12, dir * w * 0.5, y - h * 0.58);
          ctx.bezierCurveTo(dir * w * 0.2, y - h * 0.78, 0, y - h * 0.24, 0, y);
          ctx.fill();
        }
      };

      // Subtle warm crema base ring halo under rosetta
      ctx.strokeStyle = 'rgba(246, 229, 200, 0.25)';
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.arc(0, 0, 388, 0, Math.PI * 2);
      ctx.stroke();

      drawPair(182, 158, 86, 0.86);
      drawPair(116, 212, 84, 0.92);
      drawPair(42, 232, 78, 0.95);
      drawPair(-34, 210, 74, 0.96);
      drawPair(-108, 168, 66, 0.94);
      drawPair(-172, 120, 54, 0.92);

      // Crown tulip heart
      ctx.fillStyle = '#fbf3e6';
      ctx.beginPath();
      ctx.moveTo(0, -242);
      ctx.bezierCurveTo(-124, -310, -142, -162, 0, -90);
      ctx.bezierCurveTo(142, -162, 124, -310, 0, -242);
      ctx.fill();

      // Drawn-through crema center stem
      ctx.strokeStyle = 'rgba(130, 68, 28, 0.62)';
      ctx.lineWidth = 9;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, -210);
      ctx.lineTo(0, 270);
      ctx.stroke();
      ctx.restore();

      // Crisp micro-foam bubbles along rim
      for (let i = 0; i < 110; i++) {
        const a = Math.random() * Math.PI * 2;
        const r = 410 + Math.random() * 88;
        ctx.strokeStyle = `rgba(252, 240, 222, ${0.18 + Math.random() * 0.25})`;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(512 + Math.cos(a) * r, 512 + Math.sin(a) * r, 2 + Math.random() * 6, 0, Math.PI * 2);
        ctx.stroke();
      }

      const tex = new THREE.CanvasTexture(c);
      tex.encoding = THREE.sRGBEncoding;
      tex.anisotropy = 4;
      return tex;
    }

    function makeMarbleTexture() {
      const c = document.createElement('canvas');
      c.width = 1024; c.height = 512;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#18110d';
      ctx.fillRect(0, 0, 1024, 512);
      // Soft dark Emperador mottling
      for (let i = 0; i < 180; i++) {
        const x = Math.random() * 1024, y = Math.random() * 512, r = 20 + Math.random() * 90;
        const g = ctx.createRadialGradient(x, y, 2, x, y, r);
        g.addColorStop(0, i % 2 ? 'rgba(62,42,29,0.22)' : 'rgba(14,9,6,0.28)');
        g.addColorStop(1, 'rgba(24,17,13,0)');
        ctx.fillStyle = g;
        ctx.fillRect(x - r, y - r, r * 2, r * 2);
      }
      // Delicate golden-amber mineral veins
      for (let v = 0; v < 24; v++) {
        let x = Math.random() * 1024, y = Math.random() * 512;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.strokeStyle = v % 3 === 0 ? 'rgba(218, 166, 98, 0.24)' : 'rgba(148, 114, 82, 0.16)';
        ctx.lineWidth = 0.8 + Math.random() * 2.2;
        for (let s = 0; s < 16; s++) {
          x += (Math.random() - 0.32) * 85;
          y += (Math.random() - 0.5) * 34;
          ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      const tex = new THREE.CanvasTexture(c);
      tex.encoding = THREE.sRGBEncoding;
      tex.wrapS = THREE.RepeatWrapping;
      return tex;
    }

    function makeEngravedCollarTexture() {
      const c = document.createElement('canvas');
      c.width = 2048; c.height = 128;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#c8924f';
      ctx.fillRect(0, 0, 2048, 128);
      // Brushed horizontal metal micro-lines
      for (let y = 0; y < 128; y += 2) {
        ctx.fillStyle = y % 4 ? 'rgba(255,232,190,0.08)' : 'rgba(70,40,12,0.08)';
        ctx.fillRect(0, y, 2048, 1);
      }
      ctx.fillStyle = '#2d1a0a';
      ctx.font = '600 38px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const label = 'AMOHA  ·  CAFE & TURF  ·  RATLAM  ·  ';
      const txt = label.repeat(4);
      ctx.fillText(txt, 1024, 66);
      const tex = new THREE.CanvasTexture(c);
      tex.encoding = THREE.sRGBEncoding;
      tex.wrapS = THREE.RepeatWrapping;
      tex.anisotropy = 4;
      return tex;
    }

    function makeGrainBump() {
      const c = document.createElement('canvas');
      c.width = 256; c.height = 256;
      const ctx = c.getContext('2d');
      const img = ctx.createImageData(256, 256);
      for (let i = 0; i < img.data.length; i += 4) {
        const v = 120 + Math.floor(Math.random() * 18);
        img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
        img.data[i + 3] = 255;
      }
      ctx.putImageData(img, 0, 0);
      const tex = new THREE.CanvasTexture(c);
      tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
      return tex;
    }

    function makeBokehTex() {
      const c = document.createElement('canvas');
      c.width = 64; c.height = 64;
      const ctx = c.getContext('2d');
      const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
      g.addColorStop(0, 'rgba(255,232,190,0.95)');
      g.addColorStop(0.42, 'rgba(222,164,88,0.34)');
      g.addColorStop(1, 'rgba(222,164,88,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 64, 64);
      return new THREE.CanvasTexture(c);
    }

    // ── Custom Tapered Ceramic Handle Builder ──
    function buildSculptedHandle(curve, segs, radialSegs) {
      const positions = [], normals = [], uvs = [], indices = [];
      const frames = curve.computeFrenetFrames(segs, false);
      for (let i = 0; i <= segs; i++) {
        const t = i / segs;
        const p = curve.getPointAt(t);
        const N = frames.normals[i];
        const B = frames.binormals[i];
        // Flared roots where handle melts seamlessly into porcelain wall
        const flare = Math.pow(Math.abs(t - 0.5) * 2, 3.0) * 0.048;
        const rx = 0.068 + flare;
        const ry = 0.098 + flare * 0.65;
        for (let j = 0; j <= radialSegs; j++) {
          const a = (j / radialSegs) * Math.PI * 2;
          const ca = Math.cos(a), sa = Math.sin(a);
          const vx = N.x * ca * rx + B.x * sa * ry;
          const vy = N.y * ca * rx + B.y * sa * ry;
          const vz = N.z * ca * rx + B.z * sa * ry;
          positions.push(p.x + vx, p.y + vy, p.z + vz);
          const l = Math.hypot(vx, vy, vz) || 1;
          normals.push(vx / l, vy / l, vz / l);
          uvs.push(t, j / radialSegs);
        }
      }
      const stride = radialSegs + 1;
      for (let i = 0; i < segs; i++) {
        for (let j = 0; j < radialSegs; j++) {
          const a = i * stride + j;
          const b = a + stride;
          indices.push(a, b, a + 1, a + 1, b, b + 1);
        }
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
      geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
      geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
      geo.setIndex(indices);
      geo.computeVertexNormals();
      return geo;
    }

    const grainBump = makeGrainBump();

    const porcelainMat = new THREE.MeshPhysicalMaterial({
      color: 0xf4ecdf,
      roughness: 0.14,
      metalness: 0.02,
      clearcoat: 0.96,
      clearcoatRoughness: 0.07,
      bumpMap: grainBump,
      bumpScale: 0.0022,
      reflectivity: 0.9,
    });
    const goldMat = new THREE.MeshStandardMaterial({
      color: 0xdba459,
      metalness: 0.96,
      roughness: 0.18,
    });
    const marbleMat = new THREE.MeshStandardMaterial({
      map: makeMarbleTexture(),
      roughness: 0.28,
      metalness: 0.1,
      bumpMap: grainBump,
      bumpScale: 0.004,
    });
    const collarMat = new THREE.MeshStandardMaterial({
      map: makeEngravedCollarTexture(),
      metalness: 0.88,
      roughness: 0.28,
    });
    const chocolateMat = new THREE.MeshPhysicalMaterial({
      color: 0x2a140a,
      roughness: 0.34,
      metalness: 0.04,
      clearcoat: 0.26,
      clearcoatRoughness: 0.4,
    });

    // Subtle soft warm radial studio glow backdrop behind the cup
    const haloDisc = new THREE.Mesh(
      new THREE.PlaneGeometry(7.2, 7.2),
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: { uTime: { value: 0 } },
        vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
        fragmentShader: `
          varying vec2 vUv; uniform float uTime;
          void main(){
            float r = length(vUv - 0.5) * 2.0;
            float g = exp(-r * r * 3.1) * (0.28 + 0.03 * sin(uTime * 1.1));
            gl_FragColor = vec4(0.92, 0.67, 0.36, g);
          }
        `,
      })
    );
    haloDisc.position.set(0, 0.85, -2.5);
    scene.add(haloDisc);

    // ── Hero Assembly Group ──
    const heroGroup = new THREE.Group();
    scene.add(heroGroup);

    // Dark Emperador Veined Marble Plinth
    const plinth = new THREE.Mesh(new THREE.CylinderGeometry(2.04, 2.12, 0.34, 80), marbleMat);
    plinth.position.y = -0.35;
    plinth.receiveShadow = true;
    heroGroup.add(plinth);

    // Engraved Brass Nameplate Collar wrapped cleanly around plinth side
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(2.078, 2.092, 0.11, 96, 1, true), collarMat);
    collar.position.y = -0.30;
    heroGroup.add(collar);

    // Top brushed brass hairline ring inlay
    const topRing = new THREE.Mesh(new THREE.TorusGeometry(2.035, 0.011, 16, 96), goldMat);
    topRing.rotation.x = Math.PI / 2;
    topRing.position.y = -0.18;
    heroGroup.add(topRing);

    // Animated warm luxury light-sweep halo beneath marble plinth
    const underHaloMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      uniforms: { uTime: { value: 0 } },
      vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
      fragmentShader: `
        varying vec2 vUv; uniform float uTime;
        void main(){
          vec2 p = (vUv - 0.5) * 2.0;
          float r = length(p);
          float ang = atan(p.y, p.x);
          float ring = smoothstep(0.06, 0.0, abs(r - 0.78));
          float sweep = 0.35 + 0.65 * pow(max(0.5 + 0.5 * sin(ang - uTime * 0.9), 0.0001), 3.0);
          gl_FragColor = vec4(0.95, 0.72, 0.38, ring * sweep * 0.55);
        }
      `,
    });
    const underHalo = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 5.6), underHaloMat);
    underHalo.rotation.x = -Math.PI / 2;
    underHalo.position.y = -0.525;
    heroGroup.add(underHalo);

    // Bone-China Ceramic Saucer with foot ring
    const saucerPts = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.66, 0.0),
      new THREE.Vector2(0.72, 0.03),
      new THREE.Vector2(0.90, 0.05),
      new THREE.Vector2(1.30, 0.16),
      new THREE.Vector2(1.60, 0.30),
      new THREE.Vector2(1.62, 0.35),
      new THREE.Vector2(1.56, 0.37),
      new THREE.Vector2(1.24, 0.24),
      new THREE.Vector2(0.78, 0.12),
      new THREE.Vector2(0.66, 0.145),
      new THREE.Vector2(0.0, 0.13),
    ];
    const saucer = new THREE.Mesh(new THREE.LatheGeometry(saucerPts, 84), porcelainMat);
    saucer.position.y = -0.18;
    saucer.castShadow = true;
    saucer.receiveShadow = true;
    heroGroup.add(saucer);

    const saucerGold = new THREE.Mesh(new THREE.TorusGeometry(1.59, 0.015, 16, 96), goldMat);
    saucerGold.rotation.x = Math.PI / 2;
    saucerGold.position.y = 0.175;
    heroGroup.add(saucerGold);

    // Sculpted Bone-China Espresso/Latte Cup
    const cupGroup = new THREE.Group();
    cupGroup.position.y = -0.055;
    heroGroup.add(cupGroup);

    const cupPts = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.49, 0.0),
      new THREE.Vector2(0.51, 0.03),
      new THREE.Vector2(0.59, 0.09),
      new THREE.Vector2(0.73, 0.38),
      new THREE.Vector2(0.86, 0.72),
      new THREE.Vector2(0.94, 1.08),
      new THREE.Vector2(0.955, 1.18),
      new THREE.Vector2(0.915, 1.215),
      new THREE.Vector2(0.865, 1.19),
      new THREE.Vector2(0.84, 1.11),
      new THREE.Vector2(0.76, 0.72),
      new THREE.Vector2(0.60, 0.31),
      new THREE.Vector2(0.46, 0.11),
      new THREE.Vector2(0.0, 0.10),
    ];
    const cup = new THREE.Mesh(new THREE.LatheGeometry(cupPts, 96), porcelainMat);
    cup.castShadow = true;
    cup.receiveShadow = true;
    cupGroup.add(cup);

    // Hand-painted 24k Gold Lip Rim + Inner Foot Accent Line
    const goldRim = new THREE.Mesh(new THREE.TorusGeometry(0.912, 0.022, 18, 96), goldMat);
    goldRim.rotation.x = Math.PI / 2;
    goldRim.position.y = 1.202;
    cupGroup.add(goldRim);

    const baseAccent = new THREE.Mesh(new THREE.TorusGeometry(0.545, 0.008, 12, 72), goldMat);
    baseAccent.rotation.x = Math.PI / 2;
    baseAccent.position.y = 0.065;
    cupGroup.add(baseAccent);

    // Tapered Slip-Cast Handle
    const handleCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.84, 1.00, 0),
      new THREE.Vector3(1.24, 1.07, 0),
      new THREE.Vector3(1.42, 0.76, 0),
      new THREE.Vector3(1.22, 0.43, 0),
      new THREE.Vector3(0.71, 0.32, 0),
    ]);
    const handle = new THREE.Mesh(buildSculptedHandle(handleCurve, 44, 20), porcelainMat);
    handle.castShadow = true;
    cupGroup.add(handle);

    // 1024x1024 Glossy Rosetta Latte Art
    const coffeeMat = new THREE.MeshPhysicalMaterial({
      map: makeRosettaTexture(),
      roughness: 0.10,
      metalness: 0.0,
      clearcoat: 0.92,
      clearcoatRoughness: 0.05,
    });
    const coffeeDisc = new THREE.Mesh(new THREE.CircleGeometry(0.82, 72), coffeeMat);
    coffeeDisc.rotation.x = -Math.PI / 2;
    coffeeDisc.position.y = 1.02;
    cupGroup.add(coffeeDisc);

    // Subtle animated hot crema glint shimmer resting barely above coffee
    const glintMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { uTime: { value: 0 } },
      vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
      fragmentShader: `
        varying vec2 vUv; uniform float uTime;
        void main(){
          vec2 p = (vUv - 0.5) * 2.0;
          if (length(p) > 0.98) discard;
          float wave = sin(p.x * 7.0 + uTime * 0.8) * cos(p.y * 6.0 - uTime * 0.6);
          float spec = smoothstep(0.65, 0.98, wave) * (1.0 - smoothstep(0.5, 0.96, length(p)));
          gl_FragColor = vec4(1.0, 0.93, 0.80, spec * 0.16);
        }
      `,
    });
    const glintDisc = new THREE.Mesh(new THREE.CircleGeometry(0.815, 64), glintMat);
    glintDisc.rotation.x = -Math.PI / 2;
    glintDisc.position.y = 1.025;
    cupGroup.add(glintDisc);

    // Contoured Brushed Brass Demitasse Spoon resting naturally on saucer
    const spoonGroup = new THREE.Group();
    const spoonStem = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.024, 1.38, 16), goldMat);
    spoonStem.rotation.z = Math.PI / 2;
    spoonStem.scale.set(1, 0.45, 1.15);
    const spoonBowl = new THREE.Mesh(new THREE.SphereGeometry(0.115, 22, 16), goldMat);
    spoonBowl.scale.set(1.48, 0.28, 0.92);
    spoonBowl.position.set(0.70, -0.01, 0);
    spoonGroup.add(spoonStem, spoonBowl);
    spoonGroup.position.set(-0.22, 0.165, 1.18);
    spoonGroup.rotation.set(0.08, 0.36, -0.06);
    spoonGroup.castShadow = true;
    heroGroup.add(spoonGroup);

    // Small Artisan Dark Chocolate Square resting on saucer beside cup
    const choco = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.065, 0.36), chocolateMat);
    choco.position.set(-1.04, 0.125, 0.56);
    choco.rotation.set(0.12, 0.48, -0.18);
    choco.castShadow = true;
    heroGroup.add(choco);
    const chocoTop = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.025, 0.24), chocolateMat);
    chocoTop.position.set(0, 0.04, 0);
    choco.add(chocoTop);

    // ── 5-Ribbon Volumetric Curl Steam Shader ──
    const steamMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      uniforms: { uTime: { value: 0 } },
      vertexShader: `
        varying vec2 vUv; uniform float uTime;
        void main() {
          vUv = uv;
          vec3 p = position;
          float h = clamp(uv.y, 0.0, 1.0);
          p.x += sin(uTime * 1.1 + h * 4.5 + p.z * 2.0) * 0.18 * h;
          p.z += cos(uTime * 0.85 + h * 3.6 + p.x * 1.8) * 0.12 * h;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
        }
      `,
      fragmentShader: `
        varying vec2 vUv; uniform float uTime;
        float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        float noise(vec2 p){
          vec2 i = floor(p); vec2 f = fract(p); f = f*f*(3.0-2.0*f);
          return mix(mix(hash(i), hash(i+vec2(1.0,0.0)), f.x),
                     mix(hash(i+vec2(0.0,1.0)), hash(i+vec2(1.0,1.0)), f.x), f.y);
        }
        void main(){
          float n1 = noise(vec2(vUv.x * 3.2, vUv.y * 2.8 - uTime * 0.52));
          float n2 = noise(vec2(vUv.x * 6.4 + 2.1, vUv.y * 4.4 - uTime * 0.86));
          float wisp = mix(n1, n2, 0.45);
          float hFade = smoothstep(0.0, 0.16, vUv.y) * smoothstep(1.0, 0.14, vUv.y);
          float xFade = smoothstep(0.0, 0.34, vUv.x) * smoothstep(1.0, 0.34, vUv.x);
          float a = smoothstep(0.28, 0.86, wisp) * hFade * xFade * 0.17;
          vec3 col = mix(vec3(0.99, 0.90, 0.76), vec3(0.96, 0.94, 0.91), vUv.y * 0.55);
          gl_FragColor = vec4(col, a);
        }
      `,
    });
    const steamGroup = new THREE.Group();
    steamGroup.position.y = 1.12;
    for (let i = 0; i < 5; i++) {
      const plane = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 2.2, 8, 20), steamMat);
      plane.position.set((i - 2) * 0.08, 1.05, ((i % 2) - 0.5) * 0.12);
      plane.rotation.y = (i * Math.PI) / 5 + 0.15;
      steamGroup.add(plane);
    }
    heroGroup.add(steamGroup);

    // ── Realistic Roasted Coffee Beans (Grounded + Orbiting) ──
    function makeBeanGeo() {
      const g = new THREE.SphereGeometry(0.14, 24, 20);
      const pos = g.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        let x = pos.getX(i);
        let y = pos.getY(i) * 1.44;
        let z = pos.getZ(i) * 0.72;
        if (z > 0) {
          const sCurve = Math.sin(y * 9.5) * 0.016;
          const groove = Math.exp(-Math.pow(x - sCurve, 2) / 0.0014) * 0.05;
          z = z * 0.74 - groove;
        }
        pos.setXYZ(i, x, y, z);
      }
      g.computeVertexNormals();
      return g;
    }
    const beanGeo = makeBeanGeo();
    const beanMat = new THREE.MeshPhysicalMaterial({
      color: 0x3b1e0e,
      roughness: 0.34,
      metalness: 0.05,
      clearcoat: 0.35,
      clearcoatRoughness: 0.32,
      bumpMap: grainBump,
      bumpScale: 0.01,
    });

    // Grounded coffee beans sitting directly on the marble plinth
    const restingBeans = [
      [1.38, -0.11, 1.24, 0.76, 1.52, 0.3, 0.4],
      [1.56, -0.11, 0.98, 0.72, 1.58, -0.4, 1.2],
      [-1.52, -0.11, 1.04, 0.78, 1.48, 0.8, 0.5],
      [-1.28, -0.11, 1.38, 0.68, 1.62, 1.2, 2.1],
      [0.92, -0.11, -1.62, 0.74, 1.50, 0.2, 0.9],
    ];
    restingBeans.forEach(([x, y, z, s, rx, ry, rz]) => {
      const m = new THREE.Mesh(beanGeo, beanMat);
      m.position.set(x, y, z);
      m.scale.setScalar(s);
      m.rotation.set(rx, ry, rz);
      m.castShadow = true;
      heroGroup.add(m);
    });

    // Floating depth-layered roasted beans gently bobbing
    const floating = [];
    const floatCoords = [
      [1.88, 0.96, 0.62, 0.92],
      [-1.82, 1.15, 0.32, 0.88],
      [1.54, 0.14, 1.38, 0.74],
      [-1.64, 0.24, 1.22, 0.82],
      [1.04, 1.72, -0.62, 0.76],
      [-1.18, 1.62, -0.84, 0.72],
      [2.16, 0.46, -0.58, 0.70],
      [-2.14, 0.58, -0.48, 0.74],
    ];
    floatCoords.forEach(([x, y, z, s], idx) => {
      const m = new THREE.Mesh(beanGeo, beanMat);
      m.position.set(x, y, z);
      m.scale.setScalar(s);
      m.rotation.set(idx * 0.7, idx * 1.15, idx * 0.45);
      m.castShadow = true;
      scene.add(m);
      floating.push({ mesh: m, baseY: y, phase: idx * 0.85, speed: 0.6 + (idx % 3) * 0.2 });
    });

    // Golden warm floating aroma dust
    const dustN = 64;
    const dustGeo = new THREE.BufferGeometry();
    const dustPos = new Float32Array(dustN * 3);
    for (let i = 0; i < dustN; i++) {
      dustPos[i * 3] = (Math.random() - 0.5) * 6.8;
      dustPos[i * 3 + 1] = Math.random() * 4.0 - 0.7;
      dustPos[i * 3 + 2] = (Math.random() - 0.5) * 4.2;
    }
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
    const dust = new THREE.Points(dustGeo, new THREE.PointsMaterial({
      size: 0.13,
      map: makeBokehTex(),
      transparent: true,
      opacity: 0.52,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }));
    scene.add(dust);

    // ── Drag-to-Orbit + Interactive Camera Presets ──
    let dragging = false, px = 0, py = 0;
    let rotY = -0.42, rotX = 0.05, velY = 0, velX = 0;
    let scrollFactor = 0, activePreset = 'studio';
    let parX = 0, parY = 0;

    const PRESETS = {
      studio: { x: 0.25, y: 2.85, z: 6.15, ty: 0.42, rx: 0.05 },
      top:    { x: 0.0,  y: 5.15, z: 1.55, ty: 0.75, rx: 0.0 },
      macro:  { x: 1.15, y: 0.85, z: 3.95, ty: 0.28, rx: 0.02 },
    };

    const el = renderer.domElement;
    el.style.cursor = 'grab';
    el.addEventListener('pointerdown', (e) => {
      dragging = true;
      px = e.clientX; py = e.clientY;
      el.style.cursor = 'grabbing';
      el.setPointerCapture?.(e.pointerId);
    });
    el.addEventListener('pointermove', (e) => {
      const rect = container.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
      const ny = ((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1;
      if (dragging) {
        velY = (e.clientX - px) * 0.011;
        velX = (e.clientY - py) * 0.006;
        rotY += velY;
        rotX = Math.max(-0.35, Math.min(0.65, rotX + velX));
        px = e.clientX; py = e.clientY;
      } else {
        parX = nx * 0.36;
        parY = -ny * 0.18;
      }
    });
    const endDrag = () => { dragging = false; el.style.cursor = 'grab'; };
    window.addEventListener('pointerup', endDrag);
    el.addEventListener('pointercancel', endDrag);

    function goPreset(name) {
      const p = PRESETS[name];
      if (!p) return;
      activePreset = name;
      document.querySelectorAll('[data-cam]').forEach((b) => b.classList.toggle('active', b.dataset.cam === name));
      if (window.gsap) {
        window.gsap.to(camState, {
          x: p.x, y: p.y, z: p.z, ty: p.ty,
          duration: 1.05, ease: 'power3.inOut',
        });
        window.gsap.to({ v: rotX }, {
          v: p.rx, duration: 0.9, ease: 'power3.inOut',
          onUpdate() { rotX = this.targets()[0].v; },
        });
      } else {
        Object.assign(camState, p);
        rotX = p.rx;
      }
    }
    window.setAmohaCam = goPreset;
    window.resetAmohaCup = () => { rotY = -0.42; velY = 0; velX = 0; goPreset('studio'); };

    document.querySelectorAll('[data-cam]').forEach((b) => {
      b.addEventListener('click', () => goPreset(b.dataset.cam));
    });

    if (window.gsap && window.ScrollTrigger) {
      window.gsap.registerPlugin(window.ScrollTrigger);
      window.ScrollTrigger.create({
        trigger: '#home',
        start: 'top top',
        end: 'bottom top',
        scrub: true,
        onUpdate: (self) => { scrollFactor = self.progress; },
      });
    }

    const onResize = () => {
      const w = Math.max(200, container.clientWidth);
      const h = Math.max(200, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };
    onResize();
    heroGroup.rotation.set(rotX, rotY, 0);
    renderer.render(scene, camera);
    window.addEventListener('resize', onResize);

    let visible = true;
    const io = new IntersectionObserver((entries) => {
      visible = entries[0]?.isIntersecting ?? true;
    }, { threshold: 0.02 });
    io.observe(container);

    const clock = new THREE.Clock();
    function tick() {
      requestAnimationFrame(tick);
      if (!visible || document.hidden) return;
      const dt = Math.min(0.05, clock.getDelta());
      const t = clock.elapsedTime;

      if (!reduced) {
        steamMat.uniforms.uTime.value = t;
        glintMat.uniforms.uTime.value = t;
        underHaloMat.uniforms.uTime.value = t;
        haloDisc.material.uniforms.uTime.value = t;
        if (!dragging) {
          rotY += (activePreset === 'top' ? 0.0012 : 0.0026) + velY;
          rotX = Math.max(-0.35, Math.min(0.65, rotX + velX));
          velY *= 0.92;
          velX *= 0.92;
        }
        floating.forEach((b) => {
          b.mesh.position.y = b.baseY + Math.sin(t * b.speed + b.phase) * 0.14;
          b.mesh.rotation.x += dt * 0.24;
          b.mesh.rotation.y += dt * 0.30;
        });
        dust.rotation.y = t * 0.028;
      }

      heroGroup.rotation.y = rotY;
      heroGroup.rotation.x = rotX + scrollFactor * (activePreset === 'top' ? 0 : 0.36);
      heroGroup.position.y = (reduced ? 0 : Math.sin(t * 0.72) * 0.032) - scrollFactor * 0.22;

      camera.position.set(
        camState.x + parX,
        camState.y + parY + scrollFactor * (activePreset === 'top' ? 0 : 0.95),
        camState.z - scrollFactor * (activePreset === 'top' ? 0 : 0.65)
      );
      camera.lookAt(camState.tx, camState.ty, camState.tz);
      haloDisc.lookAt(camera.position);

      renderer.render(scene, camera);
    }
    tick();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initHero3D);
  else initHero3D();
})();
