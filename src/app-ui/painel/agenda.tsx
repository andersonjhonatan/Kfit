'use client';

import { useEffect, useRef, useState } from 'react';
import { CalendarPlus, Check, ChevronLeft, ChevronRight, MessageCircle, Plus, RotateCcw, X } from 'lucide-react';
import { api, ApiErr, Btn, Sheet, Spinner, useData, useToast, WEEK } from '../kit';
import { initials } from './alunos';
import type { Nav } from './painel';

type Booking = { id: string; studentId: string; name: string; goal: string; phone: string; status: string };
type Day = { day: string; weekday: number; slots: { time: string; capacity: number; bookings: Booking[] }[] };

const MES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
const WEEK_LONG = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];

const shift = (iso: string, n: number) => {
  const d = new Date(iso + 'T12:00:00');
  d.setDate(d.getDate() + n);
  return d.toISOString().slice(0, 10);
};
/** Treino de 1 hora: 07:00 → até 08:00 */
const until = (t: string) => {
  const [h, m] = t.split(':').map(Number);
  return `${String((h + 1) % 24).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
};
const longDate = (iso: string) => new Intl.DateTimeFormat('pt-BR', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(iso + 'T12:00:00Z'));

export function Agenda({ nav }: { nav: Nav }) {
  const [start, setStart] = useState<string | null>(null);
  const { data, error, reload } = useData<{ start: string; today: string; days: Day[] }>(`/api/p/agenda${start ? `?inicio=${start}` : ''}`, nav.auth);
  const [sel, setSel] = useState<string | null>(null);
  const [book, setBook] = useState<{ day: string; time: string } | null>(null);
  const [pickTime, setPickTime] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const toast = useToast();
  const strip = useRef<HTMLDivElement>(null);

  const dayIso = data ? (sel ?? (data.days.some((x) => x.day === data.today) ? data.today : data.days[0].day)) : null;

  // no celular, deixa o dia escolhido visível na faixa
  useEffect(() => {
    strip.current?.querySelector<HTMLElement>('[aria-pressed="true"]')?.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' });
  }, [dayIso]);

  if (error) return <p className="text-sm text-red-300">{error}</p>;
  if (!data || !dayIso) return <Spinner />;
  const day = data.days.find((d) => d.day === dayIso) ?? data.days[0];
  const isToday = day.day === data.today;

  const answer = async (id: string, status: 'confirmado' | 'cancelado') => {
    setBusy(id);
    try {
      await api(`/api/p/agenda/reservas/${id}`, 'POST', { status });
      toast(status === 'confirmado' ? 'Horário confirmado' : 'Horário liberado');
      reload();
    } catch (e) {
      nav.auth(e as ApiErr);
      toast((e as ApiErr).message);
    } finally {
      setBusy(null);
    }
  };

  const booked = day.slots.flatMap((s) => s.bookings.map((b) => ({ ...b, time: s.time })));
  const free = day.slots.filter((s) => s.bookings.length < s.capacity);
  const requests = booked.filter((b) => b.status === 'pedido').length;

  const goWeek = (n: number) => {
    setStart(shift(data.start, n));
    setSel(null);
  };

  return (
    <>
      {/* ───── topo ───── */}
      <div className="flex items-end justify-between gap-4">
        <div className="min-w-0">
          <p className="flex items-center gap-3 text-[11px] font-bold uppercase tracking-[0.28em] text-[var(--tcL)]">
            <span className="h-px w-8 bg-[var(--tcL)]/60" /> Agenda
          </p>
          <h1 className="kx mt-2 text-[38px] leading-none lg:text-[48px]">{isToday ? 'Hoje' : WEEK_LONG[day.weekday]}</h1>
          <p className="mt-2 text-[15px] text-[#A1A1AA] first-letter:uppercase lg:text-base">{longDate(day.day)}</p>
        </div>
        <div className="flex flex-none gap-2.5">
          {free.length > 0 && (
            <button
              type="button"
              onClick={() => (free.length === 1 ? setBook({ day: day.day, time: free[0].time }) : setPickTime(true))}
              className="mr-2 hidden h-12 items-center gap-2 rounded-full bg-[linear-gradient(135deg,var(--tc2),color-mix(in_srgb,var(--tc)_60%,black))] px-6 text-[15px] font-semibold text-white shadow-[0_14px_30px_-12px_var(--tc)] transition hover:brightness-110 lg:flex"
            >
              <Plus className="h-5 w-5" /> Agendar
            </button>
          )}
          <button type="button" aria-label="Semana anterior" onClick={() => goWeek(-7)} className="grid h-12 w-12 place-items-center rounded-full border border-white/10 bg-[#141418] transition hover:bg-[#1c1c22]">
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button type="button" aria-label="Próxima semana" onClick={() => goWeek(7)} className="grid h-12 w-12 place-items-center rounded-full border border-white/10 bg-[#141418] transition hover:bg-[#1c1c22]">
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* ───── faixa de dias ───── */}
      <div ref={strip} className="-mx-5 flex snap-x gap-2.5 overflow-x-auto px-5 pb-2 pt-1 [scrollbar-width:none] lg:mx-0 lg:grid lg:grid-cols-7 lg:gap-3 lg:overflow-visible lg:px-0">
        {data.days.map((d) => {
          const on = d.day === day.day;
          const today = d.day === data.today;
          const n = d.slots.reduce((a, s) => a + s.bookings.length, 0);
          const pend = d.slots.some((s) => s.bookings.some((b) => b.status === 'pedido'));
          return (
            <button
              key={d.day}
              type="button"
              aria-pressed={on}
              onClick={() => setSel(d.day)}
              className={`relative flex w-[74px] flex-none snap-center flex-col items-center gap-0.5 rounded-[22px] border py-3.5 transition lg:w-auto ${
                on
                  ? 'border-transparent bg-[linear-gradient(160deg,var(--tc2),color-mix(in_srgb,var(--tc)_55%,black))] text-white shadow-[0_14px_30px_-12px_var(--tc)]'
                  : 'border-white/[0.07] bg-[#141418] hover:bg-[#1a1a20]'
              }`}
            >
              <span className={`text-[11px] font-semibold uppercase tracking-wider ${on ? 'text-white/85' : 'text-[#A1A1AA]'}`}>{today ? 'Hoje' : WEEK[d.weekday]}</span>
              <span className="text-[26px] font-bold leading-tight">{d.day.slice(8, 10)}</span>
              <span className={`text-[12px] ${on ? 'text-white/75' : 'text-[#71717A]'}`}>{MES[Number(d.day.slice(5, 7)) - 1]}</span>
              {n > 0 && <span className={`absolute right-2.5 top-2.5 h-2 w-2 rounded-full ${pend ? 'bg-amber-300' : on ? 'bg-white' : 'bg-[var(--tc2)]'}`} />}
            </button>
          );
        })}
      </div>

      {/* ───── resumo do dia ───── */}
      <p className="text-[13px] text-[#A1A1AA]">
        <b className="text-white">{booked.length}</b> {booked.length === 1 ? 'aluno marcado' : 'alunos marcados'} · <b className="text-white">{free.length}</b> {free.length === 1 ? 'horário livre' : 'horários livres'}
        {requests > 0 && (
          <>
            {' '}
            · <b className="text-amber-200">{requests}</b> {requests === 1 ? 'pedido esperando você' : 'pedidos esperando você'}
          </>
        )}
      </p>

      {/* ───── lista ───── */}
      {day.slots.length === 0 ? (
        <div className="grid place-items-center rounded-[26px] border border-dashed border-white/10 px-6 py-14 text-center">
          <CalendarPlus className="h-9 w-9 text-[#52525B]" />
          <p className="mt-3 text-sm font-semibold">Sem horários neste dia</p>
          <p className="mt-1 text-[13px] text-[#71717A]">Você não atende neste dia da semana.</p>
        </div>
      ) : (
        <div className="flex flex-col gap-3 lg:grid lg:grid-cols-2 lg:items-start lg:gap-4">
          {day.slots.map((s) =>
            s.bookings.length > 0 ? (
              s.bookings.map((b) => (
                <article key={b.id} className={`flex flex-col gap-4 rounded-[26px] border bg-[#141418] p-4 lg:p-5 ${b.status === 'pedido' ? 'border-amber-300/30' : 'border-white/[0.07]'}`}>
                  <div className="flex items-start gap-4">
                    <div className="flex w-[88px] flex-none flex-col items-center rounded-[18px] border border-white/[0.06] bg-[#1B1B21] py-3">
                      <span className="text-[22px] font-bold leading-none">{s.time}</span>
                      <span className="mt-1.5 text-[12px] text-[#A1A1AA]">até {until(s.time)}</span>
                    </div>
                    <div className="min-w-0 flex-1 pt-0.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <button type="button" onClick={() => nav.go('aluno', b.studentId)} className="truncate text-left text-[17px] font-semibold hover:underline">
                          {b.name}
                        </button>
                        {b.status === 'pedido' ? (
                          <span className="rounded-full bg-amber-300/15 px-2.5 py-1 text-[11px] font-bold text-amber-200">Pedido</span>
                        ) : (
                          <span className="rounded-full bg-emerald-400/15 px-2.5 py-1 text-[11px] font-bold text-emerald-300">Confirmado</span>
                        )}
                      </div>
                      <p className="mt-1 truncate text-[14px] text-[#A1A1AA]">
                        {b.goal || 'Treino'} · <span className="text-[var(--tcL)]">presencial</span>
                      </p>
                      <p className="mt-2 flex items-center gap-2 text-[13px] text-[#D4D4D8]">
                        <span className="grid h-6 w-6 place-items-center rounded-full bg-[var(--tc)]/20 text-[10px] font-bold text-[var(--tcL)]">{initials(b.name)}</span>
                        {b.status === 'pedido' ? 'pediu pelo app' : 'marcado'}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 border-t border-white/[0.06] pt-3">
                    {b.status === 'pedido' ? (
                      <>
                        <button type="button" disabled={busy === b.id} onClick={() => answer(b.id, 'cancelado')} className="flex h-10 items-center gap-1.5 rounded-full px-3 text-[13px] font-semibold text-[#A1A1AA] hover:bg-white/[0.05] hover:text-white">
                          <X className="h-4 w-4" /> Recusar
                        </button>
                        <Btn busy={busy === b.id} onClick={() => answer(b.id, 'confirmado')} className="ml-auto !rounded-full px-5">
                          <Check className="h-4 w-4" /> Aceitar
                        </Btn>
                      </>
                    ) : (
                      <>
                        <button type="button" disabled={busy === b.id} onClick={() => answer(b.id, 'cancelado')} className="flex h-10 items-center gap-1.5 rounded-full px-3 text-[13px] font-semibold text-[#A1A1AA] hover:bg-white/[0.05] hover:text-white">
                          <RotateCcw className="h-4 w-4" /> Desmarcar
                        </button>
                        <a
                          href={`https://wa.me/55${b.phone}`}
                          target="_blank"
                          rel="noreferrer"
                          className="ml-auto flex h-10 items-center gap-1.5 rounded-full bg-emerald-500/15 px-4 text-[13px] font-semibold text-emerald-300 hover:bg-emerald-500/25"
                        >
                          <MessageCircle className="h-4 w-4" /> WhatsApp
                        </a>
                      </>
                    )}
                  </div>
                </article>
              ))
            ) : (
              <button
                key={s.time}
                type="button"
                onClick={() => setBook({ day: day.day, time: s.time })}
                className="group flex items-center gap-4 rounded-[26px] border border-dashed border-white/10 p-4 text-left transition hover:border-[var(--tc2)]/50 hover:bg-[var(--tc)]/[0.05] lg:p-5"
              >
                <div className="flex w-[88px] flex-none flex-col items-center rounded-[18px] border border-white/[0.05] bg-white/[0.02] py-3">
                  <span className="text-[22px] font-bold leading-none text-[#A1A1AA]">{s.time}</span>
                  <span className="mt-1.5 text-[12px] text-[#52525B]">até {until(s.time)}</span>
                </div>
                <span className="flex-1">
                  <span className="block text-[15px] font-semibold text-[#A1A1AA]">Horário livre</span>
                  <span className="text-[13px] text-[#71717A]">Toque para marcar um aluno</span>
                </span>
                <span className="grid h-10 w-10 place-items-center rounded-full bg-white/[0.05] text-[#A1A1AA] transition group-hover:bg-[var(--tc)] group-hover:text-white">
                  <Plus className="h-5 w-5" />
                </span>
              </button>
            ),
          )}
        </div>
      )}

      {/* ───── botão flutuante ───── */}
      {free.length > 0 && (
        <button
          type="button"
          onClick={() => (free.length === 1 ? setBook({ day: day.day, time: free[0].time }) : setPickTime(true))}
          className="fixed bottom-[104px] right-5 z-20 flex h-14 lg:!hidden items-center gap-2 rounded-full bg-[linear-gradient(135deg,var(--tc2),color-mix(in_srgb,var(--tc)_60%,black))] px-6 text-[16px] font-semibold text-white shadow-[0_18px_40px_-12px_var(--tc)] transition active:scale-95 lg:bottom-8 lg:right-10"
        >
          <Plus className="h-5 w-5" /> Agendar
        </button>
      )}
      <div className="h-16 lg:hidden" />

      <Sheet open={pickTime} onClose={() => setPickTime(false)} title="Escolha o horário">
        <div className="grid grid-cols-3 gap-2">
          {free.map((s) => (
            <button
              key={s.time}
              type="button"
              onClick={() => (setPickTime(false), setBook({ day: day.day, time: s.time }))}
              className="flex h-14 flex-col items-center justify-center rounded-2xl border border-white/10 text-[16px] font-bold hover:border-[var(--tc2)] hover:bg-[var(--tc)]/10"
            >
              {s.time}
            </button>
          ))}
        </div>
      </Sheet>
      <Marcar nav={nav} at={book} onClose={() => setBook(null)} onDone={reload} />
    </>
  );
}

function Marcar({ nav, at, onClose, onDone }: { nav: Nav; at: { day: string; time: string } | null; onClose: () => void; onDone: () => void }) {
  const { data } = useData<{ students: { id: string; name: string; status: string; goal?: string }[] }>(at ? '/api/p/alunos' : null, nav.auth);
  const toast = useToast();
  return (
    <Sheet open={!!at} onClose={onClose} title={at ? `${WEEK[new Date(at.day + 'T12:00:00').getDay()]}, ${at.day.slice(8, 10)}/${at.day.slice(5, 7)} às ${at.time}` : ''}>
      <p className="mb-2 text-[13px] text-[#A1A1AA]">Quem vai treinar neste horário?</p>
      <div className="flex max-h-[60dvh] flex-col gap-1.5 overflow-y-auto">
        {!data && <Spinner />}
        {data?.students
          .filter((s) => s.status === 'ativo')
          .map((s) => (
            <button
              key={s.id}
              type="button"
              className="flex items-center gap-3 rounded-2xl p-2.5 text-left hover:bg-white/[0.05]"
              onClick={async () => {
                try {
                  await api('/api/p/agenda/reservas', 'POST', { studentId: s.id, ...at });
                  toast(`${s.name.split(' ')[0]} marcado(a)`);
                  onDone();
                  onClose();
                } catch (e) {
                  nav.auth(e as ApiErr);
                  toast((e as ApiErr).message);
                }
              }}
            >
              <span className="grid h-10 w-10 flex-none place-items-center rounded-full bg-[var(--tc)]/20 text-[13px] font-bold text-[var(--tcL)]">{initials(s.name)}</span>
              <span className="min-w-0">
                <span className="block truncate text-sm font-semibold">{s.name}</span>
                {s.goal && <span className="block truncate text-xs text-[#71717A]">{s.goal}</span>}
              </span>
            </button>
          ))}
      </div>
    </Sheet>
  );
}
