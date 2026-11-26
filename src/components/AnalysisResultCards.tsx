import { useState } from 'react';
import {
  AlertOctagon,
  Clock,
  CheckCircle2,
  Calendar,
  Euro,
  CheckSquare,
  Square,
  ChevronDown,
  AlertTriangle,
  Scale,
  ExternalLink,
  Building2,
} from 'lucide-react';
import type { LetterAnalysis } from '../types.ts';
import type { UiCopy } from '../lib/i18n.ts';

interface AnalysisResultCardsProps {
  analysis: LetterAnalysis;
  copy: UiCopy;
}

function getDaysDifference(isoDate: string | null): number | null {
  if (!isoDate || !/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return null;
  const now = new Date();
  const todayMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const [y, m, d] = isoDate.split('-').map(Number);
  const targetMidnight = new Date(y, m - 1, d).getTime();
  return Math.round((targetMidnight - todayMidnight) / (1000 * 60 * 60 * 24));
}

export function AnalysisResultCards({ analysis, copy }: AnalysisResultCardsProps) {
  const [checkedSteps, setCheckedSteps] = useState<Record<number, boolean>>({});
  const [openGlossary, setOpenGlossary] = useState<Record<number, boolean>>({ 0: true });

  const toggleStep = (index: number) => {
    setCheckedSteps((prev) => ({ ...prev, [index]: !prev[index] }));
  };

  const toggleGlossary = (index: number) => {
    setOpenGlossary((prev) => ({ ...prev, [index]: !prev[index] }));
  };

  const urgencyStyles = {
    red: {
      container: 'bg-red-50 border-red-200 text-red-950',
      iconBox: 'bg-[#C8102E] text-white',
      labelColor: 'text-[#C8102E]',
      Icon: AlertOctagon,
    },
    yellow: {
      container: 'bg-amber-50 border-amber-200 text-amber-950',
      iconBox: 'bg-amber-600 text-white',
      labelColor: 'text-amber-800',
      Icon: Clock,
    },
    green: {
      container: 'bg-emerald-50 border-emerald-200 text-emerald-950',
      iconBox: 'bg-emerald-700 text-white',
      labelColor: 'text-emerald-800',
      Icon: CheckCircle2,
    },
  }[analysis.urgency];

  const UrgencyIcon = urgencyStyles.Icon;
  const daysDiff = getDaysDifference(analysis.deadline.isoDate);

  let countdownText: string | null = null;
  let countdownTone = 'text-stone-700';
  if (daysDiff !== null) {
    if (daysDiff > 0) {
      countdownText = copy.cards.daysLeft(daysDiff);
      countdownTone = daysDiff <= 7 ? 'text-[#C8102E]' : 'text-stone-900';
    } else if (daysDiff === 0) {
      countdownText = copy.cards.dueToday;
      countdownTone = 'text-[#C8102E]';
    } else {
      countdownText = copy.cards.daysOverdue(Math.abs(daysDiff));
      countdownTone = 'text-[#C8102E]';
    }
  }

  return (
    <div className="space-y-5">
      {/* 1. Big Urgency Badge */}
      <section
        aria-label={analysis.urgencyLabel}
        className={`rounded-2xl border p-5 sm:p-6 flex items-start gap-4 ${urgencyStyles.container}`}
      >
        <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${urgencyStyles.iconBox}`}>
          <UrgencyIcon className="w-6 h-6" aria-hidden="true" />
        </div>
        <div className="min-w-0">
          <div className={`text-xl sm:text-2xl font-bold tracking-tight ${urgencyStyles.labelColor}`}>
            {analysis.urgencyLabel || copy.urgencyLabels[analysis.urgency]}
          </div>
          <p className="mt-1 text-sm sm:text-base leading-relaxed opacity-90">
            {analysis.urgencyReason}
          </p>
        </div>
      </section>

      {/* Main 2-column grid on desktop, single column on mobile */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left/Top primary column */}
        <div className="lg:col-span-7 space-y-5">
          {/* 2. What is this? */}
          <section className="rounded-2xl bg-white border border-stone-200 p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-base font-semibold text-stone-900">
                {copy.cards.whatIsThis}
              </h2>
              <span className="text-xs text-stone-500 truncate max-w-[55%]">
                {analysis.whatIsThis.senderCategory}
              </span>
            </div>

            <div className="mt-4 pt-4 border-t border-stone-100 space-y-3">
              <div className="flex items-start gap-2.5">
                <Building2 className="w-4 h-4 text-stone-400 mt-1 shrink-0" aria-hidden="true" />
                <div>
                  <div className="text-xs text-stone-500">{copy.cards.senderLabel}</div>
                  <div className="text-base font-semibold text-stone-900">
                    {analysis.whatIsThis.sender}
                  </div>
                </div>
              </div>

              <p className="text-base sm:text-[17px] text-stone-800 leading-relaxed font-medium">
                {analysis.whatIsThis.summary}
              </p>

              {analysis.whatIsThis.referenceNumber && (
                <div className="pt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-stone-500">
                  <span>{copy.cards.refLabel}:</span>
                  <span className="font-mono tabular-nums text-stone-800 font-medium">
                    {analysis.whatIsThis.referenceNumber}
                  </span>
                </div>
              )}
            </div>
          </section>

          {/* 5. Next Steps Checklist */}
          <section className="rounded-2xl bg-white border border-stone-200 p-5 sm:p-6">
            <h2 className="text-base font-semibold text-stone-900">
              {copy.cards.nextSteps}
            </h2>
            <ul className="mt-4 divide-y divide-stone-100">
              {analysis.nextSteps.map((step, index) => {
                const isDone = Boolean(checkedSteps[index]);
                return (
                  <li key={index}>
                    <button
                      type="button"
                      onClick={() => toggleStep(index)}
                      className="w-full min-h-[48px] py-3 text-left flex items-start gap-3 cursor-pointer group"
                    >
                      <span className="mt-0.5 shrink-0 text-stone-400 group-hover:text-[#C8102E] transition-colors">
                        {isDone ? (
                          <CheckSquare className="w-5 h-5 text-emerald-700" aria-hidden="true" />
                        ) : (
                          <Square className="w-5 h-5" aria-hidden="true" />
                        )}
                      </span>
                      <span
                        className={`text-sm sm:text-base leading-relaxed transition-colors ${
                          isDone ? 'line-through text-stone-400' : 'text-stone-800'
                        }`}
                      >
                        {step}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>

          {/* 6. Glossary */}
          {analysis.glossary.length > 0 && (
            <section className="rounded-2xl bg-white border border-stone-200 p-5 sm:p-6">
              <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1">
                <h2 className="text-base font-semibold text-stone-900">
                  {copy.cards.glossary}
                </h2>
                <span className="text-xs text-stone-500">
                  {copy.cards.glossaryHint}
                </span>
              </div>

              <div className="mt-4 divide-y divide-stone-100">
                {analysis.glossary.map((item, idx) => {
                  const isOpen = Boolean(openGlossary[idx]);
                  return (
                    <div key={`${item.term}-${idx}`} className="py-1">
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        onClick={() => toggleGlossary(idx)}
                        className="w-full min-h-[44px] py-2.5 flex items-center justify-between gap-3 text-left cursor-pointer"
                      >
                        <span className="text-sm sm:text-base font-semibold text-stone-900">
                          {item.term}
                        </span>
                        <ChevronDown
                          className={`w-4 h-4 text-stone-500 shrink-0 transition-transform duration-150 ${
                            isOpen ? 'rotate-180' : ''
                          }`}
                          aria-hidden="true"
                        />
                      </button>
                      {isOpen && (
                        <p className="pb-3 pr-6 text-sm text-stone-600 leading-relaxed">
                          {item.explanation}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          )}
        </div>

        {/* Right/Secondary column: Deadline, Money, Warnings */}
        <div className="lg:col-span-5 space-y-5">
          {/* 3. Deadline Card */}
          <section className="rounded-2xl bg-white border border-stone-200 p-5 sm:p-6">
            <div className="flex items-center gap-2 text-stone-900">
              <Calendar className="w-4 h-4 text-[#C8102E] shrink-0" aria-hidden="true" />
              <h2 className="text-base font-semibold">{copy.cards.deadline}</h2>
            </div>

            <div className="mt-4 pt-4 border-t border-stone-100 space-y-3">
              {analysis.deadline.hasDeadline ? (
                <>
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <span className="text-xl font-bold font-mono tabular-nums text-stone-900">
                      {analysis.deadline.displayDate}
                    </span>
                    {countdownText && (
                      <span className={`text-sm font-semibold tabular-nums ${countdownTone}`}>
                        {countdownText}
                      </span>
                    )}
                  </div>
                  <div>
                    <div className="text-xs font-medium text-stone-500">
                      {copy.cards.ifMissedLabel}
                    </div>
                    <p className="mt-1 text-sm text-stone-700 leading-relaxed">
                      {analysis.deadline.consequenceIfMissed}
                    </p>
                  </div>
                </>
              ) : (
                <div className="space-y-2">
                  <div className="text-base font-medium text-stone-700">
                    {copy.cards.noDeadline}
                  </div>
                  <p className="text-sm text-stone-600 leading-relaxed">
                    {analysis.deadline.consequenceIfMissed}
                  </p>
                </div>
              )}
            </div>
          </section>

          {/* 4. Money Card */}
          <section className="rounded-2xl bg-white border border-stone-200 p-5 sm:p-6">
            <div className="flex items-center gap-2 text-stone-900">
              <Euro className="w-4 h-4 text-[#C8102E] shrink-0" aria-hidden="true" />
              <h2 className="text-base font-semibold">{copy.cards.money}</h2>
            </div>

            <div className="mt-4 pt-4 border-t border-stone-100 space-y-3">
              {analysis.money.direction === 'pay' && (
                <div>
                  <div className="text-xs font-medium text-stone-500">
                    {copy.cards.toPayLabel}
                  </div>
                  <div className="mt-1 text-2xl font-bold font-mono tabular-nums text-[#C8102E]">
                    {analysis.money.amountFormatted || copy.cards.unclearMoneyLabel}
                  </div>
                </div>
              )}

              {analysis.money.direction === 'receive' && (
                <div>
                  <div className="text-xs font-medium text-stone-500">
                    {copy.cards.toReceiveLabel}
                  </div>
                  <div className="mt-1 text-2xl font-bold font-mono tabular-nums text-emerald-700">
                    {analysis.money.amountFormatted || copy.cards.unclearMoneyLabel}
                  </div>
                </div>
              )}

              {analysis.money.direction === 'none' && (
                <div className="text-base font-medium text-stone-700">
                  {copy.cards.noMoneyLabel}
                </div>
              )}

              {analysis.money.direction === 'unclear' && (
                <div className="text-base font-medium text-amber-800">
                  {copy.cards.unclearMoneyLabel}
                </div>
              )}

              <p className="text-sm text-stone-600 leading-relaxed">
                {analysis.money.notes}
              </p>

              {(analysis.money.iban || analysis.money.paymentReference) && (
                <div className="pt-2 space-y-2 border-t border-stone-100 text-xs">
                  {analysis.money.iban && (
                    <div>
                      <span className="text-stone-500 block">{copy.cards.ibanLabel}</span>
                      <span className="font-mono tabular-nums text-stone-900 font-medium break-all">
                        {analysis.money.iban}
                      </span>
                    </div>
                  )}
                  {analysis.money.paymentReference && (
                    <div>
                      <span className="text-stone-500 block">{copy.cards.paymentRefLabel}</span>
                      <span className="font-mono tabular-nums text-stone-900 font-medium break-all">
                        {analysis.money.paymentReference}
                      </span>
                    </div>
                  )}
                </div>
              )}
            </div>
          </section>

          {/* Unclear / Missing Warning (Anti-hallucination guard) */}
          {analysis.unclearDetails.length > 0 && (
            <section className="rounded-2xl bg-amber-50/70 border border-amber-200 p-5">
              <div className="flex items-center gap-2 text-amber-900">
                <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
                <h2 className="text-sm font-semibold">{copy.cards.unclearTitle}</h2>
              </div>
              <ul className="mt-2.5 space-y-1.5 text-sm text-amber-950/90 list-disc pl-5">
                {analysis.unclearDetails.map((detail, idx) => (
                  <li key={idx}>{detail}</li>
                ))}
              </ul>
            </section>
          )}

          {/* Arbeiterkammer / Lawyer Recommendation */}
          {(analysis.recommendLegalHelp || analysis.urgency === 'red') && (
            <section className="rounded-2xl bg-stone-100 border border-stone-200 p-5">
              <div className="flex items-start gap-3">
                <Scale className="w-5 h-5 text-stone-700 shrink-0 mt-0.5" aria-hidden="true" />
                <div className="space-y-2">
                  <h2 className="text-sm font-semibold text-stone-900">
                    {copy.cards.legalHelpTitle}
                  </h2>
                  {analysis.legalHelpReason && (
                    <p className="text-sm text-stone-700 leading-relaxed">
                      {analysis.legalHelpReason}
                    </p>
                  )}
                  <a
                    href="https://www.arbeiterkammer.at/beratung/index.html"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#C8102E] hover:underline min-h-[44px]"
                  >
                    <span>{copy.cards.legalHelpAction}</span>
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                </div>
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
