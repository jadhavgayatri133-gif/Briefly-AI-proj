/* ==========================================================================
   Briefly AI – Main Application Controller & Views
   Landing, Dashboard, Analyzer, Results, Readiness, Auth & Consent
   ========================================================================== */

(function (global) {
  'use strict';

  const API = global.BrieflyAPI;
  const { escapeHtml, showToast, formatDate } = API;
  const t = (key) => (global.BrieflyI18n ? global.BrieflyI18n.t(key) : key);

  const state = {
    user: API.getStoredUser(),
    token: API.getToken(),
    health: null,
    activeView: 'dashboard',
    authMode: 'login',
    projects: [],
    dashboardStats: null,
    analytics: null,
    activeProjectId: null,
    activeAnswers: [],
    currentAnalysis: null,
    aiReviewResult: null,
    draftRequestText: '',
    dashboardSearch: '',
    dashboardStatusFilter: 'all',
    isLoadingDashboard: false,
    editorDirty: false
  };

  const VIEW_TITLES = {
    dashboard: 'Dashboard',
    analyzer: 'Request Analyzer',
    results: 'Analysis Results',
    editor: 'Project Brief Editor',
    questions: 'Client Questions & Answer Loop',
    readiness: 'Readiness Dashboard'
  };

  // DOM references
  const landingPage = document.getElementById('landing-page');
  const appShell = document.getElementById('app-shell');
  const sidebar = document.getElementById('sidebar');
  const sidebarOverlay = document.getElementById('sidebar-overlay');
  const topbarTitle = document.getElementById('topbar-title');
  const authModal = document.getElementById('auth-modal');
  const consentModal = document.getElementById('consent-modal');
  // ========================================================================
  // Dark Mode - Round 3
  // ========================================================================

  const THEME_KEY = 'briefly_ai_theme';

  function applyTheme(theme) {
    const selectedTheme = theme === 'dark' ? 'dark' : 'light';

    document.documentElement.setAttribute('data-theme', selectedTheme);

    const toggleButton = document.getElementById('btn-theme-toggle');
    const toggleLabel = document.getElementById('theme-toggle-label');
    const toggleIcon = document.querySelector('.theme-toggle-icon');

    if (toggleButton) {
      toggleButton.setAttribute(
        'aria-pressed',
        String(selectedTheme === 'dark')
      );
    }

    if (toggleLabel) {
      toggleLabel.textContent = selectedTheme === 'dark'
        ? t('switchToLight')
        : t('switchToDark');
    }

    if (toggleIcon) {
      toggleIcon.textContent = selectedTheme === 'dark' ? '☀' : '☾';
    }
  }

  function initializeTheme() {
    let savedTheme = 'light';

    try {
      savedTheme = localStorage.getItem(THEME_KEY) || 'light';
    } catch (error) {
      console.warn('Theme preference could not be loaded.');
    }

    applyTheme(savedTheme);
  }

  function toggleTheme() {
    const currentTheme =
      document.documentElement.getAttribute('data-theme') || 'light';

    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';

    applyTheme(newTheme);

    try {
      localStorage.setItem(THEME_KEY, newTheme);
    } catch (error) {
      console.warn('Theme preference could not be saved.');
    }
  }

  // ========================================================================
  // Navigation
  // ========================================================================

  function showWorkspace(viewName = 'dashboard') {
    landingPage.classList.add('hidden');
    appShell.classList.remove('hidden');

    navigate(viewName);
    renderSidebarUser();

    if (state.token) {
      loadDashboardData();
    }
  }

  function showLanding() {
    appShell.classList.add('hidden');
    landingPage.classList.remove('hidden');

    sidebar.classList.remove('open');
    sidebarOverlay.classList.add('hidden');

    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  }

  function navigate(viewName) {
    if (state.activeView === 'editor' && viewName !== 'editor' && state.editorDirty) {
      if (!window.confirm(t('unsavedLeaveConfirm'))) {
        return;
      }
      state.editorDirty = false;
    }

    state.activeView = viewName;

    topbarTitle.textContent =
      t(viewName) || VIEW_TITLES[viewName] || 'Briefly AI';

    document.querySelectorAll('.nav-item').forEach((btn) => {
      btn.classList.toggle(
        'active',
        btn.getAttribute('data-view') === viewName
      );
    });

    Object.keys(VIEW_TITLES).forEach((view) => {
      const element = document.getElementById(`view-${view}`);

      if (element) {
        element.classList.toggle('hidden', view !== viewName);
      }
    });

    sidebar.classList.remove('open');
    sidebarOverlay.classList.add('hidden');

    updateNavCounts();
    renderActiveView();
  }

  function updateNavCounts() {
    const analysis = state.currentAnalysis;

    const resultsCount = analysis
      ? (analysis.confirmedRequirements?.length || 0) +
      (analysis.unclearRequirements?.length || 0) +
      (analysis.missingRequirements?.length || 0) +
      (analysis.excludedRequirements?.length || 0)
      : 0;

    const questionCount = analysis?.questions?.length || 0;

    document.getElementById('nav-count-results').textContent =
      resultsCount;

    document.getElementById('nav-count-questions').textContent =
      questionCount;
  }

  // ========================================================================
  // Start New Analysis
  // ========================================================================

  function startNewAnalysis() {
    state.activeProjectId = null;
    state.activeAnswers = [];
    state.currentAnalysis = null;
    state.aiReviewResult = null;
    state.draftRequestText = '';

    showWorkspace('analyzer');
  }

  // Open analyzer with example request
  function startExampleAnalysis() {
    state.activeProjectId = null;
    state.activeAnswers = [];
    state.currentAnalysis = null;
    state.aiReviewResult = null;

    const examples = global.BrieflyAnalyzer?.EXAMPLES || [];

    if (!examples.length) {
      showToast(
        'Example request is currently unavailable.',
        'error'
      );
      return;
    }

    state.draftRequestText = examples[1]?.text || examples[0].text;

    showWorkspace('analyzer');
  }

  // ========================================================================
  // Open Saved Project
  // ========================================================================

  async function openProject(projectId) {
    try {
      showToast('Loading saved project...', 'info');

      const result = await API.getProject(projectId);

      if (!result.project) {
        throw new Error('Saved project could not be loaded.');
      }

      state.activeProjectId = projectId;
      state.activeAnswers = Array.isArray(result.answers)
        ? result.answers
        : [];

      state.currentAnalysis = result.history?.[0] || null;
      state.aiReviewResult = null;

      if (!state.currentAnalysis) {
        showToast('No analysis history found for this project.', 'warning');
        return;
      }

      state.draftRequestText =
        state.currentAnalysis.originalRequest || '';

      navigate('results');
      showToast('Project opened successfully.', 'success');

    } catch (err) {
      if (err.status === 401) {
        handleLogout();
      } else {
        showToast(err.message || 'Could not open project.', 'error');
      }
    }
  }

  // ========================================================================
  // Sidebar
  // ========================================================================

  function renderSidebarUser() {
    const area = document.getElementById('sidebar-user-area');

    if (state.token && state.user) {
      area.innerHTML = `
        <div class="user-chip">
          <div class="user-info">
            <div class="user-name">
              ${escapeHtml(state.user.name || 'User')}
            </div>
            <div class="user-email">
              ${escapeHtml(state.user.email || '')}
            </div>
          </div>

          <button type="button"
            class="btn btn-ghost btn-sm"
            id="btn-logout">
            ${escapeHtml(t('signOut'))}
          </button>
        </div>
      `;

      area.querySelector('#btn-logout')
        .addEventListener('click', handleLogout);

    } else {
      area.innerHTML = `
        <div style="display:flex; flex-direction:column; gap:8px;">
          <span class="field-hint" style="margin:0;">
            ${escapeHtml(t('guestMode'))}
          </span>

          <button type="button"
            class="btn btn-secondary btn-sm"
            id="btn-sidebar-signin">
            ${escapeHtml(t('signInCreate'))}
          </button>
        </div>
      `;

      area.querySelector('#btn-sidebar-signin')
        .addEventListener('click', () => openAuthModal('login'));
    }
  }

  // ========================================================================
  // Active View Renderer
  // ========================================================================

  function renderActiveView() {
    const callbacks = {
      onLoadVersions: handleLoadVersions,
      onCompareVersions: handleCompareVersions,
      onRestoreVersion: handleRestoreVersion,
      onNavigate: navigate,
      onAnalyze: handleAnalyze,
      onOpenSaveModal: openConsentModal,
      onRunAiReview: handleAiReview,
      onProjectAssistant: handleProjectAssistant,
      onUpdateBrief: handleUpdateBrief,
      onDeleteProject: handleDeleteProject,
      onSaveQuestions: handleSaveQuestions,
      onAddAnswer: handleAddAnswer,
      onUpdateAnswer: handleUpdateAnswer,
      onDeleteAnswer: handleDeleteAnswer,
      onLoadVersions: handleLoadVersions,
      onCompareVersions: handleCompareVersions,
      onRestoreVersion: handleRestoreVersion,
      onCountsChanged: updateNavCounts
    };

    switch (state.activeView) {
      case 'dashboard':
        renderDashboard(document.getElementById('view-dashboard'));
        break;

      case 'analyzer':
        global.BrieflyAnalyzer.renderAnalyzer(
          document.getElementById('view-analyzer'),
          state,
          callbacks
        );
        break;

      case 'results':
        global.BrieflyResults.renderResults(
          document.getElementById('view-results'),
          state,
          callbacks
        );
        break;

      case 'editor':
        global.BrieflyEditor.renderEditor(
          document.getElementById('view-editor'),
          state,
          callbacks
        );
        break;

      case 'questions':
        global.BrieflyQuestions.renderQuestions(
          document.getElementById('view-questions'),
          state,
          callbacks
        );
        break;

      case 'readiness':
        renderReadiness(document.getElementById('view-readiness'));
        break;

      default:
        renderDashboard(document.getElementById('view-dashboard'));
    }
  }

  // ========================================================================
  // Dashboard
  // ========================================================================

  function renderDashboard(container) {
    const stats = state.dashboardStats || {
      totalProjects: 0,
      readyCount: 0,
      needsClarificationCount: 0,
      notReadyCount: 0,
      totalContradictions: 0
    };

    const analytics = state.analytics || {
      totalProjects: 0,
      averageReadiness: 0,
      readyCount: 0,
      needsClarificationCount: 0,
      notReadyCount: 0,
      totalConfirmed: 0,
      totalUnclear: 0,
      totalMissing: 0,
      totalExcluded: 0,
      readinessTrend: [],
      recentActivity: []
    };

    const requirementTotal =
      analytics.totalConfirmed +
      analytics.totalUnclear +
      analytics.totalMissing +
      analytics.totalExcluded;

    const requirementBars = [
      { label: t('confirmed'), value: analytics.totalConfirmed, color: '#16A34A' },
      { label: t('unclear'), value: analytics.totalUnclear, color: '#D97706' },
      { label: t('missing'), value: analytics.totalMissing, color: '#DC2626' },
      { label: t('excluded'), value: analytics.totalExcluded, color: '#64748B' }
    ];

    const analyticsMarkup = state.token ? `
  <div class="analytics-section">
    <div class="analytics-heading">
      <div>
        <h3 class="card-title">${escapeHtml(t('projectAnalytics'))}</h3>
        <p class="card-subtitle">${escapeHtml(t('analyticsSubtitle'))}</p>
      </div>
      <span class="analytics-live">${escapeHtml(t('liveData'))}</span>
    </div>

    <div class="analytics-grid">
      <div class="card analytics-card">
        <p class="card-subtitle">${escapeHtml(t('averageReadiness'))}</p>
        <div class="analytics-score">
          ${Math.round(analytics.averageReadiness)}%
        </div>
        <p class="field-hint">${escapeHtml(t('acrossProjects'))} (${analytics.totalProjects})</p>
      </div>

      <div class="card analytics-card">
        <p class="card-subtitle">${escapeHtml(t('requirementsTracked'))}</p>
        <div class="analytics-score">${requirementTotal}</div>
        <p class="field-hint">${escapeHtml(t('allSavedBriefs'))}</p>
      </div>

      <div class="card analytics-card">
        <p class="card-subtitle">${escapeHtml(t('readyProjects'))}</p>
        <div class="analytics-score">${analytics.readyCount}</div>
        <p class="field-hint">${escapeHtml(t('readyToStart'))}</p>
      </div>
    </div>

    <div class="analytics-grid analytics-details">
      <div class="card">
        <h3 class="card-title">${escapeHtml(t('requirementBreakdown'))}</h3>
        <p class="card-subtitle">${escapeHtml(t('requirementClassification'))}</p>

        ${requirementBars.map(item => {
      const width = requirementTotal
        ? (item.value / requirementTotal) * 100
        : 0;

      return `
            <div class="analytics-bar-row">
              <div class="analytics-bar-label">
                <span>${escapeHtml(item.label)}</span>
                <strong>${item.value}</strong>
              </div>
              <div class="analytics-bar-track">
                <div class="analytics-bar-fill"
                  style="width:${width}%;background:${item.color};">
                </div>
              </div>
            </div>
          `;
    }).join('')}
      </div>

      <div class="card">
        <h3 class="card-title">${escapeHtml(t('readinessDistribution'))}</h3>
        <p class="card-subtitle">${escapeHtml(t('savedProjectStatus'))}</p>

        <div class="analytics-status-row">
          <span class="badge badge-confirmed">${escapeHtml(t('ready'))}</span>
          <strong>${analytics.readyCount}</strong>
        </div>
        <div class="analytics-status-row">
          <span class="badge badge-unclear">${escapeHtml(t('needsClarification'))}</span>
          <strong>${analytics.needsClarificationCount}</strong>
        </div>
        <div class="analytics-status-row">
          <span class="badge badge-missing">${escapeHtml(t('notReady'))}</span>
          <strong>${analytics.notReadyCount}</strong>
        </div>
      </div>
    </div>

    <div class="card analytics-history">
      <h3 class="card-title">${escapeHtml(t('readinessProgress'))}</h3>
      <p class="card-subtitle">${escapeHtml(t('latestHistory'))}</p>

      ${analytics.readinessTrend.length
        ? `<div class="analytics-trend">
            ${analytics.readinessTrend.map(item => {
          const score = Math.max(0, Math.min(100, Number(item.score) || 0));
          return `
                <div class="trend-item" title="${score}% readiness">
                  <div class="trend-bar-wrap">
                    <div class="trend-bar" style="height:${score}%;"></div>
                  </div>
                  <strong>${score}%</strong>
                  <span>v${escapeHtml(item.version)}</span>
                </div>
              `;
        }).join('')}
          </div>`
        : `<div class="empty-state"><p>${escapeHtml(t('noHistory'))}</p></div>`
      }
    </div>

    <div class="card analytics-history">
      <h3 class="card-title">${escapeHtml(t('recentActivity'))}</h3>
      <p class="card-subtitle">${escapeHtml(t('latestUpdates'))}</p>

      ${analytics.recentActivity.length
        ? analytics.recentActivity.map(item => {
          const project = state.projects.find(
            p => String(p._id) === String(item.projectId)
          );

          return `
              <div class="analytics-activity">
                <div>
                  <strong>${escapeHtml(project?.projectTitle || 'Project')}</strong>
                  <p class="field-hint">${escapeHtml(item.trigger)}</p>
                </div>
                <span class="field-hint">${escapeHtml(formatDate(item.date))}</span>
              </div>
            `;
        }).join('')
        : `<div class="empty-state"><p>${escapeHtml(t('noActivity'))}</p></div>`
      }
    </div>
  </div>
` : '';

    const greeting = state.user?.name
      ? `${t('welcomeBack')}, ${escapeHtml(state.user.name)}`
      : t('welcome');

    const renderProjectRows = () => {
      if (state.isLoadingDashboard) {
        return `<div class="empty-state"><span class="spinner spinner-dark"></span><p style="margin-top:10px;">${escapeHtml(t('loadingProjects'))}</p></div>`;
      }
      if (state.projects.length === 0) {
        return `
          <div class="empty-state">
            <h3>${escapeHtml(t('noProjects'))}</h3>
            <p>${escapeHtml(t('firstRequest'))}</p>
            <button type="button" class="btn btn-primary" id="btn-dash-first">
              ${escapeHtml(t('analyzeFirst'))}
            </button>
          </div>
        `;
      }

      const query = (state.dashboardSearch || '').trim().toLowerCase();
      const statusFilter = state.dashboardStatusFilter || 'all';
      const filtered = state.projects.filter((p) => {
        const status = p.readinessStatus?.status || 'Not Ready';
        if (statusFilter !== 'all' && status !== statusFilter) return false;
        if (query) {
          const title = String(p.projectTitle || '').toLowerCase();
          const req = String(p.originalRequest || '').toLowerCase();
          if (!title.includes(query) && !req.includes(query)) return false;
        }
        return true;
      });

      if (filtered.length === 0) {
        return `<div class="empty-state"><p>${escapeHtml(t('noMatchingProjects'))}</p></div>`;
      }

      return filtered.map((p) => {
        const status = p.readinessStatus?.status || 'Not Ready';
        const score = p.readinessStatus?.score ?? 0;

        const badgeCls =
          status === 'Ready to Start'
            ? 'badge-confirmed'
            : status === 'Needs Clarification'
              ? 'badge-unclear'
              : 'badge-missing';

        return `
          <div class="project-row">
            <div style="min-width:0; flex:1;">
              <div style="font-weight:700; font-size:0.98rem;">
                ${escapeHtml(p.projectTitle)}
              </div>

              <div class="field-hint" style="margin-top:2px;">
                ${escapeHtml(t('updated'))} ${escapeHtml(formatDate(p.updatedAt))}
                • v${escapeHtml(p.analysisVersion || 1)}
                • ${escapeHtml(t('readinessLabel'))} ${score}%
              </div>
            </div>

            <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
              ${p.isOwner === false ? '<span class="badge badge-unclear">Shared Reviewer</span>' : ''}
              <span class="badge ${badgeCls}">
                ${escapeHtml(status)}
              </span>

              <button type="button"
                class="btn btn-secondary btn-sm"
                data-open-project="${escapeHtml(p._id)}">
                ${escapeHtml(t('openBrief'))}
              </button>

              ${p.isOwner === false ? '' : `
                <button type="button"
                  class="btn btn-danger btn-sm"
                  data-del-project="${escapeHtml(p._id)}">
                  ${escapeHtml(t('delete'))}
                </button>
              `}
            </div>
          </div>
        `;
      }).join('');
    };

    container.innerHTML = `
      <div class="card" style="margin-bottom:20px;">
        <div class="card-header" style="margin-bottom:0;">
          <div>
            <h2 class="card-title" style="font-size:1.3rem;">
              ${greeting}
            </h2>
            <p class="card-subtitle">
              ${escapeHtml(t('dashboardIntro'))}
            </p>
          </div>

          <button type="button"
            class="btn btn-primary"
            id="btn-dash-new">
            ${escapeHtml(t('newAnalysis'))}
          </button>
        </div>
      </div>

      <div class="kpi-grid">
        <div class="kpi-card kpi-indigo">
          <div class="kpi-label">${escapeHtml(t('totalSavedProjects'))}</div>
          <div class="kpi-value">
            ${state.token ? stats.totalProjects : 0}
          </div>
        </div>

        <div class="kpi-card kpi-confirmed">
          <div class="kpi-label">${escapeHtml(t('readyToStart'))}</div>
          <div class="kpi-value">
            ${state.token ? stats.readyCount : 0}
          </div>
        </div>

        <div class="kpi-card kpi-unclear">
          <div class="kpi-label">${escapeHtml(t('needsClarification'))}</div>
          <div class="kpi-value">
            ${state.token ? stats.needsClarificationCount : 0}
          </div>
        </div>
        <div class="kpi-card kpi-missing">
          <div class="kpi-label">${escapeHtml(t('notReadyProjects'))}</div>
          <div class="kpi-value">
            ${state.token ? stats.notReadyCount : 0}
          </div>
        </div>
        <div class="kpi-card kpi-missing">
          <div class="kpi-label">${escapeHtml(t('openContradictions'))}</div>
          <div class="kpi-value">
            ${state.token ? stats.totalContradictions : 0}
          </div>
        </div>
      </div>
${analyticsMarkup}
      <div class="card">
        <div class="card-header">
          <div>
            <h3 class="card-title">${escapeHtml(t('recentAnalyses'))}</h3>
            <p class="card-subtitle">
              ${escapeHtml(t('quickAccess'))}
            </p>
          </div>

          ${state.token
        ? `<button type="button" class="btn btn-secondary btn-sm" id="btn-refresh-projects">${escapeHtml(t('refresh'))}</button>`
        : ''
      }
        </div>

        ${state.token && state.projects.length > 0
        ? `
            <div class="dash-filter-bar">
              <input
                type="search"
                id="dash-search-projects"
                class="input"
                placeholder="${escapeHtml(t('searchProjects'))}"
                value="${escapeHtml(state.dashboardSearch)}"
              />
              <select id="dash-filter-status" class="language-select" aria-label="Filter projects by readiness">
                <option value="all" ${state.dashboardStatusFilter === 'all' ? 'selected' : ''}>${escapeHtml(t('allStatuses'))}</option>
                <option value="Ready to Start" ${state.dashboardStatusFilter === 'Ready to Start' ? 'selected' : ''}>${escapeHtml(t('readyToStart'))}</option>
                <option value="Needs Clarification" ${state.dashboardStatusFilter === 'Needs Clarification' ? 'selected' : ''}>${escapeHtml(t('needsClarification'))}</option>
                <option value="Not Ready" ${state.dashboardStatusFilter === 'Not Ready' ? 'selected' : ''}>${escapeHtml(t('notReady'))}</option>
              </select>
            </div>
          `
        : ''
      }

        ${!state.token
        ? `
            <div class="empty-state">
              <h3>${escapeHtml(t('signInToView'))}</h3>
              <p>${escapeHtml(t('guestDashboard'))}</p>

              <div style="display:flex; justify-content:center; gap:10px; flex-wrap:wrap; margin-top:14px;">
                <button type="button"
                  class="btn btn-primary"
                  id="btn-dash-signin">
                  ${escapeHtml(t('signInCreate'))}
                </button>

                <button type="button"
                  class="btn btn-secondary"
                  id="btn-dash-try-analyzer">
                  ${escapeHtml(t('tryAnalyzer'))}
                </button>
              </div>
            </div>
          `
        : `<div id="dash-projects-list">${renderProjectRows()}</div>`
      }
      </div>
    `;

    const bindProjectRowHandlers = (root) => {
      const firstBtn = root.querySelector('#btn-dash-first');
      if (firstBtn) {
        firstBtn.addEventListener('click', startNewAnalysis);
      }
      root.querySelectorAll('[data-open-project]').forEach((btn) => {
        btn.addEventListener('click', () => {
          openProject(btn.getAttribute('data-open-project'));
        });
      });
      root.querySelectorAll('[data-del-project]').forEach((btn) => {
        btn.addEventListener('click', async () => {
          const id = btn.getAttribute('data-del-project');
          if (!window.confirm(t('deleteConfirm'))) return;

          try {
            await API.deleteProject(id);
            if (state.activeProjectId === id) {
              state.activeProjectId = null;
              state.currentAnalysis = null;
              state.activeAnswers = [];
            }
            showToast(t('projectDeleted'), 'success');
            loadDashboardData();
          } catch (err) {
            showToast(err.message, 'error');
          }
        });
      });
    };

    container.querySelector('#btn-dash-new')
      .addEventListener('click', startNewAnalysis);

    const signinBtn = container.querySelector('#btn-dash-signin');
    if (signinBtn) {
      signinBtn.addEventListener('click', () => openAuthModal('login'));
    }

    const tryBtn = container.querySelector('#btn-dash-try-analyzer');
    if (tryBtn) {
      tryBtn.addEventListener('click', startNewAnalysis);
    }

    const refreshBtn = container.querySelector('#btn-refresh-projects');
    if (refreshBtn) {
      refreshBtn.addEventListener('click', loadDashboardData);
    }

    const searchInput = container.querySelector('#dash-search-projects');
    const statusSelect = container.querySelector('#dash-filter-status');
    const projectsListEl = container.querySelector('#dash-projects-list');

    if (searchInput && projectsListEl) {
      searchInput.addEventListener('input', () => {
        state.dashboardSearch = searchInput.value;
        projectsListEl.innerHTML = renderProjectRows();
        bindProjectRowHandlers(projectsListEl);
      });
    }

    if (statusSelect && projectsListEl) {
      statusSelect.addEventListener('change', () => {
        state.dashboardStatusFilter = statusSelect.value;
        projectsListEl.innerHTML = renderProjectRows();
        bindProjectRowHandlers(projectsListEl);
      });
    }

    if (projectsListEl) {
      bindProjectRowHandlers(projectsListEl);
    }
  }

  // ========================================================================
  // Readiness Dashboard
  // ========================================================================

  function renderReadiness(container) {
    const a = state.currentAnalysis;

    if (!a) {
      container.innerHTML = `
        <div class="card empty-state">
          <h3>${escapeHtml(t('noReadiness'))}</h3>
          <p>${escapeHtml(t('readinessEmpty'))}</p>

          <button type="button"
            class="btn btn-primary"
            id="btn-ready-analyze">
            ${escapeHtml(t('openAnalyzer'))}
          </button>
        </div>
      `;

      container.querySelector('#btn-ready-analyze')
        .addEventListener('click', startNewAnalysis);

      return;
    }

    const r = a.readinessStatus || {};
    const status = r.status || 'Not Ready';
    const score = r.score ?? 0;

    const fillCls =
      status === 'Ready to Start'
        ? 'ready'
        : status === 'Needs Clarification'
          ? 'needs'
          : 'not-ready';

    const badgeCls =
      status === 'Ready to Start'
        ? 'badge-confirmed'
        : status === 'Needs Clarification'
          ? 'badge-unclear'
          : 'badge-missing';

    const contradictions = a.contradictions || [];
    const unresolved = r.unresolvedDecisions || [];
    const remaining = r.remainingBeforeStart || [];

    container.innerHTML = `
      <div class="kpi-grid">
        <div class="kpi-card kpi-confirmed">
          <div class="kpi-label">${escapeHtml(t('confirmed'))}</div>
          <div class="kpi-value">${r.confirmedCount ?? 0}</div>
        </div>

        <div class="kpi-card kpi-unclear">
          <div class="kpi-label">${escapeHtml(t('unclear'))}</div>
          <div class="kpi-value">${r.unclearCount ?? 0}</div>
        </div>

        <div class="kpi-card kpi-missing">
          <div class="kpi-label">${escapeHtml(t('missing'))}</div>
          <div class="kpi-value">${r.missingCount ?? 0}</div>
        </div>

        <div class="kpi-card kpi-indigo">
          <div class="kpi-label">${escapeHtml(t('readinessScore'))}</div>
          <div class="kpi-value">${score}%</div>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <div>
            <h2 class="card-title">${escapeHtml(t('readyCheck'))}</h2>
            <p class="card-subtitle">${escapeHtml(t('readyExplanation'))}</p>
          </div>

          <span class="badge ${badgeCls}"
            style="font-size:0.86rem; padding:6px 14px;">
            ${escapeHtml(status)}
          </span>
        </div>

        <div class="readiness-meter" role="progressbar"
          aria-valuenow="${score}"
          aria-valuemin="0"
          aria-valuemax="100">
          <div class="readiness-fill ${fillCls}"
            style="width:${score}%"></div>
        </div>
      </div>

      ${contradictions.length > 0
        ? `
          <div class="card">
            <div class="card-header">
              <h3 class="card-title" style="color:var(--missing);">
                ${escapeHtml(t('contradictionWarnings'))} (${contradictions.length})
              </h3>
            </div>

            ${contradictions.map((c) => `
              <div class="alert alert-danger"
                style="flex-direction:column; gap:6px;">
                <strong>
                  ${escapeHtml(c.topic)}: ${escapeHtml(c.message)}
                </strong>

                <span>${escapeHtml(c.explanation || '')}</span>

                ${(c.quotes || []).map((q) => `
                  <div class="req-quote"
                    style="width:100%; margin:4px 0 0;">
                    "${escapeHtml(q)}"
                  </div>
                `).join('')}
              </div>
            `).join('')}
          </div>
        `
        : `
          <div class="alert alert-success" style="margin-top:20px;">
            <span>
              <strong>${escapeHtml(t('noContradictions'))}</strong>
              ${escapeHtml(t('contradictionExplanation'))}
            </span>
          </div>
        `
      }

      <div class="grid-2" style="margin-top:20px;">
        <div class="card">
          <h3 class="card-title" style="margin-bottom:10px;">
            ${escapeHtml(t('remainingBeforeStarting'))}
          </h3>

          ${remaining.length > 0
        ? `<ul style="margin:0; padding-left:18px; color:var(--text-secondary);">
                ${remaining.map((item) => `
                  <li style="margin-bottom:6px;">
                    ${escapeHtml(item)}
                  </li>
                `).join('')}
              </ul>`
        : `<p class="field-hint">${escapeHtml(t('allDecisionsAddressed'))}</p>`
      }
        </div>

        <div class="card">
          <h3 class="card-title" style="margin-bottom:10px;">
            ${escapeHtml(t('unresolvedDecisions'))} (${unresolved.length})
          </h3>

          ${unresolved.length > 0
        ? `<ul style="margin:0; padding-left:18px; color:var(--text-secondary); max-height:240px; overflow-y:auto;">
                ${unresolved.map((item) => `
                  <li style="margin-bottom:6px;">
                    ${escapeHtml(item)}
                  </li>
                `).join('')}
              </ul>`
        : `<p class="field-hint">${escapeHtml(t('zeroUnresolved'))}</p>`
      }
        </div>
      </div>
    `;
  }

  // ========================================================================
  // Analysis
  // ========================================================================

  async function handleAnalyze(requestText) {
    try {
      const res = await API.analyze({ requestText });

      state.activeProjectId = null;
      state.activeAnswers = [];
      state.aiReviewResult = null;
      state.currentAnalysis = res.analysis;
      state.draftRequestText = requestText;

      showToast(
        'Analysis complete with Quote Lock verification.',
        'success'
      );

      navigate('results');

    } catch (err) {
      showToast(err.message || 'Analysis failed.', 'error');
    }
  }

  async function handleAiReview() {
    if (!state.currentAnalysis) return;

    try {
      const res = await API.aiReview({
        requestText: state.currentAnalysis.originalRequest,
        clientAnswers: state.activeAnswers
      });

      state.aiReviewResult = res.review;

      showToast(
        res.review.usedFallback
          ? 'Rule-based fallback active (Gemini not configured or unavailable).'
          : 'Gemini AI second-reader review completed!',
        res.review.usedFallback ? 'warning' : 'success'
      );

      renderActiveView();

    } catch (err) {
      showToast(err.message || 'AI review failed.', 'error');
    }
  }
  async function handleProjectAssistant(question = '') {
    if (!state.activeProjectId) {
      showToast('Please save the project first.', 'warning');
      return;
    }

    try {
      const res = await API.projectAssistant(state.activeProjectId, {
        question
      });

      const assistant = res.assistant;
      const suggestions = assistant?.suggestions;

      const output = document.querySelector('#project-assistant-output');

      if (!output) return;

      if (!assistant?.available || assistant.usedFallback) {
        output.textContent = assistant?.message ||
          'AI Project Assistant is currently unavailable.';
        return;
      }

      const sections = [
        ['Summary', suggestions.summary ? [suggestions.summary] : []],
        ['Feature Suggestions', suggestions.featureSuggestions],
        ['Potential Risks', suggestions.potentialRisks],
        ['Improvement Ideas', suggestions.improvementIdeas],
        ['Next Steps', suggestions.nextSteps]
      ];

      output.innerHTML = sections.map(([title, items]) => `
        <div style="margin-bottom:14px;">
          <h4>${API.escapeHtml(title)}</h4>
          ${items.length
          ? `<ul>${items.map(item =>
            `<li>${API.escapeHtml(item)}</li>`
          ).join('')}</ul>`
          : '<p>No suggestions available.</p>'
        }
        </div>
      `).join('') + `
        <p class="text-muted">
          AI-generated suggestions only. Review before making project decisions.
        </p>
      `;

    } catch (err) {
      showToast(err.message || 'Project Assistant failed.', 'error');
    }
  }
  // ========================================================================
  // Dashboard API
  // ========================================================================



  async function loadDashboardData() {
    if (!state.token) return;

    state.isLoadingDashboard = true;
    if (state.activeView === 'dashboard') {
      renderDashboard(document.getElementById('view-dashboard'));
    }

    try {
      const [projectsResult, analyticsResult] = await Promise.allSettled([
        API.listProjects(),
        API.getAnalytics()
      ]);

      if (projectsResult.status === 'rejected') {
        throw projectsResult.reason;
      }

      const res = projectsResult.value;

      state.projects = Array.isArray(res.projects) ? res.projects : [];
      state.dashboardStats = res.stats || {
        totalProjects: state.projects.length,
        readyCount: 0,
        needsClarificationCount: 0,
        notReadyCount: 0,
        totalContradictions: 0
      };

      state.analytics =
        analyticsResult.status === 'fulfilled'
          ? analyticsResult.value.analytics || null
          : null;
    } catch (err) {
      if (err.status === 401) {
        handleLogout();
      } else {
        showToast(err.message || 'Could not load projects.', 'error');
      }
    } finally {
      state.isLoadingDashboard = false;
      if (state.activeView === 'dashboard') {
        renderDashboard(document.getElementById('view-dashboard'));
      }
    }
  }


  // ========================================================================
  // Save Project & Consent
  // ========================================================================

  function openConsentModal() {
    if (!state.currentAnalysis) return;

    if (!state.token) {
      showToast(
        'Please sign in first to save projects to MongoDB.',
        'info'
      );

      openAuthModal('login');
      return;
    }

    document.getElementById('save-project-title').value =
      state.currentAnalysis.projectTitle ||
      state.currentAnalysis.brief?.projectTitle ||
      'Untitled Project Brief';

    document.getElementById('consent-checkbox').checked = false;
    document.getElementById('consent-error').classList.add('hidden');

    consentModal.classList.remove('hidden');
  }

  async function handleConfirmSave() {
    const title =
      document.getElementById('save-project-title').value.trim();

    const consent =
      document.getElementById('consent-checkbox').checked;

    const errBox = document.getElementById('consent-error');

    if (!consent) {
      errBox.textContent =
        'Please check the consent box before saving this client request.';

      errBox.classList.remove('hidden');
      return;
    }

    const btn = document.getElementById('btn-confirm-save');

    btn.disabled = true;
    btn.textContent = t('consentSavingBtn');

    try {
      const res = await API.createProject({
        projectTitle: title || 'Untitled Project Brief',
        originalRequest: state.currentAnalysis.originalRequest,
        brief: state.currentAnalysis.brief,
        questions: state.currentAnalysis.questions,
        consentAccepted: true
      });

      state.activeProjectId = res.project._id;
      state.currentAnalysis = res.project;
      state.activeAnswers = res.answers || [];

      consentModal.classList.add('hidden');

      showToast(
        'Project brief saved securely to MongoDB!',
        'success'
      );

      loadDashboardData();
      updateNavCounts();
      renderActiveView();

    } catch (err) {
      errBox.textContent = err.message || 'Could not save project.';
      errBox.classList.remove('hidden');

    } finally {
      btn.disabled = false;
      btn.textContent = t('consentSaveBtn');
    }
  }

  // ========================================================================
  // Update Brief & Questions
  // ========================================================================
  async function handleLoadVersions() {
    if (!state.activeProjectId) return [];

    try {
      const res = await API.getProjectVersions(state.activeProjectId);
      return res.versions || [];
    } catch (err) {
      showToast(err.message || 'Could not load version history.', 'error');
      return [];
    }
  }

  async function handleCompareVersions(fromVersion, toVersion) {
    if (!state.activeProjectId) return null;

    try {
      const res = await API.compareProjectVersions(
        state.activeProjectId,
        fromVersion,
        toVersion
      );

      return res.comparison || null;
    } catch (err) {
      showToast(err.message || 'Could not compare versions.', 'error');
      return null;
    }
  }

  async function handleRestoreVersion(versionNumber) {
    if (!state.activeProjectId) return;

    const confirmed = window.confirm(
      `Restore version ${versionNumber}? Your current brief will be saved as a new version in history.`
    );

    if (!confirmed) return;

    try {
      const res = await API.restoreProjectVersion(
        state.activeProjectId,
        versionNumber
      );

      state.currentAnalysis = res.project;
      state.activeAnswers = res.answers || [];
      state.aiReviewResult = null;

      showToast('Earlier version restored successfully.', 'success');

      updateNavCounts();
      loadDashboardData();
      renderActiveView();
    } catch (err) {
      showToast(err.message || 'Could not restore this version.', 'error');
    }
  }
  async function handleUpdateBrief(brief) {
    if (!state.activeProjectId) return;

    try {
      const res = await API.updateProject(state.activeProjectId, {
        projectTitle: brief.projectTitle,
        brief
      });

      state.currentAnalysis = res.project;
      state.activeAnswers = res.answers || state.activeAnswers;

      showToast('Project brief updated.', 'success');
      loadDashboardData();

    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  async function handleSaveQuestions(questions) {
    if (!state.activeProjectId) return;

    try {
      const res = await API.updateProject(state.activeProjectId, {
        questions
      });

      state.currentAnalysis = res.project;

      showToast('Clarification questions saved.', 'success');

    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  // ========================================================================
  // Delete Project
  // ========================================================================

  async function handleDeleteProject() {
    if (!state.activeProjectId) return;

    if (!window.confirm(
      'Permanently delete this saved brief and all client answers?'
    )) return;

    try {
      await API.deleteProject(state.activeProjectId);

      state.activeProjectId = null;
      state.currentAnalysis = null;
      state.activeAnswers = [];

      showToast('Project deleted permanently.', 'success');

      loadDashboardData();
      navigate('dashboard');

    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  // ========================================================================
  // Client Answer Loop
  // ========================================================================

  async function handleAddAnswer(questionId, answerText) {
    if (!state.activeProjectId) return;

    try {
      const res = await API.addAnswer(state.activeProjectId, {
        questionId,
        answerText
      });

      state.currentAnalysis = res.project;
      state.activeAnswers = res.answers || [];

      showToast(
        'Client answer saved & requirements recalculated!',
        'success'
      );

      updateNavCounts();
      renderActiveView();

    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  async function handleUpdateAnswer(answerId, answerText) {
    if (!state.activeProjectId) return;

    try {
      const res = await API.updateAnswer(
        state.activeProjectId,
        answerId,
        { answerText }
      );

      state.currentAnalysis = res.project;
      state.activeAnswers = res.answers || [];

      showToast(
        'Client answer updated & brief recalculated!',
        'success'
      );

      updateNavCounts();
      renderActiveView();

    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  async function handleDeleteAnswer(answerId) {
    if (!state.activeProjectId) return;

    try {
      const res = await API.deleteAnswer(
        state.activeProjectId,
        answerId
      );

      state.currentAnalysis = res.project;
      state.activeAnswers = res.answers || [];

      showToast(
        'Client answer deleted & requirements recalculated.',
        'info'
      );

      updateNavCounts();
      renderActiveView();

    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  // ========================================================================
  // Authentication
  // ========================================================================

  function openAuthModal(mode = 'login') {
    state.authMode = mode;

    document.getElementById('auth-error').classList.add('hidden');

    document.querySelectorAll('[data-auth-tab]').forEach((tab) => {
      tab.classList.toggle(
        'active',
        tab.getAttribute('data-auth-tab') === mode
      );
    });

    const isRegister = mode === 'register';

    document.getElementById('auth-name-group')
      .classList.toggle('hidden', !isRegister);

    document.getElementById('auth-modal-title').textContent =
      isRegister
        ? t('authModalTitleRegister')
        : t('authModalTitleLogin');

    document.getElementById('btn-auth-submit').textContent =
      isRegister ? t('authTabRegister') : t('authTabLogin');

    document.getElementById('auth-name').required = isRegister;

    authModal.classList.remove('hidden');
  }


  async function handleAuthSubmit(e) {
    e.preventDefault();

    const errBox = document.getElementById('auth-error');
    const submitBtn = document.getElementById('btn-auth-submit');

    errBox.classList.add('hidden');

    const name = document.getElementById('auth-name').value.trim();
    const email = document.getElementById('auth-email').value.trim();
    const password = document.getElementById('auth-password').value;

    submitBtn.disabled = true;

    try {
      if (state.authMode === 'register') {
        await API.register({ name, email, password });

        authModal.classList.add('hidden');

        document.getElementById('auth-email').value = email;
        document.getElementById('auth-password').value = '';

        showToast(
          t('authCreatedSuccess'),
          'success'
        );

        openAuthModal('login');
        return;
      }

      const res = await API.login({ email, password });

      state.token = res.token;
      state.user = res.user;

      API.setSession(res.token, res.user);

      authModal.classList.add('hidden');

      showToast(`${t('authSignedInSuccess')}`, 'success');

      showWorkspace(
        state.currentAnalysis ? state.activeView : 'dashboard'
      );

    } catch (err) {
      errBox.textContent = err.message || 'Authentication failed.';
      errBox.classList.remove('hidden');

    } finally {
      submitBtn.disabled = false;
    }
  }


  // ========================================================================
  // Logout
  // ========================================================================

  function handleLogout() {
    state.token = '';
    state.user = null;

    state.projects = [];
    state.dashboardStats = null;
    state.activeProjectId = null;
    state.activeAnswers = [];
    state.currentAnalysis = null;
    state.aiReviewResult = null;
    state.draftRequestText = '';

    API.setSession('', null);

    authModal.classList.add('hidden');
    consentModal.classList.add('hidden');

    renderSidebarUser();
    showLanding();

    showToast('Signed out successfully!', 'success');
  }

  // ========================================================================
  // Health Check
  // ========================================================================

  async function checkHealth() {
    const badge = document.getElementById('db-status-badge');

    try {
      const res = await API.health();

      state.health = res;

      if (res.database?.connected) {
        badge.textContent = res.ai?.geminiConfigured
          ? 'DB & Gemini Ready'
          : 'DB Connected • Rule Engine';

        badge.className = 'badge badge-confirmed';

      } else {
        badge.textContent = 'Rule Engine Mode (No DB)';
        badge.className = 'badge badge-unclear';
      }

    } catch {
      badge.textContent = 'API Offline';
      badge.className = 'badge badge-missing';
    }
  }

  // ========================================================================
  // Landing Page Events
  // ========================================================================

  document.getElementById('btn-landing-signin')
    .addEventListener('click', () => {
      openAuthModal('login');
    });

  document.getElementById('btn-landing-get-started')
    .addEventListener('click', startNewAnalysis);

  document.getElementById('btn-hero-start')
    .addEventListener('click', startNewAnalysis);

  document.getElementById('btn-hero-demo')
    .addEventListener('click', startExampleAnalysis);

  // ========================================================================
  // Workspace Events
  // ========================================================================
  // Dark Mode Toggle
  document.getElementById('btn-theme-toggle')
    .addEventListener('click', toggleTheme);

  // Sidebar brand also returns to the landing page.
  document.getElementById('sidebar-brand')
    .addEventListener('click', (e) => {
      e.preventDefault();
      showLanding();
    });

  // Back to Home button.
  // This only changes the visible page; it does NOT sign the user out.
  document.getElementById('btn-back-home')
    .addEventListener('click', () => {
      showLanding();
    });

  document.getElementById('btn-topbar-new')
    .addEventListener('click', startNewAnalysis);

  // Only actual workspace navigation items use data-view.
  document.querySelectorAll('.nav-item[data-view]').forEach((btn) => {
    btn.addEventListener('click', () => {
      navigate(btn.getAttribute('data-view'));
    });
  });

  document.getElementById('btn-mobile-menu')
    .addEventListener('click', () => {
      sidebar.classList.toggle('open');
      sidebarOverlay.classList.toggle('hidden');
    });

  sidebarOverlay.addEventListener('click', () => {
    sidebar.classList.remove('open');
    sidebarOverlay.classList.add('hidden');
  });

  // ========================================================================
  // Auth Modal Events
  // ========================================================================

  document.getElementById('btn-close-auth')
    .addEventListener('click', () => {
      authModal.classList.add('hidden');
    });

  document.querySelectorAll('[data-auth-tab]').forEach((tab) => {
    tab.addEventListener('click', () => {
      openAuthModal(tab.getAttribute('data-auth-tab'));
    });
  });

  document.getElementById('auth-form')
    .addEventListener('submit', handleAuthSubmit);

  // ========================================================================
  // Consent Modal Events
  // ========================================================================

  document.getElementById('btn-close-consent')
    .addEventListener('click', () => {
      consentModal.classList.add('hidden');
    });

  document.getElementById('btn-cancel-consent')
    .addEventListener('click', () => {
      consentModal.classList.add('hidden');
    });

  document.getElementById('btn-confirm-save')
    .addEventListener('click', handleConfirmSave);

  [authModal, consentModal].forEach((modal) => {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        modal.classList.add('hidden');
      }
    });
  });

  // ========================================================================
  // Multilingual Language Selector
  // ========================================================================

  const landingLanguage = document.getElementById('landing-language');
  const workspaceLanguage = document.getElementById('workspace-language');

  function syncLanguageSelectors() {
    const language = BrieflyI18n.getLanguage();

    if (landingLanguage) {
      landingLanguage.value = language;
    }

    if (workspaceLanguage) {
      workspaceLanguage.value = language;
    }
  }

  function handleLanguageChange(event) {
    BrieflyI18n.setLanguage(event.target.value);
  }

  landingLanguage?.addEventListener('change', handleLanguageChange);
  workspaceLanguage?.addEventListener('change', handleLanguageChange);


  document.addEventListener('briefly:languageChanged', () => {
    syncLanguageSelectors();

    // Preserve Analyzer draft before re-rendering.
    if (state.activeView === 'analyzer') {
      const textarea = document.querySelector('#analyzer-textarea');

      if (textarea) {
        state.draftRequestText = textarea.value;
      }
    }

    // Preserve Editor changes before re-rendering.
    if (state.activeView === 'editor' && state.currentAnalysis) {
      const updated = {
        ...(state.currentAnalysis.brief || {})
      };

      const editorFields = document.querySelectorAll(
        '#view-editor [data-brief-field]'
      );

      editorFields.forEach((element) => {
        updated[element.dataset.briefField] = element.value;
      });

      state.currentAnalysis.brief = updated;

      state.currentAnalysis.projectTitle =
        updated.projectTitle || state.currentAnalysis.projectTitle;

      state.currentAnalysis.manuallyEditedFields = Array.from(editorFields)
        .filter((element) => element.dataset.manuallyEdited === 'true')
        .map((element) => element.dataset.briefField);
    }

    // Refresh topbar title, sidebar user chip, theme toggle, and active view in selected language.
    topbarTitle.textContent =
      t(state.activeView) || VIEW_TITLES[state.activeView] || 'Briefly AI';
    renderSidebarUser();
    applyTheme(document.documentElement.getAttribute('data-theme') || 'light');
    if (!authModal.classList.contains('hidden')) {
      const isReg = state.authMode === 'register';
      document.getElementById('auth-modal-title').textContent =
        isReg ? t('authModalTitleRegister') : t('authModalTitleLogin');
      document.getElementById('btn-auth-submit').textContent =
        isReg ? t('authTabRegister') : t('authTabLogin');
    }

    renderActiveView();
  });

  // Warn before closing tab with unsaved brief edits
  window.addEventListener('beforeunload', (event) => {
    if (state.editorDirty) {
      event.preventDefault();
      event.returnValue = '';
    }
  });

  // Handle expired JWT sessions gracefully
  window.addEventListener('briefly:unauthorized', () => {
    state.token = '';
    state.user = null;
    renderSidebarUser();
    showToast('Your session has expired. Please sign in again.', 'warning');
    openAuthModal('login');
  });

  // Restore previously selected language
  BrieflyI18n.setLanguage(BrieflyI18n.getLanguage());
  syncLanguageSelectors();

  // ========================================================================
  // Initialize Application
  // ========================================================================
  initializeTheme();
  checkHealth();

  if (state.token && state.user) {
    renderSidebarUser();
  }

})(window);
