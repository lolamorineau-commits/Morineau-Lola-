// Inline SVG icons. Platform glyphs are drawn as recognisable renditions for the simulated screens.
const NOTE = 'M15 2h3.2c.3 2.4 2 4.1 4.3 4.3v3.2c-1.6 0-3.1-.5-4.3-1.3v6.6a6.3 6.3 0 1 1-5.4-6.2v3.3a3.1 3.1 0 1 0 2.2 3z';
const s = (d, extra = '') =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${extra}>${d}</svg>`;
const f = (d) => `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${d}</svg>`;

export const ICON = {
  instagram: `<svg viewBox="0 0 24 24" aria-hidden="true"><defs><radialGradient id="ig-grad" cx="28%" cy="108%" r="140%"><stop offset="0" stop-color="#ffdd55"/><stop offset=".12" stop-color="#ffdd55"/><stop offset=".45" stop-color="#ff543e"/><stop offset=".65" stop-color="#c837ab"/><stop offset="1" stop-color="#5b4ee9"/></radialGradient></defs><rect x="1.5" y="1.5" width="21" height="21" rx="6" fill="url(#ig-grad)"/><rect x="5.4" y="5.4" width="13.2" height="13.2" rx="4.1" fill="none" stroke="#fff" stroke-width="1.9"/><circle cx="12" cy="12" r="3.15" fill="none" stroke="#fff" stroke-width="1.9"/><circle cx="16.25" cy="7.75" r="1.05" fill="#fff"/></svg>`,
  tiktok: `<svg viewBox="0 0 24 24" aria-hidden="true"><rect width="24" height="24" rx="6" fill="#010101"/><g transform="translate(2.6 2.4) scale(.8) translate(-2 0)"><path d="${NOTE}" fill="#25F4EE" transform="translate(-.9 -.7)"/><path d="${NOTE}" fill="#FE2C55" transform="translate(.9 .7)"/><path d="${NOTE}" fill="#fff"/></g></svg>`,
  tiktokNote: `<svg viewBox="0 0 24 24" aria-hidden="true"><g transform="translate(-1.6 .6) scale(.95)"><path d="${NOTE}" fill="#25F4EE" transform="translate(-.8 -.6)"/><path d="${NOTE}" fill="#FE2C55" transform="translate(.8 .6)"/><path d="${NOTE}" fill="#fff"/></g></svg>`,
  youtube: `<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="1" y="4.6" width="22" height="14.8" rx="4.4" fill="#FF0033"/><path d="M9.9 8.6v6.8l5.9-3.4z" fill="#fff"/></svg>`,
  whatsapp: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.2a9.8 9.8 0 0 0-8.4 14.8L2.3 21.7l4.8-1.3A9.8 9.8 0 1 0 12 2.2z" fill="currentColor"/><path d="M9.1 7.3c-.2-.5-.5-.5-.7-.5h-.6c-.2 0-.6.1-.9.4-.3.3-1.2 1.1-1.2 2.8s1.2 3.2 1.4 3.4c.2.2 2.3 3.6 5.6 4.9 2.8 1.1 3.3.9 3.9.8.6-.1 1.9-.8 2.2-1.5.3-.8.3-1.4.2-1.5-.1-.1-.3-.2-.6-.4l-2-1c-.3-.1-.5-.1-.7.1l-.9 1.1c-.2.2-.3.2-.6.1-.3-.1-1.2-.5-2.3-1.4-.9-.8-1.4-1.7-1.6-2-.2-.3 0-.4.1-.6l.5-.5c.1-.2.2-.3.3-.5.1-.2 0-.4 0-.5z" fill="var(--wa-ink, #25D366)"/></svg>`,
  verified: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.8l2.4 1.8 3-.2.9 2.8 2.5 1.7-.9 2.9.9 2.9-2.5 1.7-.9 2.8-3-.2L12 22.2l-2.4-1.8-3 .2-.9-2.8-2.5-1.7.9-2.9-.9-2.9 2.5-1.7.9-2.8 3 .2z" fill="#3897f0"/><path d="M8.2 12.3l2.5 2.5 5-5.2" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  heart: s('<path d="M12 20.3s-7.6-4.6-9.3-9.2C1.4 7.7 3.6 4.4 7 4.4c2 0 3.3 1 5 3 1.7-2 3-3 5-3 3.4 0 5.6 3.3 4.3 6.7-1.7 4.6-9.3 9.2-9.3 9.2z"/>'),
  heartFill: f('<path d="M12 20.3s-7.6-4.6-9.3-9.2C1.4 7.7 3.6 4.4 7 4.4c2 0 3.3 1 5 3 1.7-2 3-3 5-3 3.4 0 5.6 3.3 4.3 6.7-1.7 4.6-9.3 9.2-9.3 9.2z"/>'),
  comment: s('<path d="M20.7 11.6a8.6 8.6 0 0 1-12.6 7.6L3.2 20.6l1.5-4.6a8.6 8.6 0 1 1 16-4.4z"/>'),
  commentFill: f('<path d="M12 3C6.5 3 2.2 6.6 2.2 11.1c0 2.6 1.4 4.9 3.6 6.4L5 21l4-2.1c1 .2 2 .3 3 .3 5.5 0 9.8-3.6 9.8-8.1S17.5 3 12 3z"/><circle cx="7.6" cy="11.2" r="1.3" fill="#111"/><circle cx="12" cy="11.2" r="1.3" fill="#111"/><circle cx="16.4" cy="11.2" r="1.3" fill="#111"/>'),
  send: s('<path d="M21.5 3.2L10.1 11M21.5 3.2l-6.6 17.6-4.8-9.8-7.6-4.6z"/>'),
  bookmark: f('<path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4.6L5 21V4a1 1 0 0 1 1-1z"/>'),
  share: f('<path d="M13.6 4.3l8 7.2-8 7.2v-4.2c-5.3 0-8.6 1.5-11.2 5.2 1-5.4 4.2-10 11.2-11.1z"/>'),
  more: f('<circle cx="5" cy="12" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="19" cy="12" r="1.8"/>'),
  camera: s('<path d="M3 8.6A2.6 2.6 0 0 1 5.6 6h1.8L9 4h6l1.6 2h1.8A2.6 2.6 0 0 1 21 8.6v8.8a2.6 2.6 0 0 1-2.6 2.6H5.6A2.6 2.6 0 0 1 3 17.4z"/><circle cx="12" cy="12.6" r="3.6"/>'),
  search: s('<circle cx="11" cy="11" r="6.5"/><path d="M20.5 20.5L16 16"/>'),
  music: s('<path d="M9 18V5.5l11-2V16"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/>'),
  thumbUp: s('<path d="M7 10.5V20H3.5v-9.5zM7 10.5l4-7.2c1.7 0 2.7 1.3 2.3 3l-.8 3.2h6.2a2 2 0 0 1 2 2.4l-1.3 6.4A2.6 2.6 0 0 1 16.8 20H7"/>'),
  thumbDown: s('<path d="M17 13.5V4h3.5v9.5zM17 13.5l-4 7.2c-1.7 0-2.7-1.3-2.3-3l.8-3.2H5.3a2 2 0 0 1-2-2.4l1.3-6.4A2.6 2.6 0 0 1 7.2 4H17"/>'),
  bell: s('<path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 2h-15zM10 20.5a2 2 0 0 0 4 0"/>'),
  home: f('<path d="M12 3.2l9 7.6V21h-6.2v-6.2H9.2V21H3V10.8z"/>'),
  users: s('<circle cx="9" cy="8.5" r="3.5"/><path d="M2.5 20c.6-3.6 3.2-5.6 6.5-5.6s5.9 2 6.5 5.6"/><circle cx="17" cy="9.5" r="2.6"/><path d="M17.5 14.6c2.2.3 3.7 2 4 4.4"/>'),
  inbox: s('<path d="M4 5h16v11H4zM4 16l5 4h6l5-4"/>'),
  user: s('<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4.2 4.2-6.5 8-6.5s7 2.3 8 6.5"/>'),
  cast: s('<path d="M3 8V6.5A1.5 1.5 0 0 1 4.5 5h15A1.5 1.5 0 0 1 21 6.5v11a1.5 1.5 0 0 1-1.5 1.5H14"/><path d="M3 12a7 7 0 0 1 7 7M3 15.5A3.5 3.5 0 0 1 6.5 19"/>'),
  plus: s('<path d="M12 5v14M5 12h14"/>', 'stroke-width="2.6"'),
  arrowUp: s('<path d="M12 19V5M5.5 11.5L12 5l6.5 6.5"/>', 'stroke-width="2.6"'),
  check: s('<path d="M5 12.5l4.5 4.5L19 7.5"/>', 'stroke-width="2.6"'),
  close: s('<path d="M6 6l12 12M18 6L6 18"/>', 'stroke-width="2.2"'),
  upload: s('<path d="M12 16V4M6.5 9.5L12 4l5.5 5.5M4 15v3.5A2.5 2.5 0 0 0 6.5 21h11a2.5 2.5 0 0 0 2.5-2.5V15"/>', 'stroke-width="2.2"'),
  sparkle: f('<path d="M12 2c.6 4.6 2.4 7.4 7.5 8-5.1.6-6.9 3.4-7.5 8-.6-4.6-2.4-7.4-7.5-8 5.1-.6 6.9-3.4 7.5-8z"/><path d="M19.5 15.5c.3 2 1 3 3 3.3-2 .3-2.7 1.3-3 3.3-.3-2-1-3-3-3.3 2-.3 2.7-1.3 3-3.3z"/>'),
  play: f('<path d="M8 5.5v13l10.5-6.5z"/>'),
  replay: s('<path d="M4 12a8 8 0 1 0 2.4-5.7M4 4v4.5h4.5"/>', 'stroke-width="2.2"'),
};
