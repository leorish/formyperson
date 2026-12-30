import React from 'react';
import { HandDrawnHeart } from './ScrapbookAssets';

interface SlideStoryButtonsProps {
  onPrev?: () => void;
  onNext?: () => void;
  nextLabel?: string;
  className?: string;
}

export const SlideStoryButtons: React.FC<SlideStoryButtonsProps> = ({
  onPrev,
  onNext,
  nextLabel = 'Next',
  className = '',
}) => {
  return (
    <div
      className={`inline-flex items-center gap-2.5 z-40 anim-pop-up ${className}`}
      style={{ '--delay': '420ms' } as React.CSSProperties}
    >
      {onPrev && (
        <button
          type="button"
          onClick={onPrev}
          className="inline-flex items-center gap-1.5 px-4 py-1.5 bg-[#FFFAF9]/92 hover:bg-[#FCE8ED] text-[#8E3657] border border-[#E5B5C5] rounded-[2px] font-caveat font-bold text-[17px] sm:text-[18px] leading-none cursor-pointer transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0 whitespace-nowrap"
          style={{ boxShadow: '1px 3px 8px rgba(105, 43, 65, 0.14)' }}
        >
          <span>← Back</span>
        </button>
      )}
      {onNext && (
        <button
          type="button"
          onClick={onNext}
          className="inline-flex items-center gap-1.5 px-4 py-1.5 bg-[#FCE8ED]/95 hover:bg-[#F5CAD5] text-[#9A2D55] border border-[#E2A8BC] rounded-[2px] font-caveat font-bold text-[17px] sm:text-[18px] leading-none cursor-pointer transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0 whitespace-nowrap"
          style={{ boxShadow: '1px 3px 8px rgba(105, 43, 65, 0.16)' }}
        >
          <span>{nextLabel} →</span>
          <HandDrawnHeart className="w-3.5 h-3.5" color="#C43B64" />
        </button>
      )}
    </div>
  );
};
