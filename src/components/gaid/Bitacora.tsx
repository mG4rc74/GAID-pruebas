import { Download, Plus, Trash2, Pencil } from "lucide-react";
import { useEffect, useState } from "react";

type Row = { fecha: string; tramite: string; institucion: string; contacto: string; folio: string; proximo: string; notas: string };
const KEY = "gaid-bitacora-v1";
const EMPTY: Row = { fecha: "", tramite: "", institucion: "", contacto: "", folio: "", proximo: "", notas: "" };
const FIELDS: [keyof Row, string][] = [
  ["fecha", "Fecha"], ["tramite", "Trámite"], ["institucion", "Institución"], ["contacto", "Contacto"],
  ["folio", "Folio"], ["proximo", "Próximo paso"], ["notas", "Notas"],
];
const field = "min-h-11 w-full min-w-0 rounded-xl border border-input bg-background px-3 py-2 text-base outline-none focus:ring-2 focus:ring-moss/50";
const valid = (v: unknown): v is Row => !!v && typeof v==="object" && FIELDS.every(([k])=>typeof (v as Row)[k]==="string");

export function Bitacora({ tramite = "" }: { tramite?: string }) {
  const [rows, setRows] = useState<Row[]>([]);
  const [form, setForm] = useState<Row>({...EMPTY,tramite});
  const [editing, setEditing] = useState<number | null>(null);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    try {
      const data:unknown=JSON.parse(localStorage.getItem(KEY) ?? "[]");
      if(!Array.isArray(data)||!data.every(valid)) throw new Error("invalid");
      setRows(data);setReady(true);
    } catch { setError("No se pudo leer la bitácora local. No se sobrescribirán los registros."); }
  }, []);
  const save = (r: Row[]) => {
    if(!ready) return false;
    try { localStorage.setItem(KEY, JSON.stringify(r));setRows(r);setError("");return true; }
    catch {setError("No se pudieron guardar los cambios.");return false;}
  };
  const visible = rows.map((r,i)=>({r,i})).filter(({r})=>!tramite||r.tramite===tramite);
  const reset=()=>{setEditing(null);setForm({...EMPTY,tramite});};
  const exportCsv = () => {
    const esc = (s: string) => {
      const safe=/^[\s\uFEFF]*[=+\-@]|^[\t\r\n]/.test(s)?"'"+s:s;
      return '"'+safe.replace(/"/g,'""')+'"';
    };
    const csv = [FIELDS.map((f) => f[1]), ...visible.map(({r}) => FIELDS.map((f) => r[f[0]]))].map((l) => l.map(esc).join(",")).join("\r\n");
    const a = document.createElement("a");
    const url=URL.createObjectURL(new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8" }));
    a.href = url; a.download = "GAID_bitacora.csv";document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
  };
  return (
    <section id="bitacora" className="paper-card mt-6 scroll-mt-32 p-5 sm:p-8">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-2xl font-semibold text-primary">Bitácora personal de trámites</h2>
        <button onClick={exportCsv} disabled={!visible.length} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-border px-4 py-2 text-sm font-medium hover:bg-muted disabled:opacity-40">
          <Download className="h-4 w-4" /> Exportar CSV
        </button>
      </div>
      <p className="mb-4 text-sm text-muted-foreground">Anota folios, respuestas y próximos pasos. No guardes contraseñas, NIP ni números completos de tarjetas.</p>
      {error&&<p role="alert" className="mb-4 rounded-xl bg-accent p-3">{error}</p>}
      <form onSubmit={(e) => {
        e.preventDefault(); if (!form.tramite.trim()) return;
        const next=editing===null?[form,...rows]:rows.map((r,i)=>i===editing?form:r);
        if(save(next)) reset();
      }} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {FIELDS.map(([k, label]) => (
          <label key={k} className={k === "notas" ? "sm:col-span-2" : "min-w-0"}>
            <span className="mb-1 block text-xs uppercase tracking-wider text-muted-foreground">{label}</span>
            {k==="notas"?<textarea rows={3} className={field} value={form[k]} maxLength={10000} onChange={e=>setForm({...form,[k]:e.target.value})}/>:<input type={k==="fecha"?"date":"text"} required={k==="tramite"} autoCorrect={k==="institucion"?"off":undefined} autoCapitalize={k==="institucion"?"none":undefined} spellCheck={k==="institucion"?false:undefined} value={form[k]} onChange={e=>setForm({...form,[k]:e.target.value})} className={field}/>}
          </label>
        ))}
        <div className="mt-auto flex flex-wrap gap-2">
          <button disabled={!ready} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-primary px-5 font-medium text-primary-foreground disabled:opacity-40"><Plus className="h-4 w-4" />{editing===null?"Agregar registro":"Guardar cambios"}</button>
          {editing!==null&&<button type="button" className="min-h-11 rounded-xl border px-4" onClick={reset}>Cancelar</button>}
        </div>
      </form>
      <div className="mt-6 space-y-3">
        {!visible.length && <p className="text-sm text-muted-foreground">Aún no hay registros. Se guardan solo en este navegador.</p>}
        {visible.map(({r,i}) => (
          <article key={i} className="rounded-2xl bg-muted/60 p-4 break-words space-y-2">
            <h3 className="font-display text-xl text-primary">{r.tramite}{r.institucion&&<span className="text-sm text-muted-foreground"> · {r.institucion}</span>}</h3>
            <p className="text-sm text-foreground/75">{[r.fecha,r.contacto&&"Contacto: "+r.contacto,r.folio&&"Folio: "+r.folio].filter(Boolean).join(" · ")}</p>
            {r.proximo&&<p className="text-sm"><strong>Próximo paso:</strong> {r.proximo}</p>}
            {r.notas&&<p className="whitespace-pre-wrap text-sm">{r.notas}</p>}
            <div className="flex flex-wrap gap-2">
              <button type="button" className="inline-flex min-h-11 items-center gap-2 rounded-full border px-4 text-sm" onClick={()=>{setForm({...r});setEditing(i);document.getElementById("bitacora")?.scrollIntoView({block:"start"});}}><Pencil className="h-4 w-4"/>Editar</button>
              <button type="button" disabled={!ready} className="inline-flex min-h-11 items-center gap-2 rounded-full border px-4 text-sm" onClick={()=>{if(window.confirm("¿Eliminar esta nota?")){if(save(rows.filter((_,j)=>j!==i)))reset();}}}><Trash2 className="h-4 w-4"/>Eliminar</button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
