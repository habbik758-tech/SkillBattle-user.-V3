import React, { useState } from 'react';
import { ArrowLeft, Check, Mail, Send } from 'lucide-react';
import { SUPPORT_TELEGRAM_URL } from '../constants/assets';

interface CustomerSupportViewProps {
  onBack: () => void;
  supportEmail?: string;
  supportTelegram?: string;
}

export const CustomerSupportView: React.FC<CustomerSupportViewProps> = ({
  onBack,
  supportEmail = 'contactontelegramonly@xyz.com',
  supportTelegram = SUPPORT_TELEGRAM_URL,
}) => {
  const [copiedNotice, setCopiedNotice] = useState<string | null>(null);

  const handleCopy = (label: string, value: string) => {
    navigator.clipboard?.writeText(value).catch(() => {});
    setCopiedNotice(`${label} copied: ${value}`);
    setTimeout(() => setCopiedNotice(null), 2200);
  };

  return (
    <div className="min-h-screen bg-white dark:bg-zinc-950 flex flex-col pb-10">
      {/* Black Top Header */}
      <header className="sticky top-0 z-30 bg-[#0B0C10] text-white">
        <div className="max-w-3xl mx-auto px-4 h-14 flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="min-w-[44px] min-h-[44px] -ml-2 flex items-center justify-center text-white"
            aria-label="Back"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-lg font-semibold">Customer Support</h1>
        </div>
      </header>

      <main className="w-full max-w-3xl mx-auto px-5 py-3 space-y-6">
        <div className="divide-y divide-slate-200 dark:divide-zinc-800 text-[15px] text-slate-900 dark:text-zinc-100">
          <div className="py-4">
            <span className="font-medium">Address :</span>
            <span>REPLY TIME ONLY 10AM - 10PM FIX !! ⚡</span>
          </div>

          <div className="py-4 flex items-center justify-between gap-3">
            <div className="min-w-0 break-words">
              <span className="font-medium">Email :</span>
              <span>{supportEmail}</span>
            </div>
            <button
              type="button"
              onClick={() => handleCopy('Email', supportEmail)}
              aria-label="Copy support email"
              className="w-8 h-6 rounded-sm bg-[#62E699] hover:bg-[#4cd986] text-white flex items-center justify-center shrink-0 transition-colors"
            >
              <Mail className="w-4 h-4" />
            </button>
          </div>

          <div className="py-4 flex items-center justify-between gap-3">
            <div className="min-w-0 break-words">
              <span className="font-medium">Telegram : </span>
              <a
                href={supportTelegram}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-sky-600 dark:text-sky-400 hover:underline"
              >
                SKILLBATTLE care
              </a>
            </div>
            <a
              href={supportTelegram}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Open SKILLBATTLE care on Telegram"
              className="w-7 h-7 rounded-full bg-sky-500 hover:bg-sky-600 text-white flex items-center justify-center shrink-0 transition-colors"
            >
              <Send className="w-3.5 h-3.5 -ml-0.5" />
            </a>
          </div>

          <div className="py-4">
            <span className="font-medium">Street :</span>
            <span>INDIAN ESPORTS COMMUNITY ⚡</span>
          </div>

          <div className="py-4 leading-snug">
            <span className="font-medium">Time :</span>
            <span>10AM - 10PM • SO DON&apos;T SPAM MESSAGE JUST WAIT FOR OUR REPLY ⚡</span>
          </div>
        </div>

        {copiedNotice && (
          <div className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 px-3 py-2 text-xs font-medium text-emerald-700 dark:text-emerald-300">
            <Check className="w-3.5 h-3.5" />
            <span>{copiedNotice}</span>
          </div>
        )}

      </main>
    </div>
  );
};
