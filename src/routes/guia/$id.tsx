import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { GUIDE, getModule, moduleDone, useProgress } from "@/lib/guide";
import { MODULE_ICONS } from "@/components/gaid/icons";
import { Agenda } from "@/components/gaid/Agenda";
import { Bitacora } from "@/components/gaid/Bitacora";
import { ArrowRight, BookOpen, CalendarDays, NotebookPen } from "lucide-react";
import { ModuleView } from "@/components/gaid/ModuleView";

const screens: Record<string, { title: string; subtitle: string; intro: string }> = {
  indice: { title: "Guía de trámites", subtitle: "Los 15 apartados", intro: "Consulta los pasos, documentos y recomendaciones de cada trámite." },
  agenda: { title: "Mi agenda", subtitle: "Organiza tus próximos pasos", intro: "Calendario y seguimiento de citas y actividades." },
  bitacora: { title: "Mi bitácora", subtitle: "Tus notas personales", intro: "Registra folios, respuestas y próximos pasos." },
  mas: { title: "Más opciones", subtitle: "Recursos y orientación", intro: "Consulta el resumen, seguimiento, glosario y fuentes de GAID." },
};

export const Route = createFileRoute("/guia/$id")({
  validateSearch: (search: Record<string, unknown>): { tramite?: string } => {
    const id = typeof search.tramite === "string" ? search.tramite : "";
    return getModule(id) ? { tramite: id } : {};
  },
  loader: ({ params }) => {
    if (Object.prototype.hasOwnProperty.call(screens, params.id)) return { id: params.id, ...screens[params.id] };
    const m = getModule(params.id);
    if (!m) throw notFound();
    return { id: m.id, title: m.title, subtitle: m.subtitle, intro: m.intro };
  },
  head: ({ loaderData }) => {
    const title = loaderData ? `${loaderData.title} · ${loaderData.subtitle} — GAID` : "Apartado no disponible — GAID";
    const desc = loaderData?.intro.slice(0, 155) ?? "Guía de Acompañamiento Integral del Deceso.";
    return {
      meta: [
        { title },
        { name: "description", content: desc },
        { property: "og:title", content: title },
        { property: "og:description", content: desc },
        { property: "og:type", content: "article" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
    };
  },
  component: Page,
});

function Page() {
  const { id } = Route.useLoaderData();
  const { tramite } = Route.useSearch();
  const selected = tramite ? getModule(tramite) : undefined;
  if (id === "indice") return <GuideIndex />;
  if (id === "mas") return <MoreScreen />;
  if (id === "agenda" || id === "bitacora") return (
    <div className="mx-auto max-w-5xl px-4 pb-16 pt-5 sm:px-10 sm:pt-10">
      <p className="text-xs font-medium uppercase tracking-widest text-terracotta">Mi organización personal</p>
      {selected && <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-card p-3 text-sm">
        <span>Trámite: <strong>{selected.title}</strong></span>
        <Link to="/guia/$id" params={{ id }} search={{}} className="font-medium text-primary underline">Ver todos los registros</Link>
      </div>}
      {id === "agenda" ? <Agenda key={"agenda:"+ (tramite ?? "")} tramite={selected?.title} /> : <Bitacora key={"bitacora:"+ (tramite ?? "")} tramite={selected?.title} />}
    </div>
  );
  const m = getModule(id);
  return m ? <ModuleView key={m.id} m={m} /> : null;
}

function GuideIndex() {
  const p = useProgress();
  return (
      <section className="relative mx-auto max-w-6xl px-5 pb-16 pt-8 sm:px-10 sm:pt-12">
        <div className="mb-6 flex items-end justify-between gap-4">
          <h2 className="text-3xl font-semibold text-primary sm:text-4xl">Guía de trámites</h2>
          <p className="hidden text-sm text-muted-foreground sm:block">Ve en orden o entra directo a lo que necesites.</p>
        </div>
        <p className="mb-6 text-sm text-muted-foreground">Consulta los 15 apartados, en orden o según lo que necesites. Cada trámite conserva sus pasos, documentos y recomendaciones.</p>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {GUIDE.map((m, i) => {
            const Icon = MODULE_ICONS[m.id];
            const done = moduleDone(p, m);
            const total = m.checks.length;
            return (
              <Link
                key={m.id}
                to="/guia/$id"
                params={{ id: m.id }}
                style={{ animationDelay: `${i * 40}ms` }}
                className="group paper-card animate-rise flex flex-col p-5 transition duration-300 hover:-translate-y-1 hover:shadow-lift"
              >
                <div className="flex items-center justify-between">
                  <span className="font-display text-3xl italic font-light text-terracotta">{m.num}</span>
                  {Icon && <Icon className="h-6 w-6 text-primary/60 transition group-hover:text-primary" strokeWidth={1.5} />}
                </div>
                <h3 className="mt-3 text-xl font-semibold text-primary">{m.title}</h3>
                <p className="mt-1 font-display italic text-muted-foreground">{m.subtitle}</p>
                {total > 0 && (
                  <div className="mt-5 flex items-center gap-3">
                    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
                      <div className="h-full rounded-full bg-moss transition-all duration-700" style={{ width: `${(done / total) * 100}%` }} />
                    </div>
                    <span className="text-xs text-muted-foreground">{done}/{total}</span>
                  </div>
                )}
              </Link>
            );
          })}
        </div>
      </section>
  );
}

function MoreScreen() {
  const resources = GUIDE.filter(m => ["control", "glosario", "resumen", "fuentes"].includes(m.id));
  return (
    <section className="mx-auto max-w-5xl px-5 pb-16 pt-8 sm:px-10 sm:pt-12">
      <h1 className="text-4xl font-semibold text-primary">Más opciones</h1>
      <p className="mt-2 text-muted-foreground">Recursos para orientarte y consultar tu seguimiento.</p>
      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        {resources.map(m => {
          const Icon = MODULE_ICONS[m.id] ?? BookOpen;
          return <Link key={m.id} to="/guia/$id" params={{ id: m.id }} search={{}} className="paper-card flex items-center gap-4 p-5 hover:shadow-lift">
            <Icon className="h-6 w-6 shrink-0 text-primary" strokeWidth={1.6} />
            <div className="min-w-0 flex-1"><h2 className="text-xl text-primary">{m.title}</h2><p className="text-sm text-muted-foreground">{m.subtitle}</p></div>
            <ArrowRight className="h-4 w-4 shrink-0 text-terracotta" />
          </Link>;
        })}
      </div>
      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        <Link to="/guia/$id" params={{id:"agenda"}} search={{}} className="paper-card flex items-center gap-3 p-5 text-primary"><CalendarDays className="h-5 w-5"/> Mi agenda</Link>
        <Link to="/guia/$id" params={{id:"bitacora"}} search={{}} className="paper-card flex items-center gap-3 p-5 text-primary"><NotebookPen className="h-5 w-5"/> Mi bitácora</Link>
      </div>
    </section>
  );
}
