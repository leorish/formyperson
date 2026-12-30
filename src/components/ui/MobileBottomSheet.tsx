import { X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, type ReactNode } from 'react';
import { EASE_SMOOTH, MOTION_DURATION } from '../../lib/motion';

interface MobileBottomSheetProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  footer?: ReactNode;
  maxHeightClass?: string;
}

export function MobileBottomSheet({
  open,
  onClose,
  title,
  children,
  footer,
  maxHeightClass = 'max-h-[86dvh]',
}: MobileBottomSheetProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-end justify-center lg:hidden">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={onClose}
            className="absolute inset-0 bg-[#252322]/40 backdrop-blur-[2px]"
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={title}
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ duration: MOTION_DURATION.drawer, ease: EASE_SMOOTH }}
            className={`relative flex w-full flex-col rounded-t-[28px] border-t border-line bg-surface float-shadow ${maxHeightClass}`}
          >
            {/* Drag Handle */}
            <div className="flex justify-center pt-3 pb-1">
              <span className="h-1 w-10 rounded-full bg-line-strong" aria-hidden="true" />
            </div>

            {/* Header */}
            <div className="flex items-center justify-between border-b border-line/80 px-5 pt-2 pb-3.5">
              <h2 className="font-serif text-2xl text-espresso">{title}</h2>
              <button
                type="button"
                aria-label={`Close ${title}`}
                onClick={onClose}
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-line bg-card text-ink transition-colors hover:bg-porcelain"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto overscroll-contain px-5 py-5">
              {children}
            </div>

            {/* Optional Sticky Footer */}
            {footer && (
              <div className="safe-sheet border-t border-line/80 bg-surface px-5 pt-3">
                {footer}
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
