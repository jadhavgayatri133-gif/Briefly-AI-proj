/* ==========================================================================
   Briefly AI – Analysis Results View (Quote Lock + Source Highlighting)
   ========================================================================== */
(function (global) {
  'use strict';

  const { escapeHtml, escapeRegExp } = global.BrieflyAPI;

  let activeFilter = 'All';

  /**
   * Safely highlight verified source quotes inside the original request text.
   * Escapes all HTML before applying <mark> style spans to prevent XSS.
   */
  function buildHighlightedSource(originalText, analysis) {
    const raw = String(originalText || '');
    const spans = [];

    const collect = (items, cls) => {
      for (const item of items || []) {
        if (item.sourceType !== 'Original Request' || !item.sourceQuote || !item.quoteVerified) continue;
        const quote = item.sourceQuote.trim();
        if (quote.length < 3) continue;
        const regex = new RegExp(escapeRegExp(quote), 'i');
        const match = raw.match(regex);
        if (match && match.index !== undefined) {
          spans.push({
            start: match.index,
            end: match.index + match[0].length,
            cls
          });
        }
      }
    };

    collect(analysis.excludedRequirements, 'hl-excluded');
    collect(analysis.unclearRequirements, 'hl-unclear');
    collect(analysis.confirmedRequirements, 'hl-confirmed');

    if (spans.length === 0) {
      return escapeHtml(raw);
    }

    // Sort by start, prefer excluded/unclear priority if overlapping
    const priority = { 'hl-excluded': 0, 'hl-unclear': 1, 'hl-confirmed': 2 };
    spans.sort((a, b) => a.start - b.start || priority[a.cls] - priority[b.cls]);

    const merged = [];
    for (const s of spans) {
      const last = merged[merged.length - 1];
      if (!last || s.start >= last.end) {
        merged.push({ ...s });
      }
    }

    let html = '';
    let cursor = 0;
    for (const s of merged) {
      html += escapeHtml(raw.slice(cursor, s.start));
      html += `<span class="${s.cls}">${escapeHtml(raw.slice(s.start, s.end))}</span>`;
      cursor = s.end;
    }
    html += escapeHtml(raw.slice(cursor));
    return html;
  }

  function renderRequirementCard(item) {
    const cls = String(item.classification || 'Unclear').toLowerCase();
    const lockBadge = item.quoteVerified
      ? '<span class="badge badge-confirmed">Quote Lock Verified</span>'
      : item.classification === 'Missing'
        ? '<span class="badge badge-missing">Not Provided</span>'
        : '<span class="badge badge-unclear">Needs Verification</span>';

    const sourceBadge =
      item.sourceType === 'Client Answer'
        ? '<span class="badge badge-violet">Source: Client Answer</span>'
        : `<span class="badge badge-indigo">Source: ${escapeHtml(item.sourceType || 'Original Request')}</span>`;

    return `
      <div class="req-card ${escapeHtml(cls)}">
        <div class="req-top">
          <span class="req-topic">${escapeHtml(item.topic)}</span>
          <div style="display:flex; flex-wrap:wrap; gap:6px;">
            <span class="badge badge-${escapeHtml(cls)}">${escapeHtml(item.classification)}</span>
            ${lockBadge}
          </div>
        </div>
        <p class="req-info">${escapeHtml(item.extractedInfo)}</p>
        ${
          item.sourceQuote
            ? `<div class="req-quote">"${escapeHtml(item.sourceQuote)}"</div>`
            : ''
        }
        <div class="req-meta">
          ${sourceBadge}
          <span>${escapeHtml(item.reason || item.verificationNote || '')}</span>
        </div>
      </div>
    `;
  }

  function renderResults(container, state, callbacks) {
    const analysis = state.currentAnalysis;

    if (!analysis) {
      container.innerHTML = `
        <div class="card empty-state">
          <h3>No Analysis Yet</h3>
          <p>Paste a client project request in the Request Analyzer to see Confirmed, Unclear, Missing, and Excluded requirements.</p>
          <button type="button" class="btn btn-primary" id="btn-go-analyze">Open Request Analyzer</button>
        </div>
      `;
      container.querySelector('#btn-go-analyze').addEventListener('click', () => {
        callbacks.onNavigate('analyzer');
      });
      return;
    }

    const confirmed = analysis.confirmedRequirements || [];
    const unclear = analysis.unclearRequirements || [];
    const missing = analysis.missingRequirements || [];
    const excluded = analysis.excludedRequirements || [];
    const contradictions = analysis.contradictions || [];

    const allItems = [...confirmed, ...unclear, ...missing, ...excluded];
    const filteredItems =
      activeFilter === 'All'
        ? allItems
        : allItems.filter((i) => i.classification === activeFilter);

    const aiReview = state.aiReviewResult;

    container.innerHTML = `
      <div class="card">
        <div class="card-header">
          <div>
            <h2 class="card-title">Analysis Results &amp; Quote Lock</h2>
            <p class="card-subtitle">
              ${state.activeProjectId ? 'Saved project brief (v' + escapeHtml(analysis.analysisVersion || 1) + ') • Original request stays immutable.' : 'Unsaved draft analysis — save to MongoDB to enable the persistent Client Answer Loop.'}
            </p>
          </div>
          <div style="display:flex; flex-wrap:wrap; gap:8px;">
          <button type="button" class="btn btn-secondary btn-sm" id="btn-export-pdf">
  Export PDF
</button>
            <button type="button" class="btn btn-violet btn-sm" id="btn-run-ai-review">
              Run Gemini AI Second Reader
            </button>
            <button type="button" class="btn btn-primary btn-sm" id="btn-save-from-results">

              ${state.activeProjectId ? 'Open Brief Editor' : 'Save Project'}
            </button>
          </div>

        </div>

        </div>

        ${
          state.activeProjectId
            ? `
          <div class="card" style="margin-top:20px;">
            <h3>AI Project Assistant</h3>
            <textarea
  id="project-assistant-question"
  class="form-control"
  rows="5"
  maxlength="500"
  placeholder="Ask anything about your project..."
  style="width:100%; min-height:130px; box-sizing:border-box; resize:vertical; display:block; margin-bottom:12px; padding:14px;"
></textarea>
            <button
            style="display:block;"
              type="button"
              class="btn btn-violet btn-sm"
              id="btn-project-assistant"
            >
              Ask AI Project Assistant
            </button>
            <div id="project-assistant-output"></div>
          </div>
          `
            : ''
        }
        ${
          state.activeProjectId
            ? `
          <div class="card" id="collaboration-panel" style="margin-top:20px;">
            <h3>Shared Project Review</h3>
            <p class="text-muted">
              Collaborate with your team and get client approval before development.
            </p>

            <div id="collaboration-status" class="text-muted">
              Loading collaboration details...
            </div>

            <div style="margin-top:18px;">
              <h4>Team Members</h4>
              <form id="collaborator-form">
                <input
                  id="collaborator-email"
                  type="email"
                  class="form-control"
                  placeholder="Registered team member email"
                   style="width:100%; min-height:46px; box-sizing:border-box; display:block,font-size:15px;"
                  required
                />
                <button type="submit" class="btn btn-primary btn-sm" style="margin-top:10px;">
                  Add Team Member
                </button>
              </form>
              <div id="collaborators-list"></div>
            </div>

            <hr />

            <div style="margin-top:18px;">
              <h4>Comments & Suggestions</h4>
              <form id="review-comment-form">
               <textarea
  id="review-comment"
  class="form-control"
  rows="4"
  maxlength="2000"
  placeholder="Write a comment or suggest a correction..."
  style="width:100%; min-height:120px; box-sizing:border-box; display:block; resize:vertical,font-size:15px;"
  required
></textarea>

                <select id="review-comment-type" class="form-control" style="margin-top:10px;">
                  <option value="comment">Comment</option>
                  <option value="suggestion">Suggestion</option>
                </select>

                <button type="submit" class="btn btn-primary btn-sm" style="margin-top:10px;">
                  Submit Review
                </button>
              </form>
              <div id="review-comments-list"></div>
            </div>

            <hr />

            <div style="margin-top:18px;">
              <h4>Client Approval</h4>
              <input
                id="client-review-email"
                type="email"
                class="form-control"
                placeholder="Client email"
                style="width:100%; min-height:46px; box-sizing:border-box; display:block,font-size:15px;"
                required
              />
              <button type="button" id="btn-create-client-link" class="btn btn-violet btn-sm" style="margin-top:10px;">
                Generate Approval Link
              </button>
              <div id="client-review-link-output"></div>
            </div>
          </div>
          `
            : ''
        }
        ${
          contradictions.length > 0
            ? `
          <div class="alert alert-danger">
            <div>
              <strong>${contradictions.length} Contradiction Warning${contradictions.length > 1 ? 's' : ''} Detected:</strong>
              <ul style="margin:6px 0 0; padding-left:18px;">
                ${contradictions.map((c) => `<li><strong>${escapeHtml(c.topic)}:</strong> ${escapeHtml(c.message)}</li>`).join('')}
              </ul>
            </div>
          </div>`
            : ''
        }

        <div style="margin-bottom:10px; display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:8px;">
          <strong style="font-size:0.9rem;">Original Client Request (Highlighted)</strong>
          <div style="display:flex; flex-wrap:wrap; gap:10px; font-size:0.78rem; color:var(--text-secondary);">
            <span><span class="hl-confirmed">Confirmed</span></span>
            <span><span class="hl-unclear">Unclear</span></span>
            <span><span class="hl-excluded">Excluded</span></span>
          </div>
        </div>
        <div class="source-box">${buildHighlightedSource(analysis.originalRequest, analysis)}</div>
      </div>

      <div class="card">
        <div class="filter-bar" role="tablist" aria-label="Filter requirements">
          <button type="button" class="filter-pill ${activeFilter === 'All' ? 'active' : ''}" data-filter="All">All (${allItems.length})</button>
          <button type="button" class="filter-pill ${activeFilter === 'Confirmed' ? 'active' : ''}" data-filter="Confirmed">Confirmed (${confirmed.length})</button>
          <button type="button" class="filter-pill ${activeFilter === 'Unclear' ? 'active' : ''}" data-filter="Unclear">Unclear (${unclear.length})</button>
          <button type="button" class="filter-pill ${activeFilter === 'Missing' ? 'active' : ''}" data-filter="Missing">Missing (${missing.length})</button>
          <button type="button" class="filter-pill ${activeFilter === 'Excluded' ? 'active' : ''}" data-filter="Excluded">Excluded (${excluded.length})</button>
        </div>

        <div class="req-list">
          ${
            filteredItems.length > 0
              ? filteredItems.map(renderRequirementCard).join('')
              : '<p class="field-hint">No requirements match this filter.</p>'
          }
        </div>
      </div>

      ${
        aiReview
          ? `
        <div class="card">
          <div class="card-header">
            <div>
              <h3 class="card-title">Gemini AI Second Reader Results</h3>
              <p class="card-subtitle">${escapeHtml(aiReview.message || '')}</p>
            </div>
            <span class="badge ${aiReview.usedFallback ? 'badge-unclear' : 'badge-violet'}">
              ${aiReview.usedFallback ? 'Rule-Based Fallback Active' : 'Model: ' + escapeHtml(aiReview.model || 'Gemini')}
            </span>
          </div>
          ${
            (aiReview.verifiedSuggestions || []).length > 0
              ? `
            <h4 style="margin:0 0 8px; font-size:0.9rem;">Quote-Verified / Missing Suggestions (For Human Review)</h4>
            <div class="req-list" style="margin-bottom:14px;">
              ${aiReview.verifiedSuggestions
                .map(
                  (s) => `
                <div class="req-card unclear">
                  <div class="req-top">
                    <span class="req-topic">${escapeHtml(s.topic)}</span>
                    <span class="badge badge-violet">Gemini AI • Human Review</span>
                  </div>
                  <p class="req-info">${escapeHtml(s.extractedInfo)}</p>
                  ${s.sourceQuote ? `<div class="req-quote">"${escapeHtml(s.sourceQuote)}"</div>` : ''}
                  <div class="req-meta">${escapeHtml(s.reason || '')}</div>
                </div>`
                )
                .join('')}
            </div>`
              : ''
          }
          ${
            (aiReview.rejectedSuggestions || []).length > 0
              ? `
            <div class="alert alert-warning" style="margin-bottom:0;">
              <div>
                <strong>${aiReview.rejectedSuggestions.length} AI suggestion(s) rejected by Quote Lock</strong>
                <div style="font-size:0.84rem; margin-top:4px;">These suggestions did not match an exact verbatim quote in your source text and were prevented from becoming Confirmed requirements.</div>
              </div>
            </div>`
              : ''
          }
        </div>`
          : ''
      }
      ${
        state.activeProjectId
          ? `
        <div class="card" id="version-history-panel" style="margin-top:20px;">
          <h3>Project Brief Version History</h3>
          <p class="text-muted">
            Track changes, compare previous briefs, and restore an earlier version.
          </p>

          <div id="version-history-content">
            Loading version history...
          </div>
        </div>
        `
          : ''
      }
    `;
    
    // ============================================================
    // SHARED PROJECT REVIEW
    // ============================================================

    const collaborationPanel = container.querySelector('#collaboration-panel');

    if (collaborationPanel && state.activeProjectId) {
      const projectId = state.activeProjectId;
      const collaborationAPI = global.BrieflyAPI;

      const statusBox = container.querySelector('#collaboration-status');
      const membersBox = container.querySelector('#collaborators-list');
      const commentsBox = container.querySelector('#review-comments-list');

      async function loadCollaboration() {
        try {
          const [membersResult, commentsResult] = await Promise.all([
            collaborationAPI.listCollaborators(projectId),
            collaborationAPI.listReviewComments(projectId)
          ]);

          const members = membersResult.collaborators || [];
          const comments = commentsResult.comments || [];

          statusBox.textContent = 'Collaboration details loaded.';

          membersBox.innerHTML = members.length
            ? members.map(member => `
                <div class="req-card" style="margin-top:10px;">
                  <strong>${escapeHtml(member.email)}</strong>
                  <span class="badge">Reviewer</span>
                  <button
                    type="button"
                    class="btn btn-danger btn-sm"
                    data-remove-member="${escapeHtml(member.userId)}"
                    style="margin-left:8px;"
                  >Remove</button>
                </div>
              `).join('')
            : '<p class="text-muted">No team members added yet.</p>';

          commentsBox.innerHTML = comments.length
            ? comments.map(comment => `
                <div class="req-card" style="margin-top:10px;">
                  <strong>${escapeHtml(comment.authorName)}</strong>
                  <span class="badge">${escapeHtml(comment.type)}</span>
                  <span class="badge">${escapeHtml(comment.status)}</span>
                  <p>${escapeHtml(comment.comment)}</p>
                  ${
                    comment.status === 'open'
                      ? `
                        <button type="button" class="btn btn-primary btn-sm"
                          data-comment-status="${escapeHtml(comment._id)}"
                          data-status="accepted">Accept</button>
                        <button type="button" class="btn btn-danger btn-sm"
                          data-comment-status="${escapeHtml(comment._id)}"
                          data-status="rejected">Reject</button>
                      `
                      : ''
                  }
                </div>
              `).join('')
            : '<p class="text-muted">No reviews yet.</p>';

        } catch (error) {
          statusBox.textContent = error.message || 'Unable to load collaboration details.';
        }
      }

      const memberForm = container.querySelector('#collaborator-form');

      memberForm.addEventListener('submit', async (event) => {
        event.preventDefault();

        const emailInput = container.querySelector('#collaborator-email');
        const email = emailInput.value.trim();

        try {
          await collaborationAPI.addCollaborator(projectId, { email });
          emailInput.value = '';
          showCollaborationMessage('Team member added.');
          await loadCollaboration();
        } catch (error) {
          showCollaborationMessage(error.message || 'Unable to add team member.', true);
        }
      });

      membersBox.addEventListener('click', async (event) => {
        const button = event.target.closest('[data-remove-member]');
        if (!button) return;

        try {
          await collaborationAPI.removeCollaborator(
            projectId,
            button.dataset.removeMember
          );
          await loadCollaboration();
        } catch (error) {
          showCollaborationMessage(error.message || 'Unable to remove member.', true);
        }
      });

      const commentForm = container.querySelector('#review-comment-form');

      commentForm.addEventListener('submit', async (event) => {
        event.preventDefault();

        const commentInput = container.querySelector('#review-comment');
        const typeInput = container.querySelector('#review-comment-type');

        try {
          await collaborationAPI.addReviewComment(projectId, {
            comment: commentInput.value.trim(),
            type: typeInput.value
          });

          commentInput.value = '';
          showCollaborationMessage('Review submitted.');
          await loadCollaboration();
        } catch (error) {
          showCollaborationMessage(error.message || 'Unable to submit review.', true);
        }
      });

      commentsBox.addEventListener('click', async (event) => {
        const button = event.target.closest('[data-comment-status]');
        if (!button) return;

        try {
          await collaborationAPI.updateReviewComment(
            projectId,
            button.dataset.commentStatus,
            { status: button.dataset.status }
          );
          await loadCollaboration();
        } catch (error) {
          showCollaborationMessage(error.message || 'Unable to update review.', true);
        }
      });

      const clientLinkButton = container.querySelector('#btn-create-client-link');

      clientLinkButton.addEventListener('click', async () => {
        const email = container.querySelector('#client-review-email').value.trim();
        const output = container.querySelector('#client-review-link-output');

        if (!email) {
          output.textContent = 'Please enter the client email.';
          return;
        }

        try {
          const result = await collaborationAPI.createClientReviewLink(
            projectId,
            { email }
          );

          const url = result.reviewUrl;

          output.innerHTML = `
            <p>Approval link generated. Valid for 7 days.</p>
            <input class="form-control" readonly value="${escapeHtml(url)}" />
            <button type="button" id="btn-copy-client-link"
              class="btn btn-primary btn-sm">Copy Link</button>
          `;

          output.querySelector('#btn-copy-client-link').addEventListener('click', () => {
            collaborationAPI.copyText(url);
            showCollaborationMessage('Approval link copied.');
          });

        } catch (error) {
          output.textContent = error.message || 'Unable to generate approval link.';
        }
      });

      function showCollaborationMessage(message, isError = false) {
        if (global.BrieflyAPI.showToast) {
          global.BrieflyAPI.showToast(message, isError ? 'error' : 'success');
        }
      }

      loadCollaboration();
    }
    container.querySelectorAll('[data-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeFilter = btn.getAttribute('data-filter');
        renderResults(container, state, callbacks);
      });
    });

    container.querySelector('#btn-save-from-results').addEventListener('click', () => {
      if (state.activeProjectId) {
        callbacks.onNavigate('editor');
      } else {
        callbacks.onOpenSaveModal();
      }
    });
const exportBtn = container.querySelector('#btn-export-pdf');

if (exportBtn) {
  exportBtn.addEventListener('click', () => {
    window.print();
  });
}

    const aiBtn = container.querySelector('#btn-run-ai-review');

    aiBtn.addEventListener('click', async () => {
      aiBtn.disabled = true;
      aiBtn.innerHTML = '<span class="spinner"></span> Reviewing...';
      try {
        await callbacks.onRunAiReview();
      } finally {
        aiBtn.disabled = false;
        aiBtn.textContent = 'Run Gemini AI Second Reader';
      }
    });

    const assistantBtn = container.querySelector('#btn-project-assistant');

    if (assistantBtn) {
      const versionHistoryContent = container.querySelector(
  '#version-history-content'
);

if (versionHistoryContent && callbacks.onLoadVersions) {
  async function loadVersionHistory() {
    versionHistoryContent.textContent = 'Loading version history...';

    const versions = await callbacks.onLoadVersions();

    if (!versions || versions.length === 0) {
      versionHistoryContent.innerHTML = `
        <p class="text-muted">
          No versions available yet. A new version is created whenever
          the saved project brief or client answers are updated.
        </p>
      `;
      return;
    }

    const sortedVersions = [...versions].sort(
      (a, b) => b.versionNumber - a.versionNumber
    );

    const options = sortedVersions.map((version) => `
      <option value="${version.versionNumber}">
        Version ${version.versionNumber}
      </option>
    `).join('');

    versionHistoryContent.innerHTML = `
      <div style="display:flex; flex-wrap:wrap; gap:12px; margin-bottom:18px;">
        <div style="flex:1; min-width:140px;">
          <label for="version-from">Compare from</label>
          <select id="version-from" class="form-control">
            ${options}
          </select>
        </div>

        <div style="flex:1; min-width:140px;">
          <label for="version-to">Compare with</label>
          <select id="version-to" class="form-control">
            ${options}
          </select>
        </div>
      </div>

      <button type="button" class="btn btn-primary btn-sm"
        id="btn-compare-versions"
        ${sortedVersions.length < 2 ? 'disabled' : ''}>
        Compare Versions
      </button>

      <div id="version-comparison-output" style="margin-top:18px;"></div>

      <hr />

      <h4>Saved Versions</h4>

      <div id="version-list">
        ${sortedVersions.map((version, index) => `
          <div class="req-card" style="margin-top:10px;">
            <div style="display:flex; justify-content:space-between; gap:10px; flex-wrap:wrap;">
              <strong>
                Version ${escapeHtml(version.versionNumber)}
                ${index === 0 ? '(Latest)' : ''}
              </strong>

              <span class="text-muted">
                ${escapeHtml(
                  version.createdAt
                    ? new Date(version.createdAt).toLocaleString()
                    : ''
                )}
              </span>
            </div>

            <p style="margin:8px 0;">
              ${escapeHtml(version.reason || 'Project Updated')}
            </p>

            ${index !== 0 ? `
              <button type="button"
                class="btn btn-secondary btn-sm"
                data-restore-version="${escapeHtml(version.versionNumber)}">
                Restore This Version
              </button>
            ` : ''}
          </div>
        `).join('')}
      </div>
    `;

    const fromSelect = versionHistoryContent.querySelector('#version-from');
    const toSelect = versionHistoryContent.querySelector('#version-to');

    if (sortedVersions.length > 1) {
      fromSelect.value = String(
        sortedVersions[sortedVersions.length - 1].versionNumber
      );

      toSelect.value = String(sortedVersions[0].versionNumber);
    }

    const compareButton = versionHistoryContent.querySelector(
      '#btn-compare-versions'
    );

    compareButton?.addEventListener('click', async () => {
      const from = fromSelect.value;
      const to = toSelect.value;
      const output = versionHistoryContent.querySelector(
        '#version-comparison-output'
      );

      if (from === to) {
        output.textContent = 'Please select two different versions.';
        return;
      }

      compareButton.disabled = true;
      compareButton.textContent = 'Comparing...';

      try {
        const comparison = await callbacks.onCompareVersions(from, to);

        if (!comparison) {
          output.textContent = 'Could not compare these versions.';
          return;
        }

        const renderItems = (items, type) => {
          if (!items || !items.length) {
            return `<p class="text-muted">No ${type.toLowerCase()} requirements.</p>`;
          }

          return items.map((item) => `
            <div class="req-card" style="margin-top:8px;">
              <strong>${escapeHtml(item.topic || item.extractedInfo || item.id || 'Requirement')}</strong>
              <p>${escapeHtml(item.extractedInfo || '')}</p>
              <small>${escapeHtml(item.category || '')}</small>
            </div>
          `).join('');
        };

        const modifiedItems = (comparison.requirements.modified || [])
          .map((item) => `
            <div class="req-card" style="margin-top:8px;">
              <strong>Modified Requirement</strong>
              <p><strong>Before:</strong>
                ${escapeHtml(item.before.extractedInfo || item.before.topic || '')}
              </p>
              <p><strong>After:</strong>
                ${escapeHtml(item.after.extractedInfo || item.after.topic || '')}
              </p>
            </div>
          `).join('');

        const briefChanges = (comparison.briefChanges || [])
          .map((change) => `
            <div class="req-card" style="margin-top:8px;">
              <strong>${escapeHtml(change.field)}</strong>
              <p><strong>Before:</strong> ${escapeHtml(change.before || '—')}</p>
              <p><strong>After:</strong> ${escapeHtml(change.after || '—')}</p>
            </div>
          `).join('');

        output.innerHTML = `
          <h4>Comparison: v${escapeHtml(comparison.fromVersion)}
            → v${escapeHtml(comparison.toVersion)}</h4>

          <h4>Added (${comparison.requirements.added.length})</h4>
          ${renderItems(comparison.requirements.added, 'Added')}

          <h4>Removed (${comparison.requirements.removed.length})</h4>
          ${renderItems(comparison.requirements.removed, 'Removed')}

          <h4>Modified (${comparison.requirements.modified.length})</h4>
          ${modifiedItems || '<p class="text-muted">No modified requirements.</p>'}

          <h4>Brief Field Changes (${comparison.briefChanges.length})</h4>
          ${briefChanges || '<p class="text-muted">No brief field changes.</p>'}
        `;
      } catch (error) {
        output.textContent = error.message || 'Comparison failed.';
      } finally {
        compareButton.disabled = false;
        compareButton.textContent = 'Compare Versions';
      }
    });

    versionHistoryContent.addEventListener('click', async (event) => {
      const restoreButton = event.target.closest('[data-restore-version]');

      if (!restoreButton) return;

      const versionNumber = restoreButton.getAttribute('data-restore-version');

      restoreButton.disabled = true;
      restoreButton.textContent = 'Restoring...';

      try {
        await callbacks.onRestoreVersion(versionNumber);
      } finally {
        restoreButton.disabled = false;
        restoreButton.textContent = 'Restore This Version';
      }
    });
  }

  loadVersionHistory();
}
      assistantBtn.addEventListener('click', async () => {
        const questionInput = container.querySelector('#project-assistant-question');
        const output = container.querySelector('#project-assistant-output');

        assistantBtn.disabled = true;
        assistantBtn.textContent = 'Thinking...';

        try {
          const question = questionInput?.value?.trim() || '';
          await callbacks.onProjectAssistant(question);
        } catch (error) {
          if (output) {
            output.textContent = error.message || 'Assistant is unavailable.';
          }
        } finally {
          assistantBtn.disabled = false;
          assistantBtn.textContent = 'Ask AI Project Assistant';
        }
      });
    }
  }

  global.BrieflyResults = {
    renderResults
  };
})(window);
