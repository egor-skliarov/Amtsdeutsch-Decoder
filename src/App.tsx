import { useState, useCallback } from 'react';
import {
  FileText,
  MessageSquareText,
  RotateCcw,
  AlertCircle,
  ShieldCheck,
  Languages,
  Loader2,
  ArrowRight,
  FileDown,
  Mail,
} from 'lucide-react';
import type {
  ExplanationLanguage,
  LetterAnalysis,
  SampleLetter,
} from './types.ts';
import { LANGUAGE_OPTIONS, UI_COPY } from './lib/i18n.ts';
import { buildMailtoHref } from './lib/shareMailto.ts';
import { LanguageSelector } from './components/LanguageSelector.tsx';
import { LetterUploadZone } from './components/LetterUploadZone.tsx';
import { AnalysisResultCards } from './components/AnalysisResultCards.tsx';
import { ReplyDraftSheet } from './components/ReplyDraftSheet.tsx';
import { CommonTermsSection } from './components/CommonTermsSection.tsx';

interface LoadedDocument {
  label: string;
  sampleId?: string;
  authorityTag?: string;
  fileData?: string;
  mimeType?: string;
  previewUrl?: string;
  rawText?: string;
}

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || '');
      const commaIdx = result.indexOf(',');
      resolve(commaIdx >= 0 ? result.slice(commaIdx + 1) : result);
    };
    reader.onerror = () => reject(new Error('Could not read the selected file.'));
    reader.readAsDataURL(file);
  });
}

export default function App() {
  const [language, setLanguage] = useState<ExplanationLanguage>('en');
  const [previousLanguage, setPreviousLanguage] = useState<ExplanationLanguage | null>(null);
  const [loadedDoc, setLoadedDoc] = useState<LoadedDocument | null>(null);
  const [analysis, setAnalysis] = useState<LetterAnalysis | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isExportingPdf, setIsExportingPdf] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isReplyOpen, setIsReplyOpen] = useState(false);

  const copy = UI_COPY[language];
  const currentLangLabel =
    LANGUAGE_OPTIONS.find((opt) => opt.id === language)?.nativeLabel ?? language;
  const previousLangLabel = previousLanguage
    ? LANGUAGE_OPTIONS.find((opt) => opt.id === previousLanguage)?.nativeLabel ?? previousLanguage
    : null;

  const runAnalysis = useCallback(
    async (doc: LoadedDocument, targetLang: ExplanationLanguage) => {
      setIsAnalyzing(true);
      setError(null);

      try {
        const now = new Date();
        const todayIso = [
          now.getFullYear(),
          String(now.getMonth() + 1).padStart(2, '0'),
          String(now.getDate()).padStart(2, '0'),
        ].join('-');

        const response = await fetch('/api/analyze-letter', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            fileData: doc.fileData,
            mimeType: doc.mimeType,
            rawText: doc.rawText,
            language: targetLang,
            todayIso,
          }),
        });

        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.error || UI_COPY[targetLang].errors.genericAnalyze);
        }

        setAnalysis(data as LetterAnalysis);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : UI_COPY[targetLang].errors.genericAnalyze,
        );
      } finally {
        setIsAnalyzing(false);
        setPreviousLanguage(null);
      }
    },
    [],
  );

  const handleFileSelected = async (file: File) => {
    if (file.size > 20 * 1024 * 1024) {
      setError(copy.errors.fileTooLarge);
      return;
    }

    const mimeType = file.type || 'image/jpeg';
    const isImage = mimeType.startsWith('image/');

    try {
      const base64 = await fileToBase64(file);
      const previewUrl = isImage ? URL.createObjectURL(file) : undefined;
      if (loadedDoc?.previewUrl) {
        URL.revokeObjectURL(loadedDoc.previewUrl);
      }
      const nextDoc: LoadedDocument = {
        label: file.name,
        fileData: base64,
        mimeType,
        previewUrl,
      };
      setLoadedDoc(nextDoc);
      setAnalysis(null);
      await runAnalysis(nextDoc, language);
    } catch (err) {
      setError(err instanceof Error ? err.message : copy.errors.fileRead);
    }
  };

  const handleSampleSelected = async (sample: SampleLetter) => {
    if (loadedDoc?.previewUrl) {
      URL.revokeObjectURL(loadedDoc.previewUrl);
    }
    const localizedSample = copy.samples[sample.id];
    const nextDoc: LoadedDocument = {
      label: `${sample.authorityTag} — ${localizedSample ? localizedSample.title : sample.title}`,
      sampleId: sample.id,
      authorityTag: sample.authorityTag,
      rawText: sample.rawText,
    };
    setLoadedDoc(nextDoc);
    setAnalysis(null);
    await runAnalysis(nextDoc, language);
  };

  const handleLanguageChange = async (newLang: ExplanationLanguage) => {
    if (newLang === language) return;
    const prevLang = language;
    setLanguage(newLang);
    if (loadedDoc && !isAnalyzing) {
      setPreviousLanguage(prevLang);
      await runAnalysis(loadedDoc, newLang);
    }
  };

  const handleReset = () => {
    if (loadedDoc?.previewUrl) {
      URL.revokeObjectURL(loadedDoc.previewUrl);
    }
    setLoadedDoc(null);
    setAnalysis(null);
    setError(null);
    setIsReplyOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDownloadPdf = async () => {
    if (!analysis || isExportingPdf) return;
    setIsExportingPdf(true);
    setError(null);

    try {
      let countdownText: string | null = null;
      if (analysis.deadline.isoDate && /^\d{4}-\d{2}-\d{2}$/.test(analysis.deadline.isoDate)) {
        const now = new Date();
        const todayMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
        const [y, m, d] = analysis.deadline.isoDate.split('-').map(Number);
        const targetMidnight = new Date(y, m - 1, d).getTime();
        const daysDiff = Math.round((targetMidnight - todayMidnight) / (1000 * 60 * 60 * 24));
        if (daysDiff > 0) countdownText = copy.cards.daysLeft(daysDiff);
        else if (daysDiff === 0) countdownText = copy.cards.dueToday;
        else countdownText = copy.cards.daysOverdue(Math.abs(daysDiff));
      }

      const moneyDirectionLabel =
        analysis.money.direction === 'pay'
          ? copy.cards.toPayLabel
          : analysis.money.direction === 'receive'
            ? copy.cards.toReceiveLabel
            : analysis.money.direction === 'none'
              ? copy.cards.noMoneyLabel
              : copy.cards.unclearMoneyLabel;

      const docLabel =
        loadedDoc?.sampleId && copy.samples[loadedDoc.sampleId]
          ? `${loadedDoc.authorityTag} — ${copy.samples[loadedDoc.sampleId].title}`
          : loadedDoc?.label ?? '';

      const now = new Date();
      const generatedDate = [
        String(now.getDate()).padStart(2, '0'),
        String(now.getMonth() + 1).padStart(2, '0'),
        now.getFullYear(),
      ].join('.');

      const res = await fetch('/api/export-pdf', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          analysis,
          labels: {
            languageName: currentLangLabel,
            documentLabel: docLabel,
            generatedDate,
            whatIsThis: copy.cards.whatIsThis,
            senderLabel: copy.cards.senderLabel,
            refLabel: copy.cards.refLabel,
            deadline: copy.cards.deadline,
            countdownText,
            noDeadline: copy.cards.noDeadline,
            ifMissedLabel: copy.cards.ifMissedLabel,
            money: copy.cards.money,
            moneyDirectionLabel,
            ibanLabel: copy.cards.ibanLabel,
            paymentRefLabel: copy.cards.paymentRefLabel,
            nextSteps: copy.cards.nextSteps,
            glossary: copy.cards.glossary,
            unclearTitle: copy.cards.unclearTitle,
            legalHelpTitle: copy.cards.legalHelpTitle,
            footerDisclaimer: copy.footerDisclaimer,
          },
        }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || copy.errors.pdfFailed);
      }

      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `amtsdeutsch-decoder-${now.toISOString().slice(0, 10)}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : copy.errors.pdfFailed);
    } finally {
      setIsExportingPdf(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAF9] text-stone-900">
      {/* Subtle Austrian Red-White-Red architectural top hairline */}
      <div className="w-full h-1.5 grid grid-cols-3" aria-hidden="true">
        <div className="bg-[#C8102E]" />
        <div className="bg-white" />
        <div className="bg-[#C8102E]" />
      </div>

      {/* 3-Zone Top Bar */}
      <header className="bg-white border-b border-stone-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Brand Title */}
          <a
            href="#decoder"
            onClick={(e) => {
              if (analysis) {
                e.preventDefault();
                handleReset();
              }
            }}
            className="text-lg sm:text-xl font-bold tracking-tight text-stone-900 whitespace-nowrap shrink-0 flex items-center gap-2.5"
          >
            <span
              className="w-4 h-4 rounded-xs overflow-hidden flex flex-col border border-stone-200 shrink-0"
              aria-hidden="true"
            >
              <span className="flex-1 bg-[#C8102E]" />
              <span className="flex-1 bg-white" />
              <span className="flex-1 bg-[#C8102E]" />
            </span>
            <span>Amtsdeutsch Decoder</span>
          </a>

          {/* Zone 2: Clean Single-Line Nav Links */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-stone-600">
            <a
              href="#decoder"
              className="hover:text-stone-900 transition-colors whitespace-nowrap shrink-0"
            >
              {copy.navDecoder}
            </a>
            <a
              href="#authorities"
              className="hover:text-stone-900 transition-colors whitespace-nowrap shrink-0"
            >
              {copy.navAuthorities}
            </a>
            <a
              href="#legal-help"
              className="hover:text-stone-900 transition-colors whitespace-nowrap shrink-0"
            >
              {copy.navHelp}
            </a>
          </nav>

          {/* Zone 3: Single Primary Action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={handleReset}
              className="min-h-[40px] px-4 py-2 rounded-xl bg-stone-900 hover:bg-stone-800 text-white text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer"
            >
              {copy.newLetterBtn}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main id="decoder" className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-12 pb-28 sm:pb-16 space-y-8">
        {/* Hero / Intro when on upload screen */}
        {!analysis && (
          <div className="max-w-3xl space-y-3">
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-stone-900 [text-wrap:balance]">
              {copy.heroTitle}
            </h1>
            <p className="text-base sm:text-lg text-stone-600 leading-relaxed">
              {copy.heroSubtitle}
            </p>
          </div>
        )}

        {/* Language Selector Bar */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-2">
          <LanguageSelector
            value={language}
            onChange={handleLanguageChange}
            label={copy.languageLabel}
            disabled={isAnalyzing}
          />

          {analysis && loadedDoc && (
            <div className="hidden sm:flex items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={handleReset}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-white border border-stone-300 hover:bg-stone-50 text-stone-800 text-sm font-medium flex items-center gap-2 whitespace-nowrap cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
                <span>{copy.changeLetter}</span>
              </button>
              <a
                href={buildMailtoHref(analysis, copy)}
                aria-disabled={isAnalyzing}
                onClick={(e) => {
                  if (isAnalyzing) e.preventDefault();
                }}
                className={`min-h-[44px] px-4 py-2 rounded-xl bg-white border border-stone-300 hover:bg-stone-50 text-stone-800 text-sm font-medium flex items-center gap-2 whitespace-nowrap transition-colors ${
                  isAnalyzing ? 'opacity-50 pointer-events-none' : ''
                }`}
              >
                <Mail className="w-4 h-4" aria-hidden="true" />
                <span>{copy.shareEmail}</span>
              </a>
              <button
                type="button"
                disabled={isAnalyzing || isExportingPdf}
                onClick={handleDownloadPdf}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-white border border-stone-300 hover:bg-stone-50 disabled:opacity-50 text-stone-800 text-sm font-medium flex items-center gap-2 whitespace-nowrap cursor-pointer transition-colors"
              >
                {isExportingPdf ? (
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                ) : (
                  <FileDown className="w-4 h-4" aria-hidden="true" />
                )}
                <span>{isExportingPdf ? copy.downloadingPdf : copy.downloadPdf}</span>
              </button>
              <button
                type="button"
                onClick={() => setIsReplyOpen(true)}
                className="min-h-[44px] px-5 py-2 rounded-xl bg-[#C8102E] hover:bg-[#A60D26] text-white text-sm font-semibold flex items-center gap-2 whitespace-nowrap cursor-pointer transition-colors"
              >
                <MessageSquareText className="w-4 h-4" aria-hidden="true" />
                <span>{copy.reply.ctaButton}</span>
              </button>
            </div>
          )}
        </div>

        {/* Error Banner */}
        {error && (
          <div
            role="alert"
            className="rounded-2xl bg-red-50 border border-red-200 p-4 sm:p-5 flex items-start gap-3 text-red-950"
          >
            <AlertCircle className="w-5 h-5 text-[#C8102E] shrink-0 mt-0.5" aria-hidden="true" />
            <div className="space-y-1 text-sm">
              <p className="font-semibold">{copy.errorHeading}</p>
              <p className="text-red-900">{error}</p>
            </div>
          </div>
        )}

        {/* Loaded Document Strip (visible during analysis or results) */}
        {loadedDoc && (analysis || isAnalyzing) && (
          <div className="rounded-2xl bg-white border border-stone-200 px-4 py-3 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              {loadedDoc.previewUrl ? (
                <img
                  src={loadedDoc.previewUrl}
                  alt="Uploaded Austrian letter preview"
                  referrerPolicy="no-referrer"
                  className="w-10 h-10 rounded-lg object-cover border border-stone-200 shrink-0"
                />
              ) : (
                <div className="w-10 h-10 rounded-lg bg-stone-100 border border-stone-200 flex items-center justify-center text-stone-600 shrink-0">
                  <FileText className="w-5 h-5" aria-hidden="true" />
                </div>
              )}
              <div className="min-w-0">
                <div className="text-sm font-medium text-stone-900 truncate">
                  {loadedDoc.sampleId && copy.samples[loadedDoc.sampleId]
                    ? `${loadedDoc.authorityTag} — ${copy.samples[loadedDoc.sampleId].title}`
                    : loadedDoc.label}
                </div>
                <div className="text-xs text-stone-500">
                  {isAnalyzing
                    ? analysis
                      ? copy.translatingTitle(currentLangLabel)
                      : copy.analyzingTitle
                    : copy.processedInMemory}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={handleReset}
              className="sm:hidden min-h-[44px] px-3 text-xs font-medium text-stone-700 hover:text-stone-900 whitespace-nowrap shrink-0 cursor-pointer"
            >
              {copy.changeLetter}
            </button>
          </div>
        )}

        {/* Upload State vs Analysis Results */}
        {!analysis ? (
          <LetterUploadZone
            copy={copy}
            isAnalyzing={isAnalyzing}
            onFileSelected={handleFileSelected}
            onSampleSelected={handleSampleSelected}
          />
        ) : (
          <div className="relative">
            {/* Mobile quick secondary actions: Share & Download PDF */}
            <div className="sm:hidden grid grid-cols-2 gap-2.5 mb-4">
              <a
                href={buildMailtoHref(analysis, copy)}
                aria-disabled={isAnalyzing}
                onClick={(e) => {
                  if (isAnalyzing) e.preventDefault();
                }}
                className={`min-h-[44px] px-3.5 py-2.5 rounded-xl bg-white border border-stone-300 hover:bg-stone-50 text-stone-900 text-sm font-medium flex items-center justify-center gap-2 whitespace-nowrap transition-colors ${
                  isAnalyzing ? 'opacity-50 pointer-events-none' : ''
                }`}
              >
                <Mail className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{copy.shareEmail}</span>
              </a>
              <button
                type="button"
                disabled={isAnalyzing || isExportingPdf}
                onClick={handleDownloadPdf}
                className="min-h-[44px] px-3.5 py-2.5 rounded-xl bg-white border border-stone-300 hover:bg-stone-50 disabled:opacity-50 text-stone-900 text-sm font-medium flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer transition-colors"
              >
                {isExportingPdf ? (
                  <Loader2 className="w-4 h-4 animate-spin shrink-0" aria-hidden="true" />
                ) : (
                  <FileDown className="w-4 h-4 shrink-0" aria-hidden="true" />
                )}
                <span>{isExportingPdf ? copy.downloadingPdf : copy.downloadPdf}</span>
              </button>
            </div>

            {isAnalyzing && (
              <div
                role="status"
                aria-live="polite"
                className="mb-5 rounded-2xl bg-white border border-stone-200 shadow-sm p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-start sm:items-center gap-3.5">
                  <div className="w-11 h-11 rounded-xl bg-red-50 text-[#C8102E] flex items-center justify-center shrink-0">
                    <Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" />
                  </div>
                  <div className="space-y-1">
                    <div className="text-base font-semibold text-stone-900">
                      {copy.translatingTitle(currentLangLabel)}
                    </div>
                    <p className="text-sm text-stone-600">
                      {copy.translatingSubtitle}
                    </p>
                  </div>
                </div>

                {previousLangLabel && (
                  <div className="flex items-center gap-2 text-xs font-medium text-stone-600 bg-stone-100 border border-stone-200 rounded-xl px-3 py-2 shrink-0 self-start sm:self-center">
                    <Languages className="w-3.5 h-3.5 text-stone-500 shrink-0" aria-hidden="true" />
                    <span>{previousLangLabel}</span>
                    <ArrowRight className="w-3.5 h-3.5 text-stone-400 shrink-0" aria-hidden="true" />
                    <span className="text-[#C8102E] font-semibold">{currentLangLabel}</span>
                  </div>
                )}
              </div>
            )}

            <div className="relative">
              <div
                className={`transition-opacity duration-150 ${
                  isAnalyzing ? 'opacity-40 pointer-events-none select-none' : 'opacity-100'
                }`}
              >
                <AnalysisResultCards analysis={analysis} copy={copy} />
              </div>

              {isAnalyzing && (
                <div
                  aria-hidden="true"
                  className="hidden sm:flex absolute inset-0 z-10 items-start justify-center pt-16 bg-[#FAFAF9]/35 backdrop-blur-[1px] rounded-2xl"
                >
                  <div className="w-full max-w-md rounded-2xl bg-white border border-stone-200 shadow-lg p-6 space-y-4">
                    <div className="flex items-center gap-3">
                      <Loader2 className="w-5 h-5 text-[#C8102E] animate-spin shrink-0" />
                      <span className="text-sm font-semibold text-stone-900">
                        {copy.translatingTitle(currentLangLabel)}
                      </span>
                    </div>
                    <div className="space-y-2.5">
                      <div className="h-2.5 bg-stone-100 rounded-full w-full animate-pulse" />
                      <div className="h-2.5 bg-stone-100 rounded-full w-5/6 animate-pulse" />
                      <div className="h-2.5 bg-stone-100 rounded-full w-2/3 animate-pulse" />
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Authorities & Help Section */}
        <CommonTermsSection copy={copy} />
      </main>

      {/* Mobile Sticky Bottom CTA Bar (shown only when results exist, <= 64px height) */}
      {analysis && (
        <div className="sm:hidden fixed bottom-0 left-0 right-0 z-30 bg-white/95 backdrop-blur-md border-t border-stone-200 px-4 py-2.5 flex items-center gap-2.5">
          <button
            type="button"
            disabled={isAnalyzing || isExportingPdf}
            onClick={handleDownloadPdf}
            className="min-h-[44px] px-3.5 py-2.5 rounded-xl bg-white border border-stone-300 hover:bg-stone-50 disabled:opacity-50 text-stone-900 text-sm font-medium flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
          >
            {isExportingPdf ? (
              <Loader2 className="w-4 h-4 animate-spin shrink-0" aria-hidden="true" />
            ) : (
              <FileDown className="w-4 h-4 shrink-0" aria-hidden="true" />
            )}
            <span>{isExportingPdf ? copy.downloadingPdf : copy.downloadPdf}</span>
          </button>
          <button
            type="button"
            onClick={() => setIsReplyOpen(true)}
            className="flex-1 min-h-[44px] px-4 py-2.5 rounded-xl bg-[#C8102E] hover:bg-[#A60D26] active:scale-[0.99] text-white text-sm font-semibold flex items-center justify-center gap-2 whitespace-nowrap transition-all cursor-pointer"
          >
            <MessageSquareText className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{copy.reply.ctaButton}</span>
          </button>
        </div>
      )}

      {/* Footer */}
      <footer className="bg-white border-t border-stone-200 py-6 px-4 sm:px-6 mb-16 sm:mb-0">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-xs sm:text-sm text-stone-500">
          <div className="flex items-center gap-2 font-medium text-stone-700">
            <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0" aria-hidden="true" />
            <span>{copy.footerDisclaimer}</span>
          </div>
          <div>{copy.footerTagline}</div>
        </div>
      </footer>

      {/* Reply Draft Sheet */}
      {analysis && (
        <ReplyDraftSheet
          isOpen={isReplyOpen}
          onClose={() => setIsReplyOpen(false)}
          analysis={analysis}
          language={language}
          copy={copy}
        />
      )}
    </div>
  );
}
