// 3D scene — octagon carousel, left screen, Anansi character, dust, cursor parallax
// Uses globals: THREE, GLTFLoader (UMD), SECTIONS, PALETTES

(() => {
const SECTIONS = window.SECTIONS;
let palette = window.PALETTES.cyan;

// ─── DOM refs ─────────────────────────────────────────────
const canvas = document.getElementById('canvas');
const bootEl = document.getElementById('boot');
const bootBar = document.getElementById('bootBar');
const bootLog = document.getElementById('bootLog');
const cTitle = document.getElementById('cTitle');
const cSub = document.getElementById('cSub');
const cItems = document.getElementById('cItems');
const cIcon = document.getElementById('cIcon');
const idxNum = document.getElementById('idxNum');
const idxLbl = document.getElementById('idxLbl');
const sectionTag = document.getElementById('sectionTag');
const crumb = document.getElementById('crumbNow');
const navItems = document.querySelectorAll('.nav-item');
const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');
const dot = document.getElementById('cursorDot');
const ring = document.getElementById('cursorRing');

let current = 0;
let targetOctaRot = 0;
let octaRot = 0;
const TAU = Math.PI * 2;

// ─── THREE setup ──────────────────────────────────────────
const scene = new THREE.Scene();
scene.background = new THREE.Color(palette.bgHex);
scene.fog = new THREE.FogExp2(palette.bgHex, 0.045);

const camera = new THREE.PerspectiveCamera(48, window.innerWidth / window.innerHeight, 0.1, 100);
camera.position.set(0, 1.6, 5.8);
camera.lookAt(0, 1.1, 0);

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.outputEncoding = THREE.sRGBEncoding;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;

// lights
const amb = new THREE.AmbientLight(0xffffff, 0.25);
scene.add(amb);
const key = new THREE.PointLight(palette.primaryHex, 2.2, 18, 1.4);
key.position.set(2.5, 3, 3);
scene.add(key);
const fill = new THREE.PointLight(palette.secondaryHex, 1.2, 14, 1.6);
fill.position.set(-3, 2, 2);
scene.add(fill);
const rim = new THREE.DirectionalLight(0xffffff, 0.4);
rim.position.set(0, 4, -3);
scene.add(rim);

// ─── Tokyo Ghoul-inspired dark mirror sea + cloudy night sky ───
scene.background = new THREE.Color(0x010204);
scene.fog = new THREE.FogExp2(0x010204, 0.03);

// Sky dome with subtle dark clouds (procedural canvas texture)
function makeSkyTex() {
  const c = document.createElement('canvas');
  c.width = 1024; c.height = 512;
  const g = c.getContext('2d');
  // dark gradient
  const grad = g.createLinearGradient(0, 0, 0, c.height);
  grad.addColorStop(0, '#020409');
  grad.addColorStop(0.6, '#040810');
  grad.addColorStop(1, '#01030a');
  g.fillStyle = grad; g.fillRect(0,0,c.width,c.height);
  // stars
  for (let i = 0; i < 600; i++) {
    const x = Math.random()*c.width;
    const y = Math.random()*c.height*0.85;
    const r = Math.random()<0.05 ? 1.6 : 0.7;
    const a = 0.3 + Math.random()*0.6;
    g.fillStyle = 'rgba(200,230,255,'+a.toFixed(2)+')';
    g.beginPath(); g.arc(x,y,r,0,Math.PI*2); g.fill();
  }
  // soft clouds (low-opacity radial blobs)
  for (let i = 0; i < 28; i++) {
    const x = Math.random()*c.width;
    const y = c.height*0.25 + Math.random()*c.height*0.5;
    const rad = 80 + Math.random()*180;
    const cg = g.createRadialGradient(x,y,0,x,y,rad);
    cg.addColorStop(0, 'rgba(20,35,55,0.55)');
    cg.addColorStop(1, 'rgba(20,35,55,0)');
    g.fillStyle = cg;
    g.beginPath(); g.arc(x,y,rad,0,Math.PI*2); g.fill();
  }
  // faint moon glow
  const mx = c.width*0.7, my = c.height*0.25;
  const mg = g.createRadialGradient(mx,my,0,mx,my,120);
  mg.addColorStop(0, 'rgba(180,210,235,0.35)');
  mg.addColorStop(1, 'rgba(180,210,235,0)');
  g.fillStyle = mg;
  g.beginPath(); g.arc(mx,my,120,0,Math.PI*2); g.fill();
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace || THREE.sRGBEncoding;
  return t;
}
const skyTex = makeSkyTex();
const skyGeo = new THREE.SphereGeometry(50, 32, 16);
const skyMat = new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide, depthWrite: false });
const sky = new THREE.Mesh(skyGeo, skyMat);
scene.add(sky);

// Mirror sea using same sky texture rendered upside down underneath
const seaGeo = new THREE.PlaneGeometry(80, 80, 160, 160);
seaGeo.rotateX(-Math.PI / 2);
const seaPosAttr = seaGeo.attributes.position;
const seaBaseY = new Float32Array(seaPosAttr.count);
// mirror texture for sea surface (flipped vertical)
function makeMirrorTex(srcTex) {
  const src = srcTex.image;
  const c = document.createElement('canvas');
  c.width = src.width; c.height = src.height;
  const g = c.getContext('2d');
  g.translate(0, c.height);
  g.scale(1, -1);
  g.drawImage(src, 0, 0);
  // darken slightly + blue tint
  g.globalCompositeOperation = 'multiply';
  g.fillStyle = 'rgba(20,40,70,0.55)';
  g.fillRect(0,0,c.width,c.height);
  // horizon fade (top of sea = far = brighter, bottom = near = darker)
  g.globalCompositeOperation = 'destination-out';
  const fg = g.createLinearGradient(0, c.height*0.4, 0, c.height);
  fg.addColorStop(0, 'rgba(0,0,0,0)');
  fg.addColorStop(1, 'rgba(0,0,0,0.85)');
  g.fillStyle = fg;
  g.fillRect(0,0,c.width,c.height);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace || THREE.sRGBEncoding;
  t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
  return t;
}
const mirrorTex = makeMirrorTex(skyTex);
const seaMat = new THREE.MeshBasicMaterial({
  map: mirrorTex,
  transparent: true,
  opacity: 0.95,
});
const sea = new THREE.Mesh(seaGeo, seaMat);
scene.add(sea);
// pitch-black base below sea for hard horizon
const baseFloor = new THREE.Mesh(
  new THREE.PlaneGeometry(80, 80),
  new THREE.MeshBasicMaterial({ color: 0x000000 })
);
baseFloor.rotation.x = -Math.PI/2;
baseFloor.position.y = -0.02;
scene.add(baseFloor);

// legacy refs
const gridSize = 40;
const gridDiv = 40;
const grid = new THREE.GridHelper(gridSize, gridDiv, palette.primaryHex, palette.primaryHex);
grid.visible = false;

// ground glow disc
const discGeo = new THREE.CircleGeometry(8, 64);
const discMat = new THREE.MeshBasicMaterial({
  color: palette.primaryHex,
  transparent: true,
  opacity: 0.08,
  side: THREE.DoubleSide,
});
const disc = new THREE.Mesh(discGeo, discMat);
disc.rotation.x = -Math.PI / 2;
disc.position.y = 0.01;
scene.add(disc);

// ─── Stars background ─────────────────────────────────────
const starCount = 800;
const starGeo = new THREE.BufferGeometry();
const starPos = new Float32Array(starCount * 3);
for (let i = 0; i < starCount; i++) {
  const r = 20 + Math.random() * 25;
  const t = Math.random() * TAU;
  const p = (Math.random() - 0.5) * Math.PI;
  starPos[i*3] = r * Math.cos(p) * Math.cos(t);
  starPos[i*3+1] = r * Math.sin(p) + 5;
  starPos[i*3+2] = r * Math.cos(p) * Math.sin(t);
}
starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
const starMat = new THREE.PointsMaterial({
  color: palette.primaryHex,
  size: 0.04,
  transparent: true,
  opacity: 0.8,
  sizeAttenuation: true,
});
const stars = new THREE.Points(starGeo, starMat);
scene.add(stars);

// ─── Octagon carousel ─────────────────────────────────────
const octa = new THREE.Group();
octa.position.set(0, 1.6, 0);
scene.add(octa);

const FACE_W = 1.1;
const FACE_H = 1.55;
const RADIUS = 1.45;
const faceData = [];

function makeFaceTexture(section, idx) {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 720;
  const ctx = c.getContext('2d');
  ctx.fillStyle = palette.bg;
  ctx.fillRect(0, 0, c.width, c.height);
  // border
  ctx.strokeStyle = palette.primary;
  ctx.lineWidth = 4;
  ctx.strokeRect(8, 8, c.width-16, c.height-16);
  // inner faint grid
  ctx.strokeStyle = palette.primary + '22';
  ctx.lineWidth = 1;
  for (let x = 30; x < c.width-30; x += 30) {
    ctx.beginPath(); ctx.moveTo(x, 30); ctx.lineTo(x, c.height-30); ctx.stroke();
  }
  for (let y = 30; y < c.height-30; y += 30) {
    ctx.beginPath(); ctx.moveTo(30, y); ctx.lineTo(c.width-30, y); ctx.stroke();
  }
  // icon badge
  ctx.fillStyle = palette.primary + '22';
  ctx.fillRect(40, 50, 70, 70);
  ctx.strokeStyle = palette.primary;
  ctx.lineWidth = 2;
  ctx.strokeRect(40, 50, 70, 70);
  ctx.fillStyle = palette.primary;
  ctx.font = 'bold 32px monospace';
  ctx.textAlign = 'center';
  ctx.fillText(section.num, 75, 95);
  // title
  ctx.textAlign = 'left';
  ctx.font = 'bold 48px monospace';
  ctx.fillStyle = palette.primary;
  ctx.fillText(section.title, 40, 200);
  // sub
  ctx.font = '18px monospace';
  ctx.fillStyle = palette.dim;
  ctx.fillText('SECTION ' + (idx+1) + ' / 8', 40, 230);
  // items
  ctx.font = '20px monospace';
  ctx.fillStyle = palette.fg;
  section.items.forEach((item, i) => {
    const y = 290 + i * 50;
    ctx.fillStyle = palette.primary + '66';
    ctx.fillRect(40, y - 16, 4, 22);
    ctx.fillStyle = palette.fg;
    ctx.fillText(item, 60, y);
  });
  // footer tag
  ctx.font = '14px monospace';
  ctx.fillStyle = palette.primary;
  ctx.fillText('// ' + section.key, 40, c.height - 30);
  ctx.textAlign = 'right';
  ctx.fillText('SYS.OK', c.width - 40, c.height - 30);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace || THREE.sRGBEncoding;
  return { tex, ctx, canvas: c };
}

for (let i = 0; i < 8; i++) {
  const ang = (i / 8) * TAU;
  const { tex, ctx, canvas: tc } = makeFaceTexture(SECTIONS[i], i);
  const geo = new THREE.PlaneGeometry(FACE_W, FACE_H);
  const mat = new THREE.MeshBasicMaterial({
    map: tex,
    transparent: true,
    side: THREE.DoubleSide,
    opacity: 0.95,
  });
  const face = new THREE.Mesh(geo, mat);
  face.position.set(Math.sin(ang) * RADIUS, 0, Math.cos(ang) * RADIUS);
  face.rotation.y = ang;
  octa.add(face);

  // glowing edge
  const edgeGeo = new THREE.EdgesGeometry(geo);
  const edgeMat = new THREE.LineBasicMaterial({ color: palette.primaryHex });
  const edge = new THREE.LineSegments(edgeGeo, edgeMat);
  face.add(edge);

  faceData.push({ mesh: face, mat, edge: edgeMat, ctx, canvas: tc, tex });
}

// ─── Left screen (monitor) ────────────────────────────────
const monitor = new THREE.Group();
monitor.position.set(-3.5, 1.6, 0.2);
monitor.rotation.y = Math.PI / 5;
scene.add(monitor);

// screen plane
const screenW = 2.2, screenH = 1.5;
const scCanvas = document.createElement('canvas');
scCanvas.width = 512; scCanvas.height = 384;
const scCtx = scCanvas.getContext('2d');
const scTex = new THREE.CanvasTexture(scCanvas);
const scMat = new THREE.MeshBasicMaterial({ map: scTex });
const screen = new THREE.Mesh(new THREE.PlaneGeometry(screenW, screenH), scMat);
monitor.add(screen);

// monitor frame (border)
const frameMat = new THREE.MeshStandardMaterial({
  color: 0x0a0f1a,
  emissive: palette.primaryHex,
  emissiveIntensity: 0.15,
  metalness: 0.4,
  roughness: 0.6,
});
const frame = new THREE.Mesh(new THREE.BoxGeometry(screenW + 0.25, screenH + 0.25, 0.12), frameMat);
frame.position.z = -0.07;
monitor.add(frame);
// stand
const stand = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.6, 0.08), frameMat);
stand.position.y = -screenH/2 - 0.4;
monitor.add(stand);
const base = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.04, 0.5), frameMat);
base.position.y = -screenH/2 - 0.72;
monitor.add(base);
// glow rim
const rimGeo = new THREE.PlaneGeometry(screenW + 0.4, screenH + 0.4);
const rimMat = new THREE.MeshBasicMaterial({
  color: palette.primaryHex,
  transparent: true,
  opacity: 0.15,
});
const rimMesh = new THREE.Mesh(rimGeo, rimMat);
rimMesh.position.z = -0.08;
monitor.add(rimMesh);

function drawScreen(t) {
  const w = scCanvas.width, h = scCanvas.height;
  scCtx.fillStyle = palette.bg;
  scCtx.fillRect(0, 0, w, h);
  // CRT grid
  scCtx.strokeStyle = palette.primary + '33';
  scCtx.lineWidth = 1;
  for (let x = 0; x < w; x += 18) {
    scCtx.beginPath(); scCtx.moveTo(x, 0); scCtx.lineTo(x, h); scCtx.stroke();
  }
  for (let y = 0; y < h; y += 18) {
    scCtx.beginPath(); scCtx.moveTo(0, y); scCtx.lineTo(w, y); scCtx.stroke();
  }
  // scanline wave
  const waveY = (Math.sin(t * 1.2) * 0.5 + 0.5) * h;
  const grd = scCtx.createLinearGradient(0, waveY - 30, 0, waveY + 30);
  grd.addColorStop(0, 'transparent');
  grd.addColorStop(0.5, palette.primary + '55');
  grd.addColorStop(1, 'transparent');
  scCtx.fillStyle = grd;
  scCtx.fillRect(0, waveY - 30, w, 60);

  // section title big
  const s = SECTIONS[current];
  scCtx.fillStyle = palette.primary;
  scCtx.font = 'bold 56px monospace';
  scCtx.textAlign = 'center';
  // glitch offset
  const gl = (Math.random() < 0.06) ? (Math.random()*8-4) : 0;
  scCtx.fillStyle = palette.secondary + 'cc';
  scCtx.fillText(s.title, w/2 + gl + 2, h/2 + 2);
  scCtx.fillStyle = palette.primary;
  scCtx.fillText(s.title, w/2 + gl, h/2);

  // sub
  scCtx.font = '14px monospace';
  scCtx.fillStyle = palette.primary + 'aa';
  scCtx.fillText('// ' + s.sub.toUpperCase(), w/2, h/2 + 36);

  // header
  scCtx.textAlign = 'left';
  scCtx.font = 'bold 14px monospace';
  scCtx.fillStyle = palette.primary;
  scCtx.fillText('// CHANNEL ' + s.num, 16, 24);
  scCtx.textAlign = 'right';
  scCtx.fillText('REC ● ' + Math.floor(t*2 % 999).toString().padStart(3,'0'), w - 16, 24);

  // footer ticker
  scCtx.textAlign = 'left';
  scCtx.font = '12px monospace';
  scCtx.fillStyle = palette.primary + '99';
  const ticker = 'NO SIGNAL · SYNCING · ' + s.key + ' · LOOP · ';
  const offset = (t * 80) % (ticker.length * 7.2);
  scCtx.fillText((ticker + ticker + ticker), 16 - offset, h - 16);

  // random glitch blocks
  if (Math.random() < 0.04) {
    scCtx.fillStyle = palette.secondary + '88';
    const gy = Math.random() * h;
    scCtx.fillRect(0, gy, w, 2 + Math.random()*4);
  }
  scTex.needsUpdate = true;
}

// red link line from screen to active face
const linkGeo = new THREE.BufferGeometry();
const linkPositions = new Float32Array(6);
linkGeo.setAttribute('position', new THREE.BufferAttribute(linkPositions, 3));
const linkMat = new THREE.LineBasicMaterial({
  color: palette.secondaryHex,
  transparent: true,
  opacity: 0.6,
});
const link = new THREE.Line(linkGeo, linkMat);
scene.add(link);

// ─── Anansi character ─────────────────────────────────────
const anansiGroup = new THREE.Group();
anansiGroup.position.set(2.4, 0, 0.4);
scene.add(anansiGroup);

// no pedestal — character stands directly on the floor
const _unusedPedMat = new THREE.MeshStandardMaterial({
  color: 0x0a0f1a,
  emissive: palette.primaryHex,
  emissiveIntensity: 0.4,
  metalness: 0.6,
  roughness: 0.3,
});
// pedestal removed
// dedicated character lights so Anansi pops on the pedestal
const charKey = new THREE.SpotLight(palette.primaryHex, 3.5, 8, Math.PI/4, 0.6, 1.4);
charKey.position.set(0, 4, 2);
charKey.target = anansiGroup;
anansiGroup.add(charKey);
const charFill = new THREE.PointLight(0xffffff, 0.6, 5, 1.6);
charFill.position.set(0, 1.4, 1.2);
anansiGroup.add(charFill);
// halo ring
const haloGeo = new THREE.RingGeometry(0.88, 0.96, 32);
const haloMat = new THREE.MeshBasicMaterial({
  color: palette.primaryHex,
  side: THREE.DoubleSide,
  transparent: true,
  opacity: 0.5,
});
const halo = new THREE.Mesh(haloGeo, haloMat);
halo.rotation.x = -Math.PI / 2;
halo.position.set(0.7, 0.05, 0);
anansiGroup.add(halo);

let anansi = null, anansiMixer = null, idleAction = null;
let headBone = null, neckBone = null, leftArm = null, rightArm = null, hips = null;
let lookYaw = 0, lookPitch = 0, neckLookYaw = 0;
let leftFore = null, rightFore = null, spine2 = null;
const armBaseRot = { left: new THREE.Euler(), right: new THREE.Euler() };
const targetPose = { leftArm: new THREE.Vector3(), rightArm: new THREE.Vector3(), hipY: 0 };
const currentPose = { leftArm: new THREE.Vector3(), rightArm: new THREE.Vector3(), hipY: 0 };
let clickJump = 0; // 0..1 over jump

// load GLB
function setLog(t) { if (bootLog) bootLog.textContent = t; }
function setBar(p) { if (bootBar) bootBar.style.width = (p*100) + '%'; }

setLog('// LOADING ANANSI.GLB');
setBar(0.2);
const loader = new THREE.GLTFLoader();
loader.load('assets/Anansi3D.glb',
  (gltf) => {
    setBar(0.7);
    anansi = gltf.scene;
    anansi.scale.set(1.35, 1.35, 1.35);
    anansi.rotation.y = -Math.PI / 7;
    anansiGroup.add(anansi);
    anansi.updateMatrixWorld(true);
    // After parenting, measure world box and shift so visual center sits
    // exactly above the pedestal (anansiGroup origin) with feet on top of disc.
    const box = new THREE.Box3().setFromObject(anansi);
    const center = new THREE.Vector3();
    box.getCenter(center);
    const targetWorldY = 0.04; // top face of pedestal disc
    anansi.position.x += anansiGroup.position.x - center.x + 0.35 + 2; // manual nudge so feet align on disc
    anansi.position.z += anansiGroup.position.z - center.z + 1;
    anansi.position.y += targetWorldY - box.min.y;

    anansi.traverse(o => {
      if (o.isBone) {
        const n = o.name;
        if (n === 'Head') headBone = o;
        else if (n === 'Neck') neckBone = o;
        else if (n === 'LeftArm') leftArm = o;
        else if (n === 'RightArm') rightArm = o;
        else if (n === 'LeftForeArm') leftFore = o;
        else if (n === 'RightForeArm') rightFore = o;
        else if (n === 'Hips') hips = o;
        else if (n === 'Spine2') spine2 = o;
      }
      if (o.isMesh) {
        if (o.material) {
          o.material.envMapIntensity = 0.6;
        }
      }
    });
    if (leftArm) armBaseRot.left.copy(leftArm.rotation);
    if (rightArm) armBaseRot.right.copy(rightArm.rotation);

    anansiMixer = new THREE.AnimationMixer(anansi);
    // Load external FBX animations (Mixamo bone names match)
    const fbxLoader = new THREE.FBXLoader();
    let standAction = null, dismissAction = null;
    function retarget(clip) {
      // strip "mixamorig:" prefix so tracks match GLB bones
      clip.tracks.forEach(tr => { tr.name = tr.name.replace(/^mixamorig:?/i, ''); });
      return clip;
    }
    function playStanding() {
      if (!standAction) return;
      if (dismissAction && dismissAction.isRunning()) dismissAction.fadeOut(0.3);
      standAction.reset().fadeIn(0.3).play();
    }
    fbxLoader.load('assets/Standing Idle.fbx', (fbx) => {
      if (!fbx.animations.length) return;
      const clip = retarget(fbx.animations[0]);
      standAction = anansiMixer.clipAction(clip);
      standAction.setLoop(THREE.LoopRepeat, Infinity);
      if (idleAction) idleAction.stop();
      standAction.play();
    });
    fbxLoader.load('assets/Dismissing Gesture.fbx', (fbx) => {
      if (!fbx.animations.length) return;
      const clip = retarget(fbx.animations[0]);
      dismissAction = anansiMixer.clipAction(clip);
      dismissAction.setLoop(THREE.LoopOnce, 1);
      dismissAction.clampWhenFinished = false;
    });
    // expose for page-turn trigger
    window.anansiPlayDismiss = function () {
      if (!dismissAction) return;
      if (standAction) standAction.fadeOut(0.2);
      dismissAction.reset().fadeIn(0.2).play();
      // back to standing when done
      const onFinish = (e) => {
        if (e.action === dismissAction) {
          anansiMixer.removeEventListener('finished', onFinish);
          playStanding();
        }
      };
      anansiMixer.addEventListener('finished', onFinish);
    };

    // Fallback to embedded clip until external loads
    if (gltf.animations.length) {
      idleAction = anansiMixer.clipAction(gltf.animations[0]);
      // ping-pong: forward then reverse → seamless loop (first == last frame)
      idleAction.setLoop(THREE.LoopPingPong, Infinity);
      idleAction.clampWhenFinished = false;
      idleAction.timeScale = 0.35;
      idleAction.play();
    }
    setLog('// SYNCING POSE');
    setBar(0.95);
    setTimeout(() => {
      setBar(1);
      setLog('// SYSTEM ONLINE');
      setTimeout(() => bootEl.classList.add('hide'), 500);
    }, 400);
    setSection(0, true);
  },
  (e) => {
    if (e.lengthComputable) setBar(0.2 + (e.loaded / e.total) * 0.5);
  },
  (err) => {
    console.warn('GLB load error', err);
    setLog('// GLB MISSING — placeholder');
    setBar(1);
    // placeholder: a stylized robot from boxes
    const ph = new THREE.Group();
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.8, 0.3),
      new THREE.MeshStandardMaterial({ color: 0x0a1424, emissive: palette.primaryHex, emissiveIntensity: 0.3 }));
    body.position.y = 0.7;
    ph.add(body);
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.35, 0.35),
      new THREE.MeshStandardMaterial({ color: 0x0a1424, emissive: palette.primaryHex, emissiveIntensity: 0.4 }));
    head.position.y = 1.3;
    ph.add(head);
    anansiGroup.add(ph);
    headBone = head;
    setTimeout(() => bootEl.classList.add('hide'), 600);
    setSection(0, true);
  }
);

// ─── Dust particles under feet ────────────────────────────
const dustCount = 80;
const dustGeo = new THREE.BufferGeometry();
const dustPos = new Float32Array(dustCount * 3);
const dustVel = [];
const dustLife = [];
for (let i = 0; i < dustCount; i++) {
  dustPos[i*3] = (Math.random() - 0.5) * 1.0;
  dustPos[i*3+1] = Math.random() * 0.4;
  dustPos[i*3+2] = (Math.random() - 0.5) * 1.0;
  dustVel.push([(Math.random()-0.5)*0.005, 0.003 + Math.random()*0.005, (Math.random()-0.5)*0.005]);
  dustLife.push(Math.random());
}
dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
const dustMat = new THREE.PointsMaterial({
  color: palette.primaryHex,
  size: 0.04,
  transparent: true,
  opacity: 0.7,
  sizeAttenuation: true,
  blending: THREE.AdditiveBlending,
  depthWrite: false,
});
const dust = new THREE.Points(dustGeo, dustMat);
dust.position.x = 0.7;
anansiGroup.add(dust);

// ─── Cursor tracking + parallax ──────────────────────────
const mouse = { x: 0, y: 0, nx: 0, ny: 0, worldX: 0, worldY: 1.5, worldZ: 0 };
const camTarget = new THREE.Vector3(0, 1.2, 0);
window.addEventListener('mousemove', (e) => {
  mouse.x = e.clientX;
  mouse.y = e.clientY;
  mouse.nx = (e.clientX / window.innerWidth) * 2 - 1;
  mouse.ny = -((e.clientY / window.innerHeight) * 2 - 1);
  // project to a plane at z=0
  const v = new THREE.Vector3(mouse.nx, mouse.ny, 0.5);
  v.unproject(camera);
  const dir = v.sub(camera.position).normalize();
  const dist = -camera.position.z / dir.z;
  const pos = camera.position.clone().add(dir.multiplyScalar(dist));
  mouse.worldX = pos.x;
  mouse.worldY = pos.y;
  mouse.worldZ = pos.z;
  // dom cursor
  if (dot) { dot.style.left = e.clientX + 'px'; dot.style.top = e.clientY + 'px'; }
  if (ring) { ring.style.left = e.clientX + 'px'; ring.style.top = e.clientY + 'px'; }
});

// hover state for cursor ring
document.querySelectorAll('.nav-item, .arrow, .social').forEach(el => {
  el.addEventListener('mouseenter', () => ring && ring.classList.add('active'));
  el.addEventListener('mouseleave', () => ring && ring.classList.remove('active'));
});

// ─── Section logic ───────────────────────────────────────
function poseFor(name) {
  // returns target euler offsets for arms + hip offset
  // arms axis: rotating LeftArm/RightArm.rotation.z lifts the arm
  // negative on left lifts up, positive on right lifts up
  switch (name) {
    case 'flex':       return { lz: -1.2, rz: 1.2, lx: 0, rx: 0, hip: 0 };
    case 'point':      return { lz: 0, rz: 1.4, lx: 0, rx: 0.3, hip: 0 };
    case 'wave':       return { lz: 0, rz: 1.6, lx: 0, rx: -0.4, hip: 0 };
    case 'think':      return { lz: -0.4, rz: 1.5, lx: 0, rx: 0, hip: 0 };
    case 'reach':      return { lz: -1.8, rz: 1.8, lx: 0, rx: 0, hip: -0.05 };
    case 'headphones': return { lz: -2.1, rz: 2.1, lx: 0.3, rx: 0.3, hip: 0 };
    case 'salute':     return { lz: 0, rz: 1.8, lx: 0, rx: -0.5, hip: 0 };
    default:           return { lz: 0, rz: 0, lx: 0, rx: 0, hip: 0 };
  }
}

let activePose = poseFor('idle');

function setSection(i, instant) {
  const prev = current;
  current = ((i % 8) + 8) % 8;
  if (!instant && prev !== current && window.anansiPlayDismiss) {
    window.anansiPlayDismiss();
  }
  const s = SECTIONS[current];
  // rotate octagon so face i faces -Z (toward camera)
  // face i is at angle (i/8)*TAU. To face camera (look down +Z toward camera at z>0 with rot.y so face's normal points to camera), we need octa.rotation.y = -ang
  targetOctaRot = -(current / 8) * TAU;

  // update HUD
  cTitle.textContent = s.title;
  cSub.textContent = s.sub;
  cIcon.textContent = '// ' + s.key + ' · CH.' + s.num;
  cItems.innerHTML = '';
  s.items.forEach((it, idx) => {
    const el = document.createElement('div');
    el.className = 'content-item';
    el.style.animationDelay = (idx * 0.06) + 's';
    el.textContent = it;
    cItems.appendChild(el);
  });
  idxNum.textContent = s.num;
  idxLbl.textContent = s.title;
  sectionTag.textContent = s.title;
  crumb.textContent = s.title;
  navItems.forEach(n => n.classList.toggle('active', +n.dataset.section === current));

  activePose = poseFor(s.pose);

  // highlight active face
  faceData.forEach((f, idx) => {
    f.mat.opacity = idx === current ? 1.0 : 0.55;
  });

  if (instant) octaRot = targetOctaRot;
}

// content card toggle
const card = document.getElementById('contentCard');
const toggleBtn = document.getElementById('toggleDetails');
const cardClose = document.getElementById('cardClose');
function setCardOpen(open) {
  card.classList.toggle('open', open);
  toggleBtn.classList.toggle('open', open);
  toggleBtn.firstChild.nodeValue = open ? 'MASQUER ' : 'VOIR DÉTAILS ';
}
toggleBtn.addEventListener('click', (e) => { e.stopPropagation(); setCardOpen(!card.classList.contains('open')); });
cardClose.addEventListener('click', (e) => { e.stopPropagation(); setCardOpen(false); });

// nav events
prevBtn.addEventListener('click', () => setSection(current - 1));
nextBtn.addEventListener('click', () => setSection(current + 1));
navItems.forEach(n => n.addEventListener('click', () => setSection(+n.dataset.section)));
window.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowRight') setSection(current + 1);
  if (e.key === 'ArrowLeft') setSection(current - 1);
});
window.addEventListener('click', (e) => {
  if (e.target.closest('button, .nav-item, .arrow, .social, .tweaks')) return;
  // trigger click jump
  if (clickJump <= 0) clickJump = 1;
});

// ─── Resize ──────────────────────────────────────────────
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// ─── Animate ─────────────────────────────────────────────
const clock = new THREE.Clock();
function animate() {
  const dt = clock.getDelta();
  const t = clock.elapsedTime;
  updateSea(t);

  // octagon rotate
  octaRot += (targetOctaRot - octaRot) * Math.min(1, dt * 4);
  // shortest-path wrap
  octa.rotation.y = octaRot;
  octa.position.y = 1.6 + Math.sin(t * 0.8) * 0.04;

  // disc pulse
  disc.material.opacity = 0.08 + Math.sin(t * 1.5) * 0.03;
  halo.rotation.z = t * 0.5;

  // stars
  stars.rotation.y = t * 0.01;

  // screen draw
  drawScreen(t);

  // link line from screen edge to active face
  const sw = monitor.localToWorld(new THREE.Vector3(0.9, 0, 0));
  const faceMesh = faceData[current].mesh;
  const fw = faceMesh.getWorldPosition(new THREE.Vector3());
  linkPositions[0] = sw.x; linkPositions[1] = sw.y; linkPositions[2] = sw.z;
  linkPositions[3] = fw.x; linkPositions[4] = fw.y; linkPositions[5] = fw.z;
  link.geometry.attributes.position.needsUpdate = true;
  link.material.opacity = 0.3 + Math.sin(t * 4) * 0.25;

  // Anansi
  if (anansiMixer) anansiMixer.update(dt);
  if (headBone) {
    // smoothed look-at offset, ADDED on top of the animation pose each frame
    const headWorld = headBone.getWorldPosition(new THREE.Vector3());
    const dx = mouse.worldX - headWorld.x;
    const dy = mouse.worldY - headWorld.y;
    const dz = (mouse.worldZ ?? 0) - headWorld.z;
    const yawT = THREE.MathUtils.clamp(Math.atan2(dx, dz + 2), -0.9, 0.9);
    const pitchT = THREE.MathUtils.clamp(-Math.atan2(dy, Math.hypot(dx, dz) + 1) * 0.6, -0.45, 0.45);
    lookYaw += (yawT - lookYaw) * 0.18;
    lookPitch += (pitchT - lookPitch) * 0.18;
    headBone.rotation.y += lookYaw;
    headBone.rotation.x += lookPitch;
  }
  if (neckBone) {
    neckLookYaw += (mouse.nx * 0.25 - neckLookYaw) * 0.12;
    neckBone.rotation.y += neckLookYaw;
  }
  // arm poses
  function lerpAxis(bone, base, key, target, k) {
    if (!bone) return;
    bone.rotation[key] += ((base[key] + target) - bone.rotation[key]) * k;
  }
  if (leftArm) {
    lerpAxis(leftArm, armBaseRot.left, 'z', activePose.lz, 0.06);
    lerpAxis(leftArm, armBaseRot.left, 'x', activePose.lx, 0.06);
  }
  if (rightArm) {
    lerpAxis(rightArm, armBaseRot.right, 'z', activePose.rz, 0.06);
    lerpAxis(rightArm, armBaseRot.right, 'x', activePose.rx, 0.06);
  }
  // click jump
  if (clickJump > 0) {
    clickJump = Math.max(0, clickJump - dt * 2);
    const j = Math.sin((1 - clickJump) * Math.PI);
    anansiGroup.position.y = j * 0.35;
  } else {
    anansiGroup.position.y *= 0.85;
  }

  // dust particles
  const pos = dustGeo.attributes.position.array;
  for (let i = 0; i < dustCount; i++) {
    dustLife[i] += dt * 0.5;
    pos[i*3] += dustVel[i][0];
    pos[i*3+1] += dustVel[i][1];
    pos[i*3+2] += dustVel[i][2];
    if (pos[i*3+1] > 1.0 || dustLife[i] > 1.5) {
      pos[i*3] = (Math.random() - 0.5) * 1.0;
      pos[i*3+1] = 0;
      pos[i*3+2] = (Math.random() - 0.5) * 1.0;
      dustLife[i] = 0;
    }
  }
  dustGeo.attributes.position.needsUpdate = true;
  dustMat.opacity = 0.4 + Math.sin(t*2)*0.15;

  // Camera parallax
  camTarget.x = mouse.nx * 0.25;
  camTarget.y = 1.2 + mouse.ny * 0.15;
  camera.position.x += (mouse.nx * 0.3 - camera.position.x) * 0.03;
  camera.position.y += ((1.7 + mouse.ny * 0.15) - camera.position.y) * 0.03;
  camera.lookAt(camTarget);

  renderer.render(scene, camera);
  requestAnimationFrame(animate);
}

// sea wave animation
function updateSea(t) {
  const arr = seaPosAttr.array;
  for (let i = 0; i < seaPosAttr.count; i++) {
    const x = arr[i*3], z = arr[i*3+2];
    arr[i*3+1] = Math.sin(x*0.6 + t*0.5) * 0.015
               + Math.sin(z*0.7 + t*0.6) * 0.012;
  }
  seaPosAttr.needsUpdate = true;
}
animate();

// ─── Palette swap ────────────────────────────────────────
window.applyPalette = function (name) {
  palette = window.PALETTES[name];
  const root = document.documentElement;
  root.style.setProperty('--primary', palette.primary);
  root.style.setProperty('--secondary', palette.secondary);
  root.style.setProperty('--bg', palette.bg);
  root.style.setProperty('--fg', palette.fg);
  root.style.setProperty('--dim', palette.dim);
  scene.background = new THREE.Color(palette.bgHex);
  scene.fog.color = new THREE.Color(palette.bgHex);
  grid.material.color = new THREE.Color(palette.primaryHex);
  discMat.color = new THREE.Color(palette.primaryHex);
  starMat.color = new THREE.Color(palette.primaryHex);
  key.color = new THREE.Color(palette.primaryHex);
  fill.color = new THREE.Color(palette.secondaryHex);
  haloMat.color = new THREE.Color(palette.primaryHex);
  _unusedPedMat.emissive = new THREE.Color(palette.primaryHex);
  frameMat.emissive = new THREE.Color(palette.primaryHex);
  rimMat.color = new THREE.Color(palette.primaryHex);
  linkMat.color = new THREE.Color(palette.secondaryHex);
  dustMat.color = new THREE.Color(palette.primaryHex);
  // re-render face textures
  faceData.forEach((f, i) => {
    const { tex } = makeFaceTexture(SECTIONS[i], i);
    f.mat.map = tex;
    f.mat.needsUpdate = true;
    f.edge.color = new THREE.Color(palette.primaryHex);
  });
  // update tweaks UI
  document.querySelectorAll('.tweak-row button').forEach(b => {
    b.classList.toggle('on', b.dataset.pal === name);
  });
};

// init palette buttons
document.querySelectorAll('.tweak-row button').forEach(b => {
  b.addEventListener('click', () => window.applyPalette(b.dataset.pal));
});
document.querySelector('.tweak-row button[data-pal="cyan"]').classList.add('on');

// Tweaks panel toggle (via host)
window.addEventListener('message', (e) => {
  if (e.data?.type === '__activate_edit_mode') {
    document.getElementById('tweaks').classList.add('show');
  }
  if (e.data?.type === '__deactivate_edit_mode') {
    document.getElementById('tweaks').classList.remove('show');
  }
});
window.parent.postMessage({ type: '__edit_mode_available' }, '*');

})();
