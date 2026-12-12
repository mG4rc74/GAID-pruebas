import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, CalendarDays, CheckCircle2, Lightbulb } from "lucide-react";
import { useEffect, useState } from "react";
import { AGENDA_KEY, readAgenda, today, pretty, type Event } from "@/components/gaid/Agenda";
import hands from "@/assets/gaid-hands.png";
import { GUIDE, TOTAL_CHECKS, moduleDone, overallPct, useProgress } from "@/lib/guide";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "GAID · Contigo en cada paso — Guía tras un deceso" },
      { name: "description", content: "Guía clara y serena para orientarte en los trámites tras un deceso en México: acta, INE, CURP, seguros, bancos, AFORE y más." },
      { property: "og:title", content: "GAID · Contigo en cada paso" },
      { property: "og:description", content: "Ruta recomendada, listas de acciones y tips para avanzar a tu ritmo tras un deceso." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Home,
});

function Home() {
  const progress = useProgress();
  const pct = overallPct(progress);
  const completed = GUIDE.reduce((sum, m) => sum + moduleDone(progress, m), 0);
  const next = GUIDE.find(m => m.checks.length > moduleDone(progress, m));
  const tip = next?.tips[0] ?? GUIDE.find(m => m.id === "ruta")?.tips[0];
  const [agenda, setAgenda] = useState<{ rows: Event[]; date: string; error: boolean } | null>(null);
  useEffect(() => {
    const refresh = () => {
      try { setAgenda({ rows: readAgenda(), date: today(), error: false }); }
      catch { setAgenda({ rows: [], date: today(), error: true }); }
    };
    const storage = (e: StorageEvent) => { if (e.key === AGENDA_KEY || e.key === null) refresh(); };
    refresh();
    window.addEventListener("focus", refresh);
    window.addEventListener("storage", storage);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      window.removeEventListener("focus", refresh);
      window.removeEventListener("storage", storage);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);
  const pending = agenda?.rows.filter(e => !e.done) ?? [];
  const upcoming = pending.filter(e => e.date >= (agenda?.date ?? "")).sort((a,b) => (a.date+a.time).localeCompare(b.date+b.time));
  const overdue = pending.filter(e => e.date < (agenda?.date ?? "")).length;

  return (
    <div className="relative mx-auto max-w-6xl px-4 pb-10 pt-5 sm:px-8 lg:pt-8">
      <section className="paper-card relative flex min-w-0 items-center overflow-hidden p-5 sm:p-8">
        <div className="relative z-10 min-w-0 flex-1">
          <p className="mb-2 text-[11px] font-medium uppercase tracking-widest text-terracotta">Tu espacio de acompañamiento</p>
          <h1 className="font-display text-3xl font-semibold leading-tight text-primary sm:text-5xl">Contigo en <em className="font-light">cada paso</em></h1>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-foreground/80 sm:text-base">No tienes que resolver todo hoy. Avanza a tu ritmo, un paso a la vez.</p>
        </div>
        <img src={hands} alt="" width={1280} height={896} className="ml-2 h-auto w-24 shrink-0 object-contain sm:w-40 lg:w-56" />
      </section>

      <div className="mt-4 grid items-start gap-4 xl:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
        <div className="space-y-4">
          <section className="paper-card p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-xl font-semibold text-primary">Mi avance</h2>
              <strong className="font-display text-3xl text-primary">{pct}%</strong>
            </div>
            <div role="progressbar" aria-label="Avance de la guía" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} className="mt-3 h-2.5 overflow-hidden rounded-full bg-muted">
              <div className="h-full rounded-full bg-moss transition-all duration-700" style={{ width: pct+"%" }} />
            </div>
            <p className="mt-2 text-sm text-muted-foreground">{completed} de {TOTAL_CHECKS} acciones completadas.</p>
            <p className="mt-1 text-xs text-muted-foreground">Marca únicamente las acciones que correspondan a tu situación.</p>
          </section>

          <section className="paper-card p-5 sm:p-6">
            {next ? <>
              <p className="text-xs font-medium uppercase tracking-widest text-terracotta">Tu siguiente paso sugerido</p>
              <h2 className="mt-2 text-2xl font-semibold text-primary">{next.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-foreground/80">{next.subtitle}</p>
              <p className="mt-3 text-sm text-muted-foreground">{moduleDone(progress,next)} de {next.checks.length} acciones completadas en este apartado.</p>
              <Link to="/guia/$id" params={{id:next.id}} search={{}} className="mt-4 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 text-center text-sm font-medium text-primary-foreground sm:w-auto">
                {completed === 0 ? "Comenzar mi recorrido" : "Continuar mi recorrido"}<ArrowRight className="h-4 w-4 shrink-0" />
              </Link>
              <p className="mt-3 text-xs leading-relaxed text-muted-foreground">Puedes consultar los demás trámites en cualquier orden desde Guía.</p>
            </> : <>
              <CheckCircle2 className="h-7 w-7 text-moss" />
              <h2 className="mt-2 text-2xl font-semibold text-primary">Has completado las acciones de la guía</h2>
              <p className="mt-2 text-sm text-muted-foreground">Puedes volver a consultar cualquier apartado cuando lo necesites.</p>
            </>}
          </section>
        </div>

        <div className="space-y-4">
          <section className="paper-card p-5 sm:p-6">
            <h2 className="flex items-center gap-2 text-xl font-semibold text-primary"><CalendarDays className="h-5 w-5 shrink-0 text-terracotta"/> Próximas actividades</h2>
            {!agenda ? <p className="mt-3 text-sm text-muted-foreground">Consultando tu agenda…</p> : agenda.error ? <p role="alert" className="mt-3 text-sm text-muted-foreground">No se pudo leer tu agenda local. Tus registros no se han modificado.</p> : <>
              {overdue > 0 && <p className="mt-3 rounded-xl bg-accent/60 p-3 text-sm text-accent-foreground">{overdue} {overdue === 1 ? "actividad pendiente de días anteriores" : "actividades pendientes de días anteriores"}. Puedes revisarlas o reprogramarlas en tu agenda.</p>}
              {upcoming.length === 0 ? <p className="mt-3 text-sm text-muted-foreground">No tienes actividades próximas programadas.</p> :
                <ul className="mt-3 divide-y divide-border">
                  {upcoming.slice(0,3).map(e => <li key={e.id} className="py-3 break-words">
                    <p className="font-medium text-primary">{e.title}</p>
                    <p className="mt-1 text-xs text-muted-foreground">{e.date === agenda.date ? "Hoy" : pretty(e.date)}{e.time ? " · "+e.time : ""}{e.tramite ? " · "+e.tramite : ""}</p>
                  </li>)}
                </ul>}
              <Link to="/guia/$id" params={{id:"agenda"}} search={{}} className="mt-3 inline-flex min-h-11 items-center gap-2 text-sm font-medium text-primary underline-offset-4 hover:underline">{upcoming.length || overdue ? "Consultar mi agenda" : "Organizar una actividad"}<ArrowRight className="h-4 w-4"/></Link>
            </>}
          </section>
          {tip && <section className="rounded-2xl border border-border bg-accent/40 p-5 sm:p-6">
            <h2 className="flex items-center gap-2 text-lg font-semibold text-primary"><Lightbulb className="h-5 w-5 shrink-0 text-terracotta"/> Consejo GAID</h2>
            <p className="mt-2 text-sm leading-relaxed text-foreground/80">{tip.bold && <strong>{tip.bold} </strong>}{tip.text}</p>
          </section>}
        </div>
      </div>
    </div>
  );
}
