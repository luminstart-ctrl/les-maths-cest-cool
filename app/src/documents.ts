import { chapters, themes } from './data'

export type DocSource = 'photo' | 'image' | 'pdf' | 'odt' | 'docx' | 'texte'

export type SavedDocument = {
  id: string
  title: string
  source: DocSource
  text: string
  createdAt: string
  wordCount: number
}

export type DocSummary = {
  title: string
  takeaways: string[]
  formulas: string[]
  themes: string[]
  relatedChapters: string[]
  wordCount: number
}

const STORAGE_KEY = 'mathlycee-documents-v1'
const MAX_TOTAL_CHARS = 400_000

export function loadDocuments(): SavedDocument[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? (JSON.parse(raw) as SavedDocument[]) : []
  } catch {
    return []
  }
}

export function persistDocuments(docs: SavedDocument[]): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(docs))
    return true
  } catch {
    return false
  }
}

export function totalChars(docs: SavedDocument[]) {
  return docs.reduce((sum, d) => sum + d.text.length, 0)
}

function normalize(value: string) {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
}

async function downscale(blob: Blob, max = 1600): Promise<Blob> {
  if (typeof createImageBitmap !== 'function') return blob
  try {
    const bitmap = await createImageBitmap(blob)
    const scale = Math.min(1, max / Math.max(bitmap.width, bitmap.height))
    const canvas = document.createElement('canvas')
    canvas.width = Math.max(1, Math.round(bitmap.width * scale))
    canvas.height = Math.max(1, Math.round(bitmap.height * scale))
    const ctx = canvas.getContext('2d')
    if (!ctx) return blob
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
    bitmap.close()
    return await new Promise((resolve) => canvas.toBlob((b) => resolve(b ?? blob), 'image/jpeg', 0.9))
  } catch {
    return blob
  }
}

type OcrWorker = {
  recognize: (input: unknown) => Promise<{ data: { text: string } }>
  terminate: () => Promise<unknown>
}

let workerPromise: Promise<OcrWorker> | null = null
let progressSink: ((percent: number) => void) | null = null

async function ocr(blob: Blob, onProgress: (percent: number) => void): Promise<string> {
  progressSink = onProgress
  if (!workerPromise) {
    const base = import.meta.env.BASE_URL
    workerPromise = (async () => {
      const { createWorker } = await import('tesseract.js')
      return createWorker('fra', 1, {
        langPath: `${base}tessdata`,
        workerPath: `${base}tessdata/worker.min.js`,
        corePath: `${base}tessdata`,
        gzip: true,
        logger: (m: { status?: string; progress?: number }) => {
          if (m.status === 'recognizing text' && m.progress !== undefined) progressSink?.(Math.round(m.progress * 100))
        },
      }) as unknown as OcrWorker
    })()
  }
  const worker = await workerPromise
  const image = await downscale(blob)
  const { data } = await worker.recognize(image)
  return data.text
}

async function extractPdf(file: File, onProgress: (percent: number) => void): Promise<string> {
  const pdfjs = await import('pdfjs-dist')
  pdfjs.GlobalWorkerOptions.workerSrc = `${import.meta.env.BASE_URL}pdf.worker.min.mjs`
  const pdf = await pdfjs.getDocument({ data: await file.arrayBuffer() }).promise
  const pages = Math.min(pdf.numPages, 30)
  const parts: string[] = []
  for (let i = 1; i <= pages; i++) {
    const page = await pdf.getPage(i)
    const content = await page.getTextContent()
    const lines: string[] = []
    let current = ''
    let currentY: number | null = null
    for (const item of content.items) {
      if (!('str' in item)) continue
      const y = item.transform?.[5]
      if (y !== undefined && currentY !== null && Math.abs(y - currentY) > 2) {
        if (current.trim()) lines.push(current.trim())
        current = ''
      }
      current += item.str
      currentY = y ?? currentY
    }
    if (current.trim()) lines.push(current.trim())
    const text = lines.join('\n')
    if (text.length > 20) parts.push(text)
    else {
      const viewport = page.getViewport({ scale: 1.4 })
      const canvas = document.createElement('canvas')
      canvas.width = Math.round(viewport.width)
      canvas.height = Math.round(viewport.height)
      const ctx = canvas.getContext('2d')
      if (ctx) {
        await page.render({ canvas, canvasContext: ctx, viewport }).promise
        const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.85))
        if (blob) parts.push(await ocr(blob, (p) => onProgress(Math.round(((i - 1) + p / 100) / pages * 100))))
      }
    }
    onProgress(Math.round(i / pages * 100))
  }
  return parts.join('\n\n')
}

async function extractOdt(file: File): Promise<string> {
  const JSZip = (await import('jszip')).default
  const zip = await JSZip.loadAsync(await file.arrayBuffer())
  const xml = await zip.file('content.xml')?.async('string') ?? ''
  const doc = new DOMParser().parseFromString(xml, 'application/xml')
  const ns = 'urn:oasis:names:tc:opendocument:xmlns:text:1.0'
  const nodes = Array.from(doc.getElementsByTagNameNS(ns, 'p')).concat(Array.from(doc.getElementsByTagNameNS(ns, 'h')))
  return nodes.map((n) => n.textContent ?? '').filter(Boolean).join('\n')
}

async function extractDocx(file: File): Promise<string> {
  const JSZip = (await import('jszip')).default
  const zip = await JSZip.loadAsync(await file.arrayBuffer())
  const xml = await zip.file('word/document.xml')?.async('string') ?? ''
  const doc = new DOMParser().parseFromString(xml, 'application/xml')
  const ns = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main'
  return Array.from(doc.getElementsByTagNameNS(ns, 'p'))
    .map((p) => Array.from(p.getElementsByTagNameNS(ns, 't')).map((t) => t.textContent ?? '').join(''))
    .filter(Boolean)
    .join('\n')
}

export async function extractText(file: File, onProgress: (percent: number) => void): Promise<{ text: string; source: DocSource }> {
  const name = file.name.toLowerCase()
  if (file.type.startsWith('image/')) return { text: await ocr(file, onProgress), source: 'photo' }
  if (name.endsWith('.pdf') || file.type === 'application/pdf') return { text: await extractPdf(file, onProgress), source: 'pdf' }
  if (name.endsWith('.odt')) return { text: await extractOdt(file), source: 'odt' }
  if (name.endsWith('.docx')) return { text: await extractDocx(file), source: 'docx' }
  onProgress(100)
  return { text: await file.text(), source: 'texte' }
}

const themeWords: Record<string, string[]> = {
  'Algèbre': ['algebre', 'polynome', 'factoris', 'racine', 'discriminant', 'equation'],
  'Fonctions': ['fonction', 'affine', 'variation', 'croissant', 'decroissant'],
  'Géométrie': ['geometri', 'vecteur', 'scalaire', 'distance', 'parabole'],
  'Probabilités': ['probabilit', 'evenement', 'esperance', 'la loi', 'binomial'],
  'Trigonométrie': ['trigonometr', 'cosinus', 'sinus', 'angle'],
  'Suites': ['suite', 'sequence', 'recurrence', 'arithmetique', 'geometrique'],
  'Dérivation': ['deriv', 'tangente', 'nombre derive'],
  'Limites': ['limite', 'converge', 'asymptot', 'infini'],
  'Continuité': ['continu', 'valeurs intermediaires', 'tvi'],
  'Intégration': ['integral', 'primitive', 'aire'],
  'Fonctions de référence': ['exponentiel', 'logarithm', 'ln(', 'exp('],
  'Arithmétique': ['arithmeti', 'modulo', 'pgcd', 'divisib', 'inversible'],
  'Nombres complexes': ['complexe', 'imaginaire', 'affixe', 'module'],
  'Algèbre linéaire': ['matrice', 'determinant', 'vecteur propre'],
  'Logique': ['implication', 'contrapose', 'demonstration', 'reciproque'],
  'Combinatoire': ['combin', 'permutation', 'binomial', 'denombrement'],
}

const scoreWords = ['important', 'a retenir', 'definition', 'theoreme', 'propriete', 'attention', 'essentiel', 'formule', 'exemple', 'reciproquement', 'conclusion', 'donc', 'ainsi']

export function summarize(text: string): DocSummary {
  const clean = text.replace(/\r/g, '').replace(/[ \t]+/g, ' ').trim()
  const lines = clean.split('\n').map((l) => l.trim()).filter(Boolean)
  const title = lines.find((l) => l.length > 3 && l.length < 90 && !/[.!?]$/.test(l))?.slice(0, 80) ?? lines[0]?.slice(0, 80) ?? 'Cours importé'

  const sentences = clean.replace(/\n+/g, ' ').split(/(?<=[.!?])\s+(?=[A-ZÀ-ÖØ-Þ0-9])/).map((s) => s.trim()).filter((s) => s.length > 25)
  const scored = sentences.map((sentence, index) => {
    const n = normalize(sentence)
    const score = scoreWords.reduce((acc, word) => acc + (n.includes(word) ? 3 : 0), 0)
      + (n.length > 45 && n.length < 200 ? 2 : 0)
      + (/[=∑∫√²³∈]/.test(sentence) ? 2 : 0)
      + (index < sentences.length / 3 ? 1 : 0)
    return { sentence, index, score }
  }).sort((a, b) => b.score - a.score)
  const takeaways = scored.slice(0, 5).sort((a, b) => a.index - b.index).map((x) => x.sentence)

  const formulas = lines.filter((l) => /[=≈≤≥∈⊂∑∫√²³→±×÷]/.test(l) && l.length < 180).slice(0, 8)

  const normalized = normalize(clean)
  const detected = themes.map((theme) => {
    const words = themeWords[theme] ?? [normalize(theme)]
    const count = words.reduce((sum, word) => {
      const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
      // Les mots courts (aire, loi, tvi…) ne doivent pas matcher au milieu d'un autre mot.
      const pattern = word.length <= 5 && !word.includes('(') ? `\\b${escaped}\\b` : escaped
      return sum + (normalized.match(new RegExp(pattern, 'g'))?.length ?? 0)
    }, 0)
    return { theme, count }
  }).filter((x) => x.count > 0).sort((a, b) => b.count - a.count).slice(0, 3).map((x) => x.theme)

  const relatedChapters = chapters.filter((c) => detected.includes(c.theme)).slice(0, 6).map((c) => c.id)

  return {
    title,
    takeaways,
    formulas,
    themes: detected,
    relatedChapters,
    wordCount: clean.split(/\s+/).filter(Boolean).length,
  }
}
