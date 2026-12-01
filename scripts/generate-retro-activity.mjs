// Draws the retro "disk scan" activity map from the public GitHub contribution calendar.
//
//   node scripts/generate-retro-activity.mjs [output.svg]     (default: assets/retro/activity.svg)
//
// The output only changes when contributions change, so a scheduled run creates no empty commits.
// If the calendar cannot be read, the script fails and leaves the existing file untouched.

import { writeFile, mkdir } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const USER = "abhi-v-10";
const MONO = "'IBM Plex Mono',Consolas,'Courier New',monospace";
const INK = "#2B2822", PAPER = "#F4EFE1", MUTED = "#6C6554", RED = "#C8654A";
const HEAT = ["#E2DCCB", "#9DB5A0", "#6F9279", "#4A7258", "#2C533A"];

export async function fetchCalendar() {
  const res = await fetch(`https://github.com/users/${USER}/contributions`, {
    headers: { "User-Agent": "profile-readme-assets", Accept: "text/html" },
  });
  if (!res.ok) throw new Error(`contributions -> HTTP ${res.status}`);
  const html = await res.text();
  const tips = new Map();
  for (const m of html.matchAll(/<tool-tip[^>]*\sfor="([^"]+)"[^>]*>([^<]*)<\/tool-tip>/g)) {
    const n = /^(\d[\d,]*) contribution/.exec(m[2].trim());
    tips.set(m[1], n ? Number(n[1].replace(/,/g, "")) : 0);
  }
  const days = [];
  for (const [tag] of html.matchAll(/<td\b[^>]*ContributionCalendar-day[^>]*>/g)) {
    const date = /data-date="([^"]+)"/.exec(tag)?.[1];
    const level = /data-level="(\d)"/.exec(tag)?.[1];
    const id = /\sid="([^"]+)"/.exec(tag)?.[1];
    if (date && level !== undefined) days.push({ date, level: Number(level), count: tips.get(id) ?? 0 });
  }
  days.sort((a, b) => a.date.localeCompare(b.date));
  const total = /(\d[\d,]*)\s+contributions\s+in the last year/.exec(html.replace(/\s+/g, " "));
  if (days.length < 300 || !total) throw new Error("contribution calendar could not be parsed");
  return { days, total: Number(total[1].replace(/,/g, "")) };
}

export function renderActivity(cal) {
  const days = cal.days.slice(-371);
  const off = new Date(days[0].date + "T00:00:00Z").getUTCDay();
  const text = (x, y, s, size, fill = INK, anchor = "start", weight = 400) =>
    `<text x="${x}" y="${y}" font-family="${MONO}" font-size="${size}" font-weight="${weight}" text-anchor="${anchor}" fill="${fill}">${s}</text>`;

  let b = `<rect x="10" y="10" width="688" height="220" fill="#00000033"/><rect x="2" y="2" width="688" height="220" fill="${PAPER}" stroke="${INK}" stroke-width="3"/>`;
  for (let i = 0; i < 4; i++) b += `<rect x="12" y="${11 + i * 6}" width="668" height="2" fill="${INK}"/>`;
  b += `<rect x="276" y="5" width="140" height="30" fill="${PAPER}"/>${text(346, 26, "ACTIVITY.MAP", 16, INK, "middle", 700)}<rect x="2" y="37" width="688" height="3" fill="${INK}"/>`;

  let col = -1;
  days.forEach((d, i) => {
    const idx = i + off;
    if (idx >= 371) return;
    col = Math.floor(idx / 7);
    b += `<rect x="${26 + col * 12}" y="${58 + (idx % 7) * 16}" width="10" height="13" fill="${HEAT[d.level]}"/>`;
  });
  b += `<rect class="head" x="24" y="55" width="14" height="115" fill="none" stroke="${RED}" stroke-width="2.5"/>`;

  const last = [...days].reverse().find((d) => d.count > 0);
  const lastLabel = last
    ? new Date(last.date + "T00:00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" })
    : "none";
  b += text(24, 201, `${cal.total} contributions in the last year`, 16, INK, "start", 700);
  b += text(668, 201, `last: ${lastLabel}`, 15, MUTED, "end");

  const title = `${cal.total} contributions in the last year. Most recent: ${lastLabel}.`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 700 232" width="700" height="232" role="img" aria-label="${title}">
<title>${title}</title>
<style>.head{animation:read 8s steps(${col}) infinite}@keyframes read{to{transform:translateX(${col * 12}px)}}@media (prefers-reduced-motion:reduce){.head{display:none}}</style>
${b}
</svg>`;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
  const file = resolve(process.argv[2] ?? resolve(root, "assets", "retro", "activity.svg"));
  const cal = await fetchCalendar();
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, renderActivity(cal));
  console.log(`wrote ${file} (${cal.total} contributions)`);
}
