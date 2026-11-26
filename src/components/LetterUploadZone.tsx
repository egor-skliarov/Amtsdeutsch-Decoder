import { useRef, useState } from 'react';
import { Camera, FileText, Upload, ArrowRight, Loader2 } from 'lucide-react';
import type { SampleLetter } from '../types.ts';
import type { UiCopy } from '../lib/i18n.ts';
import { SAMPLE_LETTERS } from '../lib/sampleLetters.ts';

interface LetterUploadZoneProps {
  copy: UiCopy;
  isAnalyzing: boolean;
  onFileSelected: (file: File) => void;
  onSampleSelected: (sample: SampleLetter) => void;
}

export function LetterUploadZone({
  copy,
  isAnalyzing,
  onFileSelected,
  onSampleSelected,
}: LetterUploadZoneProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const cameraInputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleFiles = (files: FileList | null) => {
    if (!files || files.length === 0 || isAnalyzing) return;
    onFileSelected(files[0]);
  };

  return (
    <div className="space-y-8">
      {/* Main Upload Surface */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          if (!isAnalyzing) setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          handleFiles(e.dataTransfer.files);
        }}
        className={`relative rounded-2xl border-2 border-dashed bg-white p-6 sm:p-10 transition-colors ${
          isDragging
            ? 'border-[#C8102E] bg-red-50/30'
            : 'border-stone-300 hover:border-stone-400'
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/heic,image/heif,application/pdf"
          className="sr-only"
          onChange={(e) => {
            handleFiles(e.target.files);
            e.target.value = '';
          }}
        />
        <input
          ref={cameraInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          className="sr-only"
          onChange={(e) => {
            handleFiles(e.target.files);
            e.target.value = '';
          }}
        />

        {isAnalyzing ? (
          <div className="py-10 flex flex-col items-center text-center max-w-md mx-auto">
            <div className="w-12 h-12 rounded-xl bg-red-50 text-[#C8102E] flex items-center justify-center mb-4">
              <Loader2 className="w-6 h-6 animate-spin" aria-hidden="true" />
            </div>
            <h2 className="text-lg font-semibold text-stone-900">
              {copy.analyzingTitle}
            </h2>
            <p className="mt-2 text-sm text-stone-600 leading-relaxed">
              {copy.analyzingSubtitle}
            </p>
          </div>
        ) : (
          <div className="flex flex-col items-center text-center max-w-lg mx-auto py-3">
            <div className="w-12 h-12 rounded-xl bg-stone-100 border border-stone-200 text-stone-700 flex items-center justify-center mb-5">
              <FileText className="w-6 h-6" aria-hidden="true" />
            </div>

            <h2 className="text-lg sm:text-xl font-semibold text-stone-900">
              {copy.uploadTitle}
            </h2>
            <p className="mt-2 text-sm text-stone-500">
              {copy.uploadHint}
            </p>

            <div className="mt-7 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 w-full sm:w-auto">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="min-h-[48px] px-6 py-3 rounded-xl bg-[#C8102E] hover:bg-[#A60D26] active:scale-[0.99] text-white font-semibold text-sm flex items-center justify-center gap-2.5 transition-all cursor-pointer whitespace-nowrap shrink-0"
              >
                <Upload className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{copy.uploadButton}</span>
              </button>

              <button
                type="button"
                onClick={() => cameraInputRef.current?.click()}
                className="min-h-[48px] px-6 py-3 rounded-xl bg-white hover:bg-stone-50 active:scale-[0.99] text-stone-900 border border-stone-300 font-semibold text-sm flex items-center justify-center gap-2.5 transition-all cursor-pointer whitespace-nowrap shrink-0"
              >
                <Camera className="w-4 h-4 shrink-0 text-stone-700" aria-hidden="true" />
                <span>{copy.cameraButton}</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Quick sample Austrian letters */}
      <div className="space-y-3">
        <p className="text-sm font-medium text-stone-600">
          {copy.examplesHeading}
        </p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {SAMPLE_LETTERS.map((sample) => {
            const localizedSample = copy.samples[sample.id];
            return (
              <button
                key={sample.id}
                type="button"
                disabled={isAnalyzing}
                onClick={() => onSampleSelected(sample)}
                className="group text-left p-4 rounded-xl bg-white border border-stone-200 hover:border-stone-400 transition-colors flex flex-col justify-between gap-3 min-h-[44px] cursor-pointer disabled:opacity-50"
              >
                <div>
                  <div className="text-xs font-medium text-[#C8102E]">
                    {sample.authorityTag}
                  </div>
                  <div className="mt-1 text-sm font-semibold text-stone-900 group-hover:text-[#C8102E] transition-colors">
                    {localizedSample ? localizedSample.title : sample.title}
                  </div>
                  <div className="mt-1 text-xs text-stone-500 leading-relaxed">
                    {localizedSample ? localizedSample.subtitle : sample.subtitle}
                  </div>
                </div>
                <div className="flex items-center gap-1.5 text-xs font-medium text-stone-700">
                  <span>{copy.analyzeSampleLabel}</span>
                  <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
