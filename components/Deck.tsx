import React from 'react';
import { motion } from 'motion/react';
import CardBack from './CardBack';

interface DeckProps {
  phase: 'idle' | 'shuffling' | 'dealing';
  onDraw: () => void;
}

const DECK_SIZE = 7;
const REST_ROTATIONS = [-3, 2.2, -1.5, 2.8, -2, 1.2, 0];

const Deck: React.FC<DeckProps> = ({ phase, onDraw }) => {
  const isIdle = phase === 'idle';
  const isShuffling = phase === 'shuffling';
  const isDealing = phase === 'dealing';

  return (
    <motion.div
      className={`relative w-[28vw] max-w-[230px] aspect-[571/800] ${isIdle ? 'cursor-pointer' : ''}`}
      onClick={isIdle ? onDraw : undefined}
      animate={
        isDealing
          ? { opacity: 0, scale: 0.85, y: 0 }
          : isIdle
          ? { y: [0, -8, 0], opacity: 1, scale: 1 }
          : { y: 0, opacity: 1, scale: 1 }
      }
      transition={
        isDealing
          ? { duration: 0.4, ease: 'easeOut' }
          : isIdle
          ? { y: { duration: 3, repeat: Infinity, ease: 'easeInOut' } }
          : { duration: 0.2 }
      }
      role={isIdle ? 'button' : undefined}
      tabIndex={isIdle ? 0 : undefined}
      aria-label={isIdle ? '点击牌堆抽三张' : undefined}
      onKeyDown={(e) => {
        if (isIdle && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          onDraw();
        }
      }}
    >
      {Array.from({ length: DECK_SIZE }).map((_, i) => {
        const offset = (DECK_SIZE - 1 - i) * 2;
        const restRotate = REST_ROTATIONS[i] ?? 0;
        const dir = i % 2 === 0 ? -1 : 1;

        return (
          <motion.div
            key={i}
            className="absolute inset-0"
            initial={false}
            animate={
              isShuffling
                ? {
                    x: [0, dir * 90, 0, dir * 90, 0],
                    y: [-offset, -offset - 8, -offset, -offset - 8, -offset],
                    rotate: [restRotate, dir * 12, restRotate, dir * 12, restRotate],
                  }
                : {
                    x: offset,
                    y: -offset,
                    rotate: restRotate,
                  }
            }
            transition={
              isShuffling
                ? {
                    duration: 1.1,
                    delay: i * 0.04,
                    ease: 'easeInOut',
                  }
                : { duration: 0.3 }
            }
          >
            <CardBack />
          </motion.div>
        );
      })}
    </motion.div>
  );
};

export default Deck;
