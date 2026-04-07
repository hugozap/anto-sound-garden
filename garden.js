// Garden canvas rendering and plant management
import { plantTypes } from './sounds.js';

export class Garden {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.plants = [];
    this.animationId = null;
    this.time = 0;
    this.resize();
    this._animate = this._animate.bind(this);
    this._animate();
  }

  resize() {
    this.canvas.width = this.canvas.offsetWidth * (window.devicePixelRatio || 1);
    this.canvas.height = this.canvas.offsetHeight * (window.devicePixelRatio || 1);
    this.ctx.scale(window.devicePixelRatio || 1, window.devicePixelRatio || 1);
    this.width = this.canvas.offsetWidth;
    this.height = this.canvas.offsetHeight;
  }

  addPlant(x, y, typeIndex) {
    const plant = {
      x,
      y,
      type: typeIndex,
      id: Date.now() + Math.random(),
      scale: 0, // for spawn animation
      glowing: false,
      glowTime: 0,
      plantedAt: performance.now(),
      loopOffset: Math.random() * 2000, // stagger loops
    };
    this.plants.push(plant);
    return plant;
  }

  removePlantAt(x, y) {
    const threshold = 30;
    const index = this.plants.findIndex(p => {
      const dx = p.x - x;
      const dy = p.y - y;
      return Math.sqrt(dx * dx + dy * dy) < threshold;
    });
    if (index !== -1) {
      this.plants.splice(index, 1);
      return true;
    }
    return false;
  }

  clearAll() {
    this.plants = [];
  }

  getPlantCount() {
    return this.plants.length;
  }

  triggerGlow(plant) {
    plant.glowing = true;
    plant.glowTime = performance.now();
  }

  _animate() {
    this.animationId = requestAnimationFrame(this._animate);
    this.time = performance.now();
    this._draw();
  }

  _draw() {
    const ctx = this.ctx;
    const w = this.width;
    const h = this.height;

    // Sky gradient background
    const skyGrad = ctx.createLinearGradient(0, 0, 0, h);
    skyGrad.addColorStop(0, '#1a0a2e');
    skyGrad.addColorStop(0.6, '#2d1050');
    skyGrad.addColorStop(1, '#1a3a1a');
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, w, h);

    // Stars in the sky
    this._drawStars(ctx, w, h);

    // Ground / grass
    this._drawGround(ctx, w, h);

    // Draw plants
    for (const plant of this.plants) {
      this._drawPlant(ctx, plant);
    }
  }

  _drawStars(ctx, w, h) {
    const starCount = 15;
    ctx.save();
    for (let i = 0; i < starCount; i++) {
      // deterministic pseudo-random positions
      const sx = ((i * 137.5) % w);
      const sy = ((i * 73.1) % (h * 0.5));
      const twinkle = Math.sin(this.time * 0.002 + i * 1.7) * 0.5 + 0.5;
      ctx.globalAlpha = 0.15 + twinkle * 0.3;
      ctx.fillStyle = '#e6d5ff';
      ctx.beginPath();
      ctx.arc(sx, sy, 1 + twinkle * 1.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  _drawGround(ctx, w, h) {
    const groundY = h * 0.72;

    // Main ground
    const groundGrad = ctx.createLinearGradient(0, groundY, 0, h);
    groundGrad.addColorStop(0, '#1a4a1a');
    groundGrad.addColorStop(0.3, '#0d3a0d');
    groundGrad.addColorStop(1, '#082008');
    ctx.fillStyle = groundGrad;
    ctx.beginPath();
    ctx.moveTo(0, groundY);
    // wavy ground
    for (let x = 0; x <= w; x += 5) {
      const wave = Math.sin(x * 0.02 + this.time * 0.001) * 5 +
                   Math.sin(x * 0.04 + this.time * 0.0015) * 3;
      ctx.lineTo(x, groundY + wave);
    }
    ctx.lineTo(w, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fill();

    // Grass blades
    ctx.save();
    for (let x = 0; x < w; x += 8) {
      const baseWave = Math.sin(x * 0.02 + this.time * 0.001) * 5 +
                       Math.sin(x * 0.04 + this.time * 0.0015) * 3;
      const gy = groundY + baseWave;
      const sway = Math.sin(this.time * 0.003 + x * 0.05) * 4;
      const grassHeight = 10 + (Math.sin(x * 0.3) * 5);

      ctx.strokeStyle = `rgba(40, ${120 + Math.sin(x * 0.1) * 30}, 40, 0.6)`;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(x, gy);
      ctx.quadraticCurveTo(x + sway, gy - grassHeight * 0.6, x + sway * 1.5, gy - grassHeight);
      ctx.stroke();
    }
    ctx.restore();
  }

  _drawPlant(ctx, plant) {
    const pt = plantTypes[plant.type];

    // Spawn animation
    if (plant.scale < 1) {
      plant.scale = Math.min(1, plant.scale + 0.05);
    }

    const scale = plant.scale;
    const isGlowing = plant.glowing && (this.time - plant.glowTime < 500);
    if (!isGlowing) plant.glowing = false;

    // Gentle idle bob
    const bob = Math.sin(this.time * 0.003 + plant.id * 10) * 3;

    ctx.save();
    ctx.translate(plant.x, plant.y + bob);
    ctx.scale(scale, scale);

    // Glow effect
    if (isGlowing) {
      const glowProgress = (this.time - plant.glowTime) / 500;
      const glowRadius = 30 + glowProgress * 20;
      const glowAlpha = 0.4 * (1 - glowProgress);
      ctx.shadowColor = pt.color;
      ctx.shadowBlur = glowRadius;
      ctx.globalAlpha = 0.5 + glowAlpha;

      // Pulse scale
      const pulseScale = 1 + Math.sin(glowProgress * Math.PI) * 0.2;
      ctx.scale(pulseScale, pulseScale);
    }

    // Draw stem
    ctx.strokeStyle = '#2d8a2d';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(-3, 18, 0, 35);
    ctx.stroke();

    // Small leaf
    ctx.fillStyle = '#3da33d';
    ctx.beginPath();
    ctx.ellipse(6, 20, 6, 3, 0.3, 0, Math.PI * 2);
    ctx.fill();

    // Draw emoji
    const fontSize = 28;
    ctx.font = `${fontSize}px serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = 'transparent';
    ctx.shadowBlur = 0;
    ctx.globalAlpha = 1;

    if (isGlowing) {
      ctx.shadowColor = pt.color;
      ctx.shadowBlur = 20;
    }

    ctx.fillText(pt.emoji, 0, -5);

    ctx.restore();
  }

  destroy() {
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
    }
  }
}
