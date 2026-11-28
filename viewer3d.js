/* Bin Suhail — interactive 3D machine viewer + instant quote configurator.
   Three.js is fetched from a public CDN only when the viewer scrolls into view
   (zero cost to first paint, zero Netlify bandwidth for the library).
   Models are built procedurally (no GLB downloads), so the whole 3D experience weighs ~0 KB on our CDN. */
const THREE_URL = 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js';

const MACHINES = {
  'bps-c2-3': { name: 'G+D BPS C2 (3-pocket)', kind: 'sorter', pockets: 3, cat: 'Cash sorting machine',
    blurb: 'Fitness sorter for branches and cash centres — three output pockets for more sorting variants.' },
  'bps-c2-2': { name: 'G+D BPS C2 (2-pocket)', kind: 'sorter', pockets: 2, cat: 'Cash sorting machine',
    blurb: 'Compact two-pocket sorter for denomination and orientation sorting at the teller line.' },
  'xpecto': { name: 'Cassida Xpecto', kind: 'counter', pockets: 1, cat: 'Multi-currency counter',
    blurb: 'Mixed-value, multi-currency counter with UV, MG and IR authentication.' },
  'ih-110': { name: 'Hitachi iH-110', kind: 'counter', pockets: 1, cat: 'Banknote counter',
    blurb: 'Robust bank-grade banknote counter and discriminator for the teller desk.' },
};

const root = document.querySelector('[data-v3d]');
if (root) init(root);

function init(root) {
  const stageEl = root.querySelector('[data-v3d-stage]');
  const canvas = root.querySelector('canvas');
  const poster = root.querySelector('[data-v3d-poster]');
  const loadBtn = root.querySelector('[data-v3d-load]');
  const status = root.querySelector('[data-v3d-status]');
  const labelsEl = root.querySelector('[data-v3d-labels]');
  const form = root.querySelector('[data-cfg]');
  const summary = root.querySelector('[data-cfg-summary]');
  const cta = root.querySelector('[data-cfg-cta]');
  const wa = root.querySelector('[data-cfg-wa]');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const saveData = navigator.connection && (navigator.connection.saveData || /2g/.test(navigator.connection.effectiveType || ''));

  let api = null; // set once three.js is ready

  /* ---------------- configurator (works without 3D) ---------------- */
  const val = (n) => { const el = form.elements[n]; return el ? el.value : ''; };
  const checked = (n) => Array.from(form.querySelectorAll(`[name="${n}"]:checked`)).map((i) => i.value);
  function currentId() { return val('machine') || 'bps-c2-3'; }
  function config() {
    const m = MACHINES[currentId()];
    const qty = Math.max(1, Math.min(500, parseInt(val('qty'), 10) || 1));
    return { id: currentId(), m, qty, cur: checked('currency'), vol: val('volume'), emirates: checked('emirate'), plan: val('plan') };
  }
  function text(c) {
    return [`Machine: ${c.m.name} (${c.m.cat})`, `Units: ${c.qty}`, `Currencies: ${c.cur.join(', ') || 'AED'}`,
      `Daily volume: ${c.vol}`, `Delivery: ${c.emirates.join(', ') || 'Dubai'}`, `Service plan: ${c.plan}`].join('\n');
  }
  function render() {
    const c = config();
    const rows = [['Machine', c.m.name], ['Category', c.m.cat], ['Output pockets', c.m.kind === 'sorter' ? `${c.m.pockets} + reject` : '1 stacker + reject'],
      ['Units', c.qty], ['Currencies', c.cur.join(' · ') || 'AED'], ['Daily volume', c.vol],
      ['Delivery & install', c.emirates.join(', ') || 'Dubai'], ['Service plan', c.plan]];
    summary.innerHTML = rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(String(v))}</dd></div>`).join('');
    root.querySelector('[data-cfg-blurb]').textContent = c.m.blurb;
    const t = text(c);
    try { sessionStorage.setItem('bs-config', t); } catch (e) {}
    cta.href = `./contact.html?type=quote&product=${encodeURIComponent(c.m.name)}&config=${encodeURIComponent(t)}`;
    if (wa) wa.href = `https://wa.me/971555791175?text=${encodeURIComponent('Quotation request — Bin Suhail website\n\n' + t)}`;
    if (api) api.show(c.id);
  }
  form.addEventListener('input', render);
  form.addEventListener('change', render);
  render();

  /* ---------------- lazy 3D ---------------- */
  function start() {
    if (api || root.dataset.v3dState) return;
    root.dataset.v3dState = 'loading';
    status.textContent = 'Loading 3D viewer…';
    import(THREE_URL).then((THREE) => {
      api = scene(THREE);
      root.dataset.v3dState = 'ready';
      status.textContent = 'Drag to rotate · scroll or pinch to zoom';
      poster.hidden = true;
      api.show(currentId());
    }).catch(() => {
      root.dataset.v3dState = 'failed';
      status.textContent = '3D preview unavailable on this connection — showing product photo.';
    });
  }
  loadBtn.addEventListener('click', start);
  const hasGL = (() => { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) { return false; } })();
  if (!hasGL) { loadBtn.hidden = true; status.textContent = 'Your browser does not support 3D — showing product photo.'; return; }
  if (!saveData && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver((es) => { if (es[0].isIntersecting) { io.disconnect(); start(); } }, { rootMargin: '250px' });
    io.observe(stageEl);
  }

  /* ---------------- three.js scene ---------------- */
  function scene(THREE) {
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    const sc = new THREE.Scene();
    const cam = new THREE.PerspectiveCamera(32, 1, 0.1, 100);

    sc.add(new THREE.HemisphereLight(0xcfdcff, 0x1a0d18, 1.1));
    const key = new THREE.DirectionalLight(0xffffff, 2.4); key.position.set(3.5, 5, 4); key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024); key.shadow.camera.left = -3; key.shadow.camera.right = 3; key.shadow.camera.top = 3; key.shadow.camera.bottom = -3;
    sc.add(key);
    const rim = new THREE.DirectionalLight(0xff7d9b, 1.6); rim.position.set(-4, 2.5, -3); sc.add(rim);
    const fill = new THREE.PointLight(0x9fb8ff, 8, 12); fill.position.set(-2.5, 1.2, 3); sc.add(fill);

    const floor = new THREE.Mesh(new THREE.CircleGeometry(3.2, 64), new THREE.ShadowMaterial({ opacity: 0.35 }));
    floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; sc.add(floor);
    const ring = new THREE.Mesh(new THREE.RingGeometry(2.0, 2.03, 96), new THREE.MeshBasicMaterial({ color: 0xd2416a, transparent: true, opacity: 0.55 }));
    ring.rotation.x = -Math.PI / 2; ring.position.y = 0.002; sc.add(ring);

    const M = {
      shell: new THREE.MeshPhysicalMaterial({ color: 0xe9ecf2, roughness: 0.35, metalness: 0.05, clearcoat: 0.6, clearcoatRoughness: 0.3 }),
      dark: new THREE.MeshStandardMaterial({ color: 0x1b2235, roughness: 0.55, metalness: 0.3 }),
      trim: new THREE.MeshStandardMaterial({ color: 0x8c1c38, roughness: 0.4, metalness: 0.4 }),
      metal: new THREE.MeshStandardMaterial({ color: 0xb8c0d0, roughness: 0.25, metalness: 0.9 }),
      glass: new THREE.MeshPhysicalMaterial({ color: 0x0b1530, roughness: 0.05, metalness: 0, transmission: 0, clearcoat: 1, emissive: 0x1f4fbf, emissiveIntensity: 0.55 }),
      note: new THREE.MeshStandardMaterial({ color: 0xc9d8c0, roughness: 0.9 }),
      note2: new THREE.MeshStandardMaterial({ color: 0xd9c9a8, roughness: 0.9 }),
      led: new THREE.MeshBasicMaterial({ color: 0x45f0a0 }),
    };
    const box = (w, h, d, mat, x, y, z, r = 0) => {
      const g = r ? roundedBox(THREE, w, h, d, r) : new THREE.BoxGeometry(w, h, d);
      const m = new THREE.Mesh(g, mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; return m;
    };
    const stack = (n, w, d, x, y, z, mat) => {
      const g = new THREE.Group();
      for (let i = 0; i < n; i++) { const s = box(w, 0.012, d, i % 2 ? M.note : M.note2, x + (Math.random() - 0.5) * 0.01, y + i * 0.013, z); s.castShadow = false; g.add(s); }
      g.userData.base = y; return g;
    };

    function build(id) {
      const m = MACHINES[id]; const g = new THREE.Group(); const anchors = {};
      const stacks = [];
      if (m.kind === 'sorter') {
        const W = 0.62 + m.pockets * 0.34, H = 0.95, D = 0.95;
        g.add(box(W, H, D, M.shell, 0, H / 2, 0, 0.06));
        g.add(box(W + 0.02, 0.06, D + 0.02, M.dark, 0, 0.03, 0, 0.02));
        // top feeder hopper
        g.add(box(0.5, 0.06, 0.42, M.dark, -W / 2 + 0.36, H + 0.03, 0.05, 0.02));
        g.add(box(0.04, 0.22, 0.42, M.metal, -W / 2 + 0.13, H + 0.14, 0.05));
        const feed = stack(14, 0.36, 0.17, -W / 2 + 0.36, H + 0.07, 0.05); g.add(feed); stacks.push({ s: feed, phase: 0, feeder: true });
        anchors['Feed hopper'] = new THREE.Vector3(-W / 2 + 0.36, H + 0.3, 0.05);
        // touch display on an arm
        const disp = new THREE.Group();
        disp.add(box(0.46, 0.3, 0.035, M.dark, 0, 0, 0, 0.02));
        disp.add(box(0.42, 0.26, 0.01, M.glass, 0, 0, 0.022));
        disp.add(box(0.05, 0.18, 0.05, M.metal, 0, -0.22, -0.03));
        disp.position.set(W / 2 - 0.32, H + 0.3, 0.12); disp.rotation.x = -0.35; g.add(disp);
        anchors['Touch control panel'] = new THREE.Vector3(W / 2 - 0.32, H + 0.5, 0.15);
        // output pockets on the front
        const pw = 0.28, startX = -W / 2 + 0.62;
        for (let i = 0; i < m.pockets; i++) {
          const x = startX + i * 0.34;
          g.add(box(pw + 0.04, 0.3, 0.08, M.dark, x, 0.42, D / 2 + 0.02, 0.02));
          g.add(box(pw, 0.02, 0.22, M.metal, x, 0.3, D / 2 + 0.1));
          g.add(box(0.03, 0.03, 0.01, M.led, x + pw / 2 - 0.03, 0.55, D / 2 + 0.065));
          const s = stack(6 + i * 3, pw - 0.06, 0.13, x, 0.32, D / 2 + 0.11); g.add(s); stacks.push({ s, phase: i * 0.9 });
        }
        anchors[`Output pockets (${m.pockets})`] = new THREE.Vector3(startX + (m.pockets - 1) * 0.17, 0.62, D / 2 + 0.12);
        // reject pocket
        g.add(box(0.26, 0.16, 0.08, M.trim, -W / 2 + 0.22, 0.42, D / 2 + 0.02, 0.02));
        g.add(box(0.2, 0.015, 0.14, M.metal, -W / 2 + 0.22, 0.35, D / 2 + 0.08));
        anchors['Reject pocket'] = new THREE.Vector3(-W / 2 + 0.22, 0.52, D / 2 + 0.08);
        g.add(box(W - 0.2, 0.012, 0.01, M.trim, 0, H - 0.08, D / 2 + 0.005));
      } else {
        const W = 0.62, H = 0.5, D = 0.62;
        g.add(box(W, H, D, M.shell, 0, H / 2 + 0.03, 0, 0.07));
        g.add(box(W + 0.02, 0.05, D + 0.02, M.dark, 0, 0.025, 0, 0.02));
        // sloped hopper at the back-top
        const hop = box(0.4, 0.04, 0.3, M.dark, 0, H + 0.08, -0.12, 0.015); hop.rotation.x = 0.5; g.add(hop);
        g.add(box(0.03, 0.18, 0.28, M.metal, -0.2, H + 0.12, -0.12));
        g.add(box(0.03, 0.18, 0.28, M.metal, 0.2, H + 0.12, -0.12));
        const feed = stack(12, 0.34, 0.16, 0, H + 0.1, -0.12); feed.rotation.x = 0.5; g.add(feed); stacks.push({ s: feed, phase: 0, feeder: true });
        anchors['Feed hopper'] = new THREE.Vector3(0, H + 0.32, -0.15);
        // front stacker
        g.add(box(0.42, 0.2, 0.1, M.dark, 0, 0.22, D / 2 + 0.01, 0.03));
        g.add(box(0.38, 0.015, 0.2, M.metal, 0, 0.13, D / 2 + 0.08));
        const s = stack(10, 0.32, 0.13, 0, 0.145, D / 2 + 0.09); g.add(s); stacks.push({ s, phase: 0.4 });
        anchors['Front stacker'] = new THREE.Vector3(0, 0.36, D / 2 + 0.1);
        // control panel with display
        const panel = box(0.46, 0.04, 0.16, M.dark, 0, H + 0.0, D / 2 - 0.1, 0.015); panel.rotation.x = -0.45; g.add(panel);
        const scr = box(0.24, 0.01, 0.1, M.glass, -0.07, H + 0.025, D / 2 - 0.09); scr.rotation.x = -0.45; g.add(scr);
        for (let i = 0; i < 3; i++) { const b = box(0.035, 0.015, 0.035, i === 0 ? M.trim : M.metal, 0.11 + i * 0.045, H + 0.02, D / 2 - 0.08); b.rotation.x = -0.45; g.add(b); }
        anchors['Control panel & display'] = new THREE.Vector3(0, H + 0.12, D / 2 - 0.05);
        g.add(box(0.12, 0.06, 0.06, M.trim, W / 2 - 0.1, 0.2, D / 2 + 0.02, 0.015));
        anchors['Reject pocket'] = new THREE.Vector3(W / 2 - 0.1, 0.28, D / 2 + 0.04);
      }
      return { g, anchors, stacks, size: m.kind === 'sorter' ? 2.2 : 1.35 };
    }

    let cur = null, curId = '', targetDist = 3.4, dist = 3.4;
    let yaw = -0.55, pitch = 0.32, vYaw = 0, auto = !reduce, visible = true, dirty = true;
    const lookY = { v: 0.5 };

    function show(id) {
      if (id === curId) return; curId = id;
      if (cur) { sc.remove(cur.g); cur.g.traverse((o) => { if (o.geometry) o.geometry.dispose(); }); }
      cur = build(id); sc.add(cur.g);
      targetDist = cur.size * 1.75; lookY.v = MACHINES[id].kind === 'sorter' ? 0.62 : 0.35;
      cur.g.scale.setScalar(0.92);
      labelsEl.innerHTML = Object.keys(cur.anchors).map((k) => `<span class="v3d__lbl"><i></i>${k}</span>`).join('');
      dirty = true; kick();
    }

    // pointer controls (no extra library)
    let drag = null;
    canvas.addEventListener('pointerdown', (e) => { canvas.focus({ preventScroll: true }); drag = { x: e.clientX, y: e.clientY }; canvas.setPointerCapture(e.pointerId); auto = false; kick(); });
    canvas.addEventListener('pointermove', (e) => {
      if (!drag) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag = { x: e.clientX, y: e.clientY };
      vYaw = -dx * 0.006; yaw += vYaw; pitch = Math.max(-0.05, Math.min(1.1, pitch + dy * 0.004)); dirty = true;
    });
    const end = () => { drag = null; };
    canvas.addEventListener('pointerup', end); canvas.addEventListener('pointercancel', end);
    canvas.addEventListener('wheel', (e) => { if (document.activeElement !== canvas && !e.ctrlKey) return; e.preventDefault(); targetDist = Math.max(cur.size * 1.05, Math.min(cur.size * 2.8, targetDist * (1 + Math.sign(e.deltaY) * 0.08))); kick(); }, { passive: false });
    let pinch = 0;
    canvas.addEventListener('touchmove', (e) => {
      if (e.touches.length !== 2) return; const d = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
      if (pinch) targetDist = Math.max(cur.size * 1.05, Math.min(cur.size * 2.8, targetDist * pinch / d)); pinch = d; kick();
    }, { passive: true });
    canvas.addEventListener('touchend', () => { pinch = 0; });
    root.querySelectorAll('[data-v3d-view]').forEach((b) => b.addEventListener('click', () => {
      const v = b.getAttribute('data-v3d-view');
      ({ front: () => { yaw = 0; pitch = 0.15; }, top: () => { yaw = 0; pitch = 1.05; }, side: () => { yaw = -1.3; pitch = 0.25; }, spin: () => { auto = !auto; } })[v]();
      dirty = true; kick();
    }));
    const lblToggle = root.querySelector('[data-v3d-labels-toggle]');
    lblToggle.addEventListener('click', () => { const on = labelsEl.hidden; labelsEl.hidden = !on; lblToggle.setAttribute('aria-pressed', String(on)); });

    function resize() {
      const r = stageEl.getBoundingClientRect(); renderer.setSize(r.width, r.height, false);
      cam.aspect = r.width / Math.max(1, r.height); cam.updateProjectionMatrix(); dirty = true; kick();
    }
    new ResizeObserver(resize).observe(stageEl);
    new IntersectionObserver((es) => { visible = es[0].isIntersecting; if (visible) kick(); }).observe(stageEl);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) kick(); });

    let raf = 0, t0 = performance.now();
    function kick() { if (!raf && visible && !document.hidden) raf = requestAnimationFrame(tick); }
    const v = new THREE.Vector3();
    function tick(now) {
      raf = 0; const dt = Math.min(0.05, (now - t0) / 1000); t0 = now;
      if (auto) yaw += dt * 0.35; else if (!drag && Math.abs(vYaw) > 1e-4) { yaw += vYaw; vYaw *= 0.92; }
      dist += (targetDist - dist) * Math.min(1, dt * 6);
      if (cur) {
        const s = cur.g.scale.x; if (s < 1) cur.g.scale.setScalar(Math.min(1, s + dt * 0.6));
        if (!reduce) cur.stacks.forEach((st) => { // notes "flow": feeder shrinks while pockets grow
          const k = (Math.sin(now / 900 + st.phase) + 1) / 2;
          st.s.children.forEach((n, i) => { n.visible = st.feeder ? i < st.s.children.length * (1 - k * 0.6) : i < st.s.children.length * (0.3 + k * 0.7); });
        });
      }
      cam.position.set(Math.sin(yaw) * Math.cos(pitch) * dist, lookY.v + Math.sin(pitch) * dist, Math.cos(yaw) * Math.cos(pitch) * dist);
      cam.lookAt(0, lookY.v, 0);
      renderer.render(sc, cam);
      if (cur && !labelsEl.hidden) {
        const w = stageEl.clientWidth, h = stageEl.clientHeight, els = labelsEl.children;
        Object.values(cur.anchors).forEach((p, i) => {
          v.copy(p).project(cam); const el = els[i]; if (!el) return;
          el.style.transform = `translate(${(v.x * 0.5 + 0.5) * w}px, ${(-v.y * 0.5 + 0.5) * h}px)`;
        });
      }
      const moving = auto || drag || Math.abs(vYaw) > 1e-4 || Math.abs(targetDist - dist) > 0.002 || (cur && cur.g.scale.x < 1) || !reduce;
      if (moving || dirty) { dirty = false; kick(); }
    }
    resize();
    return { show };
  }
}

function esc(s) { return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }

function roundedBox(THREE, w, h, d, r) {
  // extruded rounded rectangle (front profile) — cheap rounded look without extra addons
  const s = new THREE.Shape(), x = -w / 2, y = -h / 2; r = Math.min(r, w / 2, h / 2);
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h); s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  const b = Math.min(r, d / 4);
  const g = new THREE.ExtrudeGeometry(s, { depth: d - b * 2, bevelEnabled: true, bevelThickness: b, bevelSize: b * 0.6, bevelSegments: 3, curveSegments: 6 });
  g.translate(0, 0, -(d - b * 2) / 2); return g;
}
