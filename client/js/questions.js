
/* ==========================================================================
   Briefly AI – Client Questions & Persistent Client Answer Loop
   Multilingual Support: English, Hindi, Hinglish, Marathi
   ========================================================================== */

(function (global) {
  'use strict';

  const { escapeHtml, copyText, showToast } = global.BrieflyAPI;

  const translations = {
    en: {
      emptyTitle: 'No Clarification Questions Yet',
      emptyMessage: 'Analyze a client request to automatically generate prioritized High, Medium, and Low clarification questions.',
      openAnalyzer: 'Open Request Analyzer',
      title: 'Client Questions & Answer Loop',
      subtitle: 'Copy prioritized questions for your client, then log their replies below. Answers are saved separately with source label "Client Answer" — the original request is never overwritten.',
      copyAll: 'Copy All Questions',
      saveQuestions: 'Save Questions',
      saveProject: 'Save Project to Enable Loop',
      saveFirst: 'Save this project first',
      saveWarning: 'to persist Client Answers in MongoDB and automatically recalculate requirements and readiness.',
      addCustom: 'Add Custom Question',
      customPlaceholder: 'e.g., Will you provide hosting credentials before launch?',
      priority: 'Priority',
      addQuestion: 'Add Question',
      high: 'High Priority',
      medium: 'Medium Priority',
      low: 'Low Priority',
      highDesc: 'Scope, essential features, contradictions, and deadline.',
      mediumDesc: 'Budget, responsibilities, constraints, and completion criteria.',
      lowDesc: 'Design preferences and optional improvements.',
      custom: 'Custom',
      copy: 'Copy',
      edit: 'Edit',
      clientVerified: 'Client Answer (Verified Source):',
      updateClient: 'Update Client Answer',
      recordClient: 'Record Client Answer',
      answerPlaceholder: 'e.g., Budget is Rs 15,000. Deadline is 30 May 2027.',
      updateAnswer: 'Update Answer',
      submitAnswer: 'Submit Answer',
      delete: 'Delete',
      noQuestions: 'No questions to copy.',
      allCopied: 'All client questions copied!',
      questionCopied: 'Question copied!',
      enterQuestion: 'Enter a question first.',
      customAdded: 'Custom question added.',
      editPrompt: 'Edit clarification question:',
      questionUpdated: 'Question updated.',
      enterAnswer: 'Please enter the client answer before submitting.',
      saving: 'Saving...',
      deleteConfirm: 'Delete this client answer and recalculate requirements?'
    },

    hi: {
      emptyTitle: 'अभी कोई स्पष्टीकरण प्रश्न नहीं हैं',
      emptyMessage: 'प्राथमिकता वाले High, Medium और Low स्पष्टीकरण प्रश्न बनाने के लिए क्लाइंट अनुरोध का विश्लेषण करें।',
      openAnalyzer: 'अनुरोध विश्लेषक खोलें',
      title: 'क्लाइंट प्रश्न और उत्तर प्रक्रिया',
      subtitle: 'प्राथमिकता वाले प्रश्न क्लाइंट को भेजें और उनके उत्तर नीचे दर्ज करें। उत्तर अलग से Client Answer के रूप में सेव होते हैं। मूल अनुरोध कभी बदला नहीं जाता।',
      copyAll: 'सभी प्रश्न कॉपी करें',
      saveQuestions: 'प्रश्न सेव करें',
      saveProject: 'प्रक्रिया शुरू करने के लिए प्रोजेक्ट सेव करें',
      saveFirst: 'पहले यह प्रोजेक्ट सेव करें',
      saveWarning: 'ताकि क्लाइंट के उत्तर MongoDB में सेव हों और आवश्यकताओं तथा तैयारी की स्थिति अपने आप अपडेट हो।',
      addCustom: 'अपना प्रश्न जोड़ें',
      customPlaceholder: 'उदाहरण: क्या आप लॉन्च से पहले होस्टिंग की जानकारी देंगे?',
      priority: 'प्राथमिकता',
      addQuestion: 'प्रश्न जोड़ें',
      high: 'उच्च प्राथमिकता',
      medium: 'मध्यम प्राथमिकता',
      low: 'कम प्राथमिकता',
      highDesc: 'कार्य का दायरा, जरूरी सुविधाएँ, विरोधाभास और समयसीमा।',
      mediumDesc: 'बजट, जिम्मेदारियाँ, सीमाएँ और पूर्णता के मानदंड।',
      lowDesc: 'डिज़ाइन की पसंद और वैकल्पिक सुधार।',
      custom: 'कस्टम',
      copy: 'कॉपी करें',
      edit: 'संपादित करें',
      clientVerified: 'क्लाइंट का उत्तर (सत्यापित स्रोत):',
      updateClient: 'क्लाइंट का उत्तर अपडेट करें',
      recordClient: 'क्लाइंट का उत्तर दर्ज करें',
      answerPlaceholder: 'उदाहरण: बजट 15,000 रुपये है। अंतिम तारीख 30 मई 2027 है।',
      updateAnswer: 'उत्तर अपडेट करें',
      submitAnswer: 'उत्तर जमा करें',
      delete: 'हटाएँ',
      noQuestions: 'कॉपी करने के लिए कोई प्रश्न नहीं है।',
      allCopied: 'सभी क्लाइंट प्रश्न कॉपी हो गए!',
      questionCopied: 'प्रश्न कॉपी हो गया!',
      enterQuestion: 'पहले एक प्रश्न दर्ज करें।',
      customAdded: 'कस्टम प्रश्न जोड़ दिया गया।',
      editPrompt: 'स्पष्टीकरण प्रश्न संपादित करें:',
      questionUpdated: 'प्रश्न अपडेट हो गया।',
      enterAnswer: 'जमा करने से पहले क्लाइंट का उत्तर दर्ज करें।',
      saving: 'सेव हो रहा है...',
      deleteConfirm: 'क्या यह क्लाइंट उत्तर हटाकर आवश्यकताओं की दोबारा गणना करनी है?'
    },

    hinglish: {
      emptyTitle: 'Abhi Koi Clarification Questions Nahi Hain',
      emptyMessage: 'High, Medium aur Low priority clarification questions generate karne ke liye client request analyze karein.',
      openAnalyzer: 'Request Analyzer Open Karein',
      title: 'Client Questions & Answer Loop',
      subtitle: 'Priority wale questions client ko bhejein aur unke replies neeche record karein. Answers separately Client Answer label ke saath save hote hain. Original request change nahi hoti.',
      copyAll: 'Copy All Questions',
      saveQuestions: 'Questions Save Karein',
      saveProject: 'Answer Loop Enable Karne Ke Liye Project Save Karein',
      saveFirst: 'Pehle project save karein',
      saveWarning: 'taaki Client Answers MongoDB mein save hon aur requirements aur readiness automatically recalculate ho.',
      addCustom: 'Custom Question Add Karein',
      customPlaceholder: 'Example: Kya aap launch se pehle hosting credentials denge?',
      priority: 'Priority',
      addQuestion: 'Add Question',
      high: 'High Priority',
      medium: 'Medium Priority',
      low: 'Low Priority',
      highDesc: 'Scope, essential features, contradictions aur deadline.',
      mediumDesc: 'Budget, responsibilities, constraints aur completion criteria.',
      lowDesc: 'Design preferences aur optional improvements.',
      custom: 'Custom',
      copy: 'Copy',
      edit: 'Edit',
      clientVerified: 'Client Answer (Verified Source):',
      updateClient: 'Client Answer Update Karein',
      recordClient: 'Client Answer Record Karein',
      answerPlaceholder: 'Example: Budget Rs 15,000 hai. Deadline 30 May 2027 hai.',
      updateAnswer: 'Update Answer',
      submitAnswer: 'Submit Answer',
      delete: 'Delete',
      noQuestions: 'Copy karne ke liye koi question nahi hai.',
      allCopied: 'Saare client questions copy ho gaye!',
      questionCopied: 'Question copy ho gaya!',
      enterQuestion: 'Pehle question enter karein.',
      customAdded: 'Custom question add ho gaya.',
      editPrompt: 'Clarification question edit karein:',
      questionUpdated: 'Question update ho gaya.',
      enterAnswer: 'Submit karne se pehle client answer enter karein.',
      saving: 'Saving...',
      deleteConfirm: 'Kya ye client answer delete karke requirements recalculate karni hain?'
    },

    mr: {
      emptyTitle: 'अद्याप स्पष्टीकरणासाठी प्रश्न नाहीत',
      emptyMessage: 'High, Medium आणि Low प्राधान्याचे प्रश्न तयार करण्यासाठी क्लायंटच्या विनंतीचे विश्लेषण करा.',
      openAnalyzer: 'विनंती विश्लेषक उघडा',
      title: 'क्लायंट प्रश्न आणि उत्तर प्रक्रिया',
      subtitle: 'प्राधान्यक्रमानुसार प्रश्न क्लायंटला पाठवा आणि त्यांची उत्तरे खाली नोंदवा. उत्तरे स्वतंत्रपणे Client Answer म्हणून सेव्ह होतात. मूळ विनंती बदलली जात नाही.',
      copyAll: 'सर्व प्रश्न कॉपी करा',
      saveQuestions: 'प्रश्न सेव्ह करा',
      saveProject: 'उत्तर प्रक्रिया सुरू करण्यासाठी प्रोजेक्ट सेव्ह करा',
      saveFirst: 'प्रथम हा प्रोजेक्ट सेव्ह करा',
      saveWarning: 'जेणेकरून क्लायंटची उत्तरे MongoDB मध्ये सेव्ह होतील आणि आवश्यकता व तयारीची स्थिती आपोआप पुन्हा मोजली जाईल.',
      addCustom: 'स्वतःचा प्रश्न जोडा',
      customPlaceholder: 'उदा. लॉन्चपूर्वी तुम्ही होस्टिंगची माहिती द्याल का?',
      priority: 'प्राधान्य',
      addQuestion: 'प्रश्न जोडा',
      high: 'उच्च प्राधान्य',
      medium: 'मध्यम प्राधान्य',
      low: 'कमी प्राधान्य',
      highDesc: 'कामाची व्याप्ती, आवश्यक वैशिष्ट्ये, विसंगती आणि अंतिम तारीख.',
      mediumDesc: 'अंदाजपत्रक, जबाबदाऱ्या, मर्यादा आणि पूर्णत्वाचे निकष.',
      lowDesc: 'डिझाइनची आवड आणि ऐच्छिक सुधारणा.',
      custom: 'स्वतःचा प्रश्न',
      copy: 'कॉपी करा',
      edit: 'संपादित करा',
      clientVerified: 'क्लायंटचे उत्तर (सत्यापित स्रोत):',
      updateClient: 'क्लायंटचे उत्तर अपडेट करा',
      recordClient: 'क्लायंटचे उत्तर नोंदवा',
      answerPlaceholder: 'उदा. बजेट 15,000 रुपये आहे. अंतिम तारीख 30 मे 2027 आहे.',
      updateAnswer: 'उत्तर अपडेट करा',
      submitAnswer: 'उत्तर सबमिट करा',
      delete: 'हटवा',
      noQuestions: 'कॉपी करण्यासाठी प्रश्न उपलब्ध नाहीत.',
      allCopied: 'सर्व क्लायंट प्रश्न कॉपी झाले!',
      questionCopied: 'प्रश्न कॉपी झाला!',
      enterQuestion: 'प्रथम प्रश्न लिहा.',
      customAdded: 'स्वतःचा प्रश्न जोडला गेला.',
      editPrompt: 'स्पष्टीकरणाचा प्रश्न संपादित करा:',
      questionUpdated: 'प्रश्न अपडेट झाला.',
      enterAnswer: 'सबमिट करण्यापूर्वी क्लायंटचे उत्तर लिहा.',
      saving: 'सेव्ह होत आहे...',
      deleteConfirm: 'हे क्लायंटचे उत्तर हटवून आवश्यकतांची पुन्हा गणना करायची आहे का?'
    }
  };

  function getTranslations() {
    const language = global.BrieflyI18n?.getLanguage() || 'en';
    return translations[language] || translations.en;
  }

  function renderQuestions(container, state, callbacks) {
    const analysis = state.currentAnalysis;
    const t = getTranslations();

    if (!analysis) {
      container.innerHTML = `
        <div class="card empty-state">
          <h3>${escapeHtml(t.emptyTitle)}</h3>
          <p>${escapeHtml(t.emptyMessage)}</p>
          <button type="button" class="btn btn-primary" id="btn-q-analyze">
            ${escapeHtml(t.openAnalyzer)}
          </button>
        </div>
      `;

      container.querySelector('#btn-q-analyze').addEventListener('click', () => {
        callbacks.onNavigate('analyzer');
      });
      return;
    }

    const questions = analysis.questions || [];
    const answers = state.activeAnswers || [];
    const answerByQuestionId = new Map();

    for (const answer of answers) {
      answerByQuestionId.set(String(answer.questionId), answer);
    }

    const isSaved = Boolean(state.activeProjectId);

    const groups = [
      {
        key: 'High',
        title: t.high,
        desc: t.highDesc
      },
      {
        key: 'Medium',
        title: t.medium,
        desc: t.mediumDesc
      },
      {
        key: 'Low',
        title: t.low,
        desc: t.lowDesc
      }
    ];

    container.innerHTML = `
      <div class="card">
        <div class="card-header">
          <div>
            <h2 class="card-title">${escapeHtml(t.title)}</h2>
            <p class="card-subtitle">${escapeHtml(t.subtitle)}</p>
          </div>

          <div style="display:flex; flex-wrap:wrap; gap:8px;">
            <button type="button" class="btn btn-secondary btn-sm" id="btn-copy-all-q">
              ${escapeHtml(t.copyAll)}
            </button>

            ${isSaved
        ? `<button type="button" class="btn btn-primary btn-sm" id="btn-save-questions">${escapeHtml(t.saveQuestions)}</button>`
        : `<button type="button" class="btn btn-primary btn-sm" id="btn-save-project-for-loop">${escapeHtml(t.saveProject)}</button>`
      }
          </div>
        </div>

        ${!isSaved
        ? `
              <div class="alert alert-warning">
                <span>
                  <strong>${escapeHtml(t.saveFirst)}</strong>
                  ${escapeHtml(t.saveWarning)}
                </span>
              </div>
            `
        : ''
      }

        <div style="display:flex; flex-wrap:wrap; gap:10px; margin-bottom:20px; align-items:flex-end;">
          <div style="flex:1; min-width:240px;">
            <label class="field-label" for="custom-q-input">${escapeHtml(t.addCustom)}</label>
            <input
              class="input"
              id="custom-q-input"
              placeholder="${escapeHtml(t.customPlaceholder)}"
              maxlength="1000"
            />
          </div>

          <div style="width:140px;">
            <label class="field-label" for="custom-q-priority">${escapeHtml(t.priority)}</label>
            <select class="select" id="custom-q-priority">
              <option value="High">${escapeHtml(t.high.replace(' Priority', ''))}</option>
              <option value="Medium" selected>${escapeHtml(t.medium.replace(' Priority', ''))}</option>
              <option value="Low">${escapeHtml(t.low.replace(' Priority', ''))}</option>
            </select>
          </div>

          <button type="button" class="btn btn-secondary" id="btn-add-custom-q">
            ${escapeHtml(t.addQuestion)}
          </button>
        </div>

        ${groups.map((group) => {
        const list = questions.filter(
          (question) => (question.priority || 'Medium') === group.key
        );

        if (list.length === 0) return '';

        return `
            <div style="margin-bottom:22px;">
              <div style="display:flex; align-items:center; gap:8px; margin-bottom:10px;">
                <span class="badge badge-${group.key.toLowerCase()}">
                  ${escapeHtml(group.title)} (${list.length})
                </span>
                <span class="field-hint" style="margin:0;">
                  ${escapeHtml(group.desc)}
                </span>
              </div>

              ${list.map((question) => {
          const answer = answerByQuestionId.get(String(question.id));

          return `
                  <div class="question-card" data-q-id="${escapeHtml(question.id)}">
                    <div class="question-head">
                      <span class="req-topic">
                        ${escapeHtml(question.topic || 'General')}
                        ${question.isCustom ? ` • ${escapeHtml(t.custom)}` : ''}
                      </span>

                      <div style="display:flex; flex-wrap:wrap; gap:6px;">
                        <button
                          type="button"
                          class="btn btn-ghost btn-sm"
                          data-copy-q="${escapeHtml(question.id)}"
                        >${escapeHtml(t.copy)}</button>

                        <button
                          type="button"
                          class="btn btn-ghost btn-sm"
                          data-edit-q="${escapeHtml(question.id)}"
                        >${escapeHtml(t.edit)}</button>
                      </div>
                    </div>

                    <p class="question-text">${escapeHtml(question.question)}</p>

                    <div class="answer-loop-box">
                      ${answer
              ? `
                            <div class="answer-saved-quote">
                              <strong>${escapeHtml(t.clientVerified)}</strong>
                              "${escapeHtml(answer.answerText)}"
                            </div>
                          `
              : ''
            }

                      <label class="field-label" style="font-size:0.8rem;">
                        ${escapeHtml(answer ? t.updateClient : t.recordClient)}
                      </label>

                      <div style="display:flex; flex-wrap:wrap; gap:8px; align-items:center;">
                        <input
                          type="text"
                          class="input"
                          style="flex:1; min-width:220px;"
                          data-answer-input="${escapeHtml(question.id)}"
                          value="${escapeHtml(answer ? answer.answerText : '')}"
                          placeholder="${escapeHtml(t.answerPlaceholder)}"
                          ${!isSaved ? 'disabled' : ''}
                        />

                        <button
                          type="button"
                          class="btn btn-primary btn-sm"
                          data-submit-answer="${escapeHtml(question.id)}"
                          data-answer-id="${escapeHtml(answer ? answer._id : '')}"
                          ${!isSaved ? 'disabled' : ''}
                        >${escapeHtml(answer ? t.updateAnswer : t.submitAnswer)}</button>

                        ${answer && isSaved
              ? `
                              <button
                                type="button"
                                class="btn btn-danger btn-sm"
                                data-delete-answer="${escapeHtml(answer._id)}"
                              >${escapeHtml(t.delete)}</button>
                            `
              : ''
            }
                      </div>
                    </div>
                  </div>
                `;
        }).join('')}
            </div>
          `;
      }).join('')}
      </div>
    `;

    // Copy all questions.
    container.querySelector('#btn-copy-all-q').addEventListener('click', () => {
      if (questions.length === 0) {
        showToast(t.noQuestions, 'info');
        return;
      }

      const text = groups
        .map((group) => {
          const list = questions.filter(
            (question) => (question.priority || 'Medium') === group.key
          );

          if (list.length === 0) return '';

          return `${group.title.toUpperCase()}\n` +
            list.map((question, index) => `${index + 1}. ${question.question}`).join('\n');
        })
        .filter(Boolean)
        .join('\n\n');

      copyText(text, t.allCopied);
    });

    // Save project button.
    const saveForLoop = container.querySelector('#btn-save-project-for-loop');

    if (saveForLoop) {
      saveForLoop.addEventListener('click', () => {
        callbacks.onOpenSaveModal();
      });
    }

    // Save questions button.
    const saveQBtn = container.querySelector('#btn-save-questions');

    if (saveQBtn) {
      saveQBtn.addEventListener('click', async () => {
        saveQBtn.disabled = true;
        saveQBtn.textContent = t.saving;

        try {
          await callbacks.onSaveQuestions(analysis.questions);
        } finally {
          saveQBtn.disabled = false;
          saveQBtn.textContent = t.saveQuestions;
        }
      });
    }

    // Add custom question.
    container.querySelector('#btn-add-custom-q').addEventListener('click', () => {
      const input = container.querySelector('#custom-q-input');
      const priority = container.querySelector('#custom-q-priority').value;
      const text = input.value.trim();

      if (!text) {
        showToast(t.enterQuestion, 'warning');
        return;
      }

      analysis.questions.push({
        id: `q_custom_${Date.now().toString(36)}`,
        topic: 'Custom',
        question: text,
        priority,
        isCustom: true,
        answered: false
      });

      input.value = '';
      showToast(t.customAdded, 'success');
      renderQuestions(container, state, callbacks);

      if (callbacks.onCountsChanged) {
        callbacks.onCountsChanged();
      }
    });

    // Copy single question.
    container.querySelectorAll('[data-copy-q]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const qId = btn.getAttribute('data-copy-q');
        const question = questions.find((item) => String(item.id) === qId);

        if (question) {
          copyText(question.question, t.questionCopied);
        }
      });
    });

    // Edit question.
    container.querySelectorAll('[data-edit-q]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const qId = btn.getAttribute('data-edit-q');
        const question = questions.find((item) => String(item.id) === qId);

        if (!question) return;

        const updated = window.prompt(t.editPrompt, question.question);

        if (updated !== null && updated.trim()) {
          question.question = updated.trim();
          showToast(t.questionUpdated, 'success');
          renderQuestions(container, state, callbacks);
        }
      });
    });

    // Submit / update Client Answer.
    container.querySelectorAll('[data-submit-answer]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const qId = btn.getAttribute('data-submit-answer');
        const existingAnswerId = btn.getAttribute('data-answer-id');

        const input = container.querySelector(
          `[data-answer-input="${CSS.escape(qId)}"]`
        );

        const answerText = input ? input.value.trim() : '';

        if (!answerText) {
          showToast(t.enterAnswer, 'warning');
          return;
        }

        btn.disabled = true;
        btn.textContent = t.saving;

        try {
          if (existingAnswerId) {
            await callbacks.onUpdateAnswer(existingAnswerId, answerText);
          } else {
            await callbacks.onAddAnswer(qId, answerText);
          }
        } finally {
          btn.disabled = false;
        }
      });
    });

    // Delete Client Answer.
    container.querySelectorAll('[data-delete-answer]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const answerId = btn.getAttribute('data-delete-answer');

        if (!window.confirm(t.deleteConfirm)) return;

        btn.disabled = true;

        try {
          await callbacks.onDeleteAnswer(answerId);
        } finally {
          btn.disabled = false;
        }
      });
    });
  }

  global.BrieflyQuestions = {
    renderQuestions
  };

})(window);
