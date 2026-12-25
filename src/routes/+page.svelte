<script lang="ts">
  import { onMount } from 'svelte';

  let email = '';
  let message = '';
  let submitting = false;

  let fallingCanvas: HTMLCanvasElement;
  let settledCanvas: HTMLCanvasElement;

  onMount(() => {
    const fallingContext = fallingCanvas.getContext('2d');
    const settledContext = settledCanvas.getContext('2d');
    if (!fallingContext || !settledContext) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (reducedMotion.matches) return;

    type Particle = { x: number; y: number; vx: number; vy: number; radius: number; phase: number; alpha: number; wobble: number; rotation: number; spin: number };
    type Surface = { element: Element; bins: number[]; rect: DOMRect };

    const particles: Particle[] = [];
    const surfaces: Surface[] = [];
    const particleCount = 190;
    let wind = 0;
    let windTarget = 0;
    let windChangeAt = 0;
    let width = 0;
    let height = 0;
    let pixelRatio = 1;
    let frame = 0;
    let lastSurfaceScan = 0;
    let animationId = 0;
    let previousTime = 0;

    const random = (min: number, max: number) => min + Math.random() * (max - min);

    function resize() {
      pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      for (const canvas of [fallingCanvas, settledCanvas]) {
        canvas.width = Math.round(width * pixelRatio);
        canvas.height = Math.round(height * pixelRatio);
        canvas.style.width = width + 'px';
        canvas.style.height = height + 'px';
      }
      fallingContext!.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
      settledContext!.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
      scanSurfaces();
    }

    function scanSurfaces() {
      const selectors = [
        '.hero-wordmark',
        '.home-intro h2',
        '.principles-heading h2',
        '.principle-list article',
        '.newsletter-copy h2',
        '.newsletter-controls',
        '.hero-link',
        '.text-link',
        '.hero-bottom'
      ];
      const elements = Array.from(document.querySelectorAll(selectors.join(',')));
      for (const element of elements) {
        let surface = surfaces.find((item) => item.element === element);
        if (!surface) {
          surface = { element, bins: [], rect: element.getBoundingClientRect() };
          surfaces.push(surface);
        }
        surface.rect = element.getBoundingClientRect();
        const bins = Math.max(12, Math.ceil(surface.rect.width / 5));
        if (surface.bins.length !== bins) surface.bins = Array(bins).fill(0);
      }
      for (let i = surfaces.length - 1; i >= 0; i--) {
        if (!surfaces[i].element.isConnected) surfaces.splice(i, 1);
      }
    }

    function makeParticle(randomY = false): Particle {
      return {
        x: random(0, width),
        y: randomY ? random(-height, height) : random(-80, -10),
        vx: random(-1.8, 1.8),
        vy: random(18, 43),
        radius: random(1.5, 3.1),
        phase: random(0, Math.PI * 2),
        alpha: random(0.42, 0.86),
        wobble: random(0.22, 0.62),
        rotation: random(0, Math.PI * 2),
        spin: random(-0.22, 0.22)
      };
    }

    for (let i = 0; i < particleCount; i++) particles.push(makeParticle(true));

    function isOverContent(x: number, y: number) {
      const element = document.elementFromPoint(x, y);
      if (!element) return false;
      return !!element.closest('h1,h2,h3,p,a,button,input,label,.principle-list article,.newsletter-controls');
    }

    function drawSettledSnow() {
      settledContext!.clearRect(0, 0, width, height);
      for (const surface of surfaces) {
        const { rect, bins } = surface;
        if (rect.bottom < 0 || rect.top > height || rect.width <= 0) continue;
        const top = rect.top + 1;
        const maxHeight = surface.element.matches('.hero-wordmark') ? 9 : 5.5;

        // Smooth neighbouring deposits so the ridge behaves like settled powder,
        // rather than a row of disconnected square pixels.
        const smooth = bins.map((value, index) => {
          const before = bins[Math.max(0, index - 1)];
          const after = bins[Math.min(bins.length - 1, index + 1)];
          return Math.min(maxHeight, before * .22 + value * .56 + after * .22);
        });
        if (!smooth.some((value) => value > .18)) continue;

        const step = rect.width / (smooth.length - 1);
        settledContext!.beginPath();
        settledContext!.moveTo(rect.left, top + 1);
        settledContext!.lineTo(rect.left, top - smooth[0]);
        for (let i = 1; i < smooth.length; i++) {
          const x = rect.left + i * step;
          const previousX = rect.left + (i - 1) * step;
          const midX = (previousX + x) / 2;
          const midY = top - (smooth[i - 1] + smooth[i]) / 2;
          settledContext!.quadraticCurveTo(previousX, top - smooth[i - 1], midX, midY);
        }
        settledContext!.lineTo(rect.right, top - smooth[smooth.length - 1] * .7);
        settledContext!.lineTo(rect.right, top + 1);
        settledContext!.closePath();

        const gradient = settledContext!.createLinearGradient(0, top - maxHeight, 0, top + 2);
        gradient.addColorStop(0, 'rgba(255,255,255,.98)');
        gradient.addColorStop(.65, 'rgba(250,250,250,.96)');
        gradient.addColorStop(1, 'rgba(226,225,226,.82)');
        settledContext!.fillStyle = gradient;
        settledContext!.shadowColor = 'rgba(55,48,51,.12)';
        settledContext!.shadowBlur = 2.5;
        settledContext!.shadowOffsetY = 1;
        settledContext!.fill();
        settledContext!.shadowColor = 'transparent';
        settledContext!.shadowBlur = 0;
        settledContext!.shadowOffsetY = 0;

        // A faint highlight gives the ridge a soft, rounded snow surface.
        settledContext!.beginPath();
        settledContext!.moveTo(rect.left, top - smooth[0] * .72);
        for (let i = 1; i < smooth.length; i++) {
          const x = rect.left + i * step;
          settledContext!.lineTo(x, top - smooth[i] * .72);
        }
        settledContext!.strokeStyle = 'rgba(255,255,255,.72)';
        settledContext!.lineWidth = 1;
        settledContext!.stroke();
      }
    }

    function animate(time: number) {
      const delta = Math.min((time - (previousTime || time)) / 1000, 0.04);
      previousTime = time;

      if (time > windChangeAt) {
        windTarget = random(-2.2, 2.2);
        windChangeAt = time + random(9000, 16000);
      }
      wind += (windTarget - wind) * delta * .012;

      if (time - lastSurfaceScan > 700) {
        scanSurfaces();
        lastSurfaceScan = time;
      }

      fallingContext!.clearRect(0, 0, width, height);
      for (const particle of particles) {
        particle.phase += delta * particle.wobble;
        particle.rotation += particle.spin * delta;
        particle.vx += (wind - particle.vx) * delta * .035;
        particle.x += (particle.vx + Math.sin(particle.phase) * 1.15) * delta;
        particle.y += particle.vy * delta;

        let landed = false;
        for (const surface of surfaces) {
          const rect = surface.rect;
          const landingY = rect.top + 1;
          if (particle.x >= rect.left && particle.x <= rect.right &&
              particle.y + particle.radius >= landingY &&
              particle.y - particle.radius <= landingY + 2 &&
              rect.top > -10 && rect.top < height) {
            const index = Math.min(surface.bins.length - 1, Math.max(0,
              Math.floor(((particle.x - rect.left) / Math.max(1, rect.width)) * surface.bins.length)));
            surface.bins[index] = Math.min(9, surface.bins[index] + random(.08, .2));
            landed = true;
            break;
          }
        }

        if (landed || particle.y > height + 12 || particle.x < -16 || particle.x > width + 16) {
          Object.assign(particle, makeParticle());
          continue;
        }

        if (!isOverContent(particle.x, particle.y)) {
          // Draw a delicate six-armed crystal instead of a solid circular particle.
          // Smaller flakes stay understated; larger ones show short split branches.
          const radius = particle.radius;
          fallingContext!.save();
          fallingContext!.translate(particle.x, particle.y);
          fallingContext!.rotate(particle.rotation);
          fallingContext!.lineCap = 'round';
          fallingContext!.lineJoin = 'round';
          fallingContext!.strokeStyle = `rgba(255,255,255,${particle.alpha})`;
          fallingContext!.lineWidth = Math.max(.55, radius * .28);
          fallingContext!.shadowColor = 'rgba(255,255,255,.35)';
          fallingContext!.shadowBlur = radius > 2.2 ? 2 : .8;
          for (let arm = 0; arm < 6; arm++) {
            const angle = arm * Math.PI / 3;
            const dx = Math.cos(angle);
            const dy = Math.sin(angle);
            fallingContext!.beginPath();
            fallingContext!.moveTo(-dx * radius * .12, -dy * radius * .12);
            fallingContext!.lineTo(dx * radius, dy * radius);
            if (radius > 2) {
              for (const distance of [.48, .72]) {
                const bx = dx * radius * distance;
                const by = dy * radius * distance;
                const branch = radius * .25;
                const sideA = angle + Math.PI * .72;
                const sideB = angle - Math.PI * .72;
                fallingContext!.moveTo(bx, by);
                fallingContext!.lineTo(bx + Math.cos(sideA) * branch, by + Math.sin(sideA) * branch);
                fallingContext!.moveTo(bx, by);
                fallingContext!.lineTo(bx + Math.cos(sideB) * branch, by + Math.sin(sideB) * branch);
              }
            }
            fallingContext!.stroke();
          }
          fallingContext!.restore();
          fallingContext!.shadowBlur = 0;
        }
      }

      // Powder slowly settles and spreads into a continuous, softly rounded ridge.
      for (const surface of surfaces) {
        for (let i = 0; i < surface.bins.length; i++) {
          surface.bins[i] *= .9995;
        }
      }
      drawSettledSnow();
      animationId = requestAnimationFrame(animate);
    }

    resize();
    animationId = requestAnimationFrame(animate);
    window.addEventListener('resize', resize);
    window.addEventListener('scroll', scanSurfaces, { passive: true });

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('scroll', scanSurfaces);
    };
  });

  async function subscribe(event: SubmitEvent) {
    event.preventDefault();
    if (submitting) return;

    submitting = true;
    message = '';

    try {
      const response = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      });
      const result = await response.json();
      message = result.message ?? 'We could not process your signup. Please try again.';
      if (response.ok) email = '';
    } catch {
      message = 'Connection problem. Please try again.';
    } finally {
      submitting = false;
    }
  }
</script>

<svelte:head>
  <title>NexaPulse | Independent Digital Software Company</title>
  <meta name="description" content="NexaPulse designs, develops and operates independent software products, applications, developer platforms and software systems." />
  <link rel="canonical" href="https://nexapulse.pro/" />
  <meta property="og:title" content="NexaPulse | Independent Digital Software Company" />
  <meta property="og:description" content="NexaPulse designs, develops and operates independent software products, applications and platforms." />
  <meta property="og:url" content="https://nexapulse.pro/" />
  <script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": "https://nexapulse.pro/#organization",
      "name": "NexaPulse",
      "url": "https://nexapulse.pro/",
      "description": "An independent digital software company building applications, developer platforms and software systems.",
      "email": "info@nexapulse.pro",
      "logo": {"@type": "ImageObject", "url": "https://nexapulse.pro/nexapulse-logo.svg"},
      "founder": {"@id": "https://nexapulse.pro/founder#person"}
    },
    {
      "@type": "WebSite",
      "@id": "https://nexapulse.pro/#website",
      "url": "https://nexapulse.pro/",
      "name": "NexaPulse",
      "publisher": {"@id": "https://nexapulse.pro/#organization"}
    }
  ]
}
</script>
</svelte:head>

<canvas class="snowfall-layer" bind:this={fallingCanvas} aria-hidden="true"></canvas>
<canvas class="snow-settled-layer" bind:this={settledCanvas} aria-hidden="true"></canvas>

<section class="home-hero" aria-labelledby="hero-title">
  <div class="hero-center">
    <p class="eyebrow">INDEPENDENT DIGITAL SOFTWARE COMPANY</p>
    <h1 id="hero-title" class="wordmark-reveal hero-wordmark">NexaPulse.</h1>
    <p class="hero-tagline">Software products. Built with purpose.</p>
    <p class="hero-description">We design, develop and operate applications, developer platforms and software systems. Each product is built for a defined use.</p>
    <a class="hero-link" href="/projects">Explore our projects <span aria-hidden="true">↗</span></a>
  </div>
  <div class="hero-bottom"><span>APPLICATIONS · DEVELOPER TOOLS · SOFTWARE SYSTEMS</span><span>SCROLL TO CONTINUE ↓</span></div>
</section>

<section class="home-intro">
  <div class="intro-layout">
    <h2>Independent products.<br /><em>Distinct problems.</em></h2>
    <div class="intro-detail">
      <p>NexaPulse develops software as a collection of independent products. Each has its own purpose, requirements, interface and development path.</p>
      <a class="text-link" href="/about">About the company <span aria-hidden="true">↗</span></a>
    </div>
  </div>
</section>

<section class="principles-section">
  <div class="principles-heading"><h2>How we<br /><em>build.</em></h2><p>Our work covers product engineering, software infrastructure and applied artificial intelligence. The technical choices follow the needs of the product.</p></div>
  <div class="principle-list">
    <article><div><h3>Start with the use case</h3><p>We define the problem, intended users and essential functions before deciding how a product should work.</p></div></article>
    <article><div><h3>Give products room to develop</h3><p>Each project has its own identity and technical direction instead of being forced into one shared interface or platform.</p></div></article>
    <article><div><h3>Build for real operation</h3><p>We consider usability, reliability and the work required to maintain a product beyond its first release.</p></div></article>
  </div>
</section>

<section class="contact-close newsletter-close">
  <div class="contact-close-inner newsletter-inner">
    <div class="newsletter-copy">
      <h2>News from<br /><em>NexaPulse.</em></h2>
      <p>Occasional updates on products, project releases and company developments.</p>
    </div>
    <form class="newsletter-form" onsubmit={subscribe}>
      <label for="newsletter-email">Email address</label>
      <div class="newsletter-controls">
        <input
          id="newsletter-email"
          type="email"
          name="email"
          autocomplete="email"
          placeholder="you@example.com"
          bind:value={email}
          required
          maxlength="254"
          disabled={submitting}
        />
        <button type="submit" disabled={submitting}>{submitting ? 'Sending…' : 'Subscribe'} <span aria-hidden="true">↗</span></button>
      </div>
      <p class="newsletter-privacy">Confirm your email address to join the list. You can unsubscribe at any time.</p>
      <p class="newsletter-message" aria-live="polite">{message}</p>
    </form>
  </div>
</section>

<style>
  .snowfall-layer,
  .snow-settled-layer {
    position: fixed;
    inset: 0;
    width: 100%;
    height: 100%;
    pointer-events: none;
  }
  .snowfall-layer {
    z-index: 4;
  }
  .snow-settled-layer {
    z-index: 6;
  }
  .hero-wordmark {
    position: relative;
    transform: perspective(900px) rotateX(2deg);
    transform-style: preserve-3d;
    text-shadow:
      0 1px 0 rgba(255,255,255,.8),
      0 2px 0 rgba(35,31,33,.12),
      0 3px 0 rgba(35,31,33,.10),
      0 7px 12px rgba(35,31,33,.13);
  }
  @media (prefers-reduced-motion: reduce) {
    .snowfall-layer,
    .snow-settled-layer { display: none; }
  }

  .newsletter-inner {
    align-items: end;
    gap: 9%;
  }
  .newsletter-copy {
    max-width: 520px;
  }
  .newsletter-copy > p {
    max-width: 430px;
    margin: 24px 0 0;
    color: #716a6e;
    font-size: 15px;
    line-height: 1.8;
  }
  .newsletter-form {
    width: min(100%, 440px);
    margin-bottom: 7px;
  }
  .newsletter-form label {
    display: block;
    margin-bottom: 12px;
    color: #716a6e;
    font-size: 11px;
    letter-spacing: .04em;
  }
  .newsletter-controls {
    display: flex;
    align-items: stretch;
    border-bottom: 1px solid rgba(37,35,38,.3);
  }
  .newsletter-controls input {
    min-width: 0;
    flex: 1;
    padding: 15px 8px 15px 0;
    border: 0;
    outline: 0;
    background: transparent;
    color: #252326;
    font: inherit;
    font-size: 14px;
  }
  .newsletter-controls input::placeholder {
    color: #9a9296;
  }
  .newsletter-controls button {
    flex: 0 0 auto;
    border: 0;
    padding: 0 0 0 18px;
    background: transparent;
    color: #741d31;
    font: inherit;
    font-size: 13px;
    cursor: pointer;
  }
  .newsletter-controls button span {
    margin-left: 8px;
  }
  .newsletter-controls button:disabled {
    opacity: .55;
    cursor: wait;
  }
  .newsletter-privacy,
  .newsletter-message {
    margin: 13px 0 0;
    color: #81797e;
    font-size: 11px;
    line-height: 1.6;
  }
  .newsletter-message {
    min-height: 18px;
    color: #741d31;
  }
  @media(max-width:760px) {
    .newsletter-inner {
      gap: 32px;
    }
    .newsletter-copy > p {
      font-size: 13px;
      margin-top: 17px;
    }
    .newsletter-form {
      width: 100%;
    }
    .newsletter-controls input {
      font-size: 13px;
    }
  }
</style>
