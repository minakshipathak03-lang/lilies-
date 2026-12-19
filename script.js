
(() => {
  "use strict";

  // ==========================================
  // 1. CREATE THE FIVE LILIES
  // ==========================================

  const template = document.getElementById("flower-template");
  const flowers = document.querySelectorAll(".flower");

  if (!template) {
    console.error("Flower template not found.");
    return;
  }

  flowers.forEach((flower) => {
    flower.appendChild(template.content.cloneNode(true));
  });

  // ==========================================
  // 2. CANVAS SETUP
  // ==========================================

  const canvas = document.getElementById("magic");
  const ctx = canvas.getContext("2d");

  if (!ctx) {
    console.error("Canvas rendering is unavailable.");
    return;
  }

  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  let width = 0;
  let height = 0;
  let dpr = 1;
  let particles = [];
  let petals = [];
  let fireflies = [];
  let ripples = [];
  let lastTime = 0;

  const random = (min, max) =>
    Math.random() * (max - min) + min;

  // ==========================================
  // 3. PARTICLE GENERATORS
  // ==========================================

  function createParticle(initial = false) {
    return {
      x: random(0, width),
      y: initial ? random(0, height) : height + 10,
      size: random(0.6, 2.4),
      speed: random(8, 28),
      drift: random(-12, 12),
      phase: random(0, Math.PI * 2),
      opacity: random(0.3, 0.85),
      hue: Math.random() > 0.25 ? 325 : 45
    };
  }

  function createPetal(initial = false) {
    return {
      x: random(0, width),
      y: initial ? random(0, height) : random(-100, -20),
      size: random(5, 13),
      rotation: random(0, Math.PI * 2),
      spin: random(-0.8, 0.8),
      speed: random(14, 36),
      sway: random(15, 40),
      phase: random(0, Math.PI * 2),
      opacity: random(0.3, 0.75)
    };
  }

  function createFirefly() {
    return {
      x: random(0, width),
      y: random(height * 0.2, height * 0.8),
      size: random(1.5, 3.5),
      speed: random(8, 19),
      phase: random(0, Math.PI * 2),
      radius: random(15, 45)
    };
  }

  function createRipple() {
    return {
      x: random(width * 0.15, width * 0.85),
      y: random(height * 0.68, height * 0.94),
      radius: random(5, 25),
      life: random(0, 1)
    };
  }

  // ==========================================
  // 4. INITIALIZE THE SCENE
  // ==========================================

  function resizeCanvas() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);

    width = window.innerWidth;
    height = window.innerHeight;

    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);

    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    particles = Array.from(
      { length: Math.min(160, Math.floor(width / 6)) },
      () => createParticle(true)
    );

    petals = Array.from(
      { length: 14 },
      () => createPetal(true)
    );

    fireflies = Array.from(
      { length: 22 },
      () => createFirefly()
    );

    ripples = Array.from(
      { length: 8 },
      () => createRipple()
    );
  }

  // ==========================================
  // 5. DRAW MAGICAL PARTICLES
  // ==========================================

  function drawParticle(particle, time) {
    const shimmer =
      0.5 + Math.sin(time * 0.002 + particle.phase) * 0.4;

    const opacity = particle.opacity * shimmer;

    ctx.save();

    ctx.globalAlpha = opacity;
    ctx.fillStyle =
      particle.hue === 45 ? "#fff0bc" : "#ffe0f3";

    ctx.shadowColor =
      particle.hue === 45 ? "#ffe5a4" : "#ff9ed6";

    ctx.shadowBlur = particle.size * 8;

    ctx.beginPath();

    ctx.arc(
      particle.x,
      particle.y,
      particle.size,
      0,
      Math.PI * 2
    );

    ctx.fill();

    // Small cross-shaped sparkles

    if (particle.size > 1.6) {
      ctx.strokeStyle = "rgba(255,245,255,0.75)";
      ctx.lineWidth = 0.7;

      ctx.beginPath();

      ctx.moveTo(particle.x - 4, particle.y);
      ctx.lineTo(particle.x + 4, particle.y);

      ctx.moveTo(particle.x, particle.y - 4);
      ctx.lineTo(particle.x, particle.y + 4);

      ctx.stroke();
    }

    ctx.restore();
  }

  // ==========================================
  // 6. DRAW FALLING FLOWER PETALS
  // ==========================================

  function drawPetal(petal) {
    ctx.save();

    ctx.translate(petal.x, petal.y);
    ctx.rotate(petal.rotation);

    ctx.globalAlpha = petal.opacity;

    ctx.shadowColor = "#ff9fce";
    ctx.shadowBlur = 12;

    const gradient = ctx.createLinearGradient(
      -petal.size,
      -petal.size,
      petal.size,
      petal.size
    );

    gradient.addColorStop(0, "#fff6fb");
    gradient.addColorStop(0.45, "#f7b5d7");
    gradient.addColorStop(1, "#c34d8b");

    ctx.fillStyle = gradient;

    ctx.beginPath();

    ctx.moveTo(0, -petal.size * 1.5);

    ctx.bezierCurveTo(
      petal.size * 1.4,
      -petal.size,
      petal.size * 1.2,
      petal.size,
      0,
      petal.size * 1.4
    );

    ctx.bezierCurveTo(
      -petal.size * 1.2,
      petal.size,
      -petal.size * 1.4,
      -petal.size,
      0,
      -petal.size * 1.5
    );

    ctx.fill();

    // Fine petal vein

    ctx.strokeStyle = "rgba(255,255,255,0.3)";
    ctx.lineWidth = 0.7;

    ctx.beginPath();
    ctx.moveTo(0, -petal.size);
    ctx.lineTo(0, petal.size);

    ctx.stroke();

    ctx.restore();
  }

  // ==========================================
  // 7. DRAW FLOATING FIREFLIES
  // ==========================================

  function drawFirefly(firefly, time) {
    const pulse =
      0.3 + Math.sin(time * 0.0025 + firefly.phase) * 0.35;

    ctx.save();

    ctx.globalAlpha = Math.max(0.12, pulse + 0.35);

    ctx.fillStyle = "#fff1b8";
    ctx.shadowColor = "#ffd4a1";
    ctx.shadowBlur = 20;

    ctx.beginPath();

    ctx.arc(
      firefly.x,
      firefly.y,
      firefly.size,
      0,
      Math.PI * 2
    );

    ctx.fill();

    ctx.restore();
  }

  // ==========================================
  // 8. DRAW LAKE RIPPLES
  // ==========================================

  function drawRipple(ripple) {
    const progress = ripple.life % 1;
    const radius = ripple.radius + progress * 25;

    ctx.save();

    ctx.globalAlpha = (1 - progress) * 0.25;

    ctx.strokeStyle = "#ffd9f1";
    ctx.lineWidth = 1;

    ctx.beginPath();

    ctx.ellipse(
      ripple.x,
      ripple.y,
      radius * 1.9,
      radius * 0.32,
      0,
      0,
      Math.PI * 2
    );

    ctx.stroke();

    ctx.restore();
  }

  // ==========================================
  // 9. UPDATE ALL ANIMATIONS
  // ==========================================

  function updateScene(delta, time) {

    // Magical particles

    particles.forEach((particle) => {
      particle.y -= particle.speed * delta;

      particle.x +=
        Math.sin(time * 0.0006 + particle.phase) *
        particle.drift * delta;

      if (particle.y < -15) {
        Object.assign(particle, createParticle(false));
      }

      if (particle.x < -10) particle.x = width + 10;
      if (particle.x > width + 10) particle.x = -10;

      drawParticle(particle, time);
    });

    // Falling petals

    petals.forEach((petal) => {
      petal.y += petal.speed * delta;

      petal.x +=
        Math.sin(time * 0.001 + petal.phase) *
        petal.sway * delta * 0.3;

      petal.rotation += petal.spin * delta;

      drawPetal(petal);

      if (petal.y > height + 30) {
        Object.assign(petal, createPetal(false));
      }
    });

    // Fireflies

    fireflies.forEach((firefly) => {
      firefly.x +=
        Math.sin(time * 0.0008 + firefly.phase) *
        firefly.speed * delta;

      firefly.y +=
        Math.cos(time * 0.0007 + firefly.phase) *
        firefly.speed * delta * 0.45;

      if (firefly.x < -20) firefly.x = width + 20;
      if (firefly.x > width + 20) firefly.x = -20;

      if (firefly.y < 0) firefly.y = height * 0.8;
      if (firefly.y > height) firefly.y = height * 0.3;

      drawFirefly(firefly, time);
    });

    // Lake ripples

    ripples.forEach((ripple) => {
      ripple.life += delta * 0.16;

      if (ripple.life >= 1) {
        Object.assign(ripple, createRipple());
      }

      drawRipple(ripple);
    });
  }

  // ==========================================
  // 10. ANIMATION LOOP
  // ==========================================

  function animate(time) {
    const delta = Math.min(
      (time - (lastTime || time)) / 1000,
      0.04
    );

    lastTime = time;

    ctx.clearRect(0, 0, width, height);

    updateScene(delta, time);

    if (!reducedMotion) {
      requestAnimationFrame(animate);
    }
  }

  // ==========================================
  // 11. START EVERYTHING
  // ==========================================

  window.addEventListener(
    "resize",
    resizeCanvas,
    { passive: true }
  );

  resizeCanvas();

  if (reducedMotion) {
    // Respect reduced-motion preferences.
    particles.slice(0, 30).forEach((p) => drawParticle(p, 0));
  } else {
    requestAnimationFrame(animate);
  }

})();
