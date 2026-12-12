import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, BookOpen, CalendarDays, NotebookPen } from "lucide-react";
import hands from "@/assets/gaid-hands.png";
import { overallPct, useProgress } from "@/lib/guide";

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
  const pct = overallPct(useProgress());
  return (
    <div className="relative overflow-hidden">
      <div className="pointer-events-none absolute inset-0 bg-wash" />
      <section className="relative mx-auto grid max-w-6xl items-center gap-10 px-5 pb-10 pt-12 sm:px-10 md:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] md:pt-20">
        <div className="animate-rise">
          <p className="mb-4 text-sm uppercase tracking-[0.25em] text-terracotta">Guía de Acompañamiento Integral del Deceso</p>
          <h1 className="text-5xl font-semibold leading-[0.95] text-primary sm:text-7xl">
            Contigo en <em className="font-light">cada paso</em>
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-foreground/80">
            Una guía clara y serena para orientarte en los primeros pasos tras perder a alguien. Ruta recomendada, acciones clave y tips para avanzar con orden, a tu ritmo y sin omisiones.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/guia/$id" params={{ id: "ruta" }} className="group inline-flex items-center gap-2 rounded-full bg-primary px-7 py-3.5 font-medium text-primary-foreground shadow-lift transition hover:-translate-y-0.5">
              Empezar por la ruta inicial <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
            </Link>
            <Link to="/guia/$id" params={{ id: "indice" }} search={{}} className="inline-flex items-center rounded-full border border-primary/30 px-7 py-3.5 font-medium text-primary transition hover:bg-card">
              Consultar la guía
            </Link>
          </div>
        </div>
        <img src={hands} alt="Manos organizando una libreta y una carpeta de documentos" width={1280} height={896} className="animate-rise w-full [animation-delay:150ms]" />
      </section>

      <section aria-label="Herramientas personales" className="relative mx-auto max-w-6xl px-5 pb-8 sm:px-10">
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          <Link to="/guia/$id" params={{id:"indice"}} search={{}} className="paper-card flex min-h-20 flex-col justify-center p-5 transition hover:shadow-lift">
            <BookOpen className="mb-2 h-6 w-6 text-primary"/><h2 className="text-xl font-semibold text-primary">Guía de trámites</h2><p className="mt-1 text-sm text-muted-foreground">15 apartados · {pct}% de avance.</p>
          </Link>
          <Link to="/guia/$id" params={{id:"agenda"}} search={{}} className="paper-card flex min-h-20 flex-col justify-center p-5 transition hover:shadow-lift">
            <CalendarDays className="mb-2 h-6 w-6 text-primary"/><h2 className="text-xl font-semibold text-primary">Mi agenda</h2>
            <p className="mt-1 text-sm text-muted-foreground">Calendario, citas y próximos pasos.</p>
          </Link>
          <Link to="/guia/$id" params={{id:"bitacora"}} search={{}} className="paper-card flex min-h-20 flex-col justify-center p-5 transition hover:shadow-lift">
            <NotebookPen className="mb-2 h-6 w-6 text-primary"/><h2 className="text-xl font-semibold text-primary">Mis notas</h2>
            <p className="mt-1 text-sm text-muted-foreground">Folios, respuestas e historial de tus gestiones.</p>
          </Link>
        </div>
      </section>

    </div>
  );
}
