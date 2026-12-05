import React from 'react';

interface CardBackProps {
  className?: string;
}

const CardBack: React.FC<CardBackProps> = ({ className = '' }) => {
  return (
    <div
      className={`relative w-full h-full rounded-xl bg-gradient-to-br from-[#2d1f66] via-[#1f164d] to-[#120d33] shadow-2xl border border-[#e8c77a]/30 sheen select-none ${className}`}
    >
      {/* 金色细内框 */}
      <div className="absolute inset-2 rounded-lg border border-[#e8c77a]/75 pointer-events-none" />
      <div className="absolute inset-3 rounded-md border border-[#e8c77a]/25 pointer-events-none" />

      {/* 居中金色星芒曼陀罗图腾 + OH 标识 */}
      <div className="relative z-10 w-full h-full flex flex-col items-center justify-center gap-2 px-3">
        <svg
          viewBox="0 0 100 100"
          className="w-12 h-12 md:w-20 md:h-20 text-[#e8c77a] drop-shadow-[0_0_8px_rgba(232,199,122,0.45)]"
          fill="none"
          aria-hidden="true"
        >
          {/* 同心圆 */}
          <circle cx="50" cy="50" r="40" stroke="currentColor" strokeWidth="1" strokeOpacity="0.55" />
          <circle cx="50" cy="50" r="28" stroke="currentColor" strokeWidth="1" strokeOpacity="0.8" />
          <circle cx="50" cy="50" r="14" stroke="currentColor" strokeWidth="1.2" />
          <circle cx="50" cy="50" r="3" fill="currentColor" />
          {/* 八芒星线 */}
          <line x1="50" y1="6" x2="50" y2="94" stroke="currentColor" strokeWidth="1" strokeOpacity="0.85" />
          <line x1="6" y1="50" x2="94" y2="50" stroke="currentColor" strokeWidth="1" strokeOpacity="0.85" />
          <line x1="19" y1="19" x2="81" y2="81" stroke="currentColor" strokeWidth="0.9" strokeOpacity="0.7" />
          <line x1="81" y1="19" x2="19" y2="81" stroke="currentColor" strokeWidth="0.9" strokeOpacity="0.7" />
          {/* 菱形内星 */}
          <polygon
            points="50,14 58,42 86,50 58,58 50,86 42,58 14,50 42,42"
            stroke="currentColor"
            strokeWidth="1.1"
            fill="currentColor"
            fillOpacity="0.08"
          />
        </svg>
        <span className="font-serif italic tracking-[0.25em] text-xs md:text-sm text-[#e8c77a]/90">
          OH
        </span>
      </div>
    </div>
  );
};

export default CardBack;
