/**
* Custom SVG Chess Piece Set, Board Diagram Renderer & Chess960 Generator
* Zero Unicode chess glyphs — all pieces are bespoke Staunton-inspired club SVGs.
*/
(function (global) {
"use strict";
const COLORS = {
w: { fill: "#f6f0e2", stroke: "#181b16", detail: "#2b2f28", accent: "#c9a24a" },
b: { fill: "#1e231e", stroke: "#dfd4be", detail: "#c9a24a", accent: "#e5c372" },
n: { fill: "#e0ad42", stroke: "#181b16", detail: "#181b16", accent: "#fff3d1" }
};
function piecePaths(code, colorKey) {
const c = COLORS[colorKey] || COLORS.w;
const sw = colorKey === "b" ? "1.7" : "1.8";
const base = `fill="${c.fill}" stroke="${c.stroke}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"`;
const det = `fill="none" stroke="${c.detail}" stroke-width="1.4" stroke-linecap="round"`;
switch (code) {
case "P":
return `
<circle cx="22.5" cy="14" r="5.2" ${base}/>
<path d="M16.5 23.5 C17.5 19.5 27.5 19.5 28.5 23.5 C26 25 25.5 29.5 30.5 34.5 L31.5 38 L13.5 38 L14.5 34.5 C19.5 29.5 19 25 16.5 23.5 Z" ${base}/>
<line x1="15" y1="34.5" x2="30" y2="34.5" ${det}/>`;
case "R":
return `
<path d="M12 10 L12 16 L16 16 L16 12 L20 12 L20 16 L25 16 L25 12 L29 12 L29 16 L33 16 L33 10 L35 10 L35 19 L31 22 L31 32 L34 35 L34 39 L11 39 L11 35 L14 32 L14 22 L10 19 L10 10 Z" ${base}/>
<line x1="14" y1="22" x2="31" y2="22" ${det}/>
<line x1="14" y1="32" x2="31" y2="32" ${det}/>`;
case "N":
return `
<path d="M14 38 L33 38 L32 34 C32 25 31 15 24 11 L21 7 L19 11 C15 13 11.5 18 11 22.5 L15 24.5 L19 22 C19.5 25.5 16 29.5 14 34 Z" ${base}/>
<circle cx="17.5" cy="16.5" r="1.4" fill="${c.detail}"/>
<path d="M24 14 C27 18 28 24 28 32" ${det}/>`;
case "B":
return `
<circle cx="22.5" cy="8.5" r="2.6" ${base}/>
<path d="M22.5 11.5 C16.5 15 14.5 21 16.5 28 L28.5 28 C30.5 21 28.5 15 22.5 11.5 Z" ${base}/>
<path d="M15 28 L30 28 L32 34 L34 38 L11 38 L13 34 Z" ${base}/>
<line x1="22.5" y1="16" x2="22.5" y2="23" ${det}/>
<line x1="19" y1="19.5" x2="26" y2="19.5" ${det}/>`;
case "Q":
return `
<circle cx="9.5" cy="13" r="2.2" ${base}/>
<circle cx="16" cy="9.5" r="2.2" ${base}/>
<circle cx="22.5" cy="8" r="2.4" ${base}/>
<circle cx="29" cy="9.5" r="2.2" ${base}/>
<circle cx="35.5" cy="13" r="2.2" ${base}/>
<path d="M10.5 15.5 L15.5 26 L16.5 12 L22.5 25 L22.5 10.5 L28.5 25 L29.5 12 L34.5 15.5 L31.5 32 L33.5 38 L11.5 38 L13.5 32 Z" ${base}/>
<line x1="13.5" y1="32" x2="31.5" y2="32" ${det}/>`;
case "K":
return `
<line x1="22.5" y1="5.5" x2="22.5" y2="13" stroke="${c.stroke}" stroke-width="2.4" stroke-linecap="round"/>
<line x1="18.5" y1="8.8" x2="26.5" y2="8.8" stroke="${c.stroke}" stroke-width="2.4" stroke-linecap="round"/>
<path d="M22.5 14 C16 14 10.5 18 11.5 25 C12.2 29 14.5 31 15 33 L30 33 C30.5 31 32.8 29 33.5 25 C34.5 18 29 14 22.5 14 Z" ${base}/>
<path d="M14 33 L31 33 L33 38.5 L12 38.5 Z" ${base}/>
<path d="M22.5 15 L22.5 32" ${det}/>`;
case "A":
case "H": // Archbishop / Hawk (Bishop + Knight)
return `
<circle cx="22.5" cy="7.5" r="2.4" ${base}/>
<path d="M13 38 L32 38 L31 33 C31 24 30 14 22.5 10.5 C16.5 13 13 18 12.5 22.5 L17 24 L19.5 21.5 C19.5 25.5 16 29 14 33 Z" ${base}/>
<path d="M22.5 14 L25.5 19 L22.5 24 L19.5 19 Z" fill="${c.accent}" stroke="${c.stroke}" stroke-width="1.1"/>`;
case "C":
return `
<path d="M13 9 L13 14 L18 14 L18 9 L27 9 L27 14 L32 14 L32 9 L34 9 L34 18 L30 21 C30.5 25 31 29 32 34 L33 38 L12 38 L13 34 C15.5 29 18 26 17.5 22 L13 23 L11 19 L13 16 Z" ${base}/>
<circle cx="22.5" cy="24.5" r="2.4" fill="${c.accent}" stroke="${c.stroke}" stroke-width="1.1"/>`;
case "E": // Elephant / Alfil (bold silhouette with curved trunk & ear)
return `
<path d="M12 38 L33 38 L32 33 C32 24 31 15 24 12 C18 10 13 13 11 18 C9.5 21 11 25 14 25 C12.5 27 11 29 12 31 C13.5 32.5 16 31 17 28 L17 33 L12 35 Z" ${base}/>
<path d="M22 15 C26 15 28 19 27 23 C25 25 22 23 22 19 Z" fill="${c.accent}" stroke="${c.stroke}" stroke-width="1.1"/>
<circle cx="16.5" cy="17.5" r="1.4" fill="${c.detail}"/>`;
case "CN":
case "O":
case "U": // Cannon / Pao (wheeled artillery barrel)
return `
<path d="M10 17 L32 11 L34 18 L12 24 Z" ${base}/>
<path d="M14 24 L29 24 L31 31 L12 31 Z" ${base}/>
<circle cx="16" cy="34" r="4.2" fill="${c.accent}" stroke="${c.stroke}" stroke-width="1.6"/>
<circle cx="28" cy="34" r="4.2" fill="${c.accent}" stroke="${c.stroke}" stroke-width="1.6"/>`;
case "G": // Gold General (Shogi pentagon + gold chevron)
return `
<polygon points="22.5,7 34,15 36,38 9,38 11,15" ${base}/>
<path d="M15 26 L22.5 17 L30 26" fill="none" stroke="${c.accent}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
<line x1="16" y1="32" x2="29" y2="32" stroke="${c.accent}" stroke-width="2.2" stroke-linecap="round"/>`;
case "S": // Silver General (Shogi pentagon + silver triad)
return `
<polygon points="22.5,7 34,15 36,38 9,38 11,15" ${base}/>
<circle cx="22.5" cy="18" r="2.3" fill="${c.accent}"/>
<circle cx="16.5" cy="27" r="2.3" fill="${c.accent}"/>
<circle cx="28.5" cy="27" r="2.3" fill="${c.accent}"/>`;
case "L": // Lance (bold upward spear)
return `
<path d="M22.5 6 L29 22 L25 22 L26 34 L31 38 L14 38 L19 34 L20 22 L16 22 Z" ${base}/>
<line x1="22.5" y1="12" x2="22.5" y2="33" ${det}/>`;
case "F": // Ferz / Advisor (vizier diamond crown)
return `
<polygon points="22.5,8 32,20 28,33 32,38 13,38 17,33 13,20" ${base}/>
<polygon points="22.5,15 26.5,21 22.5,27 18.5,21" fill="${c.accent}" stroke="${c.stroke}" stroke-width="1.1"/>`;
case "W":
case "Z": // Wizard / Wildebeest / Camel (horned star crest)
return `
<path d="M22.5 7 L27 17 L35 16 L29 24 L31 34 L34 38 L11 38 L14 34 L16 24 L10 16 L18 17 Z" ${base}/>
<circle cx="22.5" cy="23" r="3" fill="${c.accent}" stroke="${c.stroke}" stroke-width="1.1"/>`;
case "M": // Maharajah / Amazon (Queen + Knight)
return `
<circle cx="11" cy="11" r="2.2" fill="${c.accent}" stroke="${c.stroke}" stroke-width="1.4"/>
<circle cx="22.5" cy="7" r="2.6" fill="${c.accent}" stroke="${c.stroke}" stroke-width="1.4"/>
<circle cx="34" cy="11" r="2.2" fill="${c.accent}" stroke="${c.stroke}" stroke-width="1.4"/>
<path d="M12 14 L17 23 L22.5 10 L28 23 L33 14 L31 32 L33.5 38 L11.5 38 L14 32 Z" ${base}/>
<polygon points="22.5,19 25.5,24.5 22.5,30 19.5,24.5" fill="${c.accent}" stroke="${c.stroke}" stroke-width="1.1"/>`;
case "D": // Neutral Duck
return `
<path d="M11 27 C11 21 15 20 19 20 C18 16 19.5 11.5 24.5 11.5 C28.5 11.5 30.5 14 30.5 17 L35 18.5 L31 20.5 C31 24 33.5 26 33.5 30 C33.5 35 28.5 37.5 22 37.5 C15 37.5 11 33 11 27 Z" fill="#e5b23c" stroke="#181b16" stroke-width="1.8" stroke-linejoin="round"/>
<circle cx="26" cy="15.5" r="1.4" fill="#181b16"/>
<path d="M16 28 C19 26.5 24 27 26.5 29.5" fill="none" stroke="#181b16" stroke-width="1.4" stroke-linecap="round"/>`;
default: {
const label = String(code || "?").slice(0, 2).toUpperCase();
return `
<circle cx="22.5" cy="22.5" r="15.5" ${base}/>
<circle cx="22.5" cy="22.5" r="12.2" fill="none" stroke="${c.accent}" stroke-width="1.2"/>
<text x="22.5" y="27.5" text-anchor="middle" font-family="Fraunces, Georgia, serif" font-size="14" font-weight="700" fill="${c.detail}">${label}</text>`;
}
}
}
// ---------------------------------------------------------------------------
// Fairy pieces in 2D: one bold silhouette per piece kind, drawn in the same ink as the orthodox set (45-unit box,
// pedestal at the bottom, heads face left like the knight). Compounds borrow the parts of the pieces they combine
// (a knight head on a rook collar is the chancellor), leapers get an animal or engine of their own, and the
// one-step pieces wear their move on top (+ wazir, diamond ferz, star mann).
// ---------------------------------------------------------------------------
const PED = "M11.5 38.5 L33.5 38.5 L32 34 L13 34 Z";
const HEAD = "M30 24 C30 17 28.5 11 23 8.5 L20.5 5 L19 9 C15.5 11 12.5 15 12 18.5 L15.5 20.5 L18.5 18.5 C19 20.5 18 22.5 17 24 Z";
const SHORT_BODY = "M16 34 C17 30.5 18 28.5 18.5 25.5 L26.5 25.5 C27 28.5 28 30.5 29 34 Z";
function star(cx, cy, n, ro, ri, rot) {
  const pts = [];
  for (let i = 0; i < n * 2; i++) {
    const a = (rot || 0) + (Math.PI * i) / n - Math.PI / 2;
    const r = i % 2 ? ri : ro;
    pts.push(`${(cx + r * Math.cos(a)).toFixed(2)},${(cy + r * Math.sin(a)).toFixed(2)}`);
  }
  return pts.join(" ");
}
const FAIRY2D = {
  // Rook + Knight: knight head rising out of a rook's battlements
  chancellor: (c, base, det) => `
<path d="${HEAD}" ${base}/><circle cx="17" cy="13" r="1.4" fill="${c.detail}"/>
<path d="M14 34 L15.5 27 L29.5 27 L31 34 Z" ${base}/>
<path d="M11.5 27.5 L11.5 20 L15.5 20 L15.5 22.8 L20 22.8 L20 20 L25 20 L25 22.8 L29.5 22.8 L29.5 20 L33.5 20 L33.5 27.5 Z" ${base}/>
<path d="${PED}" ${base}/>`,
  // Bishop + Knight: knight head with the bishop's ball and mitre cut, on a bishop collar
  archbishop: (c, base, det) => `
<path d="${HEAD}" transform="translate(0,2.5)" ${base}/><circle cx="17" cy="15.5" r="1.4" fill="${c.detail}"/>
<circle cx="21.8" cy="5.2" r="2.6" ${base}/>
<line x1="22.5" y1="13" x2="28.2" y2="20.5" stroke="${c.detail}" stroke-width="2" stroke-linecap="round"/>
<path d="M15.5 34 C16.5 31 17.5 29.5 18 27.5 L27 27.5 C27.5 29.5 28.5 31 29.5 34 Z" ${base}/>
<path d="M14 27.5 C14 24.6 31 24.6 31 27.5 C31 29.6 14 29.6 14 27.5 Z" ${base}/>
<path d="${PED}" ${base}/>`,
  // Queen + Knight: knight head wearing the queen's crown
  amazon: (c, base, det) => `
<path d="${HEAD}" transform="translate(0,3.5)" ${base}/><circle cx="17" cy="16.5" r="1.4" fill="${c.detail}"/>
<path d="M17 12.5 L15.5 5.5 L19.8 9 L22.8 3.6 L25.6 9 L30 5.5 L29.6 13.2 C25 11.5 21 11.5 17 12.5 Z" fill="${c.accent}" stroke="${c.stroke}" stroke-width="1.4" stroke-linejoin="round"/>
<path d="M13 34 L16 28 L29.5 28 L32 34 Z" ${base}/>
<path d="M13.5 28.5 C13.5 25.6 31.5 25.6 31.5 28.5 C31.5 30.6 13.5 30.6 13.5 28.5 Z" ${base}/>
<path d="${PED}" ${base}/>`,
  // (1,3) leaper: camel bust, hump behind the neck
  camel: (c, base, det) => `
<path d="M7.2 13.6 L5.8 12.2 C5.4 10.8 6.6 9.6 8 9.6 L11.6 9.6 C13 9.6 14 10.6 14 12 C14 14.6 14.4 17.4 16 19 C18 12.4 21 8.6 24.6 8.6 C28.4 8.6 30.6 12.4 32 16.2 C33.8 16.8 34.8 18.4 34.6 21 C34.4 24 33.6 25.8 32.2 26.6 L32.6 34.2 L29.8 34.2 L29.2 27.2 C25 27.8 19.8 27.8 16.2 27.2 L15.6 34.2 L12.8 34.2 L13 25.2 C11.4 23 10.8 19.8 10.6 16.4 L9.8 14.2 Z" ${base}/>
<circle cx="10.4" cy="11.8" r="1.2" fill="${c.detail}"/>
<path d="M34.4 19.6 C36 21 36.4 23.4 35.6 25.4" fill="none" stroke="${c.stroke}" stroke-width="1.4" stroke-linecap="round"/>
<path d="M11 38.5 L34 38.5 L33 34.2 L12 34.2 Z" ${base}/>`,
  // (2,3) leaper: striped horse
  zebra: (c, base, det) => `
<path d="M14 38 L33 38 L32 34 C32 25 31 15 24 11 L21 7 L19 11 C15 13 11.5 18 11 22.5 L15 24.5 L19 22 C19.5 25.5 16 29.5 14 34 Z" ${base}/>
<circle cx="17.5" cy="16.5" r="1.4" fill="${c.detail}"/>
<path d="M23.4 12.6 L21.4 18.6 M27.4 16 L23.6 22.4 M30.2 21.4 L24.4 27.4 M31.6 27.4 L25.2 32.6" stroke="${c.stroke}" stroke-width="2.4" stroke-linecap="round"/>`,
  // Knight + Camel: front-facing gnu with sweeping horns
  wildebeest: (c, base, det) => `
<path d="M16.5 15 C12 15.5 8 12.5 7.5 7 C10 10.5 13 11.2 17.5 10.8 Z" ${base}/>
<path d="M28.5 15 C33 15.5 37 12.5 37.5 7 C35 10.5 32 11.2 27.5 10.8 Z" ${base}/>
<path d="M15 34 C16 30.5 17.5 28.5 18 26 L27 26 C27.5 28.5 29 30.5 30 34 Z" ${base}/>
<path d="M22.5 9.5 C17.5 9.5 14.5 12.5 14.8 16.5 C15 20 17.6 22.5 18.6 26.5 C19.4 29.2 25.6 29.2 26.4 26.5 C27.4 22.5 30 20 30.2 16.5 C30.5 12.5 27.5 9.5 22.5 9.5 Z" ${base}/>
<circle cx="19" cy="16.6" r="1.4" fill="${c.detail}"/><circle cx="26" cy="16.6" r="1.4" fill="${c.detail}"/>
<path d="M20.4 25.4 L21.4 26.2 M24.6 25.4 L23.6 26.2" ${det}/>
<path d="${PED}" ${base}/>`,
  // long-necked giraffe with ossicones and spots
  giraffe: (c, base, det) => `
<path d="M19.6 34.5 C20.4 26 20.6 18.6 20 13.4 L13 13.6 C10.2 13.6 10 9.8 12.6 9.2 L17.2 8 L17.2 3.6 L19 3.6 L19.4 6.8 L21.2 6.6 L21.4 3.4 L23.2 3.4 L23.4 7.2 C26.6 8.6 27.8 12 28.4 16.4 C29 22.4 29.8 28.4 31.6 34.5 Z" ${base}/>
<circle cx="17.6" cy="10.6" r="1.2" fill="${c.detail}"/>
<circle cx="24.6" cy="16.8" r="1.5" fill="${c.stroke}"/><circle cx="23.4" cy="23.2" r="1.6" fill="${c.stroke}"/><circle cx="27.4" cy="28.6" r="1.6" fill="${c.stroke}"/><circle cx="23.2" cy="30.8" r="1.3" fill="${c.stroke}"/><circle cx="27" cy="21.2" r="1.1" fill="${c.stroke}"/>
<path d="${PED}" ${base}/>`,
  // repeating knight: knight with a crescent moon
  nightrider: (c, base, det) => `
<path d="M14 38 L33 38 L32 34 C32 25 31 15 24 11 L21 7 L19 11 C15 13 11.5 18 11 22.5 L15 24.5 L19 22 C19.5 25.5 16 29.5 14 34 Z" ${base}/>
<circle cx="17.5" cy="16.5" r="1.4" fill="${c.detail}"/>
<path d="M33.8 3.6 C29.4 4 27.2 9 29.6 12.6 C31.2 15 34.4 15.6 36.8 14.4 C33.4 13.6 31.6 9.6 33.8 3.6 Z" fill="${c.accent}" stroke="${c.stroke}" stroke-width="1.2" stroke-linejoin="round"/>`,
  // hurdler: grasshopper with a big jumping leg
  grasshopper: (c, base, det) => `
<path d="M17 21 C20 12 27 8.5 31 10 C33.2 11 33.2 13.4 31.6 14.8 L22.6 22 Z" ${base}/>
<path d="M7 19.6 C7 16.2 10 14.4 13 14.8 L30 19 C34 20 35.2 24 31.6 25 L13 25 C9.6 25 7 23 7 19.6 Z" ${base}/>
<path d="M31.6 13 L35.6 25.4" stroke="${c.stroke}" stroke-width="2.2" stroke-linecap="round"/>
<path d="M9.6 15.6 C8.4 11 6.4 8 3.6 6.8 M13.4 24.8 L12 34 M20 25 L19.4 34 M27 25 L27.6 34" fill="none" stroke="${c.stroke}" stroke-width="1.8" stroke-linecap="round"/>
<circle cx="10.6" cy="18.6" r="1.4" fill="${c.detail}"/>
<path d="M16 20.4 L29 22.4" ${det}/>
<path d="${PED}" ${base}/>`,
  // one step orthogonally: plus
  wazir: (c, base, det) => `
<path d="${SHORT_BODY}" ${base}/>
<path d="M19.2 8 L25.8 8 L25.8 13.6 L31.4 13.6 L31.4 20.2 L25.8 20.2 L25.8 25.8 L19.2 25.8 L19.2 20.2 L13.6 20.2 L13.6 13.6 L19.2 13.6 Z" ${base}/>
<path d="M22.5 11.5 L22.5 22.5 M17 16.9 L28 16.9" stroke="${c.accent}" stroke-width="2" stroke-linecap="round"/>
<path d="${PED}" ${base}/>`,
  // one step diagonally: diamond
  ferz: (c, base, det) => `
<path d="${SHORT_BODY}" ${base}/>
<path d="M22.5 6.5 L32.2 16.8 L22.5 27 L12.8 16.8 Z" ${base}/>
<path d="M22.5 11.6 L27.4 16.8 L22.5 22 L17.6 16.8 Z" fill="${c.accent}" stroke="${c.stroke}" stroke-width="1.1" stroke-linejoin="round"/>
<path d="${PED}" ${base}/>`,
  // one step any way (non-royal king): eight-point star
  mann: (c, base, det) => `
<path d="${SHORT_BODY}" ${base}/>
<polygon points="${star(22.5, 16.4, 8, 10.2, 4.6)}" ${base}/>
<circle cx="22.5" cy="16.4" r="2.8" fill="${c.accent}" stroke="${c.stroke}" stroke-width="1.1"/>
<path d="${PED}" ${base}/>`,
  // (2,2) leaper: elephant head, big ear, trunk
  elephant: (c, base, det) => `
<path d="M17 34 C18.5 30 19 27 18.6 24.2 C16.4 24.4 15.4 22.8 15.6 20.6 C15.6 24 14.6 27.4 12.4 29.4 C10.2 31.4 7.6 30 8.8 27.6 C10.4 24.8 11 21 10.8 17 C10.6 11.6 14.4 7.6 20.4 7.4 C26.8 7.2 31 11.4 31.4 17.6 C31.8 23.6 30.6 29 31.6 34 Z" ${base}/>
<path d="M21.6 11.6 C26.6 9.6 32 11.6 32.6 17.4 C33 22.4 30 26.4 25.4 26 C22.4 25.6 21.4 22.8 21.6 19 Z" fill="${c.accent}" stroke="${c.stroke}" stroke-width="1.4" stroke-linejoin="round"/>
<path d="M17 21.2 C15.6 23.6 13.2 24.8 10.6 24.6" fill="none" stroke="${c.stroke}" stroke-width="2.4" stroke-linecap="round"/>
<path d="M17 21.2 C15.6 23.6 13.2 24.8 10.6 24.6" fill="none" stroke="#f6f0e2" stroke-width="1.1" stroke-linecap="round"/>
<circle cx="16" cy="14.6" r="1.4" fill="${c.detail}"/>
<path d="${PED}" ${base}/>`,
  // (2,0) leaper: siege engine with a ram
  dabbaba: (c, base, det) => `
<path d="M10.5 18.5 L22.5 7 L34.5 18.5 Z" ${base}/>
<path d="M12.5 18.5 L32.5 18.5 L32.5 31 L12.5 31 Z" ${base}/>
<path d="M5.5 22 L16 22 L16 27 L5.5 27 C4 27 4 22 5.5 22 Z" fill="${c.accent}" stroke="${c.stroke}" stroke-width="1.4" stroke-linejoin="round"/>
<line x1="22.5" y1="18.5" x2="22.5" y2="31" ${det}/>
<circle cx="16.5" cy="33.6" r="4.4" ${base}/><circle cx="28.5" cy="33.6" r="4.4" ${base}/>
<circle cx="16.5" cy="33.6" r="1.2" fill="${c.detail}"/><circle cx="28.5" cy="33.6" r="1.2" fill="${c.detail}"/>`,
  // jumps one screen to capture: cannon on a wheel
  cannon: (c, base, det) => `
<path d="M8.6 12.2 L31.6 21.4 C33.4 22.2 33 25.8 30.8 26 L28.4 26.6 L6.2 17.8 C4.6 17.2 5.4 11.4 8.6 12.2 Z" ${base}/>
<path d="M6.6 11 C4.4 10.6 3.2 17 5.4 18.6" fill="${c.accent}" stroke="${c.stroke}" stroke-width="1.4"/>
<path d="M15 31 L20 20.5 L33.5 31 Z" ${base}/>
<circle cx="24" cy="31" r="6.4" ${base}/>
<path d="M24 25.2 L24 36.8 M18.2 31 L29.8 31 M19.9 26.9 L28.1 35.1 M28.1 26.9 L19.9 35.1" stroke="${c.detail}" stroke-width="1.2"/>
<circle cx="24" cy="31" r="1.8" fill="${c.accent}" stroke="${c.stroke}" stroke-width="1"/>`,
  // long diagonal but never one step: pike
  picket: (c, base, det) => `
<path d="M22.5 2.4 C29.4 8 29.4 15.6 22.5 20.4 C15.6 15.6 15.6 8 22.5 2.4 Z" ${base}/>
<line x1="22.5" y1="7" x2="22.5" y2="16.6" ${det}/>
<path d="M14 20 L31 20 L31 23.6 L14 23.6 Z" ${base}/>
<path d="M19.8 23.6 L25.2 23.6 L26.4 34 L18.6 34 Z" ${base}/>
<path d="${PED}" ${base}/>`,
  // knightly helm
  champion: (c, base, det) => `
<path d="M22.5 5.8 C22 2.8 25.4 1.2 29 2.6 C26.6 3.6 25.4 5 25.6 7 Z" fill="${c.accent}" stroke="${c.stroke}" stroke-width="1.2" stroke-linejoin="round"/>
<path d="M13.2 31.5 L13.2 13.4 C13.2 8 17.4 5.4 22.5 5.4 C27.6 5.4 31.8 8 31.8 13.4 L31.8 31.5 Z" ${base}/>
<path d="M15.8 15.8 L20.2 15.8 M24.8 15.8 L29.2 15.8" stroke="${c.stroke}" stroke-width="2.6" stroke-linecap="round"/>
<path d="M22.5 7.4 L22.5 30" stroke="${c.detail}" stroke-width="1.6" stroke-linecap="round"/>
<circle cx="18" cy="22.6" r="1" fill="${c.detail}"/><circle cx="18" cy="26" r="1" fill="${c.detail}"/><circle cx="27" cy="22.6" r="1" fill="${c.detail}"/><circle cx="27" cy="26" r="1" fill="${c.detail}"/>
<path d="M12 31.5 L33 31.5 L32 34 L13 34 Z" ${base}/>
<path d="${PED}" ${base}/>`,
  // pointed wizard hat with a star
  wizard: (c, base, det) => `
<path d="M24.6 3.4 C21 9 16.6 20 15.6 29 L29.4 29 C28.8 21 27.4 13 29.8 8.4 C28 7.2 26.2 5.8 24.6 3.4 Z" ${base}/>
<path d="M10.6 30.8 C10.6 27.6 34.4 27.6 34.4 30.8 C34.4 33.6 10.6 33.6 10.6 30.8 Z" ${base}/>
<polygon points="${star(22.4, 19.6, 5, 4.6, 1.9)}" fill="${c.accent}" stroke="${c.stroke}" stroke-width="1" stroke-linejoin="round"/>
<path d="${PED}" ${base}/>`,
  // bird of prey head with hooked beak
  falcon: (c, base, det) => `
<path d="M16.5 34 C18 29 18 25.6 16.6 22.6 C14 20.8 11.2 20.6 9.4 21.6 C9.8 18.6 11.4 16.4 13.6 15.4 L9.6 14.6 C10.8 9.4 15.4 6.6 20.6 6.6 C27 6.6 31.6 11.6 31.4 18 C31.2 24 29.6 29 30.6 34 Z" ${base}/>
<path d="M13.6 15.4 C11.4 15.6 9.6 17 9.4 21.6" fill="none" stroke="${c.stroke}" stroke-width="1.4"/>
<circle cx="18.2" cy="12.6" r="2" fill="${c.accent}" stroke="${c.stroke}" stroke-width="1.1"/><circle cx="18.2" cy="12.6" r="0.8" fill="${c.stroke}"/>
<path d="M21 17.6 C24 20 25.6 24 25.4 29" ${det}/><path d="M24.6 15.6 C27.4 18.6 28.6 22.4 28.6 27" ${det}/>
<path d="${PED}" ${base}/>`,
  // bow drawn, arrow up
  hunter: (c, base, det) => `
<path d="M10.8 26.6 C11.6 15.4 16.2 8 22.5 4.8 C28.8 8 33.4 15.4 34.2 26.6 L30 26.6 C29.2 18 26.4 12.6 22.5 9.8 C18.6 12.6 15.8 18 15 26.6 Z" ${base}/>
<line x1="12.6" y1="26.6" x2="32.4" y2="26.6" stroke="${c.stroke}" stroke-width="1.5"/>
<path d="M22.5 1.8 L26.4 8.2 L23.8 8.2 L23.8 29.4 L21.2 29.4 L21.2 8.2 L18.6 8.2 Z" fill="${c.accent}" stroke="${c.stroke}" stroke-width="1.2" stroke-linejoin="round"/>
<path d="M19.6 29.4 L25.4 29.4 L27 34 L18 34 Z" ${base}/>
<path d="${PED}" ${base}/>`,
  // king turned inside out: an X where the cross should be
  "anti-king": (c, base, det) => `
<path d="M19 5.4 L26 12.4 M26 5.4 L19 12.4" stroke="${c.stroke}" stroke-width="2.6" stroke-linecap="round"/>
<path d="M22.5 14 C16 14 10.5 18 11.5 25 C12.2 29 14.5 31 15 33 L30 33 C30.5 31 32.8 29 33.5 25 C34.5 18 29 14 22.5 14 Z" ${base}/>
<path d="M14 33 L31 33 L33 38.5 L12 38.5 Z" ${base}/>
<circle cx="22.5" cy="23.4" r="4.4" fill="none" stroke="${c.detail}" stroke-width="1.6"/><path d="M19.4 26.5 L25.6 20.3" stroke="${c.detail}" stroke-width="1.6"/>`,
  // bodyguard: kite shield with a boss
  bodyguard: (c, base, det) => `
<path d="M22.5 5 C17.5 7.4 13.2 7.6 11.2 7 C10.6 18 14 26.6 22.5 33 C31 26.6 34.4 18 33.8 7 C31.8 7.6 27.5 7.4 22.5 5 Z" ${base}/>
<path d="M22.5 9 L22.5 29 M14.6 15.6 L30.4 15.6" stroke="${c.detail}" stroke-width="1.5" stroke-linecap="round"/>
<circle cx="22.5" cy="15.6" r="3.2" fill="${c.accent}" stroke="${c.stroke}" stroke-width="1.1"/>
<path d="${PED}" ${base}/>`,
  // Spartan army: a hoplite's round shield with the lambda; officers in crested Corinthian helmets
  hoplite: (c, base, det) => `
<circle cx="22.5" cy="21.6" r="11" ${base}/>
<circle cx="22.5" cy="21.6" r="8.2" fill="none" stroke="${c.detail}" stroke-width="1.2"/>
<path d="M17.8 27 L22.5 15 L27.2 27" fill="none" stroke="${c.accent}" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>
<path d="${PED}" ${base}/>`,
  lieutenant: (c, base, det) => spartanHelm(c, base, det, `<circle cx="22.5" cy="9.4" r="3.2" fill="${c.accent}" stroke="${c.stroke}" stroke-width="1.2" stroke-linejoin="round"/>`),
  captain: (c, base, det) => spartanHelm(c, base, det, `<path d="M19.4 13 C18.8 6.4 20.4 2.4 22.5 2.4 C24.6 2.4 26.2 6.4 25.6 13 Z" fill="${c.accent}" stroke="${c.stroke}" stroke-width="1.2" stroke-linejoin="round"/>`),
  general: (c, base, det) => spartanHelm(c, base, det, `<path d="M9.8 18.4 C9.8 0.4 35.2 0.4 35.2 18.4 Z" fill="${c.accent}" stroke="${c.stroke}" stroke-width="1.2" stroke-linejoin="round"/><path d="M16.4 6.6 L18 11.4 M22.5 4.2 L22.5 11 M28.6 6.6 L27 11.4" stroke="${c.stroke}" stroke-width="1"/>`),
  warlord: (c, base, det) => spartanHelm(c, base, det, `<path d="M9.8 18.4 C9.8 0.4 35.2 0.4 35.2 18.4 Z" fill="${c.accent}" stroke="${c.stroke}" stroke-width="1.2" stroke-linejoin="round"/><path d="M16.4 6.6 L18 11.4 M22.5 4.2 L22.5 11 M28.6 6.6 L27 11.4" stroke="${c.stroke}" stroke-width="1"/><path d="M12.6 22 C7 20.4 4.6 14.6 5.6 9 C7.8 13.4 10.4 15.6 13 16.4 Z" fill="${c.accent}" stroke="${c.stroke}" stroke-width="1.2" stroke-linejoin="round"/><path d="M32.4 22 C38 20.4 40.4 14.6 39.4 9 C37.2 13.4 34.6 15.6 32 16.4 Z" fill="${c.accent}" stroke="${c.stroke}" stroke-width="1.2" stroke-linejoin="round"/>`),
  // Baroque / Ultima: emblems that say what each piece does
  immobilizer: (c, base, det) => `
<path d="M16.4 17 L16.4 12.6 C16.4 5.4 28.6 5.4 28.6 12.6 L28.6 17" fill="none" stroke="${c.stroke}" stroke-width="4.2"/>
<path d="M16.4 17 L16.4 12.6 C16.4 5.4 28.6 5.4 28.6 12.6 L28.6 17" fill="none" stroke="${c.fill}" stroke-width="1.8"/>
<path d="M12.6 16.4 L32.4 16.4 L32.4 32 L12.6 32 Z" ${base}/>
<circle cx="22.5" cy="22.4" r="2.4" fill="${c.detail}"/><path d="M21.4 23.6 L20.8 28.4 L24.2 28.4 L23.6 23.6 Z" fill="${c.detail}"/>
<path d="${PED}" ${base}/>`,
  coordinator: (c, base, det) => `
<path d="${SHORT_BODY}" ${base}/>
<circle cx="22.5" cy="15.6" r="10" ${base}/>
<circle cx="22.5" cy="15.6" r="5" fill="none" stroke="${c.detail}" stroke-width="1.5"/>
<path d="M22.5 4 L22.5 11 M22.5 20.2 L22.5 27.2 M10.9 15.6 L17.9 15.6 M27.1 15.6 L34.1 15.6" stroke="${c.stroke}" stroke-width="2.2" stroke-linecap="round"/>
<circle cx="22.5" cy="15.6" r="1.6" fill="${c.accent}"/>
<path d="${PED}" ${base}/>`,
  "long-leaper": (c, base, det) => `
<path d="${SHORT_BODY}" ${base}/>
<path d="M9 23 C10 9 30 5 34 16.6" fill="none" stroke="${c.stroke}" stroke-width="5" stroke-linecap="round"/>
<path d="M9 23 C10 9 30 5 34 16.6" fill="none" stroke="${c.fill}" stroke-width="2.4" stroke-linecap="round"/>
<path d="M28.6 15.6 L35.6 19.8 L36.4 11.8 Z" ${base}/>
<circle cx="22.5" cy="20.6" r="3.4" fill="${c.accent}" stroke="${c.stroke}" stroke-width="1.2"/>
<path d="${PED}" ${base}/>`,
  chameleon: (c, base, det) => `
<path d="M8 21 C8 15.4 12 12 17 12 C24 12 30 15 31.6 21.6 C33 27.4 29 31.6 24.6 31.6 C21 31.6 19 29 19.6 26.4 C20.2 24 23 23.6 24.4 25.2 C25.4 26.4 24.6 28 23.4 28 L15.6 24.4 C12.6 24.6 8 24.4 8 21 Z" ${base}/>
<path d="M8.2 20.6 L5.6 19.2 L8.4 18" ${base}/>
<circle cx="13" cy="17.6" r="2.6" fill="${c.accent}" stroke="${c.stroke}" stroke-width="1.1"/><circle cx="13" cy="17.6" r="1" fill="${c.stroke}"/>
<path d="M17 12.2 C17.4 9 19.6 7.2 22 7.4" fill="none" stroke="${c.stroke}" stroke-width="1.6" stroke-linecap="round"/>
<path d="${PED}" ${base}/>`,
  // King + Knight: knight head under the king's cross
  centaur: (c, base, det) => `
<path d="M24.4 0.8 L27.6 0.8 L27.6 3.4 L30.2 3.4 L30.2 6.6 L27.6 6.6 L27.6 10 L24.4 10 L24.4 6.6 L21.8 6.6 L21.8 3.4 L24.4 3.4 Z" fill="${c.accent}" stroke="${c.stroke}" stroke-width="1.2" stroke-linejoin="round"/>
<path d="${HEAD}" transform="translate(0,3.5)" ${base}/><circle cx="17" cy="16.5" r="1.4" fill="${c.detail}"/>
<path d="M13 34 L16 28 L29.5 28 L32 34 Z" ${base}/>
<path d="M13.5 28.5 C13.5 25.6 31.5 25.6 31.5 28.5 C31.5 30.6 13.5 30.6 13.5 28.5 Z" ${base}/>
<path d="${PED}" ${base}/>`,
  // queen-line hopper named for the bird: a crested quetzal with long tail plumes
  quetzal: (c, base, det) => `
<path d="M25.4 21.4 C31.4 23.6 36.4 28.6 39.6 36.6 C34.8 32.8 30 30.6 25 29.6 Z" fill="${c.accent}" stroke="${c.stroke}" stroke-width="1.2" stroke-linejoin="round"/>
<path d="M26.2 18.6 C33 19 38.6 22.6 42.2 29.4 C37 26.4 31.8 25.2 26.4 25.4 Z" fill="${c.accent}" stroke="${c.stroke}" stroke-width="1.2" stroke-linejoin="round"/>
<path d="M14 7.8 C11.4 5.2 12.2 2.8 14.8 3.8 C15 1.6 17.8 1.2 18.4 3.6 C20 2.2 22.2 3.6 20.8 6.4 Z" ${base}/>
<path d="M11.4 11.6 L6.6 13.2 L11 14.8 Z" fill="${c.accent}" stroke="${c.stroke}" stroke-width="1.1" stroke-linejoin="round"/>
<path d="M16.2 6.4 C12 6.4 10.2 10.2 11 13.8 C11.8 17 13.8 19 14.2 22.4 C14.8 28.4 18.4 32.8 22.5 34 L27.8 34 C28.8 30.2 28.8 25.4 27.4 21.6 C25.6 17.2 22.8 14.4 21.8 11.2 C21 8.4 19 6.4 16.2 6.4 Z" ${base}/>
<circle cx="15.2" cy="10.6" r="1.4" fill="${c.detail}"/>
<path d="M17.6 19.4 C20.6 21.8 22.8 25.8 23.2 30.6" ${det}/>
<path d="${PED}" ${base}/>`,
  // one step diagonally or straight forward/back: a masked shaman under a fan of feathers
  shaman: (c, base, det) => `
<path d="M8.4 18 C7.6 9.6 14 3.2 22.5 3.2 C31 3.2 37.4 9.6 36.6 18 Z" fill="${c.accent}" stroke="${c.stroke}" stroke-width="1.3" stroke-linejoin="round"/>
<path d="M22.5 17 L22.5 3.6 M22.5 17 L14.6 5.4 M22.5 17 L30.4 5.4 M22.5 17 L9.8 11 M22.5 17 L35.2 11" stroke="${c.stroke}" stroke-width="1.1"/>
<path d="M15.4 12.8 C15.4 10.6 29.6 10.6 29.6 12.8 L29.6 21 C29.6 26.4 26.4 30 22.5 30 C18.6 30 15.4 26.4 15.4 21 Z" ${base}/>
<path d="M17.8 17.2 L21 18.4 M27.2 17.2 L24 18.4" stroke="${c.detail}" stroke-width="1.8" stroke-linecap="round"/>
<path d="M19.8 24.4 L25.2 24.4" ${det}/>
<path d="M15 34 L17.6 29 L27.4 29 L30 34 Z" ${base}/>
<path d="${PED}" ${base}/>`,
  // never moves: an altar bowl with a flame
  offering: (c, base, det) => `
<path d="M22.5 3.6 C27 8.4 28.8 12 26.8 15.8 C26 17.2 24.4 18.2 22.5 18.2 C20.6 18.2 19 17.2 18.2 15.8 C16.2 12 18 8.4 22.5 3.6 Z" fill="${c.accent}" stroke="${c.stroke}" stroke-width="1.3" stroke-linejoin="round"/>
<path d="M22.5 10 C24 12 24.4 13.8 23.4 15.6" ${det}/>
<path d="M9.4 18.4 L35.6 18.4 C35.6 24.6 30.2 28.6 22.5 28.6 C14.8 28.6 9.4 24.6 9.4 18.4 Z" ${base}/>
<path d="M12.6 22 L32.4 22" ${det}/>
<path d="M18.2 28.2 L26.8 28.2 L28.6 34 L16.4 34 Z" ${base}/>
<path d="${PED}" ${base}/>`,
  // Rook + one diagonal step (the shogi Dragon King): a rook wearing the diamond
  dragon: (c, base, det) => `${piecePaths("R", c === COLORS.b ? "b" : "w")}
<path d="M22.5 22.6 L26.8 27 L22.5 31.4 L18.2 27 Z" fill="${c.accent}" stroke="${c.stroke}" stroke-width="1.2" stroke-linejoin="round"/>`,
  // Bishop + one straight step (the shogi Dragon Horse): a bishop wearing the plus
  fox: (c, base, det) => `
<circle cx="22.5" cy="8.5" r="2.6" ${base}/>
<path d="M22.5 11.5 C16.5 15 14.5 21 16.5 28 L28.5 28 C30.5 21 28.5 15 22.5 11.5 Z" ${base}/>
<path d="M15 28 L30 28 L32 34 L34 38 L11 38 L13 34 Z" ${base}/>
<path d="M21 14.6 L24 14.6 L24 18 L27.4 18 L27.4 21 L24 21 L24 24.4 L21 24.4 L21 21 L17.6 21 L17.6 18 L21 18 Z" fill="${c.accent}" stroke="${c.stroke}" stroke-width="1.1" stroke-linejoin="round"/>`,
  // forward-only knight: a wooden horse on wheels
  woodenhorse: (c, base, det) => `
<path d="M14.6 30.6 L32.6 30.6 L31.8 27 C31.8 19 30.8 11 24.4 7.6 L21.6 4 L19.8 7.6 C16 9.4 12.8 13.8 12.4 17.8 L16 19.6 L19.6 17.4 C20 20.6 16.6 24 14.6 27.6 Z" ${base}/>
<circle cx="17.8" cy="12.4" r="1.4" fill="${c.detail}"/>
<path d="M9 30.4 L36 30.4 L36 33.6 L9 33.6 Z" ${base}/>
<circle cx="14.4" cy="36" r="3.4" fill="${c.accent}" stroke="${c.stroke}" stroke-width="1.4"/>
<circle cx="30.6" cy="36" r="3.4" fill="${c.accent}" stroke="${c.stroke}" stroke-width="1.4"/>`,
  withdrawer: (c, base, det) => `
<path d="${SHORT_BODY}" ${base}/>
<path d="M19 4.6 L26 4.6 L26 14.6 L31.4 14.6 L22.5 26 L13.6 14.6 L19 14.6 Z" ${base}/>
<path d="M22.5 8 L22.5 19.6" ${det}/>
<path d="${PED}" ${base}/>`,
};
function spartanHelm(c, base, det, crest) {
  return `${crest}
<path d="M22.5 11 C16 11 12.4 15 12.4 20.6 L12.4 28 C12.4 29.8 13.8 31 15.4 31 L29.6 31 C31.2 31 32.6 29.8 32.6 28 L32.6 20.6 C32.6 15 29 11 22.5 11 Z" ${base}/>
<path d="M15 19.8 L30 19.8 L30 22.4 L25.6 23.2 L25.6 31 L19.4 31 L19.4 23.2 L15 22.4 Z" fill="${c.stroke}" stroke="${c.stroke}" stroke-width="0.8" stroke-linejoin="round"/>
<path d="M22.5 23.2 L22.5 28.4" stroke="${c.fill}" stroke-width="2.2" stroke-linecap="round"/>
<path d="M14 31 L31 31 L32 34 L13 34 Z" ${base}/>
<path d="${PED}" ${base}/>`;
}
// Shogi-family tiles: a five-sided wooden tile that points at the opponent, with the piece's character (or, for
// whale shogi, its printed letter). Promoted faces are inked red.
const SHOGI_FACES = {
  shogi: { K: ["玉", "王"], R: "飛", B: "角", G: "金", S: "銀", N: "桂", L: "香", P: "歩", "+R": "龍", "+B": "馬", "+S": "全", "+N": "圭", "+L": "杏", "+P": "と" },
  kyoto: { K: ["玉", "王"], T: "と", S: "銀", G: "金", P: "歩", "+T": "香", "+S": "角", "+G": "桂", "+P": "飛" },
  micro: { K: ["玉", "王"], B: "角", G: "金", S: "銀", P: "歩", "+B": "と", "+G": "飛", "+S": "香", "+P": "桂" },
  tori: { K: "鵬", F: "鷹", C: "鶴", H: "雉", L: ["鶉", "鶉", "左"], Q: ["鶉", "鶉", "右"], P: "燕", "+F": "鵰", "+P": "鴈" },
  sho: { K: ["玉", "王"], R: "飛", B: "角", G: "金", S: "銀", N: "桂", L: "香", P: "歩", DE: ["象", "象", "酔"], "+R": "龍", "+B": "馬", "+S": "全", "+N": "圭", "+L": "杏", "+P": "と", "+DE": ["子", "子", "太"] },
  yari: { K: ["玉", "王"], YR: ["車", "車", "槍"], YB: ["角", "角", "槍"], YN: ["桂", "桂", "槍"], P: "歩", "+YR": "飛", "+YB": ["金", "金", "槍"], "+YN": ["金", "金", "槍"], "+P": ["銀", "銀", "槍"] },
  okisaki: { K: ["玉", "王"], Q: "后", R: "飛", B: "角", G: "金", S: "銀", N: "桂", L: "香", P: "歩", "+R": "龍", "+B": "馬", "+S": "全", "+N": "圭", "+L": "杏", "+P": "と" },
  whale: { K: "W", H: "H", G: "G", W: "P", N: "N", B: "B", P: "D", "+W": "K", "+P": "D" }
};
const SHOGI_SET_OF = {
  shogi: "shogi", "mini-shogi": "shogi", "gorogoro-shogi": "shogi", "euroshogi": "shogi", "okisaki-shogi": "okisaki", "judkins-shogi": "shogi", "kyoto-shogi": "kyoto", "micro-shogi": "micro",
  "check-shogi": "shogi", "sho-shogi": "sho", "yari-shogi": "yari", "tori-shogi": "tori", "whale-shogi": "whale", "dobutsu-shogi": "dobutsu"
};
const SHOGI_INK = "#1d1712", SHOGI_PROMO = "#b0241b";
function shogiTile(set, code, colorKey, promoted, turned) {
  const faces = SHOGI_FACES[set] || {};
  let face = (promoted && faces["+" + code]) || faces[code] || code;
  let small = "";
  if (Array.isArray(face)) { small = face[2] || ""; face = colorKey === "b" ? face[1] : face[0]; }
  const big = code === "K" || (set === "tori" && code === "F");
  const pts = big ? "22.5,3 33.6,8 37.4,40.5 7.6,40.5 11.4,8" : code === "P" ? "22.5,7 31.6,11 34.6,39.5 10.4,39.5 13.4,11" : "22.5,5 32.6,9.5 36,40 9,40 12.4,9.5";
  const latin = set === "whale";
  const fs = latin ? 19 : big ? 18.5 : code === "P" ? 15.5 : 17;
  const ink = promoted ? SHOGI_PROMO : SHOGI_INK;
  const font = latin ? "Fraunces, Georgia, serif" : "'Hiragino Mincho ProN','Yu Mincho','Noto Serif JP','Noto Serif CJK JP',serif";
  const ty = latin ? 31 : code === "P" ? 30.4 : 30;
  const smallTxt = small ? `<text x="22.5" y="16" text-anchor="middle" font-family="${font}" font-size="8" font-weight="700" fill="${ink}">${small}</text>` : "";
  const tile = `<polygon points="${pts}" fill="#efd39a" stroke="#5a3d1c" stroke-width="1.6" stroke-linejoin="round"/>
<polygon points="${pts}" fill="none" stroke="#fff4d6" stroke-opacity="0.55" stroke-width="0.8" transform="translate(22.5 24) scale(0.9) translate(-22.5 -24)"/>`;
  const txt = `${smallTxt}<text x="22.5" y="${small ? ty + 3 : ty}" text-anchor="middle" font-family="${font}" font-size="${small ? fs - 3 : fs}" font-weight="700" fill="${ink}">${face}</text>`;
  // characters turn with the tile as on a real board; letters stay upright so a P never reads as a d
  if (!turned) return tile + txt;
  return latin ? `<g transform="rotate(180 22.5 22.5)">${tile}</g><g transform="translate(0 -2)">${txt}</g>` : `<g transform="rotate(180 22.5 22.5)">${tile}${txt}</g>`;
}
// Dobutsu shogi: square animal tiles with the move dots printed round the edge, as on the real pieces.
const DOBUTSU = {
  K: { dirs: "NESWnesw", tint: "#f2c9a0" },
  G: { dirs: "NESW", tint: "#d9c3e6" },
  E: { dirs: "nesw", tint: "#d9c3e6" },
  P: { dirs: "N", tint: "#f5e08a" },
  "+P": { dirs: "NESWne", tint: "#f5e08a" }
};
const DOBUTSU_DOT = { N: [22.5, 8.6], S: [22.5, 36.4], E: [36.4, 22.5], W: [8.6, 22.5], n: [33.6, 11.4], e: [33.6, 33.6], s: [11.4, 33.6], w: [11.4, 11.4] };
function dobutsuTile(code, colorKey, promoted, turned) {
  const key = promoted && code === "P" ? "+P" : code;
  const d = DOBUTSU[key] || DOBUTSU.K;
  const dots = d.dirs.split("").map((k) => { const p = DOBUTSU_DOT[k]; return `<circle cx="${p[0]}" cy="${p[1]}" r="2.1" fill="#b0241b"/>`; }).join("");
  let icon;
  if (code === "K") icon = `<circle cx="22.5" cy="22.5" r="8.6" fill="#c7762c"/><circle cx="22.5" cy="22.5" r="5.4" fill="#f3d6a6"/><circle cx="20.6" cy="21.6" r="0.9" fill="#3a2a1a"/><circle cx="24.4" cy="21.6" r="0.9" fill="#3a2a1a"/><path d="M21.4 24.6 L23.6 24.6 L22.5 25.6 Z" fill="#3a2a1a"/>`;
  else if (code === "G") icon = `<g transform="translate(9.4 9.6) scale(0.58)">${FAIRY2D.giraffe({ fill: "#e7b04a", stroke: "#3a2a1a", detail: "#3a2a1a", accent: "#3a2a1a" }, `fill="#e7b04a" stroke="#3a2a1a" stroke-width="1.6" stroke-linejoin="round"`, "").replace(/<path d="M11\.5 38\.5[^>]*>/, "")}</g>`;
  else if (code === "E") icon = `<g transform="translate(9.6 9.2) scale(0.58)">${FAIRY2D.elephant({ fill: "#a9a6c9", stroke: "#3a2a1a", detail: "#3a2a1a", accent: "#c8c4e4" }, `fill="#a9a6c9" stroke="#3a2a1a" stroke-width="1.6" stroke-linejoin="round"`, "").replace(/<path d="M11\.5 38\.5[^>]*>/, "")}</g>`;
  else if (key === "+P") icon = `<ellipse cx="23" cy="25" rx="7.6" ry="6.4" fill="#f4f1e8" stroke="#3a2a1a" stroke-width="1.1"/><circle cx="19.4" cy="18.6" r="4" fill="#f4f1e8" stroke="#3a2a1a" stroke-width="1.1"/><path d="M17.4 14.8 L18.4 12.2 L19.6 14.2 L21 12 L21.6 15" fill="#c8463a" stroke="#3a2a1a" stroke-width="0.8"/><path d="M15.6 18.6 L13.4 19.6 L15.6 20.4 Z" fill="#e59a2a"/><circle cx="18.6" cy="18" r="0.8" fill="#3a2a1a"/>`;
  else icon = `<circle cx="22.5" cy="24" r="7" fill="#f7d54a" stroke="#3a2a1a" stroke-width="1.1"/><circle cx="20.2" cy="22.6" r="0.9" fill="#3a2a1a"/><circle cx="24.8" cy="22.6" r="0.9" fill="#3a2a1a"/><path d="M21.4 25 L23.6 25 L22.5 26.6 Z" fill="#e59a2a"/>`;
  const body = `<rect x="4.5" y="4.5" width="36" height="36" rx="5" fill="${d.tint}" stroke="#5a3d1c" stroke-width="1.6"/>${dots}${icon}`;
  return turned ? `<g transform="rotate(180 22.5 22.5)">${body}</g>` : body;
}
// Which drawing a variant's piece code gets. Movement (betza) decides first, so a piece looks like what it does;
// names cover the rest. Returns null for the orthodox six.
const BETZA_KIND = {
  RN: "chancellor", NR: "chancellor", BN: "archbishop", NB: "archbishop", QN: "amazon", NQ: "amazon",
  C: "camel", Z: "zebra", NC: "wildebeest", CN: "wildebeest", NN: "nightrider",
  W: "wazir", F: "ferz", K: "mann", A: "alfil", D: "dabbaba", FA: "elephant", AF: "elephant",
  mRcpR: "cannon", B2: "picket", G: "giraffe", WAD: "champion", FC: "wizard", fBbR: "falcon", fRbB: "hunter", Q2: "bodyguard",
  KN: "centaur", NK: "centaur", pQ: "quetzal", FvW: "shaman", RF: "dragon", FR: "dragon", BW: "fox", WB: "fox", fN: "woodenhorse",
  // pieces that move like a piece of the orthodox or shogi set borrow its drawing ("=" + its code)
  R: "=R", fR: "=L", FfW: "=S", WfF: "=G", fW: "=P", fsW: "=P"
};
const NAME_KIND = [
  [/anti-?king/i, "anti-king"], [/duck/i, "duck"], [/chancellor|marshal|empress/i, "chancellor"],
  [/archbishop|cardinal|princess|janus|equerry|hawk|prime minister/i, "archbishop"], [/amazon|maharajah/i, "amazon"],
  [/wildebeest|gnu/i, "wildebeest"], [/camel|shutur/i, "camel"], [/zebra/i, "zebra"], [/giraffe|zurafa/i, "giraffe"],
  [/nightrider/i, "nightrider"], [/grasshopper/i, "grasshopper"], [/cannon|pao/i, "cannon"], [/dabbaba|war engine/i, "dabbaba"],
  [/alfil|elephant/i, "elephant"], [/picket|tali/i, "picket"], [/wazir|vizier|schleich|jester/i, "wazir"], [/ferz|fers|met/i, "ferz"],
  [/mann|sage|commoner/i, "mann"], [/champion/i, "champion"], [/wizard/i, "wizard"], [/falcon/i, "falcon"], [/hunter/i, "hunter"],
  [/bodyguard|hia/i, "bodyguard"], [/hoplite/i, "hoplite"], [/lieutenant/i, "lieutenant"], [/captain/i, "captain"],
  [/warlord/i, "warlord"], [/general/i, "general"], [/immobili[sz]er/i, "immobilizer"], [/coordinator/i, "coordinator"],
  [/long-?leaper/i, "long-leaper"], [/chameleon/i, "chameleon"], [/withdrawer/i, "withdrawer"], [/offering|altar/i, "offering"],
  [/quetzal/i, "quetzal"], [/^chariot$/i, "=R"]
];
const KIND_ALIAS = { alfil: "elephant" };
const SPARTAN_KINDS = /^(hoplite|lieutenant|captain|general|warlord)$/;
const KIND_CACHE = new WeakMap();
function pieceKindsFor(variant) {
  if (!variant || typeof variant !== "object") return {};
  if (KIND_CACHE.has(variant)) return KIND_CACHE.get(variant);
  const out = {};
  // tiles and token sets draw their own pieces
  if (SHOGI_SET_OF[variant.id] || TOKEN_SETS[variant.id]) { KIND_CACHE.set(variant, out); return out; }
  const moves = {};
  for (const p of ((variant.rules && variant.rules.pieces) || [])) if (p && p.code) moves[p.code] = p;
  const spartan = /spartan/.test(variant.id || "");
  // the fairy set, plus pieces that only appear by promotion (a Chak Divine King); never the orthodox six or "+" forms
  const listed = ((variant.equipment && variant.equipment.fairy) || []).slice();
  for (const p of Object.values(moves)) if (!/^[KQRBNP]$/.test(p.code) && p.code.charAt(0) !== "+" && !listed.some((f) => f && f.code === p.code)) listed.push({ code: p.code, name: p.name });
  for (const fp of listed) {
    if (!fp || !fp.code) continue;
    const name = String(fp.name || (moves[fp.code] && moves[fp.code].name) || "");
    let kind = null;
    // a Spartan's rank decides its helmet even when its move matches a western compound
    if (spartan) for (const [re, k] of NAME_KIND) if (/hoplite|lieutenant|captain|warlord|general/.test(k) && re.test(name)) { kind = k; break; }
    // pieces whose identity is not their move (an anti-king steps like a king)
    if (!kind && /anti-?king/i.test(name)) kind = "anti-king";
    if (!kind && /\bduck\b/i.test(name)) kind = "duck";
    // a promoted king is still a king, and a variant's own pawn is still a pawn
    if (!kind && /divine king/i.test(name)) kind = "=K";
    if (!kind && /\bpawn\b/i.test(name)) kind = "=P";
    const betza = moves[fp.code] && String(moves[fp.code].betza || "").trim();
    if (!kind && betza && BETZA_KIND[betza]) kind = BETZA_KIND[betza];
    if (!kind) for (const [re, k] of NAME_KIND) if ((spartan || !SPARTAN_KINDS.test(k)) && re.test(name)) { kind = k; break; }
    if (kind) out[fp.code] = KIND_ALIAS[kind] || kind;
  }
  KIND_CACHE.set(variant, out);
  return out;
}
function fairyPaths(kind, colorKey) {
  const draw = FAIRY2D[kind];
  if (!draw) return null;
  const c = COLORS[colorKey] || COLORS.w;
  const sw = colorKey === "b" ? "1.7" : "1.8";
  const base = `fill="${c.fill}" stroke="${c.stroke}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"`;
  const det = `fill="none" stroke="${c.detail}" stroke-width="1.4" stroke-linecap="round"`;
  return draw(c, base, det);
}
// The inside of a 45-unit piece box for this variant's code: shogi tiles, a fairy silhouette, or the orthodox set.
function pieceInner(code, colorKey, variant, opts) {
  const o = opts || {};
  const id = variant && (typeof variant === "string" ? variant : variant.id);
  const set = id && SHOGI_SET_OF[id];
  const side = colorKey === "b" ? "b" : "w";
  const turned = (side === "b") !== Boolean(o.flipped);
  if (set === "dobutsu") return dobutsuTile(code, side, o.promoted, turned);
  if (set) return shogiTile(set, code, side, o.promoted, turned);
  const kind = typeof variant === "object" ? pieceKindsFor(variant)[code] : null;
  if (kind === "duck") return piecePaths("D", "n");
  if (kind && kind.charAt(0) === "=") return piecePaths(kind.slice(1), colorKey);
  if (kind) { const s = fairyPaths(kind, colorKey); if (s) return s; }
  return piecePaths(code, colorKey);
}
// Top-down token art for the regional sets (site/art/tokens/<set>/<side>-<piece>.webp). The first side ("w") is
// Red in xiangqi and Cho (blue, moves first) in janggi.
const TOKEN_SETS = {
xiangqi: { w: "red", b: "black", names: { G: "general", V: "advisor", E: "elephant", H: "horse", X: "chariot", O: "cannon", S: "soldier" } },
janggi: { w: "cho", b: "han", names: { G: "general", V: "guard", E: "elephant", H: "horse", X: "chariot", O: "cannon", S: "soldier" } }
};
function tokenArt(variantId, code, colorKey) {
const set = TOKEN_SETS[variantId];
if (!set || !set.names[code] || !set[colorKey]) return null;
return `art/tokens/${variantId}/${set[colorKey]}-${set.names[code]}.webp`;
}
// variant: the variant object (or its id); opts: { promoted, flipped } for shogi tiles on a board seen from the other side
function renderPieceSVG(code, colorKey, size, variant, opts) {
const px = size || 32;
const variantId = variant && (typeof variant === "string" ? variant : variant.id);
const tok = variantId ? tokenArt(variantId, code, colorKey) : null;
if (tok) return `<img class="cv-piece-svg cv-token-img" src="${tok}" width="${px}" height="${px}" alt="" draggable="false">`;
return `<svg class="cv-piece-svg" viewBox="0 0 45 45" width="${px}" height="${px}" aria-hidden="true">${pieceInner(code, colorKey, variant, opts)}</svg>`;
}
// The drawing for a rules.pieces row: "+R" is the promoted Rook, and a Duck is drawn neutral, as on the board.
function rulePieceSVG(code, colorKey, size, variant) {
const c = String(code || "");
if (c.charAt(0) === "+") return renderPieceSVG(c.slice(1), colorKey, size, variant, { promoted: true });
const duck = c === "D" && pieceKindsFor(variant).D === "duck";
return renderPieceSVG(c, duck ? "n" : colorKey, size, variant);
}
const COORD_GLYPHS = {
  "0":"M1,0 L4,0 L5,1 L5,6 L4,7 L1,7 L0,6 L0,1 Z",
  "1":"M1.5,1.5 L3,0 L3,7 M1.5,7 L4.5,7",
  "2":"M0.5,1.5 L1.5,0 L4,0 L5,1.5 L5,2.5 L0.5,7 L5,7",
  "3":"M0.5,1 L1.5,0 L4,0 L5,1.5 L4,3.5 L2,3.5 M4,3.5 L5,5 L4,7 L1.5,7 L0.5,6",
  "4":"M4,7 L4,0 L0.5,4.8 L5,4.8",
  "5":"M4.8,0 L0.8,0 L0.8,3.2 L3.8,3.2 L5,4.5 L5,5.8 L3.8,7 L1.2,7 L0.5,6",
  "6":"M4.5,0.8 L3.5,0 L1.5,0 L0.5,1.5 L0.5,6 L1.5,7 L4,7 L5,5.8 L5,4.2 L4,3.3 L1.5,3.3 L0.5,4.2",
  "7":"M0.5,0 L5,0 L2,7",
  "8":"M1.5,3.5 L0.5,2.3 L0.5,1.2 L1.5,0 L3.5,0 L4.5,1.2 L4.5,2.3 L3.5,3.5 Z M1.5,3.5 L0.5,4.7 L0.5,5.8 L1.5,7 L3.5,7 L4.5,5.8 L4.5,4.7 L3.5,3.5",
  "9":"M0.5,6.2 L1.5,7 L3.5,7 L4.5,5.5 L4.5,1.2 L3.5,0 L1.5,0 L0.5,1.2 L0.5,2.8 L1.5,3.7 L3.5,3.7 L4.5,2.8",
  "a":"M1,3 L3.8,3 L4.5,3.8 L4.5,7 M4.5,4.8 L1.5,4.8 L0.5,5.5 L0.5,6.3 L1.5,7 L4.5,7",
  "b":"M0.8,0 L0.8,7 M0.8,3.5 L3.8,3.5 L4.8,4.5 L4.8,6 L3.8,7 L0.8,7",
  "c":"M4.5,3.5 L1.5,3.5 L0.5,4.5 L0.5,6 L1.5,7 L4.5,7",
  "d":"M4.5,0 L4.5,7 M4.5,3.5 L1.5,3.5 L0.5,4.5 L0.5,6 L1.5,7 L4.5,7",
  "e":"M0.5,5.2 L4.5,5.2 L4.5,4.2 L3.5,3.2 L1.5,3.2 L0.5,4.2 L0.5,6 L1.5,7 L4.2,7",
  "f":"M4.2,0.5 L2.5,0.5 L1.8,1.2 L1.8,7 M0.5,3.5 L3.8,3.5",
  "g":"M4.5,3.2 L1.5,3.2 L0.5,4.2 L0.5,5.6 L1.5,6.5 L4.5,6.5 M4.5,3.2 L4.5,7.5 L3.5,8.5 L1.2,8.5",
  "h":"M0.8,0 L0.8,7 M0.8,3.8 L3.8,3.8 L4.5,4.6 L4.5,7",
  "i":"M2.5,1 L2.5,1.6 M2.5,3.2 L2.5,7",
  "j":"M3.2,1 L3.2,1.6 M3.2,3.2 L3.2,7.5 L2.2,8.4 L1,8.4",
  "k":"M0.8,0 L0.8,7 M4.5,3 L1.2,5.2 L4.5,7",
  "l":"M2.2,0 L2.2,6.5 L3.2,7",
  "m":"M0.3,7 L0.3,3.2 L1.8,3.2 L2.5,4 L2.5,7 M2.5,3.8 L4,3.2 L4.8,4 L4.8,7",
  "n":"M0.8,7 L0.8,3.2 L3.8,3.2 L4.5,4 L4.5,7",
  "o":"M1.5,3.2 L3.5,3.2 L4.5,4.2 L4.5,6 L3.5,7 L1.5,7 L0.5,6 L0.5,4.2 Z",
  "p":"M0.8,3.2 L0.8,8.5 M0.8,3.2 L3.8,3.2 L4.5,4.2 L4.5,5.8 L3.8,6.8 L0.8,6.8"
};
function coordVector(str, cx, cy) {
  const s = String(str);
  const cw = 6.5, sc = 1.05;
  const totalW = s.length * cw * sc;
  let out = "";
  for (let i = 0; i < s.length; i++) {
    const d = COORD_GLYPHS[s[i]];
    if (!d) continue;
    const x = cx - totalW / 2 + i * cw * sc;
    const y = cy - 4;
    out += `<path d="${d}" transform="translate(${x.toFixed(1)},${y.toFixed(1)}) scale(${sc})" fill="none" stroke="rgba(229,216,188,0.58)" stroke-width="1.15" stroke-linecap="round" stroke-linejoin="round"/>`;
  }
  return out;
}

function parseSquare(sq) {
const m = /^([a-z])(\d+)$/i.exec(String(sq || "").trim());
if (!m) return null;
return {
file: m[1].toLowerCase().charCodeAt(0) - 97,
rank: parseInt(m[2], 10)
};
}
/**
* Reinhard Scharnagl Chess960 SP-ID generator (0..959; #518 = RNBQKBNR).
*/
function chess960FromNumber(num) {
const n = ((Math.floor(Number(num) || 0) % 960) + 960) % 960;
const rank = new Array(8).fill(null);
const b1 = n % 4;
rank[b1 * 2 + 1] = "B";
let rem = Math.floor(n / 4);
const b2 = rem % 4;
rank[b2 * 2] = "B";
rem = Math.floor(rem / 4);
const qIdx = rem % 6;
rem = Math.floor(rem / 6);
let empty = [];
for (let i = 0; i < 8; i++) if (!rank[i]) empty.push(i);
rank[empty[qIdx]] = "Q";
const knightTable = [
[0, 1], [0, 2], [0, 3], [0, 4],
[1, 2], [1, 3], [1, 4],
[2, 3], [2, 4],
[3, 4]
];
empty = [];
for (let i = 0; i < 8; i++) if (!rank[i]) empty.push(i);
const [k1, k2] = knightTable[rem % 10];
rank[empty[k1]] = "N";
rank[empty[k2]] = "N";
empty = [];
for (let i = 0; i < 8; i++) if (!rank[i]) empty.push(i);
rank[empty[0]] = "R";
rank[empty[1]] = "K";
rank[empty[2]] = "R";
const files = "abcdefgh";
const placement = [];
for (let i = 0; i < 8; i++) {
const f = files[i];
placement.push({ sq: `${f}1`, p: rank[i], c: "w" });
placement.push({ sq: `${f}2`, p: "P", c: "w" });
placement.push({ sq: `${f}7`, p: "P", c: "b" });
placement.push({ sq: `${f}8`, p: rank[i], c: "b" });
}
const backStr = rank.join("");
return {
spNumber: n,
backRank: rank,
placement,
fen: `${backStr.toLowerCase()}/pppppppp/8/8/8/8/PPPPPPPP/${backStr} w KQkq - 0 1`
};
}

const STD_START_LIST = [
  {sq:"a1",p:"R",c:"w"},{sq:"b1",p:"N",c:"w"},{sq:"c1",p:"B",c:"w"},{sq:"d1",p:"Q",c:"w"},{sq:"e1",p:"K",c:"w"},{sq:"f1",p:"B",c:"w"},{sq:"g1",p:"N",c:"w"},{sq:"h1",p:"R",c:"w"},
  {sq:"a2",p:"P",c:"w"},{sq:"b2",p:"P",c:"w"},{sq:"c2",p:"P",c:"w"},{sq:"d2",p:"P",c:"w"},{sq:"e2",p:"P",c:"w"},{sq:"f2",p:"P",c:"w"},{sq:"g2",p:"P",c:"w"},{sq:"h2",p:"P",c:"w"},
  {sq:"a7",p:"P",c:"b"},{sq:"b7",p:"P",c:"b"},{sq:"c7",p:"P",c:"b"},{sq:"d7",p:"P",c:"b"},{sq:"e7",p:"P",c:"b"},{sq:"f7",p:"P",c:"b"},{sq:"g7",p:"P",c:"b"},{sq:"h7",p:"P",c:"b"},
  {sq:"a8",p:"R",c:"b"},{sq:"b8",p:"N",c:"b"},{sq:"c8",p:"B",c:"b"},{sq:"d8",p:"Q",c:"b"},{sq:"e8",p:"K",c:"b"},{sq:"f8",p:"B",c:"b"},{sq:"g8",p:"N",c:"b"},{sq:"h8",p:"R",c:"b"}
];
const STD_START_MAP = Object.fromEntries(STD_START_LIST.map((x) => [x.sq, x]));

function renderBoardSVG(variant, options) {
const opts = options || {};
const eq = variant.equipment || {};
const boards = Array.isArray(eq.boards) ? eq.boards : [];
const flipped = Boolean(opts.flipped);
if (boards.length === 0) {
return `
<div class="cv-board-empty" role="img" aria-label="No physical board required">
<div class="cv-board-empty-icon">
${renderPieceSVG("K", "w", 40)}
${renderPieceSVG("N", "b", 40)}
</div>
<p class="cv-board-empty-title">No board required</p>
<p class="cv-board-empty-sub">Played aloud using standard algebraic coordinates (e.g. <code>1. e4 e5 2. Nf3</code>).</p>
</div>`;
}
const b0 = boards[0];
const files = b0.files || 8;
const ranks = b0.ranks || 8;
const placement = opts.placement || (variant.setup && variant.setup.placement) || [];
const highlights = new Set(opts.highlights || (variant.id === "king-of-the-hill" ? ["d4", "d5", "e4", "e5"] : []));
if (b0.shape === "points") {
return renderPointsBoard(files, ranks, placement, flipped, variant.id);
}
if (b0.shape === "cross") {
return renderCrossBoard();
}
if (b0.shape === "hex") {
return renderHexBoard();
}
if (b0.shape === "circular") {
return renderCircularBoard();
}
const sqSize = 44;
const pad = 22;
const boardW = files * sqSize;
const boardH = ranks * sqSize;
const totalW = boardW + pad * 2;
const totalH = boardH + pad * 2;
let squaresHtml = "";
for (let row = 0; row < ranks; row++) {
const r = flipped ? row + 1 : ranks - row;
for (let col = 0; col < files; col++) {
const f = flipped ? files - 1 - col : col;
const x = pad + col * sqSize;
const y = pad + row * sqSize;
const isLight = (f + r) % 2 === 1;
const sqName = String.fromCharCode(97 + f) + r;
const isHi = highlights.has(sqName);
const fill = isHi
? isLight
? "#d7b971"
: "#8f6f2b"
: isLight
? "#ede2c8"
: "#2d5841";
squaresHtml += `<rect x="${x}" y="${y}" width="${sqSize}" height="${sqSize}" fill="${fill}" data-sq="${sqName}"/>`;
}
}
let coordsHtml = "";
for (let col = 0; col < files; col++) {
const f = flipped ? files - 1 - col : col;
const ch = String.fromCharCode(97 + f);
const x = pad + col * sqSize + sqSize / 2;
coordsHtml += coordVector(ch, x, pad + boardH + 11);
}
for (let row = 0; row < ranks; row++) {
const r = flipped ? row + 1 : ranks - row;
const y = pad + row * sqSize + sqSize / 2;
coordsHtml += coordVector(r, pad - 11, y);
}
const diffMode = Boolean(opts.diffMode);
const dropRank = opts.dropRank != null ? Number(opts.dropRank) : null;
const plBySq = {};
for (const it of placement) plBySq[it.sq] = it;

let diffOverlayHtml = "";
if (diffMode) {
  // Shade extra files/ranks outside 8x8 and draw standard 8x8 outline on non-8x8 boards
  if (files !== 8 || ranks !== 8) {
    for (let row = 0; row < ranks; row++) {
      const r = flipped ? row + 1 : ranks - row;
      for (let col = 0; col < files; col++) {
        const f = flipped ? files - 1 - col : col;
        if (f >= 8 || r > 8) {
          diffOverlayHtml += `<rect x="${pad + col * sqSize}" y="${pad + row * sqSize}" width="${sqSize}" height="${sqSize}" fill="rgba(229,195,114,0.28)"/>`;
        }
      }
    }
    const oFiles = Math.min(files, 8), oRanks = Math.min(ranks, 8);
    const ox = flipped ? pad + (files - oFiles) * sqSize : pad;
    const oy = flipped ? pad : pad + (ranks - oRanks) * sqSize;
    diffOverlayHtml += `<rect x="${ox + 1}" y="${oy + 1}" width="${oFiles * sqSize - 2}" height="${oRanks * sqSize - 2}" fill="none" stroke="#e5c372" stroke-width="2.5" stroke-dasharray="7 5"/>`;
  }
  // Missing standard pieces (dashed outline) & moved-piece ghosts + arrows
  const unmatchedStd = [];
  const unmatchedNew = [];
  for (const s of STD_START_LIST) {
    const pos = parseSquare(s.sq);
    if (!pos || pos.file >= files || pos.rank > ranks) continue;
    const cur = plBySq[s.sq];
    if (!cur || cur.p !== s.p || cur.c !== s.c) {
      unmatchedStd.push(s);
    }
  }
  for (const it of placement) {
    const std = STD_START_MAP[it.sq];
    if (!std || std.p !== it.p || std.c !== it.c) {
      unmatchedNew.push(it);
    }
  }
  const usedNew = new Set();
  for (const s of unmatchedStd) {
    const sp = parseSquare(s.sq);
    const sc = flipped ? files - 1 - sp.file : sp.file;
    const sr = flipped ? sp.rank - 1 : ranks - sp.rank;
    const sx = pad + sc * sqSize, sy = pad + sr * sqSize;
    // Try to pair with a same-piece moved elsewhere
    const matchIdx = unmatchedNew.findIndex((n, i) => !usedNew.has(i) && n.p === s.p && n.c === s.c);
    if (matchIdx !== -1) {
      usedNew.add(matchIdx);
      const target = unmatchedNew[matchIdx];
      const tp = parseSquare(target.sq);
      if (tp && tp.file < files && tp.rank <= ranks) {
        const tc = flipped ? files - 1 - tp.file : tp.file;
        const tr = flipped ? tp.rank - 1 : ranks - tp.rank;
        const tx = pad + tc * sqSize + sqSize / 2, ty = pad + tr * sqSize + sqSize / 2;
        diffOverlayHtml += `<g opacity="0.32" transform="translate(${sx}, ${sy}) scale(${(sqSize / 45).toFixed(4)})">${piecePaths(s.p, s.c)}</g>`;
        diffOverlayHtml += `<line x1="${sx + sqSize / 2}" y1="${sy + sqSize / 2}" x2="${tx}" y2="${ty}" stroke="#e5c372" stroke-width="2.4" stroke-dasharray="4 3" marker-end="url(#cv-diff-arrow)"/>`;
      }
    } else {
      // Missing standard piece -> dashed outline
      diffOverlayHtml += `<circle cx="${sx + sqSize / 2}" cy="${sy + sqSize / 2}" r="${(sqSize * 0.36).toFixed(1)}" fill="none" stroke="#e69d95" stroke-width="2" stroke-dasharray="4 3"/>`;
    }
  }
}

let piecesHtml = "";
for (const item of placement) {
const pos = parseSquare(item.sq);
if (!pos || pos.file < 0 || pos.file >= files || pos.rank < 1 || pos.rank > ranks) continue;
const col = flipped ? files - 1 - pos.file : pos.file;
const row = flipped ? pos.rank - 1 : ranks - pos.rank;
const x = pad + col * sqSize;
const y = pad + row * sqSize;
const colorKey = item.p === "D" && pieceKindsFor(variant).D === "duck" ? "n" : item.c === "b" ? "b" : "w";
const std = STD_START_MAP[item.sq];
const isNewOrMoved = diffMode && (!std || std.p !== item.p || std.c !== item.c);
const dropCls = dropRank != null && pos.rank === dropRank ? " cv-piece-drop" : "";
const ringHtml = isNewOrMoved ? `<circle cx="${x + sqSize / 2}" cy="${y + sqSize / 2}" r="${(sqSize * 0.43).toFixed(1)}" fill="none" stroke="#e5c372" stroke-width="2.4"/>` : "";
piecesHtml += `${ringHtml}<g class="cv-piece-tap${dropCls}" transform="translate(${x}, ${y}) scale(${(sqSize / 45).toFixed(4)})" filter="url(#cv-pc-sh)" data-piece="${item.p}" data-color="${colorKey}">${pieceInner(item.p, colorKey, variant, { flipped, promoted: item.promoted })}</g>`;
}
const label = `${variant.name} starting position on a ${files} by ${ranks} board${flipped ? " (flipped for Black)" : ""}${diffMode ? " with standard chess diff overlay" : ""}`;
return `
<svg class="cv-board-svg" viewBox="0 0 ${totalW} ${totalH}" role="img" aria-label="${label}">
<defs>
  <marker id="cv-diff-arrow" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
    <path d="M 0 1 L 8 5 L 0 9 z" fill="#e5c372"/>
  </marker>
</defs>
<defs><linearGradient id="cv-walnut-bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#3c2618"/><stop offset="55%" stop-color="#24170f"/><stop offset="100%" stop-color="#170f0a"/></linearGradient><filter id="cv-pc-sh" x="-15%" y="-10%" width="130%" height="130%"><feDropShadow dx="0" dy="1.4" stdDeviation="1.1" flood-color="#050806" flood-opacity="0.48"/></filter></defs><rect x="0" y="0" width="${totalW}" height="${totalH}" rx="12" fill="url(#cv-walnut-bg)" stroke="#d8b35e" stroke-opacity="0.52" stroke-width="1.8"/><rect x="${pad - 2.5}" y="${pad - 2.5}" width="${boardW + 5}" height="${boardH + 5}" rx="3" fill="none" stroke="#d8b35e" stroke-opacity="0.35" stroke-width="1"/>
<rect x="${pad - 2}" y="${pad - 2}" width="${boardW + 4}" height="${boardH + 4}" fill="none" stroke="#c9a24a" stroke-opacity="0.5" stroke-width="1.2"/>
${squaresHtml}
${diffOverlayHtml}
${coordsHtml}
${piecesHtml}
</svg>`;
}
function renderCircularBoard() {
const cx = 210, cy = 210;
const radii = [56, 92, 128, 164, 200];
let paths = "";
for (let ring = 0; ring < 4; ring++) {
const rIn = radii[ring], rOut = radii[ring + 1];
for (let w = 0; w < 16; w++) {
const a0 = (w * 22.5 - 90) * (Math.PI / 180);
const a1 = ((w + 1) * 22.5 - 90) * (Math.PI / 180);
const x0o = cx + rOut * Math.cos(a0), y0o = cy + rOut * Math.sin(a0);
const x1o = cx + rOut * Math.cos(a1), y1o = cy + rOut * Math.sin(a1);
const x1i = cx + rIn * Math.cos(a1), y1i = cy + rIn * Math.sin(a1);
const x0i = cx + rIn * Math.cos(a0), y0i = cy + rIn * Math.sin(a0);
const isLight = (ring + w) % 2 === 0;
const fill = isLight ? "#dfd6c3" : "#2b4637";
const d = `M ${x0o.toFixed(1)} ${y0o.toFixed(1)} A ${rOut} ${rOut} 0 0 1 ${x1o.toFixed(1)} ${y1o.toFixed(1)} L ${x1i.toFixed(1)} ${y1i.toFixed(1)} A ${rIn} ${rIn} 0 0 0 ${x0i.toFixed(1)} ${y0i.toFixed(1)} Z`;
paths += `<path d="${d}" fill="${fill}" stroke="#181410" stroke-width="0.9"/>`;
}
}
return `
<svg class="cv-board-svg" viewBox="0 0 420 420" role="img" aria-label="64-square Circular Chess board with 4 concentric rings of 16 wedges">
<rect x="0" y="0" width="420" height="420" rx="10" fill="#181410" stroke="#c9a24a" stroke-opacity="0.35" stroke-width="1.5"/>
${paths}
<circle cx="210" cy="210" r="54" fill="#141813" stroke="#c9a24a" stroke-opacity="0.5" stroke-width="1.2"/>
<text x="210" y="207" text-anchor="middle" class="cv-coord" fill="#cfa651">4 RINGS</text>
<text x="210" y="222" text-anchor="middle" class="cv-coord">64 SQUARES</text>
</svg>`;
}
function renderHexBoard() {
const R = 17;
const cx0 = 210, cy0 = 210;
const shades = ["#dfd6c3", "#6d8c74", "#2b4637"];
let polys = "";
for (let q = -5; q <= 5; q++) {
for (let r = -5; r <= 5; r++) {
const s = -q - r;
if (Math.abs(s) > 5) continue;
const cx = cx0 + R * 1.5 * q;
const cy = cy0 + R * Math.sqrt(3) * (r + q / 2);
const pts = [];
for (let i = 0; i < 6; i++) {
const ang = (Math.PI / 180) * (60 * i);
pts.push(`${(cx + R * Math.cos(ang)).toFixed(1)},${(cy + R * Math.sin(ang)).toFixed(1)}`);
}
const shade = shades[((q - r) % 3 + 3) % 3];
polys += `<polygon points="${pts.join(" ")}" fill="${shade}" stroke="#181410" stroke-width="0.9"/>`;
}
}
return `
<svg class="cv-board-svg" viewBox="0 0 420 420" role="img" aria-label="Gliński 91-cell three-color hexagonal chessboard">
<rect x="0" y="0" width="420" height="420" rx="10" fill="#181410" stroke="#c9a24a" stroke-opacity="0.35" stroke-width="1.5"/>
${polys}
<text x="210" y="408" text-anchor="middle" class="cv-coord">91 hexes · 3 shades · 3 Bishops per side</text>
</svg>`;
}
function renderCrossBoard() {
const n = 14, sq = 28, pad = 16;
const total = n * sq + pad * 2;
let rects = "";
for (let r = 0; r < n; r++) {
for (let c = 0; c < n; c++) {
const inCorner = (r < 3 && c < 3) || (r < 3 && c >= 11) || (r >= 11 && c < 3) || (r >= 11 && c >= 11);
if (inCorner) continue;
const isLight = (r + c) % 2 === 0;
let fill = isLight ? "#dfd6c3" : "#2b4637";
if (r >= 12) fill = isLight ? "#e6c9c4" : "#6e2c26"; // Red bottom
else if (r <= 1) fill = isLight ? "#eae1be" : "#806b22"; // Yellow top
else if (c <= 1) fill = isLight ? "#c6d6e6" : "#24476e"; // Blue left
else if (c >= 12) fill = isLight ? "#c8e0cc" : "#225734"; // Green right
rects += `<rect x="${pad + c * sq}" y="${pad + r * sq}" width="${sq}" height="${sq}" fill="${fill}" stroke="#181410" stroke-opacity="0.2" stroke-width="0.6"/>`;
}
}
const labels = `
<text x="${total / 2}" y="${total - 4}" text-anchor="middle" class="cv-coord" fill="#f2a69e">RED (1st)</text>
<text x="${total / 2}" y="12" text-anchor="middle" class="cv-coord" fill="#f0d981">YELLOW (3rd)</text>
<text x="10" y="${total / 2}" text-anchor="middle" class="cv-coord" fill="#8ec2f0" transform="rotate(-90 10 ${total / 2})">BLUE (2nd)</text>
<text x="${total - 10}" y="${total / 2}" text-anchor="middle" class="cv-coord" fill="#8fe0a8" transform="rotate(90 ${total - 10} ${total / 2})">GREEN (4th)</text>
`;
return `
<svg class="cv-board-svg" viewBox="0 0 ${total} ${total}" role="img" aria-label="160-square Four-Player Chess cross board">
<rect x="0" y="0" width="${total}" height="${total}" rx="10" fill="#181410" stroke="#c9a24a" stroke-opacity="0.35" stroke-width="1.5"/>
${rects}
${labels}
</svg>`;
}
// Lines-and-points boards (xiangqi, janggi). Pieces stand on the intersections, so point (col,row) sits at the
// centre of grid cell (col,row): one layout serves the diagram, the 2D play board and the 3D texture.
// Units: 1 = the distance between two neighbouring points; (0,0) is the top-left point as seen on screen.
function pointsLayout(files, ranks, variantId) {
const lines = [];
const xq = files === 9 && ranks === 10;
const river = xq && !/janggi/i.test(String(variantId || ""));
const riverTop = Math.floor(ranks / 2) - 1; // row index just above the river
for (let r = 0; r < ranks; r++) lines.push([0, r, files - 1, r]);
for (let f = 0; f < files; f++) {
if (river && f > 0 && f < files - 1) {
lines.push([f, 0, f, riverTop]);
lines.push([f, riverTop + 1, f, ranks - 1]);
} else {
lines.push([f, 0, f, ranks - 1]);
}
}
const palaces = [];
if (xq) {
palaces.push([3, 0], [3, ranks - 3]);
for (const [c, r] of palaces) {
lines.push([c, r, c + 2, r + 2]);
lines.push([c + 2, r, c, r + 2]);
}
}
// Xiangqi boards mark the cannon and soldier points with small corner brackets.
const marks = [];
if (river) {
for (const r of [2, ranks - 3]) { marks.push([1, r], [files - 2, r]); }
for (const r of [3, ranks - 4]) { for (let f = 0; f < files; f += 2) marks.push([f, r]); }
}
return { files, ranks, lines, marks, river: river ? { top: riverTop, label: ["楚 河", "漢 界"] } : null };
}
const CJK_SERIF = "'Songti SC','STSong','Noto Serif SC','Noto Serif CJK SC','Source Han Serif SC','SimSun',serif";
// SVG markup for the board lines. x(col) and y(row) give the pixel centre of a point; step is the pixel spacing.
function pointsLinesSVG(L, x, y, step, style) {
const s = style || {};
const ink = s.ink || "#5b3f22";
const w = s.width || Math.max(1, step * 0.03);
let out = `<g stroke="${ink}" stroke-width="${w}" stroke-linecap="square" fill="none"${s.attrs || ""}>`;
for (const [c1, r1, c2, r2] of L.lines) out += `<line x1="${x(c1)}" y1="${y(r1)}" x2="${x(c2)}" y2="${y(r2)}"/>`;
// outer frame, set a little outside the edge lines as on printed boards
const fx = Math.min(x(0), x(L.files - 1)), fy = Math.min(y(0), y(L.ranks - 1));
const fw = Math.abs(x(L.files - 1) - x(0)), fh = Math.abs(y(L.ranks - 1) - y(0));
const o = step * 0.09;
out += `<rect x="${fx - o}" y="${fy - o}" width="${fw + 2 * o}" height="${fh + 2 * o}" stroke-width="${w * 1.8}"/>`;
const g = step * 0.07, a = step * 0.17;
for (const [c, r] of L.marks) {
for (const dx of [-1, 1]) for (const dy of [-1, 1]) {
if ((c === 0 && dx < 0) || (c === L.files - 1 && dx > 0)) continue;
const px = x(c) + dx * g, py = y(r) + dy * g;
out += `<path d="M${px + dx * a} ${py}H${px}V${py + dy * a}"/>`;
}
}
out += `</g>`;
if (L.river) {
const cy = (y(L.river.top) + y(L.river.top + 1)) / 2;
const fs = step * 0.46;
const lx = (x(1) + x(3)) / 2, rx = (x(L.files - 4) + x(L.files - 2)) / 2;
out += `<g fill="${s.label || ink}" fill-opacity="0.78" font-family="${CJK_SERIF}" font-size="${fs.toFixed(1)}" font-weight="700" text-anchor="middle" dominant-baseline="central" aria-hidden="true">`;
out += `<text x="${lx}" y="${cy}">${L.river.label[0]}</text><text x="${rx}" y="${cy}">${L.river.label[1]}</text></g>`;
}
return out;
}
// The same drawing on a 2D canvas (for the 3D board's texture). ppu = pixels per unit, m = margin in units.
function drawPointsCanvas(ctx, L, ppu, style) {
const s = style || {};
const ink = s.ink || "#4a3019";
const X = (c) => (c + 0.5) * ppu, Y = (r) => (r + 0.5) * ppu;
ctx.save();
ctx.strokeStyle = ink;
ctx.lineCap = "square";
ctx.lineWidth = Math.max(2, ppu * 0.035);
ctx.beginPath();
for (const [c1, r1, c2, r2] of L.lines) { ctx.moveTo(X(c1), Y(r1)); ctx.lineTo(X(c2), Y(r2)); }
ctx.stroke();
const o = ppu * 0.09;
ctx.lineWidth = Math.max(3, ppu * 0.06);
ctx.strokeRect(X(0) - o, Y(0) - o, X(L.files - 1) - X(0) + 2 * o, Y(L.ranks - 1) - Y(0) + 2 * o);
ctx.lineWidth = Math.max(2, ppu * 0.035);
const g = ppu * 0.07, a = ppu * 0.17;
ctx.beginPath();
for (const [c, r] of L.marks) {
for (const dx of [-1, 1]) for (const dy of [-1, 1]) {
if ((c === 0 && dx < 0) || (c === L.files - 1 && dx > 0)) continue;
const px = X(c) + dx * g, py = Y(r) + dy * g;
ctx.moveTo(px + dx * a, py); ctx.lineTo(px, py); ctx.lineTo(px, py + dy * a);
}
}
ctx.stroke();
if (L.river) {
const cy = (Y(L.river.top) + Y(L.river.top + 1)) / 2;
ctx.fillStyle = s.label || ink;
ctx.globalAlpha = 0.8;
ctx.font = `700 ${Math.round(ppu * 0.46)}px ${CJK_SERIF}`;
ctx.textAlign = "center";
ctx.textBaseline = "middle";
ctx.fillText(L.river.label[0], (X(1) + X(3)) / 2, cy);
ctx.fillText(L.river.label[1], (X(L.files - 4) + X(L.files - 2)) / 2, cy);
}
ctx.restore();
}
function renderPointsBoard(files, ranks, placement, flipped, variantId) {
const step = 42;
const pad = 31;
const w = (files - 1) * step + pad * 2;
const h = (ranks - 1) * step + pad * 2;
const L = pointsLayout(files, ranks, variantId);
const lines = pointsLinesSVG(L, (c) => pad + c * step, (r) => pad + r * step, step, { ink: "#6b4f2c", width: 1.3 });
let pieces = "";
for (const item of placement) {
const pos = parseSquare(item.sq);
if (!pos) continue;
const col = flipped ? files - 1 - pos.file : pos.file;
const row = flipped ? pos.rank - 1 : ranks - pos.rank;
const cx = pad + col * step;
const cy = pad + row * step;
const colorKey = item.c === "b" ? "b" : "w";
const tok = tokenArt(variantId, item.p, colorKey);
if (tok) {
  pieces += `<g class="cv-piece-tap" data-piece="${item.p}" data-color="${colorKey}"><image href="${tok}" x="${cx - 19}" y="${cy - 19}" width="38" height="38"/></g>`;
} else {
  pieces += `<g class="cv-piece-tap" transform="translate(${cx - 17}, ${cy - 17}) scale(0.75)" data-piece="${item.p}" data-color="${colorKey}">${piecePaths(item.p, colorKey)}</g>`;
}
}
return `
<svg class="cv-board-svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="${files} by ${ranks} points board">
<rect x="0" y="0" width="${w}" height="${h}" rx="10" fill="#e3cf9f" stroke="#c9a24a" stroke-width="1.5"/>
${lines}
${pieces}
</svg>`;
}
function renderMoveMiniSVG(betza, code) {
const b = String(betza || "");
const n = (b.includes("C") || b.includes("Z") || b.includes("G")) ? 7 : 5;
const mid = Math.floor(n / 2);
const sq = n === 7 ? 14 : 18;
const total = n * sq + 4;
const targets = new Set();
function mark(df, dr) {
const c = mid + df, r = mid - dr;
if (c >= 0 && c < n && r >= 0 && r < n) targets.add(`${c},${r}`);
}
function ray(df, dr, minStep) {
for (let k = minStep || 1; k < n; k++) mark(df * k, dr * k);
}
if (b.includes("Q") || b.includes("R")) { ray(1,0); ray(-1,0); ray(0,1); ray(0,-1); }
if (b.includes("Q") || b.includes("B")) { ray(1,1); ray(-1,1); ray(1,-1); ray(-1,-1); }
if (b.includes("N")) {
[[1,2],[2,1],[-1,2],[-2,1],[1,-2],[2,-1],[-1,-2],[-2,-1]].forEach(([x,y]) => mark(x,y));
}
if (b.includes("C")) {
[[1,3],[3,1],[-1,3],[-3,1],[1,-3],[3,-1],[-1,-3],[-3,-1]].forEach(([x,y]) => mark(x,y));
}
if (b.includes("W") && !b.includes("fW") && !b.includes("fsW")) {
[[1,0],[-1,0],[0,1],[0,-1]].forEach(([x,y]) => mark(x,y));
}
if (b.includes("fW")) mark(0,1);
if (b.includes("fsW")) { mark(0,1); mark(1,0); mark(-1,0); }
if (b.includes("F") && !b.includes("fF")) {
[[1,1],[-1,1],[1,-1],[-1,-1]].forEach(([x,y]) => mark(x,y));
}
if (b.includes("fF")) { mark(1,1); mark(-1,1); }
if (b.includes("A")) { [[2,2],[-2,2],[2,-2],[-2,-2]].forEach(([x,y]) => mark(x,y)); }
if (b.includes("D")) { [[2,0],[-2,0],[0,2],[0,-2]].forEach(([x,y]) => mark(x,y)); }
if (b.includes("K")) {
for (let dx=-1; dx<=1; dx++) for (let dy=-1; dy<=1; dy++) if (dx||dy) mark(dx,dy);
}
if (b === "*") {
for (let x=0; x<n; x++) for (let y=0; y<n; y++) if (x!==mid || y!==mid) targets.add(`${x},${y}`);
}
let rects = "";
for (let r = 0; r < n; r++) {
for (let c = 0; c < n; c++) {
const isLight = (r + c) % 2 === 0;
const fill = isLight ? "#dfd6c3" : "#2b4637";
const x = 2 + c * sq, y = 2 + r * sq;
rects += `<rect x="${x}" y="${y}" width="${sq}" height="${sq}" fill="${fill}"/>`;
if (c === mid && r === mid) {
rects += `<circle cx="${x + sq/2}" cy="${y + sq/2}" r="${(sq*0.34).toFixed(1)}" fill="#cfa651" stroke="#181b16" stroke-width="1"/>`;
} else if (targets.has(`${c},${r}`)) {
rects += `<circle cx="${x + sq/2}" cy="${y + sq/2}" r="${(sq*0.22).toFixed(1)}" fill="#e5c372"/>`;
}
}
}
return `<svg class="move-mini-svg" viewBox="0 0 ${total} ${total}" width="76" height="76" role="img" aria-label="Movement diagram for ${code || 'piece'}"><rect x="0" y="0" width="${total}" height="${total}" rx="6" fill="#181410"/>${rects}</svg>`;
}
function randomOppositeBishopRank() {
const rank = new Array(8).fill(null);
const lightIdx = [1, 3, 5, 7][Math.floor(Math.random() * 4)];
const darkIdx = [0, 2, 4, 6][Math.floor(Math.random() * 4)];
rank[lightIdx] = "B";
rank[darkIdx] = "B";
const rest = ["K", "Q", "R", "R", "N", "N"];
for (let i = rest.length - 1; i > 0; i--) {
const j = Math.floor(Math.random() * (i + 1));
[rest[i], rest[j]] = [rest[j], rest[i]];
}
let k = 0;
for (let i = 0; i < 8; i++) if (!rank[i]) rank[i] = rest[k++];
return rank;
}
function randomTranscendental() {
const wRank = randomOppositeBishopRank();
const bRank = randomOppositeBishopRank();
const files = "abcdefgh";
const placement = [];
for (let i = 0; i < 8; i++) {
const f = files[i];
placement.push({ sq: `${f}1`, p: wRank[i], c: "w" });
placement.push({ sq: `${f}2`, p: "P", c: "w" });
placement.push({ sq: `${f}7`, p: "P", c: "b" });
placement.push({ sq: `${f}8`, p: bRank[i], c: "b" });
}
return { wRank, bRank, placement };
}
function renderKindSVG(kind, colorKey, size) {
const px = size || 32;
return `<svg class="cv-piece-svg" viewBox="0 0 45 45" width="${px}" height="${px}" aria-hidden="true">${fairyPaths(kind, colorKey) || piecePaths(kind, colorKey)}</svg>`;
}
global.CVBoard = {
renderBoardSVG,
renderPieceSVG,
rulePieceSVG,
renderKindSVG,
pieceKindsFor,
fairyKinds: Object.keys(FAIRY2D),
tokenArt,
chess960FromNumber,
randomTranscendental,
renderMoveMiniSVG,
pointsLayout,
pointsLinesSVG,
drawPointsCanvas
};
})(typeof window !== "undefined" ? window : globalThis);
