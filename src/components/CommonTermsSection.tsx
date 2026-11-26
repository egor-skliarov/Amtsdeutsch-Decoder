import { ExternalLink } from 'lucide-react';
import type { UiCopy } from '../lib/i18n.ts';

interface CommonTermsSectionProps {
  copy: UiCopy;
}

export function CommonTermsSection({ copy }: CommonTermsSectionProps) {
  return (
    <div className="space-y-12 pt-10 border-t border-stone-200">
      <section id="authorities" className="scroll-mt-8 space-y-5">
        <div className="max-w-2xl">
          <h2 className="text-xl sm:text-2xl font-semibold text-stone-900">
            {copy.authoritiesSection.heading}
          </h2>
          <p className="mt-1.5 text-sm sm:text-base text-stone-600">
            {copy.authoritiesSection.subheading}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {copy.authoritiesSection.items.map((item) => (
            <div
              key={item.name}
              className="rounded-2xl bg-white border border-stone-200 p-5 space-y-1.5"
            >
              <div className="text-xs font-medium text-[#C8102E]">
                {item.topic}
              </div>
              <h3 className="text-base font-semibold text-stone-900">
                {item.name}
              </h3>
              <p className="text-sm text-stone-600 leading-relaxed">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section
        id="legal-help"
        className="scroll-mt-8 rounded-2xl bg-white border border-stone-200 p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6"
      >
        <div className="max-w-2xl space-y-2">
          <h2 className="text-lg sm:text-xl font-semibold text-stone-900">
            {copy.legalSection.heading}
          </h2>
          <p className="text-sm sm:text-base text-stone-600 leading-relaxed">
            {copy.legalSection.bodyBeforeAk}
            <strong className="font-semibold text-stone-900">
              {copy.legalSection.akName}
            </strong>
            {copy.legalSection.bodyBetween}
            <strong className="font-semibold text-stone-900">
              {copy.legalSection.lawyerName}
            </strong>
            {copy.legalSection.bodyAfter}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 shrink-0">
          <a
            href="https://www.arbeiterkammer.at/beratung/index.html"
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[44px] px-4 py-2.5 rounded-xl bg-stone-900 hover:bg-stone-800 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
          >
            <span>{copy.legalSection.akButton}</span>
            <ExternalLink className="w-4 h-4" aria-hidden="true" />
          </a>
          <a
            href="https://www.rechtsanwaelte.at/buergerservice/servicecorner/erste-anwaltliche-auskunft/"
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[44px] px-4 py-2.5 rounded-xl bg-white border border-stone-300 hover:bg-stone-50 text-stone-900 text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
          >
            <span>{copy.legalSection.initialInfoButton}</span>
            <ExternalLink className="w-4 h-4" aria-hidden="true" />
          </a>
        </div>
      </section>
    </div>
  );
}
