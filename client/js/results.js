
/* ==========================================================================
   Briefly AI – Analysis Results View (Quote Lock + Source Highlighting)
   ========================================================================== */
(function (global) {
  'use strict';

  const { escapeHtml, escapeRegExp } = global.BrieflyAPI;

  // Multilingual text helper for Results page.

  const resultTranslations = {
    en: {
      noAnalysis: 'No Analysis Yet',
      openAnalyzer: 'Open Request Analyzer',
      noAnalysisDescription: 'Paste a client project request in the Request Analyzer to see Confirmed, Unclear, Missing, and Excluded requirements.',
      analysisResults: 'Analysis Results & Quote Lock',
      exportPdf: 'Export PDF',
      runAiReview: 'Run Gemini AI Second Reader',
      reviewing: 'Reviewing...',
      assistantThinking: 'Thinking...',
      askAssistant: 'Ask AI Project Assistant',
      collaboration: 'Shared Project Review',
      teamMembers: 'Team Members',
      comments: 'Comments & Suggestions',
      clientApproval: 'Client Approval',
      versionHistory: 'Project Brief Version History',
      loadingVersions: 'Loading version history...',
      compareVersions: 'Compare Versions',
      savedVersions: 'Saved Versions',
      restoreVersion: 'Restore This Version',
      comparing: 'Comparing...',
      restoring: 'Restoring...',
      before: 'Before',
      after: 'After',
      savedBrief: 'Saved project brief',
      unsavedBrief: 'Unsaved draft analysis — save to MongoDB to enable the persistent Client Answer Loop.',
      openEditor: 'Open Brief Editor',
      saveProject: 'Save Project',
      assistantPlaceholder: 'Ask anything about your project...',
      collaborationDescription: 'Collaborate with your team and get client approval before development.',
      loadingCollaboration: 'Loading collaboration details...',
      collaborationLoaded: 'Collaboration details loaded.',
      addMember: 'Add Team Member',
      memberEmail: 'Registered team member email',
      noMembers: 'No team members added yet.',
      noReviews: 'No reviews yet.',
      remove: 'Remove',
      accept: 'Accept',
      reject: 'Reject',
      writeComment: 'Write a comment or suggest a correction...',
      comment: 'Comment',
      suggestion: 'Suggestion',
      submitReview: 'Submit Review',
      clientEmail: 'Client email',
      generateApproval: 'Generate Approval Link',
      enterClientEmail: 'Please enter the client email.',
      approvalGenerated: 'Approval link generated. Valid for 7 days.',
      copyLink: 'Copy Link',
      approvalCopied: 'Approval link copied.',
      teamMemberAdded: 'Team member added.',
      unableAddMember: 'Unable to add team member.',
      unableRemoveMember: 'Unable to remove member.',
      reviewSubmitted: 'Review submitted.',
      unableSubmitReview: 'Unable to submit review.',
      unableUpdateReview: 'Unable to update review.',
      unableLoadCollaboration: 'Unable to load collaboration details.',
      contradictionWarning: 'Contradiction Warning',
      detected: 'Detected',
      originalRequest: 'Original Client Request (Highlighted)',
      confirmed: 'Confirmed',
      unclear: 'Unclear',
      missing: 'Missing',
      excluded: 'Excluded',
      all: 'All',
      noFilterMatch: 'No requirements match this filter.',
      quoteLockVerified: 'Quote Lock Verified',
      notProvided: 'Not Provided',
      needsVerification: 'Needs Verification',
      source: 'Source',
      originalRequestSource: 'Original Request',
      clientAnswerSource: 'Client Answer',
      geminiResults: 'Gemini AI Second Reader Results',
      fallbackActive: 'Rule-Based Fallback Active',
      model: 'Model',
      quoteSuggestions: 'Quote-Verified / Missing Suggestions (For Human Review)',
      humanReview: 'Human Review',
      rejectedSuggestions: 'AI suggestion(s) rejected by Quote Lock',
      rejectedDescription: 'These suggestions did not match an exact verbatim quote in your source text and were prevented from becoming Confirmed requirements.',
      versionDescription: 'Track changes, compare previous briefs, and restore an earlier version.',
      noVersions: 'No versions available yet. A new version is created whenever the saved project brief or client answers are updated.',
      version: 'Version',
      latest: 'Latest',
      projectUpdated: 'Project Updated',
      compareFrom: 'Compare from',
      compareWith: 'Compare with',
      selectDifferent: 'Please select two different versions.',
      compareFailed: 'Comparison failed.',
      couldNotCompare: 'Could not compare these versions.',
      added: 'Added',
      removed: 'Removed',
      modified: 'Modified',
      noModified: 'No modified requirements.',
      noRequirements: 'No requirements.',
      modifiedRequirement: 'Modified Requirement',
      briefChanges: 'Brief Field Changes',
      noBriefChanges: 'No brief field changes.',
      assistantUnavailable: 'Assistant is unavailable.',
      beforeLabel: 'Before:',
      afterLabel: 'After:'
    },

    hi: {
      noAnalysis: 'अभी कोई विश्लेषण नहीं है',
      openAnalyzer: 'अनुरोध विश्लेषक खोलें',
      noAnalysisDescription: 'आवश्यकताएँ देखने के लिए Request Analyzer में क्लाइंट प्रोजेक्ट अनुरोध पेस्ट करें।',
      analysisResults: 'विश्लेषण परिणाम और कोट लॉक',
      exportPdf: 'PDF निर्यात करें',
      runAiReview: 'Gemini AI सेकंड रीडर चलाएँ',
      reviewing: 'समीक्षा हो रही है...',
      assistantThinking: 'सोच रहा है...',
      askAssistant: 'AI प्रोजेक्ट असिस्टेंट से पूछें',
      collaboration: 'साझा प्रोजेक्ट समीक्षा',
      teamMembers: 'टीम के सदस्य',
      comments: 'टिप्पणियाँ और सुझाव',
      clientApproval: 'क्लाइंट की मंज़ूरी',
      versionHistory: 'प्रोजेक्ट ब्रीफ संस्करण इतिहास',
      loadingVersions: 'संस्करण इतिहास लोड हो रहा है...',
      compareVersions: 'संस्करणों की तुलना करें',
      savedVersions: 'सेव किए गए संस्करण',
      restoreVersion: 'यह संस्करण पुनर्स्थापित करें',
      comparing: 'तुलना हो रही है...',
      restoring: 'पुनर्स्थापित हो रहा है...',
      before: 'पहले',
      after: 'बाद में',
      savedBrief: 'सेव किया गया प्रोजेक्ट ब्रीफ',
      unsavedBrief: 'ड्राफ्ट विश्लेषण सेव नहीं है। Client Answer Loop के लिए MongoDB में सेव करें।',
      openEditor: 'ब्रीफ एडिटर खोलें',
      saveProject: 'प्रोजेक्ट सेव करें',
      assistantPlaceholder: 'अपने प्रोजेक्ट के बारे में कुछ भी पूछें...',
      collaborationDescription: 'अपनी टीम के साथ काम करें और डेवलपमेंट से पहले क्लाइंट की मंज़ूरी लें।',
      loadingCollaboration: 'सहयोग विवरण लोड हो रहा है...',
      collaborationLoaded: 'सहयोग विवरण लोड हो गया।',
      addMember: 'टीम सदस्य जोड़ें',
      memberEmail: 'रजिस्टर्ड टीम सदस्य का ईमेल',
      noMembers: 'अभी कोई टीम सदस्य नहीं जोड़ा गया है।',
      noReviews: 'अभी कोई समीक्षा नहीं है।',
      remove: 'हटाएँ',
      accept: 'स्वीकार करें',
      reject: 'अस्वीकार करें',
      writeComment: 'टिप्पणी लिखें या सुधार का सुझाव दें...',
      comment: 'टिप्पणी',
      suggestion: 'सुझाव',
      submitReview: 'समीक्षा सबमिट करें',
      clientEmail: 'क्लाइंट का ईमेल',
      generateApproval: 'मंज़ूरी लिंक बनाएँ',
      enterClientEmail: 'कृपया क्लाइंट का ईमेल दर्ज करें।',
      approvalGenerated: 'मंज़ूरी लिंक बन गया है। यह 7 दिनों तक मान्य है।',
      copyLink: 'लिंक कॉपी करें',
      approvalCopied: 'मंज़ूरी लिंक कॉपी हो गया।',
      teamMemberAdded: 'टीम सदस्य जोड़ दिया गया।',
      unableAddMember: 'टीम सदस्य नहीं जोड़ा जा सका।',
      unableRemoveMember: 'सदस्य हटाया नहीं जा सका।',
      reviewSubmitted: 'समीक्षा सबमिट हो गई।',
      unableSubmitReview: 'समीक्षा सबमिट नहीं हो सकी।',
      unableUpdateReview: 'समीक्षा अपडेट नहीं हो सकी।',
      unableLoadCollaboration: 'सहयोग विवरण लोड नहीं हो सका।',
      contradictionWarning: 'विरोधाभास चेतावनी',
      detected: 'पाया गया',
      originalRequest: 'मूल क्लाइंट अनुरोध (हाइलाइट किया गया)',
      confirmed: 'पुष्ट',
      unclear: 'अस्पष्ट',
      missing: 'अनुपलब्ध',
      excluded: 'हटाया गया',
      all: 'सभी',
      noFilterMatch: 'इस फ़िल्टर से कोई आवश्यकता मेल नहीं खाती।',
      quoteLockVerified: 'कोट लॉक सत्यापित',
      notProvided: 'प्रदान नहीं किया गया',
      needsVerification: 'सत्यापन आवश्यक',
      source: 'स्रोत',
      originalRequestSource: 'मूल अनुरोध',
      clientAnswerSource: 'क्लाइंट का उत्तर',
      geminiResults: 'Gemini AI सेकंड रीडर परिणाम',
      fallbackActive: 'नियम-आधारित विकल्प सक्रिय',
      model: 'मॉडल',
      quoteSuggestions: 'सत्यापित उद्धरण और अनुपलब्ध सुझाव (मानवीय समीक्षा के लिए)',
      humanReview: 'मानवीय समीक्षा',
      rejectedSuggestions: 'Quote Lock द्वारा AI सुझाव अस्वीकार किए गए',
      rejectedDescription: 'ये सुझाव आपके मूल टेक्स्ट के सटीक उद्धरण से मेल नहीं खाते, इसलिए इन्हें पुष्ट आवश्यकता नहीं बनाया गया।',
      versionDescription: 'बदलाव देखें, पुराने ब्रीफ की तुलना करें और पुराना संस्करण पुनर्स्थापित करें।',
      noVersions: 'अभी कोई संस्करण उपलब्ध नहीं है। ब्रीफ या क्लाइंट उत्तर अपडेट होने पर नया संस्करण बनेगा।',
      version: 'संस्करण',
      latest: 'नवीनतम',
      projectUpdated: 'प्रोजेक्ट अपडेट किया गया',
      compareFrom: 'इस संस्करण से तुलना करें',
      compareWith: 'इस संस्करण से तुलना करें',
      selectDifferent: 'कृपया दो अलग-अलग संस्करण चुनें।',
      compareFailed: 'तुलना विफल रही।',
      couldNotCompare: 'इन संस्करणों की तुलना नहीं हो सकी।',
      added: 'जोड़ा गया',
      removed: 'हटाया गया',
      modified: 'बदला गया',
      noModified: 'कोई बदली हुई आवश्यकता नहीं है।',
      noRequirements: 'कोई आवश्यकता नहीं है।',
      modifiedRequirement: 'बदली हुई आवश्यकता',
      briefChanges: 'ब्रीफ फ़ील्ड में बदलाव',
      noBriefChanges: 'ब्रीफ फ़ील्ड में कोई बदलाव नहीं है।',
      assistantUnavailable: 'असिस्टेंट उपलब्ध नहीं है।',
      beforeLabel: 'पहले:',
      afterLabel: 'बाद में:'
    },

    hinglish: {
      noAnalysis: 'Abhi koi analysis nahi hai',
      openAnalyzer: 'Request Analyzer kholo',
      noAnalysisDescription: 'Client project request ko Request Analyzer mein paste karo.',
      analysisResults: 'Analysis Results & Quote Lock',
      exportPdf: 'PDF Export karo',
      runAiReview: 'Gemini AI Second Reader chalao',
      reviewing: 'Review ho raha hai...',
      assistantThinking: 'Soch raha hai...',
      askAssistant: 'AI Project Assistant se poocho',
      collaboration: 'Shared Project Review',
      teamMembers: 'Team Members',
      comments: 'Comments & Suggestions',
      clientApproval: 'Client Approval',
      versionHistory: 'Project Brief Version History',
      loadingVersions: 'Version history load ho rahi hai...',
      compareVersions: 'Versions Compare karo',
      savedVersions: 'Saved Versions',
      restoreVersion: 'Ye Version Restore karo',
      comparing: 'Compare ho raha hai...',
      restoring: 'Restore ho raha hai...',
      before: 'Pehle',
      after: 'Baad mein',
      savedBrief: 'Saved project brief',
      unsavedBrief: 'Draft analysis save nahi hua hai. Client Answer Loop ke liye MongoDB mein save karo.',
      openEditor: 'Brief Editor kholo',
      saveProject: 'Project Save karo',
      assistantPlaceholder: 'Apne project ke baare mein kuch bhi poocho...',
      collaborationDescription: 'Apni team ke saath collaborate karo aur development se pehle client approval lo.',
      loadingCollaboration: 'Collaboration details load ho rahi hain...',
      collaborationLoaded: 'Collaboration details load ho gayi.',
      addMember: 'Team Member Add karo',
      memberEmail: 'Registered team member email',
      noMembers: 'Abhi koi team member add nahi hua hai.',
      noReviews: 'Abhi koi review nahi hai.',
      remove: 'Remove karo',
      accept: 'Accept karo',
      reject: 'Reject karo',
      writeComment: 'Comment likho ya correction suggest karo...',
      comment: 'Comment',
      suggestion: 'Suggestion',
      submitReview: 'Review Submit karo',
      clientEmail: 'Client email',
      generateApproval: 'Approval Link Generate karo',
      enterClientEmail: 'Please client email enter karo.',
      approvalGenerated: 'Approval link generate ho gaya. Ye 7 days tak valid hai.',
      copyLink: 'Link Copy karo',
      approvalCopied: 'Approval link copy ho gaya.',
      teamMemberAdded: 'Team member add ho gaya.',
      unableAddMember: 'Team member add nahi ho paya.',
      unableRemoveMember: 'Member remove nahi ho paya.',
      reviewSubmitted: 'Review submit ho gaya.',
      unableSubmitReview: 'Review submit nahi ho paya.',
      unableUpdateReview: 'Review update nahi ho paya.',
      unableLoadCollaboration: 'Collaboration details load nahi ho payi.',
      contradictionWarning: 'Contradiction Warning',
      detected: 'Detected',
      originalRequest: 'Original Client Request (Highlighted)',
      confirmed: 'Confirmed',
      unclear: 'Unclear',
      missing: 'Missing',
      excluded: 'Excluded',
      all: 'All',
      noFilterMatch: 'Is filter se koi requirement match nahi hui.',
      quoteLockVerified: 'Quote Lock Verified',
      notProvided: 'Not Provided',
      needsVerification: 'Verification zaroori hai',
      source: 'Source',
      originalRequestSource: 'Original Request',
      clientAnswerSource: 'Client Answer',
      geminiResults: 'Gemini AI Second Reader Results',
      fallbackActive: 'Rule-Based Fallback Active',
      model: 'Model',
      quoteSuggestions: 'Quote-Verified / Missing Suggestions (Human Review ke liye)',
      humanReview: 'Human Review',
      rejectedSuggestions: 'AI suggestions Quote Lock ne reject kiye',
      rejectedDescription: 'Ye suggestions original source ke exact quote se match nahi hue, isliye Confirmed requirements nahi bane.',
      versionDescription: 'Changes track karo, old briefs compare karo aur previous version restore karo.',
      noVersions: 'Abhi koi version available nahi hai. Brief ya client answers update hone par new version create hoga.',
      version: 'Version',
      latest: 'Latest',
      projectUpdated: 'Project Updated',
      compareFrom: 'Compare from',
      compareWith: 'Compare with',
      selectDifferent: 'Please do different versions select karo.',
      compareFailed: 'Comparison fail hua.',
      couldNotCompare: 'In versions ko compare nahi kar paye.',
      added: 'Added',
      removed: 'Removed',
      modified: 'Modified',
      noModified: 'Koi modified requirements nahi hain.',
      noRequirements: 'Koi requirements nahi hain.',
      modifiedRequirement: 'Modified Requirement',
      briefChanges: 'Brief Field Changes',
      noBriefChanges: 'Brief fields mein koi changes nahi hain.',
      assistantUnavailable: 'Assistant available nahi hai.',
      beforeLabel: 'Before:',
      afterLabel: 'After:'
    },

    mr: {
      noAnalysis: 'अजून विश्लेषण झालेले नाही',
      openAnalyzer: 'विनंती विश्लेषक उघडा',
      noAnalysisDescription: 'आवश्यकता पाहण्यासाठी Request Analyzer मध्ये क्लायंटची प्रोजेक्ट विनंती पेस्ट करा.',
      analysisResults: 'विश्लेषण निकाल आणि कोट लॉक',
      exportPdf: 'PDF निर्यात करा',
      runAiReview: 'Gemini AI सेकंड रीडर सुरू करा',
      reviewing: 'पुनरावलोकन सुरू आहे...',
      assistantThinking: 'विचार सुरू आहे...',
      askAssistant: 'AI प्रोजेक्ट असिस्टंटला विचारा',
      collaboration: 'सामायिक प्रोजेक्ट पुनरावलोकन',
      teamMembers: 'टीम सदस्य',
      comments: 'टिप्पण्या आणि सूचना',
      clientApproval: 'क्लायंटची मंजुरी',
      versionHistory: 'प्रोजेक्ट ब्रीफ आवृत्ती इतिहास',
      loadingVersions: 'आवृत्ती इतिहास लोड होत आहे...',
      compareVersions: 'आवृत्त्यांची तुलना करा',
      savedVersions: 'जतन केलेल्या आवृत्त्या',
      restoreVersion: 'ही आवृत्ती पुनर्संचयित करा',
      comparing: 'तुलना सुरू आहे...',
      restoring: 'पुनर्संचयित होत आहे...',
      before: 'आधी',
      after: 'नंतर',
      savedBrief: 'जतन केलेला प्रोजेक्ट ब्रीफ',
      unsavedBrief: 'ड्राफ्ट विश्लेषण जतन केलेले नाही. Client Answer Loop सुरू करण्यासाठी MongoDB मध्ये जतन करा.',
      openEditor: 'ब्रीफ एडिटर उघडा',
      saveProject: 'प्रोजेक्ट जतन करा',
      assistantPlaceholder: 'तुमच्या प्रोजेक्टबद्दल काहीही विचारा...',
      collaborationDescription: 'तुमच्या टीमसोबत काम करा आणि विकास सुरू करण्यापूर्वी क्लायंटची मंजुरी मिळवा.',
      loadingCollaboration: 'सहकार्याची माहिती लोड होत आहे...',
      collaborationLoaded: 'सहकार्याची माहिती लोड झाली.',
      addMember: 'टीम सदस्य जोडा',
      memberEmail: 'नोंदणीकृत टीम सदस्याचा ईमेल',
      noMembers: 'अद्याप कोणताही टीम सदस्य जोडलेला नाही.',
      noReviews: 'अद्याप कोणतेही पुनरावलोकन नाही.',
      remove: 'काढून टाका',
      accept: 'स्वीकारा',
      reject: 'नाकारा',
      writeComment: 'टिप्पणी लिहा किंवा दुरुस्ती सुचवा...',
      comment: 'टिप्पणी',
      suggestion: 'सूचना',
      submitReview: 'पुनरावलोकन सबमिट करा',
      clientEmail: 'क्लायंटचा ईमेल',
      generateApproval: 'मंजुरी लिंक तयार करा',
      enterClientEmail: 'कृपया क्लायंटचा ईमेल टाका.',
      approvalGenerated: 'मंजुरी लिंक तयार झाली. ती 7 दिवसांसाठी वैध आहे.',
      copyLink: 'लिंक कॉपी करा',
      approvalCopied: 'मंजुरी लिंक कॉपी झाली.',
      teamMemberAdded: 'टीम सदस्य जोडला गेला.',
      unableAddMember: 'टीम सदस्य जोडता आला नाही.',
      unableRemoveMember: 'सदस्य काढता आला नाही.',
      reviewSubmitted: 'पुनरावलोकन सबमिट झाले.',
      unableSubmitReview: 'पुनरावलोकन सबमिट करता आले नाही.',
      unableUpdateReview: 'पुनरावलोकन अपडेट करता आले नाही.',
      unableLoadCollaboration: 'सहकार्याची माहिती लोड करता आली नाही.',
      contradictionWarning: 'विरोधाभासाची सूचना',
      detected: 'आढळले',
      originalRequest: 'क्लायंटची मूळ विनंती (ठळक केलेली)',
      confirmed: 'पुष्टी झालेले',
      unclear: 'अस्पष्ट',
      missing: 'अनुपलब्ध',
      excluded: 'वगळलेले',
      all: 'सर्व',
      noFilterMatch: 'या फिल्टरशी जुळणारी कोणतीही आवश्यकता नाही.',
      quoteLockVerified: 'कोट लॉक सत्यापित',
      notProvided: 'दिलेली नाही',
      needsVerification: 'पडताळणी आवश्यक',
      source: 'स्रोत',
      originalRequestSource: 'मूळ विनंती',
      clientAnswerSource: 'क्लायंटचे उत्तर',
      geminiResults: 'Gemini AI सेकंड रीडरचे निकाल',
      fallbackActive: 'नियम-आधारित पर्याय सक्रिय',
      model: 'मॉडेल',
      quoteSuggestions: 'पडताळलेले कोट / अनुपलब्ध सूचना (मानवी पुनरावलोकनासाठी)',
      humanReview: 'मानवी पुनरावलोकन',
      rejectedSuggestions: 'Quote Lock ने AI सूचना नाकारल्या',
      rejectedDescription: 'या सूचना मूळ मजकुरातील अचूक कोटशी जुळल्या नाहीत, त्यामुळे त्या पुष्टी झालेल्या आवश्यकता बनू शकल्या नाहीत.',
      versionDescription: 'बदलांचा मागोवा घ्या, जुन्या ब्रीफची तुलना करा आणि जुनी आवृत्ती पुन्हा मिळवा.',
      noVersions: 'अद्याप कोणतीही आवृत्ती उपलब्ध नाही. ब्रीफ किंवा क्लायंटची उत्तरे अपडेट केल्यावर नवीन आवृत्ती तयार होईल.',
      version: 'आवृत्ती',
      latest: 'नवीनतम',
      projectUpdated: 'प्रोजेक्ट अपडेट केला',
      compareFrom: 'या आवृत्तीपासून तुलना करा',
      compareWith: 'या आवृत्तीशी तुलना करा',
      selectDifferent: 'कृपया दोन वेगवेगळ्या आवृत्त्या निवडा.',
      compareFailed: 'तुलना अयशस्वी झाली.',
      couldNotCompare: 'या आवृत्त्यांची तुलना करता आली नाही.',
      added: 'जोडलेले',
      removed: 'काढलेले',
      modified: 'बदललेले',
      noModified: 'बदललेल्या आवश्यकता नाहीत.',
      noRequirements: 'कोणत्याही आवश्यकता नाहीत.',
      modifiedRequirement: 'बदललेली आवश्यकता',
      briefChanges: 'ब्रीफमधील बदल',
      noBriefChanges: 'ब्रीफच्या फील्डमध्ये कोणतेही बदल नाहीत.',
      assistantUnavailable: 'असिस्टंट उपलब्ध नाही.',
      beforeLabel: 'आधी:',
      afterLabel: 'नंतर:'
    }
  };

  function rt(key) {
    const language = global.BrieflyI18n?.getLanguage?.() || 'en';

    return resultTranslations[language]?.[key]
      || resultTranslations.en[key]
      || key;
  }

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
        ${item.sourceQuote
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
          <h3>${rt('noAnalysis')}</h3>
          <p>${rt('noAnalysisDescription')}</p>
          <button type="button" class="btn btn-primary" id="btn-go-analyze">
            ${rt('openAnalyzer')}
          </button>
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
            <h2 class="card-title">${rt('analysisResults')}</h2>
            <p class="card-subtitle">
              ${state.activeProjectId ? 'Saved project brief (v' + escapeHtml(analysis.analysisVersion || 1) + ') • Original request stays immutable.' : 'Unsaved draft analysis — save to MongoDB to enable the persistent Client Answer Loop.'}
            </p>
          </div>
          <div style="display:flex; flex-wrap:wrap; gap:8px;">
          <button type="button" class="btn btn-secondary btn-sm" id="btn-export-pdf">
  ${rt('exportPdf')}
</button>
            <button type="button" class="btn btn-violet btn-sm" id="btn-run-ai-review">
              ${rt('runAiReview')}
            </button>
            <button type="button" class="btn btn-primary btn-sm" id="btn-save-from-results">

              ${state.activeProjectId ? 'Open Brief Editor' : 'Save Project'}
            </button>
          </div>

        </div>

        </div>

        ${state.activeProjectId
        ? `
          <div class="card" style="margin-top:20px;">
            <h3>${rt('askAssistant')}</h3>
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
              ${rt('askAssistant')}
            </button>
            <div id="project-assistant-output"></div>
          </div>
          `
        : ''
      }
        ${state.activeProjectId
        ? `
          <div class="card" id="collaboration-panel" style="margin-top:20px;">
            <h3>${rt('collaboration')}</h3>
            <p class="text-muted">
              Collaborate with your team and get client approval before development.
            </p>

            <div id="collaboration-status" class="text-muted">
              Loading collaboration details...
            </div>

            <div style="margin-top:18px;">
              <h4>${rt('teamMembers')}</h4>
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
              <h4>${rt('comments')}</h4>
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
              <h4>${rt('clientApproval')}</h4>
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
        ${contradictions.length > 0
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
          ${filteredItems.length > 0
        ? filteredItems.map(renderRequirementCard).join('')
        : '<p class="field-hint">No requirements match this filter.</p>'
      }
        </div>
      </div>

      ${aiReview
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
          ${(aiReview.verifiedSuggestions || []).length > 0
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
          ${(aiReview.rejectedSuggestions || []).length > 0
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
      ${state.activeProjectId
        ? `
        <div class="card" id="version-history-panel" style="margin-top:20px;">
          <h3>${rt('versionHistory')}</h3>
          <p class="text-muted">
            Track changes, compare previous briefs, and restore an earlier version.
          </p>

          <div id="version-history-content">
            ${rt('loadingVersions')}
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

          statusBox.textContent = rt('collaborationLoaded');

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
                  >${escapeHtml(rt('remove'))}</button>
                </div>
              `).join('')
            : `<p class="text-muted">${escapeHtml(rt('noMembers'))}</p>`;

          commentsBox.innerHTML = comments.length
            ? comments.map(comment => `
                <div class="req-card" style="margin-top:10px;">
                  <strong>${escapeHtml(comment.authorName)}</strong>
                  <span class="badge">${escapeHtml(comment.type)}</span>
                  <span class="badge">${escapeHtml(comment.status)}</span>
                  <p>${escapeHtml(comment.comment)}</p>
                  ${comment.status === 'open'
                ? `
                        <button type="button" class="btn btn-primary btn-sm"
                          data-comment-status="${escapeHtml(comment._id)}"
                          data-status="accepted">${escapeHtml(rt('accept'))}</button>
                        <button type="button" class="btn btn-danger btn-sm"
                          data-comment-status="${escapeHtml(comment._id)}"
                          data-status="rejected">${escapeHtml(rt('reject'))}</button>
                      `
                : ''
              }
                </div>
              `).join('')
            : `<p class="text-muted">${escapeHtml(rt('noReviews'))}</p>`;

        } catch (error) {
          statusBox.textContent = error.message || rt('unableLoadCollaboration');
        }
      }

      const memberForm = container.querySelector('#collaborator-form');

      memberForm.addEventListener('submit', async (event) => {
        event.preventDefault();

        const emailInput = container.querySelector('#collaborator-email');
        const submitBtn = memberForm.querySelector('button[type="submit"]');
        const email = emailInput.value.trim();
        if (!email) return;

        if (submitBtn) submitBtn.disabled = true;
        try {
          await collaborationAPI.addCollaborator(projectId, { email });
          emailInput.value = '';
          showCollaborationMessage(rt('teamMemberAdded'));
          await loadCollaboration();
        } catch (error) {
          showCollaborationMessage(error.message || rt('unableAddMember'), true);
        } finally {
          if (submitBtn) submitBtn.disabled = false;
        }
      });

      membersBox.addEventListener('click', async (event) => {
        const button = event.target.closest('[data-remove-member]');
        if (!button) return;

        button.disabled = true;
        try {
          await collaborationAPI.removeCollaborator(
            projectId,
            button.dataset.removeMember
          );
          await loadCollaboration();
        } catch (error) {
          showCollaborationMessage(error.message || rt('unableRemoveMember'), true);
          button.disabled = false;
        }
      });

      const commentForm = container.querySelector('#review-comment-form');

      commentForm.addEventListener('submit', async (event) => {
        event.preventDefault();

        const commentInput = container.querySelector('#review-comment');
        const typeInput = container.querySelector('#review-comment-type');
        const submitBtn = commentForm.querySelector('button[type="submit"]');
        const commentText = commentInput.value.trim();
        if (!commentText) return;

        if (submitBtn) submitBtn.disabled = true;
        try {
          await collaborationAPI.addReviewComment(projectId, {
            comment: commentText,
            type: typeInput.value
          });

          commentInput.value = '';
          showCollaborationMessage(rt('reviewSubmitted'));
          await loadCollaboration();
        } catch (error) {
          showCollaborationMessage(error.message || rt('unableSubmitReview'), true);
        } finally {
          if (submitBtn) submitBtn.disabled = false;
        }
      });

      commentsBox.addEventListener('click', async (event) => {
        const button = event.target.closest('[data-comment-status]');
        if (!button) return;

        button.disabled = true;
        try {
          await collaborationAPI.updateReviewComment(
            projectId,
            button.dataset.commentStatus,
            { status: button.dataset.status }
          );
          await loadCollaboration();
        } catch (error) {
          showCollaborationMessage(error.message || rt('unableUpdateReview'), true);
          button.disabled = false;
        }
      });

      const clientLinkButton = container.querySelector('#btn-create-client-link');

      clientLinkButton.addEventListener('click', async () => {
        const email = container.querySelector('#client-review-email').value.trim();
        const output = container.querySelector('#client-review-link-output');

        if (!email) {
          output.textContent = rt('enterClientEmail');
          return;
        }

        clientLinkButton.disabled = true;
        try {
          const result = await collaborationAPI.createClientReviewLink(
            projectId,
            { clientEmail: email }
          );

          const url = result.reviewUrl;

          output.innerHTML = `
            <p>${escapeHtml(rt('approvalGenerated'))}</p>
            <input class="form-control" readonly value="${escapeHtml(url)}" />
            <button type="button" id="btn-copy-client-link"
              class="btn btn-primary btn-sm">${escapeHtml(rt('copyLink'))}</button>
          `;

          output.querySelector('#btn-copy-client-link').addEventListener('click', () => {
            collaborationAPI.copyText(url, rt('approvalCopied'));
          });

        } catch (error) {
          output.textContent = error.message || rt('unableLoadCollaboration');
        } finally {
          clientLinkButton.disabled = false;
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
        exportBriefPdf(state);
      });
    }

    const aiBtn = container.querySelector('#btn-run-ai-review');

    aiBtn.addEventListener('click', async () => {
      aiBtn.disabled = true;
      aiBtn.innerHTML = `<span class="spinner"></span> ${rt('reviewing')}`;
      try {
        await callbacks.onRunAiReview();
      } finally {
        aiBtn.disabled = false;
        aiBtn.textContent = rt('runAiReview');
      }
    });

    const versionHistoryContent = container.querySelector(
      '#version-history-content'
    );

    if (versionHistoryContent && callbacks.onLoadVersions) {
      async function loadVersionHistory() {
        versionHistoryContent.textContent = rt('loadingVersions');

        const versions = await callbacks.onLoadVersions();

        if (!versions || versions.length === 0) {
          versionHistoryContent.innerHTML = `
      <p class="text-muted">
        ${escapeHtml(rt('noVersions'))}
      </p>
    `;
          return;
        }

        const sortedVersions = [...versions].sort(
          (a, b) => b.versionNumber - a.versionNumber
        );

        const options = sortedVersions.map((version) => `
    <option value="${version.versionNumber}">
      ${escapeHtml(rt('version'))} ${version.versionNumber}
    </option>
  `).join('');

        versionHistoryContent.innerHTML = `
    <div style="display:flex; flex-wrap:wrap; gap:12px; margin-bottom:18px;">
      <div style="flex:1; min-width:140px;">
        <label for="version-from">${escapeHtml(rt('compareFrom'))}</label>
        <select id="version-from" class="form-control">
          ${options}
        </select>
      </div>

      <div style="flex:1; min-width:140px;">
        <label for="version-to">${escapeHtml(rt('compareWith'))}</label>
        <select id="version-to" class="form-control">
          ${options}
        </select>
      </div>
    </div>

    <button type="button" class="btn btn-primary btn-sm"
      id="btn-compare-versions"
      ${sortedVersions.length < 2 ? 'disabled' : ''}>
      ${rt('compareVersions')}
    </button>

    <div id="version-comparison-output" style="margin-top:18px;"></div>

    <hr />

    <h4>${rt('savedVersions')}</h4>

    <div id="version-list">
      ${sortedVersions.map((version, index) => `
        <div class="req-card" style="margin-top:10px;">
          <div style="display:flex; justify-content:space-between; gap:10px; flex-wrap:wrap;">
            <strong>
              ${escapeHtml(rt('version'))} ${escapeHtml(version.versionNumber)}
              ${index === 0 ? `(${escapeHtml(rt('latest'))})` : ''}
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
            ${escapeHtml(version.reason || rt('projectUpdated'))}
          </p>

          ${index !== 0 ? `
            <button type="button"
              class="btn btn-secondary btn-sm"
              data-restore-version="${escapeHtml(version.versionNumber)}">
              ${rt('restoreVersion')}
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
            output.textContent = rt('selectDifferent');
            return;
          }

          compareButton.disabled = true;
          compareButton.textContent = rt('comparing');

          try {
            const comparison = await callbacks.onCompareVersions(from, to);

            if (!comparison) {
              output.textContent = rt('couldNotCompare');
              return;
            }

            const renderItems = (items) => {
              if (!items || !items.length) {
                return `<p class="text-muted">${escapeHtml(rt('noRequirements'))}</p>`;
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
            <strong>${escapeHtml(rt('modifiedRequirement'))}</strong>
            <p><strong>${escapeHtml(rt('beforeLabel'))}</strong>
              ${escapeHtml(item.before.extractedInfo || item.before.topic || '')}
            </p>
            <p><strong>${escapeHtml(rt('afterLabel'))}</strong>
              ${escapeHtml(item.after.extractedInfo || item.after.topic || '')}
            </p>
          </div>
        `).join('');

            const briefChanges = (comparison.briefChanges || [])
              .map((change) => `
          <div class="req-card" style="margin-top:8px;">
            <strong>${escapeHtml(change.field)}</strong>
            <p><strong>${escapeHtml(rt('beforeLabel'))}</strong> ${escapeHtml(change.before || '—')}</p>
            <p><strong>${escapeHtml(rt('afterLabel'))}</strong> ${escapeHtml(change.after || '—')}</p>
          </div>
        `).join('');

            output.innerHTML = `
        <h4>${escapeHtml(rt('compareVersions'))}: v${escapeHtml(comparison.fromVersion)}
          → v${escapeHtml(comparison.toVersion)}</h4>

        <h4>${escapeHtml(rt('added'))} (${comparison.requirements.added.length})</h4>
        ${renderItems(comparison.requirements.added)}

        <h4>${escapeHtml(rt('removed'))} (${comparison.requirements.removed.length})</h4>
        ${renderItems(comparison.requirements.removed)}

        <h4>${escapeHtml(rt('modified'))} (${comparison.requirements.modified.length})</h4>
        ${modifiedItems || `<p class="text-muted">${escapeHtml(rt('noModified'))}</p>`}

        <h4>${escapeHtml(rt('briefChanges'))} (${comparison.briefChanges.length})</h4>
        ${briefChanges || `<p class="text-muted">${escapeHtml(rt('noBriefChanges'))}</p>`}
      `;
          } catch (error) {
            output.textContent = error.message || rt('compareFailed');
          } finally {
            compareButton.disabled = false;
            compareButton.textContent = rt('compareVersions');
          }
        });

        versionHistoryContent.addEventListener('click', async (event) => {
          const restoreButton = event.target.closest('[data-restore-version]');

          if (!restoreButton) return;

          const versionNumber = restoreButton.getAttribute('data-restore-version');

          restoreButton.disabled = true;
          restoreButton.textContent = rt('restoring');

          try {
            await callbacks.onRestoreVersion(versionNumber);
          } finally {
            restoreButton.disabled = false;
            restoreButton.textContent = rt('restoreVersion');
          }
        });
      }

      loadVersionHistory();
    }

    const assistantBtn = container.querySelector('#btn-project-assistant');

    if (assistantBtn) {
      assistantBtn.addEventListener('click', async () => {
        const questionInput = container.querySelector('#project-assistant-question');
        const output = container.querySelector('#project-assistant-output');

        assistantBtn.disabled = true;
        assistantBtn.textContent = rt('assistantThinking');

        try {
          const question = questionInput?.value?.trim() || '';
          await callbacks.onProjectAssistant(question);
        } catch (error) {
          if (output) {
            output.textContent = error.message || rt('assistantUnavailable');
          }
        } finally {
          assistantBtn.disabled = false;
          assistantBtn.textContent = rt('askAssistant');
        }
      });
    }
  }

  function exportBriefPdf(state) {
    const analysis = state?.currentAnalysis;
    const sheet = document.getElementById('print-brief-sheet');
    if (!analysis || !sheet) {
      window.print();
      return;
    }

    const brief = analysis.brief || {};
    const readiness = analysis.readinessStatus || {};
    const confirmed = analysis.confirmedRequirements || [];
    const unclear = analysis.unclearRequirements || [];
    const missing = analysis.missingRequirements || [];
    const excluded = analysis.excludedRequirements || [];
    const contradictions = analysis.contradictions || [];
    const answers = state.activeAnswers || [];
    const generatedAt = new Date().toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });

    const renderReqList = (items) => {
      if (!items.length) return '<p>None recorded.</p>';
      return `<ul>${items.map((item) => `<li><strong>${escapeHtml(item.topic || 'Item')}:</strong> ${escapeHtml(item.extractedInfo || '')}${item.sourceQuote ? ` <em>("${escapeHtml(item.sourceQuote)}")</em>` : ''}</li>`).join('')}</ul>`;
    };

    sheet.innerHTML = `
      <div class="print-brief-header">
        <div>
          <div class="print-brief-brand">BRIEFLY AI — PROJECT REQUIREMENT BRIEF</div>
          <h1 class="print-brief-title">${escapeHtml(brief.projectTitle || analysis.projectTitle || 'Untitled Project')}</h1>
        </div>
        <div class="print-brief-meta">
          <div>Generated: ${escapeHtml(generatedAt)}</div>
          <div>Status: <strong>${escapeHtml(readiness.status || 'Not Ready')}</strong> (${escapeHtml(readiness.score ?? 0)}%)</div>
          <div>Version: v${escapeHtml(analysis.analysisVersion || 1)}</div>
        </div>
      </div>

      <div class="print-section">
        <h3>Project Overview</h3>
        <p>${escapeHtml(brief.overview || analysis.projectOverview || 'To be confirmed')}</p>
      </div>

      <div class="print-section">
        <h3>Objectives</h3>
        <p>${escapeHtml(brief.objectives || 'To be confirmed')}</p>
      </div>

      <div class="print-section">
        <h3>Scope &amp; Deliverables</h3>
        <p><strong>Scope:</strong> ${escapeHtml(brief.scope || 'To be confirmed')}</p>
        <p><strong>Deliverables:</strong> ${escapeHtml(brief.deliverables || 'To be confirmed')}</p>
      </div>

      <div class="print-section">
        <h3>Features &amp; Functional Requirements</h3>
        <p>${escapeHtml(brief.features || 'To be confirmed')}</p>
        ${renderReqList(confirmed)}
      </div>

      <div class="print-section">
        <h3>Constraints, Timeline &amp; Responsibilities</h3>
        <p><strong>Constraints &amp; Assumptions:</strong> ${escapeHtml(brief.constraints || 'To be confirmed')}</p>
        <p><strong>Timeline &amp; Deadlines:</strong> ${escapeHtml(brief.timeline || 'To be confirmed')}</p>
        <p><strong>Responsibilities:</strong> ${escapeHtml(brief.responsibilities || 'To be confirmed')}</p>
        <p><strong>Completion Criteria:</strong> ${escapeHtml(brief.completionCriteria || 'To be confirmed')}</p>
      </div>

      ${unclear.length ? `<div class="print-section"><h3>Unclear Requirements (${unclear.length})</h3>${renderReqList(unclear)}</div>` : ''}
      ${missing.length ? `<div class="print-section"><h3>Missing Information (${missing.length})</h3>${renderReqList(missing)}</div>` : ''}
      ${excluded.length ? `<div class="print-section"><h3>Excluded Scope (${excluded.length})</h3>${renderReqList(excluded)}</div>` : ''}
      ${contradictions.length ? `<div class="print-section"><h3>Contradiction Warnings (${contradictions.length})</h3><ul>${contradictions.map((c) => `<li><strong>${escapeHtml(c.topic)}:</strong> ${escapeHtml(c.message)}</li>`).join('')}</ul></div>` : ''}
      ${answers.length ? `<div class="print-section"><h3>Client Clarification Answers (${answers.length})</h3><ul>${answers.map((a) => `<li>${escapeHtml(a.answerText)}</li>`).join('')}</ul></div>` : ''}
    `;

    window.print();
  }

  global.BrieflyPrint = {
    exportPdf: exportBriefPdf
  };

  global.BrieflyResults = {
    renderResults
  };
})(window);
