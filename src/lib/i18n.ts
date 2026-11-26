import type { ExplanationLanguage, ReplyIntentId, UrgencyLevel } from '../types.ts';

export interface LanguageOption {
  id: ExplanationLanguage;
  label: string;
  nativeLabel: string;
}

export const LANGUAGE_OPTIONS: LanguageOption[] = [
  { id: 'en', label: 'English', nativeLabel: 'English' },
  { id: 'de', label: 'Deutsch (einfach)', nativeLabel: 'Deutsch (einfach)' },
  { id: 'tr', label: 'Türkçe', nativeLabel: 'Türkçe' },
  { id: 'uk', label: 'Українська', nativeLabel: 'Українська' },
  { id: 'ru', label: 'Русский', nativeLabel: 'Русский' },
  { id: 'bks', label: 'BKS', nativeLabel: 'BKS' },
];

export interface LocalizedAuthorityItem {
  name: string;
  topic: string;
  description: string;
}

export interface LocalizedSampleCopy {
  title: string;
  subtitle: string;
}

export interface UiCopy {
  heroTitle: string;
  heroSubtitle: string;
  languageLabel: string;
  uploadTitle: string;
  uploadHint: string;
  uploadButton: string;
  cameraButton: string;
  analyzingTitle: string;
  analyzingSubtitle: string;
  translatingTitle: (langLabel: string) => string;
  translatingSubtitle: string;
  processedInMemory: string;
  errorHeading: string;
  errors: {
    fileTooLarge: string;
    fileRead: string;
    genericAnalyze: string;
    draftFailed: string;
    clipboardBlocked: string;
    pdfFailed: string;
  };
  analyzeSampleLabel: string;
  changeLetter: string;
  downloadPdf: string;
  downloadingPdf: string;
  shareEmail: string;
  reanalyzeInLang: string;
  examplesHeading: string;
  samples: Record<string, LocalizedSampleCopy>;
  navDecoder: string;
  navAuthorities: string;
  navHelp: string;
  newLetterBtn: string;
  urgencyLabels: Record<UrgencyLevel, string>;
  cards: {
    whatIsThis: string;
    senderLabel: string;
    refLabel: string;
    deadline: string;
    daysLeft: (days: number) => string;
    dueToday: string;
    daysOverdue: (days: number) => string;
    noDeadline: string;
    ifMissedLabel: string;
    money: string;
    toPayLabel: string;
    toReceiveLabel: string;
    noMoneyLabel: string;
    unclearMoneyLabel: string;
    ibanLabel: string;
    paymentRefLabel: string;
    nextSteps: string;
    glossary: string;
    glossaryHint: string;
    unclearTitle: string;
    legalHelpTitle: string;
    legalHelpAction: string;
  };
  reply: {
    ctaButton: string;
    sheetTitle: string;
    sheetSubtitle: string;
    intentLabel: string;
    intents: Record<ReplyIntentId, string>;
    yourNameLabel: string;
    yourNamePlaceholder: string;
    customNotesLabel: string;
    customNotesPlaceholder: string;
    generateButton: string;
    generatingButton: string;
    germanLetterLabel: string;
    plainSummaryLabel: string;
    placeholdersLabel: string;
    copyButton: string;
    copiedButton: string;
    downloadButton: string;
    closeButton: string;
  };
  authoritiesSection: {
    heading: string;
    subheading: string;
    items: LocalizedAuthorityItem[];
  };
  legalSection: {
    heading: string;
    bodyBeforeAk: string;
    akName: string;
    bodyBetween: string;
    lawyerName: string;
    bodyAfter: string;
    akButton: string;
    initialInfoButton: string;
  };
  footerDisclaimer: string;
  footerTagline: string;
}

export const UI_COPY: Record<ExplanationLanguage, UiCopy> = {
  en: {
    heroTitle: 'Understand Austrian official letters without the stress',
    heroSubtitle:
      'Upload a photo or PDF from Finanzamt, Magistrat, ÖGK, AMS, BFA, or your landlord. Get a clear breakdown, deadlines, and a polite German reply draft.',
    languageLabel: 'Explain in',
    uploadTitle: 'Drop a letter photo or PDF here',
    uploadHint: 'JPG, PNG, WEBP, HEIC or PDF up to 20 MB · Processed in memory, never saved',
    uploadButton: 'Upload photo or PDF',
    cameraButton: 'Take a photo',
    analyzingTitle: 'Reading your letter…',
    analyzingSubtitle: 'Checking sender, deadlines, amounts, and legal terms without inventing details.',
    translatingTitle: (langLabel) => `Switching explanation to ${langLabel}…`,
    translatingSubtitle: 'Updating summary, deadlines, action steps, and glossary in the selected language.',
    processedInMemory: 'Processed in memory',
    errorHeading: 'Unable to decode letter',
    errors: {
      fileTooLarge: 'File is larger than 20 MB. Please upload a smaller image or PDF.',
      fileRead: 'Could not read the selected file.',
      genericAnalyze: 'Something went wrong while analyzing your letter.',
      draftFailed: 'Could not generate reply draft.',
      clipboardBlocked: 'Clipboard access was blocked. Please select and copy the text manually.',
      pdfFailed: 'Could not generate the PDF file. Please try again.',
    },
    analyzeSampleLabel: 'Analyze sample',
    changeLetter: 'Scan another letter',
    downloadPdf: 'Download PDF',
    downloadingPdf: 'Preparing PDF…',
    shareEmail: 'Share',
    reanalyzeInLang: 'Translate explanation',
    examplesHeading: 'Or test immediately with a sample Austrian letter',
    samples: {
      'finanzamt-mahnung': {
        title: 'Tax balance & payment reminder',
        subtitle: 'Income tax notice (Einkommensteuerbescheid) with 14-day deadline',
      },
      'magistrat-meldebestaetigung': {
        title: 'Request for missing documents',
        subtitle: 'Follow-up letter for residence permit renewal (MA 35)',
      },
      'oegk-gutschrift': {
        title: 'Reimbursement confirmation',
        subtitle: 'Health insurance doctor bill refund notice (info only)',
      },
    },
    navDecoder: 'Decoder',
    navAuthorities: 'Authorities',
    navHelp: 'Legal Help',
    newLetterBtn: 'New letter',
    urgencyLabels: {
      red: 'Act now',
      yellow: 'Act soon',
      green: 'Info only',
    },
    cards: {
      whatIsThis: 'What is this?',
      senderLabel: 'Sender',
      refLabel: 'Reference (Geschäftszahl)',
      deadline: 'Deadline',
      daysLeft: (d) => (d === 1 ? '1 day left' : `${d} days left`),
      dueToday: 'Due today',
      daysOverdue: (d) => (d === 1 ? '1 day overdue' : `${d} days overdue`),
      noDeadline: 'No deadline stated',
      ifMissedLabel: 'If missed',
      money: 'Money',
      toPayLabel: 'Amount to pay',
      toReceiveLabel: 'Amount to receive',
      noMoneyLabel: 'No payment or refund',
      unclearMoneyLabel: 'Amount unclear — check original letter',
      ibanLabel: 'IBAN',
      paymentRefLabel: 'Payment reference',
      nextSteps: 'Next steps',
      glossary: 'Bureaucratic glossary',
      glossaryHint: 'Tap a term to read its plain meaning',
      unclearTitle: 'Unclear or missing on the page',
      legalHelpTitle: 'Consider free advice from Arbeiterkammer (AK) or a lawyer',
      legalHelpAction: 'Find AK advice in Austria',
    },
    reply: {
      ctaButton: 'Draft a reply',
      sheetTitle: 'Draft a polite reply in German',
      sheetSubtitle: 'Written in formal Austrian German (Sie-form) using only the details found in your letter.',
      intentLabel: 'What do you want to say?',
      intents: {
        extension: 'Ask for more time (Fristverlängerung)',
        confirm_sent: 'Confirm documents / payment sent',
        installments: 'Ask for monthly installments (Ratenzahlung)',
        clarify: 'Ask a question / request explanation',
        custom: 'Write my own goal',
      },
      yourNameLabel: 'Your name (optional)',
      yourNamePlaceholder: 'e.g. Anna Kovacs',
      customNotesLabel: 'Additional details (optional)',
      customNotesPlaceholder: 'e.g. I can pay € 100 per month starting December 1, or I already uploaded the form.',
      generateButton: 'Write German reply',
      generatingButton: 'Writing reply…',
      germanLetterLabel: 'Ready-to-send German letter',
      plainSummaryLabel: 'What this reply says',
      placeholdersLabel: 'Before sending, replace these brackets:',
      copyButton: 'Copy text',
      copiedButton: 'Copied',
      downloadButton: 'Download .txt',
      closeButton: 'Close',
    },
    authoritiesSection: {
      heading: 'Common Austrian senders decoded',
      subheading: 'Who usually sends these official letters and what to watch for.',
      items: [
        {
          name: 'Finanzamt Österreich',
          topic: 'Taxes & Familienbeihilfe',
          description:
            'Sends Einkommensteuerbescheid (tax assessments), Zahlungserinnerung (payment reminders), and family allowance notices.',
        },
        {
          name: 'Magistrat (e.g. MA 35 / MA 40)',
          topic: 'City services, visas & social aid',
          description:
            'Handles Meldezettel, residence permits (Aufenthaltstitel), parking fines (Organstrafverfügung), and Mindestsicherung.',
        },
        {
          name: 'ÖGK (Gesundheitskasse)',
          topic: 'Health insurance',
          description:
            'Covers medical reimbursements (Kostenerstattung), sick leave notices, and self-insured contribution invoices.',
        },
        {
          name: 'AMS (Arbeitsmarktservice)',
          topic: 'Unemployment & job training',
          description:
            'Sends Arbeitslosengeld decisions, appointment invitations (Kontrolltermin), and benefit suspension notices (§ 10).',
        },
        {
          name: 'BFA (Fremdenwesen & Asyl)',
          topic: 'Immigration & asylum law',
          description:
            'Issues formal decisions (Bescheid) on asylum, residence termination, or hearings. Short appeal deadlines apply.',
        },
        {
          name: 'Hausverwaltung / Landlord',
          topic: 'Rent & housing',
          description:
            'Sends Betriebskostenabrechnung (annual utility reconciliation), Mietzinserhöhung (rent indexation), or payment reminders.',
        },
      ],
    },
    legalSection: {
      heading: 'Need help with a dispute, fine, or formal appeal?',
      bodyBeforeAk:
        'This tool explains wording in plain language and never replaces legal advice. If you disagree with a Bescheid, face eviction, or received a BFA or court notice, contact the ',
      akName: 'Arbeiterkammer (AK)',
      bodyBetween: ' (free for employees and tenants in Austria) or a qualified ',
      lawyerName: 'Rechtsanwalt (lawyer)',
      bodyAfter: ' before the deadline expires.',
      akButton: 'Arbeiterkammer (AK)',
      initialInfoButton: 'Free Initial Legal Info',
    },
    footerDisclaimer: 'Not legal advice. Letters are not stored.',
    footerTagline: 'Amtsdeutsch Decoder · Austria',
  },
  de: {
    heroTitle: 'Österreichische Behördenbriefe einfach verstehen',
    heroSubtitle:
      'Foto oder PDF von Finanzamt, Magistrat, ÖGK, AMS, BFA oder Hausverwaltung hochladen. Sie erhalten eine klare Zusammenfassung, Fristen und einen höflichen Antwortentwurf.',
    languageLabel: 'Erklärung auf',
    uploadTitle: 'Brief-Foto oder PDF hier ablegen',
    uploadHint: 'JPG, PNG, WEBP, HEIC oder PDF bis 20 MB · Wird nicht gespeichert',
    uploadButton: 'Foto oder PDF hochladen',
    cameraButton: 'Foto aufnehmen',
    analyzingTitle: 'Brief wird gelesen…',
    analyzingSubtitle: 'Absender, Fristen, Beträge und Fachbegriffe werden sorgfältig geprüft.',
    translatingTitle: (langLabel) => `Erklärung wird auf ${langLabel} umgestellt…`,
    translatingSubtitle: 'Zusammenfassung, Fristen, nächste Schritte und Begriffe werden neu aufbereitet.',
    processedInMemory: 'Nur im Arbeitsspeicher verarbeitet',
    errorHeading: 'Brief konnte nicht gelesen werden',
    errors: {
      fileTooLarge: 'Die Datei ist größer als 20 MB. Bitte laden Sie ein kleineres Bild oder PDF hoch.',
      fileRead: 'Die ausgewählte Datei konnte nicht gelesen werden.',
      genericAnalyze: 'Beim Prüfen Ihres Briefes ist ein Fehler aufgetreten.',
      draftFailed: 'Antwortentwurf konnte nicht erstellt werden.',
      clipboardBlocked: 'Zugriff auf die Zwischenablage blockiert. Bitte kopieren Sie den Text manuell.',
      pdfFailed: 'PDF-Datei konnte nicht erstellt werden. Bitte versuchen Sie es erneut.',
    },
    analyzeSampleLabel: 'Beispiel prüfen',
    changeLetter: 'Anderen Brief prüfen',
    downloadPdf: 'Als PDF laden',
    downloadingPdf: 'PDF wird erstellt…',
    shareEmail: 'Teilen',
    reanalyzeInLang: 'Erklärung übersetzen',
    examplesHeading: 'Oder direkt mit einem Beispielbrief testen',
    samples: {
      'finanzamt-mahnung': {
        title: 'Nachforderung & Zahlungserinnerung',
        subtitle: 'Einkommensteuerbescheid mit 14-Tage-Zahlungsfrist',
      },
      'magistrat-meldebestaetigung': {
        title: 'Aufforderung zur Nachreichung',
        subtitle: 'Fehlende Unterlagen für Aufenthaltstitel-Verlängerung (MA 35)',
      },
      'oegk-gutschrift': {
        title: 'Kostenerstattung Bescheid',
        subtitle: 'Bestätigung über Wahlarzt-Rückerstattung (nur zur Info)',
      },
    },
    navDecoder: 'Decoder',
    navAuthorities: 'Behörden',
    navHelp: 'Beratung',
    newLetterBtn: 'Neuer Brief',
    urgencyLabels: {
      red: 'Sofort handeln',
      yellow: 'Bald handeln',
      green: 'Nur zur Info',
    },
    cards: {
      whatIsThis: 'Was ist das?',
      senderLabel: 'Absender',
      refLabel: 'Geschäftszahl',
      deadline: 'Frist',
      daysLeft: (d) => (d === 1 ? 'Noch 1 Tag' : `Noch ${d} Tage`),
      dueToday: 'Heute fällig',
      daysOverdue: (d) => (d === 1 ? 'Seit 1 Tag abgelaufen' : `Seit ${d} Tagen abgelaufen`),
      noDeadline: 'Keine Frist angegeben',
      ifMissedLabel: 'Wenn die Frist verpasst wird',
      money: 'Geld',
      toPayLabel: 'Zu zahlen',
      toReceiveLabel: 'Sie bekommen',
      noMoneyLabel: 'Kein Geldbetrag genannt',
      unclearMoneyLabel: 'Betrag unklar — bitte Original prüfen',
      ibanLabel: 'IBAN',
      paymentRefLabel: 'Verwendungszweck',
      nextSteps: 'Nächste Schritte',
      glossary: 'Begriffe einfach erklärt',
      glossaryHint: 'Tippen Sie auf einen Begriff für die Erklärung',
      unclearTitle: 'Unklare oder fehlende Angaben',
      legalHelpTitle: 'Kostenlose Hilfe bei der Arbeiterkammer (AK) oder Rechtsberatung holen',
      legalHelpAction: 'Zur Arbeiterkammer',
    },
    reply: {
      ctaButton: 'Antwort entwerfen',
      sheetTitle: 'Höfliche Antwort auf Deutsch entwerfen',
      sheetSubtitle: 'Formelles österreichisches Sie-Schreiben mit den erkannten Briefdaten.',
      intentLabel: 'Was möchten Sie mitteilen?',
      intents: {
        extension: 'Um Fristverlängerung bitten',
        confirm_sent: 'Unterlagen / Zahlung bestätigen',
        installments: 'Um Ratenzahlung ansuchen',
        clarify: 'Rückfrage stellen / um Klärung bitten',
        custom: 'Eigenes Anliegen schreiben',
      },
      yourNameLabel: 'Ihr Name (optional)',
      yourNamePlaceholder: 'z. B. Anna Kovacs',
      customNotesLabel: 'Zusätzliche Infos (optional)',
      customNotesPlaceholder: 'z. B. Ich kann ab 1. Dezember monatlich 100 € zahlen.',
      generateButton: 'Antwort erstellen',
      generatingButton: 'Entwurf wird erstellt…',
      germanLetterLabel: 'Fertiger deutscher Brieftext',
      plainSummaryLabel: 'Kurz erklärt: Das steht im Brief',
      placeholdersLabel: 'Vor dem Absenden bitte ausfüllen:',
      copyButton: 'Text kopieren',
      copiedButton: 'Kopiert',
      downloadButton: 'Als .txt laden',
      closeButton: 'Schließen',
    },
    authoritiesSection: {
      heading: 'Häufige österreichische Absender einfach erklärt',
      subheading: 'Wer solche Behördenbriefe schickt und worauf Sie achten sollten.',
      items: [
        {
          name: 'Finanzamt Österreich',
          topic: 'Steuern & Familienbeihilfe',
          description:
            'Verschickt Einkommensteuerbescheide, Zahlungserinnerungen sowie Bescheide zur Familienbeihilfe.',
        },
        {
          name: 'Magistrat (z. B. MA 35 / MA 40)',
          topic: 'Stadtverwaltung, Visum & Soziales',
          description:
            'Zuständig für Meldezettel, Aufenthaltstitel, Parkstrafen (Organstrafverfügung) und Mindestsicherung.',
        },
        {
          name: 'ÖGK (Gesundheitskasse)',
          topic: 'Krankenversicherung',
          description:
            'Bearbeitet Wahlarzt-Kostenerstattungen, Krankenstand-Meldungen und Beiträge für Selbstversicherte.',
        },
        {
          name: 'AMS (Arbeitsmarktservice)',
          topic: 'Arbeitslosigkeit & Weiterbildung',
          description:
            'Versendet Bescheide zum Arbeitslosengeld, Einladungen zu Kontrollterminen und Sperrmeldungen (§ 10).',
        },
        {
          name: 'BFA (Fremdenwesen & Asyl)',
          topic: 'Aufenthalts- & Asylrecht',
          description:
            'Erlässt Bescheide zu Asyl, Aufenthaltsbeendigung oder Einvernahmen. Hier gelten oft sehr kurze Fristen.',
        },
        {
          name: 'Hausverwaltung / Vermieter',
          topic: 'Miete & Wohnen',
          description:
            'Schickt jährliche Betriebskostenabrechnungen, Mietzinserhöhungen oder Zahlungserinnerungen.',
        },
      ],
    },
    legalSection: {
      heading: 'Brauchen Sie Hilfe bei einem Streitfall, einer Strafe oder Beschwerde?',
      bodyBeforeAk:
        'Dieses Tool erklärt Texte in einfacher Sprache und ersetzt keine Rechtsberatung. Wenn Sie gegen einen Bescheid vorgehen wollen, eine Delogierung droht oder Sie Post vom BFA oder Gericht haben, wenden Sie sich vor Fristablauf an die ',
      akName: 'Arbeiterkammer (AK)',
      bodyBetween: ' (kostenlos für Arbeitnehmer und Mieter in Österreich) oder an eine ',
      lawyerName: 'Rechtsanwältin bzw. einen Rechtsanwalt',
      bodyAfter: '.',
      akButton: 'Arbeiterkammer (AK)',
      initialInfoButton: 'Erste anwaltliche Auskunft',
    },
    footerDisclaimer: 'Keine Rechtsberatung. Briefe werden nicht gespeichert.',
    footerTagline: 'Amtsdeutsch Decoder · Österreich',
  },
  tr: {
    heroTitle: 'Avusturya resmi mektuplarını kolayca anlayın',
    heroSubtitle:
      'Finanzamt, Magistrat, ÖGK, AMS, BFA veya ev sahibinizden gelen mektubun fotoğrafını ya da PDF dosyasını yükleyin. Sade açıklama, son tarih ve Almanca yanıt taslağı alın.',
    languageLabel: 'Açıklama dili',
    uploadTitle: 'Mektup fotoğrafını veya PDF’yi buraya bırakın',
    uploadHint: 'JPG, PNG, WEBP, HEIC veya PDF (en fazla 20 MB) · Kaydedilmez',
    uploadButton: 'Fotoğraf veya PDF yükle',
    cameraButton: 'Fotoğraf çek',
    analyzingTitle: 'Mektup okunuyor…',
    analyzingSubtitle: 'Gönderen, son tarihler, tutarlar ve resmi terimler inceleniyor.',
    translatingTitle: (langLabel) => `Açıklama ${langLabel} diline çevriliyor…`,
    translatingSubtitle: 'Özet, son tarihler, adımlar ve sözlük seçilen dilde güncelleniyor.',
    processedInMemory: 'Bellekte işlendi',
    errorHeading: 'Mektup okunamadı',
    errors: {
      fileTooLarge: 'Dosya 20 MB’tan büyük. Lütfen daha küçük bir görsel veya PDF yükleyin.',
      fileRead: 'Seçilen dosya okunamadı.',
      genericAnalyze: 'Mektubunuz incelenirken bir sorun oluştu.',
      draftFailed: 'Yanıt taslağı oluşturulamadı.',
      clipboardBlocked: 'Pano erişimi engellendi. Lütfen metni seçip manuel olarak kopyalayın.',
      pdfFailed: 'PDF dosyası oluşturulamadı. Lütfen tekrar deneyin.',
    },
    analyzeSampleLabel: 'Örneği incele',
    changeLetter: 'Başka mektup tara',
    downloadPdf: 'PDF indir',
    downloadingPdf: 'PDF hazırlanıyor…',
    shareEmail: 'Paylaş',
    reanalyzeInLang: 'Açıklamayı çevir',
    examplesHeading: 'Veya örnek bir Avusturya mektubu ile hemen deneyin',
    samples: {
      'finanzamt-mahnung': {
        title: 'Vergi borcu ve ödeme hatırlatması',
        subtitle: '14 günlük ödeme süreli gelir vergisi bildirimi',
      },
      'magistrat-meldebestaetigung': {
        title: 'Eksik belge tamamlama talebi',
        subtitle: 'Oturum izni uzatma başvurusu için ek belge yazısı (MA 35)',
      },
      'oegk-gutschrift': {
        title: 'Masraf iadesi bildirimi',
        subtitle: 'Sağlık sigortası doktor ücreti geri ödeme onayı (sadece bilgi)',
      },
    },
    navDecoder: 'Çözücü',
    navAuthorities: 'Kurumlar',
    navHelp: 'Hukuki Yardım',
    newLetterBtn: 'Yeni mektup',
    urgencyLabels: {
      red: 'Hemen harekete geçin',
      yellow: 'Yakında işlem yapın',
      green: 'Sadece bilgilendirme',
    },
    cards: {
      whatIsThis: 'Bu nedir?',
      senderLabel: 'Gönderen',
      refLabel: 'Dosya no (Geschäftszahl)',
      deadline: 'Son tarih',
      daysLeft: (d) => `${d} gün kaldı`,
      dueToday: 'Bugün son gün',
      daysOverdue: (d) => `${d} gün gecikti`,
      noDeadline: 'Son tarih belirtilmemiş',
      ifMissedLabel: 'Kaçırılırsa ne olur',
      money: 'Para',
      toPayLabel: 'Ödenecek tutar',
      toReceiveLabel: 'Alacağınız tutar',
      noMoneyLabel: 'Ödeme veya iade yok',
      unclearMoneyLabel: 'Tutar belirsiz — asıl mektubu kontrol edin',
      ibanLabel: 'IBAN',
      paymentRefLabel: 'Ödeme açıklaması',
      nextSteps: 'Sonraki adımlar',
      glossary: 'Resmi terimler sözlüğü',
      glossaryHint: 'Açıklamayı görmek için terime dokunun',
      unclearTitle: 'Belgede belirsiz veya eksik kısımlar',
      legalHelpTitle: 'Arbeiterkammer (AK) veya bir avukattan danışmanlık alın',
      legalHelpAction: 'Arbeiterkammer sayfasına git',
    },
    reply: {
      ctaButton: 'Yanıt taslağı yaz',
      sheetTitle: 'Almanca kibar yanıt taslağı oluştur',
      sheetSubtitle: 'Mektuptaki bilgiler kullanılarak resmi Avusturya Almancası ile yazılır.',
      intentLabel: 'Ne söylemek istiyorsunuz?',
      intents: {
        extension: 'Ek süre iste (Fristverlängerung)',
        confirm_sent: 'Belgeleri / ödemeyi gönderdiğimi bildir',
        installments: 'Taksitle ödeme talep et (Ratenzahlung)',
        clarify: 'Soru sor / açıklama iste',
        custom: 'Kendi amacımı yaz',
      },
      yourNameLabel: 'Adınız (isteğe bağlı)',
      yourNamePlaceholder: 'Örn. Mehmet Yılmaz',
      customNotesLabel: 'Ek bilgiler (isteğe bağlı)',
      customNotesPlaceholder: 'Örn. 1 Aralık’tan itibaren ayda 100 € ödeyebilirim.',
      generateButton: 'Almanca yanıt oluştur',
      generatingButton: 'Taslak yazılıyor…',
      germanLetterLabel: 'Gönderime hazır Almanca mektup',
      plainSummaryLabel: 'Bu yanıt ne diyor',
      placeholdersLabel: 'Göndermeden önce köşeli parantezleri doldurun:',
      copyButton: 'Metni kopyala',
      copiedButton: 'Kopyalandı',
      downloadButton: '.txt indir',
      closeButton: 'Kapat',
    },
    authoritiesSection: {
      heading: 'Sık karşılaşılan Avusturya kurumları',
      subheading: 'Bu resmi mektupları kimler gönderir ve nelere dikkat etmelisiniz?',
      items: [
        {
          name: 'Finanzamt Österreich',
          topic: 'Vergiler ve Familienbeihilfe',
          description:
            'Gelir vergisi kararları (Einkommensteuerbescheid), ödeme hatırlatmaları ve aile yardımı bildirimleri gönderir.',
        },
        {
          name: 'Magistrat (ör. MA 35 / MA 40)',
          topic: 'Belediye hizmetleri, vize ve sosyal yardım',
          description:
            'İkamet kaydı (Meldezettel), oturum izinleri (Aufenthaltstitel), trafik cezaları ve Mindestsicherung işlemlerini yürütür.',
        },
        {
          name: 'ÖGK (Gesundheitskasse)',
          topic: 'Sağlık sigortası',
          description:
            'Özel doktor fatura iadeleri (Kostenerstattung), hastalık izni bildirimleri ve sigorta prim faturaları gönderir.',
        },
        {
          name: 'AMS (Arbeitsmarktservice)',
          topic: 'İşsizlik ve mesleki eğitim',
          description:
            'İşsizlik maaşı kararları, kontrol randevusu davetleri (Kontrolltermin) ve ödenek kesinti uyarıları (§ 10) gönderir.',
        },
        {
          name: 'BFA (Fremdenwesen & Asyl)',
          topic: 'Göç ve iltica hukuku',
          description:
            'İltica, oturum sonlandırma veya mülakat hakkında resmi kararlar (Bescheid) çıkarır. İtiraz süreleri çok kısadır.',
        },
        {
          name: 'Hausverwaltung / Ev Sahibi',
          topic: 'Kira ve konut',
          description:
            'Yıllık bina gider hesaplamaları (Betriebskostenabrechnung), kira artışları veya ödeme hatırlatmaları gönderir.',
        },
      ],
    },
    legalSection: {
      heading: 'Bir anlaşmazlık, ceza veya itiraz için yardıma mı ihtiyacınız var?',
      bodyBeforeAk:
        'Bu araç metinleri sade bir dille açıklar ve hukuki danışmanlığın yerini tutmaz. Bir karara (Bescheid) itiraz edecekseniz, tahliye riski varsa veya BFA ya da mahkemeden yazı aldıysanız süre dolmadan ',
      akName: 'Arbeiterkammer (AK)',
      bodyBetween: ' (Avusturya’da çalışanlar ve kiracılar için ücretsiz) veya uzman bir ',
      lawyerName: 'avukat (Rechtsanwalt)',
      bodyAfter: ' ile iletişime geçin.',
      akButton: 'Arbeiterkammer (AK)',
      initialInfoButton: 'Ücretsiz İlk Hukuki Bilgi',
    },
    footerDisclaimer: 'Hukuki tavsiye değildir. Mektuplar saklanmaz.',
    footerTagline: 'Amtsdeutsch Decoder · Avusturya',
  },
  uk: {
    heroTitle: 'Зрозумійте австрійські офіційні листи без стресу',
    heroSubtitle:
      'Завантажте фото або PDF від Finanzamt, Magistrat, ÖGK, AMS, BFA чи орендодавця. Отримайте просте пояснення, точні дедлайни та ввічливу чернетку відповіді німецькою.',
    languageLabel: 'Мова пояснення',
    uploadTitle: 'Перетягніть фото листа або PDF сюди',
    uploadHint: 'JPG, PNG, WEBP, HEIC або PDF до 20 МБ · Не зберігається',
    uploadButton: 'Завантажити фото або PDF',
    cameraButton: 'Зробити фото',
    analyzingTitle: 'Читаємо ваш лист…',
    analyzingSubtitle: 'Перевіряємо відправника, терміни, суми та бюрократичні терміни.',
    translatingTitle: (langLabel) => `Перекладаємо пояснення (${langLabel})…`,
    translatingSubtitle: 'Оновлюємо підсумок, терміни, наступні кроки та словник обраною мовою.',
    processedInMemory: 'Оброблено в памʼяті',
    errorHeading: 'Не вдалося розшифрувати лист',
    errors: {
      fileTooLarge: 'Файл перевищує 20 МБ. Будь ласка, завантажте менше зображення або PDF.',
      fileRead: 'Не вдалося прочитати вибраний файл.',
      genericAnalyze: 'Сталася помилка під час аналізу листа.',
      draftFailed: 'Не вдалося створити чернетку відповіді.',
      clipboardBlocked: 'Доступ до буфера обміну заблоковано. Скопіюйте текст вручну.',
      pdfFailed: 'Не вдалося створити PDF-файл. Спробуйте ще раз.',
    },
    analyzeSampleLabel: 'Перевірити приклад',
    changeLetter: 'Перевірити інший лист',
    downloadPdf: 'Завантажити PDF',
    downloadingPdf: 'Готуємо PDF…',
    shareEmail: 'Поділитися',
    reanalyzeInLang: 'Перекласти пояснення',
    examplesHeading: 'Або протестуйте одразу на прикладі австрійського листа',
    samples: {
      'finanzamt-mahnung': {
        title: 'Податкова доплата та нагадування',
        subtitle: 'Повідомлення про податок на дохід із терміном оплати 14 днів',
      },
      'magistrat-meldebestaetigung': {
        title: 'Запит додаткових документів',
        subtitle: 'Лист щодо продовження посвідки на проживання (MA 35)',
      },
      'oegk-gutschrift': {
        title: 'Підтвердження відшкодування',
        subtitle: 'Компенсація за прийом приватного лікаря від ÖGK (лише до відома)',
      },
    },
    navDecoder: 'Декодер',
    navAuthorities: 'Установи',
    navHelp: 'Допомога',
    newLetterBtn: 'Новий лист',
    urgencyLabels: {
      red: 'Дійте негайно',
      yellow: 'Дійте найближчим часом',
      green: 'Лише до відома',
    },
    cards: {
      whatIsThis: 'Що це за лист?',
      senderLabel: 'Відправник',
      refLabel: 'Номер справи (Geschäftszahl)',
      deadline: 'Кінцевий термін',
      daysLeft: (d) => `Залишилось ${d} дн.`,
      dueToday: 'Термін сьогодні',
      daysOverdue: (d) => `Прострочено на ${d} дн.`,
      noDeadline: 'Термін не вказано',
      ifMissedLabel: 'Якщо пропустити термін',
      money: 'Гроші',
      toPayLabel: 'До сплати',
      toReceiveLabel: 'Ви отримаєте',
      noMoneyLabel: 'Оплата чи повернення не вказані',
      unclearMoneyLabel: 'Сума нечітка — перевірте оригінал',
      ibanLabel: 'IBAN',
      paymentRefLabel: 'Призначення платежу',
      nextSteps: 'Наступні кроки',
      glossary: 'Словник термінів',
      glossaryHint: 'Натисніть на термін, щоб прочитати пояснення',
      unclearTitle: 'Нерозбірливі або відсутні деталі',
      legalHelpTitle: 'Рекомендуємо звернутися до Arbeiterkammer (AK) або юриста',
      legalHelpAction: 'Консультація Arbeiterkammer',
    },
    reply: {
      ctaButton: 'Написати відповідь',
      sheetTitle: 'Скласти ввічливу відповідь німецькою',
      sheetSubtitle: 'Офіційний австрійський стиль (на «Ви») на основі даних із вашого листа.',
      intentLabel: 'Що ви хочете повідомити?',
      intents: {
        extension: 'Попросити більше часу (Fristverlängerung)',
        confirm_sent: 'Підтвердити надсилання документів / оплати',
        installments: 'Попросити оплату частинами (Ratenzahlung)',
        clarify: 'Поставити запитання / попросити пояснення',
        custom: 'Власна мета',
      },
      yourNameLabel: 'Ваше ім’я (необов’язково)',
      yourNamePlaceholder: 'Напр. Олена Ковальчук',
      customNotesLabel: 'Додаткові деталі (необов’язково)',
      customNotesPlaceholder: 'Напр. Можу сплачувати по 100 € щомісяця з 1 грудня.',
      generateButton: 'Створити відповідь німецькою',
      generatingButton: 'Готуємо відповідь…',
      germanLetterLabel: 'Готовий лист німецькою',
      plainSummaryLabel: 'Про що цей лист-відповідь',
      placeholdersLabel: 'Перед надсиланням заповніть у дужках:',
      copyButton: 'Копіювати текст',
      copiedButton: 'Скопійовано',
      downloadButton: 'Завантажити .txt',
      closeButton: 'Закрити',
    },
    authoritiesSection: {
      heading: 'Основні австрійські установи в листах',
      subheading: 'Хто зазвичай надсилає офіційні листи та на що звернути увагу.',
      items: [
        {
          name: 'Finanzamt Österreich',
          topic: 'Податки та Familienbeihilfe',
          description:
            'Надсилає податкові рішення (Einkommensteuerbescheid), нагадування про оплату та повідомлення щодо допомоги на дітей.',
        },
        {
          name: 'Magistrat (напр. MA 35 / MA 40)',
          topic: 'Міські служби, візи та соцдопомога',
          description:
            'Оформлює реєстрацію місця проживання (Meldezettel), дозволи на проживання, штрафи за паркування та Mindestsicherung.',
        },
        {
          name: 'ÖGK (Gesundheitskasse)',
          topic: 'Медичне страхування',
          description:
            'Надсилає рішення про відшкодування візитів до приватних лікарів, повідомлення щодо лікарняних та рахунки за страхування.',
        },
        {
          name: 'AMS (Arbeitsmarktservice)',
          topic: 'Безробіття та навчання',
          description:
            'Повідомляє про виплати по безробіттю, запрошення на контрольні зустрічі (Kontrolltermin) та призупинення виплат (§ 10).',
        },
        {
          name: 'BFA (Fremdenwesen & Asyl)',
          topic: 'Міграційне право та притулок',
          description:
            'Видає офіційні рішення (Bescheid) щодо притулку, статусу перебування або виклики на співбесіду. Діють короткі строки оскарження.',
        },
        {
          name: 'Hausverwaltung / Орендодавець',
          topic: 'Оренда та житло',
          description:
            'Надсилає щорічний розрахунок комунальних витрат (Betriebskostenabrechnung), підвищення оренди або нагадування про борг.',
        },
      ],
    },
    legalSection: {
      heading: 'Потрібна допомога зі спором, штрафом або оскарженням?',
      bodyBeforeAk:
        'Цей сервіс пояснює текст простою мовою і не замінює юридичну консультацію. Якщо ви не згодні з рішенням (Bescheid), вам загрожує виселення або надійшов лист від BFA чи суду, зверніться до спливу строку до ',
      akName: 'Arbeiterkammer (AK)',
      bodyBetween: ' (безкоштовно для працівників та орендарів в Австрії) або до кваліфікованого ',
      lawyerName: 'адвоката (Rechtsanwalt)',
      bodyAfter: '.',
      akButton: 'Arbeiterkammer (AK)',
      initialInfoButton: 'Первинна правова порада',
    },
    footerDisclaimer: 'Не є юридичною консультацією. Листи не зберігаються.',
    footerTagline: 'Amtsdeutsch Decoder · Австрія',
  },
  ru: {
    heroTitle: 'Понимайте австрийские официальные письма без стресса',
    heroSubtitle:
      'Загрузите фото или PDF от Finanzamt, Magistrat, ÖGK, AMS, BFA или арендодателя. Получите понятное объяснение, сроки и вежливый черновик ответа на немецком.',
    languageLabel: 'Язык объяснения',
    uploadTitle: 'Перетащите фото письма или PDF сюда',
    uploadHint: 'JPG, PNG, WEBP, HEIC или PDF до 20 МБ · Обрабатывается в памяти и не сохраняется',
    uploadButton: 'Загрузить фото или PDF',
    cameraButton: 'Сделать фото',
    analyzingTitle: 'Читаем ваше письмо…',
    analyzingSubtitle: 'Проверяем отправителя, сроки, суммы и официальные термины без домыслов.',
    translatingTitle: (langLabel) => `Переводим объяснение на ${langLabel}…`,
    translatingSubtitle: 'Обновляем краткий итог, сроки, шаги и словарь на выбранном языке.',
    processedInMemory: 'Обработано в памяти',
    errorHeading: 'Не удалось разобрать письмо',
    errors: {
      fileTooLarge: 'Размер файла превышает 20 МБ. Загрузите изображение или PDF меньшего размера.',
      fileRead: 'Не удалось прочитать выбранный файл.',
      genericAnalyze: 'Во время анализа письма произошла ошибка.',
      draftFailed: 'Не удалось создать черновик ответа.',
      clipboardBlocked: 'Доступ к буферу обмена запрещён. Выделите и скопируйте текст вручную.',
      pdfFailed: 'Не удалось создать PDF-файл. Пожалуйста, попробуйте ещё раз.',
    },
    analyzeSampleLabel: 'Проверить пример',
    changeLetter: 'Проверить другое письмо',
    downloadPdf: 'Скачать PDF',
    downloadingPdf: 'Готовим PDF…',
    shareEmail: 'Поделиться',
    reanalyzeInLang: 'Перевести объяснение',
    examplesHeading: 'Или сразу протестируйте на примере австрийского письма',
    samples: {
      'finanzamt-mahnung': {
        title: 'Доплата налога и напоминание',
        subtitle: 'Налоговое уведомление с 14-дневным сроком оплаты',
      },
      'magistrat-meldebestaetigung': {
        title: 'Запрос недостающих документов',
        subtitle: 'Письмо по продлению вида на жительство (MA 35)',
      },
      'oegk-gutschrift': {
        title: 'Подтверждение компенсации',
        subtitle: 'Уведомление о возврате средств за приём врача (для сведения)',
      },
    },
    navDecoder: 'Декодер',
    navAuthorities: 'Ведомства',
    navHelp: 'Помощь',
    newLetterBtn: 'Новое письмо',
    urgencyLabels: {
      red: 'Действуйте срочно',
      yellow: 'Действуйте в ближайшее время',
      green: 'Только к сведению',
    },
    cards: {
      whatIsThis: 'Что это за письмо?',
      senderLabel: 'Отправитель',
      refLabel: 'Номер дела (Geschäftszahl)',
      deadline: 'Крайний срок',
      daysLeft: (d) => `Осталось ${d} дн.`,
      dueToday: 'Срок сегодня',
      daysOverdue: (d) => `Просрочено на ${d} дн.`,
      noDeadline: 'Срок не указан',
      ifMissedLabel: 'Если пропустить срок',
      money: 'Деньги',
      toPayLabel: 'Сумма к оплате',
      toReceiveLabel: 'Вы получите',
      noMoneyLabel: 'Оплата или возврат не указаны',
      unclearMoneyLabel: 'Сумма неясна — проверьте оригинал',
      ibanLabel: 'IBAN',
      paymentRefLabel: 'Назначение платежа',
      nextSteps: 'Следующие шаги',
      glossary: 'Словарь терминов',
      glossaryHint: 'Нажмите на термин, чтобы прочитать простое объяснение',
      unclearTitle: 'Неразборчивые или отсутствующие данные',
      legalHelpTitle: 'Рекомендуем обратиться в Arbeiterkammer (AK) или к юристу',
      legalHelpAction: 'Консультация Arbeiterkammer',
    },
    reply: {
      ctaButton: 'Написать ответ',
      sheetTitle: 'Составить вежливый ответ на немецком',
      sheetSubtitle: 'Официальный австрийский стиль (на «Вы») только по данным из вашего письма.',
      intentLabel: 'Что вы хотите сообщить?',
      intents: {
        extension: 'Попросить продлить срок (Fristverlängerung)',
        confirm_sent: 'Подтвердить отправку документов / оплаты',
        installments: 'Попросить об оплате в рассрочку (Ratenzahlung)',
        clarify: 'Задать вопрос / попросить разъяснение',
        custom: 'Свой вариант цели',
      },
      yourNameLabel: 'Ваше имя (необязательно)',
      yourNamePlaceholder: 'Напр. Анна Ковач',
      customNotesLabel: 'Дополнительные детали (необязательно)',
      customNotesPlaceholder: 'Напр. Могу платить по 100 € в месяц с 1 декабря.',
      generateButton: 'Создать ответ на немецком',
      generatingButton: 'Готовим ответ…',
      germanLetterLabel: 'Готовое письмо на немецком',
      plainSummaryLabel: 'О чём этот ответ',
      placeholdersLabel: 'Перед отправкой заполните в скобках:',
      copyButton: 'Копировать текст',
      copiedButton: 'Скопировано',
      downloadButton: 'Скачать .txt',
      closeButton: 'Закрыть',
    },
    authoritiesSection: {
      heading: 'Частые отправители официальных писем в Австрии',
      subheading: 'Какие ведомства присылают такие письма и на что важно обратить внимание.',
      items: [
        {
          name: 'Finanzamt Österreich',
          topic: 'Налоги и Familienbeihilfe',
          description:
            'Отправляет налоговые расчёты (Einkommensteuerbescheid), напоминания об оплате и решения по семейному пособию.',
        },
        {
          name: 'Magistrat (напр. MA 35 / MA 40)',
          topic: 'Городские службы, ВНЖ и соцпомощь',
          description:
            'Занимается регистрацией по месту жительства (Meldezettel), ВНЖ (Aufenthaltstitel), штрафами за парковку и Mindestsicherung.',
        },
        {
          name: 'ÖGK (Gesundheitskasse)',
          topic: 'Медицинское страхование',
          description:
            'Оформляет возврат оплаты частных врачей (Kostenerstattung), уведомления о больничном и счета на взносы.',
        },
        {
          name: 'AMS (Arbeitsmarktservice)',
          topic: 'Безработица и обучение',
          description:
            'Присылает решения по пособию по безработице, приглашения на приём (Kontrolltermin) и уведомления о приостановке выплат (§ 10).',
        },
        {
          name: 'BFA (Fremdenwesen & Asyl)',
          topic: 'Миграционное право и убежище',
          description:
            'Выносит официальные решения (Bescheid) по убежищу, аннулированию ВНЖ или вызовы на собеседование. Сроки обжалования очень короткие.',
        },
        {
          name: 'Hausverwaltung / Арендодатель',
          topic: 'Аренда и жильё',
          description:
            'Направляет годовой перерасчёт коммунальных услуг (Betriebskostenabrechnung), индексацию аренды или напоминания об оплате.',
        },
      ],
    },
    legalSection: {
      heading: 'Нужна помощь со спором, штрафом или апелляцией?',
      bodyBeforeAk:
        'Этот инструмент объясняет текст простым языком и не заменяет юридическую консультацию. Если вы не согласны с решением (Bescheid), вам грозит выселение или пришло письмо от BFA либо суда, обратитесь до истечения срока в ',
      akName: 'Arbeiterkammer (AK)',
      bodyBetween: ' (бесплатно для работников и арендаторов в Австрии) или к квалифицированному ',
      lawyerName: 'адвокату (Rechtsanwalt)',
      bodyAfter: '.',
      akButton: 'Arbeiterkammer (AK)',
      initialInfoButton: 'Первичная юр. консультация',
    },
    footerDisclaimer: 'Не является юридической консультацией. Письма не сохраняются.',
    footerTagline: 'Amtsdeutsch Decoder · Австрия',
  },
  bks: {
    heroTitle: 'Razumite austrijska službena pisma bez stresa',
    heroSubtitle:
      'Učitajte fotografiju ili PDF od Finanzamta, Magistrata, ÖGK-a, AMS-a, BFA-a ili stanodavca. Dobijte jasno objašnjenje, rokove i ljubazan nacrt odgovora na njemačkom.',
    languageLabel: 'Objasni na',
    uploadTitle: 'Prevucite fotografiju pisma ili PDF ovdje',
    uploadHint: 'JPG, PNG, WEBP, HEIC ili PDF do 20 MB · Ne pohranjuje se',
    uploadButton: 'Učitaj sliku ili PDF',
    cameraButton: 'Uslikaj pismo',
    analyzingTitle: 'Čitamo vaše pismo…',
    analyzingSubtitle: 'Provjeravamo pošiljatelja, rokove, iznose i službene pojmove.',
    translatingTitle: (langLabel) => `Prevodimo objašnjenje na ${langLabel}…`,
    translatingSubtitle: 'Ažuriramo sažetak, rokove, korake i rječnik na odabranom jeziku.',
    processedInMemory: 'Obrađeno u memoriji',
    errorHeading: 'Nije moguće pročitati pismo',
    errors: {
      fileTooLarge: 'Datoteka je veća od 20 MB. Učitajte manju sliku ili PDF.',
      fileRead: 'Nije moguće pročitati odabranu datoteku.',
      genericAnalyze: 'Došlo je do greške prilikom analize pisma.',
      draftFailed: 'Nije moguće napraviti nacrt odgovora.',
      clipboardBlocked: 'Pristup međuspremniku je blokiran. Označite i kopirajte tekst ručno.',
      pdfFailed: 'Nije moguće napraviti PDF datoteku. Pokušajte ponovo.',
    },
    analyzeSampleLabel: 'Analiziraj primjer',
    changeLetter: 'Provjeri drugo pismo',
    downloadPdf: 'Preuzmi PDF',
    downloadingPdf: 'Pripremamo PDF…',
    shareEmail: 'Podijeli',
    reanalyzeInLang: 'Prevedi objašnjenje',
    examplesHeading: 'Ili odmah testirajte na primjeru austrijskog pisma',
    samples: {
      'finanzamt-mahnung': {
        title: 'Doplata poreza i opomena',
        subtitle: 'Porezno rješenje s rokom uplate od 14 dana',
      },
      'magistrat-meldebestaetigung': {
        title: 'Zahtjev za dopunu dokumenata',
        subtitle: 'Dopis za produženje boravišne dozvole (MA 35)',
      },
      'oegk-gutschrift': {
        title: 'Potvrda o povratu troškova',
        subtitle: 'Povrat novca za račun privatnog liječnika (samo informacija)',
      },
    },
    navDecoder: 'Dekoder',
    navAuthorities: 'Ustanove',
    navHelp: 'Pravna pomoć',
    newLetterBtn: 'Novo pismo',
    urgencyLabels: {
      red: 'Djelujte odmah',
      yellow: 'Djelujte uskoro',
      green: 'Samo informacija',
    },
    cards: {
      whatIsThis: 'Šta je ovo?',
      senderLabel: 'Pošiljatelj',
      refLabel: 'Broj predmeta (Geschäftszahl)',
      deadline: 'Rok',
      daysLeft: (d) => (d === 1 ? 'Još 1 dan' : `Još ${d} dana`),
      dueToday: 'Rok je danas',
      daysOverdue: (d) => (d === 1 ? 'Kasni 1 dan' : `Kasni ${d} dana`),
      noDeadline: 'Rok nije naveden',
      ifMissedLabel: 'Ako se propusti',
      money: 'Novac',
      toPayLabel: 'Iznos za uplatu',
      toReceiveLabel: 'Iznos koji primate',
      noMoneyLabel: 'Nema uplate ni povrata',
      unclearMoneyLabel: 'Iznos nejasan — provjerite original',
      ibanLabel: 'IBAN',
      paymentRefLabel: 'Poziv na broj / svrha',
      nextSteps: 'Sljedeći koraci',
      glossary: 'Rječnik birokratskih pojmova',
      glossaryHint: 'Dodirnite pojam za jednostavno objašnjenje',
      unclearTitle: 'Nejasni ili nedostajući podaci',
      legalHelpTitle: 'Preporučujemo savjetovanje u Arbeiterkammer (AK) ili kod advokata',
      legalHelpAction: 'Savjetovanje Arbeiterkammer',
    },
    reply: {
      ctaButton: 'Napiši odgovor',
      sheetTitle: 'Nacrt ljubaznog odgovora na njemačkom',
      sheetSubtitle: 'Službeni austrijski njemački (persiranje) na osnovu podataka iz vašeg pisma.',
      intentLabel: 'Šta želite odgovoriti?',
      intents: {
        extension: 'Zatražiti produženje roka (Fristverlängerung)',
        confirm_sent: 'Potvrditi slanje dokumenata / uplate',
        installments: 'Zatražiti plaćanje na rate (Ratenzahlung)',
        clarify: 'Postaviti pitanje / zatražiti pojašnjenje',
        custom: 'Napisati vlastitu poruku',
      },
      yourNameLabel: 'Vaše ime (opcionalno)',
      yourNamePlaceholder: 'npr. Marko Horvat',
      customNotesLabel: 'Dodatne napomene (opcionalno)',
      customNotesPlaceholder: 'npr. Mogu plaćati 100 € mjesečno od 1. decembra.',
      generateButton: 'Napravi odgovor na njemačkom',
      generatingButton: 'Pišemo odgovor…',
      germanLetterLabel: 'Spremno pismo na njemačkom',
      plainSummaryLabel: 'Šta ovaj odgovor znači',
      placeholdersLabel: 'Prije slanja popunite dijelove u zagradama:',
      copyButton: 'Kopiraj tekst',
      copiedButton: 'Kopirano',
      downloadButton: 'Preuzmi .txt',
      closeButton: 'Zatvori',
    },
    authoritiesSection: {
      heading: 'Najčešći austrijski pošiljatelji',
      subheading: 'Ko najčešće šalje službena pisma i na šta trebate obratiti pažnju.',
      items: [
        {
          name: 'Finanzamt Österreich',
          topic: 'Porezi i Familienbeihilfe',
          description:
            'Šalje porezna rješenja (Einkommensteuerbescheid), opomene za plaćanje i obavijesti o dječijem dodatku.',
        },
        {
          name: 'Magistrat (npr. MA 35 / MA 40)',
          topic: 'Gradske službe, vize i socijalna pomoć',
          description:
            'Nadležan za prijavu boravišta (Meldezettel), boravišne dozvole (Aufenthaltstitel), kazne za parkiranje i Mindestsicherung.',
        },
        {
          name: 'ÖGK (Gesundheitskasse)',
          topic: 'Zdravstveno osiguranje',
          description:
            'Obrađuje povrate troškova za privatne liječnike (Kostenerstattung), bolovanja i uplatnice za doprinose.',
        },
        {
          name: 'AMS (Arbeitsmarktservice)',
          topic: 'Nezaposlenost i obuka',
          description:
            'Šalje rješenja o naknadi za nezaposlene, pozive na kontrolne termine (Kontrolltermin) i obavijesti o obustavi (§ 10).',
        },
        {
          name: 'BFA (Fremdenwesen & Asyl)',
          topic: 'Zakon o strancima i azilu',
          description:
            'Izdaje službena rješenja (Bescheid) o azilu, prestanku boravka ili saslušanjima. Rokovi za žalbu su vrlo kratki.',
        },
        {
          name: 'Hausverwaltung / Stanodavac',
          topic: 'Kirija i stanovanje',
          description:
            'Šalje godišnji obračun režijskih troškova (Betriebskostenabrechnung), povećanje kirije ili opomene za plaćanje.',
        },
      ],
    },
    legalSection: {
      heading: 'Trebate pomoć u sporu, kod kazne ili žalbe?',
      bodyBeforeAk:
        'Ovaj alat objašnjava tekst jednostavnim jezikom i ne zamjenjuje pravni savjet. Ako se ne slažete s rješenjem (Bescheid), prijeti vam deložacija ili ste dobili pismo od BFA ili suda, javite se prije isteka roka u ',
      akName: 'Arbeiterkammer (AK)',
      bodyBetween: ' (besplatno za radnike i stanare u Austriji) ili kod kvalificiranog ',
      lawyerName: 'advokata (Rechtsanwalt)',
      bodyAfter: '.',
      akButton: 'Arbeiterkammer (AK)',
      initialInfoButton: 'Besplatna prva pravna informacija',
    },
    footerDisclaimer: 'Nije pravni savjet. Pisma se ne pohranjuju.',
    footerTagline: 'Amtsdeutsch Decoder · Austrija',
  },
};
