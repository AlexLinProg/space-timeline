(function () {
  const canvas = document.getElementById("stars");
  const ctx = canvas.getContext("2d");

  let stars = [];

  function makeStars(w, h) {
    const count = Math.round((w * h) / 2600);
    stars = [];
    for (let i = 0; i < count; i++) {
      stars.push({
        x: Math.random() * w,
        y: Math.random() * h,
        r: Math.random() * 1.2 + 0.2,
        a: Math.random() * 0.7 + 0.3
      });
    }
  }

  function draw() {
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    for (const s of stars) {
      ctx.globalAlpha = s.a;
      ctx.fillStyle = "#e8f2ff";
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    makeStars(canvas.width, canvas.height);
    draw();
  }

  window.addEventListener("resize", resize);
  resize();
})();
