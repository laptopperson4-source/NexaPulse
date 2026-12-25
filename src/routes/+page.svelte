<script lang="ts">
  let email = '';
  let message = '';
  let submitting = false;
  let snowBurst = false;

  function disperseSnow() {
    if (snowBurst) return;
    snowBurst = true;
    setTimeout(() => { snowBurst = false; }, 750);
  }

  const snowflakes = Array.from({ length: 42 }, (_, i) => ({
    id: i,
    left: (i * 37 + 11) % 100,
    delay: ((i * 13) % 180) / 10,
    duration: 5 + ((i * 7) % 50) / 10,
    size: 4 + ((i * 3) % 4),
    drift: ((i * 17) % 121) - 60,
    opacity: 0.68 + ((i * 11) % 30) / 100
  }));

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

<div class:burst={snowBurst} class="holiday-snow" aria-hidden="true">
  {#each snowflakes as flake (flake.id)}
    <span
      class="snowflake"
      onclick={disperseSnow}
      style={`left: ${flake.left}%; --fall-delay: -${flake.delay}s; --fall-duration: ${flake.duration}s; --snow-size: ${flake.size}px; --snow-drift: ${flake.drift}px; --snow-opacity: ${flake.opacity};`}
    ></span>
  {/each}
</div>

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
  .holiday-snow {
    position: fixed;
    inset: 0;
    z-index: 4;
    overflow: hidden;
    pointer-events: none;
  }
  .snowflake {
    cursor: pointer;
    pointer-events: auto;
  }
  .holiday-snow.burst .snowflake {
    animation: snow-burst .75s ease-out both;
  }
  @keyframes snow-burst {
    0% { transform: translate3d(0, 0, 0) scale(1); opacity: var(--snow-opacity); }
    45% { opacity: 1; }
    100% { transform: translate3d(var(--snow-drift), 32vh, 0) scale(1.8); opacity: 0; }
  }
  .home-intro h2,
  .principles-heading h2,
  .newsletter-copy h2 {
    position: relative;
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
  .hero-wordmark::after,
  .home-intro h2::after,
  .principles-heading h2::after,
  .newsletter-copy h2::after {
    content: "";
    position: absolute;
    left: 2%;
    right: 4%;
    top: -5px;
    height: 6px;
    border-radius: 50% 45% 35% 30%;
    background:
      radial-gradient(ellipse at 12% 100%, #fff 0 42%, transparent 46%),
      radial-gradient(ellipse at 48% 100%, #fff 0 48%, transparent 52%),
      radial-gradient(ellipse at 83% 100%, #fff 0 43%, transparent 48%),
      linear-gradient(#fff, #e9e7e8);
    filter: drop-shadow(0 1px 1px rgba(40,35,37,.14));
    pointer-events: none;
  }
  .hero-wordmark::after { top: -7px; height: 9px; }
  .principle-list article {
    position: relative;
  }
  .principle-list article::before {
    content: "";
    position: absolute;
    top: -3px;
    left: 0;
    width: min(42%, 260px);
    height: 4px;
    border-radius: 50%;
    background: linear-gradient(90deg, #fff, rgba(255,255,255,.55), transparent);
    filter: drop-shadow(0 1px 1px rgba(40,35,37,.12));
    pointer-events: none;
  }
  .snowflake {
    position: absolute;
    top: -12px;
    left: 0;
    width: calc(var(--snow-size) * 1.015);
    height: calc(var(--snow-size) * 1.015);
    border-radius: 50%;
    background: #fff;
    opacity: var(--snow-opacity);
    animation: snowfall var(--fall-duration) linear var(--fall-delay) infinite;
    will-change: transform;
  }
  @keyframes snowfall {
    from { transform: translate3d(0, -2vh, 0); }
    to { transform: translate3d(var(--snow-drift), 110vh, 0); }
  }
  @media (prefers-reduced-motion: reduce) {
    .holiday-snow { display: none; }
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
