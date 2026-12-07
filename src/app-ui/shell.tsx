'use client';

/**
 * Moldura do app (painel do personal e app do aluno).
 * Celular: topo + barra de abas embaixo. Computador (lg): menu lateral fixo + topo + conteúdo largo.
 */

import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import { BottomNav } from './bottom-nav';

export type ShellTab<K extends string> = { k: K; label: string; I: LucideIcon };

export function AppShell<K extends string>({
  tabs,
  active,
  onTab,
  sideTop,
  sideFooter,
  mobileTop,
  actions,
  pageTitle,
  banner,
  wide,
  screenKey,
  children,
}: {
  tabs: ShellTab<K>[];
  active: K;
  onTab: (k: K) => void;
  /** topo do menu lateral (computador) */
  sideTop: ReactNode;
  /** rodapé do menu lateral (computador) */
  sideFooter?: ReactNode;
  /** lado esquerdo do topo no celular */
  mobileTop: ReactNode;
  /** botões do topo (celular e computador) */
  actions?: ReactNode;
  /** texto do topo no computador */
  pageTitle?: ReactNode;
  banner?: ReactNode;
  /** tela larga (painéis) ou estreita (formulários, chat) no computador */
  wide?: boolean;
  screenKey: string;
  children: ReactNode;
}) {
  return (
    <div className="min-h-dvh">
      {/* ───── menu lateral (computador) ───── */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[260px] flex-col overflow-y-auto border-r border-white/[0.07] bg-[#0E0E12] px-4 pb-5 pt-6 lg:flex">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_0%_0%,color-mix(in_srgb,var(--tc)_22%,transparent),transparent_55%)]" />
        <div className="relative px-2">{sideTop}</div>
        <nav aria-label="Navegação" className="relative mt-8 flex flex-col gap-1">
          {tabs.map(({ k, label, I }) => {
            const on = active === k;
            return (
              <button
                key={k}
                type="button"
                onClick={() => onTab(k)}
                aria-current={on ? 'page' : undefined}
                className={`group relative flex h-12 items-center gap-3 rounded-xl px-3.5 text-[14px] font-semibold transition ${
                  on ? 'bg-[var(--tc)]/[0.16] text-white' : 'text-[#A1A1AA] hover:bg-white/[0.05] hover:text-white'
                }`}
              >
                {on && <span className="absolute inset-y-2.5 left-0 w-[3px] rounded-full bg-[var(--tc2)]" />}
                <I className={`h-5 w-5 ${on ? 'text-[var(--tc2)]' : ''}`} />
                {label}
              </button>
            );
          })}
        </nav>
        <div className="relative mt-auto pt-6">{sideFooter}</div>
      </aside>

      <div className="flex min-h-dvh flex-col lg:pl-[260px]">
        {/* ───── topo: celular ───── */}
        <header className="sticky top-0 z-30 border-b border-white/[0.07] bg-[#0B0B0C]/90 backdrop-blur lg:hidden">
          <div className="mx-auto flex max-w-[640px] items-center justify-between gap-3 px-5 py-3">
            <div className="flex min-w-0 items-center gap-2.5">{mobileTop}</div>
            <div className="flex flex-none items-center gap-2">{actions}</div>
          </div>
        </header>
        {/* ───── topo: computador ───── */}
        <header className="sticky top-0 z-30 hidden h-[68px] items-center justify-between gap-4 border-b border-white/[0.07] bg-[#0B0B0C]/85 px-10 backdrop-blur lg:flex">
          <div className="min-w-0 text-sm text-[#A1A1AA]">{pageTitle}</div>
          <div className="flex flex-none items-center gap-2">{actions}</div>
        </header>

        {banner}

        <main
          key={screenKey}
          className={`mx-auto flex w-full max-w-[640px] flex-1 flex-col gap-4 px-5 pb-28 pt-4 animate-[kIn_.3s_ease] lg:px-10 lg:pb-14 lg:pt-8 ${wide ? 'lg:max-w-[1240px]' : 'lg:max-w-[880px]'}`}
        >
          {children}
        </main>

        {/* ───── abas embaixo (celular), com a cava animada ───── */}
        <BottomNav tabs={tabs} active={active} onTab={onTab} />
      </div>
    </div>
  );
}
