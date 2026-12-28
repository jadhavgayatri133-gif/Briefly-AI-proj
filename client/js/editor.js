
/* ==========================================================================
   Briefly AI – Project Brief Editor View
   Multilingual Editor + Manual Edit Protection
   ========================================================================== */

(function (global) {
  'use strict';

  const { escapeHtml, copyText } = global.BrieflyAPI;

  const translations = {
    en: {
      projectTitle: 'Project Title',
      overview: 'Overview',
      objectives: 'Objectives',
      scope: 'Scope',
      deliverables: 'Deliverables',
      features: 'Features',
      constraints: 'Constraints',
      timeline: 'Timeline & Deadlines',
      responsibilities: 'Responsibilities',
      completionCriteria: 'Completion Criteria',
      emptyTitle: 'No Active Brief to Edit',
      emptyMessage: 'Analyze a client request first to generate a structured project brief.',
      openAnalyzer: 'Open Request Analyzer',
      editorTitle: 'Editable Project Brief',
      subtitle: 'Review and edit your project requirements below. Your manual changes are protected.',
      copyBrief: 'Copy Brief',
      saveChanges: 'Save Changes',
      saveDraft: 'Save Draft',
      deleteBrief: 'Delete Brief',
      exportPdf: 'Export PDF',
      validationTitle: 'Project title must be at least 2 characters.',
      validationOverview: 'Project overview cannot be empty.',
      manualEdits: 'Manual edits are protected:',
      manualMessage: 'Changes made here are retained when new client answers are recorded.',
      copied: 'Project brief copied to clipboard!',
      saving: 'Saving...',
      saved: 'Save Changes'
    },

    hi: {
      projectTitle: 'प्रोजेक्ट का नाम',
      overview: 'अवलोकन',
      objectives: 'उद्देश्य',
      scope: 'कार्य का दायरा',
      deliverables: 'प्रदान किए जाने वाले परिणाम',
      features: 'विशेषताएँ',
      constraints: 'सीमाएँ',
      timeline: 'समयसीमा और अंतिम तिथियाँ',
      responsibilities: 'जिम्मेदारियाँ',
      completionCriteria: 'पूर्णता के मानदंड',
      emptyTitle: 'संपादित करने के लिए कोई सक्रिय ब्रीफ नहीं है',
      emptyMessage: 'संरचित प्रोजेक्ट ब्रीफ बनाने के लिए पहले क्लाइंट अनुरोध का विश्लेषण करें।',
      openAnalyzer: 'अनुरोध विश्लेषक खोलें',
      editorTitle: 'संपादन योग्य प्रोजेक्ट ब्रीफ',
      subtitle: 'नीचे अपनी प्रोजेक्ट आवश्यकताओं की समीक्षा और संपादन करें। आपके मैन्युअल बदलाव सुरक्षित हैं।',
      copyBrief: 'ब्रीफ कॉपी करें',
      saveChanges: 'बदलाव सेव करें',
      saveDraft: 'ड्राफ्ट सेव करें',
      deleteBrief: 'ब्रीफ हटाएँ',
      exportPdf: 'PDF निर्यात करें',
      validationTitle: 'प्रोजेक्ट का नाम कम से कम 2 अक्षरों का होना चाहिए।',
      validationOverview: 'प्रोजेक्ट का अवलोकन खाली नहीं हो सकता।',
      manualEdits: 'मैन्युअल बदलाव सुरक्षित हैं:',
      manualMessage: 'यहाँ किए गए बदलाव नए क्लाइंट उत्तर दर्ज होने पर भी सुरक्षित रहेंगे।',
      copied: 'प्रोजेक्ट ब्रीफ क्लिपबोर्ड पर कॉपी हो गया!',
      saving: 'सेव हो रहा है...',
      saved: 'बदलाव सेव करें'
    },

    hinglish: {
      projectTitle: 'Project Title',
      overview: 'Overview',
      objectives: 'Objectives',
      scope: 'Project Scope',
      deliverables: 'Deliverables',
      features: 'Features',
      constraints: 'Constraints',
      timeline: 'Timeline & Deadlines',
      responsibilities: 'Responsibilities',
      completionCriteria: 'Completion Criteria',
      emptyTitle: 'Edit Karne Ke Liye Koi Active Brief Nahi Hai',
      emptyMessage: 'Structured project brief banane ke liye pehle client request analyze karein.',
      openAnalyzer: 'Request Analyzer Open Karein',
      editorTitle: 'Editable Project Brief',
      subtitle: 'Neeche apni project requirements review aur edit karein. Aapke manual changes protected hain.',
      copyBrief: 'Copy Brief',
      saveChanges: 'Changes Save Karein',
      saveDraft: 'Draft Save Karein',
      deleteBrief: 'Brief Delete Karein',
      exportPdf: 'PDF Export Karein',
      validationTitle: 'Project title kam se kam 2 characters ka hona chahiye.',
      validationOverview: 'Project overview khali nahi ho sakta.',
      manualEdits: 'Manual Edits Protected Hain:',
      manualMessage: 'Yahan kiye gaye changes naye client answers record hone par bhi safe rahenge.',
      copied: 'Project brief clipboard par copy ho gaya!',
      saving: 'Saving...',
      saved: 'Changes Save Karein'
    },

    mr: {
      projectTitle: 'प्रोजेक्टचे नाव',
      overview: 'आढावा',
      objectives: 'उद्दिष्टे',
      scope: 'कामाची व्याप्ती',
      deliverables: 'अपेक्षित परिणाम',
      features: 'वैशिष्ट्ये',
      constraints: 'मर्यादा',
      timeline: 'वेळापत्रक आणि अंतिम तारखा',
      responsibilities: 'जबाबदाऱ्या',
      completionCriteria: 'पूर्णत्वाचे निकष',
      emptyTitle: 'संपादित करण्यासाठी सक्रिय ब्रीफ उपलब्ध नाही',
      emptyMessage: 'सुव्यवस्थित प्रोजेक्ट ब्रीफ तयार करण्यासाठी प्रथम क्लायंटच्या विनंतीचे विश्लेषण करा.',
      openAnalyzer: 'विनंती विश्लेषक उघडा',
      editorTitle: 'संपादन करण्यायोग्य प्रोजेक्ट ब्रीफ',
      subtitle: 'खालील प्रोजेक्ट आवश्यकतांचे पुनरावलोकन करा आणि संपादित करा. तुमचे मॅन्युअल बदल सुरक्षित राहतील.',
      copyBrief: 'ब्रीफ कॉपी करा',
      saveChanges: 'बदल सेव्ह करा',
      saveDraft: 'ड्राफ्ट सेव्ह करा',
      deleteBrief: 'ब्रीफ हटवा',
      exportPdf: 'PDF निर्यात करा',
      validationTitle: 'प्रोजेक्टचे नाव किमान 2 अक्षरांचे असावे.',
      validationOverview: 'प्रोजेक्टचा आढावा रिकामा ठेवता येत नाही.',
      manualEdits: 'मॅन्युअल बदल सुरक्षित आहेत:',
      manualMessage: 'येथे केलेले बदल नवीन क्लायंट उत्तरे नोंदवल्यानंतरही सुरक्षित राहतील.',
      copied: 'प्रोजेक्ट ब्रीफ क्लिपबोर्डवर कॉपी झाला!',
      saving: 'सेव्ह होत आहे...',
      saved: 'बदल सेव्ह करा'
    }
  };

  const BRIEF_FIELDS = [
    { key: 'projectTitle', type: 'input', full: true },
    { key: 'overview', type: 'textarea', full: true },
    { key: 'objectives', type: 'textarea' },
    { key: 'scope', type: 'textarea' },
    { key: 'deliverables', type: 'textarea' },
    { key: 'features', type: 'textarea' },
    { key: 'constraints', type: 'textarea' },
    { key: 'timeline', type: 'textarea' },
    { key: 'responsibilities', type: 'textarea' },
    { key: 'completionCriteria', type: 'textarea' }
  ];

  function getTranslations() {
    const language = global.BrieflyI18n?.getLanguage() || 'en';
    return translations[language] || translations.en;
  }

  function briefToPlainText(brief, labels) {
    return BRIEF_FIELDS.map((field) => {
      const value = String(brief[field.key] || 'To be confirmed').trim();
      return `${labels[field.key].toUpperCase()}\n${value}`;
    }).join('\n\n');
  }

  function renderEditor(container, state, callbacks) {
    const analysis = state.currentAnalysis;
    const t = getTranslations();

    if (!analysis) {
      container.innerHTML = `
        <div class="card empty-state">
          <h3>${escapeHtml(t.emptyTitle)}</h3>
          <p>${escapeHtml(t.emptyMessage)}</p>
          <button type="button" class="btn btn-primary" id="btn-editor-analyze">
            ${escapeHtml(t.openAnalyzer)}
          </button>
        </div>
      `;

      container.querySelector('#btn-editor-analyze')
        .addEventListener('click', () => callbacks.onNavigate('analyzer'));

      return;
    }

    const brief = analysis.brief || {};
    const isSaved = Boolean(state.activeProjectId);

    container.innerHTML = `
      <div class="card">
        <div class="card-header">
          <div>
            <h2 class="card-title">${escapeHtml(t.editorTitle)}</h2>
            <p class="card-subtitle">${escapeHtml(t.subtitle)}</p>
          </div>

          <div style="display:flex;flex-wrap:wrap;gap:8px;">
            <button type="button" class="btn btn-secondary btn-sm" id="btn-editor-export-pdf">
              ${escapeHtml(t.exportPdf)}
            </button>

            <button type="button" class="btn btn-secondary btn-sm" id="btn-copy-brief">
              ${escapeHtml(t.copyBrief)}
            </button>

            ${isSaved
        ? `<button type="button" class="btn btn-primary btn-sm" id="btn-update-brief">${escapeHtml(t.saveChanges)}</button>`
        : `<button type="button" class="btn btn-primary btn-sm" id="btn-save-draft">${escapeHtml(t.saveDraft)}</button>`
      }

            ${isSaved
        ? `<button type="button" class="btn btn-danger btn-sm" id="btn-delete-brief">${escapeHtml(t.deleteBrief)}</button>`
        : ''
      }
          </div>
        </div>

        <div class="alert alert-info">
          <strong>${escapeHtml(t.manualEdits)}</strong>
          ${escapeHtml(t.manualMessage)}
        </div>

        <div id="editor-error" class="alert alert-danger hidden"></div>

        <div class="brief-grid">
          ${BRIEF_FIELDS.map((field) => {
        const value = String(brief[field.key] || 'To be confirmed');

        return `
              <div class="${field.full ? 'brief-full' : ''}">
                <label class="field-label" for="brief-${field.key}">
                  ${escapeHtml(t[field.key])}
                </label>

                ${field.type === 'input'
            ? `
                    <input
                      type="text"
                      class="input brief-editable-field"
                      id="brief-${field.key}"
                      data-brief-field="${field.key}"
                      value="${escapeHtml(value)}"
                      autocomplete="off"
                    />
                  `
            : `
                    <textarea
                      class="textarea brief-editable-field"
                      id="brief-${field.key}"
                      data-brief-field="${field.key}"
                      rows="5"
                      spellcheck="true"
                    >${escapeHtml(value)}</textarea>
                  `
          }
              </div>
            `;
      }).join('')}
        </div>
      </div>
    `;

    // Collect and preserve manual changes.
    const collectBrief = () => {
      const updated = { ...(analysis.brief || {}) };

      container.querySelectorAll('[data-brief-field]').forEach((element) => {
        const key = element.dataset.briefField;
        updated[key] = element.value;
      });

      analysis.brief = updated;
      analysis.projectTitle = updated.projectTitle || analysis.projectTitle;

      analysis.manuallyEditedFields = Array.from(
        container.querySelectorAll('[data-brief-field]')
      )
        .filter((element) => element.dataset.manuallyEdited === 'true')
        .map((element) => element.dataset.briefField);

      return updated;
    };

    // Track manual edits.
    const errorBox = container.querySelector('#editor-error');
    container.querySelectorAll('[data-brief-field]').forEach((element) => {
      element.removeAttribute('readonly');
      element.removeAttribute('disabled');

      element.addEventListener('input', () => {
        element.dataset.manuallyEdited = 'true';
        state.editorDirty = true;
        if (errorBox) errorBox.classList.add('hidden');
        collectBrief();
      });
    });

    const validateBrief = (briefData) => {
      const title = String(briefData.projectTitle || '').trim();
      const overview = String(briefData.overview || '').trim();
      if (title.length < 2) {
        if (errorBox) {
          errorBox.textContent = t.validationTitle;
          errorBox.classList.remove('hidden');
        }
        return false;
      }
      if (!overview) {
        if (errorBox) {
          errorBox.textContent = t.validationOverview;
          errorBox.classList.remove('hidden');
        }
        return false;
      }
      if (errorBox) errorBox.classList.add('hidden');
      return true;
    };

    // Export PDF.
    const editorExportBtn = container.querySelector('#btn-editor-export-pdf');
    if (editorExportBtn) {
      editorExportBtn.addEventListener('click', () => {
        collectBrief();
        if (global.BrieflyPrint && typeof global.BrieflyPrint.exportPdf === 'function') {
          global.BrieflyPrint.exportPdf(state);
        } else {
          window.print();
        }
      });
    }

    // Copy brief.
    container.querySelector('#btn-copy-brief')
      .addEventListener('click', () => {
        const current = collectBrief();
        copyText(
          briefToPlainText(current, t),
          t.copied
        );
      });

    // Save new draft.
    const saveDraftBtn = container.querySelector('#btn-save-draft');

    if (saveDraftBtn) {
      saveDraftBtn.addEventListener('click', () => {
        const current = collectBrief();
        if (!validateBrief(current)) return;
        callbacks.onOpenSaveModal();
      });
    }

    // Update existing brief.
    const updateBtn = container.querySelector('#btn-update-brief');

    if (updateBtn) {
      updateBtn.addEventListener('click', async () => {
        const updated = collectBrief();
        if (!validateBrief(updated)) return;

        updateBtn.disabled = true;
        updateBtn.textContent = t.saving;

        try {
          await callbacks.onUpdateBrief(updated);
          state.editorDirty = false;
        } catch (error) {
          console.error('Brief update failed:', error);
        } finally {
          updateBtn.disabled = false;
          updateBtn.textContent = t.saved;
        }
      });
    }

    // Delete brief.
    const deleteBtn = container.querySelector('#btn-delete-brief');

    if (deleteBtn) {
      deleteBtn.addEventListener('click', () => {
        callbacks.onDeleteProject();
      });
    }
  }

  global.BrieflyEditor = {
    renderEditor
  };

})(window);
