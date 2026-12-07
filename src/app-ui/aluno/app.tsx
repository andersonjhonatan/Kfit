'use client';

import { useCallback, useEffect, useState } from 'react';
import { CalendarDays, Dumbbell, Home, LogOut, TrendingUp } from 'lucide-react';
import { api, ApiErr, Spinner, ToastProvider } from '../kit';
import { StudentLogin } from './login';
import { AppShell } from '../shell';
import { KLogo } from '../gym-art';
import { Inicio } from './inicio';
import { Treino } from './treino';
import { Evolucao } from './evolucao';
import { Marcar } from './marcar';

export type Brand = {
  slug: string;
  name: string;
  tagline: string;
  color: string;
  mono: string;
  shape: string;
  isDemo: boolean;
};
export type Tab = 'inicio' | 'treino' | 'evolucao' | 'marcar';
export type Ctx = {
  slug: string;
  brand: Brand;
  go: (t: Tab, workoutId?: string) => void;
  auth: (e: ApiErr) => void;
};

export { Badge, brandVars } from '../brand';
import { Badge, brandVars, CoBrand } from '../brand';

export function AlunoApp({ slug }: { slug: string }) {
  const [brand, setBrand] = useState<Brand | null>(null);
  const [state, setState] = useState<'loading' | 'login' | 'in' | 'notfound'>('loading');
  const [msg, setMsg] = useState<string | undefined>();
  const [tab, setTab] = useState<Tab>('inicio');
  const [workoutId, setWorkoutId] = useState<string | null>(null);

  const check = useCallback(async () => {
    try {
      await api(`/api/a/${slug}/me`);
      setState('in');
    } catch (e) {
      const ae = e as ApiErr;
      setMsg(ae.status === 403 ? ae.message : undefined);
      setState('login');
    }
  }, [slug]);

  useEffect(() => {
    api<Brand>(`/api/a/${slug}/marca`)
      .then((b) => {
        setBrand(b);
        check();
      })
      .catch(() => setState('notfound'));
  }, [slug, check]);

  const auth = useCallback((e: ApiErr) => {
    if (e.status === 401 || e.status === 403) {
      setMsg(e.status === 403 ? e.message : undefined);
      setState('login');
    }
  }, []);

  if (state === 'notfound') return <div className="grid min-h-dvh place-items-center p-6 text-center text-sm text-[#A1A1AA]">Studio não encontrado. Confira o link com o seu personal.</div>;
  if (!brand || state === 'loading') return <Spinner />;

  const style = brandVars(brand.color);
  if (state === 'login')
    return (
      <div style={style}>
        <StudentLogin slug={slug} brand={brand} initialError={msg} onDone={() => (setTab('inicio'), setState('in'))} />
      </div>
    );

  const go = (t: Tab, w?: string) => {
    if (w) setWorkoutId(w);
    setTab(t);
    window.scrollTo({ top: 0 });
  };
  const ctx: Ctx = { slug, brand, go, auth };
  const logout = async () => {
    await api(`/api/a/${slug}/auth/sair`, 'POST').catch(() => {});
    setState('login');
  };
  const tabs: { k: Tab; label: string; I: typeof Home }[] = [
    { k: 'inicio', label: 'Início', I: Home },
    { k: 'treino', label: 'Treino', I: Dumbbell },
    { k: 'evolucao', label: 'Evolução', I: TrendingUp },
    { k: 'marcar', label: 'Marcar', I: CalendarDays },
  ];

  const titles: Record<Tab, string> = {
    inicio: 'Início',
    treino: 'Treino de hoje',
    evolucao: 'Minha evolução',
    marcar: 'Marcar horário',
  };
  const logoutBtn = (
    <button
      type="button"
      aria-label="Sair da conta"
      title="Sair da conta"
      onClick={logout}
      className="grid h-10 w-10 flex-none place-items-center rounded-full bg-[#17171B] text-[#D4D4D8] transition hover:bg-[#222228]"
    >
      <LogOut className="h-[18px] w-[18px]" />
    </button>
  );

  return (
    <ToastProvider>
      <div style={style}>
        <AppShell
          tabs={tabs}
          active={tab}
          onTab={(k) => go(k)}
          screenKey={tab}
          wide={tab === 'inicio' || tab === 'evolucao'}
          sideTop={
            <div className="flex flex-col gap-5">
              <CoBrand brand={brand} size={44} showName={false} logoClass="h-9 w-auto" />
              <div className="rounded-2xl border border-white/[0.08] bg-white/[0.03] p-3">
                <p className="kx truncate text-[16px] leading-tight">{brand.name}</p>
                <p className="mt-0.5 truncate text-[11px] text-[#71717A]">{brand.tagline || 'Seu personal'}</p>
              </div>
            </div>
          }
          sideFooter={
            <div className="flex flex-col gap-4">
              <button type="button" onClick={logout} className="flex h-11 items-center gap-3 rounded-xl px-3.5 text-sm font-semibold text-[#A1A1AA] hover:bg-white/[0.05] hover:text-white">
                <LogOut className="h-[18px] w-[18px]" /> Sair da conta
              </button>
            </div>
          }
          mobileTop={<CoBrand brand={brand} size={36} showName={false} logoClass="h-8 w-auto" />}
          pageTitle={
            <span className="flex items-center gap-2">
              <b className="text-[15px] text-white">{titles[tab]}</b>
              <span className="text-[#52525B]">·</span>
              <span>{brand.name}</span>
            </span>
          }
          actions={logoutBtn}
        >
          {tab === 'inicio' && <Inicio ctx={ctx} />}
          {tab === 'treino' && <Treino ctx={ctx} initial={workoutId} />}
          {tab === 'evolucao' && <Evolucao ctx={ctx} />}
          {tab === 'marcar' && <Marcar ctx={ctx} />}
        </AppShell>
      </div>
    </ToastProvider>
  );
}
