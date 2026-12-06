// Speaking Club icon set — drawn for this app.
// 24px grid, 2px rounded stroke (matches 600-weight text), duotone:
// `.duo` shapes take a soft fill of the current color.
const P = {
  chat: `<path class="duo" d="M3.5 6a2.5 2.5 0 0 1 2.5-2.5h8.5A2.5 2.5 0 0 1 17 6v5a2.5 2.5 0 0 1-2.5 2.5H9.2L5.5 16.6v-3.2A2.5 2.5 0 0 1 3.5 11z"/><path d="M20.5 9.8v5.1a2.4 2.4 0 0 1-1.6 2.3v3l-3.2-2.8h-3.5"/>`,
  cards: `<path d="M8 4.6 16.9 3a2 2 0 0 1 2.3 1.6l2 11.2a2 2 0 0 1-1.6 2.3l-.9.2"/><rect class="duo" x="3" y="7.5" width="12.5" height="13.5" rx="2.2"/><path d="M6.5 12.5h5.5M6.5 16h3.5"/>`,
  quote: `<path class="duo" d="M4 6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5v7a2.5 2.5 0 0 1-2.5 2.5H11l-4.5 4v-4A2.5 2.5 0 0 1 4 13.5z"/><path d="M9.6 8.2 8.6 11.6M13.6 8.2l-1 3.4"/>`,
  headphones: `<path d="M4 15.5V12a8 8 0 0 1 16 0v3.5"/><path class="duo" d="M4 14.5h2.4a1.1 1.1 0 0 1 1.1 1.1v3.8a1.1 1.1 0 0 1-1.1 1.1H5.6A1.6 1.6 0 0 1 4 18.9zM20 14.5h-2.4a1.1 1.1 0 0 0-1.1 1.1v3.8a1.1 1.1 0 0 0 1.1 1.1h.8a1.6 1.6 0 0 0 1.6-1.6z"/>`,
  bulb: `<path class="duo" d="M12 3a6 6 0 0 0-3.7 10.7c.7.6 1.2 1.4 1.2 2.3v.5h5v-.5c0-.9.5-1.7 1.2-2.3A6 6 0 0 0 12 3z"/><path d="M9.5 19h5M10.5 21.5h3"/>`,
  spark: `<path class="duo" d="m11 3 1.8 5.2L18 10l-5.2 1.8L11 17l-1.8-5.2L4 10l5.2-1.8z"/><path d="M18.5 15.5v5M16 18h5"/>`,
  notes: `<path class="duo" d="M4 6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5v7a2.5 2.5 0 0 1-2.5 2.5H11l-4.5 4v-4A2.5 2.5 0 0 1 4 13.5z"/><path d="m8.8 9.9 2.2 2.2 4.3-4.4"/>`,
  lock: `<rect class="duo" x="4.5" y="10.5" width="15" height="10" rx="2.5"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5M12 14.5v2"/>`,
  copy: `<rect class="duo" x="8.5" y="8.5" width="12" height="12" rx="2.5"/><path d="M15.5 5.5v-.3A1.7 1.7 0 0 0 13.8 3.5H5.2a1.7 1.7 0 0 0-1.7 1.7v8.6a1.7 1.7 0 0 0 1.7 1.7h.3"/>`,
  link: `<path d="M10 14a4 4 0 0 0 5.7 0l3-3A4 4 0 0 0 13 5.3l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3A4 4 0 0 0 11 18.7l1-1"/>`,
  send: `<path class="duo" d="M20.5 3.5 3.5 10.6l6.8 3.1 3.1 6.8z"/><path d="m20.5 3.5-10.2 10.2"/>`,
  wave: `<path d="M4 10.5v3M8 7.5v9M12 4.5v15M16 8v8M20 10.5v3"/>`,
  doc: `<path class="duo" d="M6.5 3.5h7l4 4v11a2 2 0 0 1-2 2h-9a2 2 0 0 1-2-2v-13a2 2 0 0 1 2-2z"/><path d="M13.5 3.5v4h4M8 12.5h7M8 16h5"/>`,
  upload: `<path class="duo" d="M4 15.5v2A2.5 2.5 0 0 0 6.5 20h11a2.5 2.5 0 0 0 2.5-2.5v-2"/><path d="M12 15V4M7.5 8.5 12 4l4.5 4.5"/>`,
  plus: `<path d="M12 5v14M5 12h14"/>`,
  trash: `<path class="duo" d="M6 7h12l-.9 11.2a2 2 0 0 1-2 1.8H8.9a2 2 0 0 1-2-1.8z"/><path d="M4 7h16M9.5 7V5.2c0-.7.5-1.2 1.2-1.2h2.6c.7 0 1.2.5 1.2 1.2V7"/>`,
  arrow: `<path d="M5 12h14M13 6l6 6-6 6"/>`,
  back: `<path d="M19 12H5M11 6l-6 6 6 6"/>`,
  people: `<circle class="duo" cx="9" cy="8" r="3.5"/><path d="M3 20c0-3.3 2.7-5.5 6-5.5s6 2.2 6 5.5M15.5 4.8a3.5 3.5 0 0 1 0 6.4M17.5 14.8c2 .7 3.5 2.5 3.5 5.2"/>`,
  play: `<rect class="duo" x="3" y="5" width="18" height="14" rx="3"/><path d="M10.2 9.2v5.6l4.6-2.8z"/>`,
  pencil: `<path class="duo" d="M15.2 4.8a2.1 2.1 0 0 1 3 3L8.5 17.5l-4 1 1-4z"/><path d="m13.5 6.5 4 4"/>`,
  calendar: `<rect class="duo" x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>`,
};

export function icon(name, { size = 24, label } = {}) {
  const a11y = label ? `role="img" aria-label="${label}"` : `aria-hidden="true"`;
  return `<svg class="icon" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ${a11y}>${P[name] || ""}</svg>`;
}

// Replace <i data-icon="name"></i> placeholders in static HTML.
export function hydrateIcons(root = document) {
  root.querySelectorAll("[data-icon]").forEach((el) => {
    el.outerHTML = icon(el.dataset.icon, { size: +(el.dataset.size || 24) });
  });
}

// Logo: an orange speech bubble with typing dots, printed like the stickers.
export const logo = `<svg class="logo" width="38" height="38" viewBox="0 0 36 36" aria-hidden="true">
  <path transform="translate(1.6 1.8)" d="M6 4h24a4 4 0 0 1 4 4v15a4 4 0 0 1-4 4H14l-8 6v-6a4 4 0 0 1-4-4V8a4 4 0 0 1 4-4z" fill="#FA5416"/>
  <path d="M6 4h24a4 4 0 0 1 4 4v15a4 4 0 0 1-4 4H14l-8 6v-6a4 4 0 0 1-4-4V8a4 4 0 0 1 4-4z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" filter="url(#sc-wobble)"/>
  <circle class="typing" cx="11" cy="15.5" r="2.2" fill="currentColor"/><circle class="typing" cx="18" cy="15.5" r="2.2" fill="currentColor"/><circle class="typing" cx="25" cy="15.5" r="2.2" fill="currentColor"/>
</svg>`;
