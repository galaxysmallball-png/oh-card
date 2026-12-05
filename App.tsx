/// <reference types="vite/client" />
import React, { useCallback, useEffect, useState } from 'react';

const TOTAL_IMAGES = 89; // public/cards/image-card/0.jpg ~ 88.jpg
const DRAW_COUNT = 3;
const FLIP_MS = 700;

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
    if (Array.isArray(saved) && saved.length === DRAW_COUNT && saved.every((n) => Number.isInteger(n) && n >= 0 && n < TOTAL_IMAGES)) {
      return saved;
    }
  } catch {
    /* ignore */
  }
  return null;
};

const App: React.FC = () => {
  const [cards, setCards] = useState<number[] | null>(loadSaved);
  const [flipped, setFlipped] = useState(() => cards !== null);
  const [busy, setBusy] = useState(false);
  const [zoomed, setZoomed] = useState<number | null>(null); // 当前全屏的卡片位置 (0-2)

  const draw = useCallback(() => {
    if (busy || cards) return; // 已抽过则不能再抽
    setBusy(true);
    const next = drawDistinct(DRAW_COUNT);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      /* ignore */
    }
    // 预加载图片，翻开时不闪烁
    Promise.all(
      next.map(
        (i) =>
          new Promise<void>((resolve) => {
            const img = new Image();
            img.onload = img.onerror = () => resolve();
            img.src = imageUrl(i);
          })
      )
    ).then(() => {
      setCards(next);
      requestAnimationFrame(() => setFlipped(true));
      setTimeout(() => setBusy(false), FLIP_MS + 300);
    });
  }, [busy, cards]);

  // ---------- 全屏查看 ----------
  const openZoom = (pos: number) => {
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

  const step = useCallback(
    (delta: number) => {
      setZoomed((z) => (z === null ? z : (z + delta + DRAW_COUNT) % DRAW_COUNT));
    },
    []
  );

  useEffect(() => {
    if (zoomed === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeZoom();
      if (e.key === 'ArrowRight') step(1);
      if (e.key === 'ArrowLeft') step(-1);
    };
    // 用户按 Esc 退出浏览器全屏时，同时关闭大图
    const onFsChange = () => {
      if (!document.fullscreenElement) setZoomed(null);
    };
    window.addEventListener('keydown', onKey);
    document.addEventListener('fullscreenchange', onFsChange);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.removeEventListener('fullscreenchange', onFsChange);
    };
  }, [zoomed, closeZoom, step]);

  // 移动端左右滑动切换
  const [touchX, setTouchX] = useState<number | null>(null);

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center bg-gradient-to-b from-slate-50 to-indigo-50 px-4 py-8 select-none">
      <h1 className="text-2xl md:text-3xl font-bold text-gray-800 mb-2">OH 卡 · 抽三张</h1>
      <p className={`mb-8 text-center max-w-md min-h-6 ${flipped ? 'text-lg md:text-xl text-gray-700 font-medium' : 'text-gray-500'}`}>
        {flipped
          ? '任选一张或者三张卡牌来介绍一下自己'
          : '点击「抽三张」，抽出属于你的三张卡'}
      </p>

      <div className="flex flex-row gap-3 md:gap-8 items-center justify-center mb-10">
        {Array.from({ length: DRAW_COUNT }).map((_, pos) => (
          <div
            key={pos}
            className={`card-flip w-[28vw] max-w-[240px] aspect-[571/800] cursor-pointer ${flipped ? 'card-flipped' : ''}`}
            onClick={() => (flipped && cards ? openZoom(pos) : draw())}
          >
            <div
              className="card-inner"
              style={{ transitionDuration: `${FLIP_MS}ms`, transitionDelay: flipped ? `${pos * 150}ms` : '0ms' }}
            >
              {/* 卡背 */}
              <div className="card-front bg-gradient-to-br from-indigo-500 to-purple-600 border-4 border-white shadow-xl flex items-center justify-center hover:brightness-110 transition">
                <div className="text-white/90 flex flex-col items-center">
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1} stroke="currentColor" className="w-8 h-8 md:w-12 md:h-12 mb-2">
                    <circle cx="12" cy="12" r="6" />
                    <circle cx="12" cy="12" r="1.8" fill="currentColor" />
                  </svg>
                  <span className="font-serif italic text-xs md:text-sm">OH</span>
                </div>
              </div>
              {/* 卡面 */}
              <div className="card-back bg-white overflow-hidden shadow-2xl hover:ring-4 hover:ring-indigo-300 transition">
                {cards && (
                  <img src={imageUrl(cards[pos])} alt={`OH 卡 ${cards[pos] + 1}`} className="w-full h-full object-cover" draggable={false} />
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {!cards ? (
        <button
          onClick={draw}
          disabled={busy}
          className="px-10 py-3 bg-primary text-white text-lg rounded-full shadow-lg hover:bg-indigo-600 active:scale-95 transition disabled:opacity-60 disabled:cursor-wait cursor-pointer"
        >
          {busy ? '洗牌中…' : '抽三张'}
        </button>
      ) : (
        <p className="text-sm text-gray-400">点击卡牌可全屏查看 · 每人只能抽一次</p>
      )}

      {/* 全屏大图 */}
      {zoomed !== null && cards && (
        <div
          className="fixed inset-0 z-50 bg-black flex items-center justify-center animate-fade-in"
          onClick={closeZoom}
          onTouchStart={(e) => setTouchX(e.touches[0].clientX)}
          onTouchEnd={(e) => {
            if (touchX === null) return;
            const dx = e.changedTouches[0].clientX - touchX;
            if (Math.abs(dx) > 50) {
              e.preventDefault();
              step(dx < 0 ? 1 : -1);
            }
            setTouchX(null);
          }}
        >
          <img
            src={imageUrl(cards[zoomed])}
            alt={`OH 卡 ${cards[zoomed] + 1}`}
            className="max-w-full max-h-full object-contain"
            draggable={false}
          />

          <button
            onClick={(e) => { e.stopPropagation(); step(-1); }}
            className="absolute left-2 md:left-6 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-white/15 hover:bg-white/30 text-white text-2xl cursor-pointer"
            aria-label="上一张"
          >‹</button>
          <button
            onClick={(e) => { e.stopPropagation(); step(1); }}
            className="absolute right-2 md:right-6 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-white/15 hover:bg-white/30 text-white text-2xl cursor-pointer"
            aria-label="下一张"
          >›</button>
          <button
            onClick={(e) => { e.stopPropagation(); closeZoom(); }}
            className="absolute top-3 right-3 md:top-6 md:right-6 w-11 h-11 rounded-full bg-white/15 hover:bg-white/30 text-white text-xl cursor-pointer"
            aria-label="关闭"
          >✕</button>
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-white/70 text-sm">
            {zoomed + 1} / {DRAW_COUNT} · 点击任意处返回
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
