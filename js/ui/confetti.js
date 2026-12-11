import { prefersReducedMotion } from './motion.js';

const COLORS = ['#C8102E', '#FFFFFF', '#012169', '#FFC83D', '#4FBF6A'];
const GRAVITY = 0.32;

/** Lightweight canvas confetti, red-white-blue (and a bit of gold). */
export class Confetti {
  #canvas;
  #ctx;
  #pieces = [];
  #raf = 0;
  #dpr = 1;

  constructor(canvas) {
    this.#canvas = canvas;
    this.#ctx = canvas.getContext('2d');
    this.#resize();
    addEventListener('resize', () => this.#resize());
  }

  /** @param {{ x: number, y: number }} origin in CSS pixels */
  burst({ origin = { x: innerWidth / 2, y: innerHeight / 3 }, count = 130 } = {}) {
    if (prefersReducedMotion()) return;
    const d = this.#dpr;
    for (let i = 0; i < count; i++) {
      this.#pieces.push({
        x: origin.x * d,
        y: origin.y * d,
        vx: (Math.random() - 0.5) * 16 * d,
        vy: (-Math.random() * 15 - 4) * d,
        size: (6 + Math.random() * 6) * d,
        rotation: Math.random() * Math.PI,
        spin: (Math.random() - 0.5) * 0.35,
        wobble: Math.random() * Math.PI * 2,
        color: COLORS[i % COLORS.length],
        round: Math.random() < 0.3,
      });
    }
    if (!this.#raf) this.#raf = requestAnimationFrame(this.#tick);
  }

  #resize() {
    this.#dpr = Math.min(devicePixelRatio || 1, 2);
    this.#canvas.width = innerWidth * this.#dpr;
    this.#canvas.height = innerHeight * this.#dpr;
  }

  #tick = () => {
    const ctx = this.#ctx;
    const { width, height } = this.#canvas;
    ctx.clearRect(0, 0, width, height);

    this.#pieces = this.#pieces.filter((p) => p.y < height + 40 * this.#dpr);
    for (const p of this.#pieces) {
      p.vy += GRAVITY * this.#dpr;
      p.vx *= 0.985;
      p.x += p.vx;
      p.y += p.vy;
      p.rotation += p.spin;
      p.wobble += 0.2;

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);
      ctx.scale(1, Math.cos(p.wobble));
      ctx.fillStyle = p.color;
      ctx.strokeStyle = 'rgba(28,35,64,.25)';
      ctx.lineWidth = this.#dpr;
      if (p.round) {
        ctx.beginPath();
        ctx.arc(0, 0, p.size / 2.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else {
        ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
        ctx.strokeRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
      }
      ctx.restore();
    }

    this.#raf = this.#pieces.length ? requestAnimationFrame(this.#tick) : 0;
  };
}
