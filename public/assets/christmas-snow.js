(() => {
  'use strict';

  // Runs immediately on every page load. Delete this file to disable the effect.

  const hero = document.body;
  if (!hero || hero.querySelector('[data-christmas-snow]')) return;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (reducedMotion.matches) return;

  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d');
  if (!context) return;

  canvas.setAttribute('data-christmas-snow', '');
  canvas.setAttribute('aria-hidden', 'true');
  Object.assign(canvas.style, {
    position: 'fixed',
    inset: '0',
    width: '100%',
    height: '100%',
    display: 'block',
    pointerEvents: 'none',
    zIndex: '2147483647',
  });
  hero.append(canvas);

  const flakeCount = hero.clientWidth < 640 ? 12 : 26;
  const flakes = Array.from({ length: flakeCount }, (_, index) => ({
    x: 0.03 + Math.random() * 0.94,
    y: Math.random() * 0.72,
    radius: 3 + Math.random() * 4,
    speed: 14 + Math.random() * 18,
    phase: Math.random() * Math.PI * 2,
    opacity: 0.4 + Math.random() * 0.35,
    color: index % 6 === 0 ? '#ffd77a' : '#f5faff',
  }));

  let width = 0;
  let height = 0;
  let scale = 1;
  let frame = 0;
  const startedAt = performance.now();

  function resize() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    scale = Math.min(window.devicePixelRatio || 1, 1.5, 3072 / Math.max(1, width, height));
    canvas.width = Math.max(1, Math.round(width * scale));
    canvas.height = Math.max(1, Math.round(height * scale));
  }

  function stop() {
    cancelAnimationFrame(frame);
    resizeObserver.disconnect();
    document.removeEventListener('visibilitychange', onVisibilityChange);
    reducedMotion.removeEventListener('change', onMotionChange);
    canvas.remove();
  }

  function onVisibilityChange() {
    cancelAnimationFrame(frame);
    if (!document.hidden) frame = requestAnimationFrame(draw);
  }

  function onMotionChange(event) {
    if (event.matches) stop();
  }

  function drawSnowflake(x, y, flake, seconds, fade) {
    context.save();
    context.translate(x, y);
    context.rotate(flake.phase + seconds * 0.15);
    context.strokeStyle = flake.color;
    context.globalAlpha = flake.opacity * fade;
    context.lineCap = 'round';
    context.lineWidth = 1;
    context.beginPath();

    const radius = flake.radius;
    for (let arm = 0; arm < 6; arm += 1) {
      context.moveTo(0, 0);
      context.lineTo(0, -radius);
      context.moveTo(-radius * 0.27, -radius * 0.72);
      context.lineTo(0, -radius * 0.48);
      context.lineTo(radius * 0.27, -radius * 0.72);
      context.rotate(Math.PI / 3);
    }

    context.stroke();
    context.restore();
  }

  function draw(timestamp) {
    const elapsed = Math.max(0, timestamp - startedAt);
    if (!canvas.isConnected) {
      stop();
      return;
    }

    const seconds = elapsed / 1000;
    if (document.hidden) return;
    if (!width || !height) {
      frame = requestAnimationFrame(draw);
      return;
    }

    const fade = Math.min(1, elapsed / 500);
    context.setTransform(scale, 0, 0, scale, 0, 0);
    context.clearRect(0, 0, width, height);

    for (const flake of flakes) {
      const x = flake.x * width + Math.sin(seconds + flake.phase) * 12;
      // Re-enter above the viewport after falling past the bottom.
      const y = (flake.y * (height + 20) + seconds * flake.speed) % (height + 20) - 10;
      drawSnowflake(x, y, flake, seconds, fade);
    }

    frame = requestAnimationFrame(draw);
  }

  resize();
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(canvas);
  document.addEventListener('visibilitychange', onVisibilityChange);
  reducedMotion.addEventListener('change', onMotionChange);
  if (!document.hidden) frame = requestAnimationFrame(draw);
})();
