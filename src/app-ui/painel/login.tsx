'use client';

import { useState } from 'react';
import { Lock, MessageCircle, Phone, ShieldCheck } from 'lucide-react';
import { api, ApiErr, Btn, DemoWhatsApp, ErrorText, Field, IconInput, inputCls, PasswordInput, passwordRules, phoneMask, pillCls, pillGlow, PinPad, Rules } from '../kit';
import { AuthLayout, KLogo } from '../gym-art';

type Step = 'login' | 'code' | 'forgot' | 'forgot_code' | 'new_password';

function Hero({ icon, title, sub, mobileHidden }: { icon: 'lock' | 'chat' | 'shield'; title: string; sub: string; mobileHidden?: boolean }) {
  const I = icon === 'lock' ? Lock : icon === 'chat' ? MessageCircle : ShieldCheck;
  return (
    <div className={`${mobileHidden ? 'hidden lg:flex' : 'flex'} flex-col items-center gap-1.5 text-center lg:items-start lg:gap-2 lg:text-left`}>
      <span className="hidden h-12 w-12 place-items-center rounded-2xl bg-[var(--tc)]/15 text-[var(--tcL)] ring-1 ring-[var(--tc2)]/30 lg:grid">
        <I className="h-6 w-6" />
      </span>
      <h1 className="kx text-[21px] leading-tight lg:mt-2 lg:text-[28px]">{title}</h1>
      <p className="max-w-[320px] text-[13px] leading-relaxed text-[#A1A1AA] lg:max-w-none lg:text-sm">{sub}</p>
    </div>
  );
}

/** Arte de academia (computador) / login minimalista (celular). */
export function StaffShell({ children, notice }: { children: React.ReactNode; notice?: React.ReactNode }) {
  return (
    <AuthLayout
      variant="personal"
      top={
        <a href="/" aria-label="KFit: voltar ao site" className="inline-flex">
          <KLogo className="h-12 w-auto" />
        </a>
      }
      mobileTop={<KLogo className="h-[58px] w-auto drop-shadow-[0_10px_30px_rgba(37,99,235,.35)]" />}
      title={
        <>
          Seu studio
          <br />
          na palma
          <br />
          <span className="text-[var(--tc2)]">da mão</span>
        </>
      }
      sub="Fichas com meta de carga, avaliação, agenda e mensalidades dos seus alunos num lugar só. No celular ou no computador."
      notice={notice}
      footer={
        <p className="flex items-center justify-center gap-1.5 text-[11px] text-[#71717A]">
          <ShieldCheck className="h-3.5 w-3.5" /> Entrada protegida · aparelho novo pede código no WhatsApp
        </p>
      }
    >
      {children}
    </AuthLayout>
  );
}

/** Entrada do personal: telefone + senha; num aparelho novo, código no WhatsApp. */
export function StaffLogin({ onDone, initialError }: { onDone: () => void; initialError?: string }) {
  const [step, setStep] = useState<Step>('login');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  const [ticket, setTicket] = useState('');
  const [p1, setP1] = useState('');
  const [p2, setP2] = useState('');
  const [mask, setMask] = useState('');
  const [demo, setDemo] = useState<string | undefined>();
  const [err, setErr] = useState(initialError ?? '');
  const [busy, setBusy] = useState(false);

  const run = async (fn: () => Promise<void>) => {
    setBusy(true);
    setErr('');
    try {
      await fn();
    } catch (e) {
      setErr((e as ApiErr).message);
    } finally {
      setBusy(false);
    }
  };

  const gotCode = (r: { phoneMask?: string; demoText?: string }, next: Step) => {
    setMask(r.phoneMask ?? '');
    setDemo(r.demoText);
    setCode('');
    setStep(next);
  };

  const wrap = (children: React.ReactNode) => (
    <StaffShell notice={demo && (step === 'code' || step === 'forgot_code') ? <DemoWhatsApp from="KFit · Segurança" text={demo} /> : undefined}>{children}</StaffShell>
  );

  if (step === 'login')
    return wrap(
      <form
        className="flex flex-col gap-4"
        onSubmit={(e) => {
          e.preventDefault();
          run(async () => {
            const r = await api<{
              step: string;
              phoneMask?: string;
              demoText?: string;
            }>('/api/auth/personal/entrar', 'POST', { phone, password });
            if (r.step === 'code') gotCode(r, 'code');
            else onDone();
          });
        }}
      >
        <Hero mobileHidden icon="lock" title="Entrar no KFit" sub="Área do personal. Aqui ficam os dados de todos os seus alunos, por isso a entrada é protegida." />
        <IconInput icon={Phone} aria-label="Seu WhatsApp" inputMode="tel" autoComplete="tel" value={phone} onChange={(e) => setPhone(phoneMask(e.target.value))} placeholder="Seu WhatsApp" />
        <PasswordInput aria-label="Senha" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Senha" />
        <button type="button" className="-mt-1 self-end text-[11px] font-bold uppercase tracking-[0.1em] text-[var(--tcL)] hover:text-white" onClick={() => (setErr(''), setStep('forgot'))}>
          Esqueci minha senha
        </button>
        <ErrorText>{err}</ErrorText>
        <Btn type="submit" busy={busy} disabled={!password || phone.replace(/\D/g, '').length < 10} className={`mt-2 ${pillCls} ${pillGlow}`}>
          Entrar
        </Btn>
        <a href="/" className={`${pillCls} grid place-items-center border border-white/15 text-[#E4E4E7] transition hover:border-white/30 hover:bg-white/[0.04]`}>
          Conhecer o KFit
        </a>
      </form>,
    );

  if (step === 'forgot')
    return wrap(
      <form
        className="flex flex-col gap-4"
        onSubmit={(e) => {
          e.preventDefault();
          run(async () => gotCode(await api('/api/auth/personal/esqueci', 'POST', { phone }), 'forgot_code'));
        }}
      >
        <Hero icon="chat" title="Recuperar a senha" sub="Mandamos um código no seu WhatsApp para você criar uma senha nova." />
        <IconInput icon={Phone} aria-label="Seu WhatsApp" inputMode="tel" value={phone} onChange={(e) => setPhone(phoneMask(e.target.value))} placeholder="Seu WhatsApp" />
        <ErrorText>{err}</ErrorText>
        <Btn type="submit" busy={busy} className={`${pillCls} ${pillGlow}`}>
          Mandar código
        </Btn>
        <button type="button" className="mx-auto min-h-10 text-sm font-semibold text-[var(--tcL)]" onClick={() => setStep('login')}>
          Voltar
        </button>
      </form>,
    );

  if (step === 'code' || step === 'forgot_code')
    return wrap(
      <form
        className="flex flex-col gap-4"
        onSubmit={(e) => {
          e.preventDefault();
          run(async () => {
            const r = await api<{ step: string; ticket?: string }>('/api/auth/personal/codigo', 'POST', { phone, code, purpose: step === 'code' ? 'device' : 'reset' });
            if (r.ticket) {
              setTicket(r.ticket);
              setStep('new_password');
            } else onDone();
          });
        }}
      >
        <Hero icon="chat" title="Digite o código" sub={`${step === 'code' ? 'Aparelho novo. ' : ''}Mandamos 6 números no WhatsApp ${mask}.`} />
        <Field label="Código de 6 números">
          <input
            className={`${inputCls} h-16 rounded-2xl bg-white/[0.04] text-center text-[26px] font-bold tracking-[0.5em]`}
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
          />
        </Field>
        <ErrorText>{err}</ErrorText>
        <Btn type="submit" busy={busy} disabled={code.length !== 6} className={`${pillCls} ${pillGlow}`}>
          Confirmar
        </Btn>
        <button type="button" className="mx-auto min-h-10 text-sm font-semibold text-[var(--tcL)]" onClick={() => setStep('login')}>
          Voltar
        </button>
        <p className="mt-auto rounded-2xl bg-[#141418] p-3.5 text-xs leading-relaxed text-[#A1A1AA]">
          O código vale por 10 minutos e só pode ser usado uma vez. Ninguém do KFit vai pedir esse código para você.
        </p>
      </form>,
    );

  // new_password
  const rules = passwordRules(p1, p2);
  return wrap(
    <form
      className="flex flex-col gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        run(async () => {
          await api('/api/auth/personal/senha', 'POST', {
            phone,
            ticket,
            password: p1,
          });
          onDone();
        });
      }}
    >
      <Hero icon="shield" title="Crie uma senha nova" sub="Os outros aparelhos serão desconectados." />
      <PasswordInput aria-label="Senha nova" placeholder="Senha nova" autoComplete="new-password" value={p1} onChange={(e) => setP1(e.target.value)} />
      <PasswordInput aria-label="Repita a senha" placeholder="Repita a senha" autoComplete="new-password" value={p2} onChange={(e) => setP2(e.target.value)} />
      <Rules items={rules} />
      <ErrorText>{err}</ErrorText>
      <Btn type="submit" busy={busy} disabled={!rules.every((r) => r.ok)} className={`${pillCls} ${pillGlow}`}>
        Salvar senha
      </Btn>
    </form>,
  );
}

/** App bloqueado (PIN) ou criação do PIN. */
export function PinScreen({ mode, name, onDone, onLogout }: { mode: 'pin' | 'pin_create'; name: string; onDone: () => void; onLogout: () => void }) {
  const [pin, setPin] = useState('');
  const [first, setFirst] = useState<string | null>(null);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  const change = async (v: string) => {
    setPin(v);
    setErr('');
    if (v.length < 4) return;
    setBusy(true);
    try {
      if (mode === 'pin') {
        await api('/api/auth/personal/desbloquear', 'POST', { pin: v });
        onDone();
      } else if (!first) {
        setFirst(v);
        setPin('');
      } else if (first !== v) {
        setErr('Os PINs não bateram. Comece de novo.');
        setFirst(null);
        setPin('');
      } else {
        await api('/api/auth/personal/pin', 'POST', { pin: v });
        onDone();
      }
    } catch (e) {
      const ae = e as ApiErr;
      setErr(ae.message);
      setPin('');
      setFirst(null);
      if (ae.status === 401) setTimeout(onLogout, 1500);
    } finally {
      setBusy(false);
    }
  };

  const title = mode === 'pin' ? name : first ? 'Repita o PIN' : 'Crie um PIN de 4 números';
  const sub = mode === 'pin' ? 'App bloqueado. Digite seu PIN.' : first ? 'Só para confirmar.' : 'O app pede esse PIN sempre que for aberto. Se alguém pegar seu celular, não vê os dados dos alunos.';

  return (
    <StaffShell>
      <div className="flex flex-col items-center gap-6 text-center">
        <span className="grid h-14 w-14 place-items-center rounded-2xl bg-[var(--tc)]/15 text-[var(--tcL)] ring-1 ring-[var(--tc2)]/30">
          {mode === 'pin' ? <Lock className="h-7 w-7" /> : <ShieldCheck className="h-7 w-7" />}
        </span>
        <div>
          <h1 className="kx text-[23px] lg:text-[28px]">{title}</h1>
          <p className="mx-auto mt-1 max-w-[320px] text-sm leading-relaxed text-[#A1A1AA]">{sub}</p>
        </div>
        <PinPad value={pin} onChange={busy ? () => {} : change} />
        <ErrorText>{err}</ErrorText>
        {mode === 'pin' && (
          <button type="button" onClick={onLogout} className="min-h-10 text-sm font-semibold text-[var(--tcL)]">
            Esqueci o PIN · entrar com a senha
          </button>
        )}
      </div>
    </StaffShell>
  );
}
