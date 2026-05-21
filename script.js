/* ══════════════════════════════════════════════════
   SUHITA SRUTEE — Portfolio JS  (Updated v2)
   Three.js · Nav · Reveal · Bars · Form
══════════════════════════════════════════════════ */

/* ═══ 1. THREE.JS 3D SCENE ═══ */
(function initThree() {
  const canvas = document.getElementById('threeCanvas');
  if (!canvas) return;
  const wrap = document.getElementById('home3d');

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type    = THREE.PCFSoftShadowMap;

  const scene  = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(52, 1, 0.1, 100);
  camera.position.set(0, 0.6, 4.8);

  function resize() {
    const w = wrap.clientWidth, h = wrap.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  resize();

  const ro = new ResizeObserver(resize);
  ro.observe(wrap);

  /* ── Lighting ── */
  scene.add(new THREE.AmbientLight(0xfce8e0, 0.9));

  const dir = new THREE.DirectionalLight(0xffffff, 1.3);
  dir.position.set(5, 8, 5);
  dir.castShadow = true;
  scene.add(dir);

  const pA = new THREE.PointLight(0xb5638c, 3, 14);
  pA.position.set(-3, 2, 2);
  scene.add(pA);

  const pB = new THREE.PointLight(0x7a9e8e, 2.2, 12);
  pB.position.set(3, -2, 1);
  scene.add(pB);

  /* ── Central Icosahedron ── */
  const icoGeo  = new THREE.IcosahedronGeometry(1.05, 1);
  const icoMat  = new THREE.MeshPhongMaterial({
    color: 0xe8d4ec, specular: 0xffffff, shininess: 90,
    transparent: true, opacity: 0.88,
  });
  const icoMesh = new THREE.Mesh(icoGeo, icoMat);
  icoMesh.castShadow = true;
  scene.add(icoMesh);

  // Wireframe overlay
  const wireMat  = new THREE.MeshBasicMaterial({ color: 0xc9b8d8, wireframe: true, transparent: true, opacity: 0.2 });
  const wireOver = new THREE.Mesh(icoGeo, wireMat);
  icoMesh.add(wireOver);

  /* ── Rings ── */
  const ring1 = makeRing(1.7,  0.042, 0xb5638c, 0.72);
  const ring2 = makeRing(1.95, 0.028, 0xd4c4e8, 0.58); ring2.rotation.x = Math.PI / 2.8;
  const ring3 = makeRing(2.15, 0.02,  0x7a9e8e, 0.45); ring3.rotation.y = Math.PI / 2;
  [ring1, ring2, ring3].forEach(r => scene.add(r));

  function makeRing(radius, tube, color, opacity) {
    const g = new THREE.TorusGeometry(radius, tube, 16, 90);
    const m = new THREE.MeshPhongMaterial({ color, specular: 0xffffff, shininess: 110, transparent: true, opacity });
    return new THREE.Mesh(g, m);
  }

  /* ── Floating orbs ── */
  const orbData = [
    [2.3,  0.6,  0.2], [-2.1,  0.5, 0.3],
    [0.4,  2.2,  0.0], [ 0.5, -2.1, 0.4],
    [-0.9, 1.7,  0.5], [ 1.6, -1.2, 0.3],
    [-1.4, -1.6, 0.2], [ 0.0,  0.0, 2.5],
  ];
  const orbs = orbData.map(([x, y, z]) => {
    const r   = 0.09 + Math.random() * 0.11;
    const geo = new THREE.SphereGeometry(r, 12, 12);
    const mat = new THREE.MeshPhongMaterial({
      color: new THREE.Color().setHSL(0.82 + Math.random() * 0.22, 0.45, 0.65 + Math.random() * 0.16),
      specular: 0xffffff, shininess: 140, transparent: true, opacity: 0.82,
    });
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.userData = { baseY: y, phase: Math.random() * Math.PI * 2, speed: 0.6 + Math.random() * 0.85 };
    scene.add(m);
    return m;
  });

  /* ── Particles ── */
  const N = 200, pos = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) {
    const th = Math.random() * Math.PI * 2, ph = Math.acos(2 * Math.random() - 1);
    const r  = 3.0 + Math.random() * 1.8;
    pos[i*3]   = r * Math.sin(ph) * Math.cos(th);
    pos[i*3+1] = r * Math.sin(ph) * Math.sin(th);
    pos[i*3+2] = r * Math.cos(ph);
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const pMat = new THREE.PointsMaterial({ color: 0xb5638c, size: 0.032, transparent: true, opacity: 0.55 });
  const pts  = new THREE.Points(pGeo, pMat);
  scene.add(pts);

  /* ── Mouse / Touch drag ── */
  let drag = false, px = 0, py = 0;
  const rot = { x: 0.3, y: 0 }, rotT = { x: 0.3, y: 0 };

  function onDown(x, y) { drag = true;  px = x; py = y; }
  function onUp()        { drag = false; }
  function onMove(x, y)  {
    if (!drag) return;
    rotT.y += (x - px) * 0.007; rotT.x += (y - py) * 0.007;
    px = x; py = y;
  }

  canvas.addEventListener('pointerdown', e => onDown(e.clientX, e.clientY));
  window.addEventListener('pointerup',   onUp);
  window.addEventListener('pointermove', e => onMove(e.clientX, e.clientY));

  canvas.addEventListener('touchstart', e => onDown(e.touches[0].clientX, e.touches[0].clientY), { passive: true });
  window.addEventListener('touchend',   onUp);
  window.addEventListener('touchmove',  e => onMove(e.touches[0].clientX, e.touches[0].clientY), { passive: true });

  /* ── Render loop ── */
  let t = 0;
  (function frame() {
    requestAnimationFrame(frame);
    t += 0.012;

    rot.x += (rotT.x - rot.x) * 0.08;
    rot.y += (rotT.y - rot.y) * 0.08;
    if (!drag) rotT.y += 0.003;

    icoMesh.rotation.set(rot.x, rot.y, 0);
    ring1.rotation.z = rot.y * 0.55 + t * 0.24;
    ring1.rotation.x = rot.x * 0.45;
    ring2.rotation.y = t * 0.17;
    ring3.rotation.z = -t * 0.13;
    pts.rotation.y   =  t * 0.055;
    pts.rotation.x   =  t * 0.028;

    orbs.forEach(o => {
      o.position.y = o.userData.baseY + Math.sin(t * o.userData.speed + o.userData.phase) * 0.17;
    });

    pA.position.set(Math.sin(t * 0.65) * 4, 2, Math.cos(t * 0.65) * 4);
    pB.position.set(Math.cos(t * 0.48) * 3, -2, Math.sin(t * 0.48) * 3);

    renderer.render(scene, camera);
  })();
})();


/* ═══ 2. NAV — scroll shadow + active link + hamburger ═══ */
(function initNav() {
  const navbar    = document.getElementById('navbar');
  const hamburger = document.getElementById('hamburger');
  const navLinks  = document.getElementById('navLinks');
  const links     = document.querySelectorAll('.nav__link');
  const sections  = document.querySelectorAll('section[id]');

  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 40);

    const top = window.scrollY + 90;
    sections.forEach(sec => {
      if (sec.offsetTop <= top && sec.offsetTop + sec.offsetHeight > top) {
        links.forEach(l => l.classList.remove('active'));
        const a = navbar.querySelector(`a[href="#${sec.id}"]`);
        if (a) a.classList.add('active');
      }
    });
  }, { passive: true });

  hamburger.addEventListener('click', () => {
    const open = hamburger.classList.toggle('open');
    navLinks.classList.toggle('open', open);
    document.body.style.overflow = open ? 'hidden' : '';
  });

  links.forEach(l => l.addEventListener('click', () => {
    hamburger.classList.remove('open');
    navLinks.classList.remove('open');
    document.body.style.overflow = '';
  }));
})();


/* ═══ 3. SCROLL REVEAL ═══ */
(function initReveal() {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e, i) => {
      if (e.isIntersecting) {
        setTimeout(() => e.target.classList.add('visible'), i * 75);
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.1 });
  document.querySelectorAll('.reveal').forEach(el => io.observe(el));
})();


/* ═══ 4. SKILL BAR ANIMATION ═══ */
(function initBars() {
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        setTimeout(() => { e.target.style.width = e.target.dataset.w + '%'; }, 250);
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.25 });
  document.querySelectorAll('.bar__fill').forEach(b => io.observe(b));
})();


/* ═══ 5. CONTACT FORM ═══ */
(function initForm() {
  const form    = document.getElementById('contactForm');
  const success = document.getElementById('formSuccess');
  if (!form) return;
  form.addEventListener('submit', e => {
    e.preventDefault();
    const btn = form.querySelector('button[type=submit]');
    btn.textContent = 'Sending…';
    btn.disabled    = true;
    setTimeout(() => {
      form.reset();
      success.classList.add('visible');
      btn.textContent = 'Send Message ✦';
      btn.disabled    = false;
      setTimeout(() => success.classList.remove('visible'), 4000);
    }, 1200);
  });
})();


/* ═══ 6. PROFILE PHOTO — show initials if no image ═══ */
(function checkPhoto() {
  const img      = document.getElementById('profileImg');
  const initials = document.getElementById('profileInitials');
  if (!img) return;
  if (!img.src || img.src === window.location.href) {
    img.style.display      = 'none';
    initials.style.display = 'flex';
  }
})();


/* ═══ 7. SMOOTH SCROLL fallback ═══ */
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    const t = document.querySelector(a.getAttribute('href'));
    if (t) { e.preventDefault(); t.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
  });
});