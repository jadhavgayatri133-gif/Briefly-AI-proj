
(function () {
  'use strict';

  const params = new URLSearchParams(window.location.search);
  const token = params.get('clientReview');

  if (!token) return;

  const API = window.BrieflyAPI;

  function escapeHtml(value) {
    return String(value ?? '').replace(/[&<>"']/g, char => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    })[char]);
  }

  const page = document.createElement('div');
  page.id = 'public-client-review';
  page.style.cssText = [
    'position:fixed',
    'inset:0',
    'z-index:99999',
    'overflow-y:auto',
    'background:#f5f7fb',
    'padding:32px 16px',
    'font-family:Arial,sans-serif'
  ].join(';');

  page.innerHTML = `
    <div style="max-width:850px;margin:30px auto;background:white;padding:30px;border-radius:14px;box-shadow:0 8px 30px rgba(0,0,0,.08);">
      <h1 style="margin-top:0;">Briefly AI — Client Review</h1>
      <p style="color:#64748b;">Review the project brief and approve it or request changes.</p>
      <div id="public-review-content">Loading project brief...</div>
      <div id="public-review-actions" class="hidden" style="margin-top:24px;">
        <label for="client-review-feedback" style="display:block;font-weight:600;margin-bottom:8px;">Feedback / requested changes</label>
        <textarea id="client-review-feedback" rows="4" maxlength="2000"
          style="width:100%;box-sizing:border-box;padding:12px;border:1px solid #cbd5e1;border-radius:8px;"
          placeholder="Mention any changes needed (required only when requesting changes)..."></textarea>
        <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:16px;">
          <button id="client-approve-btn" type="button"
            style="background:#16a34a;color:white;border:0;padding:11px 18px;border-radius:8px;cursor:pointer;">
            Approve Brief
          </button>
          <button id="client-changes-btn" type="button"
            style="background:#475569;color:white;border:0;padding:11px 18px;border-radius:8px;cursor:pointer;">
            Request Changes
          </button>
        </div>
      </div>
      <div id="public-review-message" role="status" style="margin-top:18px;"></div>
    </div>
  `;

  document.body.appendChild(page);

  const content = page.querySelector('#public-review-content');
  const actions = page.querySelector('#public-review-actions');
  const message = page.querySelector('#public-review-message');

  function showMessage(text, isError = false) {
    message.textContent = text;
    message.style.color = isError ? '#dc2626' : '#15803d';
  }

  function formatBrief(brief) {
    if (typeof brief === 'string') return brief;
    if (brief === null || brief === undefined) return 'No brief content is available.';
    return JSON.stringify(brief, null, 2);
  }

  async function submitDecision(decision) {
    const feedback = page.querySelector('#client-review-feedback').value.trim();

    if (decision === 'changes_requested' && !feedback) {
      showMessage('Please describe the changes you are requesting.', true);
      return;
    }

    const buttons = page.querySelectorAll('button');
    buttons.forEach(button => button.disabled = true);

    try {
      const result = await API.submitClientDecision(token, {
        decision,
        feedback
      });

      actions.classList.add('hidden');
      showMessage(result.message || (
        decision === 'approved'
          ? 'Thank you! The project brief has been approved.'
          : 'Your change requests have been submitted.'
      ));
    } catch (error) {
      showMessage(error.message || 'Unable to submit your decision. The link may have expired.', true);
      buttons.forEach(button => button.disabled = false);
    }
  }

  page.querySelector('#client-approve-btn').addEventListener('click', () => {
    submitDecision('approved');
  });

  page.querySelector('#client-changes-btn').addEventListener('click', () => {
    submitDecision('changes_requested');
  });

  async function loadReview() {
    try {
      const result = await API.getPublicClientReview(token);
      const review = result.review || {};
      const brief = formatBrief(review.brief);

      content.innerHTML = `
        <h2 style="margin-bottom:8px;">${escapeHtml(review.projectTitle || 'Project Brief')}</h2>
        <div style="white-space:pre-wrap;overflow-wrap:anywhere;background:#f8fafc;padding:20px;border-radius:10px;border:1px solid #e2e8f0;line-height:1.6;">${escapeHtml(brief)}</div>
      `;

      actions.classList.remove('hidden');
    } catch (error) {
      content.textContent = 'This review link is invalid, expired, or has already been used.';
      showMessage(error.message || 'Unable to load the project review.', true);
    }
  }

  if (!API || !API.getPublicClientReview || !API.submitClientDecision) {
    content.textContent = 'The review page could not connect to Briefly AI. Please refresh and try again.';
    return;
  }

  loadReview();
})();
