import { Heart } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useState } from 'react';

export function InteractiveOpening() {
  const [visible, setVisible] = useState(() => {
    if (typeof window === 'undefined') return false;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
    try {
      return !sessionStorage.getItem('fmp_intro_seen');
    } catch {
      return false;
    }
  });
  const [step, setStep] = useState<'sealed' | 'opened'>('sealed');

  useEffect(() => {
    if (!visible) return;
    const t1 = window.setTimeout(() => setStep('opened'), 450);
    const t2 = window.setTimeout(() => {
      setVisible(false);
      try {
        sessionStorage.setItem('fmp_intro_seen', '1');
      } catch {
        // ignore
      }
    }, 1500);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [visible]);

  const dismiss = () => {
    setVisible(false);
    try {
      sessionStorage.setItem('fmp_intro_seen', '1');
    } catch {
      // ignore
    }
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35 }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center paper-grain px-6 text-center"
        >
          <div className="relative flex flex-col items-center">
            {/* Emerging Letter Card */}
            <motion.div
              initial={{ y: 26, opacity: 0 }}
              animate={step === 'opened' ? { y: -22, opacity: 1 } : { y: 26, opacity: 0 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="z-10 w-64 rounded-lg border border-[#D8C9B6] bg-[#FFFDF8] px-5 py-4 shadow-sm"
            >
              <p className="font-[family-name:var(--font-hand)] text-2xl text-[#B64B5C]">
                Thinking about someone?
              </p>
            </motion.div>

            {/* Vintage Paper Envelope */}
            <div className="relative -mt-8 flex h-36 w-72 flex-col items-center justify-center rounded-b-xl border border-[#D8C9B6] bg-[#F2E9DC] shadow-sm">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#B64B5C] text-[#FFFDF8] shadow-xs">
                <Heart className="h-4 w-4 fill-current" />
              </div>
              <p className="mt-2 font-[family-name:var(--font-hand)] text-xl text-[#25231F]">
                Hey, you.
              </p>
            </div>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: step === 'opened' ? 1 : 0 }}
              transition={{ duration: 0.3 }}
              className="mt-5 font-serif text-lg font-semibold tracking-tight text-[#25231F]"
            >
              ForMyPerson
            </motion.p>
          </div>

          <button
            type="button"
            onClick={dismiss}
            className="mt-8 text-xs font-medium text-[#77716B] underline underline-offset-4 hover:text-[#25231F]"
          >
            Skip intro
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
