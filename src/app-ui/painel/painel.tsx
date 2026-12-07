'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { CalendarDays, Home, LayoutGrid, Lock, LogOut, Sparkles, Users } from 'lucide-react';
import { api, ApiErr, Spinner, ToastProvider } from '../kit';
import { PinScreen, StaffLogin } from './login';
import { KLogo } from '../gym-art';
import { AppShell } from '../shell';
import { brandVars, CoBrand } from '../brand';
import { Hoje } from './hoje';
import { Alunos } from './alunos';
import { AlunoDetalhe } from './aluno';
import { Agenda } from './agenda';
import { Assistente } from './ia';
import { Mais, Financeiro, Marca, Seguranca } from './mais';

export type Me = {
  staff: {
    name: string;
    firstName: string;
    phone: string;
    lockAfterMin: number;
  };
  studio: {
    slug: string;
    name: string;
    tagline: string;
    color: string;
    mono: string;
    shape: string;
    isDemo: boolean;
    plan: string;
    planName: string;
    access: string;
    trialEndsAt: string | null;
    pixKey: string;
  };
  features: { ai: boolean };
};

export type Nav = {
  go: (screen: Screen, studentId?: string) => void;
  auth: (e: ApiErr) => void;
  me: Me;
  reloadMe: () => void;
};

export type Screen = 'hoje' | 'agenda' | 'alunos' | 'aluno' | 'ia' | 'mais' | 'financeiro' | 'marca' | 'seguranca';

type State = { k: 'loading' } | { k: 'login'; msg?: string } | { k: 'pin' | 'pin_create'; name: string } | { k: 'in'; me: Me } | { k: 'error'; msg: string };

export function Painel() {
  const [st, setSt] = useState<State>({ k: 'loading' });
  const [screen, setScreen] = useState<Screen>('hoje');
  const [studentId, setStudentId] = useState<string | null>(null);
  const lastAct = useRef(Date.now());

  const check = useCallback(async () => {
    try {
      const me = await api<Me>('/api/p/me');
      setSt({ k: 'in', me });
    } catch (e) {
      const ae = e as ApiErr;
      if (ae.status === 401)
        setSt({
          k: 'login',
          msg: ae.message === 'Entre na sua conta.' ? undefined : ae.message,
        });
      else if (ae.status === 423)
        setSt({
          k: (ae.data.need as 'pin' | 'pin_create') ?? 'pin',
          name: String(ae.data.name ?? ''),
        });
      else setSt({ k: 'error', msg: ae.message });
    }
  }, []);

  useEffect(() => {
    check();
  }, [check]);

  const auth = useCallback(
    (e: ApiErr) => {
      if (e.status === 401 || e.status === 423) check();
    },
    [check],
  );

  const lock = useCallback(async () => {
    await api('/api/auth/personal/bloquear', 'POST').catch(() => {});
    check();
  }, [check]);

  // bloqueio automático: parado por X minutos, ou voltando ao app depois disso
  const lockAfter = st.k === 'in' ? st.me.staff.lockAfterMin : 0;
  useEffect(() => {
    if (!lockAfter) return;
    const limitMs = Math.max(1, lockAfter) * 60_000;
    const touch = () => (lastAct.current = Date.now());
    const tick = window.setInterval(() => {
      if (Date.now() - lastAct.current > limitMs) lock();
    }, 10_000);
    const vis = () => {
      if (document.visibilityState === 'visible' && Date.now() - lastAct.current > limitMs) lock();
    };
    ['pointerdown', 'keydown', 'scroll'].forEach((ev) => window.addEventListener(ev, touch, { passive: true }));
    document.addEventListener('visibilitychange', vis);
    return () => {
      window.clearInterval(tick);
      ['pointerdown', 'keydown', 'scroll'].forEach((ev) => window.removeEventListener(ev, touch));
      document.removeEventListener('visibilitychange', vis);
    };
  }, [lockAfter, lock]);

  const logout = async () => {
    await api('/api/auth/personal/sair', 'POST').catch(() => {});
    setSt({ k: 'login' });
    setScreen('hoje');
  };

  const go = (s: Screen, id?: string) => {
    if (id) setStudentId(id);
    setScreen(s);
    window.scrollTo({ top: 0 });
  };

  if (st.k === 'loading') return <Spinner />;
  if (st.k === 'error')
    return (
      <div className="grid min-h-dvh place-items-center p-6 text-center text-sm text-red-300">
        {st.msg}
        <button className="mt-4 text-[var(--tcL)]" onClick={check}>
          Tentar de novo
        </button>
      </div>
    );
  if (st.k === 'login') return <StaffLogin onDone={check} initialError={st.msg} />;
  if (st.k !== 'in') return <PinScreen mode={st.k} name={st.name} onDone={() => ((lastAct.current = Date.now()), check())} onLogout={logout} />;

  const me = st.me;
  const nav: Nav = { go, auth, me, reloadMe: check };
  const tabs: { k: Screen; label: string; I: typeof Home }[] = [
    { k: 'hoje', label: 'Hoje', I: Home },
    { k: 'agenda', label: 'Agenda', I: CalendarDays },
    { k: 'alunos', label: 'Alunos', I: Users },
    ...(me.features.ai ? [{ k: 'ia' as Screen, label: 'IA', I: Sparkles }] : []),
    { k: 'mais', label: 'Mais', I: LayoutGrid },
  ];
  const active = screen === 'aluno' ? 'alunos' : ['financeiro', 'marca', 'seguranca'].includes(screen) ? 'mais' : screen;

  const titles: Record<Screen, string> = {
    hoje: 'Visão do dia',
    agenda: 'Agenda da semana',
    alunos: 'Seus alunos',
    aluno: 'Ficha do aluno',
    ia: 'Assistente KFit',
    mais: 'Mais opções',
    financeiro: 'Financeiro',
    marca: 'Minha marca',
    seguranca: 'Segurança e acesso',
  };
  const lockBtn = (
    <button
      type="button"
      aria-label="Bloquear o app"
      title="Bloquear o app"
      onClick={lock}
      className="grid h-10 w-10 flex-none place-items-center rounded-full bg-[#17171B] text-[#D4D4D8] transition hover:bg-[#222228]"
    >
      <Lock className="h-[18px] w-[18px]" />
    </button>
  );

  return (
    <ToastProvider>
      <div style={brandVars(me.studio.color)}>
        <AppShell
          tabs={tabs}
          active={active as Screen}
          onTab={(k) => go(k)}
          screenKey={screen + (studentId ?? '')}
          wide={['hoje', 'alunos', 'aluno', 'mais', 'agenda', 'financeiro'].includes(screen)}
          sideTop={
            <div className="flex flex-col gap-5">
              <CoBrand brand={me.studio} size={44} showName={false} logoClass="h-9 w-auto" />
              <div className="rounded-2xl border border-white/[0.08] bg-white/[0.03] p-3">
                <p className="truncate text-sm font-semibold">{me.studio.name}</p>
                <p className="mt-0.5 text-[11px] text-[#71717A]">
                  Plano {me.studio.planName}
                  {me.studio.isDemo ? ' · demonstração' : ''}
                </p>
              </div>
            </div>
          }
          sideFooter={
            <div className="flex flex-col gap-1">
              <button type="button" onClick={lock} className="flex h-11 items-center gap-3 rounded-xl px-3.5 text-sm font-semibold text-[#A1A1AA] hover:bg-white/[0.05] hover:text-white">
                <Lock className="h-[18px] w-[18px]" /> Bloquear o app
              </button>
              <button type="button" onClick={logout} className="flex h-11 items-center gap-3 rounded-xl px-3.5 text-sm font-semibold text-[#A1A1AA] hover:bg-white/[0.05] hover:text-white">
                <LogOut className="h-[18px] w-[18px]" /> Sair da conta
              </button>
            </div>
          }
          mobileTop={<CoBrand brand={me.studio} size={36} showName={false} logoClass="h-8 w-auto" />}
          pageTitle={
            <span className="flex items-center gap-2">
              <b className="text-[15px] text-white">{titles[screen]}</b>
              <span className="text-[#52525B]">·</span>
              <span>{me.studio.name}</span>
            </span>
          }
          actions={lockBtn}
          banner={
            me.studio.access !== 'active' && (
              <div className="mx-5 mt-3 rounded-2xl border border-amber-300/30 bg-amber-300/10 p-3 text-[13px] leading-snug text-amber-100 lg:mx-10">
                Seu período de uso terminou. Os dados continuam aqui e você ainda consulta tudo; para voltar a editar, fale com a TresK.
              </div>
            )
          }
        >
          {screen === 'hoje' && <Hoje nav={nav} />}
          {screen === 'agenda' && <Agenda nav={nav} />}
          {screen === 'alunos' && <Alunos nav={nav} />}
          {screen === 'aluno' && studentId && <AlunoDetalhe nav={nav} id={studentId} />}
          {screen === 'ia' && <Assistente nav={nav} />}
          {screen === 'mais' && <Mais nav={nav} onLogout={logout} />}
          {screen === 'financeiro' && <Financeiro nav={nav} />}
          {screen === 'marca' && <Marca nav={nav} />}
          {screen === 'seguranca' && <Seguranca nav={nav} onLogout={logout} onLock={lock} />}
        </AppShell>
      </div>
    </ToastProvider>
  );
}
