const sky = document.querySelector('#constellations');
const ctx = sky.getContext('2d');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const patterns = [
  [[0, 24], [28, 8], [53, 22], [83, 0], [110, 16]],
  [[0, 0], [24, 27], [56, 18], [72, 51], [99, 42]],
  [[0, 42], [24, 15], [53, 30], [72, 0], [96, 13]],
];
let frame = 0;
let pointerX = 0;
let pointerY = 0;

function paint() {
  frame = 0;
  const { clientWidth: width, clientHeight: height } = sky;
  const scale = Math.min(devicePixelRatio, 2);
  if (sky.width !== Math.round(width * scale) || sky.height !== Math.round(height * scale)) {
    sky.width = Math.round(width * scale);
    sky.height = Math.round(height * scale);
  }
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  ctx.clearRect(0, 0, width, height);
  const move = reducedMotion.matches ? 0 : 1;

  for (let layer = 1; layer <= 2; layer++) {
    const tile = 220 + layer * 70;
    const drift = (scrollY * layer * 0.09 * move) % tile;
    ctx.strokeStyle = layer === 1 ? '#c195ff38' : '#c195ff65';
    ctx.fillStyle = layer === 1 ? '#c195ff9c' : '#ecd9ff';
    for (let row = -1; row <= Math.ceil(height / tile); row++) {
      for (let col = -1; col <= Math.ceil(width / tile); col++) {
        const seed = Math.abs(row * 17 + col * 31 + layer * 7);
        const x = col * tile + seed % 127 + pointerX * layer * 14 * move;
        const y = row * tile + seed % 113 - drift + pointerY * layer * 14 * move;
        const points = patterns[seed % patterns.length];
        ctx.beginPath();
        points.forEach(([dx, dy], index) => {
          if (index === 0) ctx.moveTo(x + dx, y + dy);
          else ctx.lineTo(x + dx, y + dy);
        });
        ctx.stroke();
        for (const [dx, dy] of points) {
          ctx.beginPath();
          ctx.arc(x + dx, y + dy, layer === 1 ? 1.25 : 1.9, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
  }
}

function queue() {
  if (!frame) frame = requestAnimationFrame(paint);
}

if (ctx) {
  addEventListener('scroll', queue, { passive: true });
  addEventListener('resize', queue);
  addEventListener('pointermove', event => {
    pointerX = event.clientX / innerWidth - 0.5;
    pointerY = event.clientY / innerHeight - 0.5;
    queue();
  }, { passive: true });
  reducedMotion.addEventListener('change', queue);
  queue();
}
