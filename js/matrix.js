// Matrix-style katakana particles that follow the cursor
(() => {
  const canvas = document.getElementById('matrixCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let W = 0, H = 0, DPR = Math.min(window.devicePixelRatio || 1, 2);
  function resize() {
    W = canvas.clientWidth = window.innerWidth;
    H = canvas.clientHeight = window.innerHeight;
    canvas.width = W * DPR;
    canvas.height = H * DPR;
    ctx.scale(DPR, DPR);
  }
  resize();
  window.addEventListener('resize', () => { ctx.setTransform(1,0,0,1,0,0); resize(); });

  const GLYPHS = 'アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン0123456789@#$%&'.split('');
  const mouse = { x: W/2, y: H/2, lx: W/2, ly: H/2, moved: false };
  window.addEventListener('mousemove', (e) => {
    mouse.x = e.clientX; mouse.y = e.clientY; mouse.moved = true;
  });

  const drops = [];
  const MAX = 90;
  function spawn(x, y) {
    drops.push({
      x: x + (Math.random()-0.5)*40,
      y: y + (Math.random()-0.5)*20,
      vy: 80 + Math.random()*200,   // falling speed (px/s)
      ch: GLYPHS[(Math.random()*GLYPHS.length)|0],
      life: 0,
      max: 1.0 + Math.random()*1.4,
      size: 12 + Math.random()*8,
      head: Math.random() < 0.25,
      glyphTimer: 0,
    });
    if (drops.length > MAX) drops.shift();
  }

  function primary() {
    return getComputedStyle(document.documentElement).getPropertyValue('--primary').trim() || '#00e6ff';
  }

  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    // motion-blur trail: clear with slight alpha black
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    ctx.fillRect(0, 0, W, H);

    // spawn rate scales with cursor movement speed
    const dx = mouse.x - mouse.lx, dy = mouse.y - mouse.ly;
    const speed = Math.hypot(dx, dy);
    const spawnCount = Math.min(6, 1 + Math.floor(speed / 30));
    if (mouse.moved) {
      for (let i = 0; i < spawnCount; i++) spawn(mouse.x, mouse.y);
    } else if (Math.random() < 0.15) {
      spawn(mouse.x, mouse.y);
    }
    mouse.lx = mouse.x; mouse.ly = mouse.y;

    const col = primary();
    ctx.font = '600 16px "JetBrains Mono", monospace';
    ctx.textBaseline = 'top';

    for (let i = drops.length - 1; i >= 0; i--) {
      const d = drops[i];
      d.life += dt;
      d.y += d.vy * dt;
      d.glyphTimer += dt;
      if (d.glyphTimer > 0.08) { d.glyphTimer = 0; if (Math.random() < 0.4) d.ch = GLYPHS[(Math.random()*GLYPHS.length)|0]; }
      const fade = 1 - d.life / d.max;
      if (fade <= 0) { drops.splice(i,1); continue; }
      ctx.font = '600 ' + d.size.toFixed(0) + 'px "JetBrains Mono", monospace';
      // head glyph bright white-ish, tail in primary
      if (d.head && d.life < 0.25) {
        ctx.fillStyle = 'rgba(220,255,250,' + fade.toFixed(3) + ')';
      } else {
        ctx.fillStyle = col;
        ctx.globalAlpha = fade * 0.95;
      }
      ctx.fillText(d.ch, d.x, d.y);
      ctx.globalAlpha = 1;
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
