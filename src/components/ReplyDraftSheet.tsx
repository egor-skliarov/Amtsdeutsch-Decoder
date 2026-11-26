import { useState } from 'react';
import { X, Copy, Check, Download, Loader2, Send } from 'lucide-react';
import type {
  ExplanationLanguage,
  LetterAnalysis,
  ReplyDraftResponse,
  ReplyIntentId,
} from '../types.ts';
import type { UiCopy } from '../lib/i18n.ts';

interface ReplyDraftSheetProps {
  isOpen: boolean;
  onClose: () => void;
  analysis: LetterAnalysis;
  language: ExplanationLanguage;
  copy: UiCopy;
}

const INTENT_ORDER: ReplyIntentId[] = [
  'extension',
  'confirm_sent',
  'installments',
  'clarify',
  'custom',
];

export function ReplyDraftSheet({
  isOpen,
  onClose,
  analysis,
  language,
  copy,
}: ReplyDraftSheetProps) {
  const [selectedIntent, setSelectedIntent] = useState<ReplyIntentId>('extension');
  const [senderName, setSenderName] = useState('');
  const [customNotes, setCustomNotes] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [draft, setDraft] = useState<ReplyDraftResponse | null>(null);
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const handleGenerate = async () => {
    setIsGenerating(true);
    setError(null);
    setCopied(false);

    try {
      const res = await fetch('/api/draft-reply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          analysis,
          intent: copy.reply.intents[selectedIntent],
          senderName: senderName.trim() || undefined,
          customNotes: customNotes.trim() || undefined,
          explanationLanguage: language,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || copy.errors.draftFailed);
      }

      setDraft(data as ReplyDraftResponse);
    } catch (err) {
      setError(err instanceof Error ? err.message : copy.errors.draftFailed);
    } finally {
      setIsGenerating(false);
    }
  };

  const fullText = draft
    ? `Betreff: ${draft.subjectLine}\n\n${draft.germanReply}`
    : '';

  const handleCopy = async () => {
    if (!fullText) return;
    try {
      await navigator.clipboard.writeText(fullText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setError(copy.errors.clipboardBlocked);
    }
  };

  const handleDownload = () => {
    if (!fullText) return;
    const blob = new Blob([fullText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'antwort-entwurf.txt';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-stone-950/50 backdrop-blur-xs p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="reply-sheet-title"
    >
      <div className="w-full sm:max-w-2xl max-h-[90vh] bg-white rounded-t-3xl sm:rounded-2xl border border-stone-200 shadow-xl flex flex-col overflow-hidden">
        {/* Mobile grab handle */}
        <div className="sm:hidden pt-3 pb-1">
          <div className="w-10 h-1.5 bg-stone-300 rounded-full mx-auto" />
        </div>

        {/* Sheet Header */}
        <div className="px-5 sm:px-6 py-4 border-b border-stone-200 flex items-start justify-between gap-4">
          <div>
            <h2 id="reply-sheet-title" className="text-lg font-semibold text-stone-900">
              {copy.reply.sheetTitle}
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-stone-500">
              {copy.reply.sheetSubtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={copy.reply.closeButton}
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-stone-500 hover:text-stone-900 hover:bg-stone-100 transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-5 flex-1">
          {/* Intent Selector */}
          <div className="space-y-2.5">
            <label className="block text-sm font-medium text-stone-800">
              {copy.reply.intentLabel}
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {INTENT_ORDER.map((intentId) => {
                const active = selectedIntent === intentId;
                return (
                  <button
                    key={intentId}
                    type="button"
                    onClick={() => setSelectedIntent(intentId)}
                    className={`min-h-[44px] px-3.5 py-2.5 rounded-xl text-left text-sm font-medium border transition-colors cursor-pointer ${
                      active
                        ? 'bg-red-50/70 border-[#C8102E] text-stone-900'
                        : 'bg-white border-stone-200 text-stone-700 hover:border-stone-300'
                    }`}
                  >
                    {copy.reply.intents[intentId]}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="reply-sender-name" className="block text-sm font-medium text-stone-800 mb-1.5">
                {copy.reply.yourNameLabel}
              </label>
              <input
                id="reply-sender-name"
                type="text"
                value={senderName}
                onChange={(e) => setSenderName(e.target.value)}
                placeholder={copy.reply.yourNamePlaceholder}
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-stone-300 text-sm text-stone-900 placeholder:text-stone-400 focus:border-[#C8102E] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="reply-custom-notes" className="block text-sm font-medium text-stone-800 mb-1.5">
                {copy.reply.customNotesLabel}
              </label>
              <input
                id="reply-custom-notes"
                type="text"
                value={customNotes}
                onChange={(e) => setCustomNotes(e.target.value)}
                placeholder={copy.reply.customNotesPlaceholder}
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-stone-300 text-sm text-stone-900 placeholder:text-stone-400 focus:border-[#C8102E] focus:outline-none"
              />
            </div>
          </div>

          <button
            type="button"
            disabled={isGenerating}
            onClick={handleGenerate}
            className="w-full min-h-[48px] px-5 py-3 rounded-xl bg-[#C8102E] hover:bg-[#A60D26] disabled:opacity-60 text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            {isGenerating ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                <span>{copy.reply.generatingButton}</span>
              </>
            ) : (
              <>
                <Send className="w-4 h-4" aria-hidden="true" />
                <span>{copy.reply.generateButton}</span>
              </>
            )}
          </button>

          {error && (
            <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-sm text-red-900">
              {error}
            </div>
          )}

          {draft && (
            <div className="space-y-4 pt-2 border-t border-stone-200">
              {/* Plain-language summary */}
              <div className="rounded-xl bg-stone-50 border border-stone-200 p-4">
                <div className="text-xs font-semibold text-stone-600">
                  {copy.reply.plainSummaryLabel}
                </div>
                <p className="mt-1 text-sm text-stone-800 leading-relaxed">
                  {draft.summaryInUserLanguage}
                </p>
              </div>

              {/* German Reply Box */}
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-stone-600">
                    {copy.reply.germanLetterLabel}
                  </span>
                </div>
                <div className="rounded-xl bg-white border border-stone-300 p-4 sm:p-5 space-y-3">
                  <div className="text-sm font-semibold text-stone-900 border-b border-stone-100 pb-2.5">
                    Betreff: {draft.subjectLine}
                  </div>
                  <pre className="whitespace-pre-wrap font-serif text-[15px] leading-relaxed text-stone-900">
                    {draft.germanReply}
                  </pre>
                </div>
              </div>

              {/* Placeholders checklist */}
              {draft.placeholdersToFill.length > 0 && (
                <div className="text-xs text-stone-600 space-y-1">
                  <span className="font-semibold text-stone-800 block">
                    {copy.reply.placeholdersLabel}
                  </span>
                  <div className="flex flex-wrap gap-x-3 gap-y-1">
                    {draft.placeholdersToFill.map((item, idx) => (
                      <span key={idx} className="font-mono text-stone-700">
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Sticky Sheet Footer Actions */}
        {draft && (
          <div className="px-5 sm:px-6 py-3.5 border-t border-stone-200 bg-stone-50 flex flex-wrap items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={handleDownload}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-white border border-stone-300 hover:bg-stone-100 text-stone-800 text-sm font-medium flex items-center gap-2 transition-colors cursor-pointer"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              <span>{copy.reply.downloadButton}</span>
            </button>

            <button
              type="button"
              onClick={handleCopy}
              className="min-h-[44px] px-5 py-2 rounded-xl bg-stone-900 hover:bg-stone-800 text-white text-sm font-semibold flex items-center gap-2 transition-colors cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 text-emerald-400" aria-hidden="true" />
                  <span>{copy.reply.copiedButton}</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" aria-hidden="true" />
                  <span>{copy.reply.copyButton}</span>
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
