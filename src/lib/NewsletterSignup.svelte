<script lang="ts">
  let email = $state('');
  let busy = $state(false);
  let message = $state('');
  let messageType = $state<'success' | 'error' | ''>('');

  async function submit(event: SubmitEvent) {
    event.preventDefault();
    if (busy) return;
    busy = true;
    message = '';
    messageType = '';

    try {
      const response = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      });
      const result = await response.json();
      message = result.message ?? 'Unable to process your signup right now.';
      messageType = response.ok ? 'success' : 'error';
      if (response.ok) email = '';
    } catch {
      message = 'Unable to connect. Please try again.';
      messageType = 'error';
    } finally {
      busy = false;
    }
  }
</script>

<form class="newsletter-form" onsubmit={submit}>
  <label class="visually-hidden" for="newsletter-email">Email address</label>
  <input
    id="newsletter-email"
    type="email"
    name="email"
    placeholder="Your email address"
    autocomplete="email"
    maxlength="254"
    bind:value={email}
    required
    disabled={busy}
  />
  <button type="submit" disabled={busy}>{busy ? 'Joining…' : 'Keep me informed'} <span aria-hidden="true">↗</span></button>
  {#if message}
    <p class:newsletter-error={messageType === 'error'} class:newsletter-success={messageType === 'success'} class="newsletter-feedback" role="status" aria-live="polite">{message}</p>
  {/if}
</form>
