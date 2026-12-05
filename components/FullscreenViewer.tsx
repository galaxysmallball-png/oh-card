import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';

interface FullscreenViewerProps {
  cards: number[] | null;
  zoomed: number | null;
  imageUrl: (i: number) => string;
  onClose: () => void;
  onStep: (delta: number) => void;
}

const FullscreenViewer: React.FC<FullscreenViewerProps> = ({
  cards,
  zoomed,
  imageUrl,
  onClose,
  onStep,
}) => {
  const [touchX, setTouchX] = useState<number | null>(null);
  const isOpen = zoomed !== null && cards !== null;

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') onStep(1);
      if (e.key === 'ArrowLeft') onStep(-1);
    };
    const onFsChange = () => {
      if (!document.fullscreenElement) onClose();
    };
    window.addEventListener('keydown', onKey);
    document.addEventListener('fullscreenchange', onFsChange);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.removeEventListener('fullscreenchange', onFsChange);
    };
  }, [isOpen, onClose, onStep]);

  return (
    <AnimatePresence>
      {isOpen && cards && zoomed !== null && (
        <motion.div
          key="fullscreen-backdrop"
          className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center px-4 pt-14 pb-12"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          onClick={onClose}
          onTouchStart={(e) => setTouchX(e.touches[0].clientX)}
          onTouchEnd={(e) => {
            if (touchX === null) return;
            const dx = e.changedTouches[0].clientX - touchX;
            if (Math.abs(dx) > 50) {
              e.preventDefault();
              onStep(dx < 0 ? 1 : -1);
            }
            setTouchX(null);
          }}
        >
          <motion.img
            key={cards[zoomed]}
            layoutId={`card-${zoomed}`}
            src={imageUrl(cards[zoomed])}
            alt={`OH 卡 ${cards[zoomed] + 1}`}
            className="max-w-full max-h-full object-contain rounded-xl shadow-[0_0_50px_rgba(245,214,123,0.22)]"
            draggable={false}
            initial={{ opacity: 0.7 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ type: 'spring', stiffness: 260, damping: 26 }}
          />

          <button
            onClick={(e) => {
              e.stopPropagation();
              onStep(-1);
            }}
            className="absolute left-2 md:left-6 top-1/2 -translate-y-1/2 w-11 h-11 md:w-12 md:h-12 rounded-full bg-black/50 hover:bg-black/75 border border-white/25 backdrop-blur-sm text-white text-2xl cursor-pointer transition"
            aria-label="上一张"
          >
            ‹
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onStep(1);
            }}
            className="absolute right-2 md:right-6 top-1/2 -translate-y-1/2 w-11 h-11 md:w-12 md:h-12 rounded-full bg-black/50 hover:bg-black/75 border border-white/25 backdrop-blur-sm text-white text-2xl cursor-pointer transition"
            aria-label="下一张"
          >
            ›
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onClose();
            }}
            className="absolute top-3 right-3 md:top-6 md:right-6 w-11 h-11 rounded-full bg-black/50 hover:bg-black/75 border border-white/25 backdrop-blur-sm text-white text-xl cursor-pointer transition"
            aria-label="关闭"
          >
            ✕
          </button>
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-white/75 text-sm whitespace-nowrap">
            {zoomed + 1} / {cards.length} · 点击任意处返回
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default FullscreenViewer;
