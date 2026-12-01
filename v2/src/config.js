// ─────────────────────────────────────────────────────────────
//  V2 « Prends ta place » : tout ce que Lola peut changer est ici.
//  Après une modification : npm run build
// ─────────────────────────────────────────────────────────────

export const CONFIG = {
  // Numéro WhatsApp, format international SANS « + » ni espaces.
  // ⚠️ Placeholder : remplace-le par le vrai numéro avant de publier.
  whatsappNumber: '33600000000',

  // Le mot-clé caché dans la vidéo. La visiteuse doit le taper en bas de
  // page pour pouvoir te l'envoyer (majuscules et accents ignorés).
  keyword: 'BRAND',

  // LA VIDÉO. Deux façons de la mettre :
  //   1. Déposer le fichier, nommé exactement « video.mp4 », dans le dossier assets/
  //      à côté de la page (v2/assets/ ici, ou assets/ chez ton hébergeur). Rien d'autre à faire.
  //   2. Ou coller un lien dans `src` : YouTube (même non répertoriée), Vimeo ou Google Drive
  //      (partage « tous les utilisateurs disposant du lien »).
  // ratio : '16/9' pour une vidéo horizontale, '9/16' pour un format Reel.
  video: { src: '', ratio: '16/9', poster: '' },

  // Mon histoire, avant / après. Pose les photos dans v2/assets/ puis indique leur nom ici.
  // Tant qu'une photo manque, la page affiche un emplacement « à venir ».
  story: {
    before: '', // toi avant : seule dans ta chambre      ex. 'assets/avant.jpg'
    child: '', //  toi petite (petit polaroïd sur la photo avant)  ex. 'assets/petite.jpg'
    after: '', //  toi aujourd'hui : en voyage, libre      ex. 'assets/aujourdhui.jpg'
  },

  // Captures EN PLUS de celles déjà intégrées aux résultats (Valentine, Betty, la coachée).
  // Pose les images dans v2/assets/ puis liste-les ici :
  //   { src: 'assets/preuve-prenom.jpg', caption: 'Prénom · le résultat en une ligne' },
  // Tant que la liste est vide, le bloc « Encore plus de preuves » n'apparaît pas.
  proofs: [],

  // Preuve sociale, affichée juste sous le titre.
  stats: [
    { value: 40, prefix: '+', suffix: '', label: 'coachs accompagnées' },
    { value: 10, prefix: '+', suffix: ' M', label: 'de vues sur YouTube et Instagram' },
    { value: 13000, prefix: '+', suffix: '', label: 'abonnés' },
  ],

  // Message pré-rempli envoyé à Lola quand le mot-clé est validé.
  whatsappMessage: ({ prenom, keyword }) =>
    [
      `Bonjour Lola${prenom ? `, c'est ${prenom}` : ''} !`,
      `J'ai regardé ta vidéo jusqu'au bout. Le mot-clé : ${keyword}.`,
    ].join('\n'),
};
