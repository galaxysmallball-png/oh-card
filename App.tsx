/// <reference types="vite/client" />
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion, MotionConfig } from 'motion/react';
import Tilt from 'react-parallax-tilt';
import CardBack from './components/CardBack';
import Deck from './components/Deck';
import FullscreenViewer from './components/FullscreenViewer';
import Starfield from './components/Starfield';
import { burstAtElement, burstCenter } from './utils/celebrate';

const TOTAL_IMAGES = 89; // public/cards/image-card/0.jpg ~ 88.jpg
const DRAW_COUNT = 3;

const SHUFFLE_MS = 1300;
const DEAL_STAGGER_MS = 150;
const DEAL_TOTAL_MS = 750;
const FLIP_STAGGER_MS = 350;
const FLIP_DURATION_MS = 700;

type Phase = 'idle' | 'shuffling' | 'dealing' | 'revealing' | 'done';

const imageUrl = (i: number) => `${import.meta.env.BASE_URL}cards/image-card/${i}.jpg`;

/** 从 0..TOTAL_IMAGES-1 中随机抽取 n 张不重复的卡 */
const drawDistinct = (n: number): number[] => {
  const pool = Array.from({ length: TOTAL_IMAGES }, (_, i) => i);
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, n);
};

// 每人只能抽一次：结果保存在本浏览器 localStorage
// 主持人如需让大家重新抽，可访问 ?reset 清除本机记录
const STORAGE_KEY = 'oh-card-draw3';

const loadSaved = (): number[] | null => {
  try {
    if (new URLSearchParams(window.location.search).has('reset')) {
      localStorage.removeItem(STORAGE_KEY);
      window.history.replaceState(null, '', window.location.pathname);
      return null;
    }
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
    if (
      Array.isArray(saved) &&
      saved.length === DRAW_COUNT &&
      saved.every((n) => Number.isInteger(n) && n >= 0 && n < TOTAL_IMAGES)
    ) {
      return saved;
    }
  } catch {
    /* ignore */
  }
  return null;
};

const preloadImages = (indices: number[]): Promise<void> =>
  Promise.all(
    indices.map(
      (i) =>
        new Promise<void>((resolve) => {
          const img = new Image();
          img.onload = img.onerror = () => resolve();
          img.src = imageUrl(i);
        })
    )
  ).then(() => undefined);

const App: React.FC = () => {
  const [initialSaved] = useState<number[] | null>(loadSaved);
  const [cards, setCards] = useState<number[] | null>(initialSaved);
  const [phase, setPhase] = useState<Phase>(initialSaved ? 'done' : 'idle');
  const [flippedSlots, setFlippedSlots] = useState<boolean[]>([false, false, false]);
  const [zoomed, setZoomed] = useState<number | null>(null);
  const [isReturning] = useState<boolean>(initialSaved !== null);

  const slotRefs = useRef<(HTMLDivElement | null)[]>([]);
  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  const schedule = (fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timersRef.current.push(id);
  };

  const draw = useCallback(() => {
    if (phase !== 'idle' || cards) return;

    const next = drawDistinct(DRAW_COUNT);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      /* ignore */
    }
    setCards(next);
    setPhase('shuffling');

    const preloadPromise = preloadImages(next);

    // 1. 洗牌 -> 发牌
    schedule(() => {
      setPhase('dealing');

      // 2. 发牌到位且图片预加载完成后 -> 依次翻牌
      schedule(() => {
        preloadPromise.then(() => {
          setPhase('revealing');

          for (let pos = 0; pos < DRAW_COUNT; pos++) {
            const flipStart = pos * FLIP_STAGGER_MS;
            schedule(() => {
              setFlippedSlots((prev) => {
                const updated = [...prev];
                updated[pos] = true;
                return updated;
              });

              // 每张翻开完成时触发该卡位置的星尘粒子
              schedule(() => {
                burstAtElement(slotRefs.current[pos]);
              }, FLIP_DURATION_MS - 60);
            }, flipStart);
          }

          // 第三张翻开后再来一次居中的盛大粒子，然后进入 done 状态
          const allFlippedMs = (DRAW_COUNT - 1) * FLIP_STAGGER_MS + FLIP_DURATION_MS;
          schedule(() => {
            burstCenter();
            setPhase('done');
          }, allFlippedMs + 120);
        });
      }, DEAL_TOTAL_MS);
    }, SHUFFLE_MS);
  }, [phase, cards]);

  // ---------- 全屏查看 ----------
  const openZoom = (pos: number) => {
    if (phase !== 'done') return;
    setZoomed(pos);
    const el = document.documentElement;
    if (el.requestFullscreen && !document.fullscreenElement) {
      el.requestFullscreen().catch(() => {});
    }
  };

  const closeZoom = useCallback(() => {
    setZoomed(null);
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    }
  }, []);

  const step = useCallback((delta: number) => {
    setZoomed((z) => (z === null ? z : (z + delta + DRAW_COUNT) % DRAW_COUNT));
  }, []);

  const showDeck = phase === 'idle' || phase === 'shuffling' || phase === 'dealing';
  const showSlots = phase === 'dealing' || phase === 'revealing' || phase === 'done';

  const subtitleText =
    phase === 'done'
      ? '任选一张或者三张卡牌来介绍一下自己'
      : phase === 'shuffling' || phase === 'dealing' || phase === 'revealing'
      ? '静候你的三张卡牌揭晓…'
      : '深呼吸，点击「抽三张」开启探索';

  return (
    <MotionConfig reducedMotion="user">
      <div
        className="relative min-h-screen w-full flex flex-col items-center justify-center px-4 py-8 select-none overflow-hidden"
        style={{
          background: 'radial-gradient(circle at 50% 42%, #2a1f5c 0%, #151038 55%, #0b0820 100%)',
        }}
      >
        <Starfield />

        <div className="relative z-10 w-full flex flex-col items-center">
          <h1 className="text-3xl md:text-4xl font-bold tracking-wide mb-2 bg-gradient-to-r from-[#f5d67b] via-white to-[#c4b5fd] bg-clip-text text-transparent">
            OH 卡 · 抽三张
          </h1>

          <motion.p
            key={phase === 'done' ? 'done-copy' : 'pre-copy'}
            initial={phase === 'done' ? { opacity: 0, y: 6 } : false}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className={`mb-8 text-center max-w-md min-h-7 ${
              phase === 'done'
                ? 'text-lg md:text-xl text-indigo-50 font-medium'
                : 'text-sm md:text-base text-indigo-100 opacity-85'
            }`}
          >
            {subtitleText}
          </motion.p>

          {/* 牌堆与三卡槽共享居中舞台 */}
          <div className="relative w-full flex items-center justify-center min-h-[42vw] sm:min-h-[330px] mb-9">
            {showDeck && (
              <div className={phase === 'dealing' ? 'absolute inset-0 flex items-center justify-center pointer-events-none' : 'flex items-center justify-center'}>
                <Deck phase={phase as 'idle' | 'shuffling' | 'dealing'} onDraw={draw} />
              </div>
            )}

            {showSlots && cards && (
              <div className="flex flex-row gap-3 md:gap-8 items-center justify-center">
                {cards.map((cardIdx, pos) => {
                  const slotWidthApprox =
                    typeof window !== 'undefined' ? Math.min(window.innerWidth * 0.28, 230) + (window.innerWidth >= 768 ? 32 : 12) : 220;
                  const fromCenterX = (1 - pos) * slotWidthApprox;

                  if (phase === 'done') {
                    return (
                      <motion.div
                        key={`done-${pos}`}
                        initial={isReturning ? { opacity: 0, y: 20 } : false}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.45, delay: isReturning ? pos * 0.12 : 0 }}
                        className="w-[28vw] max-w-[230px] aspect-[571/800]"
                      >
                        <Tilt
                          tiltMaxAngleX={12}
                          tiltMaxAngleY={12}
                          glareEnable={true}
                          glareMaxOpacity={0.35}
                          glareColor="#ffffff"
                          glarePosition="all"
                          glareBorderRadius="0.75rem"
                          scale={1.04}
                          gyroscope={true}
                          className="w-full h-full rounded-xl"
                        >
                          <motion.div
                            layoutId={`card-${pos}`}
                            onClick={() => openZoom(pos)}
                            className="w-full h-full rounded-xl overflow-hidden cursor-pointer card-gold-glow ring-1 ring-[#e8c77a]/45 hover:ring-2 hover:ring-[#f5d67b] transition-shadow"
                          >
                            <img
                              src={imageUrl(cardIdx)}
                              alt={`OH 卡 ${cardIdx + 1}`}
                              className="w-full h-full object-cover"
                              draggable={false}
                            />
                          </motion.div>
                        </Tilt>
                      </motion.div>
                    );
                  }

                  const isFlipped = flippedSlots[pos];
                  return (
                    <motion.div
                      key={`deal-${pos}`}
                      ref={(el) => {
                        slotRefs.current[pos] = el;
                      }}
                      initial={{ x: fromCenterX, y: -20, scale: 0.8, opacity: 0 }}
                      animate={{ x: 0, y: 0, scale: 1, opacity: 1 }}
                      transition={{
                        type: 'spring',
                        stiffness: 120,
                        damping: 14,
                        delay: pos * (DEAL_STAGGER_MS / 1000),
                      }}
                      className={`card-flip w-[28vw] max-w-[230px] aspect-[571/800] ${
                        isFlipped ? 'card-flipped' : ''
                      }`}
                    >
                      <div className="card-inner">
                        <div className="card-front overflow-hidden">
                          <CardBack />
                        </div>
                        <div
                          className={`card-back bg-white overflow-hidden ${
                            isFlipped ? 'card-reveal-glow' : ''
                          }`}
                        >
                          <img
                            src={imageUrl(cardIdx)}
                            alt={`OH 卡 ${cardIdx + 1}`}
                            className="w-full h-full object-cover"
                            draggable={false}
                          />
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </div>

          {phase !== 'done' ? (
            <button
              onClick={draw}
              disabled={phase !== 'idle'}
              className={`px-10 py-3.5 rounded-full text-lg font-medium text-white bg-gradient-to-r from-violet-600 via-purple-600 to-fuchsia-600 transition-all cursor-pointer disabled:opacity-65 disabled:cursor-wait ${
                phase === 'idle' ? 'btn-pulse-glow hover:scale-105 active:scale-95' : ''
              }`}
            >
              {phase === 'idle' ? '抽三张' : phase === 'shuffling' ? '洗牌中…' : '发牌中…'}
            </button>
          ) : (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2, duration: 0.5 }}
              className="text-sm text-indigo-200/50"
            >
              点击卡牌可全屏查看 · 每人只能抽一次
            </motion.p>
          )}
        </div>

        <FullscreenViewer
          cards={cards}
          zoomed={zoomed}
          imageUrl={imageUrl}
          onClose={closeZoom}
          onStep={step}
        />
      </div>
    </MotionConfig>
  );
};

export default App;
