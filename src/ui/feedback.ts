export const retentionNotice = "To improve accuracy, we retain anonymized structural and outcome metrics for 30 days. No raw documents or personal data are stored in these metrics.";

export const feedbackForm = `
<details class="price-feedback">
  <summary>Need a lower price? Tell us what's fair.</summary>
  <form method="post" action="/api/price-feedback">
    <label>Email<input name="email" type="email" required maxlength="254" autocomplete="email" pattern=".+@.+[.].+"></label>
    <label>What would you pay, or what was missing? (optional)<textarea name="note" maxlength="1000" rows="3"></textarea></label>
    <button class="btn btn-secondary" type="submit">Send feedback</button>
    <span role="status"></span>
  </form>
</details>`;

export const feedbackScript = `
<script>
  document.querySelectorAll(".price-feedback form").forEach(form => {
    form.addEventListener("submit", async event => {
      event.preventDefault();
      const button = form.querySelector("button");
      const status = form.querySelector("[role=status]");
      if (button.disabled) return;
      button.disabled = true;
      status.textContent = "Sending…";
      try {
        const response = await fetch(form.action, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(Object.fromEntries(new FormData(form)))
        });
        if (!response.ok || (await response.json()).ok !== true) throw new Error();
        status.textContent = "Thanks for your feedback.";
        form.reset();
      } catch {
        status.textContent = "We couldn't confirm delivery. Check your email address and try again.";
      } finally {
        button.disabled = false;
      }
    });
  });
</script>`;
