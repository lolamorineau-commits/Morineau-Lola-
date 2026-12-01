// ─────────────────────────────────────────────────────────────
//  Réglages de la page — tout ce que Lola peut changer est ici.
// ─────────────────────────────────────────────────────────────

export const CONFIG = {
  // Numéro WhatsApp de Lola, format international SANS « + » ni espaces.
  // ⚠️ Placeholder : remplace-le par le vrai numéro avant de publier.
  whatsappNumber: '33600000000',

  // Pseudo affiché sur les faux écrans Instagram / TikTok / YouTube.
  handle: 'ta.marque',
  channelName: 'Ta Marque',

  // Message pré-rempli envoyé à Lola (placeholder, modifiable librement).
  // `a` contient les réponses du quiz.
  whatsappMessage: (a) =>
    [
      `Hello Lola ! ${a.prenom ? `C'est ${a.prenom}, ` : ''}je viens de traverser l'écran sur ton site 😄`,
      '',
      `• Mon activité : ${a.stage}`,
      `• Ce que je génère aujourd'hui : ${a.revenue} / mois`,
      `• Mon plus gros blocage : ${a.block}`,
      `• Urgence : ${a.urgency}`,
      `• Motivation : ${a.motivation}/10`,
      '',
      `Je veux réserver mon premier appel avec toi !`,
    ].join('\n'),
};

export const PALETTE = {
  night: 0x0b0612,
  plum: 0x1c0b2b,
  rose: 0xff2e88,
  peach: 0xff9a6b,
  lilac: 0xa98bff,
  gold: 0xffd27a,
  cream: 0xfff3ea,
  mint: 0x5cffc8,
};
