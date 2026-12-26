// A 3D city crossroads that stands in for the live camera. Built only when the AR view first opens.
function makeStreet() {
  const T = window.THREE; if (!T) return null;
  let R; try { R = new T.WebGLRenderer({ antialias: true, alpha: true }); } catch (e) { return null; }
  R.outputEncoding = T.sRGBEncoding; R.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  const S = new T.Scene(), cam = new T.PerspectiveCamera(62, .46, .1, 420);
  cam.rotation.order = 'YXZ'; cam.position.y = 1.9;
  const col = c => new T.Color(c).convertSRGBToLinear(), L = c => new T.MeshLambertMaterial({ color: col(c) });
  S.fog = new T.Fog(col('#efe3c2').getHex(), 30, 260);
  S.add(new T.HemisphereLight('#fff6dc', '#9a7d70', 1.15));
  const sun = new T.DirectionalLight('#ffdca6', 1.5); sun.position.set(-40, 80, 30); S.add(sun);
  let sd = 7; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const cv = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; return t; };
  // four storeys by four bays per tile; one tile = 14 m
  const walls = [['#a5705a', '#d9b79a'], ['#8c6a5e', '#c7a78f'], ['#c0a07e', '#e7d3b4'], ['#94857d', '#c9bcae'], ['#7d5148', '#c09a82']].map(([w, trim]) =>
    new T.MeshLambertMaterial({ map: cv(256, 256, (g) => {
      g.fillStyle = w; g.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 700; i++) { g.fillStyle = rnd() > .5 ? '#0000000d' : '#ffffff10'; g.fillRect(rnd() * 256, rnd() * 256, 12, 4); }
      for (let y = 0; y < 4; y++) { g.fillStyle = trim; g.fillRect(0, y * 64 + 58, 256, 5); for (let x = 0; x < 4; x++) {
        const X = x * 64 + 16, Y = y * 64 + 12; g.fillStyle = trim; g.fillRect(X - 4, Y - 5, 40, 46);
        g.fillStyle = rnd() > .75 ? '#e9d49a' : '#4a4648'; g.fillRect(X, Y, 32, 38); g.fillStyle = '#ffffff30'; g.fillRect(X, Y, 32, 12); g.fillStyle = trim; g.fillRect(X + 15, Y, 2, 38); g.fillRect(X, Y + 18, 32, 2);
      } } }) }));
  const roof = L('#8a7568'), glass = L('#4a4245'), signs = ['#7d26cd', '#b8432f', '#d98e2b', '#2f6f73', '#a83a6a', '#4d5f9e', '#e7dcc4'].map(L);
  const box = (w, h, d, m, x, y, z, p = S) => { const b = new T.Mesh(new T.BoxGeometry(w, h, d), m); b.position.set(x, y, z); p.add(b); return b; };
  const tower = (x, z, w, d, h) => {
    const m = walls[Math.floor(rnd() * 5)], g = new T.BoxGeometry(w, h, d), uv = g.attributes.uv;
    for (let i = 0; i < 24; i++) { const f = i >> 2, s = f < 2 ? d : w; uv.setXY(i, uv.getX(i) * Math.max(1, Math.round(s / 14 * 4) / 4), uv.getY(i) * Math.round(h / 14 * 4) / 4); }
    const b = new T.Mesh(g, [m, m, roof, roof, m, m]); b.position.set(x, h / 2 + 4, z); S.add(b);
    box(w + .1, 4, d + .1, glass, x, 2, z); box(w + .9, .7, d + .9, roof, x, h + 4.2, z);
    if (rnd() > .5) box(w * .4, 4, d * .4, roof, x, h + 6, z);
    const c = signs[Math.floor(rnd() * 7)]; box(w + .5, 1.1, d + .5, c, x, 4.300, z); box(w * .82, .18, d + 2.600, c, x, 3.100, z); box(w + 2.600, .18, d * .82, c, x, 3.100, z);
  };
  const E = 12;
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    tower(sx * (E + 8), sz * (E + 8), 16, 16, 26 + rnd() * 20);
    for (let p = E + 16; p < 235;) { const w = 11 + rnd() * 10; tower(sx * (E + 8), sz * (p + w / 2), 16, w, 16 + rnd() * 46); tower(sx * (p + w / 2), sz * (E + 8), w, 16, 16 + rnd() * 46); p += w + .3; }
  }
  const flat = (w, d, m, x, y, z) => { const f = new T.Mesh(new T.PlaneGeometry(w, d), m); f.rotation.x = -Math.PI / 2; f.position.set(x, y, z); S.add(f); };
  flat(520, 520, L('#8d8078'), 0, 0, 0);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(230, .3, 230, L('#c9b9a4'), sx * (8 + 115), .05, sz * (8 + 115));
  const paint = L('#f5eddc'), yel = L('#dfae45');
  for (let i = -7; i <= 7; i += 1.750) for (const s of [-1, 1]) { flat(.85, 3.400, paint, i, .02, s * 10.500); flat(3.400, .85, paint, s * 10.500, .02, i); }
  for (let p = 16; p < 220; p += 7) for (const s of [-1, 1]) { flat(.18, 3.500, yel, 0, .02, s * p); flat(3.500, .18, yel, s * p, .02, 0); }
  const wheel = new T.CylinderGeometry(.36, .36, .25, 14), tyre = L('#2b2628'), win = L('#3d3a40'), red = L('#c23b2e'), lamp = L('#fff5cf');
  const car = (paintC, bus) => { const g = new T.Group(), m = L(paintC), l = bus ? 9 : 4.400, h = bus ? 2.500 : .75;
    box(bus ? 2.400 : 1.850, h, l, m, 0, .45 + h / 2, 0, g);
    if (bus) { box(2.440, .9, l - .8, win, 0, 2.100, 0, g); box(2.420, .3, l + .02, signs[0], 0, 1.200, 0, g); }
    else { box(1.600, .62, 2.300, win, 0, 1.480, .15, g); box(1.500, .1, 2, m, 0, 1.820, .15, g); if (paintC === '#eeb52c') box(.7, .22, .3, lamp, 0, 1.970, .15, g); }
    for (const x of [-.85, .85]) for (const z of [-l * .32, l * .32]) { const w = new T.Mesh(wheel, tyre); w.rotation.z = Math.PI / 2; w.position.set(x * (bus ? 1.250 : 1), .36, z); g.add(w); }
    for (const x of [-.65, .65]) { box(.35, .2, .06, lamp, x, .85, -l / 2, g); box(.35, .2, .06, red, x, .85, l / 2, g); }
    S.add(g); return g; };
  const cols = ['#eeb52c', '#eeb52c', '#d8d2c8', '#eeb52c', '#7c3b3b', '#eeb52c'], moving = [];
  cols.forEach((c, i) => { const a = car(c); a.position.set(4.500, 0, 170 - i * 58); moving.push([a, -1, 7]); const b = car(cols[5 - i], i === 2); b.rotation.y = Math.PI; b.position.set(-4.500, 0, -170 + i * 58); moving.push([b, 1, 6]); });
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const c = car(cols[(i + 2) % 6], i === 3); c.rotation.y = s * Math.PI / 2; c.position.set(s * (16 + i * 7.500 + (i > 3 ? 3 : 0)), 0, -s * 4.200); }
  const trunk = L('#6a4c3c'), leaf = [L('#8d9150'), L('#a39a52'), L('#77864c')], ball = new T.IcosahedronGeometry(1.700, 1), skin = signs.concat([tyre, paint]);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) for (let p = 20; p < 150; p += 16) for (const k of [0, 1]) {
    const x = k ? sx * p : sx * 9, z = k ? sz * 9 : sz * p; box(.25, 3, .25, trunk, x, 1.500, z);
    const t = new T.Mesh(ball, leaf[Math.floor(rnd() * 3)]); t.position.set(x, 3.900, z); t.scale.y = 1.200; S.add(t);
    if (p < 100) for (let n = 0; n < 2; n++) { const o = 3 + rnd() * 10, q = 9.500 + rnd() * 1.300, X = k ? sx * (p + o) : sx * q, Z = k ? sz * q : sz * (p + o); box(.42, .8, .3, skin[Math.floor(rnd() * 9)], X, 1.250, Z); box(.34, .75, .26, tyre, X, .55, Z); const hd = new T.Mesh(new T.SphereGeometry(.17, 8, 8), trunk); hd.position.set(X, 1.840, Z); S.add(hd); }
  }
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { box(.16, 5.600, .16, tyre, sx * 8.600, 2.800, sz * 8.600); box(.4, 1.200, .4, yel, sx * 8.600, 5, sz * 8.600); }
  let W = 0, H = 0;
  return { el: R.domElement, draw(yaw, pitch, dt, w, h) {
    if (w !== W || h !== H) { W = w; H = h; R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
    for (const [c, d, v] of moving) { c.position.z += d * v * dt; if (c.position.z * d > 175) c.position.z -= d * 350; c.visible = Math.abs(c.position.z) > 11 || Math.abs(Math.sin(yaw)) < .5; }
    cam.rotation.set(pitch, -yaw, 0); R.render(S, cam);
  } };
}
