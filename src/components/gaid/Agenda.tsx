import { useEffect, useState } from "react";
import { CalendarDays, ChevronLeft, ChevronRight, Plus, Pencil, Trash2, Check } from "lucide-react";
import { GUIDE } from "@/lib/guide";

export type Event = { id: string; title: string; date: string; time: string; tramite: string; institution: string; notes: string; done: boolean };
export const AGENDA_KEY = "gaid-agenda-v1";
const KEY = AGENDA_KEY;
const field = "min-h-11 w-full min-w-0 rounded-xl border border-input bg-background px-3 py-2 text-base focus:outline-none focus:ring-2 focus:ring-moss/50";
const button = "inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-border px-4 py-2 text-sm font-medium hover:bg-muted";
const primary = "inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-primary px-5 py-2 text-sm font-medium text-primary-foreground";
const dateKey = (d: Date) => [d.getFullYear(), String(d.getMonth() + 1).padStart(2, "0"), String(d.getDate()).padStart(2, "0")].join("-");
export const today = () => dateKey(new Date());
const validDate = (s: string) => /^\d{4}-\d{2}-\d{2}$/.test(s) && dateKey(new Date(s+"T12:00:00")) === s;
export const pretty = (s: string) => new Date(s+"T12:00:00").toLocaleDateString("es-MX",{day:"numeric",month:"long",year:"numeric"});
const blank = (date: string, tramite = ""): Event => ({id:"",title:"",date,time:"",tramite,institution:"",notes:"",done:false});
const newId = () => globalThis.crypto?.randomUUID?.() ?? Date.now().toString(36)+Math.random().toString(36).slice(2);
const usable = (v: unknown): v is Event => {
  if (!v || typeof v !== "object") return false;
  const x = v as Event;
  return ["id","title","date","time","tramite","institution","notes"].every(k => typeof x[k as keyof Event] === "string") && validDate(x.date) && typeof x.done === "boolean";
};

// Read the same local records from Agenda and the home dashboard.
export function readAgenda(): Event[] {
  const data: unknown = JSON.parse(localStorage.getItem(KEY) ?? "[]");
  if (!Array.isArray(data) || !data.every(usable) || new Set(data.map(x=>x.id)).size !== data.length) throw new Error("invalid");
  return data;
}

export function Agenda({ tramite = "" }: { tramite?: string }) {
  const [rows, setRows] = useState<Event[]>([]);
  const [selected, setSelected] = useState("");
  const [month, setMonth] = useState("");
  const [form, setForm] = useState<Event | null>(null);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    const d = today(); setSelected(d); setMonth(d.slice(0,7));
    try {
      setRows(readAgenda()); setReady(true);
    } catch { setError("No fue posible leer la agenda local. No se sobrescribirán los datos."); }
  }, []);
  const save = (next: Event[]) => {
    if (!ready) return false;
    try { localStorage.setItem(KEY, JSON.stringify(next)); setRows(next); setError(""); return true; }
    catch { setError("No se pudieron guardar los cambios. Inténtalo nuevamente."); return false; }
  };
  const visible = rows.filter(r=>!tramite || r.tramite===tramite);
  const order = (a:Event,b:Event) => (a.date+a.time).localeCompare(b.date+b.time);
  const now = today();
  const late = visible.filter(r=>!r.done && r.date<now).sort(order);
  const next = visible.filter(r=>!r.done && r.date>=now).sort(order);
  const year = Number(month.slice(0,4)), mon = Number(month.slice(5,7))-1;
  const first = new Date(year,mon,1,12);
  const offset = (first.getDay()+6)%7;
  const cells = month ? Array.from({length:42},(_,i)=>new Date(year,mon,1-offset+i,12)) : [];
  const changeMonth = (n:number) => setMonth(dateKey(new Date(year,mon+n,1,12)).slice(0,7));
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form || !form.title.trim() || !validDate(form.date)) return;
    const value={...form,id:form.id||newId()};
    if (save(form.id ? rows.map(r=>r.id===form.id?value:r) : [...rows,value])) {
      setSelected(value.date); setMonth(value.date.slice(0,7)); setForm(null);
    }
  };
  const renderEvent = (r:Event) => <article key={r.id} className="rounded-2xl bg-muted/60 p-4 space-y-2 break-words">
    <div className="flex flex-wrap items-start justify-between gap-2">
      <h3 className="font-display text-xl text-primary">{r.title}</h3><span className="rounded-full bg-card px-3 py-1 text-xs">{r.done?"Realizada":r.date<now?"Pendiente anterior":"Pendiente"}</span>
    </div>
    <p className="text-sm text-muted-foreground">{pretty(r.date)}{r.time?" · "+r.time:""}{r.tramite?" · "+r.tramite:""}</p>
    {r.institution && <p className="text-sm">{r.institution}</p>}
    {r.notes && <p className="whitespace-pre-wrap text-sm">{r.notes}</p>}
    <div className="flex flex-wrap gap-2">
      <button type="button" className={button} disabled={!ready} onClick={()=>save(rows.map(x=>x.id===r.id?{...x,done:!x.done}:x))}><Check className="h-4 w-4"/>{r.done?"Marcar pendiente":"Realizada"}</button>
      <button type="button" className={button} onClick={()=>setForm({...r})}><Pencil className="h-4 w-4"/>Editar / reprogramar</button>
      <button type="button" className={button} disabled={!ready} onClick={()=>{if(window.confirm("¿Eliminar esta actividad?")) save(rows.filter(x=>x.id!==r.id));}}><Trash2 className="h-4 w-4"/>Eliminar</button>
    </div>
  </article>;
  return <section id="agenda" className="paper-card mt-6 scroll-mt-32 p-5 sm:p-8">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <h2 className="flex items-center gap-3 text-2xl font-semibold text-primary"><CalendarDays className="h-6 w-6 text-terracotta"/> Mi agenda</h2>
      <button type="button" className={primary} disabled={!ready} onClick={()=>setForm(blank(selected||today(),tramite))}><Plus className="h-4 w-4"/>Nueva actividad</button>
    </div>
    <p className="mt-2 text-sm text-muted-foreground">Organiza tus citas y próximos pasos. GAID no reserva citas ante instituciones. La información se guarda en este navegador.</p>
    {error && <p role="alert" className="mt-3 rounded-xl bg-accent p-3">{error}</p>}
    {form && <form className="mt-5 grid gap-3 rounded-2xl border p-4" onSubmit={submit}>
      <h3 className="text-xl text-primary">{form.id?"Editar actividad":"Nueva actividad"}</h3>
      <label className="space-y-1"><span>Actividad</span><input required maxLength={200} className={field} value={form.title} onChange={e=>setForm({...form,title:e.target.value})}/></label>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="min-w-0 space-y-1"><span>Fecha</span><input required type="date" className={field} value={form.date} onChange={e=>setForm({...form,date:e.target.value})}/></label>
        <label className="min-w-0 space-y-1"><span>Hora (opcional)</span><input type="time" className={field} value={form.time} onChange={e=>setForm({...form,time:e.target.value})}/></label>
      </div>
      <label className="space-y-1"><span>Trámite relacionado</span><select className={field} value={form.tramite} onChange={e=>setForm({...form,tramite:e.target.value})}><option value="">Sin trámite</option>{GUIDE.filter(m=>!["control","glosario","resumen","fuentes"].includes(m.id)).map(m=><option key={m.id}>{m.title}</option>)}</select></label>
      <label className="space-y-1"><span>Institución (opcional)</span><input className={field} maxLength={200} autoCorrect="off" autoCapitalize="none" spellCheck={false} placeholder="Escribe el nombre si lo conoces" value={form.institution} onChange={e=>setForm({...form,institution:e.target.value})}/></label>
      <label className="space-y-1"><span>Documentos que llevar o notas</span><textarea className={field} rows={3} maxLength={3000} value={form.notes} onChange={e=>setForm({...form,notes:e.target.value})}/></label>
      <div className="flex flex-wrap gap-2"><button className={primary} disabled={!ready}>Guardar actividad</button><button type="button" className={button} onClick={()=>setForm(null)}>Cancelar</button></div>
    </form>}
    {month && <div className="mt-6">
      <div className="flex items-center justify-between gap-1">
        <button type="button" className={button} aria-label="Mes anterior" onClick={()=>changeMonth(-1)}><ChevronLeft className="h-5 w-5"/></button>
        <h3 className="text-center text-xl capitalize text-primary">{first.toLocaleDateString("es-MX",{month:"long",year:"numeric"})}</h3>
        <button type="button" className={button} aria-label="Mes siguiente" onClick={()=>changeMonth(1)}><ChevronRight className="h-5 w-5"/></button>
      </div>
      <div className="mt-3 grid grid-cols-7 gap-1 text-center">
        {["L","M","X","J","V","S","D"].map(d=><span key={d} className="text-xs text-muted-foreground">{d}</span>)}
        {cells.map(d=>{const k=dateKey(d), count=visible.filter(r=>r.date===k && !r.done).length;return <button type="button" key={k} aria-label={pretty(k)+(count?", "+count+" pendientes":"")} aria-pressed={selected===k} onClick={()=>{setSelected(k);setMonth(k.slice(0,7));}} className={"relative min-h-11 rounded-lg border text-sm "+(selected===k?"bg-primary text-primary-foreground border-primary":k===now?"border-moss bg-card":d.getMonth()===mon?"bg-card border-border":"border-transparent text-muted-foreground")}><span>{d.getDate()}</span>{count>0&&<span className={"absolute bottom-1 left-1/2 h-1.5 w-1.5 -translate-x-1/2 rounded-full "+(selected===k?"bg-primary-foreground":"bg-terracotta")}/>}</button>})}
      </div>
      <button type="button" className={button+" mt-3"} onClick={()=>{const d=today();setSelected(d);setMonth(d.slice(0,7));}}>Hoy</button>
      <div className="mt-5 space-y-3"><h3 className="text-xl text-primary">{pretty(selected)}</h3>{visible.filter(r=>r.date===selected).sort(order).map(renderEvent)}{!visible.some(r=>r.date===selected)&&<p className="text-sm text-muted-foreground">Sin actividades en este día.</p>}</div>
    </div>}
    <div className="mt-6 space-y-3"><h3 className="text-xl text-primary">Próximas actividades</h3>{next.length?next.map(renderEvent):<p className="text-sm text-muted-foreground">No hay actividades próximas.</p>}</div>
    {late.length>0&&<div className="mt-6 space-y-3"><h3 className="text-xl text-primary">Pendientes de días anteriores</h3>{late.map(renderEvent)}</div>}
  </section>;
}
