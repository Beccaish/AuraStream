import { Check, Download, Share, X } from 'lucide-react';
import { useState } from 'react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export function PWAInstallButton() {
  const { canPromptInstall, isInstalled, isIOS, promptInstall } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return (
      <span className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-full bg-[#151823] border border-[#5EEAD4]/30 text-xs font-semibold text-[#5EEAD4] whitespace-nowrap">
        <Check className="w-3.5 h-3.5" aria-hidden="true" />
        <span>App Installed</span>
      </span>
    );
  }

  if (!canPromptInstall && !isIOS) {
    return null;
  }

  return (
    <>
      <button
        type="button"
        onClick={() => {
          if (canPromptInstall) {
            void promptInstall();
          } else if (isIOS) {
            setShowIOSGuide(true);
          }
        }}
        className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] rounded-full bg-[#1C2134] hover:bg-[#5EEAD4] text-[#5EEAD4] hover:text-[#0B1316] border border-[#5EEAD4]/35 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
      >
        <Download className="w-3.5 h-3.5" aria-hidden="true" />
        <span>Install App</span>
      </button>

      {showIOSGuide && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Install AuraStream on iPhone or iPad"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#070910]/85 backdrop-blur-md"
        >
          <div className="max-w-sm w-full rounded-3xl bg-[#151825] border border-[#C4B5FD]/30 p-6 text-left shadow-2xl">
            <div className="flex items-center justify-between gap-2 mb-3">
              <h3 className="font-display text-lg font-bold text-white">
                Install AuraStream
              </h3>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                aria-label="Close install instructions"
                className="w-8 h-8 rounded-full bg-[#1E2336] flex items-center justify-center text-[#A3AAB8] hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
            <p className="text-xs sm:text-sm text-[#CBD2E0] leading-relaxed">
              Add AuraStream to your Home Screen so downloaded videos launch full-screen even in airplane mode:
            </p>
            <ol className="mt-4 space-y-2.5 text-xs sm:text-sm text-[#A3AAB8]">
              <li className="flex items-center gap-2.5">
                <span className="w-6 h-6 rounded-full bg-[#5EEAD4]/20 text-[#5EEAD4] font-bold flex items-center justify-center shrink-0">
                  1
                </span>
                <span>
                  Tap Safari&apos;s <Share className="inline w-3.5 h-3.5 text-[#5EEAD4] mx-0.5" aria-hidden="true" />{' '}
                  <strong className="text-white">Share</strong> button.
                </span>
              </li>
              <li className="flex items-center gap-2.5">
                <span className="w-6 h-6 rounded-full bg-[#5EEAD4]/20 text-[#5EEAD4] font-bold flex items-center justify-center shrink-0">
                  2
                </span>
                <span>
                  Scroll down and tap <strong className="text-white">Add to Home Screen</strong>.
                </span>
              </li>
            </ol>
            <button
              type="button"
              onClick={() => setShowIOSGuide(false)}
              className="mt-5 w-full py-2.5 rounded-full bg-[#5EEAD4] hover:bg-[#7CF2E0] text-[#0B1316] text-xs font-bold transition-colors cursor-pointer"
            >
              Got It
            </button>
          </div>
        </div>
      )}
    </>
  );
}
