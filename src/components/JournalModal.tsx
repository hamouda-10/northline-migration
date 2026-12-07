import React from 'react';
import { X } from 'lucide-react';
import { JOURNAL_ARTICLES } from '../pliko/data';

interface JournalModalProps {
  open: boolean;
  onClose: () => void;
  onOpenShop: () => void;
}

export const JournalModal: React.FC<JournalModalProps> = ({ open, onClose, onOpenShop }) => {
  if (!open) return null;

  return (
    <div
      dir="rtl"
      data-overlay="true"
      className="fixed inset-0 z-40 flex items-center justify-center bg-[#0E1426]/45 p-4 md:p-8"
      role="dialog"
      aria-modal="true"
      aria-label="مجلة بليكو"
    >
      <div className="pliko-scroll max-h-[86vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-[#DFE3EC] bg-[#EFF1F4] text-[#0E1426] shadow-2xl">
        <div className="sticky top-0 flex items-center justify-between border-b border-[#DFE3EC] bg-white px-6 py-4">
          <div>
            <h3 className="font-ruqaa text-2xl text-[#0E1426]">مجلة بليكو للتنقل الكهربائي</h3>
            <p className="font-numeric text-xs text-[#5B6070]">
              نصائح عملية للقيادة والبطارية واختيار الإطارات في المدن المصرية
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#DFE3EC] text-[#0E1426] hover:bg-[#0E1426] hover:text-white cursor-pointer"
            aria-label="إغلاق المجلة"
          >
            <X size={16} />
          </button>
        </div>

        <div className="space-y-4 p-6">
          {JOURNAL_ARTICLES.map((art, i) => (
            <article
              key={art.id}
              className="rounded-xl border border-[#DFE3EC] bg-white p-6 space-y-2"
            >
              <div className="font-numeric text-xs text-[#5B6070]">
                0{i + 1}. {art.date}
              </div>
              <h4 className="font-ruqaa text-2xl leading-snug text-[#0E1426]">{art.title}</h4>
              <p className="font-numeric text-sm leading-relaxed text-[#5B6070]">{art.body}</p>
            </article>
          ))}

          <div className="flex justify-end pt-2">
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenShop();
              }}
              className="rounded-full bg-[var(--accent)] px-6 py-2.5 font-ruqaa text-lg text-white hover:opacity-90 cursor-pointer"
            >
              تصفح المتجر والقطع
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
