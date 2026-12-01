// Hand-drawn stickers for the club, printed "risograph style":
// a flat colour shape slightly out of register under a wobbly ink outline.
// The wobble comes from one shared SVG filter (#sc-wobble), so every sticker
// shares the same hand. Section stickers only; standard actions (copy, back,
// link…) keep plain familiar symbols from icons.js.

const S = {
  // Two bubbles, someone typing
  talk: {
    fill: `<path d="M9 8H27Q32 8 32 13V23Q32 28 27 28H16L9 35V28Q4 28 4 23V13Q4 8 9 8Z"/>`,
    ink: `<path d="M9 8H27Q32 8 32 13V23Q32 28 27 28H16L9 35V28Q4 28 4 23V13Q4 8 9 8Z"/>
          <path d="M33 22H39Q44 22 44 27V34Q44 39 39 39H38V44L33 39H27Q22 39 22 34V31"/>
          <circle cx="12" cy="18" r="1.7" fill="currentColor" stroke="none"/><circle cx="18" cy="18" r="1.7" fill="currentColor" stroke="none"/><circle cx="24" cy="18" r="1.7" fill="currentColor" stroke="none"/>`,
  },
  // A flashcard with "Aa" and a little spark
  card: {
    fill: `<rect x="6" y="12" width="30" height="26" rx="3" transform="rotate(-6 21 25)"/>`,
    ink: `<rect x="12" y="6" width="30" height="26" rx="3" transform="rotate(7 27 19)"/>
          <rect x="6" y="12" width="30" height="26" rx="3" transform="rotate(-6 21 25)"/>
          <path d="M12 32 16.5 19 21 32M13.6 27.5H19.4"/>
          <path d="M29 25.5Q26 24 24.5 26.5Q23.5 29 25 30.5Q27 32 29 29.5M29 24.5V31.5"/>
          <path d="M41 35 42.2 38.8 46 40 42.2 41.2 41 45 39.8 41.2 36 40 39.8 38.8Z" fill="currentColor"/>`,
  },
  // A big bubble with hand-drawn quote marks
  quote: {
    fill: `<path d="M10 7H38Q44 7 44 13V27Q44 33 38 33H33V41L25 33H10Q4 33 4 27V13Q4 7 10 7Z"/>`,
    ink: `<path d="M10 7H38Q44 7 44 13V27Q44 33 38 33H33V41L25 33H10Q4 33 4 27V13Q4 7 10 7Z"/>
          <circle cx="18" cy="17.5" r="3" fill="currentColor" stroke="none"/><path d="M20.6 18Q20.5 23 16 25"/>
          <circle cx="28" cy="17.5" r="3" fill="currentColor" stroke="none"/><path d="M30.6 18Q30.5 23 26 25"/>`,
  },
  // A cup of tea on a book: things to read or watch in the evening
  tea: {
    fill: `<path d="M11 20H31V31Q31 38 24 38H18Q11 38 11 31Z"/>`,
    ink: `<path d="M11 20H31V31Q31 38 24 38H18Q11 38 11 31Z"/>
          <path d="M31 23.5H34Q38 23.5 38 27.5T34 31.5H31"/>
          <path d="M17 15Q14.5 12 17 9M23 15Q20.5 12 23 9"/>
          <path d="M5 42H43M8 42V39H40V42"/>
          <path d="M25 20V25M23 25H27V28H23Z"/>`,
  },
  // A pinned sticky note with a question mark
  note: {
    fill: `<path d="M8 9H40V32L32 40H8Z"/>`,
    ink: `<path d="M8 9H40V32L32 40H8Z"/><path d="M40 32H32V40"/>
          <path d="M18.5 19Q18.5 14 24 14Q29.5 14 29.5 19Q29.5 22.5 24 24.5V27"/>
          <circle cx="24" cy="32" r="1.6" fill="currentColor" stroke="none"/>
          <circle cx="24" cy="7" r="3" fill="currentColor"/>`,
  },
  // A starburst with "!"
  burst: {
    fill: `<path d="M24.0 4.0 L28.2 11.2 L35.8 7.8 L34.9 16.1 L43.0 17.8 L37.5 24.0 L43.0 30.2 L34.9 31.9 L35.8 40.2 L28.2 36.8 L24.0 44.0 L19.8 36.8 L12.2 40.2 L13.1 31.9 L5.0 30.2 L10.5 24.0 L5.0 17.8 L13.1 16.1 L12.2 7.8 L19.8 11.2Z"/>`,
    ink: `<path d="M24.0 4.0 L28.2 11.2 L35.8 7.8 L34.9 16.1 L43.0 17.8 L37.5 24.0 L43.0 30.2 L34.9 31.9 L35.8 40.2 L28.2 36.8 L24.0 44.0 L19.8 36.8 L12.2 40.2 L13.1 31.9 L5.0 30.2 L10.5 24.0 L5.0 17.8 L13.1 16.1 L12.2 7.8 L19.8 11.2Z"/>
          <path d="M24 15V26"/><circle cx="24" cy="31.5" r="1.8" fill="currentColor" stroke="none"/>`,
  },
  // A pencil drawing a squiggle
  pencil: {
    fill: `<path d="M31 6 41 16 18 39H8V29Z"/>`,
    ink: `<path d="M31 6 41 16 18 39H8V29Z"/><path d="M26 11 36 21M8 29 18 39"/>
          <path d="M8 34.5 12.5 39" stroke-width="4"/>
          <path d="M24 44Q27 41 30 44T36 44T42 44"/>`,
  },
  // A wall calendar with one day circled
  calendar: {
    fill: `<rect x="5" y="10" width="38" height="33" rx="4"/>`,
    ink: `<rect x="5" y="10" width="38" height="33" rx="4"/><path d="M5 19H43M15 6V14M33 6V14"/>
          <path d="M12 26H14M20 26H22M28 26H30M36 26H38M12 34H14M20 34H22M36 34H38"/>
          <path d="M33.5 31.5Q29 29 25.5 32.5Q24 36 28 37.5Q33 38.5 34.5 35Q35 31 30.5 30.5"/>`,
  },
  // A cassette tape: the recording
  tape: {
    fill: `<rect x="5" y="11" width="38" height="27" rx="3"/>`,
    ink: `<rect x="5" y="11" width="38" height="27" rx="3"/><rect x="13" y="16" width="22" height="10" rx="2"/>
          <circle cx="18.5" cy="21" r="2.3"/><circle cx="29.5" cy="21" r="2.3"/>
          <path d="M13 38 16 31.5H32L35 38"/>`,
  },
  // A padlock with a key hole
  lock: {
    fill: `<rect x="9" y="21" width="30" height="22" rx="4"/>`,
    ink: `<rect x="9" y="21" width="30" height="22" rx="4"/><path d="M15 21V15Q15 6 24 6Q33 6 33 15V21"/>
          <circle cx="24" cy="30" r="2.5"/><path d="M24 32.5V37"/>`,
  },
  // Three people, side by side
  group: {
    fill: `<circle cx="24" cy="17" r="7"/>`,
    ink: `<circle cx="24" cy="17" r="7"/><path d="M12 43Q12 30 24 30Q36 30 36 43"/>
          <circle cx="10" cy="21" r="4.5"/><path d="M3 40Q3 32 10 31.5"/>
          <circle cx="38" cy="21" r="4.5"/><path d="M45 40Q45 32 38 31.5"/>`,
  },
};

export function sticker(name, tone = "yellow", size = 52) {
  const s = S[name] || S.talk;
  return `<svg class="sticker" width="${size}" height="${size}" viewBox="0 0 48 48" aria-hidden="true">
    <g transform="translate(2.4 2.8)" fill="var(--${tone})">${s.fill}</g>
    <g fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" filter="url(#sc-wobble)">${s.ink}</g>
  </svg>`;
}

// The shared "hand": a light displacement so straight lines look drawn with a marker.
export const wobbleDefs = `<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">
  <filter id="sc-wobble" x="-10%" y="-10%" width="120%" height="120%">
    <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="7"/>
    <feDisplacementMap in="SourceGraphic" scale="2.2"/>
  </filter>
</svg>`;
