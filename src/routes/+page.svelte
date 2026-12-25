<script lang="ts">
  let email = '';
  let message = '';
  let submitting = false;

  const snowflakes = Array.from({ length: 42 }, (_, i) => ({
    id: i,
    left: (i * 37 + 11) % 100,
    delay: ((i * 13) % 180) / 10,
    duration: 13 + ((i * 7) % 130) / 10,
    size: 2 + (i % 4) * 0.0 + ((i * 3) % 3),
    drift: ((i * 17) % 121) - 60,
    opacity: 0.24 + ((i * 11) % 45) / 100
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

<div class="holiday-snow" aria-hidden="true">
  {#each snowflakes as flake (flake.id)}
    <span
      class="snowflake"
      style:left="{flake.left}%"
      style:--fall-delay="-{flake.delay}s"
      style:--fall-duration="{flake.duration}s"
      style:--snow-size="{flake.size}px"
      style:--snow-drift="{flake.drift}px"
      style:--snow-opacity="{flake.opacity}"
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
    position: absolute;
    top: -12px;
    left: 0;
    width: var(--snow-size);
    height: var(--snow-size);
    border-radius: 50%;
    background: #aaa3a5;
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
