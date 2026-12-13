export type LeakDataType =
  | 'database_url'
  | 'api_key'
  | 'password'
  | 'card_number'
  | 'aadhaar'
  | 'pan'
  | 'confidential'
  | 'email'
  | 'phone';

export interface LeakImpactDetail {
  type: LeakDataType;
  title: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  cause: string;
  companyProblem: string;
  remediation: string;
}

export const LEAK_IMPACTS: Record<LeakDataType, LeakImpactDetail> = {
  database_url: {
    type: 'database_url',
    title: 'Database Connection URL',
    severity: 'critical',
    cause:
      'Connection strings embed live hostnames, database names, usernames, and passwords in plain text inside an external prompt log.',
    companyProblem:
      'External parties or leaked chat histories gain direct read/write access to production databases—causing full customer data theft, ransomware encryption, or silent financial record tampering.',
    remediation:
      'Strip hostnames and credentials using the redacted copy, rotate the database password immediately, and lock DB access behind private VPNs or IP allowlists.',
  },
  api_key: {
    type: 'api_key',
    title: 'API Key / Secret Token',
    severity: 'critical',
    cause:
      'Service keys (AWS, Stripe, GitHub, AI, or Bearer tokens) authenticate automated systems directly without requiring a human password or MFA prompt.',
    companyProblem:
      'Attackers can spin up unauthorized cloud servers, drain company billing quotas, download private source code repositories, or trigger fraudulent payment transactions.',
    remediation:
      'Revoke and regenerate the exposed token right away, audit API billing/access logs, and never paste live keys into public AI tools.',
  },
  password: {
    type: 'password',
    title: 'Password / Private Key',
    severity: 'critical',
    cause:
      'Hardcoded passwords or SSH/TLS private keys hand external AI retention logs the exact cryptographic proof required to impersonate staff or servers.',
    companyProblem:
      'Enables account takeover, lateral movement across corporate infrastructure, encrypted traffic interception, and costly mandatory breach notifications.',
    remediation:
      'Reset the password or revoke the private key pair immediately, terminate active sessions, and replace secrets with placeholder variables before prompting.',
  },
  card_number: {
    type: 'card_number',
    title: 'Payment Card Number',
    severity: 'critical',
    cause:
      'Pasting unmasked 13–19 digit primary account numbers into public AI chats bypasses payment tokenization and secure vault isolation.',
    companyProblem:
      'Violates PCI-DSS compliance rules—exposing the company to heavy card-network fines, merchant account suspension, fraudulent chargebacks, and severe reputational loss.',
    remediation:
      'Use masked test card numbers or the redacted prompt copy, and alert Finance/Compliance immediately if a real customer card was already submitted.',
  },
  aadhaar: {
    type: 'aadhaar',
    title: 'Aadhaar Number',
    severity: 'high',
    cause:
      '12-digit national identity numbers are permanent personal identifiers tied to individuals and cannot be reset or rotated like passwords.',
    companyProblem:
      'Triggers statutory penalties under India’s DPDP Act and Aadhaar regulations, exposes customers or staff to identity fraud, and damages regulatory trust.',
    remediation:
      'Redact Aadhaar digits before sending any draft and log an internal privacy incident report if live citizen data was already shared.',
  },
  pan: {
    type: 'pan',
    title: 'PAN Identifier',
    severity: 'high',
    cause:
      'Permanent Account Numbers directly link to tax records, banking profiles, and corporate KYC filings inside third-party model logs.',
    companyProblem:
      'Enables fraudulent loan applications, unauthorized tax or financial impersonation, and regulatory compliance violations for mishandling verified KYC records.',
    remediation:
      'Swap real PAN strings for synthetic formats (e.g., XXXXX0000X) before prompting and restrict KYC workflows to approved enterprise tools.',
  },
  confidential: {
    type: 'confidential',
    title: 'Confidential / Internal Marking',
    severity: 'medium',
    cause:
      'Markings such as STRICTLY CONFIDENTIAL, TRADE SECRET, or NDA PROTECTED indicate unreleased business plans, M&A terms, or proprietary IP leaving company control.',
    companyProblem:
      'Public AI platforms may retain or review inputs—creating competitor intelligence leaks, insider-trading exposure, and legal breach of signed client NDAs.',
    remediation:
      'Remove proprietary figures and client names, or switch exclusively to an Approved enterprise AI tool with zero-data-retention guarantees.',
  },
  email: {
    type: 'email',
    title: 'Email Address',
    severity: 'medium',
    cause:
      'Real corporate or client email addresses reveal internal username patterns, key decision-makers, and verified active accounts.',
    companyProblem:
      'Fuels targeted spear-phishing, Business Email Compromise (BEC) wire fraud, and GDPR/privacy complaints over unauthorized contact disclosure.',
    remediation:
      'Replace real addresses with generic placeholders such as user@example.com before sending the prompt.',
  },
  phone: {
    type: 'phone',
    title: 'Phone Number',
    severity: 'low',
    cause:
      'Direct employee or customer mobile numbers in AI prompts tie real-world personal contact channels to sensitive business workflows.',
    companyProblem:
      'Increases exposure to SIM-swapping, voice phishing (vishing), SMS MFA interception, and unwanted data-privacy disputes.',
    remediation:
      'Mask or replace phone numbers with dummy digits before pasting text into any AI assistant.',
  },
};

export const LEAK_IMPACT_LIST: LeakImpactDetail[] = Object.values(LEAK_IMPACTS);

type LocalizedImpactMap = Record<
  LeakDataType,
  Pick<LeakImpactDetail, 'title' | 'cause' | 'companyProblem' | 'remediation'>
>;

const LEAK_IMPACTS_KN: LocalizedImpactMap = {
  database_url: {
    title: 'ಡೇಟಾಬೇಸ್ ಕನೆಕ್ಷನ್ URL',
    cause: 'ಕನೆಕ್ಷನ್ ಸ್ಟ್ರಿಂಗ್‌ನಲ್ಲಿ ಸರ್ವರ್ ವಿಳಾಸ, ಯೂಸರ್‌ನೇಮ್ ಮತ್ತು ಪಾಸ್‌ವರ್ಡ್ ನೇರವಾಗಿ ಪ್ಲೇನ್ ಟೆಕ್ಸ್ಟ್ ರೂಪದಲ್ಲಿರುತ್ತವೆ.',
    companyProblem:
      'ಹೊರಗಿನವರಿಗೆ ಕಂಪನಿಯ ಪ್ರೊಡಕ್ಷನ್ ಡೇಟಾಬೇಸ್‌ಗೆ ನೇರ ಪ್ರವೇಶ ಸಿಗುತ್ತದೆ—ಗ್ರಾಹಕರ ಡೇಟಾ ಕಳ್ಳತನ, ರ‍್ಯಾನ್ಸಮ್‌ವೇರ್ ಅಥವಾ ದಾಖಲೆ ಬದಲಾವಣೆ ಸಂಭವಿಸಬಹುದು.',
    remediation: 'ತಕ್ಷಣವೇ DB ಪಾಸ್‌ವರ್ಡ್ ಬದಲಾಯಿಸಿ ಮತ್ತು ಸುರಕ್ಷಿತ ನಕಲನ್ನು ಮಾತ್ರ ಬಳಸಿ.',
  },
  api_key: {
    title: 'API ಕೀ / ಸೀಕ್ರೆಟ್ ಟೋಕನ್',
    cause: 'AWS, Stripe ಅಥವಾ GitHub ಕೀಗಳು ಯಾವುದೇ ಲಾಗಿನ್ ಅಥವಾ MFA ಇಲ್ಲದೆ ನೇರವಾಗಿ ಸೇವೆಗಳನ್ನು ನಿಯಂತ್ರಿಸುತ್ತವೆ.',
    companyProblem:
      'ದಾಳಿಕೋರರು ಅನಧಿಕೃತ ಕ್ಲೌಡ್ ಸರ್ವರ್ ಚಾಲನೆ ಮಾಡಿ ಭಾರೀ ಬಿಲ್ ತರಬಹುದು, ಖಾಸಗಿ ಕೋಡ್ ಕದಿಯಬಹುದು ಅಥವಾ ವಂಚನೆ ವಹಿವಾಟು ನಡೆಸಬಹುದು.',
    remediation: 'ಸೋರಿಕೆಯಾದ ಕೀ ಅನ್ನು ತಕ್ಷಣ ರದ್ದುಗೊಳಿಸಿ (Revoke) ಮತ್ತು ಹೊಸ ಟೋಕನ್ ರಚಿಸಿ.',
  },
  password: {
    title: 'ಪಾಸ್‌ವರ್ಡ್ / ಪ್ರೈವೇಟ್ ಕೀ',
    cause: 'ಪಾಸ್‌ವರ್ಡ್ ಅಥವಾ SSH/TLS ಪ್ರೈವೇಟ್ ಕೀಗಳನ್ನು AI ಚಾಟ್‌ನಲ್ಲಿ ಹಾಕುವುದರಿಂದ ಸಿಸ್ಟಮ್ ಪ್ರವೇಶದ ಸಾಕ್ಷಿ ಹೊರಗೆ ಹೋಗುತ್ತದೆ.',
    companyProblem:
      'ಖಾತೆ ಹ್ಯಾಕಿಂಗ್, ಕಂಪನಿ ಸರ್ವರ್‌ಗಳ ಒಳನುಸುಳುವಿಕೆ ಮತ್ತು ಗಂಭೀರ ಭದ್ರತಾ ಉಲ್ಲಂಘನೆ ದಂಡಗಳಿಗೆ ಕಾರಣವಾಗುತ್ತದೆ.',
    remediation: 'ಪಾಸ್‌ವರ್ಡ್ ಅಥವಾ ಕೀ ಜೋಡಿಯನ್ನು ತಕ್ಷಣ ರಿಸೆಟ್ ಮಾಡಿ ಮತ್ತು ಸಕ್ರಿಯ ಸೆಷನ್‌ಗಳನ್ನು ಮುಚ್ಚಿ.',
  },
  card_number: {
    title: 'ಪೇಮೆಂಟ್ ಕಾರ್ಡ್ ಸಂಖ್ಯೆ',
    cause: '13–19 ಅಂಕಿಯ ಕಾರ್ಡ್ ಸಂಖ್ಯೆಗಳನ್ನು AI ಚಾಟ್‌ನಲ್ಲಿ ಹಾಕುವುದರಿಂದ ಪಾವತಿ ಭದ್ರತಾ ಟೋಕನೈಸೇಶನ್ ತಪ್ಪಿಹೋಗುತ್ತದೆ.',
    companyProblem:
      'PCI-DSS ನಿಯಮ ಉಲ್ಲಂಘನೆಯಾಗಿ ಭಾರೀ ದಂಡ, ಮರ್ಚೆಂಟ್ ಖಾತೆ ಅಮಾನತು ಮತ್ತು ಗ್ರಾಹಕರ ನಂಬಿಕೆ ನಷ್ಟ ಉಂಟಾಗುತ್ತದೆ.',
    remediation: 'ನಿಜವಾದ ಕಾರ್ಡ್ ಸಂಖ್ಯೆ ಬಳಸಬೇಡಿ; ಹಣಕಾಸು/ಕಂಪ್ಲೈಯನ್ಸ್ ತಂಡಕ್ಕೆ ತಿಳಿಸಿ.',
  },
  aadhaar: {
    title: 'ಆಧಾರ್ ಸಂಖ್ಯೆ',
    cause: '12 ಅಂಕಿಯ ಆಧಾರ್ ಶಾಶ್ವತ ಗುರುತಿನ ಸಂಖ್ಯೆಯಾಗಿದ್ದು, ಪಾಸ್‌ವರ್ಡ್‌ನಂತೆ ಬದಲಾಯಿಸಲು ಸಾಧ್ಯವಿಲ್ಲ.',
    companyProblem:
      'DPDP ಕಾಯ್ದೆ ಮತ್ತು ಆಧಾರ್ ನಿಯಮಗಳ ಅಡಿಯಲ್ಲಿ ಕಾನೂನು ದಂಡ ಹಾಗೂ ಗುರುತು ಕಳ್ಳತನದ ಅಪಾಯ ಎದುರಾಗುತ್ತದೆ.',
    remediation: 'ಪ್ರಾಂಪ್ಟ್ ಕಳುಹಿಸುವ ಮೊದಲು ಆಧಾರ್ ಅಂಕಿಗಳನ್ನು ಮರೆಮಾಡಿ (Redact).',
  },
  pan: {
    title: 'PAN ಗುರುತು ಸಂಖ್ಯೆ',
    cause: 'PAN ಸಂಖ್ಯೆಗಳು ನೇರವಾಗಿ ತೆರಿಗೆ, ಬ್ಯಾಂಕಿಂಗ್ ಮತ್ತು ಕಾರ್ಪೊರೇಟ್ KYC ದಾಖಲೆಗಳಿಗೆ ಲಿಂಕ್ ಆಗಿರುತ್ತವೆ.',
    companyProblem:
      'ನಕಲಿ ಸಾಲ ಅರ್ಜಿಗಳು, ತೆರಿಗೆ ವಂಚನೆ ಮತ್ತು KYC ಡೇಟಾ ನಿರ್ವಹಣೆ ಉಲ್ಲಂಘನೆ ದಂಡಕ್ಕೆ ದಾರಿಯಾಗುತ್ತದೆ.',
    remediation: 'ಅಸಲಿ PAN ಬದಲಿಗೆ ಮಾದರಿ ಕೋಡ್ (ಉದಾ. XXXXX0000X) ಬಳಸಿ.',
  },
  confidential: {
    title: 'ಗೌಪ್ಯ / ಆಂತರಿಕ ಗುರುತು',
    cause: 'STRICTLY CONFIDENTIAL ಅಥವಾ TRADE SECRET ಟ್ಯಾಗ್‌ಗಳು ಬಿಡುಗಡೆಯಾಗದ ವ್ಯಾಪಾರ ಯೋಜನೆ ಮತ್ತು ಒಪ್ಪಂದಗಳನ್ನು ಸೂಚಿಸುತ್ತವೆ.',
    companyProblem:
      'ಪ್ರತಿಸ್ಪರ್ಧಿಗಳಿಗೆ ರಹಸ್ಯ ತಂತ್ರಜ್ಞಾನ ಸೋರಿಕೆಯಾಗಬಹುದು ಮತ್ತು ಕ್ಲೈಂಟ್ NDA ಒಪ್ಪಂದಗಳ ಉಲ್ಲಂಘನೆಯಾಗಬಹುದು.',
    remediation: 'ಕಂಪನಿ ಅನುಮೋದಿತ ಸುರಕ್ಷಿತ ಎಂಟರ್‌ಪ್ರೈಸ್ AI ಟೂಲ್ ಮಾತ್ರ ಬಳಸಿ.',
  },
  email: {
    title: 'ಇಮೇಲ್ ವಿಳಾಸ',
    cause: 'ಉದ್ಯೋಗಿ ಅಥವಾ ಗ್ರಾಹಕರ ಅಸಲಿ ಇಮೇಲ್‌ಗಳು ಕಂಪನಿಯ ಖಾತೆ ಮಾದರಿಗಳನ್ನು ಬಹಿರಂಗಪಡಿಸುತ್ತವೆ.',
    companyProblem:
      'ಗುರಿಪಡಿಸಿದ ಫಿಶಿಂಗ್ ದಾಳಿಗಳು, ವಂಚನೆ ಇಮೇಲ್‌ಗಳು ಮತ್ತು ಗೌಪ್ಯತೆ ದೂರುಗಳು ಹೆಚ್ಚಾಗುತ್ತವೆ.',
    remediation: 'ಅಸಲಿ ಇಮೇಲ್ ಬದಲಿಗೆ user@example.com ನಂತಹ ಮಾದರಿ ವಿಳಾಸ ಬಳಸಿ.',
  },
  phone: {
    title: 'ಫೋನ್ ಸಂಖ್ಯೆ',
    cause: 'ನೇರ ಮೊಬೈಲ್ ಸಂಖ್ಯೆಗಳು ನಿಜವಾದ ವ್ಯಕ್ತಿಗಳನ್ನು ಕಂಪನಿ ಕೆಲಸದೊಂದಿಗೆ ಜೋಡಿಸುತ್ತವೆ.',
    companyProblem:
      'ಸಿಮ್-ಸ್ವಾಪಿಂಗ್, ವಂಚನೆ ಕರೆಗಳು (Vishing) ಮತ್ತು OTP/MFA ಭದ್ರತಾ ಅಪಾಯಗಳು ಹೆಚ್ಚಾಗುತ್ತವೆ.',
    remediation: 'AI ಟೂಲ್‌ನಲ್ಲಿ ಹಾಕುವ ಮೊದಲು ಫೋನ್ ಸಂಖ್ಯೆಯನ್ನು ಮರೆಮಾಡಿ.',
  },
};

const LEAK_IMPACTS_HI: LocalizedImpactMap = {
  database_url: {
    title: 'डेटाबेस कनेक्शन URL',
    cause: 'कनेक्शन स्ट्रिंग में लाइव सर्वर पता, यूज़रनेम और पासवर्ड सादे टेक्स्ट में लिखे होते हैं।',
    companyProblem:
      'बाहरी लोगों को कंपनी के लाइव डेटाबेस का सीधा एक्सेस मिल जाता है—जिससे ग्राहक डेटा चोरी, रैनसमवेयर या रिकॉर्ड में छेड़छाड़ हो सकती है।',
    remediation: 'तुरंत डेटाबेस पासवर्ड बदलें और केवल सुरक्षित रिडैक्टेड कॉपी का उपयोग करें।',
  },
  api_key: {
    title: 'API की / सीक्रेट टोकन',
    cause: 'AWS, Stripe या GitHub कीज़ बिना किसी लॉगिन या MFA के सीधे सिस्टम अनुरोधों को प्रमाणित करती हैं।',
    companyProblem:
      'हमलावर कंपनी के खर्च पर अनधिकृत क्लाउड सर्वर चला सकते हैं, प्राइवेट कोड चुरा सकते हैं या फर्जी पेमेंट कर सकते हैं।',
    remediation: 'लीक हुई API की तुरंत रद्द (Revoke) करें और नई की जनरेट करें।',
  },
  password: {
    title: 'पासवर्ड / प्राइवेट की',
    cause: 'पासवर्ड या SSH/TLS प्राइवेट की पेस्ट करने से बाहरी लॉग्स को सर्वर या कर्मचारी अकाउंट की चाबी मिल जाती है।',
    companyProblem:
      'अकाउंट टेकओवर, कॉर्पोरेट नेटवर्क में घुसपैठ और गंभीर डेटा उल्लंघन जुर्माने का खतरा पैदा होता है।',
    remediation: 'पासवर्ड या प्राइवेट की तुरंत रीसेट करें और सभी सक्रिय सेशन बंद करें।',
  },
  card_number: {
    title: 'पेमेंट कार्ड नंबर',
    cause: 'पब्लिक AI चैट में 13–19 अंकों का कार्ड नंबर पेस्ट करने से पेमेंट सुरक्षा बायपास हो जाती है।',
    companyProblem:
      'PCI-DSS नियमों का उल्लंघन होता है, जिससे भारी जुर्माना, मर्चेंट अकाउंट बंद होना और ग्राहक भरोसे की हानि होती है।',
    remediation: 'असली कार्ड नंबर कभी न डालें और ज़रूरत होने पर फाइनेंस/कम्प्लायंस को सूचित करें।',
  },
  aadhaar: {
    title: 'आधार नंबर',
    cause: '12 अंकों का आधार नंबर एक स्थायी राष्ट्रीय पहचान है जिसे पासवर्ड की तरह बदला नहीं जा सकता।',
    companyProblem:
      'DPDP एक्ट और आधार कानून के तहत कानूनी जुर्माना लगता है तथा कर्मचारी या ग्राहक पहचान चोरी का शिकार हो सकते हैं।',
    remediation: 'प्रॉम्प्ट भेजने से पहले आधार नंबर को रिडैक्ट करें और प्राइवेसी टीम को रिपोर्ट करें।',
  },
  pan: {
    title: 'PAN पहचान संख्या',
    cause: 'PAN नंबर सीधे टैक्स रिकॉर्ड, बैंकिंग और कॉर्पोरेट KYC प्रोफाइल से जुड़े होते हैं।',
    companyProblem:
      'फर्जी लोन आवेदन, टैक्स प्रतिरूपण धोखाधड़ी और KYC डेटा सुरक्षा उल्लंघन पर जुर्माना लग सकता है।',
    remediation: 'असली PAN की जगह डमी फॉर्मेट (जैसे XXXXX0000X) का इस्तेमाल करें।',
  },
  confidential: {
    title: 'गोपनीय / आंतरिक मार्किंग',
    cause: 'STRICTLY CONFIDENTIAL या TRADE SECRET जैसे शब्द बताते हैं कि अप्रकाशित रणनीति या NDA दस्तावेज़ बाहर जा रहे हैं।',
    companyProblem:
      'प्रतिस्पर्धियों को व्यापारिक रहस्य लीक होने, इनसाइडर-ट्रेडिंग जोखिम और क्लाइंट NDA टूटने की कानूनी समस्या आती है।',
    remediation: 'गोपनीय जानकारी हटाएं या केवल Approved एंटरप्राइज AI टूल का उपयोग करें।',
  },
  email: {
    title: 'ईमेल पता',
    cause: 'असली कॉर्पोरेट या ग्राहक ईमेल से कंपनी के अकाउंट पैटर्न और प्रमुख अधिकारी उजागर होते हैं।',
    companyProblem:
      'टार्गेटेड स्पीयर-फिशिंग, बिज़नेस ईमेल फ्रॉड (BEC) और गोपनीयता कानून की शिकायतें बढ़ जाती हैं।',
    remediation: 'असली ईमेल की जगह user@example.com जैसे उदाहरण लिखें।',
  },
  phone: {
    title: 'फ़ोन नंबर',
    cause: 'सीधे मोबाइल नंबर डालने से असली व्यक्तियों की पहचान कंपनी के काम से जुड़ जाती है।',
    companyProblem:
      'SIM-स्वैपिंग, वॉयस फिशिंग (Vishing) और SMS OTP चोरी का खतरा बढ़ जाता है।',
    remediation: 'किसी भी AI असिस्टेंट में पेस्ट करने से पहले फ़ोन नंबर मास्क करें।',
  },
};

export function getLocalizedLeakImpact(
  type: LeakDataType,
  lang: 'en' | 'kn' | 'hi',
): LeakImpactDetail {
  const base = LEAK_IMPACTS[type];
  if (lang === 'kn') {
    return { ...base, ...LEAK_IMPACTS_KN[type] };
  }
  if (lang === 'hi') {
    return { ...base, ...LEAK_IMPACTS_HI[type] };
  }
  return base;
}
