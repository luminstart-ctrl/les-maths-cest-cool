/**
 * IDENTITÉ DE L'APPLICATION — à compléter avant la publication.
 *
 * Modifie UNIQUEMENT les valeurs entre guillemets ci-dessous.
 * Ne touche pas aux noms des clés (editorName, contactEmail, etc.).
 */
export const site = {
  // Nom affiché en haut de l'application.
  appName: 'Les maths c’est cool',

  // Sous-titre affiché sous le nom.
  tagline: 'Seconde → Maths Expertes',

  // Éditeur et responsable de publication.
  // L'adresse postale reste ici pour être communiquée à l'hébergeur,
  // mais n'est pas affichée dans les mentions légales publiques.
  editorName: 'Léo Ruiz',
  editorAddress: '3 rue Mozart, 29200 Brest, France',
  showEditorAddress: false,

  // Adresse publique de contact : le compte Google dédié à l'application.
  contactEmail: 'lesmathscestcool29@gmail.com',

  // Coordonnées complètes de l'hébergeur du site (LCEN, art. 1-1, I, 4°).
  hostName: 'Vercel Inc.',
  hostAddress: '440 N Barranca Ave #4133, Covina, CA 91723, États-Unis',
  hostPhone: '+1 559 288 7060',
  hostLegalUrl: 'https://vercel.com/legal',

  // Hébergeur des comptes, du classement et des duels, et sous-traitant de
  // stockage au sens de l'article 1-1, I, 5° de la LCEN.
  // Hors AWS Marketplace, le contractant est Supabase Pte. Ltd. (Singapour).
  dataHostName: 'Supabase Pte. Ltd.',
  dataHostAddress: '65 Chulia Street #38-02/03, OCBC Centre, Singapour 049513',
  dataHostEmail: 'legal@supabase.io',
  dataHostLegalUrl: 'https://supabase.com/legal',

  // Date affichée en bas des pages légales.
  lastUpdated: '29 novembre 2026',
} as const
