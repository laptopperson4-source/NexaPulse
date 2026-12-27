<script lang="ts">
  import { onMount } from 'svelte';

  let email = '';
  let message = '';
  let submitting = false;

  onMount(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const activeTimers = new Set<ReturnType<typeof setTimeout>>();

    function createSnowflake() {
      const flake = document.createElement('div');
      flake.className = 'nexapulse-snowflake';
      const size = Math.random() * 5 + 2;
      const duration = Math.random() * 5 + 7;
      const drift = (Math.random() - 0.5) * 64;

      Object.assign(flake.style, {
        width: size + 'px',
        height: size + 'px',
        left: Math.random() * 100 + 'vw',
        opacity: String(Math.random() * 0.48 + 0.42),
        animationDuration: duration + 's',
        '--snow-drift': drift + 'px'
      });

      document.body.appendChild(flake);
      const timer = setTimeout(() => {
        flake.remove();
        activeTimers.delete(timer);
      }, (duration + 0.5) * 1000);
      activeTimers.add(timer);
    }

    const snowInterval = setInterval(createSnowflake, 100);
    return () => {
      clearInterval(snowInterval);
      for (const timer of activeTimers) clearTimeout(timer);
      document.querySelectorAll('.nexapulse-snowflake').forEach((flake) => flake.remove());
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
  :global(.nexapulse-snowflake) {
    position: fixed;
    top: -10px;
    z-index: 9999;
    border-radius: 50%;
    background: #fff;
    pointer-events: none;
    will-change: transform;
    animation-name: nexapulse-snow-fall;
    animation-timing-function: linear;
    animation-iteration-count: 1;
  }
  @keyframes nexapulse-snow-fall {
    0% { transform: translate3d(0, -10px, 0); }
    25% { transform: translate3d(calc(var(--snow-drift) * .22), 26vh, 0); }
    55% { transform: translate3d(calc(var(--snow-drift) * -.12), 58vh, 0); }
    78% { transform: translate3d(calc(var(--snow-drift) * .58), 82vh, 0); }
    100% { transform: translate3d(var(--snow-drift), 105vh, 0); }
  }
  @media (prefers-reduced-motion: reduce) {
    :global(.nexapulse-snowflake) { display: none; }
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
