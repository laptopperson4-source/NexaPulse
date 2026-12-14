<script lang="ts">
  let email = '';
  let message = '';
  let submitting = false;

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
  <meta name="description" content="NexaPulse is an independent digital software company building applications, developer platforms and software systems with clear purpose." />
  <link rel="canonical" href="https://nexapulse.pro/" />
  <meta property="og:title" content="NexaPulse | Independent Digital Software Company" />
  <meta property="og:description" content="NexaPulse builds independent digital products, applications and software platforms with clear purpose." />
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
  <div class="hero-orbit orbit-one"></div>
  <div class="hero-orbit orbit-two"></div>
  <div class="hero-center">
    <p class="eyebrow">INDEPENDENT DIGITAL SOFTWARE COMPANY</p>
    <h1 id="hero-title" class="wordmark-reveal hero-wordmark">NexaPulse.</h1>
    <p class="hero-tagline">innovate.connect.elevate</p>
    <p class="hero-description">We build software products with a clear purpose, considered design and the engineering to support them.</p>
  </div>
  <div class="hero-bottom"><span>PRODUCTS · PLATFORMS · SOFTWARE</span><span>SCROLL TO EXPLORE ↓</span></div>
</section>

<section class="home-intro">
  <div class="section-marker"><span>01</span><span>THE COMPANY</span></div>
  <div class="intro-layout">
    <h2>Built around ideas.<br /><em>Made into software.</em></h2>
    <div class="intro-detail">
      <a class="text-link" href="/about">About NexaPulse <span aria-hidden="true">↗</span></a>
    </div>
  </div>
</section>

<section class="principles-section">
  <div class="section-marker"><span>02</span><span>HOW WE WORK</span></div>
  <div class="principles-heading"><h2>Purpose first.<br /><em>Details matter.</em></h2><p>Good software is more than a working feature. It should be understandable, coherent and built to serve a real use.</p></div>
  <div class="principle-list">
    <article><span>01</span><div><h3>Clear purpose</h3><p>Every product starts with a defined function and a reason to exist.</p></div></article>
    <article><span>02</span><div><h3>Independent thinking</h3><p>Products are given their own identity, requirements and direction.</p></div></article>
    <article><span>03</span><div><h3>Thoughtful execution</h3><p>Design and engineering decisions are made to support the product, not decorate it.</p></div></article>
  </div>
</section>

<section class="contact-close newsletter-close">
  <div class="section-marker"><span>03</span><span>NEWSLETTER</span></div>
  <div class="contact-close-inner newsletter-inner">
    <div class="newsletter-copy">
      <h2>Keep up with<br /><em>NexaPulse.</em></h2>
      <p>Get occasional updates about our projects, products and activities. No noise, just meaningful updates from the team.</p>
    </div>
    <form class="newsletter-form" onsubmit={subscribe}>
      <label for="newsletter-email">Your email address</label>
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
      <p class="newsletter-privacy">You will receive a confirmation email before being added to the list. Unsubscribe at any time.</p>
      <p class="newsletter-message" aria-live="polite">{message}</p>
    </form>
  </div>
</section>

<style>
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
    letter-spacing: .08em;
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
