export type LevelId = 'seconde' | 'premiere' | 'terminale' | 'expertes'

export type Level = {
  id: LevelId
  name: string
  tagline: string
  icon: string
  color: string
  gradient: string
}

export type Exercise = {
  id: string
  question: string
  hint: string
  answer: string
  correction: string
  difficulty: 'facile' | 'moyen' | 'difficile'
}

export type Chapter = {
  id: string
  levelId: LevelId
  theme: string
  title: string
  intro: string
  course: { title: string; text: string; formula?: string }[]
  keyPoints: string[]
  exercises: Exercise[]
}

export type QuizQuestion = {
  id: string
  levelId: LevelId
  theme: string
  question: string
  choices: string[]
  correct: number
  explanation: string
}

export const levels: Level[] = [
  {
    id: 'seconde',
    name: 'Seconde',
    tagline: 'Les fondations',
    icon: '🌱',
    color: 'emerald',
    gradient: 'from-emerald-500 to-teal-500',
  },
  {
    id: 'premiere',
    name: 'Première Spé',
    tagline: 'L’analyse démarre',
    icon: '📐',
    color: 'sky',
    gradient: 'from-sky-500 to-blue-600',
  },
  {
    id: 'terminale',
    name: 'Terminale Spé',
    tagline: 'Le cœur du bac',
    icon: '🎯',
    color: 'violet',
    gradient: 'from-violet-500 to-indigo-600',
  },
  {
    id: 'expertes',
    name: 'Maths Expertes',
    tagline: 'Le niveau expert',
    icon: '🏆',
    color: 'amber',
    gradient: 'from-amber-500 to-orange-600',
  },
]

export const chapters: Chapter[] = [
  // ---------------------------- SECONDE ----------------------------
  {
    id: 's1',
    levelId: 'seconde',
    theme: 'Algèbre',
    title: 'Le second degré',
    intro: 'Reconnaître, factoriser et étudier un polynôme du second degré : le socle de toute l’analyse.',
    course: [
      {
        title: 'Forme canonique',
        text: 'Tout polynôme ax² + bx + c se réécrit en a(x − α)² + β. Le nombre α est l’abscisse du sommet de la parabole, β son ordonnée. Cette forme permet de lire directement les variations et l’extrémum.',
        formula: 'a(x − α)² + β avec α = −b/(2a) et β = f(α)',
      },
      {
        title: 'Discriminant et racines',
        text: 'Le discriminant Δ = b² − 4ac donne le nombre de racines réelles : Δ < 0 aucune, Δ = 0 une racine double, Δ > 0 deux racines distinctes. Les racines sont (−b ± √Δ)/(2a).',
        formula: 'Δ = b² − 4ac',
      },
      {
        title: 'Signe d’un polynôme',
        text: 'Le signe de a(x − x₁)(x − x₂) se lit sur un tableau de signes : entre les racines, le polynôme a le signe opposé à a ; en dehors, il a le signe de a.',
      },
    ],
    keyPoints: ['Δ = b² − 4ac', 'Racines = (−b ± √Δ)/(2a)', 'Le signe change à chaque racine simple'],
    exercises: [
      {
        id: 's1e1',
        question: 'Résous x² − 5x + 6 = 0, puis donne le signe du polynôme.',
        hint: 'Cherche deux nombres dont la somme vaut 5 et le produit 6.',
        answer: 'x = 2 ou x = 3',
        correction: 'On factorise : x² − 5x + 6 = (x − 2)(x − 3). Les racines sont 2 et 3. Comme a = 1 > 0, le polynôme est positif sur ]−∞;2[ ∪ ]3;+∞[ et négatif sur ]2;3[.',
        difficulty: 'facile',
      },
    ],
  },
  {
    id: 's2',
    levelId: 'seconde',
    theme: 'Fonctions',
    title: 'Fonctions affines et linéaires',
    intro: 'Lire, tracer et interpréter une droite : la première fonction que l’on maîtrise vraiment.',
    course: [
      {
        title: 'Définition',
        text: 'Une fonction affine est de la forme f(x) = ax + b. Si b = 0, elle est linéaire : sa représentation passe par l’origine. a est le coefficient directeur, b l’ordonnée à l’origine.',
        formula: 'f(x) = ax + b',
      },
      {
        title: 'Variations',
        text: 'Si a > 0, f est croissante sur ℝ ; si a < 0, f est décroissante ; si a = 0, f est constante. Le signe de a donne aussi le sens de la pente de la droite.',
      },
      {
        title: 'Équation et lecture graphique',
        text: 'Résoudre f(x) = k revient à lire l’abscisse du point de la droite d’ordonnée k. Les points remarquables sont (0, b) et (−b/a, 0) quand a ≠ 0.',
      },
    ],
    keyPoints: ['a = pente', 'b = ordonnée à l’origine', 'a > 0 ⇒ croissante'],
    exercises: [
      {
        id: 's2e1',
        question: 'Soit f(x) = −2x + 6. Donne le coefficient directeur, le point d’intersection avec l’axe des ordonnées et résous f(x) = 0.',
        hint: 'Compare avec la forme ax + b.',
        answer: 'a = −2, point (0 ; 6), racine x = 3',
        correction: 'a = −2 donc f est décroissante. f(0) = 6, donc la droite coupe l’axe des y en (0 ; 6). −2x + 6 = 0 donne x = 3 : la droite coupe l’axe des x en (3 ; 0).',
        difficulty: 'facile',
      },
    ],
  },
  {
    id: 's3',
    levelId: 'seconde',
    theme: 'Géométrie',
    title: 'Vecteurs et espace',
    intro: 'Se repérer dans l’espace avec les vecteurs, les droites et les plans.',
    course: [
      {
        title: 'Vecteurs',
        text: 'Un vecteur a une direction, un sens et une norme. Deux vecteurs sont égaux s’ils ont même direction, même sens et même norme. AB→ = B − A en coordonnées.',
        formula: 'AB→ = (x_B − x_A ; y_B − y_A ; z_B − z_A)',
      },
      {
        title: 'Colinéarité',
        text: 'Deux vecteurs u et v sont colinéaires s’il existe un réel k tel que v = k·u. Cela permet de montrer que deux droites sont parallèles ou confondues.',
      },
      {
        title: 'Droites et plans',
        text: 'Une droite passe par un point et a un vecteur directeur. Un plan passe par un point et a deux vecteurs directeurs non colinéaires. Une équation cartésienne du plan est ax + by + cz + d = 0.',
      },
    ],
    keyPoints: ['AB→ = B − A', 'v = k·u ⇒ colinéaires', 'Un plan : ax + by + cz + d = 0'],
    exercises: [
      {
        id: 's3e1',
        question: 'A(1 ; 2) et B(4 ; −2). Calcule le vecteur AB→ et sa norme.',
        hint: 'Soustrais les coordonnées de A de celles de B.',
        answer: 'AB→ = (3 ; −4), norme 5',
        correction: 'AB→ = (4−1 ; −2−2) = (3 ; −4). Sa norme est √(3² + (−4)²) = √25 = 5.',
        difficulty: 'facile',
      },
    ],
  },
  {
    id: 's4',
    levelId: 'seconde',
    theme: 'Probabilités',
    title: 'Probabilités et statistiques',
    intro: 'Compter, mesurer une chance et résumer une série de données.',
    course: [
      {
        title: 'Univers et événements',
        text: 'L’univers Ω est l’ensemble des résultats possibles. Un événement est une partie de Ω. Si tous les résultats sont équiprobables, P(A) = |A| / |Ω|.',
        formula: 'P(A) = nombre de cas favorables / nombre de cas possibles',
      },
      {
        title: 'Complémentaire et union',
        text: 'P(A complémentaire) = 1 − P(A). Si A et B sont incompatibles, P(A ∪ B) = P(A) + P(B). Sinon, P(A ∪ B) = P(A) + P(B) − P(A ∩ B).',
      },
      {
        title: 'Statistiques',
        text: 'La moyenne pondérée est Σ(nᵢxᵢ)/Σ(nᵢ). La médiane partage la série en deux moitiés. L’écart-type mesure la dispersion autour de la moyenne.',
      },
    ],
    keyPoints: ['P(A) = |A|/|Ω|', 'P(Aᶜ) = 1 − P(A)', 'Moyenne pondérée = Σ(nᵢxᵢ)/N'],
    exercises: [
      {
        id: 's4e1',
        question: 'On lance un dé équilibré. Quelle est la probabilité d’obtenir un nombre pair ?',
        hint: 'Combien de résultats pairs sur six ?',
        answer: '1/2',
        correction: 'Ω = {1 ; 2 ; 3 ; 4 ; 5 ; 6}, donc |Ω| = 6. Les résultats pairs sont {2 ; 4 ; 6}, donc |A| = 3. P(A) = 3/6 = 1/2.',
        difficulty: 'facile',
      },
    ],
  },
  {
    id: 's5',
    levelId: 'seconde',
    theme: 'Trigonométrie',
    title: 'Trigonométrie dans le triangle',
    intro: 'Cosinus, sinus et tangente : calculer des angles et des longueurs dans un triangle rectangle.',
    course: [
      {
        title: 'Définitions',
        text: 'Dans un triangle rectangle, cos(A) = côté adjacent / hypoténuse, sin(A) = côté opposé / hypoténuse, tan(A) = côté opposé / côté adjacent.',
      },
      {
        title: 'Identité remarquable',
        text: 'Pour tout angle x, cos²x + sin²x = 1. Elle sert à retrouver un cosinus connaissant le sinus, et inversement.',
        formula: 'cos²x + sin²x = 1',
      },
      {
        title: 'Angle et radians',
        text: 'Un angle se mesure en degrés ou en radians : 180° = π radians. Les valeurs usuelles (30°, 45°, 60°) ont des cosinus et sinus remarquables : √3/2, √2/2, 1/2.',
      },
    ],
    keyPoints: ['cos = adjacent/hypoténuse', 'sin = opposé/hypoténuse', 'cos² + sin² = 1'],
    exercises: [
      {
        id: 's5e1',
        question: 'Dans un triangle rectangle, l’hypoténuse mesure 10 et un angle aigu a pour cosinus 0,6. Quelle est la longueur du côté adjacent ?',
        hint: 'cos = adjacent / hypoténuse.',
        answer: '6',
        correction: 'cos(A) = adjacent/hypoténuse donc adjacent = cos(A) × hypoténuse = 0,6 × 10 = 6.',
        difficulty: 'facile',
      },
    ],
  },

  // ---------------------------- PREMIERE ----------------------------
  {
    id: 'p1',
    levelId: 'premiere',
    theme: 'Suites',
    title: 'Suites numériques',
    intro: 'Arithmétiques, géométriques, récurrentes : décrire une suite puis anticiper son comportement.',
    course: [
      {
        title: 'Suite arithmétique',
        text: 'Chaque terme s’obtient en ajoutant une raison r : uₙ₊₁ = uₙ + r. Le terme général est uₙ = u₀ + nr et la somme des n premiers termes est n(u₀ + uₙ₋₁)/2.',
        formula: 'uₙ = u₀ + nr',
      },
      {
        title: 'Suite géométrique',
        text: 'Chaque terme s’obtient en multipliant par une raison q : uₙ₊₁ = q·uₙ. Le terme général est uₙ = u₀·qⁿ et la somme est u₀(1 − qⁿ)/(1 − q) si q ≠ 1.',
        formula: 'uₙ = u₀ × qⁿ',
      },
      {
        title: 'Suite définie par récurrence',
        text: 'Pour montrer une propriété P(n) par récurrence : initialiser en n = 0, puis supposer P(n) et prouver P(n + 1). C’est le raisonnement central des suites.',
      },
    ],
    keyPoints: ['Arithmétique : uₙ = u₀ + nr', 'Géométrique : uₙ = u₀ qⁿ', 'Récurrence : initialisation + hérédité'],
    exercises: [
      {
        id: 'p1e1',
        question: 'Une suite géométrique vérifie u₀ = 3 et q = 2. Calcule u₅ et la somme u₀ + … + u₄.',
        hint: 'uₙ = u₀ × qⁿ.',
        answer: 'u₅ = 96, somme = 93',
        correction: 'u₅ = 3 × 2⁵ = 96. Somme des 5 premiers termes : 3 × (2⁵ − 1)/(2 − 1) = 3 × 31 = 93.',
        difficulty: 'moyen',
      },
    ],
  },
  {
    id: 'p2',
    levelId: 'premiere',
    theme: 'Dérivation',
    title: 'Nombre dérivé et tangente',
    intro: 'Mesurer une variation instantanée : le nombre dérivé et la tangente à une courbe.',
    course: [
      {
        title: 'Taux d’accroissement',
        text: 'Entre a et a+h, le taux d’accroissement est (f(a+h) − f(a))/h. Quand h tend vers 0, sa limite (si elle existe) est le nombre dérivé f′(a).',
        formula: 'f′(a) = lim (f(a+h) − f(a))/h',
      },
      {
        title: 'Interprétation géométrique',
        text: 'f′(a) est le coefficient directeur de la tangente à la courbe au point d’abscisse a. L’équation de la tangente est y = f′(a)(x − a) + f(a).',
      },
      {
        title: 'Dérivées usuelles',
        text: '(xⁿ)′ = n·xⁿ⁻¹, (sin x)′ = cos x, (cos x)′ = −sin x, (eˣ)′ = eˣ, (ln x)′ = 1/x. La dérivée d’une somme est la somme des dérivées.',
      },
    ],
    keyPoints: ['f′(a) = pente de la tangente', 'Tangente : y = f′(a)(x − a) + f(a)', '(xⁿ)′ = n xⁿ⁻¹'],
    exercises: [
      {
        id: 'p2e1',
        question: 'Soit f(x) = x². Calcule f′(3) et donne l’équation de la tangente en x = 3.',
        hint: 'La dérivée de x² est 2x.',
        answer: 'f′(3) = 6, tangente y = 6x − 9',
        correction: 'f′(x) = 2x donc f′(3) = 6. Comme f(3) = 9, la tangente est y = 6(x − 3) + 9 = 6x − 9.',
        difficulty: 'moyen',
      },
    ],
  },
  {
    id: 'p3',
    levelId: 'premiere',
    theme: 'Dérivation',
    title: 'Dérivation et variations',
    intro: 'Utiliser le signe de la dérivée pour dresser un tableau de variations et déterminer les extrema.',
    course: [
      {
        title: 'Théorème des variations',
        text: 'Si f′ > 0 sur un intervalle, f est croissante ; si f′ < 0, f est décroissante. Un extremum local apparaît là où la dérivée change de signe.',
      },
      {
        title: 'Règles de dérivation',
        text: '(uv)′ = u′v + uv′, (u/v)′ = (u′v − uv′)/v², (u∘v)′ = u′(v)·v′. Ces trois règles couvrent l’essentiel des exercices.',
      },
      {
        title: 'Méthode',
        text: 'Calculer f′, l’étudier (signe, racines), dresser le tableau de variations, puis conclure sur les extrema et le nombre de solutions d’une équation f(x) = k.',
      },
    ],
    keyPoints: ['f′ > 0 ⇒ f croissante', '(uv)′ = u′v + uv′', 'Extremum = changement de signe de f′'],
    exercises: [
      {
        id: 'p3e1',
        question: 'Soit f(x) = x³ − 3x. Étudie ses variations.',
        hint: 'f′(x) = 3x² − 3 = 3(x−1)(x+1).',
        answer: 'Croissante sur ]−∞;−1[ et ]1;+∞[, décroissante sur ]−1;1[',
        correction: 'f′(x) = 3(x−1)(x+1) est positive en dehors de [−1;1] et négative entre −1 et 1. Donc f croît, décroît puis croît : maximum local en −1 (f(−1)=2) et minimum local en 1 (f(1)=−2).',
        difficulty: 'moyen',
      },
    ],
  },
  {
    id: 'p4',
    levelId: 'premiere',
    theme: 'Géométrie',
    title: 'Produit scalaire',
    intro: 'Un outil unique pour les angles, l’orthogonalité et les distances dans l’espace.',
    course: [
      {
        title: 'Définition',
        text: 'u·v = ‖u‖ ‖v‖ cos(θ), où θ est l’angle entre les vecteurs. En coordonnées : u·v = x₁x₂ + y₁y₂ + z₁z₂.',
        formula: 'u·v = ‖u‖ ‖v‖ cos θ',
      },
      {
        title: 'Orthogonalité',
        text: 'Deux vecteurs non nuls sont orthogonaux si et seulement si leur produit scalaire est nul. C’est le critère fondamental pour les perpendiculaires.',
      },
      {
        title: 'Applications',
        text: 'cos θ = (u·v)/(‖u‖‖v‖). La norme se calcule par ‖u‖² = u·u. Une droite est perpendiculaire à un plan si son vecteur directeur est colinéaire au vecteur normal du plan.',
      },
    ],
    keyPoints: ['u·v = ‖u‖‖v‖cos θ', 'u·v = 0 ⇒ orthogonaux', '‖u‖² = u·u'],
    exercises: [
      {
        id: 'p4e1',
        question: 'u = (1 ; 2) et v = (−2 ; 1). Calcule leur produit scalaire et conclus.',
        hint: 'Additionne les produits des coordonnées.',
        answer: 'u·v = 0, les vecteurs sont orthogonaux',
        correction: 'u·v = 1×(−2) + 2×1 = 0. Les deux vecteurs sont non nuls donc ils sont orthogonaux.',
        difficulty: 'facile',
      },
    ],
  },
  {
    id: 'p5',
    levelId: 'premiere',
    theme: 'Probabilités',
    title: 'Probabilités conditionnelles',
    intro: 'Réviser une probabilité quand une information nouvelle arrive : conditionnement et indépendance.',
    course: [
      {
        title: 'Probabilité conditionnelle',
        text: 'P(A | B) = P(A ∩ B) / P(B), avec P(B) > 0. On lit « probabilité de A sachant B ». Le dénominateur devient le nouvel univers.',
        formula: 'P(A | B) = P(A ∩ B)/P(B)',
      },
      {
        title: 'Indépendance',
        text: 'A et B sont indépendants si P(A ∩ B) = P(A)×P(B), ce qui équivaut à P(A | B) = P(A). Attention à ne pas confondre indépendance et incompatibilité.',
      },
      {
        title: 'Arbre pondéré',
        text: 'Un arbre pondéré organise les étapes successives : on multiplie les probabilités le long d’une branche et on additionne les branches menant au même événement.',
      },
    ],
    keyPoints: ['P(A|B) = P(A∩B)/P(B)', 'Indépendance : P(A∩B) = P(A)P(B)', 'Arbre : produit puis somme'],
    exercises: [
      {
        id: 'p5e1',
        question: 'Dans une classe, 60 % des élèves sont des filles et 20 % des filles portent des lunettes. Quelle est la probabilité qu’une élève choisie au hasard soit une fille avec lunettes ?',
        hint: 'P(F) = 0,6 et P(L|F) = 0,2.',
        answer: '0,12',
        correction: 'P(F ∩ L) = P(F) × P(L | F) = 0,6 × 0,2 = 0,12, soit 12 %.',
        difficulty: 'moyen',
      },
    ],
  },

  // ---------------------------- TERMINALE ----------------------------
  {
    id: 't1',
    levelId: 'terminale',
    theme: 'Limites',
    title: 'Limites de suites et de fonctions',
    intro: 'Comprendre le comportement « à l’infini » et maîtriser les formes indéterminées.',
    course: [
      {
        title: 'Limites usuelles',
        text: 'xⁿ → +∞ si n > 0, 1/x → 0 en +∞, eˣ → +∞, ln x → +∞, mais e^(−x) → 0. Une suite géométrique u₀qⁿ converge vers 0 si |q| < 1.',
      },
      {
        title: 'Opérations sur les limites',
        text: 'Somme, produit et quotient se composent avec les limites, sauf pour les formes indéterminées ∞−∞, ∞/∞, 0/0, 0×∞. Il faut alors factoriser ou utiliser un théorème de comparaison.',
      },
      {
        title: 'Théorème des gendarmes',
        text: 'Si f ≤ g ≤ h avec f et h qui tendent vers la même limite L, alors g tend vers L. C’est l’outil roi pour les suites récurrentes.',
      },
    ],
    keyPoints: ['|q| < 1 ⇒ u₀qⁿ → 0', '∞/∞ : factoriser le terme dominant', 'Gendarmes : encadrer pour conclure'],
    exercises: [
      {
        id: 't1e1',
        question: 'Calcule la limite de (3x² + 2x + 1)/(x² − 5) quand x tend vers +∞.',
        hint: 'Factorise x² au numérateur et au dénominateur.',
        answer: '3',
        correction: 'On divise par x² : (3 + 2/x + 1/x²)/(1 − 5/x²) → (3 + 0 + 0)/(1 − 0) = 3.',
        difficulty: 'moyen',
      },
    ],
  },
  {
    id: 't2',
    levelId: 'terminale',
    theme: 'Continuité',
    title: 'Continuité et théorème des valeurs intermédiaires',
    intro: 'Justifier l’existence d’une solution sans forcément la calculer.',
    course: [
      {
        title: 'Continuité',
        text: 'f est continue en a si lim f(x) = f(a). Une fonction dérivable est continue. Les sommes, produits, quotients (dénominateur non nul) et composées de fonctions continues sont continues.',
      },
      {
        title: 'Théorème des valeurs intermédiaires (TVI)',
        text: 'Si f est continue sur [a ; b] et si k est entre f(a) et f(b), alors il existe c dans [a ; b] tel que f(c) = k. Si f est strictement monotone, c est unique.',
      },
      {
        title: 'Méthode type bac',
        text: 'Vérifier la continuité, calculer les valeurs aux bornes, appliquer le TVI, puis utiliser la monotonie pour l’unicité. Cette chaîne rapporte tous les points.',
      },
    ],
    keyPoints: ['Dérivable ⇒ continue', 'TVI : f(a) ≤ k ≤ f(b) ⇒ solution', 'Monotonie ⇒ unicité'],
    exercises: [
      {
        id: 't2e1',
        question: 'f est continue sur [0 ; 3], f(0) = −1 et f(3) = 5. Que peut-on dire de l’équation f(x) = 2 ?',
        hint: '2 est bien entre −1 et 5.',
        answer: 'Elle admet au moins une solution dans [0 ; 3]',
        correction: 'Par le TVI, comme 2 ∈ [−1 ; 5], il existe c ∈ [0 ; 3] tel que f(c) = 2. Sans information de monotonie, on ne peut pas affirmer l’unicité.',
        difficulty: 'facile',
      },
    ],
  },
  {
    id: 't3',
    levelId: 'terminale',
    theme: 'Dérivation',
    title: 'Dérivée seconde et convexité',
    intro: 'Lire la courbure d’une fonction et repérer les points d’inflexion.',
    course: [
      {
        title: 'Dérivée seconde',
        text: 'La dérivée seconde f″ est la dérivée de f′. Son signe donne les variations de la pente, donc la courbure de la courbe.',
      },
      {
        title: 'Convexité',
        text: 'Si f″ ≥ 0 sur un intervalle, f est convexe (la courbe est au-dessus de ses tangentes) ; si f″ ≤ 0, f est concave. Un point d’inflexion est un point où la convexité change.',
        formula: 'f″ > 0 ⇒ convexe ; f″ < 0 ⇒ concave',
      },
      {
        title: 'Intérêt pratique',
        text: 'La convexité donne des encadrements (inégalité de convexité) et aide à tracer la courbe. Elle intervient aussi dans les inégalités classiques comme eˣ ≥ x + 1.',
      },
    ],
    keyPoints: ['f″ > 0 ⇒ convexe', 'f″ < 0 ⇒ concave', 'Changement de signe de f″ ⇒ inflexion'],
    exercises: [
      {
        id: 't3e1',
        question: 'Soit f(x) = x³. Calcule f″ et donne la convexité.',
        hint: 'f′(x) = 3x².',
        answer: 'f″(x) = 6x : concave sur ]−∞;0[, convexe sur ]0;+∞[',
        correction: 'f′(x) = 3x² puis f″(x) = 6x. f″ < 0 pour x < 0 (concave) et f″ > 0 pour x > 0 (convexe). Le point (0;0) est un point d’inflexion.',
        difficulty: 'moyen',
      },
    ],
  },
  {
    id: 't4',
    levelId: 'terminale',
    theme: 'Intégration',
    title: 'Primitives et intégrales',
    intro: 'Calculer des aires et relier intégrale et primitive.',
    course: [
      {
        title: 'Primitive',
        text: 'Une primitive F de f vérifie F′ = f. Les primitives diffèrent par une constante. Tableau usuel : primitive de xⁿ est xⁿ⁺¹/(n+1), de 1/x est ln|x|, de eˣ est eˣ.',
      },
      {
        title: 'Intégrale définie',
        text: '∫ₐᵇ f(x)dx = F(b) − F(a), où F est une primitive de f. Si f ≥ 0 sur [a ; b], cette intégrale est l’aire sous la courbe.',
        formula: '∫ₐᵇ f = F(b) − F(a)',
      },
      {
        title: 'Propriétés utiles',
        text: '∫ₐᵇ f + ∫ᵇᶜ f = ∫ₐᶜ f, ∫ₐᵇ (f+g) = ∫ₐᵇ f + ∫ₐᵇ g, et une intégration par parties : ∫u′v = uv − ∫uv′.',
      },
    ],
    keyPoints: ['F′ = f', '∫ₐᵇ f = F(b) − F(a)', 'Aire = intégrale si f ≥ 0'],
    exercises: [
      {
        id: 't4e1',
        question: 'Calcule ∫₀² (2x + 1) dx.',
        hint: 'Une primitive est x² + x.',
        answer: '6',
        correction: 'F(x) = x² + x. Alors ∫₀² (2x+1)dx = F(2) − F(0) = (4+2) − 0 = 6.',
        difficulty: 'facile',
      },
    ],
  },
  {
    id: 't5',
    levelId: 'terminale',
    theme: 'Fonctions de référence',
    title: 'Exponentielle et logarithme',
    intro: 'Les deux fonctions qui dominent le programme de Terminale.',
    course: [
      {
        title: 'Fonction exponentielle',
        text: 'exp est la fonction vérifiant exp′ = exp et exp(0) = 1. Elle est strictement croissante, positive, et exp(a+b) = exp(a)·exp(b).',
        formula: 'exp′ = exp',
      },
      {
        title: 'Logarithme népérien',
        text: 'ln est la réciproque de exp sur ]0 ; +∞[. ln′(x) = 1/x, ln(ab) = ln a + ln b, ln(aⁿ) = n ln a. ln est croissante et négative sur ]0;1[.',
      },
      {
        title: 'Équations et modèles',
        text: 'Pour résoudre e^(kx) = a, on prend ln : kx = ln a. Les modèles de croissance s’écrivent A(t) = A₀ e^(kt), avec k > 0 pour la croissance et k < 0 pour la décroissance.',
      },
    ],
    keyPoints: ['exp′ = exp', 'ln′(x) = 1/x', 'e^(kx) = a ⇔ kx = ln a'],
    exercises: [
      {
        id: 't5e1',
        question: 'Résous e^(2x) = 9.',
        hint: 'Prends le logarithme des deux membres.',
        answer: 'x = ln(9)/2 = ln(3)',
        correction: 'e^(2x) = 9 ⇔ 2x = ln 9 ⇔ x = ln 9 / 2. Comme ln 9 = 2 ln 3, x = ln 3.',
        difficulty: 'moyen',
      },
    ],
  },
  {
    id: 't6',
    levelId: 'terminale',
    theme: 'Probabilités',
    title: 'Loi binomiale et espérance',
    intro: 'Modéliser des répétitions indépendantes d’une même expérience.',
    course: [
      {
        title: 'Épreuve de Bernoulli',
        text: 'Une épreuve a deux issues : succès (probabilité p) et échec (probabilité 1−p). On la répète n fois de façon indépendante : c’est un schéma de Bernoulli.',
      },
      {
        title: 'Loi binomiale',
        text: 'X = nombre de succès suit B(n ; p) et P(X = k) = C(n,k) pᵏ (1−p)ⁿ⁻ᵏ. Le coefficient binomial C(n,k) compte les façons de choisir k succès parmi n.',
        formula: 'P(X = k) = C(n,k) pᵏ (1−p)ⁿ⁻ᵏ',
      },
      {
        title: 'Espérance',
        text: 'E(X) = Σ xᵢ P(X = xᵢ). Pour une loi binomiale, E(X) = np. L’espérance est la valeur moyenne attendue sur un grand nombre de répétitions.',
      },
    ],
    keyPoints: ['X ~ B(n;p)', 'P(X=k) = C(n,k)pᵏ(1−p)ⁿ⁻ᵏ', 'E(X) = np'],
    exercises: [
      {
        id: 't6e1',
        question: 'On lance 10 fois une pièce équilibrée. Quelle est la probabilité d’obtenir exactement 3 piles ?',
        hint: 'n = 10, p = 0,5, k = 3.',
        answer: '120/1024 ≈ 0,117',
        correction: 'P(X=3) = C(10,3) × 0,5³ × 0,5⁷ = 120 × 0,5¹⁰ = 120/1024 ≈ 0,117, soit environ 11,7 %.',
        difficulty: 'moyen',
      },
    ],
  },

  // ---------------------------- EXPERTES ----------------------------
  {
    id: 'e1',
    levelId: 'expertes',
    theme: 'Arithmétique',
    title: 'Arithmétique modulaire',
    intro: 'PGCD, congruence et inversion modulo n : le cœur des maths expertes.',
    course: [
      {
        title: 'Division euclidienne et PGCD',
        text: 'Pour a et b entiers, a = bq + r avec 0 ≤ r < b. L’algorithme d’Euclide calcule le PGCD en répétant des divisions jusqu’à un reste nul.',
      },
      {
        title: 'Congruence',
        text: 'a ≡ b [n] signifie que n divise a − b, donc que a et b ont le même reste modulo n. Les congruences s’additionnent et se multiplient comme des égalités.',
        formula: 'a ≡ b [n] ⇔ n | (a − b)',
      },
      {
        title: 'Inversible modulo n',
        text: 'a est inversible modulo n si et seulement si PGCD(a, n) = 1. L’inverse se trouve avec l’algorithme d’Euclide étendu : on écrit 1 = au + nv, alors u est l’inverse de a modulo n.',
      },
    ],
    keyPoints: ['a ≡ b [n] ⇔ n divise a−b', 'Inversible ⇔ PGCD(a,n) = 1', 'Euclide étendu donne l’inverse'],
    exercises: [
      {
        id: 'e1e1',
        question: 'Calcule le PGCD de 252 et 90, puis résous 7x ≡ 1 [26].',
        hint: 'Euclide : 252 = 2×90 + 72, puis 90 = 1×72 + 18.',
        answer: 'PGCD = 18 ; x ≡ 15 [26]',
        correction: '252 = 2×90+72, 90 = 1×72+18, 72 = 4×18 : PGCD = 18. Pour 7x ≡ 1 [26] : 26 = 3×7+5, 7 = 1×5+2, 5 = 2×2+1, donc 1 = 5−2×2 = 5−2(7−5) = 3×5−2×7 = 3(26−3×7)−2×7 = 3×26−11×7. Ainsi −11×7 ≡ 1 [26], donc x ≡ −11 ≡ 15 [26].',
        difficulty: 'difficile',
      },
    ],
  },
  {
    id: 'e2',
    levelId: 'expertes',
    theme: 'Nombres complexes',
    title: 'Nombres complexes',
    intro: 'Algébrique, trigonométrique, exponentielle : trois formes pour un même nombre.',
    course: [
      {
        title: 'Forme algébrique',
        text: 'z = a + ib avec i² = −1. Le conjugué est z̄ = a − ib, le module |z| = √(a²+b²), et z·z̄ = |z|². L’argument est un angle θ tel que z = |z|(cos θ + i sin θ).',
      },
      {
        title: 'Forme trigonométrique et exponentielle',
        text: 'z = r(cos θ + i sin θ) = r·e^(iθ). Le produit des modules et la somme des arguments : z₁z₂ = r₁r₂·e^(i(θ₁+θ₂)).',
        formula: 'z = r·e^(iθ)',
      },
      {
        title: 'Racines de l’unité',
        text: 'Les solutions de zⁿ = 1 sont e^(2ikπ/n) pour k = 0,…,n−1. Ce sont les sommets d’un polygone régulier inscrit dans le cercle unité.',
      },
    ],
    keyPoints: ['i² = −1', 'z·z̄ = |z|²', 'z = r e^(iθ)'],
    exercises: [
      {
        id: 'e2e1',
        question: 'Calcule le module de z = 3 + 4i et donne sa forme exponentielle.',
        hint: '|z| = √(a² + b²).',
        answer: '|z| = 5, z = 5e^(i·arctan(4/3))',
        correction: '|z| = √(3² + 4²) = 5. L’argument θ vérifie cos θ = 3/5 et sin θ = 4/5, donc θ = arctan(4/3) ≈ 0,927 rad. Ainsi z = 5·e^(iθ).',
        difficulty: 'moyen',
      },
    ],
  },
  {
    id: 'e3',
    levelId: 'expertes',
    theme: 'Algèbre linéaire',
    title: 'Matrices',
    intro: 'Calcul matriciel, déterminant et systèmes linéaires.',
    course: [
      {
        title: 'Opérations',
        text: 'L’addition se fait terme à terme. Le produit AB est défini si le nombre de colonnes de A égale le nombre de lignes de B ; le terme (i,j) est la somme des produits de la ligne i de A par la colonne j de B.',
      },
      {
        title: 'Déterminant',
        text: 'Pour une matrice 2×2 [[a,b],[c,d]], det = ad − bc. La matrice est inversible si et seulement si son déterminant est non nul. Alors l’inverse est (1/det)[[d,−b],[−c,a]].',
        formula: 'det = ad − bc',
      },
      {
        title: 'Systèmes',
        text: 'Un système AX = B avec A inversible a pour solution unique X = A⁻¹B. Sinon, on étudie les rangs pour déterminer le nombre de solutions.',
      },
    ],
    keyPoints: ['(AB)ᵢⱼ = somme des aᵢₖbₖⱼ', 'det = ad − bc', 'A inversible ⇔ det ≠ 0'],
    exercises: [
      {
        id: 'e3e1',
        question: 'Soit A = [[2 ; 1],[1 ; 3]]. Calcule son déterminant et son inverse.',
        hint: 'det = 2×3 − 1×1.',
        answer: 'det = 5, A⁻¹ = (1/5)[[3 ; −1],[−1 ; 2]]',
        correction: 'det(A) = 2×3 − 1×1 = 5 ≠ 0, donc A est inversible. A⁻¹ = (1/5)[[3 ; −1],[−1 ; 2]]. Vérification : A·A⁻¹ = I.',
        difficulty: 'moyen',
      },
    ],
  },
  {
    id: 'e4',
    levelId: 'expertes',
    theme: 'Logique',
    title: 'Logique et démonstration',
    intro: 'Écrire une démonstration correcte : implications, contraposée et quantificateurs.',
    course: [
      {
        title: 'Implication',
        text: '« A ⇒ B » signifie que dès que A est vraie, B est vraie. Sa contraposée « non B ⇒ non A » est équivalente. Sa réciproque « B ⇒ A » ne l’est pas en général.',
      },
      {
        title: 'Équivalence',
        text: '« A ⇔ B » signifie A ⇒ B et B ⇒ A. Pour prouver une équivalence, on prouve les deux implications séparément.',
      },
      {
        title: 'Quantificateurs',
        text: '∀ signifie « pour tout », ∃ « il existe ». Pour réfuter « ∀x, P(x) », il suffit d’un contre-exemple. Pour réfuter « ∃x, P(x) », il faut montrer que P est fausse partout.',
      },
    ],
    keyPoints: ['A ⇒ B ⇔ (non B ⇒ non A)', 'A ⇔ B = deux implications', 'Un contre-exemple suffit pour réfuter ∀'],
    exercises: [
      {
        id: 'e4e1',
        question: 'Donne la contraposée de : « Si un entier est divisible par 6, alors il est divisible par 3. »',
        hint: 'Inverse et échange les deux propositions.',
        answer: 'Si un entier n’est pas divisible par 3, alors il n’est pas divisible par 6.',
        correction: 'La contraposée de A ⇒ B est non B ⇒ non A. Elle est équivalente à l’implication de départ, donc elle est vraie ici.',
        difficulty: 'facile',
      },
    ],
  },
  {
    id: 'e5',
    levelId: 'expertes',
    theme: 'Suites',
    title: 'Récurrences linéaires',
    intro: 'Suites récurrentes d’ordre 2 et équation caractéristique.',
    course: [
      {
        title: 'Ordre 2',
        text: 'Une suite vérifie uₙ₊₂ = a·uₙ₊₁ + b·uₙ. Sa nature dépend des racines de l’équation caractéristique r² = ar + b.',
      },
      {
        title: 'Deux racines distinctes',
        text: 'Si r₁ ≠ r₂, alors uₙ = αr₁ⁿ + βr₂ⁿ. Les constantes α et β se déterminent avec u₀ et u₁.',
        formula: 'uₙ = αr₁ⁿ + βr₂ⁿ',
      },
      {
        title: 'Racine double',
        text: 'Si l’équation a une racine double r, alors uₙ = (α + βn)rⁿ. La limite dépend de |r| : elle est nulle si |r| < 1.',
      },
    ],
    keyPoints: ['r² − ar − b = 0', 'Racines distinctes : αr₁ⁿ + βr₂ⁿ', 'Racine double : (α+βn)rⁿ'],
    exercises: [
      {
        id: 'e5e1',
        question: 'u₀ = 0, u₁ = 1 et uₙ₊₂ = 3uₙ₊₁ − 2uₙ. Donne uₙ.',
        hint: 'Caractéristique : r² − 3r + 2 = 0, racines 1 et 2.',
        answer: 'uₙ = 2ⁿ − 1',
        correction: 'uₙ = α·1ⁿ + β·2ⁿ. u₀ = 0 donne α+β = 0 ; u₁ = 1 donne α+2β = 1, donc β = 1 et α = −1. Ainsi uₙ = 2ⁿ − 1.',
        difficulty: 'difficile',
      },
    ],
  },
  {
    id: 'e6',
    levelId: 'expertes',
    theme: 'Combinatoire',
    title: 'Dénombrement',
    intro: 'Compter proprement : permutations, combinaisons et coefficients binomiaux.',
    course: [
      {
        title: 'Principes',
        text: 'Principe additif : si les cas sont disjoints, on additionne. Principe multiplicatif : si les étapes sont successives et indépendantes, on multiplie.',
      },
      {
        title: 'Arrangements et combinaisons',
        text: 'A(n,k) = n!/(n−k)! compte les arrangements ordonnés. C(n,k) = n!/(k!(n−k)!) compte les sous-ensembles sans ordre.',
        formula: 'C(n,k) = n! / (k!(n−k)!)',
      },
      {
        title: 'Binôme de Newton',
        text: '(a+b)ⁿ = Σ C(n,k) aᵏbⁿ⁻ᵏ. Les coefficients se lisent dans le triangle de Pascal, où chaque case est la somme des deux cases au-dessus.',
      },
    ],
    keyPoints: ['A(n,k) = n!/(n−k)!', 'C(n,k) = n!/(k!(n−k)!)', '(a+b)ⁿ = Σ C(n,k)aᵏbⁿ⁻ᵏ'],
    exercises: [
      {
        id: 'e6e1',
        question: 'Combien de façons de choisir 3 élèves parmi 12 ?',
        hint: 'L’ordre ne compte pas : combinaison.',
        answer: '220',
        correction: 'C(12,3) = 12!/(3!×9!) = (12×11×10)/(3×2×1) = 220.',
        difficulty: 'facile',
      },
    ],
  },
]

export const quizQuestions: QuizQuestion[] = [
  { id:'q1', levelId:'seconde', theme:'Algèbre', question:'Quel est le discriminant de x² − 4x + 4 ?', choices:['0','4','16','−4'], correct:0, explanation:'Δ = (−4)² − 4×1×4 = 16 − 16 = 0 : la racine est double.' },
  { id:'q2', levelId:'seconde', theme:'Fonctions', question:'Une fonction f(x)=ax+b avec a<0 est…', choices:['croissante','décroissante','constante','impossible à dire'], correct:1, explanation:'Le signe de a donne le sens de variation : a < 0 ⇒ décroissante.' },
  { id:'q3', levelId:'seconde', theme:'Géométrie', question:'AB→ avec A(1;2) et B(4;6) vaut :', choices:['(3;4)','(−3;−4)','(5;8)','(3;8)'], correct:0, explanation:'AB→ = B − A = (4−1 ; 6−2) = (3 ; 4).' },
  { id:'q4', levelId:'seconde', theme:'Probabilités', question:'Sur un dé équilibré, P(obtenir un multiple de 3) =', choices:['1/6','1/3','1/2','2/3'], correct:1, explanation:'Les multiples de 3 sont 3 et 6 : 2 cas sur 6, donc 1/3.' },
  { id:'q5', levelId:'seconde', theme:'Trigonométrie', question:'Si cos(A)=0,8 et l’hypoténuse vaut 20, le côté adjacent mesure :', choices:['4','12','16','25'], correct:2, explanation:'adjacent = cos(A) × hypoténuse = 0,8 × 20 = 16.' },
  { id:'q6', levelId:'seconde', theme:'Algèbre', question:'Factorisation de x² − 9 :', choices:['(x−3)²','(x−3)(x+3)','(x+9)(x−1)','x(x−9)'], correct:1, explanation:'x² − 9 = x² − 3² = (x−3)(x+3).' },
  { id:'q7', levelId:'premiere', theme:'Suites', question:'Suite arithmétique u₀=2, r=3. u₅ =', choices:['15','17','18','20'], correct:1, explanation:'uₙ = u₀ + nr donc u₅ = 2 + 5×3 = 17.' },
  { id:'q8', levelId:'premiere', theme:'Dérivation', question:'La dérivée de f(x)=x³ est :', choices:['3x²','x²','3x','3x³'], correct:0, explanation:'(xⁿ)′ = n xⁿ⁻¹, donc (x³)′ = 3x².' },
  { id:'q9', levelId:'premiere', theme:'Dérivation', question:'Si f′(a)>0, alors f est… en a :', choices:['croissante','décroissante','constante','au maximum'], correct:0, explanation:'Une dérivée positive indique une fonction croissante.' },
  { id:'q10', levelId:'premiere', theme:'Géométrie', question:'u=(1;0), v=(0;1). Leur produit scalaire vaut :', choices:['1','−1','0','2'], correct:2, explanation:'u·v = 1×0 + 0×1 = 0 : les vecteurs sont orthogonaux.' },
  { id:'q11', levelId:'premiere', theme:'Probabilités', question:'Si P(A|B)=P(A), alors A et B sont :', choices:['incompatibles','indépendants','mutuellement exclusifs','égaux'], correct:1, explanation:'C’est exactement la définition de l’indépendance.' },
  { id:'q12', levelId:'premiere', theme:'Suites', question:'Suite géométrique u₀=2, q=3. u₄ =', choices:['18','24','162','54'], correct:2, explanation:'uₙ = u₀ × qⁿ, donc u₄ = 2 × 3⁴ = 2 × 81 = 162.' },
  { id:'q13', levelId:'terminale', theme:'Limites', question:'lim(x→∞) (2x²+x)/(x²+1) =', choices:['0','1','2','+∞'], correct:2, explanation:'On divise par x² : le terme dominant donne 2/1 = 2.' },
  { id:'q14', levelId:'terminale', theme:'Continuité', question:'Le TVI permet de :', choices:['calculer une dérivée','prouver l’existence d’une solution','montrer qu’une suite converge','inverser une matrice'], correct:1, explanation:'Le théorème des valeurs intermédiaires garantit l’existence d’une solution.' },
  { id:'q15', levelId:'terminale', theme:'Dérivation', question:'Si f″>0 sur un intervalle, f est :', choices:['concave','convexe','linéaire','constante'], correct:1, explanation:'Une dérivée seconde positive signifie une fonction convexe.' },
  { id:'q16', levelId:'terminale', theme:'Intégration', question:'∫₀¹ 2x dx =', choices:['1','2','1/2','0'], correct:0, explanation:'Primitive x², donc 1² − 0² = 1.' },
  { id:'q17', levelId:'terminale', theme:'Fonctions', question:'ln(e³) =', choices:['e³','3','1/3','0'], correct:1, explanation:'ln et exp sont réciproques : ln(e³) = 3.' },
  { id:'q18', levelId:'terminale', theme:'Probabilités', question:'Si X ~ B(20 ; 0,25), E(X) =', choices:['5','10','20','0,25'], correct:0, explanation:'E(X) = np = 20 × 0,25 = 5.' },
  { id:'q19', levelId:'expertes', theme:'Arithmétique', question:'3 est inversible modulo 7 car :', choices:['3<7','PGCD(3;7)=1','7 est premier','3×7=21'], correct:1, explanation:'a est inversible modulo n ⇔ PGCD(a,n)=1. Son inverse est 5.' },
  { id:'q20', levelId:'expertes', theme:'Nombres complexes', question:'|3+4i| =', choices:['5','7','12','25'], correct:0, explanation:'|z| = √(3²+4²) = √25 = 5.' },
  { id:'q21', levelId:'expertes', theme:'Matrices', question:'det([[1;2],[3;4]]) =', choices:['−2','2','10','−10'], correct:0, explanation:'det = 1×4 − 2×3 = −2.' },
  { id:'q22', levelId:'expertes', theme:'Logique', question:'La contraposée de « A ⇒ B » est :', choices:['B ⇒ A','non A ⇒ non B','non B ⇒ non A','A et B'], correct:2, explanation:'La contraposée est non B ⇒ non A, équivalente à l’implication initiale.' },
  { id:'q23', levelId:'expertes', theme:'Suites', question:'Pour uₙ₊₂ = 2uₙ₊₁ + 3uₙ, l’équation caractéristique est :', choices:['r²=2r+3','r²+2r=3','2r²=3r','r=2+3'], correct:0, explanation:'On remplace uₙ₊₂ par r², uₙ₊₁ par r et uₙ par 1.' },
  { id:'q24', levelId:'expertes', theme:'Combinatoire', question:'C(5;2) =', choices:['10','20','5','15'], correct:0, explanation:'C(5;2) = 5!/(2!×3!) = 10.' },
]

export const themes = Array.from(new Set(chapters.map((c) => c.theme))).sort()

// Test de positionnement : 2 questions par niveau, du plus facile au plus expert.
export const diagnosticQuestions: QuizQuestion[] = [
  {
    id: 'd1', levelId: 'seconde', theme: 'Algèbre',
    question: 'Résous x² − 5x + 6 = 0. Quelles sont les racines ?',
    choices: ['2 et 3', '−2 et −3', '1 et 6', '−1 et −6'], correct: 0,
    explanation: 'On factorise en (x − 2)(x − 3).',
  },
  {
    id: 'd2', levelId: 'seconde', theme: 'Fonctions',
    question: 'La fonction f(x) = −3x + 6 est…',
    choices: ['croissante', 'décroissante', 'constante', 'non définie'], correct: 1,
    explanation: 'Le coefficient directeur est négatif : la fonction décroît.',
  },
  {
    id: 'd3', levelId: 'premiere', theme: 'Dérivation',
    question: 'La dérivée de f(x) = x³ est…',
    choices: ['x²', '3x', '3x²', 'x⁴/4'], correct: 2,
    explanation: '(xⁿ)′ = n xⁿ⁻¹, donc (x³)′ = 3x².',
  },
  {
    id: 'd4', levelId: 'premiere', theme: 'Suites',
    question: 'Suite arithmétique : u₀ = 2 et r = 5. Combien vaut u₁₀ ?',
    choices: ['50', '52', '47', '55'], correct: 1,
    explanation: 'uₙ = u₀ + nr, donc u₁₀ = 2 + 10×5 = 52.',
  },
  {
    id: 'd5', levelId: 'terminale', theme: 'Intégration',
    question: 'Calcule ∫₀¹ 3x² dx.',
    choices: ['0', '3', '1/3', '1'], correct: 3,
    explanation: 'Une primitive de 3x² est x³, donc 1³ − 0³ = 1.',
  },
  {
    id: 'd6', levelId: 'terminale', theme: 'Probabilités',
    question: 'Si X suit une loi binomiale B(10 ; 0,4), combien vaut E(X) ?',
    choices: ['4', '10', '0,4', '6'], correct: 0,
    explanation: 'Pour une loi binomiale, E(X) = np = 10 × 0,4 = 4.',
  },
  {
    id: 'd7', levelId: 'expertes', theme: 'Arithmétique',
    question: 'Quel est l’inverse de 3 modulo 11 ?',
    choices: ['9', '5', '4', '8'], correct: 2,
    explanation: '3 × 4 = 12 ≡ 1 [11].',
  },
  {
    id: 'd8', levelId: 'expertes', theme: 'Matrices',
    question: 'Calcule le déterminant de [[2 ; 1] ; [1 ; 3]].',
    choices: ['7', '5', '−5', '1'], correct: 1,
    explanation: 'det = 2×3 − 1×1 = 5.',
  },
]

export function recommendedLevelFromScore(score: number) {
  if (score <= 2) return 'seconde' as const
  if (score <= 4) return 'premiere' as const
  if (score <= 6) return 'terminale' as const
  return 'expertes' as const
}
