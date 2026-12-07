'use client';

/**
 * Menu de baixo do celular com "cava" curva: a aba ativa fica numa bolinha que sobe da barra.
 * Ao trocar de aba, a cava desliza como uma onda até a nova posição, a bolinha antiga afunda e a nova sobe.
 */

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { ShellTab } from './shell';

const BAR_H = 66; // altura da barra
const NOTCH_W = 108; // largura da cava
const DEPTH = 34; // profundidade da cava
const BALL = 54; // diâmetro da bolinha
const DURATION = 560;

const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/** Desenho da barra com a cava centrada em cx; depth muda durante a viagem (efeito onda). */
function barPath(w: number, cx: number, depth: number) {
  const h = NOTCH_W / 2;
  const l = cx - h;
  const r = cx + h;
  return [
    `M0 0`,
    `L${l} 0`,
    `C${l + h * 0.42} 0 ${cx - h * 0.62} ${depth} ${cx} ${depth}`,
    `C${cx + h * 0.62} ${depth} ${r - h * 0.42} 0 ${r} 0`,
    `L${w} 0 L${w} ${BAR_H} L0 ${BAR_H} Z`,
  ].join(' ');
}

export function BottomNav<K extends string>({ tabs, active, onTab }: { tabs: ShellTab<K>[]; active: K; onTab: (k: K) => void }) {
  const box = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(0);
  const idx = Math.max(0, tabs.findIndex((t) => t.k === active));
  const center = (i: number) => (w / tabs.length) * (i + 0.5);

  // posição animada da cava (cx), fundura e "progresso" da troca
  const [anim, setAnim] = useState({ cx: 0, depth: DEPTH, p: 1, from: idx, to: idx });
  const raf = useRef<number | null>(null);
  const current = useRef({ cx: 0, idx });

  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setW(el.clientWidth));
    ro.observe(el);
    setW(el.clientWidth);
    return () => ro.disconnect();
  }, []);

  // ao mudar a largura, encaixa sem animar
  useEffect(() => {
    if (!w) return;
    const cx = center(current.current.idx);
    current.current.cx = cx;
    setAnim({ cx, depth: DEPTH, p: 1, from: current.current.idx, to: current.current.idx });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [w, tabs.length]);

  // ao trocar de aba, anima
  useEffect(() => {
    if (!w || idx === current.current.idx) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const fromIdx = current.current.idx;
    const fromX = current.current.cx;
    const toX = center(idx);
    current.current.idx = idx;
    if (raf.current) cancelAnimationFrame(raf.current);
    if (reduce) {
      current.current.cx = toX;
      setAnim({ cx: toX, depth: DEPTH, p: 1, from: idx, to: idx });
      return;
    }
    const t0 = performance.now();
    const step = (now: number) => {
      const t = Math.min(1, (now - t0) / DURATION);
      const e = easeInOut(t);
      const cx = fromX + (toX - fromX) * e;
      // no meio da viagem a cava fica rasa (vira uma onda) e volta a afundar na chegada
      const depth = DEPTH * (1 - 0.62 * Math.sin(Math.PI * t));
      current.current.cx = cx;
      setAnim({ cx, depth, p: t, from: fromIdx, to: idx });
      if (t < 1) raf.current = requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
    return () => {
      if (raf.current) cancelAnimationFrame(raf.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idx, w]);

  // bolinha: afunda na saída, sobe na chegada
  const moving = anim.p < 1;
  const shown = moving && anim.p < 0.5 ? anim.from : anim.to;
  const sink = moving ? Math.sin(Math.PI * anim.p) : 0; // 0 → 1 → 0
  const ballY = -BALL / 2 + 6 + sink * (BALL * 0.62);
  const ballScale = 1 - sink * 0.6;
  const ActiveIcon = tabs[shown]?.I;

  return (
    <nav aria-label="Navegação" className="fixed inset-x-0 bottom-0 z-30 lg:hidden">
      <div ref={box} className="relative mx-auto w-full max-w-[640px]" style={{ height: BAR_H }}>
        {w > 0 && (
          <>
            <svg width={w} height={BAR_H} viewBox={`0 0 ${w} ${BAR_H}`} className="absolute inset-0 drop-shadow-[0_-10px_24px_rgba(0,0,0,.55)]" aria-hidden="true">
              <path d={barPath(w, anim.cx, anim.depth)} fill="#141418" />
              <path d={barPath(w, anim.cx, anim.depth).split(` L${w} ${BAR_H}`)[0]} fill="none" stroke="rgba(255,255,255,0.07)" strokeWidth="1" />
            </svg>

            {/* bolinha da aba ativa */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-0 top-0 grid place-items-center rounded-full text-white"
              style={{
                width: BALL,
                height: BALL,
                transform: `translate(${anim.cx - BALL / 2}px, ${ballY}px) scale(${ballScale})`,
                background: 'linear-gradient(150deg, var(--tc2), color-mix(in srgb, var(--tc) 62%, black))',
                boxShadow: '0 0 0 5px #0B0B0C, 0 12px 26px -8px var(--tc)',
                opacity: moving ? 1 - sink * 0.95 : 1,
              }}
            >
              {ActiveIcon && <ActiveIcon className="h-6 w-6" strokeWidth={2.2} />}
            </div>

            {/* nome da aba ativa, embaixo da bolinha */}
            <span
              aria-hidden="true"
              className={`pointer-events-none absolute top-[40px] -translate-x-1/2 whitespace-nowrap text-[11px] font-bold text-[var(--tcL)] ${moving ? 'opacity-0' : 'opacity-100 transition-opacity duration-300'}`}
              style={{ left: anim.cx }}
            >
              {tabs[anim.to]?.label}
            </span>
          </>
        )}

        {/* botões */}
        <div className="absolute inset-0 flex">
          {tabs.map(({ k, label, I }, i) => {
            const on = i === idx;
            return (
              <button
                key={k}
                type="button"
                onClick={() => onTab(k)}
                aria-current={on ? 'page' : undefined}
                aria-label={label}
                className="grid flex-1 place-items-center text-[#8B8B96] transition-colors active:text-white"
              >
                <I className={`h-[23px] w-[23px] transition-all duration-300 ${on ? 'translate-y-3 scale-50 opacity-0' : 'opacity-100'}`} />
              </button>
            );
          })}
        </div>
      </div>
      <div className="bg-[#141418]" style={{ height: 'env(safe-area-inset-bottom)' }} />
    </nav>
  );
}
