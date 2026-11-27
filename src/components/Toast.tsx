import { AnimatePresence, motion } from 'motion/react';
import { Bookmark, Check, X } from 'lucide-react';

export interface ToastMessage {
  id: number;
  type: 'saved' | 'removed';
  jobTitle: string;
}

interface ToastProps {
  toast: ToastMessage | null;
  onDismiss: () => void;
  onOpenSaved: () => void;
}

export function Toast({ toast, onDismiss, onOpenSaved }: ToastProps) {
  return (
    <div
      className="fixed bottom-5 left-1/2 -translate-x-1/2 z-[60] w-[calc(100%-2rem)] max-w-lg pointer-events-none"
      aria-live="polite"
      aria-atomic="true"
    >
      <AnimatePresence mode="wait">
        {toast && (
          <motion.div
            key={toast.id}
            role="status"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-auto bg-slate-900 text-white border border-slate-700 rounded-xl px-4 py-3.5 shadow-lg flex items-center justify-between gap-3"
          >
            <div className="flex items-center gap-3 min-w-0">
              <span
                className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                  toast.type === 'saved'
                    ? 'bg-teal-700 text-white'
                    : 'bg-slate-700 text-slate-200'
                }`}
                aria-hidden="true"
              >
                {toast.type === 'saved' ? (
                  <Check className="w-4 h-4" />
                ) : (
                  <Bookmark className="w-4 h-4" />
                )}
              </span>

              <div className="min-w-0">
                <p className="text-sm sm:text-base font-semibold text-white truncate">
                  {toast.jobTitle}
                </p>
                <p className="text-xs sm:text-sm text-slate-300">
                  {toast.type === 'saved'
                    ? '관심 목록에 저장되었습니다.'
                    : '관심 목록에서 삭제되었습니다.'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {toast.type === 'saved' && (
                <button
                  type="button"
                  onClick={() => {
                    onDismiss();
                    onOpenSaved();
                  }}
                  className="px-3 py-1.5 text-xs sm:text-sm font-semibold text-teal-100 bg-teal-800 hover:bg-teal-700 rounded-lg transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  목록 보기
                </button>
              )}

              <button
                type="button"
                onClick={onDismiss}
                aria-label="알림 닫기"
                className="p-1.5 text-slate-300 hover:text-white hover:bg-slate-800 rounded-lg transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
