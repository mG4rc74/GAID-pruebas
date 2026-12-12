import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { BookOpen, CalendarDays, Home, Menu, NotebookPen, Search, X } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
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

function SearchBox() {
  const [q, setQ] = useState("");
  const results = searchGuide(q);
  const navigate = useNavigate();
  return (
    <div className="relative w-full lg:max-w-sm">
      <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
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
                  void navigate({ to: "/guia/$id", params: { id: m.id } });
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

function MobileNav({ open, onOpen }: { open: boolean; onOpen: () => void }) {
  const path = useRouterState({ select: (s) => s.location.pathname });
  const hash = useRouterState({ select: (s) => s.location.hash.replace(/^#/, "") });
  const tab = path === "/guia/control" && hash === "agenda" ? "agenda"
    : path === "/guia/control" && hash === "bitacora" ? "bitacora"
    : path.startsWith("/guia/") || (path === "/" && hash === "apartados") ? "guia"
    : "inicio";
  const item = (active: boolean) => cn(
    "flex min-h-14 min-w-0 flex-col items-center justify-center gap-1 rounded-xl px-0.5 py-1 text-[11px] font-medium leading-tight transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-moss",
    active ? "bg-accent text-primary font-semibold" : "text-muted-foreground hover:bg-muted hover:text-primary",
  );
  return (
    <nav aria-label="Navegación principal móvil" className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card shadow-[0_-4px_24px_rgba(0,0,0,0.06)] lg:hidden" style={{ paddingBottom: "env(safe-area-inset-bottom, 0px)" }}>
      <div className="mx-auto grid max-w-xl grid-cols-5 gap-1 px-2 py-2">
        <Link to="/" hash="" activeOptions={{ exact: true, includeHash: true }} className={item(tab === "inicio" && !open)}>
          <Home className="h-6 w-6" strokeWidth={1.7} aria-hidden="true" /><span>Inicio</span>
        </Link>
        <Link to="/" hash="apartados" activeOptions={{ exact: true, includeHash: true }} className={item(tab === "guia" && !open)}>
          <BookOpen className="h-6 w-6" strokeWidth={1.7} aria-hidden="true" /><span>Guía</span>
        </Link>
        <Link to="/guia/$id" params={{ id: "control" }} hash="agenda" activeOptions={{ exact: true, includeHash: true }} className={item(tab === "agenda" && !open)}>
          <CalendarDays className="h-6 w-6" strokeWidth={1.7} aria-hidden="true" /><span>Agenda</span>
        </Link>
        <Link to="/guia/$id" params={{ id: "control" }} hash="bitacora" activeOptions={{ exact: true, includeHash: true }} className={item(tab === "bitacora" && !open)}>
          <NotebookPen className="h-6 w-6" strokeWidth={1.7} aria-hidden="true" /><span>Bitácora</span>
        </Link>
        <button type="button" aria-label="Más opciones e índice de trámites" aria-expanded={open} onClick={onOpen} className={item(open)}>
          <Menu className="h-6 w-6" strokeWidth={1.7} aria-hidden="true" /><span>Más</span>
        </button>
      </div>
    </nav>
  );
}

export function Shell({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!open) return;
    const close = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [open]);
  return (
    <div className="flex min-h-screen w-full">
      <aside className="sticky top-0 hidden h-screen w-72 shrink-0 flex-col border-r border-sidebar-border bg-sidebar lg:flex">
        <Brand />
        <Nav />
      </aside>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button aria-label="Cerrar menú" className="absolute inset-0 bg-foreground/30 backdrop-blur-sm" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 flex w-72 flex-col bg-sidebar shadow-lift animate-in slide-in-from-left duration-300">
            <button aria-label="Cerrar" onClick={() => setOpen(false)} className="absolute right-4 top-6 rounded-full p-2 hover:bg-sidebar-accent">
              <X className="h-5 w-5" />
            </button>
            <Brand onNavigate={() => setOpen(false)} />
            <Nav onNavigate={() => setOpen(false)} />
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col pb-[calc(5rem+env(safe-area-inset-bottom,0px))] lg:pb-0">
        <header className="sticky top-0 z-40 border-b border-border/70 bg-background/80 backdrop-blur-md">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3 sm:px-8 lg:flex-nowrap">
            <Link to="/" hash="" className="order-1 flex min-w-0 items-baseline gap-2 lg:hidden">
              <span className="font-display text-2xl font-semibold tracking-tight text-primary">GAID</span>
              <span className="hidden font-display text-xs italic text-muted-foreground sm:inline">Contigo en cada paso</span>
            </Link>
            <div className="order-3 w-full min-w-0 lg:order-none lg:w-auto lg:flex-1">
              <SearchBox />
            </div>
            <div className="order-2 ml-auto lg:order-none"><ProgressPill /></div>
          </div>
        </header>
        <nav aria-label="Accesos rápidos" className="hidden flex-wrap items-center gap-3 border-b border-border/70 px-8 py-1 lg:flex">
          <Link to="/" className="inline-flex min-h-11 items-center rounded-xl px-3 text-sm font-medium text-primary hover:bg-muted">Inicio / Guía</Link>
          <a href="/guia/control#agenda" className="inline-flex min-h-11 items-center rounded-xl px-3 text-sm font-medium text-primary hover:bg-muted">Mi agenda</a>
          <a href="/guia/control#bitacora" className="inline-flex min-h-11 items-center rounded-xl px-3 text-sm font-medium text-primary hover:bg-muted">Mis notas</a>
        </nav>
        <main className="flex-1">{children}</main>
        <footer className="border-t border-border px-6 py-6 text-center text-xs leading-relaxed text-muted-foreground sm:px-10">
          Información general y de orientación humana. Requisitos, tiempos y costos pueden variar; confirma siempre con la institución correspondiente.
          <span className="mt-1 block font-display italic text-primary">GAID · Contigo en cada paso.</span>
        </footer>
      </div>
      <MobileNav open={open} onOpen={() => setOpen(true)} />
    </div>
  );
}
