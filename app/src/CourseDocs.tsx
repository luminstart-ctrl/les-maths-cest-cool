import { useMemo, useRef, useState } from 'react'
import {
  BookOpen, Camera, ChevronDown, FileText, Image as ImageIcon, Loader2, ShieldCheck, Sparkles, Trash2, Upload, X,
} from 'lucide-react'
import { chapters } from './data'
import { extractText, loadDocuments, persistDocuments, summarize, totalChars } from './documents'
import type { DocSource, SavedDocument } from './documents'

type Props = { onGoCourses: () => void; onDocumentAdded?: (source: DocSource) => void }

const sourceLabel: Record<DocSource, string> = {
  photo: 'Photo scannée',
  image: 'Image',
  pdf: 'PDF',
  odt: 'LibreOffice',
  docx: 'Word',
  texte: 'Texte',
}

function sourceIcon(source: DocSource) {
  if (source === 'photo' || source === 'image') return <ImageIcon size={20} />
  return <FileText size={20} />
}

export default function CourseDocs({ onGoCourses, onDocumentAdded }: Props) {
  const [docs, setDocs] = useState<SavedDocument[]>(loadDocuments)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [busy, setBusy] = useState<{ name: string; percent: number } | null>(null)
  const [error, setError] = useState('')
  const [dragging, setDragging] = useState(false)
  const cameraRef = useRef<HTMLInputElement | null>(null)
  const fileRef = useRef<HTMLInputElement | null>(null)

  const selected = useMemo(() => docs.find((d) => d.id === selectedId) ?? null, [docs, selectedId])
  const summary = useMemo(() => (selected ? summarize(selected.text) : null), [selected])

  async function handleFiles(list: FileList | File[]) {
    const files = Array.from(list)
    if (!files.length) return
    setError('')
    for (const file of files) {
      if (file.size > 25 * 1024 * 1024) {
        setError(`« ${file.name} » fait plus de 25 Mo : trop gros pour un téléphone.`)
        continue
      }
      setBusy({ name: file.name, percent: 0 })
      try {
        const { text, source } = await extractText(file, (percent) => setBusy({ name: file.name, percent }))
        if (text.trim().length < 30) {
          setError(`Je n’ai pas réussi à lire du texte dans « ${file.name} ». Essaie une photo plus nette.`)
          continue
        }
        const doc: SavedDocument = {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          title: file.name.replace(/\.[^.]+$/, '').slice(0, 70),
          source,
          text: text.trim(),
          createdAt: new Date().toISOString(),
          wordCount: text.trim().split(/\s+/).length,
        }
        if (totalChars(docs) + doc.text.length > 400_000) {
          setError('Trop de cours gardés sur cet appareil (limite de 400 000 caractères). Supprime-en quelques-uns.')
          continue
        }
        const next = [doc, ...docs]
        if (persistDocuments(next)) {
          setDocs(next)
          setSelectedId(doc.id)
          onDocumentAdded?.(doc.source)
        } else setError('Mémoire pleine sur cet appareil : impossible de garder ce cours.')
      } catch (e) {
        setError(`Lecture impossible pour « ${file.name} » : ${e instanceof Error ? e.message : 'erreur inconnue'}`)
      }
    }
    setBusy(null)
  }

  function remove(id: string) {
    const next = docs.filter((d) => d.id !== id)
    persistDocuments(next)
    setDocs(next)
    if (selectedId === id) setSelectedId(null)
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-black text-slate-900 sm:text-3xl"><BookOpen size={28} className="text-indigo-600" /> Mes cours</h1>
        <p className="mt-1 text-slate-500">Scanne une page papier ou glisse un PDF / LibreOffice : l’assistant IA lit le texte et te fait un résumé.</p>
      </div>

      <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
        <ShieldCheck size={18} />
        <span><strong>100 % sur ton téléphone.</strong> Les photos et les fichiers ne sont jamais envoyés sur un serveur. La reconnaissance et le résumé tournent dans le navigateur.</span>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <button onClick={() => cameraRef.current?.click()} disabled={!!busy} className="group rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-600 p-6 text-left text-white shadow-soft transition hover:-translate-y-0.5 disabled:opacity-50">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/20"><Camera size={22} /></span>
          <h2 className="mt-4 text-lg font-black">Scanner un cours papier</h2>
          <p className="mt-1 text-sm text-indigo-100">Ouvre l’appareil photo, cadre la page et je lis le texte en français.</p>
        </button>
        <button onClick={() => fileRef.current?.click()} disabled={!!busy} className="group rounded-2xl bg-white p-6 text-left shadow-sm ring-1 ring-slate-100 transition hover:-translate-y-0.5 disabled:opacity-50">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-sky-50 text-sky-600"><Upload size={22} /></span>
          <h2 className="mt-4 text-lg font-black text-slate-900">Importer un fichier</h2>
          <p className="mt-1 text-sm text-slate-500">PDF, images, .odt, .docx ou .txt. Tu peux aussi les glisser dans la zone ci-dessous.</p>
        </button>
      </div>

      <input ref={cameraRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={(e) => { if (e.target.files) void handleFiles(e.target.files); e.target.value = '' }} />
      <input ref={fileRef} type="file" multiple accept=".pdf,.odt,.docx,.txt,.md,image/*" className="hidden" onChange={(e) => { if (e.target.files) void handleFiles(e.target.files); e.target.value = '' }} />

      <div
        onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => { e.preventDefault(); setDragging(false); void handleFiles(e.dataTransfer.files) }}
        onClick={() => fileRef.current?.click()}
        className={`cursor-pointer rounded-2xl border-2 border-dashed p-6 text-center text-sm transition ${dragging ? 'border-indigo-500 bg-indigo-50 text-indigo-700' : 'border-slate-300 bg-white text-slate-500 hover:border-indigo-300'}`}
      >
        <Upload size={22} className="mx-auto mb-2" />
        Glisse tes fichiers ici (ou clique pour les choisir)
      </div>

      {busy && (
        <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-100">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-800"><Loader2 size={18} className="animate-spin text-indigo-600" /> Lecture de « {busy.name} »…</div>
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-indigo-500 transition-all" style={{ width: `${Math.max(5, busy.percent)}%` }} /></div>
          <p className="mt-2 text-xs text-slate-400">Première analyse : le moteur de lecture français se télécharge (~7 Mo) puis reste en cache.</p>
        </div>
      )}

      {error && <p className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm font-semibold text-rose-700">{error}</p>}

      {docs.length > 0 && (
        <div>
          <h2 className="mb-3 font-extrabold text-slate-900">Tes cours gardés <span className="text-sm font-medium text-slate-400">({docs.length})</span></h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {docs.map((doc) => (
              <div key={doc.id} className={`rounded-2xl bg-white p-4 shadow-sm ring-1 transition ${selectedId === doc.id ? 'ring-2 ring-indigo-400' : 'ring-slate-100'}`}>
                <div className="flex items-start gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">{sourceIcon(doc.source)}</span>
                  <button onClick={() => setSelectedId(selectedId === doc.id ? null : doc.id)} className="min-w-0 flex-1 text-left">
                    <div className="truncate font-extrabold text-slate-900">{doc.title}</div>
                    <div className="mt-1 text-xs text-slate-400">{sourceLabel[doc.source]} · {doc.wordCount} mots · {new Date(doc.createdAt).toLocaleDateString('fr-FR')}</div>
                  </button>
                  <button onClick={() => remove(doc.id)} title="Supprimer" className="rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600"><Trash2 size={16} /></button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {selected && summary && (
        <div className="space-y-4 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-100 sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-xs font-black text-amber-800"><Sparkles size={13} /> Assistant IA · résumé automatique</div>
              <p className="mt-2 text-xs text-slate-400">Résumé produit par un assistant IA qui tourne sur ton appareil : vérifie-le avec ton cours.</p>
              <h2 className="mt-3 text-xl font-black text-slate-900">{summary.title}</h2>
            </div>
            <button onClick={() => setSelectedId(null)} className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"><X size={18} /></button>
          </div>

          {summary.takeaways.length > 0 && (
            <section>
              <h3 className="font-extrabold text-slate-800">À retenir</h3>
              <ul className="mt-2 space-y-2">
                {summary.takeaways.map((line, i) => <li key={i} className="rounded-xl bg-indigo-50 p-3 text-sm leading-relaxed text-indigo-950">• {line}</li>)}
              </ul>
            </section>
          )}

          {summary.formulas.length > 0 && (
            <section>
              <h3 className="font-extrabold text-slate-800">Formules repérées</h3>
              <div className="mt-2 grid gap-2 sm:grid-cols-2">
                {summary.formulas.map((line, i) => <div key={i} className="rounded-xl bg-slate-900 p-3 font-mono text-xs leading-relaxed text-emerald-200">{line}</div>)}
              </div>
            </section>
          )}

          {summary.themes.length > 0 && (
            <section>
              <h3 className="font-extrabold text-slate-800">Thèmes repérés</h3>
              <div className="mt-2 flex flex-wrap gap-2">
                {summary.themes.map((theme) => <span key={theme} className="rounded-full bg-sky-50 px-3 py-1.5 text-xs font-bold text-sky-700">{theme}</span>)}
              </div>
              {summary.relatedChapters.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {chapters.filter((c) => summary.relatedChapters.includes(c.id)).map((c) => (
                    <span key={c.id} className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-600">{c.theme} · {c.title}</span>
                  ))}
                  <button onClick={onGoCourses} className="rounded-full bg-indigo-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-indigo-700">Voir les cours</button>
                </div>
              )}
            </section>
          )}

          <details className="rounded-2xl border border-slate-200">
            <summary className="flex cursor-pointer items-center gap-2 p-4 text-sm font-bold text-slate-700"><ChevronDown size={16} /> Texte complet ({summary.wordCount} mots)</summary>
            <pre className="max-h-96 overflow-auto whitespace-pre-wrap p-4 font-sans text-sm leading-relaxed text-slate-600">{selected.text}</pre>
          </details>
        </div>
      )}

      {docs.length === 0 && !busy && (
        <p className="rounded-2xl bg-white p-8 text-center text-sm text-slate-400 shadow-sm ring-1 ring-slate-100">Aucun cours pour l’instant. Scanne une page ou glisse un fichier pour commencer.</p>
      )}
    </div>
  )
}
