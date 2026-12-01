// ─────────────────────────────────────────────────────────────
//  V2 « Prends ta place » : tout ce que Lola peut changer est ici.
//  Après une modification : npm run build
// ─────────────────────────────────────────────────────────────

export const CONFIG = {
  // Numéro WhatsApp, format international SANS « + » ni espaces.
  // ⚠️ Placeholder : remplace-le par le vrai numéro avant de publier.
  whatsappNumber: '33600000000',

  // Le mot-clé caché dans la vidéo. La visiteuse doit le taper en bas de
  // page pour confirmer son appel (majuscules et accents ignorés).
  keyword: 'BRAND',

  // La vidéo à regarder avant l'appel. Laisse `src` vide tant qu'elle n'est pas prête.
  //   type: 'youtube' → src = l'identifiant (ex. 'dQw4w9WgXcQ') ou le lien complet
  //   type: 'vimeo'   → src = l'identifiant numérique ou le lien complet
  //   type: 'file'    → src = 'assets/video.mp4' (fichier posé dans v2/assets/)
  // ratio : '16/9' pour une vidéo horizontale, '9/16' pour un format Reel.
  video: { type: 'youtube', src: '', ratio: '16/9', poster: '' },

  // Portrait de Lola (section « Mon histoire »). Ex. 'assets/lola.jpg'
  portrait: '',

  // Captures EN PLUS de celles déjà intégrées aux résultats (Valentine, Betty, la coachée).
  // Pose les images dans v2/assets/ puis liste-les ici :
  //   { src: 'assets/preuve-prenom.jpg', caption: 'Prénom · le résultat en une ligne' },
  // Tant que la liste est vide, le bloc « Encore plus de preuves » n'apparaît pas.
  proofs: [],

  // Chiffres d'autorité (affichés en haut de page).
  stats: [
    { value: 40, prefix: '+', suffix: '', label: 'coachs accompagnées' },
    { value: 10, prefix: '+', suffix: ' M', label: 'de vues sur YouTube et Instagram' },
    { value: 13000, prefix: '+', suffix: '', label: 'abonnés' },
  ],

  // Message pré-rempli envoyé à Lola quand le mot-clé est validé.
  whatsappMessage: ({ prenom, keyword }) =>
    [
      `Bonjour Lola, ${prenom ? `c'est ${prenom}.` : 'c’est moi.'}`,
      `J'ai regardé ta vidéo en entier. Le mot-clé : ${keyword}.`,
      `Je confirme notre appel.`,
    ].join('\n'),
};
