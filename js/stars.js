(function () {
  const canvas = document.getElementById("stars");
  const ctx = canvas.getContext("2d");

  // three layers: far stars are small and slow, near ones are bigger and faster
  const layers = [
    { density: 1 / 3200, size: [0.2, 0.7], speed: 2 },
    { density: 1 / 9000, size: [0.6, 1.1], speed: 5 },
    { density: 1 / 30000, size: [1.0, 1.6], speed: 9 }
  ];
  const colors = ["#ffffff", "#e3eeff", "#cfe4ff", "#dcd8ff"];

  let stars = [];
  let width = 0;
  let height = 0;
  let last = 0;

  function rand(min, max) {
    return min + Math.random() * (max - min);
  }

  function makeStars() {
    stars = [];
    for (const layer of layers) {
      const count = Math.round(width * height * layer.density);
      for (let i = 0; i < count; i++) {
        stars.push({
          x: Math.random() * width,
          y: Math.random() * height,
          r: rand(layer.size[0], layer.size[1]),
          speed: layer.speed,
          base: rand(0.35, 0.9),
          phase: Math.random() * Math.PI * 2,
          twinkle: rand(0.6, 2.2),
          color: colors[Math.floor(Math.random() * colors.length)]
        });
      }
    }
  }

  // people who turned off animations in the system get a still sky
  const still = window.matchMedia("(prefers-reduced-motion: reduce)");
  let running = false;

  function draw(time) {
    const dt = last ? Math.min((time - last) / 1000, 0.1) : 0;
    last = time;
    const t = time / 1000;

    ctx.clearRect(0, 0, width, height);
    for (const s of stars) {
      s.x -= s.speed * dt;
      if (s.x < -2) {
        s.x = width + 2;
        s.y = Math.random() * height;
      }
      const alpha = s.base * (0.65 + 0.35 * Math.sin(t * s.twinkle + s.phase));
      ctx.globalAlpha = alpha;
      ctx.fillStyle = s.color;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function frame(time) {
    if (still.matches) {
      running = false;
      return;
    }
    draw(time);
    requestAnimationFrame(frame);
  }

  function start() {
    if (still.matches) {
      last = 0;
      draw(0);
    } else if (!running) {
      running = true;
      last = 0;
      requestAnimationFrame(frame);
    }
  }

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    makeStars();
    if (still.matches) draw(0);
  }

  window.addEventListener("resize", resize);
  if (still.addEventListener) still.addEventListener("change", start);
  resize();
  start();
})();
