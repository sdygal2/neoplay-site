/**
 * NeoPlay Background Cyber Neon Particles Canvas
 * High performance, 60 FPS, responsive particle network
 */
(function () {
  'use strict';

  const canvas = document.getElementById('bgCanvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  let width, height, dpr;
  let particles = [];
  let mouse = { x: -1000, y: -1000, radius: 150 };
  let isVisible = true;
  let animationFrameId;

  // Configuration
  const CONFIG = {
    particleCount: window.innerWidth < 768 ? 40 : 85,
    maxDistance: 130,
    baseSpeed: 0.45,
    colors: ['#FF003F', '#FF1A53', '#FF4D79', '#B3002D'],
  };

  class Particle {
    constructor() {
      this.reset();
    }

    reset() {
      this.x = Math.random() * width;
      this.y = Math.random() * height;
      this.radius = Math.random() * 2 + 1;
      this.color = CONFIG.colors[Math.floor(Math.random() * CONFIG.colors.length)];
      
      const angle = Math.random() * Math.PI * 2;
      const speed = (Math.random() * 0.6 + 0.2) * CONFIG.baseSpeed;
      this.vx = Math.cos(angle) * speed;
      this.vy = Math.sin(angle) * speed;
      
      this.alpha = Math.random() * 0.6 + 0.3;
      this.pulseSpeed = Math.random() * 0.02 + 0.008;
      this.pulseAngle = Math.random() * Math.PI;
    }

    update() {
      // Movement
      this.x += this.vx;
      this.y += this.vy;

      // Wrap around bounds
      if (this.x < 0) this.x = width;
      if (this.x > width) this.x = 0;
      if (this.y < 0) this.y = height;
      if (this.y > height) this.y = 0;

      // Gentle mouse interaction
      const dx = mouse.x - this.x;
      const dy = mouse.y - this.y;
      const dist = Math.sqrt(dx * dx + dy * dy);

      if (dist < mouse.radius) {
        const force = (1 - dist / mouse.radius) * 1.5;
        this.x -= (dx / dist) * force;
        this.y -= (dy / dist) * force;
      }

      // Pulsing alpha
      this.pulseAngle += this.pulseSpeed;
      this.currentAlpha = this.alpha + Math.sin(this.pulseAngle) * 0.25;
      if (this.currentAlpha < 0.1) this.currentAlpha = 0.1;
      if (this.currentAlpha > 0.9) this.currentAlpha = 0.9;
    }

    draw() {
      ctx.save();
      ctx.globalAlpha = this.currentAlpha;
      ctx.fillStyle = this.color;
      ctx.shadowColor = this.color;
      ctx.shadowBlur = 8;
      
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function resize() {
    dpr = window.devicePixelRatio || 1;
    width = window.innerWidth;
    height = window.innerHeight;

    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = width + 'px';
    canvas.style.height = height + 'px';

    ctx.scale(dpr, dpr);

    // Adjust particle count dynamically
    const targetCount = width < 768 ? 35 : 80;
    while (particles.length < targetCount) {
      particles.push(new Particle());
    }
    if (particles.length > targetCount) {
      particles.length = targetCount;
    }
  }

  function init() {
    resize();
    particles = [];
    const count = width < 768 ? 35 : 80;
    for (let i = 0; i < count; i++) {
      particles.push(new Particle());
    }
    animate();
  }

  function animate() {
    if (!isVisible) return;

    ctx.clearRect(0, 0, width, height);

    // Update and draw particles
    const pLen = particles.length;
    for (let i = 0; i < pLen; i++) {
      particles[i].update();
      particles[i].draw();

      // Connect lines
      for (let j = i + 1; j < pLen; j++) {
        const p1 = particles[i];
        const p2 = particles[j];
        const dx = p1.x - p2.x;
        const dy = p1.y - p2.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < CONFIG.maxDistance) {
          const alpha = (1 - dist / CONFIG.maxDistance) * 0.18;
          ctx.save();
          ctx.strokeStyle = '#FF003F';
          ctx.globalAlpha = alpha;
          ctx.lineWidth = 0.8;
          ctx.beginPath();
          ctx.moveTo(p1.x, p1.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.stroke();
          ctx.restore();
        }
      }
    }

    animationFrameId = requestAnimationFrame(animate);
  }

  // Event Listeners
  window.addEventListener('resize', resize, { passive: true });

  window.addEventListener('mousemove', (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
  }, { passive: true });

  window.addEventListener('mouseleave', () => {
    mouse.x = -1000;
    mouse.y = -1000;
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      isVisible = false;
      cancelAnimationFrame(animationFrameId);
    } else {
      isVisible = true;
      animate();
    }
  });

  // Start
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
