import { useState } from 'react'
import { FileText, LockKeyhole, Scale, ShieldCheck } from 'lucide-react'
import { site } from './site'

type Section = 'mentions' | 'confidentialite' | 'securite' | 'cgu'

const sections: { id: Section; label: string; icon: React.ReactNode }[] = [
  { id: 'mentions', label: 'Mentions légales', icon: <FileText size={16} /> },
  { id: 'confidentialite', label: 'Confidentialité', icon: <Scale size={16} /> },
  { id: 'securite', label: 'Sécurité', icon: <LockKeyhole size={16} /> },
  { id: 'cgu', label: 'Conditions d’utilisation', icon: <ShieldCheck size={16} /> },
]

function H2({ children }: { children: React.ReactNode }) {
  return <h2 className="mt-6 text-lg font-black text-slate-900 first:mt-0">{children}</h2>
}

function P({ children }: { children: React.ReactNode }) {
  return <p className="mt-2 text-sm leading-relaxed text-slate-600">{children}</p>
}

function Contact() {
  return (
    <div className="mt-6 rounded-2xl border border-indigo-200 bg-indigo-50 p-5 text-sm text-indigo-900">
      <strong>Contact :</strong> {site.contactEmail} — pour toute question, demande de suppression de compte ou signalement.
    </div>
  )
}

export default function Legal({ initial = 'mentions' }: { initial?: Section }) {
  const [section, setSection] = useState<Section>(initial)

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-black text-slate-900 sm:text-3xl">Informations légales</h1>
        <p className="mt-1 text-slate-500">Tout ce qu’il faut savoir avant de publier et d’utiliser {site.appName}.</p>
      </div>

      <div className="flex flex-wrap gap-2">
        {sections.map((s) => (
          <button key={s.id} onClick={() => setSection(s.id)} className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-bold transition ${section === s.id ? 'bg-slate-900 text-white' : 'bg-white text-slate-500 ring-1 ring-slate-200 hover:bg-slate-50'}`}>
            {s.icon}{s.label}
          </button>
        ))}
      </div>

      <article className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-100 sm:p-8">
        {section === 'mentions' && (
          <>
            <H2>Éditeur du site</H2>
            <P>
              {site.appName} est une application web pédagogique gratuite, éditée à titre non professionnel par {site.editorName}{site.showEditorAddress ? `, ${site.editorAddress}` : ''}. Contact : {site.contactEmail}.
            </P>
            <P>
              <strong>Directeur de la publication :</strong> {site.editorName}, la même personne que l’éditeur.
            </P>
            <P>
              L’application ne comporte ni publicité, ni lien d’affiliation, ni vente, ni abonnement payant. L’éditeur exerce donc son droit à l’anonymat prévu par l’article 1-1, II de la loi pour la confiance dans l’économie numérique (LCEN) : l’éditeur communique à l’hébergeur son identité et ses coordonnées personnelles complètes, que celui-ci détient et ne divulgue que sur réquisition de l’autorité judiciaire. Elles ne sont pas publiées sur cette page. Toute demande peut être adressée à {site.contactEmail}, qui est transmis à l’éditeur.
            </P>
            <H2>Hébergement du site</H2>
            <P>
              <strong>{site.hostName}</strong> — {site.hostAddress} — Téléphone : {site.hostPhone}. Informations légales complètes : <a className="text-indigo-600 underline" href={site.hostLegalUrl} target="_blank" rel="noreferrer">{site.hostLegalUrl}</a>.
            </P>
            <H2>Hébergement et stockage des données</H2>
            <P>
              Les comptes, le classement et les duels sont stockés chez <strong>{site.dataHostName}</strong> — {site.dataHostAddress} — Contact : {site.dataHostEmail}. Informations légales : <a className="text-indigo-600 underline" href={site.dataHostLegalUrl} target="_blank" rel="noreferrer">{site.dataHostLegalUrl}</a>. Ce sous-traitant de stockage est mentionné ici conformément à l’article 1-1, I, 5° de la LCEN. Aucune donnée n’est hébergée sur un serveur personnel.
            </P>
            <H2>Contenus et propriété intellectuelle</H2>
            <P>
              Tous les cours, exercices, énoncés de QCM et textes de l’application sont originaux et rédigés pour {site.appName}. Ils ne reproduisent pas de manuels scolaires. Les noms de chapitres et les notions mathématiques sont des éléments factuels, pas des œuvres protégées.
            </P>
            <P>
              L’utilisation de l’application est personnelle et gratuite. La revente ou la reproduction massive des contenus nécessite l’accord de l’éditeur.
            </P>
            <H2>Liens externes</H2>
            <P>
              Les liens vers des services tiers (Supabase, Vercel) sont fournis à titre informatif. L’éditeur n’est pas responsable du contenu de ces sites externes.
            </P>
            <H2>Modifications</H2>
            <P>Cette page peut être mise à jour. La date de la dernière version est indiquée en bas de page.</P>
            <Contact />
          </>
        )}

        {section === 'confidentialite' && (
          <>
            <H2>Qui traite tes données ?</H2>
            <P>
              L’éditeur de {site.appName} est responsable des traitements décrits ici. Les données techniques sont hébergées par Supabase et Vercel pour le compte de l’application.
            </P>
            <H2>Ce qui est collecté, et pourquoi</H2>
            <P>
              <strong>Compte (si tu en crées un) :</strong> adresse email, pseudo et mot de passe (stocké sous forme d’empreinte par Supabase Auth, jamais en clair). Le numéro de téléphone est facultatif, n’est jamais affiché et ne sert pas à se connecter. Ces données servent à t’identifier, synchroniser ta progression, t’afficher dans le classement et te joindre en cas de besoin.
            </P>
            <P>
              <strong>Progression :</strong> chapitres terminés, exercices validés, meilleurs scores de QCM, exercices générés et succès. Elle est sauvegardée dans ton navigateur et copiée dans Supabase uniquement si tu as un compte, pour la retrouver sur un autre appareil.
            </P>
            <P>
              <strong>Duels :</strong> code du salon, configuration choisie, pseudo et score des joueurs. Ces données sont nécessaires pour afficher la salle d’attente et le score en direct. Les salons restent lisibles par les utilisateurs connectés.
            </P>
            <P>
              <strong>Cours scannés ou importés :</strong> ils sont lus directement dans ton navigateur (reconnaissance de texte et résumé local). <strong>Ils ne sont pas envoyés à l’application ni à un service d’IA distant.</strong> Le résumé est produit par un assistant IA local, signalé « Assistant IA » dans l’application, et doit être vérifié avec ton cours. Le texte est conservé dans le stockage local de ton appareil, et toi seul peux le supprimer.
            </P>
            <H2>Cookies et traceurs</H2>
            <P>
              {site.appName} n’utilise aucun cookie publicitaire ni outil de mesure d’audience. Seuls les éléments techniques nécessaires au fonctionnement sont conservés (session de connexion Supabase, progression locale).
            </P>
            <H2>Durée de conservation</H2>
            <P>
              Les données de compte sont conservées tant que ton compte existe. Les salons de duel sont conservés jusqu’à leur suppression par l’hôte ou par expiration de la base. Les documents importés restent sur ton appareil jusqu’à ce que tu les supprimes.
            </P>
            <H2>Tes droits</H2>
            <P>
              Tu as un droit d’accès, de rectification, de suppression, de limitation, de portabilité et d’opposition. Pour modifier tes informations <strong>ou supprimer ton compte et tes données</strong>, va dans l’onglet <strong>Compte</strong> : la suppression est immédiate et définitive, avec un mot de confirmation pour éviter les erreurs. Si tu as besoin d’aide, écris à l’adresse ci-dessous.
            </P>
            <H2>Sécurité</H2>
            <P>Les mesures techniques sont détaillées dans l’onglet « Sécurité » de cette page.</P>
            <Contact />
          </>
        )}

        {section === 'securite' && (
          <>
            <H2>Transport chiffré</H2>
            <P>
              L’application est servie en <strong>HTTPS</strong>. Les échanges avec Supabase (connexion, classement, duels) sont chiffrés. La caméra n’est accessible que si tu cliques sur un bouton de scan et que tu autorises l’accès dans ton navigateur.
            </P>
            <H2>Clés et secrets</H2>
            <P>
              Seule la <strong>clé publique</strong> de Supabase est intégrée à l’application : elle est conçue pour être visible dans le navigateur. Aucune clé secrète, aucun token de service et aucune clé d’IA privée ne sont embarqués. Les règles RLS (Row Level Security) de Supabase limitent l’accès aux données : chacun ne peut modifier que sa propre ligne, et l’hôte d’un salon ne peut modifier que son salon.
            </P>
            <H2>Comptes et mots de passe</H2>
            <P>
              Les mots de passe sont gérés et hachés par Supabase Auth. L’inscription nécessite une confirmation par email. La connexion par SMS n’est pas activée ; le numéro de téléphone n’est qu’une information de contact facultative, stockée dans ton profil et jamais rendue publique.
            </P>
            <H2>Documents personnels</H2>
            <P>
              L’OCR français et l’assistant IA qui résume tes cours tournent dans le navigateur. Les fichiers ne quittent pas ton appareil et ne sont pas envoyés à un service externe. Tout contenu généré par l’assistant IA est identifié comme tel et peut contenir des erreurs : vérifie-le toujours. La limite de taille et le stockage local évitent d’encombrer ton téléphone.
            </P>
            <H2>Limites connues</H2>
            <P>
              Les duels sont une fonctionnalité entre amis : les scores sont calculés puis écrits par le navigateur de chaque joueur, sans système anti-triche côté serveur. Ne les utilise pas pour un concours officiel. {site.appName} n’est pas un service de stockage de documents : conserve une copie de tes cours originaux.
            </P>
            <P>
              En cas de compte compromis, change ton mot de passe depuis l’onglet Compte. Tu peux aussi supprimer ton compte toi-même depuis cet onglet, sans passer par l’éditeur.
            </P>
            <Contact />
          </>
        )}

        {section === 'cgu' && (
          <>
            <H2>Usage autorisé</H2>
            <P>
              {site.appName} est gratuit et destiné à un usage personnel d’apprentissage des mathématiques, à la maison ou en classe. Tu peux créer un compte, suivre les cours, t’entraîner, scanner tes propres cours et organiser des duels avec tes amis.
            </P>
            <H2>Ce qu’il faut éviter</H2>
            <P>
              Ne publie pas de contenu illicite ou insultant dans les pseudos, n’essaie pas de contourner les règles de sécurité, ne crée pas de salons pour perturber d’autres joueurs et n’utilise pas l’application pour tricher à un examen. Si tu vois un pseudo abusif, utilise le bouton « Signaler » : aucun compte n’est banni automatiquement, l’éditeur lit chaque signalement et décide lui-même.
            </P>
            <H2>Comptes</H2>
            <P>
              Tu es responsable de la confidentialité de ton mot de passe. L’éditeur peut suspendre un compte en cas d’abus, après avoir lu le signalement : aucun système automatique ne décide à sa place. Tu peux supprimer ton compte toi-même à tout moment depuis l’onglet Compte.
            </P>
            <H2>Pas de garantie de résultats</H2>
            <P>
              Les contenus sont pédagogiques et informatifs. L’éditeur ne garantit pas de résultat scolaire et ne remplace pas un professeur ni un support officiel.
            </P>
            <H2>Évolutions</H2>
            <P>
              L’application peut évoluer : des fonctionnalités peuvent être ajoutées, modifiées ou retirées. Les présentes conditions peuvent être mises à jour ; la date de la dernière version est indiquée en bas de page.
            </P>
            <Contact />
          </>
        )}
      </article>

      <p className="text-center text-xs text-slate-400">Dernière mise à jour : {site.lastUpdated}.</p>
    </div>
  )
}
