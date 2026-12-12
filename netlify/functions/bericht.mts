/* Level Up 5 · Wochenbericht für Eltern
   GET /api/bericht?id=VERBINDUNGS-WORT   – lesbarer Bericht (HTML), ?format=json für die Rohdaten
   Die App legt ihre Zusammenfassung im Speicher-Eintrag „lu5-bericht“ ab; über den Geräte-Abgleich liegt er
   im Sync-Speicher. Pro Woche wird ein Stand aufgehoben, damit der Bericht den Fortschritt zur Vorwoche zeigt. */
import { getStore } from "@netlify/blobs";

const ID_RE = /^[a-z0-9-]{8,60}$/;
type Row = { n: string; p: number | null; s?: number };
type Block = { n: string; r: Row[]; o: Row[] };
type Snap = {
  v: number; name?: string; t?: number;
  act: { d: string; c: Record<string, number>; p: boolean }[];
  stand: Block[];
  probes: { n: string; d: string; g: number; p: number | null }[];
  tests: { w: string; d: string }[];
  gram?: string; pts?: number; rank?: string; serie?: number; tage?: number;
};

const esc = (s: unknown) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c] as string));
const SUBJ: Record<string, string> = { math: "Mathe", en: "Englisch", de: "Deutsch", ek: "Erdkunde", nw: "NaWi", mu: "Musik" };
const fmtDate = (iso: string) => { const [y, m, d] = iso.split("-"); return `${+d}.${+m}.${y}`; };
const fmtDay = (iso: string) => new Date(iso + "T12:00:00Z").toLocaleDateString("de-DE", { weekday: "short", day: "numeric", month: "numeric", timeZone: "Europe/Berlin" });
const cls = (p: number | null) => (p === null ? "new" : p >= 80 ? "good" : p >= 50 ? "ok" : "weak");
const pct = (p: number | null) => (p === null ? "neu" : p + " %");

function weekKey(t: number) {
  const d = new Date(t + 3600_000);
  const day = (d.getUTCDay() + 6) % 7;
  d.setUTCDate(d.getUTCDate() - day);
  return d.toISOString().slice(0, 10);
}

function render(s: Snap, prev?: Snap): string {
  const name = s.name || "";
  const last7 = s.act.slice(-7), prev7 = s.act.slice(-14, -7);
  const mins = (x: Snap["act"][number]) => ["math", "en", "de", "ek", "nw", "mu"].reduce((n, k) => n + (x.c?.[k] || 0), 0);
  const sum = (a: Snap["act"]) => a.reduce((n, x) => n + mins(x), 0);
  const days = last7.filter((x) => mins(x) > 0).length, plan = last7.filter((x) => x.p).length;
  const per: Record<string, number> = {};
  last7.forEach((x) => Object.entries(x.c || {}).forEach(([k, v]) => { if (k !== "voc") per[k] = (per[k] || 0) + v; }));
  const updated = s.t ? new Date(s.t).toLocaleString("de-DE", { timeZone: "Europe/Berlin", weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" }) : "";
  const prevP: Record<string, number | null> = {};
  (prev?.stand || []).forEach((b) => b.r.concat(b.o).forEach((r) => { prevP[b.n + "|" + r.n] = r.p; }));

  let h = `<!DOCTYPE html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Lernstand${name ? " " + esc(name) : ""} – Level Up 5</title>
<style>body{font:16px/1.5 system-ui,-apple-system,sans-serif;max-width:720px;margin:0 auto;padding:16px;color:#1d2238;background:#f6f8fc}h1{font-size:1.4rem;margin:.2em 0}h2{font-size:1.1rem;margin:1.4em 0 .4em;border-bottom:2px solid #dfe5ef;padding-bottom:4px}small{color:#5b6378}ul{padding-left:1.2em}li{margin:.25em 0}.k{display:inline-block;min-width:3.2em;text-align:center;padding:1px 8px;border-radius:10px;font-size:.85rem;font-weight:600;margin-right:6px}.weak{background:#ffd9cf}.ok{background:#fff0c2}.good{background:#d3f3df}.new{background:#eceff4}.box{background:#fff;border-radius:14px;padding:10px 14px;margin:8px 0;box-shadow:0 1px 3px #0001}.up{color:#1f8a4c;font-size:.85rem}.down{color:#c0392b;font-size:.85rem}</style></head><body>`;
  h += `<h1>Lernstand${name ? " " + esc(name) : ""} · Level Up 5</h1><p><small>Stand: ${esc(updated)} (zuletzt geöffnet bzw. geübt)</small></p>`;

  h += `<h2>Übungszeit (letzte 7 Tage)</h2><div class="box"><p><b>${days} von 7 Tagen</b> geübt · <b>${sum(last7)} Minuten</b>${prev7.length ? ` (Woche davor: ${sum(prev7)} Min)` : ""} · Tagesplan geschafft an <b>${plan} Tagen</b>.</p>`;
  h += `<p>Nach Fach: ${Object.keys(per).length ? Object.entries(per).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${SUBJ[k] || k} ${v} Min`).join(" · ") : "–"}</p>`;
  h += `<p><small>${last7.map((x) => `${fmtDay(x.d)}: ${mins(x)} Min${x.p ? " ⭐" : ""}`).join(" · ")}</small></p>`;
  h += `<p><small>Fleiß-Serie: ${s.serie ?? 0} Tage · insgesamt ${s.tage ?? 0} Lerntage · Robo: ${esc(s.rank || "")} (${s.pts ?? 0} Punkte)</small></p></div>`;

  if (s.tests?.length) h += `<h2>Anstehende Arbeiten</h2><ul>${s.tests.map((t) => `<li>${fmtDate(t.d)}: ${esc(t.w)}</li>`).join("")}</ul>`;

  const weak: string[] = [];
  (s.stand || []).forEach((b) => b.r.forEach((r) => { if (!r.s && r.p !== null && r.p < 50) weak.push(`${esc(r.n)} <small>(${b.n.replace(/^\S+\s/, "")}, ${r.p} %)</small>`); }));
  h += `<h2>Was noch nicht sitzt</h2>` + (weak.length ? `<ul>${weak.map((w) => `<li>${w}</li>`).join("")}</ul>` : `<p>Kein aktuelles Thema unter 50 %. 👍</p>`);
  if (s.gram) h += `<p><small>Grammatik-Booster heute: ${esc(s.gram)}</small></p>`;

  h += `<h2>Lernstand nach Thema</h2>`;
  (s.stand || []).forEach((b) => {
    h += `<div class="box"><b>${esc(b.n)}</b><ul style="list-style:none;padding-left:0">` + b.r.map((r) => {
      const pv = prevP[b.n + "|" + r.n]; let d = "";
      if (pv !== undefined && pv !== null && r.p !== null && r.p !== pv) d = r.p > pv ? ` <span class="up">▲ ${r.p - pv}</span>` : ` <span class="down">▼ ${pv - r.p}</span>`;
      return `<li${r.s ? ' style="padding-left:1.4em"' : ""}><span class="k ${cls(r.p)}">${pct(r.p)}</span>${esc(r.n)}${d}</li>`;
    }).join("") + `</ul>` + (b.o?.length ? `<small>Ältere Themen: ${b.o.map((r) => `${esc(r.n)} ${pct(r.p)}`).join(" · ")}</small>` : "") + `</div>`;
  });
  if (prev) h += `<p><small>▲/▼ = Veränderung seit dem Stand der Vorwoche.</small></p>`;

  if (s.probes?.length) h += `<h2>Probe-HÜs und Probearbeiten (letzte 14 Tage)</h2><ul>${s.probes.sort((a, b) => (a.d < b.d ? 1 : -1)).map((p) => `<li>${fmtDate(p.d)}: ${esc(p.n)} – Note ${p.g}${p.p !== null ? ` (${p.p} %)` : ""}</li>`).join("")}</ul>`;

  h += `<p><small>„Sitzt“ (grün) heißt: mindestens 80 % der letzten Antworten waren richtig. Gezählt werden immer die letzten Versuche, so zeigt die Zahl den aktuellen Stand.</small></p></body></html>`;
  return h;
}

export default async (req: Request) => {
  if (req.method !== "GET") return new Response("Method not allowed", { status: 405 });
  const url = new URL(req.url);
  const id = (url.searchParams.get("id") || "").toLowerCase().replace(/\s+/g, "");
  if (!ID_RE.test(id)) return new Response("Ungültiger Code", { status: 400 });
  const data = (await getStore({ name: "lu5-sync", consistency: "strong" }).get(id, { type: "json" })) as { keys?: Record<string, { v: string | null; t: number }> } | null;
  const e = data?.keys?.["lu5-bericht"];
  if (!e || !e.v) return new Response("Noch kein Lernstand angekommen. Bitte Level Up 5 einmal auf einem verbundenen Gerät öffnen und kurz warten, bis der Abgleich gelaufen ist.", { status: 404, headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" } });
  let snap: Snap;
  try { snap = JSON.parse(e.v); } catch { return new Response("Bericht konnte nicht gelesen werden.", { status: 500 }); }
  snap.t = e.t;
  /* Wochenstand merken (für den Vergleich mit der Vorwoche) */
  const bs = getStore({ name: "lu5-bericht", consistency: "strong" });
  const doc = ((await bs.get(id, { type: "json" })) as { weeks?: Record<string, Snap> } | null) || {};
  doc.weeks = doc.weeks || {};
  const wk = weekKey(snap.t || Date.now());
  doc.weeks[wk] = snap;
  const keys = Object.keys(doc.weeks).sort();
  while (keys.length > 10) delete doc.weeks[keys.shift()!];
  await bs.setJSON(id, doc);
  const prevKeys = Object.keys(doc.weeks).filter((k) => k < wk).sort();
  const prev = prevKeys.length ? doc.weeks[prevKeys[prevKeys.length - 1]] : undefined;
  if (url.searchParams.get("format") === "json") return Response.json({ latest: snap, prev }, { headers: { "cache-control": "no-store" } });
  return new Response(render(snap, prev), { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store", "x-robots-tag": "noindex" } });
};

export const config = { path: "/api/bericht", method: ["GET"] };
