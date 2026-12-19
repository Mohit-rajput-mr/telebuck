(() => { const c = document.getElementById('snow'), x = c.getContext('2d'); let W, H, F = [];
  const R = () => { W = c.width = innerWidth * devicePixelRatio; H = c.height = innerHeight * devicePixelRatio; }; R(); addEventListener('resize', R);
  for (let i = 0; i < 160; i++) F.push({ x: Math.random(), y: Math.random(), r: Math.random() * 2.6 + .6, s: Math.random() * .0016 + .0006, w: Math.random() * 6.28 });
  const draw = () => { x.clearRect(0, 0, W, H); for (const f of F) { f.y += f.s; f.w += .01; if (f.y > 1.02) { f.y = -.02; f.x = Math.random(); }
    const z = f.r * 1.6 * devicePixelRatio; x.fillStyle = 'rgba(235,248,255,' + (.35 + f.r / 5) + ')'; x.fillRect((f.x + Math.sin(f.w) * .01) * W, f.y * H, z, z); } requestAnimationFrame(draw); }; draw();
  document.addEventListener('contextmenu', e => e.preventDefault()); })();
// when the owner unfreezes, swap the ice screen for the sign-in page (no data is exposed: sessions were revoked)
setInterval(() => { fetch('/', { method: 'HEAD', credentials: 'same-origin', cache: 'no-store' }).then(r => { if (r.status !== 423 && /^\/(?:$|[?])/.test(location.pathname)) location.reload(); }).catch(() => {}); }, 3000);
