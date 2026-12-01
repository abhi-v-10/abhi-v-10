// Builds the profile README and its retro-computer artwork (SVG + CSS only).
//
//   node scripts/build-retro-profile.mjs
//
// Edit the text here, run the script, commit README.md and assets/retro/.
// The activity map is also refreshed on a schedule by .github/workflows/profile-assets.yml.

import { writeFile, mkdir } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { fetchCalendar, renderActivity } from "./generate-retro-activity.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = resolve(ROOT, "assets", "retro");
const esc = (v) => String(v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const MONO = "'IBM Plex Mono',Consolas,'Courier New',monospace";
const C = {
  case: "#D9D0BC", caseHi: "#EDE6D6", caseLo: "#B6AC96", ink: "#2B2822", screen: "#1D211E", text: "#E6E0CC",
  dim: "#928D7C", green: "#A7C08A", amber: "#E0B063", red: "#C8654A", paper: "#F4EFE1",
};

const text = (x, y, s, { size = 18, fill = C.ink, weight = 400, anchor = "start", extra = "" } = {}) =>
  `<text x="${x}" y="${y}" font-family="${MONO}" font-size="${size}" font-weight="${weight}" text-anchor="${anchor}" fill="${fill}" xml:space="preserve" ${extra}>${esc(s)}</text>`;
const rect = (x, y, w, h, fill, rx = 0, extra = "") => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" ${extra}/>`;
const line = `stroke="${C.ink}" stroke-width="3"`;
const svg = (w, h, title, body, css = "") =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${esc(title)}">
<title>${esc(title)}</title>${css ? `\n<style>${css}</style>` : ""}
${body}
</svg>`;

// 5x7 pixel letters (only the ones the name needs), so the banner renders the same everywhere
const FONT = {
  A: ["01110", "10001", "10001", "11111", "10001", "10001", "10001"], B: ["11110", "10001", "10001", "11110", "10001", "10001", "11110"],
  E: ["11111", "10000", "10000", "11110", "10000", "10000", "11111"], H: ["10001", "10001", "10001", "11111", "10001", "10001", "10001"],
  I: ["11111", "00100", "00100", "00100", "00100", "00100", "11111"], L: ["10000", "10000", "10000", "10000", "10000", "10000", "11111"],
  M: ["10001", "11011", "10101", "10101", "10001", "10001", "10001"], N: ["10001", "11001", "10101", "10011", "10001", "10001", "10001"],
  S: ["01111", "10000", "10000", "01110", "00001", "00001", "11110"], T: ["11111", "00100", "00100", "00100", "00100", "00100", "00100"],
  U: ["10001", "10001", "10001", "10001", "10001", "10001", "01110"], V: ["10001", "10001", "10001", "10001", "10001", "01010", "00100"],
  Y: ["10001", "10001", "01010", "00100", "00100", "00100", "00100"],
};
const pixels = (word, x, y, p, fill) =>
  [...word].map((ch, i) => FONT[ch].map((row, r) => [...row].map((bit, c) =>
    bit === "1" ? rect(x + (i * 6 + c) * p, y + r * p, p - 1, p - 1, fill) : "").join("")).join("")).join("");

// ---------- hero: CRT computer running `whoami` on a loop ----------
function hero() {
  const DUR = 18, pct = (s) => ((s / DUR) * 100).toFixed(2);
  let css = "", n = 0;
  // element is hidden until `at` seconds, then stays until the screen clears near the end of the loop
  const show = (at, body) => {
    const k = `k${n++}`;
    css += `.${k}{animation:${k} ${DUR}s step-end infinite}@keyframes ${k}{0%{opacity:0}${pct(at)}%{opacity:1}96%,100%{opacity:0}}\n`;
    return `<g class="${k}">${body}</g>`;
  };
  const X = 72, CW = 9.6, CMD = "whoami", PROMPT = "av@retro:~$ ";
  let s = show(0.2, text(X, 76, PROMPT.trimEnd(), { size: 16, fill: C.green }));
  const cx = X + PROMPT.length * CW;
  [...CMD].forEach((ch, i) => (s += show(1 + i * 0.22, text(cx + i * CW, 76, ch, { size: 16, fill: C.text }))));
  s += show(2.8, pixels("ABHISHYANTH", X, 94, 6, C.text));
  s += show(3.1, pixels("VEMULA", X, 146, 6, C.amber));
  s += show(3.5, text(X, 214, "AI backend developer", { size: 17, weight: 700, fill: C.text }));
  s += show(3.8, rect(X, 228, 456, 2, C.dim));
  const rows = [
    ["about", "I build APIs, AI agents and RAG."],
    ["stack", "Python · Django · FastAPI"],
    ["study", "B.Tech CSE, 2024–2028, GPA 9.3"],
    ["work", "AI Backend Intern, Nestafar"],
    ["award", "Best Team Member, NIAT Council"],
    ["status", "Open to internships and roles"],
  ];
  rows.forEach(([k, v], i) => (s += show(4.2 + i * 0.45, text(X, 256 + i * 25, k, { size: 16, fill: C.green }) + text(X + 84, 256 + i * 25, v, { size: 16, fill: i === 5 ? C.amber : C.text }))));
  s += show(7.4, text(X, 416, PROMPT.trimEnd(), { size: 16, fill: C.green }));
  let keys = `0%{transform:translate(${cx}px,63px)}`;
  [...CMD].forEach((_, i) => (keys += `${pct(1 + i * 0.22)}%{transform:translate(${cx + (i + 1) * CW}px,63px)}`));
  keys += `${pct(7.4)}%,100%{transform:translate(${cx}px,403px)}`;
  css += `.cur{animation:cur ${DUR}s step-end infinite}@keyframes cur{${keys}}
.blink{animation:blink 1s step-end infinite}@keyframes blink{50%{opacity:0}}
.led{animation:blink 2.4s step-end infinite}
@media (prefers-reduced-motion:reduce){*{animation:none!important}.cur{display:none}}`;

  let b = rect(20, 4, 560, 468, C.case, 24, line) + rect(32, 14, 536, 6, C.caseHi, 3);
  b += rect(40, 30, 520, 408, C.caseLo, 18, line) + rect(52, 42, 496, 384, C.screen, 12, line);
  b += s + `<g class="cur"><rect class="blink" width="9" height="17" fill="${C.text}"/></g>`;
  b += text(52, 461, "AV-86", { size: 15, weight: 700 }) + `<circle class="led" cx="540" cy="456" r="5" fill="${C.red}"/>`;
  b += [0, 1, 2, 3, 4].map((i) => rect(466 + i * 11, 448, 5, 16, C.caseLo, 2)).join("");
  b += rect(240, 472, 120, 16, C.caseLo, 0, line) + rect(190, 488, 220, 10, C.case, 4, line);
  b += `<path d="M60 508 H540 L576 566 H24 Z" fill="${C.case}" ${line} stroke-linejoin="round"/>`;
  for (let r = 0; r < 3; r++) {
    const left = 70 - r * 9, count = 14, w = (460 + r * 18) / count;
    for (let k = 0; k < count; k++) {
      if (r === 2 && k > 3 && k < 10) continue;
      b += rect((left + k * w + 2).toFixed(1), 516 + r * 16, (w - 4).toFixed(1), 11, C.paper, 2);
    }
    if (r === 2) b += rect((left + 4 * w + 2).toFixed(1), 548, (6 * w - 4).toFixed(1), 11, C.paper, 2);
  }
  return svg(600, 570, "A retro computer running whoami: Abhishyanth Vemula, AI backend developer. " + rows.map((r) => r[1]).join(" "), b, css);
}

// ---------- retro window chrome ----------
function frame(w, h, title) {
  let b = rect(10, 10, w - 14, h - 14, "#00000033") + rect(2, 2, w - 14, h - 14, C.paper, 0, line);
  for (let i = 0; i < 4; i++) b += rect(12, 11 + i * 6, w - 34, 2, C.ink);
  const tw = title.length * 10 + 28;
  b += rect((w - 12 - tw) / 2, 5, tw, 30, C.paper) + text((w - 12) / 2, 26, title, { size: 16, weight: 700, anchor: "middle" });
  b += rect(2, 37, w - 14, 3, C.ink);
  return b;
}
// headings carry the space that separates one section from the next
const heading = (cmd) => svg(700, 132, cmd,
  rect(2, 62, 696, 48, C.screen, 8, line) + text(20, 92, "av@retro:~$ ", { size: 17, fill: C.green }) + text(142, 92, cmd, { size: 17, fill: C.text }) +
  `<rect class="b" x="${142 + cmd.length * 10.2 + 8}" y="77" width="9" height="18" fill="${C.text}"/>`,
  `.b{animation:b 1s step-end infinite}@keyframes b{50%{opacity:0}}`);

// ---------- projects ----------
const PROJECTS = [
  ["jobseek", "JOBSEEK", "#2F6F5E", ["Job portal with search, applications and messaging,", "plus SeekBot, a FastAPI career agent."], "React · TypeScript · DRF · FastAPI", "https://github.com/abhi-v-10/JobSeek", "https://jobseek-topaz.vercel.app"],
  ["winios", "WINIOS", "#7A4040", ["Private clipboard between a Windows PC and an", "iPhone: text and images, tray app and Shortcuts."], "Rust · Windows · iOS Shortcuts · Tailscale", "https://github.com/abhi-v-10/WiniOS"],
  ["qpgen", "QP-GEN", "#B4553C", ["AI-native, CBSE-compliant question-paper", "generator. Team project."], "Django · Next.js · pgvector · OpenAI", "https://github.com/Paardhu22/qp-gen"],
  ["iris", "IRIS", "#3E5A8C", ["Reads invoices and receipts with OCR", "and builds a spending dashboard."], "Python · Flask · Tesseract · OpenCV", "https://github.com/abhi-v-10/IRIS", "https://iris-invoice.vercel.app"],
  ["eli5", "ELI5", "#A87A22", ["Chrome extension that rewrites hard text", "in plain words."], "Manifest V3 · FastAPI · Tesseract.js", "https://github.com/abhi-v-10/eli5"],
  ["scholaroid", "SCHOLAROID", "#6B4C7A", ["School management with dashboards for admins,", "teachers, students and parents."], "Django · PostgreSQL · Google OAuth2", "https://github.com/abhi-v-10/Scholaroid", "https://scholaroid-lms.vercel.app"],
];
const folderRow = ([, name, color, , stack]) => svg(640, 74, `${name} folder`,
  rect(8, 14, 628, 52, "#00000033") + rect(2, 8, 628, 52, C.paper, 0, line) +
  `<path d="M18 21h13l6 6h21v21H18Z" fill="${color}" ${line} stroke-linejoin="round"/>` +
  text(72, 40, name, { size: 18, weight: 700 }) + text(212, 40, stack, { size: 14, fill: "#5C5648" }) + text(612, 40, "▾", { size: 18, weight: 700, anchor: "end" }));
const projectWindow = ([, name, color, desc, stack]) => svg(640, 300, `${name}. ${desc.join(" ")} ${stack}.`,
  frame(640, 300, name) + rect(22, 58, 582, 80, color, 0, line) + text(40, 112, name, { size: 38, weight: 700, fill: C.paper }) +
  desc.map((l, i) => text(22, 174 + i * 28, l, { size: 17 })).join("") + text(22, 238, stack, { size: 15, fill: "#5C5648" }) +
  text(604, 270, "[ OPEN REPOSITORY ]", { size: 15, weight: 700, anchor: "end" }));

// ---------- tech stack: one floppy disk per category ----------
const DISKS = [
  ["LANGUAGES", "#3E5A8C", ["Python", "JavaScript", "TypeScript", "Rust", "C++", "C"]],
  ["BACKEND", "#2F6F5E", ["Django · DRF", "FastAPI · Flask", "FastMCP", "Node · Express", "Celery · JWT"]],
  ["AI", "#B4553C", ["OpenAI", "Gemini", "Claude", "Pydantic", "Retrieval"]],
  ["FRONTEND", "#A87A22", ["React", "Vite", "Tailwind CSS", "HTML · CSS", "Three.js"]],
  ["DATA", "#6B4C7A", ["PostgreSQL", "pgvector", "MongoDB", "SQLite", "Redis"]],
  ["TOOLS", "#4A4740", ["Git", "GitHub Actions", "Linux", "WebGL", "Blender"]],
];
// Small disks on a shelf; a drive loads them one at a time and the matching row lights up.
// Every row stays readable, so nobody has to wait for the loop.
function disks() {
  const N = DISKS.length, SLOT = 3.6, DUR = N * SLOT, pct = (s) => ((s / DUR) * 100).toFixed(2);
  const W = 64, H = 70, SLOT_Y = 196, X = (i) => 33 + i * 94;
  let css = "", shelf = "", rows = "";
  const SHORT = ["LANG", "API", "AI", "WEB", "DATA", "TOOLS"];
  DISKS.forEach(([name, color, items], i) => {
    const t = i * SLOT, dx = 268 - X(i);
    const home = "translate(0px,0px)", over = `translate(${dx}px,104px)`, inside = `translate(${dx}px,182px)`;
    css += `.d${i}{animation:d${i} ${DUR}s cubic-bezier(.5,0,.3,1) infinite}@keyframes d${i}{0%,${pct(t)}%{transform:${home}}${pct(t + 0.6)}%{transform:${over}}${pct(t + 1)}%,${pct(t + 2.6)}%{transform:${inside}}${pct(t + 3)}%{transform:${over}}${pct(t + 3.55)}%,100%{transform:${home}}}
.h${i}{opacity:0;animation:h${i} ${DUR}s step-end infinite}@keyframes h${i}{0%{opacity:0}${pct(t + 1)}%{opacity:1}${pct(t + 3)}%,100%{opacity:0}}\n`;
    const x = X(i);
    shelf += `<g class="d${i}"><path d="M${x} 14 H${x + W - 12} L${x + W} 26 V${14 + H} H${x}Z" fill="${color}" ${line} stroke-linejoin="round"/>${rect(x + 17, 15, 28, 18, C.caseLo)}${rect(x + 34, 18, 7, 12, color)}${rect(x + 7, 45, W - 14, 33, C.paper)}${text(x + W / 2, 66, SHORT[i], { size: 13, weight: 700, anchor: "middle" })}</g>`;
    const y = 262 + i * 26;
    rows += `<g class="h${i}">${rect(24, y - 17, 552, 24, C.text)}</g>`;
    const fitted = (ty, str, fill) => text(94, ty, str, { size: 13.5, fill, extra: `textLength="${Math.min(476, Math.round(str.length * 7.45))}" lengthAdjust="spacingAndGlyphs"` });
    const body = (fillName, fillItems) => text(34, y, SHORT[i], { size: 14, weight: 700, fill: fillName }) + fitted(y, items.join(", ").replaceAll(" · ", ", "), fillItems);
    rows += body(C.green, C.text) + `<g class="h${i}">${body(C.ink, C.ink)}</g>`;
  });
  css += `.led{animation:led .5s step-end infinite}@keyframes led{50%{opacity:.25}}
@media (prefers-reduced-motion:reduce){*{animation:none!important}}`;
  let b = `<clipPath id="above"><rect x="0" y="0" width="600" height="${SLOT_Y}"/></clipPath>`;
  b += rect(210, SLOT_Y - 6, 180, 38, C.case, 6, line) + rect(262, SLOT_Y - 2, 76, 6, C.ink) + `<circle class="led" cx="230" cy="${SLOT_Y + 18}" r="4" fill="${C.red}"/>` + text(368, SLOT_Y + 22, "A:", { size: 13, weight: 700, anchor: "end" });
  b += `<g clip-path="url(#above)">${shelf}</g>`;
  b += rect(14, 234, 572, 174, C.screen, 8, line) + rows;
  return svg(600, 416, "Tech stack. " + DISKS.map(([n, , i]) => `${n}: ${i.join(", ")}`).join(". "), b, css);
}

// ---------- contact buttons ----------
const BUTTONS = [
  ["github", "GITHUB", "https://github.com/abhi-v-10"],
  ["linkedin", "LINKEDIN", "https://www.linkedin.com/in/abhishyanth-v"],
  ["portfolio", "PORTFOLIO", "https://abhishyanth.xyz"],
  ["email", "EMAIL", "mailto:v.abhishyanth118@gmail.com"],
];
const button = (label) => {
  const w = label.length * 11 + 40;
  return svg(w, 46, label, rect(6, 6, w - 8, 38, C.ink) + rect(2, 2, w - 8, 38, C.case, 0, line) + text((w - 4) / 2, 27, label, { size: 17, weight: 700, anchor: "middle" }));
};

// ---------- build ----------
const cal = await fetchCalendar();
const files = {
  hero: hero(), "h-projects": heading("ls ~/projects"), "h-stack": heading("ls /disks/stack"), disks: disks(),
  "h-activity": heading("scandisk --activity"), "h-contact": heading("ping abhishyanth"), activity: renderActivity(cal),
};
for (const p of PROJECTS) {
  files[`row-${p[0]}`] = folderRow(p);
  files[`win-${p[0]}`] = projectWindow(p);
}
for (const [id, label] of BUTTONS) files[`btn-${id}`] = button(label);
await mkdir(OUT, { recursive: true });
for (const [name, content] of Object.entries(files)) await writeFile(resolve(OUT, `${name}.svg`), content);

// fixed pixel widths: GitHub shows each image at its drawn size and only shrinks it on small screens
const img = (f, alt, width) => `<img src="assets/retro/${f}.svg"${width ? ` width="${width}"` : ""} alt="${esc(alt)}">`;
const center = (inner) => `<p align="center">${inner}</p>`;
// <picture> stops GitHub from turning the folder image into a link, so a click opens the folder
const project = (p) => `<details>
<summary><picture>${img(`row-${p[0]}`, p[1], 600).replace("<img ", `<img align="middle" `)}</picture></summary>
<p align="center"><a href="${p[5]}">${img(`win-${p[0]}`, `${p[1]}: ${p[3].join(" ")} Open repository.`, 560)}</a>${p[6] ? `<br><a href="${p[6]}">${p[1]} live demo ↗</a>` : ""}</p>
</details>`;
const readme = [
  center(img("hero", "Retro computer running whoami: Abhishyanth Vemula, AI backend developer. Python, Django, FastAPI. B.Tech CSE 2024 to 2028, GPA 9.3. AI Backend Intern at Nestafar. Open to internships and roles.", 480)),
  center(img("h-projects", "Projects", 700)),
  `<div align="center">`,
  ...PROJECTS.map(project),
  "</div>",
  center(img("h-stack", "Tech stack", 700)),
  center(img("disks", "Tech stack. " + DISKS.map(([n, , i]) => `${n}: ${i.join(", ")}`).join(". "), 540)),
  center(img("h-activity", "Activity", 700)),
  center(img("activity", "Contribution activity map for the last year", 700)),
  center(img("h-contact", "Contact", 700)),
  center(BUTTONS.map(([id, label, href]) => `<a href="${href}">${img(`btn-${id}`, label)}</a>`).join("&nbsp;&nbsp;")),
  "<br>",
].join("\n\n");
await writeFile(resolve(ROOT, "README.md"), readme + "\n");
console.log(`wrote README.md and ${Object.keys(files).length} SVGs`);
