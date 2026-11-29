export type GeneratedExercise = {
  id: string
  kind: string
  theme: string
  question: string
  hint: string
  answer: string
  correction: string
}

const rand = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min
const sub = (n: number) => String(n).replace(/\d/g, (digit) => '₀₁₂₃₄₅₆₇₈₉'[Number(digit)])
const sup = (n: number) => String(n).replace(/\d/g, (digit) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(digit)])
const pgcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : pgcd(b, a % b))
const mod = (a: number, n: number) => ((a % n) + n) % n

function inverseMod(a: number, n: number): number {
  let [r, oldR] = [mod(a, n), n]
  let [s, oldS] = [1, 0]
  while (r !== 0) {
    const q = Math.floor(oldR / r)
    ;[oldR, r] = [r, oldR - q * r]
    ;[oldS, s] = [s, oldS - q * s]
  }
  return mod(oldS, n)
}

function derivee(): GeneratedExercise {
  const a = rand(1, 5)
  const b = rand(-4, 4)
  const c = rand(-5, 5)
  const answer = 3 * a + 2 * b + c
  return {
    id: `g${Date.now()}`,
    kind: 'derivee',
    theme: 'Dérivation',
    question: `Soit f(x) = ${a}x³ ${b >= 0 ? '+' : '−'} ${Math.abs(b)}x² ${c >= 0 ? '+' : '−'} ${Math.abs(c)}x. Calcule f′(1).`,
    hint: 'f′(x) = 3a x² + 2b x + c, puis remplace x par 1.',
    answer: String(answer),
    correction: `f′(x) = ${3 * a}x² ${2 * b >= 0 ? '+' : '−'} ${Math.abs(2 * b)}x ${c >= 0 ? '+' : '−'} ${Math.abs(c)}, donc f′(1) = ${3 * a} ${2 * b >= 0 ? '+' : '−'} ${Math.abs(2 * b)} ${c >= 0 ? '+' : '−'} ${Math.abs(c)} = ${answer}.`,
  }
}

function racines(): GeneratedExercise {
  const r1 = rand(-6, 6)
  let r2 = rand(-6, 6)
  if (r2 === r1) r2 = r1 + 1
  const s = r1 + r2
  const p = r1 * r2
  const answer = Math.max(r1, r2)
  return {
    id: `g${Date.now()}`,
    kind: 'racines',
    theme: 'Algèbre',
    question: `Résous x² ${s >= 0 ? '−' : '+'} ${Math.abs(s)}x ${p >= 0 ? '+' : '−'} ${Math.abs(p)} = 0. Quelle est la plus grande racine ?`,
    hint: 'Cherche deux entiers dont la somme et le produit apparaissent dans l’équation.',
    answer: String(answer),
    correction: `Le polynôme se factorise en (x − ${r1})(x − ${r2}). Les racines sont ${r1} et ${r2} ; la plus grande est ${answer}.`,
  }
}

function arithmetique(): GeneratedExercise {
  const u0 = rand(-5, 8)
  const r = rand(2, 7)
  const n = rand(4, 12)
  const answer = u0 + n * r
  return {
    id: `g${Date.now()}`,
    kind: 'arith',
    theme: 'Suites',
    question: `Une suite arithmétique vérifie u₀ = ${u0} et r = ${r}. Calcule u${sub(n)}.`,
    hint: 'uₙ = u₀ + n×r.',
    answer: String(answer),
    correction: `u${sub(n)} = u₀ + ${n}r = ${u0} + ${n}×${r} = ${answer}.`,
  }
}

function geometrique(): GeneratedExercise {
  const u0 = rand(1, 5)
  const q = rand(2, 4)
  const n = rand(3, 6)
  const answer = u0 * Math.pow(q, n)
  return {
    id: `g${Date.now()}`,
    kind: 'geom',
    theme: 'Suites',
    question: `Une suite géométrique vérifie u₀ = ${u0} et q = ${q}. Calcule u${sub(n)}.`,
    hint: 'uₙ = u₀ × qⁿ.',
    answer: String(answer),
    correction: `u${sub(n)} = u₀ × q${sup(n)} = ${u0} × ${q}${sup(n)} = ${answer}.`,
  }
}

function determinant(): GeneratedExercise {
  const a = rand(-5, 5)
  const b = rand(-5, 5)
  const c = rand(-5, 5)
  const d = rand(-5, 5)
  const answer = a * d - b * c
  return {
    id: `g${Date.now()}`,
    kind: 'det',
    theme: 'Matrices',
    question: `Calcule le déterminant de A = [[${a} ; ${b}] ; [${c} ; ${d}]].`,
    hint: 'det(A) = ad − bc.',
    answer: String(answer),
    correction: `det(A) = ${a}×${d} − ${b}×${c} = ${a * d} − ${b * c} = ${answer}.`,
  }
}

function modulo(): GeneratedExercise {
  const n = rand(7, 30)
  let a = rand(2, n - 2)
  while (pgcd(a, n) !== 1) a = rand(2, n - 2)
  const answer = inverseMod(a, n)
  return {
    id: `g${Date.now()}`,
    kind: 'modulo',
    theme: 'Arithmétique',
    question: `Trouve l’inverse de ${a} modulo ${n}, c’est-à-dire x tel que ${a}x ≡ 1 [${n}] (avec 0 ≤ x < ${n}).`,
    hint: 'Utilise l’algorithme d’Euclide étendu.',
    answer: String(answer),
    correction: `${a} × ${answer} = ${a * answer} = ${Math.floor((a * answer) / n)}×${n} + 1, donc ${a} × ${answer} ≡ 1 [${n}]. L’inverse est ${answer}.`,
  }
}

export const generatorKinds = [
  { id: 'derivee', label: 'Dérivée', icon: '📈' },
  { id: 'racines', label: 'Équation', icon: '🧮' },
  { id: 'arith', label: 'Suite arithmétique', icon: '➕' },
  { id: 'geom', label: 'Suite géométrique', icon: '✖️' },
  { id: 'det', label: 'Matrice', icon: '🔢' },
  { id: 'modulo', label: 'Modulo', icon: '🧩' },
]

export function generateExercise(kind: string): GeneratedExercise {
  switch (kind) {
    case 'racines': return racines()
    case 'arith': return arithmetique()
    case 'geom': return geometrique()
    case 'det': return determinant()
    case 'modulo': return modulo()
    default: return derivee()
  }
}
