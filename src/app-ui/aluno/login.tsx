'use client';

import { useState } from 'react';
import { Lock, MessageCircle, Phone, ShieldCheck } from 'lucide-react';
import { api, ApiErr, Btn, DemoWhatsApp, ErrorText, Field, IconInput, inputCls, PasswordInput, passwordRules, phoneMask, pillCls, pillGlow, Rules } from '../kit';
import { Badge, type Brand } from './app';
import { AuthLayout } from '../gym-art';
import { CoBrand } from '../brand';

type Step = 'phone' | 'code' | 'password' | 'create' | 'blocked';

export function StudentLogin({ slug, brand, onDone, initialError }: { slug: string; brand: Brand; onDone: () => void; initialError?: string }) {
  const [step, setStep] = useState<Step>('phone');
  const [phone, setPhone] = useState('');
  const [code, setCode] = useState('');
  const [purpose, setPurpose] = useState<'first' | 'reset'>('first');
  const [ticket, setTicket] = useState('');
  const [pw, setPw] = useState('');
  const [p1, setP1] = useState('');
  const [p2, setP2] = useState('');
  const [first, setFirst] = useState('');
  const [mask, setMask] = useState('');
  const [demo, setDemo] = useState<string | undefined>();
  const [err, setErr] = useState(initialError ?? '');
  const [busy, setBusy] = useState(false);
  const base = `/api/a/${slug}/auth`;

  const run = async (fn: () => Promise<void>) => {
    setBusy(true);
    setErr('');
    try {
      await fn();
    } catch (e) {
      const ae = e as ApiErr;
      if (ae.data.need === 'blocked') setStep('blocked');
      setErr(ae.message);
    } finally {
      setBusy(false);
    }
  };

  const gotCode = (r: { phoneMask?: string; demoText?: string; purpose?: 'first' | 'reset' }) => {
    setMask(r.phoneMask ?? '');
    setDemo(r.demoText);
    setPurpose(r.purpose ?? 'first');
    setCode('');
    setStep('code');
  };

  const Hero = ({ icon, title, sub, mobileHidden }: { icon: 'brand' | 'chat' | 'shield' | 'lock'; title: string; sub: string; mobileHidden?: boolean }) => (
    <div className={`${mobileHidden ? 'hidden lg:flex' : 'flex'} flex-col items-center gap-1.5 text-center lg:items-start lg:gap-2 lg:text-left`}>
      {icon === 'brand' ? (
        <span className="hidden lg:block">
          <Badge brand={brand} size={52} />
        </span>
      ) : (
        <span className="hidden h-12 w-12 place-items-center rounded-2xl bg-[var(--tc)]/15 text-[var(--tcL)] ring-1 ring-[var(--tc2)]/30 lg:grid">
          {icon === 'chat' ? <MessageCircle className="h-6 w-6" /> : icon === 'shield' ? <ShieldCheck className="h-6 w-6" /> : <Lock className="h-6 w-6" />}
        </span>
      )}
      <h1 className="kx text-[21px] leading-tight lg:mt-2 lg:text-[28px]">{title}</h1>
      <p className="max-w-[320px] text-[13px] leading-relaxed text-[#A1A1AA] lg:max-w-none lg:text-sm">{sub}</p>
    </div>
  );

  const top = <CoBrand brand={brand} size={44} showName={false} logoClass="h-9 w-auto" />;

  const shell = (children: React.ReactNode) => (
    <AuthLayout
      variant="aluno"
      top={top}
      title={
        <>
          Bora
          <br />
          <span className="text-[var(--tc2)]">treinar!</span>
        </>
      }
      mobileTop={
        <div className="flex flex-col items-center gap-3">
          <CoBrand brand={brand} size={62} showName={false} logoClass="h-12 w-auto" />
          <p className="kx max-w-[300px] truncate text-[18px]">{brand.name}</p>
        </div>
      }
      footer={
        <p className="flex items-center justify-center gap-1.5 text-[11px] text-[#71717A]">
          <ShieldCheck className="h-3.5 w-3.5" /> Só você vê seus treinos e suas medidas
        </p>
      }
      sub={`Seu treino do dia, a carga de cada série, sua evolução e seus horários com o ${brand.name}. Tudo no celular ou no computador.`}
      notice={demo && step === 'code' ? <DemoWhatsApp from={brand.name} text={demo} /> : undefined}
    >
      {children}
    </AuthLayout>
  );

  if (step === 'phone')
    return shell(
      <form
        className="flex flex-col gap-4"
        onSubmit={(e) => {
          e.preventDefault();
          run(async () => {
            const r = await api<{
              step: string;
              firstName?: string;
              phoneMask?: string;
              demoText?: string;
              purpose?: 'first';
            }>(`${base}/inicio`, 'POST', { phone });
            if (r.step === 'code') gotCode(r);
            else {
              setFirst(r.firstName ?? '');
              setPw('');
              setStep('password');
            }
          });
        }}
      >
        <Hero mobileHidden icon="brand" title="Entrar no app" sub={`Treinos do ${brand.name}. Digite o número de WhatsApp que você passou para o seu personal.`} />
        <IconInput icon={Phone} aria-label="Seu WhatsApp" inputMode="tel" autoComplete="tel" value={phone} onChange={(e) => setPhone(phoneMask(e.target.value))} placeholder="Seu WhatsApp" />
        <ErrorText>{err}</ErrorText>
        <Btn type="submit" busy={busy} disabled={phone.replace(/\D/g, '').length < 10} className={`mt-1 ${pillCls} ${pillGlow}`}>
          Continuar
        </Btn>
        <p className="text-center text-[12px] leading-relaxed text-[#8B8B96]">Primeira vez? Chega um código no seu WhatsApp para você criar a senha.</p>
      </form>,
    );

  if (step === 'code')
    return shell(
      <form
        className="flex flex-col gap-4"
        onSubmit={(e) => {
          e.preventDefault();
          run(async () => {
            const r = await api<{ ticket: string }>(`${base}/codigo`, 'POST', {
              phone,
              code,
              purpose,
            });
            setTicket(r.ticket);
            setP1('');
            setP2('');
            setStep('create');
          });
        }}
      >
        <Hero icon="chat" title="Digite o código" sub={`Mandamos 6 números no WhatsApp ${mask}.`} />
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
        <button
          type="button"
          className="mx-auto min-h-10 text-sm font-semibold text-[var(--tcL)]"
          onClick={() => run(async () => gotCode(await api(`${base}/${purpose === 'first' ? 'inicio' : 'esqueci'}`, 'POST', { phone })))}
        >
          Não chegou? Mandar de novo
        </button>
        <button type="button" className="mx-auto min-h-10 text-sm text-[#A1A1AA]" onClick={() => setStep('phone')}>
          Voltar
        </button>
      </form>,
    );

  if (step === 'create') {
    const rules = passwordRules(p1, p2);
    return shell(
      <form
        className="flex flex-col gap-4"
        onSubmit={(e) => {
          e.preventDefault();
          run(async () => {
            await api(`${base}/senha`, 'POST', { phone, ticket, password: p1 });
            onDone();
          });
        }}
      >
        <Hero icon="shield" title={purpose === 'reset' ? 'Crie uma senha nova' : 'Crie sua senha'} sub="Daqui pra frente você entra só com o telefone e essa senha." />
        <PasswordInput aria-label="Senha" placeholder="Senha" autoComplete="new-password" value={p1} onChange={(e) => setP1(e.target.value)} />
        <PasswordInput aria-label="Repita a senha" placeholder="Repita a senha" autoComplete="new-password" value={p2} onChange={(e) => setP2(e.target.value)} />
        <Rules items={rules} />
        <ErrorText>{err}</ErrorText>
        <Btn type="submit" busy={busy} disabled={!rules.every((r) => r.ok)} className={`${pillCls} ${pillGlow}`}>
          Criar senha e entrar
        </Btn>
        <p className="rounded-2xl bg-[#141418] p-3.5 text-xs leading-relaxed text-[#A1A1AA]">A senha é guardada embaralhada. Nem o personal nem a TresK conseguem ver.</p>
      </form>,
    );
  }

  if (step === 'blocked')
    return shell(
      <div className="flex flex-col gap-4">
        <Hero icon="lock" title="Login travado por 15 minutos" sub="Erraram a senha 5 vezes. Para proteger seus dados, ninguém entra agora. Se foi você, recupere pelo WhatsApp." />
        <Btn className={`${pillCls} ${pillGlow}`} busy={busy} onClick={() => run(async () => gotCode(await api(`${base}/esqueci`, 'POST', { phone })))}>
          Recuperar pelo WhatsApp
        </Btn>
        <button type="button" className="mx-auto min-h-10 text-sm text-[#A1A1AA]" onClick={() => (setErr(''), setStep('phone'))}>
          Voltar
        </button>
      </div>,
    );

  // password
  return shell(
    <form
      className="flex flex-col gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        run(async () => {
          await api(`${base}/entrar`, 'POST', { phone, password: pw });
          onDone();
        });
      }}
    >
      <Hero icon="brand" title={`Oi, ${first}!`} sub="Digite sua senha para entrar." />
      <PasswordInput aria-label="Senha" placeholder="Senha" autoComplete="current-password" value={pw} onChange={(e) => setPw(e.target.value)} />
      <button
        type="button"
        className="-mt-1 self-end text-[11px] font-bold uppercase tracking-[0.1em] text-[var(--tcL)] hover:text-white"
        onClick={() => run(async () => gotCode(await api(`${base}/esqueci`, 'POST', { phone })))}
      >
        Esqueci minha senha
      </button>
      <ErrorText>{err}</ErrorText>
      <Btn type="submit" busy={busy} disabled={!pw} className={`mt-2 ${pillCls} ${pillGlow}`}>
        Entrar
      </Btn>
      <button type="button" className="mx-auto min-h-10 text-sm text-[#A1A1AA]" onClick={() => (setErr(''), setStep('phone'))}>
        Não é você? Trocar número
      </button>
    </form>,
  );
}
