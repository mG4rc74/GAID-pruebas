import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { BookOpen, CalendarDays, Home, Menu, NotebookPen, Search, X } from "lucide-react";
import { useState, type ReactNode } from "react";
import { GUIDE, moduleDone, overallPct, searchGuide, useProgress } from "@/lib/guide";
import { MODULE_ICONS } from "./icons";
import { cn } from "@/lib/utils";

function Brand({ onNavigate }: { onNavigate?: () => void } = {}) {
  return (
    <Link to="/" onClick={onNavigate} className="block px-6 pt-7 pb-5">
      <div className="font-display text-4xl font-semibold tracking-tight text-primary">GAID</div>
      <div className="font-display text-sm italic text-muted-foreground">Contigo en cada paso</div>
      <div className="mt-3 h-0.5 w-14 rounded-full bg-terracotta" />
    </Link>
  );
}

function Nav({ onNavigate }: { onNavigate?: () => void }) {
  const path = useRouterState({ select: (s) => s.location.pathname });
  const p = useProgress();
  return (
    <nav className="flex-1 overflow-y-auto px-3 pb-6">
      {GUIDE.map((m) => {
        const Icon = MODULE_ICONS[m.id] ?? MODULE_ICONS["ruta"]!;
        const active = path === `/guia/${m.id}`;
        const done = m.checks.length > 0 && moduleDone(p, m) === m.checks.length;
        return (
          <Link
            key={m.id}
            to="/guia/$id"
            params={{ id: m.id }}
            onClick={onNavigate}
            className={cn(
              "group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-[15px] transition-all duration-300",
              active
                ? "bg-sidebar-accent font-semibold text-primary"
                : "text-sidebar-foreground/80 hover:translate-x-1 hover:bg-sidebar-accent/60 hover:text-primary",
            )}
          >
            {active && <span className="absolute inset-y-2 -left-3 w-1 rounded-full bg-terracotta" />}
            <Icon className="h-[18px] w-[18px] shrink-0 text-primary/70" strokeWidth={1.6} />
            <span className="min-w-0 flex-1 truncate">{m.navTitle}</span>
            {done && <span className="h-2 w-2 shrink-0 rounded-full bg-moss" aria-label="Completado" />}
          </Link>
        );
      })}
    </nav>
  );
}

function SearchBox({ onClose }: { onClose: () => void }) {
  const [q, setQ] = useState("");
  const results = searchGuide(q);
  const navigate = useNavigate();
  return (
    <div className="relative w-full lg:max-w-sm">
      <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
      <input
        autoFocus
        aria-label="Buscar en la guía"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        onKeyDown={(e) => { if (e.key === "Escape") onClose(); }}
        placeholder="Buscar en la guía…"
        className="h-11 w-full rounded-full border border-border bg-card pl-11 pr-4 text-sm shadow-paper outline-none transition focus:border-moss focus:ring-4 focus:ring-moss/15"
      />
      {q.trim().length >= 2 && (
        <div className="absolute left-0 right-0 top-13 z-50 overflow-hidden rounded-2xl border border-border bg-popover shadow-lift animate-rise">
          {results.length === 0 ? (
            <p className="px-4 py-3 text-sm text-muted-foreground">Sin coincidencias.</p>
          ) : (
            results.map((m) => (
              <button
                key={m.id}
                onClick={() => {
                  setQ("");
                  onClose();
                  void navigate({ to: "/guia/$id", params: { id: m.id }, search: {} });
                }}
                className="flex w-full items-baseline gap-3 px-4 py-2.5 text-left text-sm hover:bg-muted"
              >
                <span className="font-display italic text-terracotta">{m.num}</span>
                <span className="font-medium">{m.title}</span>
                <span className="truncate text-muted-foreground">{m.subtitle}</span>
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
}

function Header({ home }: { home: boolean }) {
  const [searchOpen, setSearchOpen] = useState(false);
  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/95 backdrop-blur-md">
      <div className="flex min-h-14 items-center justify-between gap-3 px-4 py-2 sm:px-8">
        <Link to="/" className="flex min-w-0 items-baseline gap-2 lg:hidden">
          <span className="font-display text-2xl font-semibold tracking-tight text-primary">GAID</span>
        </Link>
        <span className="hidden text-sm font-medium text-muted-foreground lg:inline">Contigo en cada paso</span>
        <div className="ml-auto flex min-w-0 items-center gap-3 sm:gap-5">
          {!home && <ProgressPill />}
          <button type="button" aria-label={searchOpen ? "Cerrar búsqueda" : "Buscar en la guía"} aria-expanded={searchOpen} aria-controls="gaid-search" onClick={() => setSearchOpen(v => !v)} className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-border bg-card text-primary hover:bg-muted">
            {searchOpen ? <X className="h-5 w-5" /> : <Search className="h-5 w-5" />}
          </button>
        </div>
      </div>
      {searchOpen && <div id="gaid-search" className="relative px-4 pb-3 sm:px-8 lg:flex lg:justify-end">
        <SearchBox onClose={() => setSearchOpen(false)} />
      </div>}
    </header>
  );
}

export function ProgressPill() {
  const pct = overallPct(useProgress());
  return (
    <div className="flex shrink-0 items-center gap-3">
      <span className="hidden text-sm text-muted-foreground sm:inline">Mi avance</span>
      <span className="font-display text-xl font-semibold text-primary">{pct}%</span>
      <div className="h-2.5 w-24 overflow-hidden rounded-full bg-muted sm:w-32">
        <div className="h-full rounded-full bg-moss transition-all duration-700" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

function PrimaryNav({ mobile = false }: { mobile?: boolean }) {
  const path = useRouterState({ select: (s) => s.location.pathname });
  const tab = path === "/" ? "inicio" : path === "/guia/agenda" ? "agenda"
    : path === "/guia/bitacora" ? "bitacora"
    : ["/guia/mas", "/guia/control", "/guia/glosario", "/guia/resumen", "/guia/fuentes"].includes(path) ? "mas"
    : "indice";
  const items = [
    { id: "inicio", label: "Inicio", Icon: Home },
    { id: "indice", label: "Guía", Icon: BookOpen },
    { id: "agenda", label: "Agenda", Icon: CalendarDays },
    { id: "bitacora", label: "Bitácora", Icon: NotebookPen },
    { id: "mas", label: "Más", Icon: Menu },
  ];
  const item = (id: string) => cn(
    "min-w-0 rounded-xl font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-moss",
    mobile ? "flex min-h-14 flex-col items-center justify-center gap-1 px-0.5 py-1 text-[11px] leading-tight" : "flex min-h-12 items-center gap-3 px-3 py-2 text-[15px]",
    tab === id ? "bg-accent text-primary font-semibold" : "text-muted-foreground hover:bg-muted hover:text-primary",
  );
  return (
    <nav aria-label={mobile ? "Navegación principal móvil" : "Navegación principal"} className={mobile ? "fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card shadow-[0_-4px_24px_rgba(0,0,0,0.06)] lg:hidden" : "px-3 pb-4"} style={mobile ? {paddingBottom:"env(safe-area-inset-bottom, 0px)"} : undefined}>
      <div className={mobile ? "mx-auto grid max-w-xl grid-cols-5 gap-1 px-2 py-2" : "grid gap-1"}>
        {items.map(({id,label,Icon}) => {
          const content = <><Icon className={mobile ? "h-6 w-6" : "h-5 w-5 shrink-0"} strokeWidth={1.7} aria-hidden="true"/><span>{label}</span></>;
          return id === "inicio" ? <Link key={id} to="/" className={item(id)}>{content}</Link>
            : <Link key={id} to="/guia/$id" params={{id}} search={{}} className={item(id)}>{content}</Link>;
        })}
      </div>
    </nav>
  );
}

export function Shell({ children }: { children: ReactNode }) {
  const path = useRouterState({ select: (s) => s.location.pathname });
  const showGuideNav = path.startsWith("/guia/") && !["/guia/agenda","/guia/bitacora","/guia/mas"].includes(path);
  return (
    <div className="flex min-h-screen w-full">
      <aside className="sticky top-0 hidden h-screen w-72 shrink-0 flex-col border-r border-sidebar-border bg-sidebar lg:flex">
        <Brand />
        <PrimaryNav />
        {showGuideNav && <>
          <p className="border-t border-sidebar-border px-6 pb-2 pt-4 text-xs font-semibold uppercase tracking-widest text-muted-foreground">Apartados de la guía</p>
          <Nav />
        </>}
      </aside>
      <div className="flex min-w-0 flex-1 flex-col pb-[calc(5rem+env(safe-area-inset-bottom,0px))] lg:pb-0">
        <Header key={path} home={path === "/"} />
        <main className="flex-1">{children}</main>
        <footer className="border-t border-border px-6 py-6 text-center text-xs leading-relaxed text-muted-foreground sm:px-10">
          Información general y de orientación humana. Requisitos, tiempos y costos pueden variar; confirma siempre con la institución correspondiente.
          <span className="mt-1 block font-display italic text-primary">GAID · Contigo en cada paso.</span>
        </footer>
      </div>
      <PrimaryNav mobile />
    </div>
  );
}
