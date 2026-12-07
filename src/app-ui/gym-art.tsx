'use client';

/** Arte de academia das telas de entrada (personal e aluno) e peças de marca do app. */

import { useId, type ReactNode } from 'react';
import { Dumbbell, Flame, TrendingUp, Trophy } from 'lucide-react';
import { LOGO_BODY, LOGO_VIEWBOX } from '@/lib/brand-svg';

/** Logo KFit (sempre a versão para fundo escuro: o app é escuro). */
export function KLogo({ className = 'h-9 w-auto' }: { className?: string }) {
  // ids únicos: o logo aparece mais de uma vez na página (menu lateral e topo do celular)
  const uid = useId().replace(/:/g, '');
  const body = LOGO_BODY.replace(/(kglogo|fglogo|sglogo|aglogo)/g, `$1${uid}`);
  return <svg viewBox={LOGO_VIEWBOX} className={className} role="img" aria-label="KFit" dangerouslySetInnerHTML={{ __html: body }} />;
}

/** Barra olímpica com anilhas, vista de lado. Usa a cor da marca (--tc). */
export function Barbell({ className = '' }: { className?: string }) {
  const u = useId().replace(/:/g, '');
  const id = (n: string) => `${n}${u}`;
  const plates = (side: 1 | -1) => {
    const x0 = side === 1 ? 520 : 80;
    const list = [
      { w: 26, h: 230, c: `url(#${id('gaPlateA')})` },
      { w: 22, h: 200, c: `url(#${id('gaPlateB')})` },
      { w: 18, h: 150, c: `url(#${id('gaPlateC')})` },
      { w: 14, h: 110, c: `url(#${id('gaPlateD')})` },
    ];
    let x = x0;
    return list.map((p, i) => {
      const rx = side === 1 ? x : x - p.w;
      x += side * (p.w + 4);
      return <rect key={`${side}${i}`} x={rx} y={130 - p.h / 2} width={p.w} height={p.h} rx={6} fill={p.c} stroke="rgba(255,255,255,0.12)" strokeWidth="1" />;
    });
  };
  return (
    <svg viewBox="0 0 600 260" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={id('gaBar')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#F4F5F7" />
          <stop offset="0.5" stopColor="#9AA3AF" />
          <stop offset="1" stopColor="#4B5260" />
        </linearGradient>
        <linearGradient id={id('gaPlateA')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="var(--tc2, #3B82F6)" />
          <stop offset="1" stopColor="color-mix(in srgb, var(--tc, #2563EB) 60%, black)" />
        </linearGradient>
        <linearGradient id={id('gaPlateB')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2A2A31" />
          <stop offset="1" stopColor="#121216" />
        </linearGradient>
        <linearGradient id={id('gaPlateC')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#E9ECF1" />
          <stop offset="1" stopColor="#8E97A4" />
        </linearGradient>
        <linearGradient id={id('gaPlateD')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="var(--tcL, #93C5FD)" />
          <stop offset="1" stopColor="var(--tc, #2563EB)" />
        </linearGradient>
        <radialGradient id={id('gaShadow')} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#000" stopOpacity="0.6" />
          <stop offset="1" stopColor="#000" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="300" cy="252" rx="260" ry="8" fill={`url(#${id('gaShadow')})`} />
      <rect x="4" y="122" width="592" height="16" rx="8" fill={`url(#${id('gaBar')})`} />
      <rect x="83" y="110" width="16" height="40" rx="4" fill="#C9CED6" />
      <rect x="501" y="110" width="16" height="40" rx="4" fill="#C9CED6" />
      {plates(-1)}
      {plates(1)}
      {[...Array(14)].map((_, i) => (
        <rect key={i} x={226 + i * 11} y="124" width="2" height="12" fill="rgba(0,0,0,0.25)" />
      ))}
    </svg>
  );
}

/** Linha de batimento (ECG). */
function Pulse({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 220 48" className={className} aria-hidden="true">
      <polyline
        points="0,26 46,26 58,26 66,8 76,44 86,16 94,26 130,26 140,26 148,12 156,38 164,26 220,26"
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </svg>
  );
}

function Float({ className = '', children }: { className?: string; children: ReactNode }) {
  return <div className={`absolute rounded-2xl border border-white/10 bg-[#141418]/85 p-3 shadow-[0_20px_50px_-20px_rgba(0,0,0,.9)] backdrop-blur-md ${className}`}>{children}</div>;
}

/** Fundo de academia: brilho na cor da marca, piso de borracha, faixas e letreiro vazado. */
export function GymBackdrop({ word = 'TREINO' }: { word?: string }) {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_30%_20%,color-mix(in_srgb,var(--tc)_45%,transparent),transparent_60%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_90%_100%,color-mix(in_srgb,var(--tc2)_25%,transparent),transparent_55%)]" />
      <div className="absolute inset-0 [background-image:radial-gradient(rgba(255,255,255,0.06)_1px,transparent_1.2px)] [background-size:14px_14px]" />
      <div className="absolute -left-1/4 top-0 h-full w-[150%] [background:repeating-linear-gradient(115deg,transparent_0_46px,rgba(255,255,255,0.025)_46px_48px)]" />
      <p className="kx absolute -bottom-6 -left-3 select-none whitespace-nowrap text-[150px] uppercase leading-none text-transparent [-webkit-text-stroke:1.5px_rgba(255,255,255,0.07)] lg:text-[220px]">
        {word}
      </p>
    </div>
  );
}

type Art = 'personal' | 'aluno';

/** Painel grande (computador): manchete, barra com anilhas e cards de treino. */
export function GymHeroPanel({ variant, top, title, sub }: { variant: Art; top: ReactNode; title: ReactNode; sub: string }) {
  return (
    <div className="relative flex h-full min-h-dvh flex-col overflow-hidden bg-[#0E0E12] px-12 py-10">
      <GymBackdrop word={variant === 'personal' ? 'FORÇA' : 'TREINO'} />
      <div className="relative">{top}</div>
      <div className="relative mt-auto flex flex-col gap-5 pb-4">
        <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[var(--tcL)]">
          <Dumbbell className="h-4 w-4" /> {variant === 'personal' ? 'Área do personal' : 'App do aluno'}
        </p>
        <h2 className="kx text-[56px] uppercase leading-[0.92] xl:text-[68px]">{title}</h2>
        <p className="max-w-[460px] text-[15px] leading-relaxed text-[#C4C4CC]">{sub}</p>
      </div>
      <div className="relative mt-8 h-[300px] xl:h-[330px]">
        <Barbell className="absolute bottom-0 left-1/2 w-[92%] max-w-[620px] -translate-x-1/2 drop-shadow-[0_30px_40px_rgba(0,0,0,.6)]" />
        {variant === 'personal' ? (
          <>
            <Float className="left-0 top-0 w-[230px] animate-[kFloat_6s_ease-in-out_infinite]">
              <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.12em] text-emerald-300">
                <TrendingUp className="h-4 w-4" /> Carga acima da meta
              </p>
              <p className="mt-1.5 text-sm font-semibold">Bruno · Supino reto</p>
              <p className="text-xs text-[#A1A1AA]">Meta 80 kg · fez 85 kg × 8</p>
            </Float>
            <Float className="right-0 top-6 w-[200px] animate-[kFloat_7s_ease-in-out_1s_infinite]">
              <p className="text-[11px] text-[#A1A1AA]">Treinos hoje</p>
              <p className="kx text-[34px] leading-none">12</p>
              <Pulse className="mt-1 h-7 w-full text-[var(--tc2)]" />
            </Float>
          </>
        ) : (
          <>
            <Float className="left-0 top-0 w-[210px] animate-[kFloat_6s_ease-in-out_infinite]">
              <p className="flex items-center gap-2 text-sm font-bold text-orange-300">
                <Flame className="h-5 w-5 fill-current" /> 12 dias seguidos
              </p>
              <p className="mt-1 text-xs text-[#A1A1AA]">Não quebre a sequência!</p>
            </Float>
            <Float className="right-0 top-4 w-[220px] animate-[kFloat_7s_ease-in-out_1s_infinite]">
              <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--tcL)]">
                <Trophy className="h-4 w-4" /> Novo recorde
              </p>
              <p className="mt-1.5 text-sm font-semibold">Agachamento livre</p>
              <p className="text-xs text-[#A1A1AA]">60 kg × 10 · +5 kg</p>
            </Float>
          </>
        )}
      </div>
    </div>
  );
}

/** Estrutura das telas de entrada.
 * Celular: minimalista (logo no centro, campos com ícone, botões em pílula) com academia só no fundo.
 * Computador: arte grande de academia à esquerda + formulário à direita. */
export function AuthLayout({
  variant,
  top,
  mobileTop,
  title,
  sub,
  notice,
  footer,
  children,
}: {
  variant: Art;
  /** topo da arte do computador */
  top: ReactNode;
  /** logo grande no centro (celular) */
  mobileTop: ReactNode;
  title: ReactNode;
  sub: string;
  notice?: ReactNode;
  /** rodapé discreto */
  footer?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="relative min-h-dvh lg:grid lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
      <div className="hidden lg:block">
        <div className="sticky top-0">
          <GymHeroPanel variant={variant} top={top} title={title} sub={sub} />
        </div>
      </div>

      {/* fundo do celular: brilho da marca em cima, piso de borracha e uma barra bem apagada embaixo */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden lg:hidden">
        <div className="absolute inset-x-0 top-0 h-[70%] bg-[radial-gradient(ellipse_at_50%_-10%,color-mix(in_srgb,var(--tc)_34%,transparent),transparent_62%)]" />
        <div className="absolute inset-0 [background-image:radial-gradient(rgba(255,255,255,0.045)_1px,transparent_1.2px)] [background-size:16px_16px] [mask-image:radial-gradient(ellipse_at_50%_0%,black,transparent_70%)]" />
        <Barbell className="absolute bottom-[-4%] left-1/2 w-[118%] max-w-none -translate-x-1/2 -rotate-[8deg] opacity-[0.10] [mask-image:linear-gradient(to_top,transparent,black_70%)]" />
      </div>

      <div className="relative flex min-h-dvh flex-col lg:justify-center lg:bg-[radial-gradient(ellipse_at_top,#15151b,#0B0B0C_60%)]">
        <div className="mt-auto flex flex-col items-center gap-4 px-6 pb-9 pt-12 text-center lg:hidden">
          {mobileTop}
          <p className="flex items-center gap-2.5 text-[11px] font-bold uppercase tracking-[0.24em] text-[var(--tcL)]">
            <span className="h-px w-6 bg-[var(--tcL)]/50" />
            {variant === 'personal' ? 'Área do personal' : 'App de treino'}
            <span className="h-px w-6 bg-[var(--tcL)]/50" />
          </p>
        </div>
        <div className="mx-auto flex w-full max-w-[400px] flex-col gap-4 px-6 pb-6 lg:max-w-[440px] lg:gap-5 lg:px-5 lg:py-12">
          {notice}
          {children}
        </div>
        {footer && <div className="mx-auto mt-auto w-full max-w-[400px] px-6 pb-7 pt-4 text-center lg:mt-0 lg:max-w-[440px] lg:px-5">{footer}</div>}
      </div>
    </div>
  );
}
