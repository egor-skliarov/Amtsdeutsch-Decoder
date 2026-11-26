export type ExplanationLanguage = 'en' | 'de' | 'tr' | 'uk' | 'ru' | 'bks';

export type UrgencyLevel = 'red' | 'yellow' | 'green';

export type MoneyDirection = 'pay' | 'receive' | 'none' | 'unclear';

export interface GlossaryEntry {
  term: string;
  explanation: string;
}

export interface LetterAnalysis {
  urgency: UrgencyLevel;
  urgencyLabel: string;
  urgencyReason: string;
  whatIsThis: {
    sender: string;
    senderCategory: string;
    documentTitle: string;
    referenceNumber: string | null;
    summary: string;
  };
  deadline: {
    hasDeadline: boolean;
    isoDate: string | null;
    displayDate: string;
    consequenceIfMissed: string;
  };
  money: {
    direction: MoneyDirection;
    amountFormatted: string | null;
    paymentReference: string | null;
    iban: string | null;
    notes: string;
  };
  nextSteps: string[];
  glossary: GlossaryEntry[];
  unclearDetails: string[];
  recommendLegalHelp: boolean;
  legalHelpReason: string | null;
}

export type ReplyIntentId =
  | 'extension'
  | 'confirm_sent'
  | 'installments'
  | 'clarify'
  | 'custom';

export interface ReplyDraftResponse {
  germanReply: string;
  subjectLine: string;
  summaryInUserLanguage: string;
  placeholdersToFill: string[];
}

export interface SampleLetter {
  id: string;
  authorityTag: string;
  title: string;
  subtitle: string;
  rawText: string;
}
