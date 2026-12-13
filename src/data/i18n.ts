export type AppLanguage = 'en' | 'kn' | 'hi';

export const LANGUAGE_OPTIONS: Array<{ code: AppLanguage; label: string; shortLabel: string }> = [
  { code: 'en', label: 'English', shortLabel: 'EN' },
  { code: 'kn', label: 'ಕನ್ನಡ', shortLabel: 'ಕನ್ನಡ' },
  { code: 'hi', label: 'हिन्दी', shortLabel: 'हिन्दी' },
];

export interface TranslationBundle {
  nav: {
    overview: string;
    scanner: string;
    tools: string;
    report: string;
    profile: string;
    admin: string;
    signIn: string;
    signOut: string;
    openWorkspace: string;
    publicOverview: string;
    watchWalkthrough: string;
    reduceMotion: string;
  };
  hero: {
    kicker: string;
    title: string;
    subtitle: string;
    launchScanner: string;
    browseTools: string;
    signInConsole: string;
    whyMatters: string;
  };
  landing: {
    howProtects: string;
    howProtectsTitle: string;
    leakSectionKicker: string;
    leakSectionTitle: string;
    leakSectionDesc: string;
    reasonCause: string;
    companyProblem: string;
    fixLabel: string;
    videoSectionKicker: string;
    videoSectionTitle: string;
    videoLoopNote: string;
  };
  scanner: {
    title: string;
    subtitle: string;
    retentionNote: string;
    samplesLabel: string;
    draftLabel: string;
    placeholder: string;
    clearDraft: string;
    scanPrompt: string;
    analyzing: string;
    emptyTitle: string;
    emptyDesc: string;
    copyRedacted: string;
    copiedRedacted: string;
    sendToTeam: string;
    highlighted: string;
    redactedCopy: string;
    blackout: string;
    matchedPatterns: string;
    impactHeading: string;
    impactSub: string;
    causeLabel: string;
    problemLabel: string;
    actionLabel: string;
  };
  tools: {
    title: string;
    subtitle: string;
    addTool: string;
    searchPlaceholder: string;
    all: string;
    approved: string;
    restricted: string;
    blocked: string;
    tapHint: string;
  };
  video: {
    officialAdTitle: string;
    loopSubtitle: string;
    tapForAudio: string;
    audioOn: string;
    soundOff: string;
    soundOn: string;
    whyTab: string;
    howTab: string;
    tryScanner: string;
    subtitlesLabel: string;
  };
}

export const TRANSLATIONS: Record<AppLanguage, TranslationBundle> = {
  en: {
    nav: {
      overview: 'Overview',
      scanner: 'Prompt Scanner',
      tools: 'Tool Policy',
      report: 'Report Incident',
      profile: 'Profile & History',
      admin: 'Admin Analytics',
      signIn: 'Sign In',
      signOut: 'Sign Out',
      openWorkspace: 'Open Workspace',
      publicOverview: 'Public Overview',
      watchWalkthrough: 'Watch Walkthrough',
      reduceMotion: 'Reduce Motion',
    },
    hero: {
      kicker: 'Shadow AI Prevention & Tool Governance',
      title: 'Stop confidential data before it enters unapproved AI prompts.',
      subtitle:
        'Employees paste API keys, database URLs, payment cards, Aadhaar, and PAN identifiers into public AI tools every day. ShadowGuard inspects drafts locally, blacks out sensitive tokens, and governs tool access without storing raw secrets.',
      launchScanner: 'Launch Prompt Scanner',
      browseTools: 'Browse Tool Policies',
      signInConsole: 'Sign In to Console',
      whyMatters: 'Why this matters:',
    },
    landing: {
      howProtects: 'How ShadowGuard Protects Teams',
      howProtectsTitle: 'Practical guardrails built for engineering, legal, and operations.',
      leakSectionKicker: 'Leak Cause & Company Impact',
      leakSectionTitle: 'What happens to the company when each type of prompt data leaks.',
      leakSectionDesc:
        'Every pattern detected by ShadowGuard maps to a concrete exposure cause and organizational consequence.',
      reasonCause: 'Reason / Cause',
      companyProblem: 'Company Problem',
      fixLabel: 'Fix:',
      videoSectionKicker: 'Featured Commercial & Product Walkthrough',
      videoSectionTitle: 'See why ShadowGuard was built and how it stops leaks in seconds.',
      videoLoopNote: 'Playing automatically in a continuous loop',
    },
    scanner: {
      title: 'Prompt Leak Scanner',
      subtitle:
        'Inspect draft prompts for API keys, credentials, database URLs, cards, Aadhaar, PAN, and confidential tags before pasting into an AI tool.',
      retentionNote: 'Raw secrets discarded · Only sanitized history & scores saved',
      samplesLabel: 'Sample drafts:',
      draftLabel: 'Draft Prompt',
      placeholder:
        'Paste your draft prompt here to check for secrets, personal identifiers, or confidential labels...',
      clearDraft: 'Clear Draft',
      scanPrompt: 'Scan Draft Prompt',
      analyzing: 'Analyzing...',
      emptyTitle: 'Ready to inspect your draft',
      emptyDesc:
        'Select a sample draft or paste your own text on the left to calculate a risk score and generate a sanitized copy.',
      copyRedacted: 'Copy Redacted',
      copiedRedacted: 'Copied Redacted',
      sendToTeam: 'Send to Team',
      highlighted: 'Highlighted',
      redactedCopy: 'Redacted Copy',
      blackout: 'Blackout',
      matchedPatterns: 'Matched Patterns',
      impactHeading: 'Why This Prompt Leak Hurts the Company',
      impactSub:
        'Cause of exposure and real business impact for each sensitive data type found in your draft.',
      causeLabel: 'Reason / Cause of Exposure',
      problemLabel: 'Company Problem Caused',
      actionLabel: 'Action:',
    },
    tools: {
      title: 'AI Tool Policy Registry',
      subtitle:
        'Verify whether an AI platform is approved, restricted to sanitized inputs, or blocked on corporate networks.',
      addTool: 'Add AI Tool',
      searchPlaceholder: 'Search tools or vendors...',
      all: 'All',
      approved: 'Approved',
      restricted: 'Restricted',
      blocked: 'Blocked',
      tapHint: 'Click any tool card to inspect policy details',
    },
    video: {
      officialAdTitle: 'Sheru Bhai · ShadowGuard Official Ad',
      loopSubtitle: 'Playing automatically in loop',
      tapForAudio: 'Tap speaker for audio',
      audioOn: 'Audio on',
      soundOff: 'Sound Off',
      soundOn: 'Sound On',
      whyTab: 'Why Sheru Uses ShadowGuard',
      howTab: 'How Sheru Uses It',
      tryScanner: 'Try Live Prompt Scanner',
      subtitlesLabel: 'Language',
    },
  },
  kn: {
    nav: {
      overview: 'ಅವಲೋಕನ',
      scanner: 'ಪ್ರಾಂಪ್ಟ್ ಸ್ಕ್ಯಾನರ್',
      tools: 'AI ಟೂಲ್ ನೀತಿ',
      report: 'ಘಟನೆ ವರದಿ',
      profile: 'ಪ್ರೊಫೈಲ್ ಮತ್ತು ಇತಿಹಾಸ',
      admin: 'ನಿರ್ವಾಹಕ ವಿಶ್ಲೇಷಣೆ',
      signIn: 'ಸೈನ್ ಇನ್',
      signOut: 'ಸೈನ್ ಔಟ್',
      openWorkspace: 'ವರ್ಕ್‌ಸ್ಪೇಸ್ ತೆರೆಯಿರಿ',
      publicOverview: 'ಸಾರ್ವಜನಿಕ ಪುಟ',
      watchWalkthrough: 'ವೀಡಿಯೊ ನೋಡಿ',
      reduceMotion: 'ಚಲನೆ ಕಡಿಮೆ ಮಾಡಿ',
    },
    hero: {
      kicker: 'ಶ್ಯಾಡೋ AI ತಡೆ ಮತ್ತು ಟೂಲ್ ನಿಯಂತ್ರಣ',
      title: 'ಅನುಮೋದಿತವಲ್ಲದ AI ಪ್ರಾಂಪ್ಟ್‌ಗಳಿಗೆ ಗೌಪ್ಯ ಡೇಟಾ ಹೋಗುವ ಮೊದಲೇ ತಡೆಯಿರಿ.',
      subtitle:
        'ಉದ್ಯೋಗಿಗಳು ಪ್ರತಿದಿನ API ಕೀಗಳು, ಡೇಟಾಬೇಸ್ URLಗಳು, ಕಾರ್ಡ್‌ಗಳು, ಆಧಾರ್ ಮತ್ತು PAN ಮಾಹಿತಿಯನ್ನು ಸಾರ್ವಜನಿಕ AI ಟೂಲ್‌ಗಳಲ್ಲಿ ಅಂಟಿಸುತ್ತಾರೆ. ShadowGuard ತಕ್ಷಣವೇ ರಹಸ್ಯಗಳನ್ನು ಮರೆಮಾಡಿ ಕಂಪನಿಯನ್ನು ರಕ್ಷಿಸುತ್ತದೆ.',
      launchScanner: 'ಪ್ರಾಂಪ್ಟ್ ಸ್ಕ್ಯಾನರ್ ತೆರೆಯಿರಿ',
      browseTools: 'AI ಟೂಲ್ ನೀತಿ ನೋಡಿ',
      signInConsole: 'ಕನ್ಸೋಲ್‌ಗೆ ಸೈನ್ ಇನ್ ಆಗಿ',
      whyMatters: 'ಇದು ಏಕೆ ಮುಖ್ಯ:',
    },
    landing: {
      howProtects: 'ShadowGuard ತಂಡಗಳನ್ನು ಹೇಗೆ ರಕ್ಷಿಸುತ್ತದೆ',
      howProtectsTitle: 'ಎಂಜಿನಿಯರಿಂಗ್, ಕಾನೂನು ಮತ್ತು ಕಾರ್ಯಾಚರಣೆ ತಂಡಗಳಿಗಾಗಿ ಭದ್ರತಾ ಕವಚ.',
      leakSectionKicker: 'ಸೋರಿಕೆಯ ಕಾರಣ ಮತ್ತು ಕಂಪನಿಯ ಮೇಲಿನ ಪರಿಣಾಮ',
      leakSectionTitle: 'ಪ್ರಾಂಪ್ಟ್‌ನಲ್ಲಿ ಪ್ರತಿಯೊಂದು ಡೇಟಾ ಸೋರಿಕೆಯಾದಾಗ ಕಂಪನಿಗೆ ಆಗುವ ತೊಂದರೆಗಳು.',
      leakSectionDesc:
        'ShadowGuard ಪತ್ತೆಹಚ್ಚುವ ಪ್ರತಿಯೊಂದು ಮಾಹಿತಿಯು ಕಂಪನಿಗೆ ಎಂತಹ ಅಪಾಯ ತರುತ್ತದೆ ಎಂಬುದನ್ನು ಇಲ್ಲಿ ನೋಡಿ.',
      reasonCause: 'ಕಾರಣ / ಮೂಲ',
      companyProblem: 'ಕಂಪನಿಗೆ ಆಗುವ ಸಮಸ್ಯೆ',
      fixLabel: 'ಪರಿಹಾರ:',
      videoSectionKicker: 'ಜಾಹೀರಾತು ಮತ್ತು ಬಳಕೆಯ ವೀಡಿಯೊ',
      videoSectionTitle: 'ಶೇರು ಭಾಯ್ ShadowGuard ಅನ್ನು ಏಕೆ ಮತ್ತು ಹೇಗೆ ಬಳಸುತ್ತಾರೆ ನೋಡಿ.',
      videoLoopNote: 'ಸ್ವಯಂಚಾಲಿತವಾಗಿ ನಿರಂತರವಾಗಿ ಪ್ಲೇ ಆಗುತ್ತಿದೆ',
    },
    scanner: {
      title: 'ಪ್ರಾಂಪ್ಟ್ ಲೀಕ್ ಸ್ಕ್ಯಾನರ್',
      subtitle:
        'AI ಟೂಲ್‌ನಲ್ಲಿ ಅಂಟಿಸುವ ಮೊದಲು API ಕೀಗಳು, ಪಾಸ್‌ವರ್ಡ್‌ಗಳು, DB URLಗಳು, ಕಾರ್ಡ್, ಆಧಾರ್ ಮತ್ತು PAN ಮಾಹಿತಿಯನ್ನು ಪರಿಶೀಲಿಸಿ.',
      retentionNote: 'ಅಸಲಿ ರಹಸ್ಯಗಳನ್ನು ಉಳಿಸಲಾಗುವುದಿಲ್ಲ · ಸುರಕ್ಷಿತ ನಕಲು ಮಾತ್ರ ಉಳಿಯುತ್ತದೆ',
      samplesLabel: 'ಮಾದರಿ ಪ್ರಾಂಪ್ಟ್‌ಗಳು:',
      draftLabel: 'ಡ್ರಾಫ್ಟ್ ಪ್ರಾಂಪ್ಟ್',
      placeholder: 'ರಹಸ್ಯಗಳು ಅಥವಾ ವೈಯಕ್ತಿಕ ಮಾಹಿತಿಯನ್ನು ಪರಿಶೀಲಿಸಲು ನಿಮ್ಮ ಪ್ರಾಂಪ್ಟ್ ಇಲ್ಲಿ ಅಂಟಿಸಿ...',
      clearDraft: 'ಅಳಿಸಿ',
      scanPrompt: 'ಪ್ರಾಂಪ್ಟ್ ಸ್ಕ್ಯಾನ್ ಮಾಡಿ',
      analyzing: 'ಪರಿಶೀಲಿಸಲಾಗುತ್ತಿದೆ...',
      emptyTitle: 'ನಿಮ್ಮ ಪ್ರಾಂಪ್ಟ್ ಪರಿಶೀಲಿಸಲು ಸಿದ್ಧವಾಗಿದೆ',
      emptyDesc: 'ಅಪಾಯದ ಸ್ಕೋರ್ ಮತ್ತು ಸುರಕ್ಷಿತ ನಕಲು ಪಡೆಯಲು ಎಡಭಾಗದಲ್ಲಿ ಪ್ರಾಂಪ್ಟ್ ಅಂಟಿಸಿ.',
      copyRedacted: 'ಸುರಕ್ಷಿತ ನಕಲು ಕಾಪಿ ಮಾಡಿ',
      copiedRedacted: 'ಕಾಪಿ ಮಾಡಲಾಗಿದೆ',
      sendToTeam: 'ತಂಡಕ್ಕೆ ಕಳುಹಿಸಿ',
      highlighted: 'ಗುರುತಿಸಿದ ಭಾಗ',
      redactedCopy: 'ಸುರಕ್ಷಿತ ನಕಲು',
      blackout: 'ಬ್ಲ್ಯಾಕ್‌ಔಟ್',
      matchedPatterns: 'ಪತ್ತೆಯಾದ ರಹಸ್ಯ ಮಾದರಿಗಳು',
      impactHeading: 'ಈ ಮಾಹಿತಿ ಸೋರಿಕೆಯಿಂದ ಕಂಪನಿಗೆ ಆಗುವ ನಷ್ಟ',
      impactSub: 'ನಿಮ್ಮ ಪ್ರಾಂಪ್ಟ್‌ನಲ್ಲಿ ಕಂಡುಬಂದ ಪ್ರತಿಯೊಂದು ಡೇಟಾದ ಕಾರಣ ಮತ್ತು ಕಂಪನಿಯ ಮೇಲಿನ ಪರಿಣಾಮ.',
      causeLabel: 'ಸೋರಿಕೆಯ ಕಾರಣ',
      problemLabel: 'ಕಂಪನಿಗೆ ಆಗುವ ಸಮಸ್ಯೆ',
      actionLabel: 'ತಕ್ಷಣದ ಕ್ರಮ:',
    },
    tools: {
      title: 'AI ಟೂಲ್ ನೀತಿ ಪಟ್ಟಿ',
      subtitle: 'ಯಾವ AI ಟೂಲ್ ಅನುಮೋದಿತವಾಗಿದೆ, ನಿರ್ಬಂಧಿತವಾಗಿದೆ ಅಥವಾ ನಿಷೇಧಿಸಲಾಗಿದೆ ಎಂದು ಪರಿಶೀಲಿಸಿ.',
      addTool: 'ಹೊಸ AI ಟೂಲ್ ಸೇರಿಸಿ',
      searchPlaceholder: 'ಟೂಲ್ ಅಥವಾ ವೆಂಡರ್ ಹುಡುಕಿ...',
      all: 'ಎಲ್ಲಾ',
      approved: 'ಅನುಮೋದಿತ',
      restricted: 'ನಿರ್ಬಂಧಿತ',
      blocked: 'ನಿಷೇಧಿತ',
      tapHint: 'ನೀತಿ ವಿವರಗಳನ್ನು ನೋಡಲು ಯಾವುದೇ ಟೂಲ್ ಕಾರ್ಡ್ ಕ್ಲಿಕ್ ಮಾಡಿ',
    },
    video: {
      officialAdTitle: 'ಶೇರು ಭಾಯ್ · ShadowGuard ಅಧಿಕೃತ ಜಾಹೀರಾತು',
      loopSubtitle: 'ನಿರಂತರ ಲೂಪ್‌ನಲ್ಲಿ ಪ್ಲೇ ಆಗುತ್ತಿದೆ',
      tapForAudio: 'ಧ್ವನಿಗಾಗಿ ಸ್ಪೀಕರ್ ಒತ್ತಿ',
      audioOn: 'ಧ್ವನಿ ಆನ್',
      soundOff: 'ಧ್ವನಿ ಆಫ್',
      soundOn: 'ಧ್ವನಿ ಆನ್',
      whyTab: 'ಶೇರು ಭಾಯ್ ಏಕೆ ಬಳಸುತ್ತಾರೆ',
      howTab: 'ಹೇಗೆ ಬಳಸುವುದು',
      tryScanner: 'ಲೈವ್ ಸ್ಕ್ಯಾನರ್ ಪ್ರಯತ್ನಿಸಿ',
      subtitlesLabel: 'ಭಾಷೆ',
    },
  },
  hi: {
    nav: {
      overview: 'ओवरव्यू',
      scanner: 'प्रॉम्प्ट स्कैनर',
      tools: 'AI टूल पॉलिसी',
      report: 'घटना रिपोर्ट',
      profile: 'प्रोफ़ाइल और इतिहास',
      admin: 'एडमिन एनालिटिक्स',
      signIn: 'साइन इन',
      signOut: 'साइन आउट',
      openWorkspace: 'वर्कस्पेस खोलें',
      publicOverview: 'होम पेज',
      watchWalkthrough: 'वीडियो देखें',
      reduceMotion: 'मोशन कम करें',
    },
    hero: {
      kicker: 'शैडो AI रोकथाम और टूल गवर्नेंस',
      title: 'अस्वीकृत AI प्रॉम्प्ट में जाने से पहले ही गोपनीय डेटा को रोकें।',
      subtitle:
        'कर्मचारी रोज़ाना पब्लिक AI टूल्स में API कीज़, डेटाबेस URL, पेमेंट कार्ड, आधार और PAN पेस्ट कर देते हैं। ShadowGuard संवेदनशील डेटा को तुरंत ब्लैकआउट कर कंपनी को सुरक्षित रखता है।',
      launchScanner: 'प्रॉम्प्ट स्कैनर शुरू करें',
      browseTools: 'AI टूल पॉलिसी देखें',
      signInConsole: 'कंसोल में साइन इन करें',
      whyMatters: 'यह क्यों ज़रूरी है:',
    },
    landing: {
      howProtects: 'ShadowGuard टीमों की सुरक्षा कैसे करता है',
      howProtectsTitle: 'इंजीनियरिंग, लीगल और ऑपरेशंस टीमों के लिए व्यावहारिक सुरक्षा कवच।',
      leakSectionKicker: 'डेटा लीक का कारण और कंपनी पर असर',
      leakSectionTitle: 'प्रॉम्प्ट में अलग-अलग डेटा लीक होने पर कंपनी को क्या नुकसान होता है।',
      leakSectionDesc:
        'ShadowGuard द्वारा पकड़े गए हर डेटा पैटर्न का असली कारण और कंपनी पर पड़ने वाला प्रभाव देखें।',
      reasonCause: 'कारण / वजह',
      companyProblem: 'कंपनी को होने वाली समस्या',
      fixLabel: 'समाधान:',
      videoSectionKicker: 'टीवी विज्ञापन और प्रोडक्ट डेमो',
      videoSectionTitle: 'देखें शेरू भाई ShadowGuard का इस्तेमाल क्यों और कैसे करते हैं।',
      videoLoopNote: 'लगातार लूप में अपने आप चल रहा है',
    },
    scanner: {
      title: 'प्रॉम्प्ट लीक स्कैनर',
      subtitle:
        'किसी भी AI टूल में पेस्ट करने से पहले API कीज़, पासवर्ड, DB URL, कार्ड, आधार और PAN की जांच करें।',
      retentionNote: 'असली सीक्रेट्स सेव नहीं होते · केवल सुरक्षित रिडैक्टेड कॉपी सेव होती है',
      samplesLabel: 'सैंपल प्रॉम्प्ट:',
      draftLabel: 'ड्राफ्ट प्रॉम्प्ट',
      placeholder: 'सीक्रेट्स, पासवर्ड या निजी पहचान की जांच के लिए अपना प्रॉम्प्ट यहाँ पेस्ट करें...',
      clearDraft: 'साफ़ करें',
      scanPrompt: 'प्रॉम्प्ट स्कैन करें',
      analyzing: 'जांच हो रही है...',
      emptyTitle: 'आपका प्रॉम्प्ट जांच के लिए तैयार है',
      emptyDesc:
        'रिस्क स्कोर देखने और सुरक्षित कॉपी बनाने के लिए बाईं ओर टेक्स्ट पेस्ट करें या सैंपल चुनें।',
      copyRedacted: 'सुरक्षित कॉपी करें',
      copiedRedacted: 'कॉपी हो गया',
      sendToTeam: 'टीम को भेजें',
      highlighted: 'हाइलाइटेड',
      redactedCopy: 'सुरक्षित कॉपी',
      blackout: 'ब्लैकआउट',
      matchedPatterns: 'मिले हुए संवेदनशील पैटर्न',
      impactHeading: 'इस डेटा लीक से कंपनी को क्या नुकसान हो सकता है',
      impactSub: 'आपके प्रॉम्प्ट में मिले हर संवेदनशील डेटा का कारण और कंपनी पर पड़ने वाला असर।',
      causeLabel: 'लीक होने का कारण',
      problemLabel: 'कंपनी को होने वाली समस्या',
      actionLabel: 'त्वरित उपाय:',
    },
    tools: {
      title: 'AI टूल पॉलिसी रजिस्ट्री',
      subtitle:
        'जांचें कि कौन सा AI प्लेटफॉर्म कंपनी में स्वीकृत (Approved), सीमित (Restricted) या ब्लॉक (Blocked) है।',
      addTool: 'नया AI टूल जोड़ें',
      searchPlaceholder: 'टूल या कंपनी खोजें...',
      all: 'सभी',
      approved: 'स्वीकृत',
      restricted: 'सीमित',
      blocked: 'ब्लॉक',
      tapHint: 'पॉलिसी विस्तार से देखने के लिए किसी भी टूल कार्ड पर क्लिक करें',
    },
    video: {
      officialAdTitle: 'शेरू भाई · ShadowGuard ऑफिशियल विज्ञापन',
      loopSubtitle: 'लूप में लगातार चल रहा है',
      tapForAudio: 'आवाज़ के लिए स्पीकर दबाएं',
      audioOn: 'आवाज़ चालू',
      soundOff: 'आवाज़ बंद',
      soundOn: 'आवाज़ चालू',
      whyTab: 'शेरू भाई इसे क्यों चुनते हैं',
      howTab: 'शेरू भाई इसे कैसे इस्तेमाल करते हैं',
      tryScanner: 'लाइव स्कैनर आज़माएं',
      subtitlesLabel: 'भाषा',
    },
  },
};

export interface Mp4SubtitleCue {
  startSec: number;
  endSec: number;
  text: string;
}

export const SHERU_MP4_CAPTIONS: Record<AppLanguage, Mp4SubtitleCue[]> = {
  en: [
    {
      startSec: 0,
      endSec: 2.5,
      text: 'Sheru Bhai activates the ShadowGuard shield right from his smartphone.',
    },
    {
      startSec: 2.5,
      endSec: 5.5,
      text: '“If you want real security, you need ShadowGuard.”',
    },
    {
      startSec: 5.5,
      endSec: 9.0,
      text: '“Trust me — use this before pasting into any AI tool.”',
    },
  ],
  kn: [
    {
      startSec: 0,
      endSec: 2.5,
      text: 'ಶೇರು ಭಾಯ್ ತಮ್ಮ ಫೋನ್‌ನಿಂದಲೇ ShadowGuard ರಕ್ಷಣಾ ಕವಚವನ್ನು ಆನ್ ಮಾಡುತ್ತಾರೆ.',
    },
    {
      startSec: 2.5,
      endSec: 5.5,
      text: '“ನಿಮಗೆ ನಿಜವಾದ ಭದ್ರತೆ ಬೇಕಾದರೆ, ನಿಮಗೆ ShadowGuard ಬೇಕು.”',
    },
    {
      startSec: 5.5,
      endSec: 9.0,
      text: '“ನನ್ನನ್ನು ನಂಬಿ — ಯಾವುದೇ AI ಟೂಲ್ ಬಳಸುವ ಮುನ್ನ ಇದನ್ನು ಬಳಸಿ.”',
    },
  ],
  hi: [
    {
      startSec: 0,
      endSec: 2.5,
      text: 'शेरू भाई अपने स्मार्टफोन से तुरंत ShadowGuard सुरक्षा कवच चालू करते हैं।',
    },
    {
      startSec: 2.5,
      endSec: 5.5,
      text: '“अगर आपको असली सुरक्षा चाहिए, तो आपको ShadowGuard चाहिए।”',
    },
    {
      startSec: 5.5,
      endSec: 9.0,
      text: '“मुझ पर भरोसा करें — किसी भी AI टूल में पेस्ट करने से पहले इसका इस्तेमाल करें।”',
    },
  ],
};

export const SHERU_DUB_VOICEOVER: Record<AppLanguage, { bcp47: string; script: string }> = {
  en: {
    bcp47: 'en-US',
    script: 'If you want real security, you need ShadowGuard. Trust me, use this.',
  },
  kn: {
    bcp47: 'kn-IN',
    script: 'ನಿಮಗೆ ನಿಜವಾದ ಭದ್ರತೆ ಬೇಕಾದರೆ, ನಿಮಗೆ ಶ್ಯಾಡೋಗಾರ್ಡ್ ಬೇಕು. ನನ್ನನ್ನು ನಂಬಿ, ಇದನ್ನು ಬಳಸಿ.',
  },
  hi: {
    bcp47: 'hi-IN',
    script: 'अगर आपको असली सुरक्षा चाहिए, तो आपको शैडोगार्ड चाहिए। मुझ पर भरोसा करें, इसका इस्तेमाल करें।',
  },
};

export interface LocalizedWalkthroughScene {
  kicker: string;
  headline: string;
  sheruSpeech: string;
  caption: string;
}

export const WALKTHROUGH_SCENE_I18N: Record<
  AppLanguage,
  Record<string, LocalizedWalkthroughScene>
> = {
  en: {
    'how-1': {
      kicker: 'Step 01 · Paste & Scan',
      headline: 'First rule: drop the draft into ShadowGuard Scanner.',
      sheruSpeech: 'Step 1: Scan before pasting into any AI app!',
      caption:
        'Sheru Bhai scans drafts across 9 leak categories—API keys, passwords, DB URLs, cards, Aadhaar, PAN, emails, phones, and confidentiality tags.',
    },
    'how-2': {
      kicker: 'Step 02 · Blackout & Copy',
      headline: 'One click generates a clean redacted copy.',
      sheruSpeech: 'Risk dropped 92 to 0! One click and my draft is spotless.',
      caption:
        'High-risk matches trigger instant visual alerts and swap secrets for safe placeholders while discarding raw credentials.',
    },
    'how-3': {
      kicker: 'Step 03 · Tool Policy Registry',
      headline: 'Check Approved, Restricted, and Blocked AI tools.',
      sheruSpeech: 'Approved tools get the green light—blocked bots stay out!',
      caption:
        'Sheru Bhai sticks to Approved enterprise suites and avoids Blocked public tools that retain sensitive business inputs.',
    },
    'how-4': {
      kicker: 'Step 04 · Incident & Admin Charts',
      headline: 'Log slips fast and monitor 30-day exposure trends.',
      sheruSpeech: 'Full visibility, zero drama. ShadowGuard runs the show!',
      caption:
        'Employees report accidental shares in seconds while admins track 30-day MongoDB aggregation charts by severity, tool, and department.',
    },
  },
  kn: {
    'how-1': {
      kicker: 'ಹಂತ 01 · ಪೇಸ್ಟ್ ಮತ್ತು ಸ್ಕ್ಯಾನ್',
      headline: 'ಮೊದಲ ನಿಯಮ: ನಿಮ್ಮ ಡ್ರಾಫ್ಟ್ ಅನ್ನು ShadowGuard ಸ್ಕ್ಯಾನರ್‌ನಲ್ಲಿ ಪರಿಶೀಲಿಸಿ.',
      sheruSpeech: 'ಹಂತ 1: ಯಾವುದೇ AI ಆ್ಯಪ್‌ಗೆ ಹಾಕುವ ಮೊದಲು ಸ್ಕ್ಯಾನ್ ಮಾಡಿ!',
      caption:
        'ಶೇರು ಭಾಯ್ API ಕೀಗಳು, ಪಾಸ್‌ವರ್ಡ್‌ಗಳು, DB URL, ಕಾರ್ಡ್, ಆಧಾರ್ ಮತ್ತು PAN ಸೇರಿದಂತೆ 9 ಬಗೆಯ ಸೋರಿಕೆಗಳನ್ನು ಪರಿಶೀಲಿಸುತ್ತಾರೆ.',
    },
    'how-2': {
      kicker: 'ಹಂತ 02 · ಬ್ಲ್ಯಾಕ್‌ಔಟ್ ಮತ್ತು ಕಾಪಿ',
      headline: 'ಒಂದೇ ಕ್ಲಿಕ್‌ನಲ್ಲಿ ಸುರಕ್ಷಿತವಾದ ನಕಲು ಸಿದ್ಧವಾಗುತ್ತದೆ.',
      sheruSpeech: 'ರಿಸ್ಕ್ 92 ರಿಂದ 0 ಕ್ಕೆ ಇಳಿಯಿತು! ಒಂದೇ ಕ್ಲಿಕ್‌ನಲ್ಲಿ ಡ್ರಾಫ್ಟ್ ಸುರಕ್ಷಿತ!',
      caption:
        'ಹೆಚ್ಚಿನ ಅಪಾಯ ಕಂಡುಬಂದಾಗ ತಕ್ಷಣ ಎಚ್ಚರಿಕೆ ನೀಡುತ್ತದೆ ಮತ್ತು ಅಸಲಿ ರಹಸ್ಯಗಳನ್ನು ಸುರಕ್ಷಿತ ಪ್ಲೇಸ್‌ಹೋಲ್ಡರ್‌ಗಳಿಂದ ಬದಲಾಯಿಸುತ್ತದೆ.',
    },
    'how-3': {
      kicker: 'ಹಂತ 03 · AI ಟೂಲ್ ನೀತಿ',
      headline: 'ಅನುಮೋದಿತ, ನಿರ್ಬಂಧಿತ ಮತ್ತು ನಿಷೇಧಿತ AI ಟೂಲ್‌ಗಳನ್ನು ಪರಿಶೀಲಿಸಿ.',
      sheruSpeech: 'ಅನುಮೋದಿತ ಟೂಲ್‌ಗಳಿಗೆ ಮಾತ್ರ ಹಸಿರು ನಿಶಾನೆ — ಅಪಾಯಕಾರಿ ಬಾಟ್‌ಗಳು ಹೊರಗೆ!',
      caption:
        'ಶೇರು ಭಾಯ್ ಕಂಪನಿ ಅನುಮೋದಿಸಿದ ಸುರಕ್ಷಿತ AI ಟೂಲ್‌ಗಳನ್ನು ಮಾತ್ರ ಬಳಸುತ್ತಾರೆ ಮತ್ತು ನಿಷೇಧಿತ ಪಬ್ಲಿಕ್ ಬಾಟ್‌ಗಳನ್ನು ದೂರವಿಡುತ್ತಾರೆ.',
    },
    'how-4': {
      kicker: 'ಹಂತ 04 · ವರದಿ ಮತ್ತು ಡ್ಯಾಶ್‌ಬೋರ್ಡ್',
      headline: 'ಘಟನೆಗಳನ್ನು ವರದಿ ಮಾಡಿ ಮತ್ತು 30 ದಿನಗಳ ಟ್ರೆಂಡ್ ಗಮನಿಸಿ.',
      sheruSpeech: 'ಪೂರ್ಣ ನಿಯಂತ್ರಣ, ಶೂನ್ಯ ಟೆನ್ಷನ್! ShadowGuard ಸದಾ ರಕ್ಷಣೆಯಲ್ಲಿದೆ.',
      caption:
        'ಉದ್ಯೋಗಿಗಳು ತಕ್ಷಣ ಘಟನೆಗಳನ್ನು ವರದಿ ಮಾಡಬಹುದು ಮತ್ತು ನಿರ್ವಾಹಕರು 30 ದಿನಗಳ MongoDB ಚಾರ್ಟ್‌ಗಳನ್ನು ಪರಿಶೀಲಿಸಬಹುದು.',
    },
  },
  hi: {
    'how-1': {
      kicker: 'चरण 01 · पेस्ट और स्कैन',
      headline: 'पहला नियम: ड्राफ्ट को ShadowGuard स्कैनर में जांचें।',
      sheruSpeech: 'स्टेप 1: किसी भी AI ऐप में पेस्ट करने से पहले स्कैन करें!',
      caption:
        'शेरू भाई API कीज़, पासवर्ड, DB URL, कार्ड, आधार, PAN और गोपनीय टैग सहित 9 लीक श्रेणियों की तुरंत जांच करते हैं।',
    },
    'how-2': {
      kicker: 'चरण 02 · ब्लैकआउट और कॉपी',
      headline: 'एक क्लिक में साफ़ और सुरक्षित कॉपी तैयार हो जाती है।',
      sheruSpeech: 'रिस्क 92 से घटकर 0 हो गया! एक क्लिक में ड्राफ्ट पूरी तरह सुरक्षित!',
      caption:
        'खतरनाक डेटा मिलने पर तुरंत अलर्ट आता है और असली सीक्रेट्स को सुरक्षित प्लेसहोल्डर से बदल दिया जाता है।',
    },
    'how-3': {
      kicker: 'चरण 03 · AI टूल पॉलिसी',
      headline: 'Approved, Restricted और Blocked AI टूल्स की जांच करें।',
      sheruSpeech: 'सिर्फ Approved टूल्स को हरी झंडी — ब्लॉक किए गए बॉट्स बाहर!',
      caption:
        'शेरू भाई केवल कंपनी द्वारा स्वीकृत टूल्स का उपयोग करते हैं और डेटा सेव करने वाले पब्लिक बॉट्स से बचते हैं।',
    },
    'how-4': {
      kicker: 'चरण 04 · रिपोर्ट और एडमिन चार्ट्स',
      headline: 'घटनाएं तुरंत रिपोर्ट करें और 30-दिन का ट्रेंड देखें।',
      sheruSpeech: 'पूरा कंट्रोल, ज़ीरो ड्रामा! ShadowGuard हर समय सुरक्षा देता है।',
      caption:
        'कर्मचारी सेकंडों में रिपोर्ट दर्ज कर सकते हैं और एडमिन 30-दिन के एनालिटिक्स चार्ट देख सकते हैं।',
    },
  },
};
