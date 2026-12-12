/* =====================================================================
   Level Up 5 · Musik: Takt-Profi (Musiktest am Montag, 7.12.2026)
   Stoff laut Heftseite: Notenwerte (Ganze, Halbe, Viertel, Achtel, Sechzehntel),
   4/4-Takt, Zählen „1 + 2 + 3 + 4 +“, Noten pro Schlag, Takte erkennen,
   „Schreibe den Takt richtig!“ und „Finde den Fehler und schreibe richtig!“.
   - Lernpfad: 5 Etappen, jeweils erst Lernkarten lesen, dann Kurz-Check mit „Nachschauen“.
     Abgefragt wird nur, was schon gelernt ist. Tempo im Tagesplan richtet sich nach dem Testtermin.
   - Tages-Häppchen: 10 kurze Aufgaben (ca. 5 Min), was noch nicht sitzt, kommt öfter.
   - Gezielt üben: Notenwerte, Zählen, Richtig/Falsch, Fehler-Detektiv, Takt-Baukasten, Takt ergänzen, Rhythmus-Ohr.
   - 3 Probe-Tests mit Punkten und Note (jedes Mal neue Takte), erst nach allen Etappen.
   - Lernstand in localStorage „mu-lernstand“ (wird mit sync.js mitsynchronisiert).
   ===================================================================== */
(function () {
  function $(id) { return document.getElementById(id); }
  if (!$('muView')) return;
  var host = $('muMain');
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function shuffle(a, r) { r = r || Math.random; a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function pick(a, r) { return a[Math.floor((r || Math.random)() * a.length)]; }
  function dayKey(d) { d = d || new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function store(k, v) { try { if (v === undefined) { var r = localStorage.getItem(k); return r ? JSON.parse(r) : null; } localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} return null; }
  function kidName(pre) { var n = store('lern-name'); n = n ? String(n).trim() : ''; return n ? (pre || '') + n : ''; }
  function toast(m) { var t = $('toast'); if (!t) { t = document.createElement('div'); t.id = 'toast'; t.className = 'toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); } t.textContent = m; t.hidden = false; clearTimeout(toast.tm); toast.tm = setTimeout(function () { t.hidden = true; }, 3500); }
  function seeded(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function wpick(r, arr, w) { var s = 0, i; for (i = 0; i < w.length; i++) s += w[i]; var x = r() * s; for (i = 0; i < arr.length; i++) { x -= w[i]; if (x < 0) return arr[i]; } return arr[arr.length - 1]; }

  /* ---------------- Notengruppen ----------------
     Dauer in Sechzehnteln: Ganze 16, Halbe 8, Viertel 4, Achtel 2, Sechzehntel 1.
     Ein Schlag im 4/4-Takt = eine Viertel = 4 Sechzehntel. */
  var GR = {
    W: { d: [16], n: 'Ganze Note' },
    H: { d: [8], n: 'Halbe Note' },
    Q: { d: [4], n: 'Viertelnote' },
    E2: { d: [2, 2], n: '2 Achtel' },
    S4: { d: [1, 1, 1, 1], n: '4 Sechzehntel' },
    ESS: { d: [2, 1, 1], n: 'Achtel + 2 Sechzehntel' },
    SSE: { d: [1, 1, 2], n: '2 Sechzehntel + Achtel' },
    /* nur einzelne Noten (für „Wie heißt die Note?“) */
    E1: { d: [2], n: '1 Achtel', bad: 1 },
    S1: { d: [1], n: '1 Sechzehntel', bad: 1 },
    /* falsche Gruppen (kein ganzer Schlag) */
    S3: { d: [1, 1, 1], n: '3 Sechzehntel', bad: 1 },
    E3: { d: [2, 2, 2], n: '3 Achtel', bad: 1 },
    S2: { d: [1, 1], n: '2 Sechzehntel', bad: 1 },
    ES: { d: [2, 1], n: 'Achtel + 1 Sechzehntel', bad: 1 }
  };
  var ONE = ['Q', 'E2', 'S4', 'ESS', 'SSE'], ONEW = [1, 1.3, 1, 0.7, 0.7], BAD = ['S3', 'E3', 'S2', 'E1', 'ES'];
  var BY_VAL = { 16: 'W', 8: 'H', 4: 'Q', 2: 'E1', 1: 'S1' };
  var VNAME = { 16: 'Ganze', 8: 'Halbe', 4: 'Viertel', 2: 'Achtel', 1: 'Sechzehntel' };
  var VFULL = { 16: 'Ganze Note', 8: 'Halbe Note', 4: 'Viertelnote', 2: 'Achtelnote', 1: 'Sechzehntelnote' };
  function val(g) { return GR[g].d.reduce(function (a, b) { return a + b; }, 0); }
  function sum(m) { return m.reduce(function (a, g) { return a + val(g); }, 0); }
  function notes(m) { return m.reduce(function (a, g) { return a + GR[g].d.length; }, 0); }
  function bt(v) { var w = Math.floor(v / 4), r = v % 4, f = { 1: '¼', 2: '½', 3: '¾' }[r] || ''; return (w || !f ? String(w) : '') + f; }
  function schlag(v) { return bt(v) + (v === 4 ? ' Schlag' : ' Schläge'); }

  /* ---------------- Takte erzeugen ---------------- */
  function goodMeasure(r, o) {
    o = o || {};
    if (o.w && r() < 0.1) return ['W'];
    var m = [], b = 0, ow = o.simple ? [1.2, 1.6, 1, 0.25, 0.25] : ONEW;
    while (b < 4) {
      if (o.h !== false && (b === 0 || b === 2) && r() < (o.hp == null ? 0.2 : o.hp)) { m.push('H'); b += 2; continue; }
      m.push(wpick(r, ONE, ow)); b++;
    }
    if (o.needOne && !m.some(function (g) { return val(g) === 4; })) return goodMeasure(r, o);
    return m;
  }
  /* genau eine falsche Gruppe */
  function badGroupMeasure(r, o) {
    var m = goodMeasure(r, { hp: 0.2, needOne: true, simple: o && o.simple }), idx = [];
    m.forEach(function (g, i) { if (val(g) === 4) idx.push(i); });
    var i = pick(idx, r), orig = m[i];
    m = m.slice(); m[i] = pick(BAD, r);
    return { m: m, bad: i, orig: orig };
  }
  /* ein Schlag zu viel oder zu wenig (alle Gruppen für sich richtig) */
  function countWrong(r) {
    var m = goodMeasure(r, { hp: 0.2, needOne: true });
    if (r() < 0.5) { m = m.slice(); m.splice(Math.floor(r() * (m.length + 1)), 0, wpick(r, ONE, ONEW)); return { m: m, kind: 'more' }; }
    var idx = []; m.forEach(function (g, i) { if (val(g) === 4) idx.push(i); });
    m = m.slice(); m.splice(pick(idx, r), 1); return { m: m, kind: 'less' };
  }

  /* ---------------- Noten zeichnen ---------------- */
  var INK = '#1F2A44';
  function noteW(d) { return d === 1 ? 19 : d === 2 ? 24 : d === 4 ? 46 : d === 8 ? 92 : 168; }
  function layout(m, o) {
    var x = o.ts === false ? 16 : 46, on = 0, G = [];
    m.forEach(function (g) {
      if (g === '?') { var gw = o.gapW || (o.gapV >= 8 ? 72 : 56); G.push({ g: g, x: x, w: gw, notes: [], on: on, v: o.gapV || 4 }); x += gw + 12; on += o.gapV || 4; return; }
      var gx = x, ns = [];
      GR[g].d.forEach(function (d) { ns.push({ d: d, x: x + 8, on: on }); x += noteW(d); on += d; });
      G.push({ g: g, x: gx, w: x - gx, notes: ns, on: ns[0].on, v: val(g) });
      x += 12;
    });
    return { G: G, end: x };
  }
  function line(x1, y1, x2, y2, w, c) { return '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="' + (c || INK) + '" stroke-width="' + w + '"/>'; }
  function drawGroup(G, y0, col) {
    var s = '', st = y0 - 30, c = col || INK;
    G.notes.forEach(function (n) {
      var hollow = n.d >= 8;
      s += '<ellipse cx="' + n.x + '" cy="' + y0 + '" rx="6.3" ry="4.5" transform="rotate(-20 ' + n.x + ' ' + y0 + ')" fill="' + (hollow ? '#FFFFFF' : c) + '" stroke="' + c + '" stroke-width="' + (hollow ? 2.2 : 1) + '"/>';
      if (n.d < 16) s += line(n.x + 5.6, y0 - 1.5, n.x + 5.6, st, 1.8, c);
    });
    var N = G.notes;
    if (N.length === 1) {
      var sx = N[0].x + 5.6, fl = N[0].d === 2 ? 1 : N[0].d === 1 ? 2 : 0;
      for (var f = 0; f < fl; f++) { var fy = st + f * 7; s += '<path d="M' + sx + ' ' + fy + ' C ' + (sx + 1) + ' ' + (fy + 7) + ' ' + (sx + 11) + ' ' + (fy + 9) + ' ' + (sx + 8) + ' ' + (fy + 18) + '" fill="none" stroke="' + c + '" stroke-width="2.2"/>'; }
    } else if (N.length > 1) {
      var x1 = N[0].x + 5.6, x2 = N[N.length - 1].x + 5.6;
      s += '<rect x="' + (x1 - 0.9) + '" y="' + st + '" width="' + (x2 - x1 + 1.8) + '" height="4.4" fill="' + c + '"/>';
      for (var i = 0; i < N.length; i++) {
        if (N[i].d !== 1) continue;
        var j = i; while (j + 1 < N.length && N[j + 1].d === 1) j++;
        var a = N[i].x + 5.6, b = N[j].x + 5.6;
        if (j > i) s += '<rect x="' + (a - 0.9) + '" y="' + (st + 7) + '" width="' + (b - a + 1.8) + '" height="4.4" fill="' + c + '"/>';
        else { var left = i === N.length - 1; s += '<rect x="' + (left ? a - 9 : a - 0.9) + '" y="' + (st + 7) + '" width="9.9" height="4.4" fill="' + c + '"/>'; }
        i = j;
      }
    }
    return s;
  }
  /* o: ts (Taktangabe), end (Taktstrich), labels (Zählzeiten), cnt (Noten pro Schlag), hi {i: Farbe}, tap (antippbar), red {i:1}, gapV, aria */
  function measureSvg(m, o) {
    o = o || {};
    var L = layout(m, o), W = L.end + (o.end === false ? 2 : 8), y0 = 54, H = o.labels ? (o.cnt ? 116 : 100) : 84;
    var s = '<svg class="mu-svg' + (o.mini ? ' mini' : '') + '" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(o.aria || 'Notenbeispiel') + '" style="max-width:' + Math.round(W * (o.mini ? 1.25 : 1.75)) + 'px">';
    s += '<rect width="' + W + '" height="' + H + '" rx="8" fill="#FFFFFF"/>';
    L.G.forEach(function (g, i) { if (o.hi && o.hi[i]) s += '<rect x="' + (g.x - 3) + '" y="16" width="' + (g.w - 4) + '" height="64" rx="8" fill="' + o.hi[i] + '"/>'; });
    for (var i = 0; i < 5; i++) s += line(4, 40 + i * 7, W - 4, 40 + i * 7, 1, '#8A93A6');
    if (o.ts !== false) {
      s += line(4, 40, 4, 68, 2);
      s += '<text x="27" y="53" font-size="18" font-weight="800" text-anchor="middle" fill="' + INK + '" font-family="Georgia, Times, serif">4</text><text x="27" y="67.5" font-size="18" font-weight="800" text-anchor="middle" fill="' + INK + '" font-family="Georgia, Times, serif">4</text>';
    }
    if (o.end !== false) s += line(W - 4, 40, W - 4, 68, 2);
    L.G.forEach(function (g, i) {
      if (g.g === '?') { s += '<rect x="' + g.x + '" y="22" width="' + (g.w - 4) + '" height="54" rx="8" fill="#FFF6D6" stroke="#B07A00" stroke-width="2" stroke-dasharray="5 4"/><text x="' + (g.x + (g.w - 4) / 2) + '" y="56" font-size="22" font-weight="800" text-anchor="middle" fill="#8A5A00" font-family="Trebuchet MS, Verdana, sans-serif">?</text>'; return; }
      s += drawGroup(g, y0, o.red && o.red[i] ? '#C62828' : null);
    });
    if (o.labels) {
      L.G.forEach(function (g) {
        if (g.g === '?') return;
        for (var t = g.on; t < g.on + g.v; t += 2) {
          if (t % 2) continue;
          var n = g.notes.filter(function (x) { return x.on === t; })[0], x = n ? n.x : g.x + 8 + (t - g.on) / g.v * (g.w - 16);
          var lab = t % 4 === 0 ? String(t / 4 + 1) : '+';
          s += '<text x="' + x + '" y="96" font-size="' + (lab === '+' ? 15 : 16) + '" font-weight="700" text-anchor="middle" fill="' + INK + '" font-family="Trebuchet MS, Verdana, sans-serif">' + lab + '</text>';
        }
        if (o.cnt && g.v === 4) s += '<text x="' + (g.x + (g.w - 4) / 2) + '" y="112" font-size="12" font-weight="700" text-anchor="middle" fill="#A0185B" font-family="Trebuchet MS, Verdana, sans-serif">' + g.notes.length + '</text>';
      });
    }
    if (o.tap) L.G.forEach(function (g, i) { s += '<rect class="mu-hit" data-mug="' + i + '" x="' + (g.x - 4) + '" y="10" width="' + (g.w - 2) + '" height="' + (H - 14) + '" rx="8" fill="rgba(0,0,0,0)"/>'; });
    return s + '</svg>';
  }
  function noteSvg(v) { return measureSvg([BY_VAL[v]], { ts: false, end: false, mini: true, aria: 'eine Note' }); }
  function groupSvg(g) { return measureSvg([g], { ts: false, end: false, mini: true, aria: GR[g].n }); }

  /* ---------------- Anhören (WebAudio) ---------------- */
  var AC = null;
  function beep(t, f, dur, vol) {
    var o = AC.createOscillator(), g = AC.createGain();
    o.type = 'triangle'; o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + dur + 0.05);
  }
  function play(m, bpm) {
    try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); } catch (e) { toast('Ton geht auf diesem Gerät leider nicht.'); return; }
    var q = 60 / (bpm || 70), s16 = q / 4, t = AC.currentTime + 0.12, on = 0, i;
    for (i = 0; i < 4; i++) beep(t + i * q, i ? 520 : 700, 0.07, 0.18); /* Einzähler: 1 2 3 4 */
    t += 4 * q;
    for (i = 0; i < 4; i++) beep(t + i * q, 330, 0.05, 0.07); /* leiser Grundschlag */
    m.forEach(function (g) { GR[g].d.forEach(function (d) { beep(t + on * s16, 990, Math.min(d * s16 * 0.85, 2.6), 0.32); on += d; }); });
  }
  function playBtn(i) { return '<button type="button" class="btn small mu-play" data-mu="play" data-p="' + i + '">▶ Anhören</button>'; }

  /* ---------------- Lernpfad ---------------- */
  function figRow(label, svg) { return '<div class="mu-figrow"><span>' + label + '</span>' + svg + '</div>'; }
  var LESSONS = [
    { id: 'e1', name: 'Ganze, Halbe, Viertel', sub: 'Wie lange klingt eine Note?', cards: [
      { t: 'Notenwerte', x: 'Der <b>Notenwert</b> sagt dir, wie <b>lange</b> ein Ton klingt. Gezählt wird in <b>Schlägen</b>. Im 4/4-Takt ist ein Schlag genau eine <b>Viertel</b>.',
        fig: function () { return figRow('<b>Ganze</b><small>4 Schläge</small>', noteSvg(16)) + figRow('<b>Halbe</b><small>2 Schläge</small>', noteSvg(8)) + figRow('<b>Viertel</b><small>1 Schlag</small>', noteSvg(4)); },
        tip: 'So erkennst du sie: <b>Ganze</b> = hohler Kopf, kein Hals. <b>Halbe</b> = hohler Kopf mit Hals. <b>Viertel</b> = ausgefüllter Kopf mit Hals.' },
      { t: 'Der Notenbaum', x: 'Eine <b>Ganze</b> dauert so lang wie <b>2 Halbe</b>. Eine <b>Halbe</b> dauert so lang wie <b>2 Viertel</b>. Also: 1 Ganze = 2 Halbe = <b>4 Viertel</b>.',
        fig: function () { return figRow('1 Ganze', measureSvg(['W'], { ts: false, end: false })) + figRow('= 2 Halbe', measureSvg(['H', 'H'], { ts: false, end: false })) + figRow('= 4 Viertel', measureSvg(['Q', 'Q', 'Q', 'Q'], { ts: false, end: false })); },
        tip: 'Wie beim Kuchen: Eine Ganze ist der ganze Kuchen, eine Halbe die Hälfte, eine Viertel ein Viertel vom Kuchen.' }
    ] },
    { id: 'e2', name: 'Achtel und Sechzehntel', sub: 'Fähnchen, Balken und gemischte Gruppen', cards: [
      { t: 'Achtel', x: 'Eine <b>Achtel</b> hat ein <b>Fähnchen</b>. Zwei Achtel werden mit einem <b>Balken</b> verbunden.<br><b>2 Achtel = 1 Viertel = 1 Schlag.</b>',
        fig: function () { return figRow('1 Achtel', noteSvg(2)) + figRow('2 Achtel', groupSvg('E2')) + figRow('= 1 Viertel', noteSvg(4)); }, play: ['E2', 'E2', 'Q', 'Q'] },
      { t: 'Sechzehntel', x: 'Eine <b>Sechzehntel</b> hat <b>zwei Fähnchen</b>. In der Gruppe bekommen sie <b>zwei Balken</b>.<br><b>4 Sechzehntel = 1 Viertel = 1 Schlag.</b><br>Und: 2 Sechzehntel = 1 Achtel.',
        fig: function () { return figRow('1 Sechzehntel', noteSvg(1)) + figRow('4 Sechzehntel', groupSvg('S4')) + figRow('= 1 Viertel', noteSvg(4)); }, play: ['S4', 'S4', 'Q', 'Q'] },
      { t: 'Gemischte Gruppen', x: '<b>1 Achtel + 2 Sechzehntel</b> = 1 Schlag. Oben ein langer Balken, dazu ein zweiter Balken nur über den Sechzehnteln.<br>Das geht auch andersherum: <b>2 Sechzehntel + 1 Achtel</b> = 1 Schlag.<br>Hier stehen <b>3 Noten</b> auf einem Schlag.',
        fig: function () { return figRow('Achtel + 2 Sechzehntel', groupSvg('ESS')) + figRow('2 Sechzehntel + Achtel', groupSvg('SSE')); }, play: ['ESS', 'SSE', 'ESS', 'Q'],
        tip: 'Balken verbinden immer die Noten, die <b>zusammen genau einen Schlag</b> ergeben. Rechne nach: ½ + ¼ + ¼ = 1.' }
    ] },
    { id: 'e3', name: 'Der 4/4-Takt und Zählen', sub: 'Taktangabe, Taktstrich, 1 + 2 + 3 + 4 +', cards: [
      { t: 'Der 4/4-Takt', x: 'Vorne steht die <b>Taktangabe 4/4</b>. Die <b>obere 4</b> heißt: 4 Schläge pro Takt. Die <b>untere 4</b> heißt: gezählt wird in <b>Vierteln</b>.<br>Am Ende steht der <b>Taktstrich</b>. In einen 4/4-Takt passen also genau <b>4 Viertel</b>.',
        fig: function () { return measureSvg(['Q', 'E2', 'S4', 'Q'], { labels: true, aria: '4/4-Takt' }); }, play: ['Q', 'E2', 'S4', 'Q'] },
      { t: 'Zählen wie im Heft', x: 'Unter jeden Schlag schreibst du die <b>Zahl</b> und das <b>„+“</b> (sprich: „und“): <b>1 + 2 + 3 + 4 +</b>.<br>Eine <b>Halbe</b> dauert zwei Schläge, darunter steht also „1 + 2 +“. Danach geht es mit der <b>3</b> weiter.',
        fig: function () { return measureSvg(['H', 'ESS', 'E2'], { labels: true }) + measureSvg(['S4', 'Q', 'H'], { labels: true }); }, play: ['H', 'ESS', 'E2'],
        tip: 'Bei Sechzehnteln sagen manche „1 e + e“. In deinem Heft steht unter jedem Schlag nur „Zahl +“ – mach es so wie im Unterricht.' },
      { t: 'Wie viele Noten auf einem Schlag?', x: 'Die kleinen Zahlen in deinem Heft zählen die Noten auf jedem Schlag:<br>Viertel → <b>1</b> · 2 Achtel → <b>2</b> · Achtel + 2 Sechzehntel → <b>3</b> · 4 Sechzehntel → <b>4</b>.',
        fig: function () { return measureSvg(['S4', 'E2', 'ESS', 'Q'], { labels: true, cnt: true }); }, play: ['S4', 'E2', 'ESS', 'Q'] }
    ] },
    { id: 'e4', name: 'Fehler finden', sub: 'Ist der Takt richtig? Detektiv-Methode', cards: [
      { t: 'Die Detektiv-Methode', x: '<b>1.</b> Schau jede Notengruppe einzeln an: Ist das <b>genau ein Schlag</b>? (Halbe = 2, Ganze = 4)<br><b>2.</b> Zähl die Schläge zusammen.<br><b>3.</b> Ein 4/4-Takt hat <b>genau 4</b> – nicht mehr und nicht weniger.',
        fig: function () { return measureSvg(['Q', 'S3', 'E2', 'Q'], { red: { 1: 1 }, hi: { 1: '#FFE1E1' } }); },
        tip: 'Im Beispiel ist die rote Gruppe falsch: <b>3 Sechzehntel</b> sind nur ¾ Schlag. Der Takt hat dann nur 3¾ Schläge.' },
      { t: 'Typische Fehler', x: 'Diese Gruppen sind <b>kein</b> ganzer Schlag:',
        fig: function () { return figRow('3 Sechzehntel = ¾', groupSvg('S3')) + figRow('3 Achtel = 1½', groupSvg('E3')) + figRow('2 Sechzehntel = ½', groupSvg('S2')) + figRow('Achtel + 1 Sechzehntel = ¾', groupSvg('ES')); },
        tip: 'Auch möglich: Alle Gruppen stimmen, aber es sind <b>5 Schläge</b> (zu viel) oder nur <b>3</b> (zu wenig).' },
      { t: 'Verbessern', x: 'Ersetze die falsche Gruppe durch eine Gruppe, die <b>genau einen Schlag</b> dauert: eine Viertel, 2 Achtel, 4 Sechzehntel, Achtel + 2 Sechzehntel oder 2 Sechzehntel + Achtel.',
        fig: function () { return figRow('falsch', measureSvg(['E2', 'Q', 'E3', 'Q'], { red: { 2: 1 } })) + figRow('richtig', measureSvg(['E2', 'Q', 'E2', 'Q'], { hi: { 2: '#DFF5E3' }, labels: true })); } }
    ] },
    { id: 'e5', name: 'Takt richtig schreiben', sub: 'Bausteine, Regeln, Zählzeiten darunter', cards: [
      { t: 'Der Baukasten', x: 'Einen Takt baust du aus <b>Bausteinen</b>, bis du <b>genau 4 Schläge</b> hast:',
        fig: function () { return figRow('1 Schlag', groupSvg('Q') + groupSvg('E2') + groupSvg('S4')) + figRow('1 Schlag', groupSvg('ESS') + groupSvg('SSE')) + figRow('2 Schläge', groupSvg('H')) + figRow('4 Schläge', groupSvg('W')); } },
      { t: 'So schreibst du einen Takt richtig', x: '<b>1.</b> Vorne die Taktangabe <b>4/4</b>.<br><b>2.</b> Balken nur <b>innerhalb eines Schlags</b>.<br><b>3.</b> Am Ende der <b>Taktstrich</b>.<br><b>4.</b> Darunter die Zählzeiten <b>1 + 2 + 3 + 4 +</b> – dann siehst du sofort, ob es genau 4 Schläge sind.',
        fig: function () { return measureSvg(['ESS', 'H', 'S4'], { labels: true, cnt: true }); }, play: ['ESS', 'H', 'S4'],
        tip: 'Eine Halbe steht am besten auf <b>Schlag 1 oder 3</b>.' }
    ] }
  ];
  LESSONS.forEach(function (L, i) { L.i = i; L.nr = i + 1; });

  /* ---------------- Fähigkeiten (für Lernstand und Abfrage) ---------------- */
  var SK = [
    { id: 'nm:w', L: 0, k: 'name', v: 16, area: 0 }, { id: 'nm:h', L: 0, k: 'name', v: 8, area: 0 }, { id: 'nm:q', L: 0, k: 'name', v: 4, area: 0 },
    { id: 'vl:w', L: 0, k: 'val', v: 16, area: 0 }, { id: 'vl:h', L: 0, k: 'val', v: 8, area: 0 }, { id: 'vl:q', L: 0, k: 'val', v: 4, area: 0 },
    { id: 'nm:8', L: 1, k: 'name', v: 2, area: 0 }, { id: 'nm:16', L: 1, k: 'name', v: 1, area: 0 },
    { id: 'eq:8', L: 1, k: 'eq', f: '8', area: 0 }, { id: 'eq:16', L: 1, k: 'eq', f: '16', area: 0 }, { id: 'eq:mix', L: 1, k: 'eq', f: 'mix', area: 0 }, { id: 'eq:big', L: 1, k: 'eq', f: 'big', area: 0 },
    { id: 'grp', L: 1, k: 'grp', area: 0 },
    { id: 't44', L: 2, k: 't44', area: 1 }, { id: 'pos', L: 2, k: 'pos', area: 1 }, { id: 'cnt', L: 2, k: 'cnt', area: 1 }, { id: 'fill', L: 2, k: 'fill', area: 1 },
    { id: 'tf', L: 3, k: 'tf', area: 2 }, { id: 'how', L: 3, k: 'how', area: 2 }, { id: 'tap', L: 3, k: 'tap', area: 2 }, { id: 'fix', L: 3, k: 'fix', area: 2 },
    { id: 'build', L: 4, k: 'build', area: 3 }, { id: 'fillh', L: 4, k: 'fill', h: 1, area: 3 }
  ];
  var SKM = {}; SK.forEach(function (s) { SKM[s.id] = s; });
  var AREAS = ['Notenwerte', 'Zählen', 'Fehler finden', 'Takt schreiben'];

  /* ---------------- Aufgaben erzeugen ---------------- */
  var BUILD = [
    { t: 'mit genau 4 Schlägen (frei gebaut)', ok: function () { return true; } },
    { t: 'mit genau einer Halben', ok: function (m) { return m.filter(function (g) { return g === 'H'; }).length === 1; } },
    { t: 'mit mindestens einer Gruppe aus 4 Sechzehnteln', ok: function (m) { return m.indexOf('S4') >= 0; } },
    { t: 'ohne Viertel, Halbe und Ganze – nur mit Balken-Gruppen', ok: function (m) { return m.every(function (g) { return GR[g].d.length > 1; }); } },
    { t: 'der genau 8 Noten hat', ok: function (m) { return notes(m) === 8; } },
    { t: 'der genau 10 Noten hat', ok: function (m) { return notes(m) === 10; } },
    { t: 'der mit einer Viertel anfängt und mit 4 Sechzehnteln aufhört', ok: function (m) { return m[0] === 'Q' && m[m.length - 1] === 'S4'; } },
    { t: 'mit einer Gruppe „Achtel + 2 Sechzehntel“ und einer Gruppe „2 Sechzehntel + Achtel“', ok: function (m) { return m.indexOf('ESS') >= 0 && m.indexOf('SSE') >= 0; } },
    { t: 'mit einer Halben auf Schlag 3', ok: function (m) { var b = 0; for (var i = 0; i < m.length; i++) { if (m[i] === 'H' && b === 8) return true; b += val(m[i]); } return false; } }
  ];
  var KIT = ['W', 'H', 'Q', 'E2', 'S4', 'ESS', 'SSE'];
  function numOpts(sol, pool, r) { var o = [sol]; shuffle(pool, r).forEach(function (x) { if (o.length < 4 && o.indexOf(x) < 0) o.push(x); }); return shuffle(o, r); }

  function gen(sk, r, lvl) {
    r = r || Math.random; lvl = lvl || 2;
    var q = { sk: sk.id, k: sk.k }, i, m, x;
    if (sk.k === 'name') {
      var vs = [16, 8, 4, 2, 1];
      q.v = sk.v || pick(vs, r);
      q.ask = 'Wie heißt diese Note?'; q.fig = noteSvg(q.v);
      q.opts = shuffle(vs, r).map(function (v) { return VFULL[v]; }); q.sol = VFULL[q.v];
      q.why = { 16: 'Hohler Kopf, kein Hals: Ganze Note (4 Schläge).', 8: 'Hohler Kopf mit Hals: Halbe Note (2 Schläge).', 4: 'Ausgefüllter Kopf mit Hals: Viertelnote (1 Schlag).', 2: 'Ein Fähnchen: Achtelnote (½ Schlag).', 1: 'Zwei Fähnchen: Sechzehntelnote (¼ Schlag).' }[q.v];
    } else if (sk.k === 'val') {
      q.v = sk.v; q.ask = 'Wie viele Schläge dauert diese Note im 4/4-Takt?'; q.fig = noteSvg(q.v);
      q.opts = ['4', '2', '1', '½']; q.sol = { 16: '4', 8: '2', 4: '1' }[q.v];
      q.why = VFULL[q.v] + ': ' + schlag(q.v) + '.';
    } else if (sk.k === 'eq') {
      var F = {
        '8': [['Wie viele Achtel dauern so lang wie eine Viertel?', '2', ['1', '2', '3', '4']], ['2 Achtel dauern so lang wie …', 'eine Viertel', ['eine Viertel', 'eine Halbe', 'eine Ganze', 'eine Sechzehntel']], ['Wie viele Achtel passen in eine Halbe?', '4', ['2', '3', '4', '8']]],
        '16': [['Wie viele Sechzehntel dauern so lang wie eine Viertel?', '4', ['2', '3', '4', '8']], ['2 Sechzehntel dauern so lang wie …', 'eine Achtel', ['eine Achtel', 'eine Viertel', 'eine Halbe', 'eine Ganze']], ['Wie viele Sechzehntel dauern so lang wie eine Achtel?', '2', ['1', '2', '3', '4']]],
        'mix': [['1 Achtel und 2 Sechzehntel dauern zusammen so lang wie …', 'eine Viertel', ['eine Viertel', 'eine Halbe', 'eine Achtel', 'drei Viertel']], ['2 Sechzehntel und 1 Achtel dauern zusammen …', '1 Schlag', ['1 Schlag', '½ Schlag', '2 Schläge', '3 Schläge']], ['Wie viele Noten stehen in der Gruppe „Achtel + 2 Sechzehntel“?', '3', ['1', '2', '3', '4']]],
        'big': [['Wie viele Viertel passen in eine Ganze?', '4', ['2', '3', '4', '8']], ['Wie viele Halbe passen in eine Ganze?', '2', ['1', '2', '3', '4']], ['Wie viele Achtel passen in einen 4/4-Takt?', '8', ['4', '6', '8', '16']], ['Wie viele Sechzehntel passen in einen 4/4-Takt?', '16', ['4', '8', '12', '16']], ['Wie viele Sechzehntel dauern so lang wie eine Halbe?', '8', ['4', '6', '8', '16']], ['Eine Halbe und zwei Viertel dauern zusammen so lang wie …', 'eine Ganze', ['eine Ganze', 'eine Halbe', 'drei Viertel', 'zwei Ganze']]]
      }[sk.f];
      x = pick(F, r); q.ask = x[0]; q.sol = x[1]; q.opts = shuffle(x[2], r);
      q.why = 'Merke: 1 Ganze = 2 Halbe = 4 Viertel = 8 Achtel = 16 Sechzehntel.';
    } else if (sk.k === 'grp') {
      var good = pick(ONE.slice(1), r), wr = shuffle(BAD.concat(['H']), r).slice(0, 3);
      q.ask = 'Welche Notengruppe dauert <b>genau einen Schlag</b> (eine Viertel)?'; q.gopts = shuffle([good].concat(wr), r); q.gsol = good;
      q.why = GR[good].n + ' = 1 Schlag. ' + wr.map(function (g) { return GR[g].n + ' = ' + bt(val(g)); }).join(', ') + '.';
    } else if (sk.k === 't44') {
      x = pick([['Was bedeutet die <b>obere 4</b> bei 4/4?', '4 Schläge in jedem Takt', ['4 Schläge in jedem Takt', 'Es wird in Vierteln gezählt', '4 Takte im Lied', '4 Noten pro Schlag']],
        ['Was bedeutet die <b>untere 4</b> bei 4/4?', 'Gezählt wird in Vierteln', ['Gezählt wird in Vierteln', '4 Schläge in jedem Takt', 'Es gibt 4 Takte', 'Jede Note dauert 4 Schläge']],
        ['Wie viele Viertel passen in einen 4/4-Takt?', '4', ['2', '3', '4', '8']],
        ['Wie heißt der Strich am Ende eines Takts?', 'Taktstrich', ['Taktstrich', 'Notenhals', 'Balken', 'Notenlinie']],
        ['Wie zählt man im 4/4-Takt mit Achteln?', '1 + 2 + 3 + 4 +', ['1 + 2 + 3 + 4 +', '1 2 3 4 5 6 7 8', '1 + 2 + 3 +', '+ 1 + 2 + 3 + 4']],
        ['Eine Halbe steht auf Schlag 1. Auf welchem Schlag beginnt die nächste Note?', 'auf 3', ['auf 2', 'auf 3', 'auf 4', 'auf „+“']]], r);
      q.ask = x[0]; q.sol = x[1]; q.opts = shuffle(x[2], r);
      q.why = 'Taktangabe 4/4: oben 4 Schläge pro Takt, unten Viertel als Zähleinheit.';
    } else if (sk.k === 'pos') {
      m = goodMeasure(r, { hp: 0.35 }); var b = 1 + Math.floor(r() * 4), on = 0, gi = 0;
      m.forEach(function (g, j) { if (on <= (b - 1) * 4 && (b - 1) * 4 < on + val(g)) gi = j; on += val(g); });
      q.m = m; q.ask = 'Tippe die Notengruppe an, unter der die <b>' + b + '</b> steht.'; q.tapSol = [gi]; q.b = b;
      q.why = 'Zähl mit: ' + countStr(m) + '.';
    } else if (sk.k === 'cnt') {
      m = goodMeasure(r, { hp: 0.25, needOne: true }); var ix = []; m.forEach(function (g, j) { if (val(g) === 4) ix.push(j); });
      gi = pick(ix, r); q.m = m; q.hiI = gi; q.ask = 'Wie viele Noten stehen auf dem <b>gelb markierten</b> Schlag?'; q.sol = String(GR[m[gi]].d.length); q.opts = ['1', '2', '3', '4'];
      q.why = GR[m[gi]].n + ': ' + GR[m[gi]].d.length + (GR[m[gi]].d.length === 1 ? ' Note.' : ' Noten.');
    } else if (sk.k === 'fill') {
      var hgap = sk.h && r() < 0.8;
      m = goodMeasure(r, { hp: hgap ? 0.9 : 0.25, needOne: !hgap });
      ix = []; m.forEach(function (g, j) { if (hgap ? g === 'H' : val(g) === 4) ix.push(j); });
      if (!ix.length) { m = goodMeasure(r, { hp: 0.2, needOne: true }); ix = []; m.forEach(function (g, j) { if (val(g) === 4) ix.push(j); }); hgap = false; }
      gi = pick(ix, r); var miss = m[gi];
      q.m = m.slice(); q.m[gi] = '?'; q.gapV = val(miss); q.full = m;
      q.ask = 'Welcher Baustein passt in die Lücke, damit der Takt <b>genau 4 Schläge</b> hat?';
      var right = hgap ? 'H' : pick(ONE, r), wrongs = hgap ? shuffle(['Q', 'W', 'E3', 'S4'], r).slice(0, 3) : shuffle(['H', 'S3', 'E3', 'S2', 'ES', 'E1'], r).slice(0, 3);
      q.gopts = shuffle([right].concat(wrongs), r); q.gsol = right;
      q.why = 'In der Lücke fehlen ' + schlag(q.gapV) + '. Passend: ' + GR[right].n + '.';
    } else if (sk.k === 'tf') {
      var okM = r() < 0.5;
      if (okM) { q.m = goodMeasure(r, { hp: 0.25 }); q.sol = 'richtig'; }
      else if (r() < 0.6) { x = badGroupMeasure(r); q.m = x.m; q.sol = 'falsch'; q.badI = x.bad; }
      else { x = countWrong(r); q.m = x.m; q.sol = 'falsch'; }
      q.ask = 'Hat dieser 4/4-Takt <b>genau 4 Schläge</b>?'; q.opts = ['richtig', 'falsch'];
      q.why = sumStr(q.m);
    } else if (sk.k === 'how') {
      x = r() < 0.35 ? { m: goodMeasure(r, { hp: 0.3 }) } : r() < 0.5 ? countWrong(r) : (function () { var y = badGroupMeasure(r); while (['S3', 'ES'].indexOf(y.m[y.bad]) >= 0) y = badGroupMeasure(r); return y; })();
      q.m = x.m; var sv = sum(q.m); q.ask = 'Wie viele Schläge hat dieser Takt? Zähl genau nach.';
      q.sol = bt(sv); q.opts = numOpts(q.sol, [bt(sv - 4), bt(sv + 4), bt(sv - 2), bt(sv + 2), '4', '3', '5'].filter(function (z) { return z !== '0'; }), r);
      q.why = sumStr(q.m);
    } else if (sk.k === 'tap') {
      x = badGroupMeasure(r); q.m = x.m; q.tapSol = [x.bad]; q.ask = 'In diesem Takt ist <b>eine Notengruppe falsch</b>. Tippe sie an.';
      q.why = GR[x.m[x.bad]].n + ' = ' + bt(val(x.m[x.bad])) + ' Schlag – kein ganzer Schlag.';
    } else if (sk.k === 'fix') {
      x = badGroupMeasure(r, { simple: lvl < 2 }); q.m = x.m; q.tapSol = [x.bad]; q.orig = x.orig;
      q.ask = '<b>Finde den Fehler und schreibe richtig!</b> 1. Tippe die falsche Gruppe an.';
      var rep = pick(ONE, r); q.gopts = shuffle([rep].concat(shuffle(BAD.filter(function (g) { return g !== x.m[x.bad]; }).concat(['H']), r).slice(0, 2)), r); q.gsol = rep;
      q.why = GR[x.m[x.bad]].n + ' = ' + bt(val(x.m[x.bad])) + ' Schlag. Richtig ist eine Gruppe mit genau 1 Schlag, z. B. ' + GR[rep].n + '.';
    } else if (sk.k === 'build') {
      q.c = lvl <= 1 ? pick(BUILD.slice(0, 3), r) : pick(BUILD.slice(1), r);
      q.ask = '<b>Schreibe einen 4/4-Takt</b> ' + q.c.t + '.';
      q.why = 'Genau 4 Schläge: Viertel und Ein-Schlag-Gruppen = 1, Halbe = 2, Ganze = 4.';
    }
    return q;
  }
  function countStr(m) { var t = []; m.forEach(function (g) { for (var i = 0; i < val(g) / 4; i++) t.push(''); }); var out = [], b = 1; m.forEach(function (g) { var n = val(g) / 4, s = []; for (var i = 0; i < n; i++) s.push((b + i) + ' +'); out.push(GR[g].n + ' (' + s.join(' ') + ')'); b += n; }); return out.join(' · '); }
  function sumStr(m) { var s = sum(m); return m.map(function (g) { return bt(val(g)); }).join(' + ') + ' = ' + bt(s) + (s === 16 ? ' Schläge ✓' : ' Schläge – ' + (s > 16 ? 'zu viel' : 'zu wenig') + '.'); }

  /* ---------------- Lernstand ---------------- */
  var KEY = 'mu-lernstand', DUE = [0, 1, 2, 4, 7];
  function st() { var s = store(KEY); if (!s || typeof s !== 'object') s = {}; s.it = s.it || {}; s.L = s.L || {}; s.P = s.P || {}; return s; }
  function save(s) { store(KEY, s); }
  function learnedN(S) { S = S || st(); var n = 0; while (n < LESSONS.length && S.L[LESSONS[n].id]) n++; return n; }
  function learnedToday(S) { S = S || st(); return S.ld && S.ld.day === dayKey() ? S.ld.n : 0; }
  function unlocked(sk, S) { return SKM[sk].L < learnedN(S); }
  function daysSince(d) { if (!d) return 999; return Math.round((new Date(dayKey() + 'T00:00:00') - new Date(d + 'T00:00:00')) / 86400000); }
  function rate(id, r, S) {
    var x = S.it[id] || { b: 0, n: 0 }, k = dayKey();
    x.n++;
    if (r >= 1) { if (x.d !== k || x.b === 0) x.b = Math.min(4, (x.b || 0) + 1); }
    else if (r === 0) { x.b = 0; x.w = (x.w || 0) + 1; }
    x.d = k; x.r = r; S.it[id] = x;
  }
  function seen(id, S) { var x = S.it[id] || { b: 0, n: 0 }; x.n++; S.it[id] = x; }
  function score(x) { return x ? Math.min(x.b || 0, 2) / 2 : 0; }
  function pct(S) { S = S || st(); var n = 0; SK.forEach(function (s) { n += score(S.it[s.id]); }); return Math.round(n / SK.length * 100); }
  function areaStats(S) { return AREAS.map(function (a, i) { var L = SK.filter(function (s) { return s.area === i; }), n = 0; L.forEach(function (s) { n += score(S.it[s.id]); }); return { name: a, p: Math.round(n / L.length * 100) }; }); }
  function pickHap(S, n) {
    var AV = SK.filter(function (s) { return unlocked(s.id, S); }), wrong = [], due = [], fresh = [], rest = [];
    if (!AV.length) AV = SK.filter(function (s) { return s.L === 0; });
    AV.forEach(function (s) {
      var x = S.it[s.id];
      if (!x) fresh.push(s); else if (x.b === 0) wrong.push(s); else if (daysSince(x.d) >= DUE[Math.min(x.b, 4)]) due.push(s); else rest.push(s);
    });
    var out = shuffle(wrong).concat(shuffle(fresh), shuffle(due)), more = shuffle(rest);
    /* schwere Aufgaben (Fehler finden, Takt schreiben) gern doppelt – mit neuen Takten */
    var heavy = AV.filter(function (s) { return /^(tap|fix|tf|how|fill|fillh|pos|cnt|build)$/.test(s.id); });
    while (out.length + more.length < n && heavy.length) more = more.concat(shuffle(heavy));
    out = out.concat(more).slice(0, n);
    var b = out.filter(function (s) { return s.k === 'build'; }); if (b.length > 1) out = out.filter(function (s) { return s.k !== 'build' || s === b[0]; });
    return shuffle(out);
  }

  /* ---------------- Ansicht ---------------- */
  var mode = null, R = null, PLAY = [];
  function header(t, sub) { return '<div class="nw-head"><button type="button" class="btn small" data-mu="home">← Musik-Start</button><span class="nw-ttl">' + t + (sub ? '<small>' + sub + '</small>' : '') + '</span></div>'; }
  function lockBtn(act, label, need, ln, extra) {
    if (need < ln) return '<button type="button" class="btn nw-txt" data-mu="' + act + '"' + (extra || '') + '>' + label + '</button>';
    return '<button type="button" class="btn nw-txt nw-locked" disabled>' + label + '<small>🔒 nach Etappe ' + (need + 1) + '</small></button>';
  }
  function probeRes(S, n) { return (S || st()).P['p' + n] || []; }
  var PLV = ['Warm-up', 'Normal', 'Generalprobe'];
  function home() {
    var S = st(), p = pct(S), k = dayKey(), today = S.hd === k, ln = learnedN(S), nextL = LESSONS[ln], lt = learnedToday(S), all = ln >= LESSONS.length;
    mode = null; PLAY = [];
    var h = '<section class="card voc-card nw-card">';
    h += '<p class="voc-eyebrow">Lernpfad · ' + ln + ' von ' + LESSONS.length + ' Etappen gelernt</p>';
    if (nextL) h += '<button type="button" class="btn primary nw-big" data-mu="lesson" data-i="' + ln + '">📖 ' + (lt ? 'Weiter lernen: ' : 'Neu lernen: ') + 'Etappe ' + nextL.nr + ' · ' + nextL.name + ' · ca. 5 Min</button>';
    else h += '<p class="nw-say">🌟 Du hast alle Etappen gelernt! Jetzt helfen das Tages-Häppchen und die Probe-Tests.</p>';
    if (lt && nextL) h += '<p class="nw-small">✅ Heute schon ' + lt + (lt === 1 ? ' Etappe' : ' Etappen') + ' gelernt. Im Tagesplan siehst du, ob heute noch eine dran ist.</p>';
    h += '<ol class="nw-path">' + LESSONS.map(function (L, i) {
      var done = i < ln, now = i === ln;
      var inner = '<span class="nw-pi">' + (done ? '✅' : now ? '▶️' : '🔒') + '</span><span class="nw-pt"><b>' + L.nr + '. ' + L.name + '</b><small>' + L.sub + (done ? ' · zum Nachlesen antippen' : '') + '</small></span>';
      return '<li class="' + (done ? 'done' : now ? 'now' : 'lock') + '">' + (done ? '<button type="button" class="nw-pathb" data-mu="lread" data-i="' + i + '">' + inner + '</button>' : '<span class="nw-pathb">' + inner + '</span>') + '</li>';
    }).join('') + '</ol></section>';
    h += '<section class="card voc-card nw-card"><p class="voc-eyebrow">Wiederholen: Was sitzt schon?</p>';
    h += '<div class="nw-prog"><span class="nw-ring mu-ring" style="--p:' + p + '"><b>' + p + ' %</b></span><span><b>' + (p >= 90 ? 'Fast alles sitzt – stark!' : p >= 50 ? 'Mehr als die Hälfte klappt schon!' : p > 0 ? 'Klappt schon: ' + p + ' %' : 'Hier siehst du bald, was schon klappt.') + '</b><br><span class="nw-small">Abgefragt wird nur, was du schon gelernt hast. Ganz sicher ist eine Aufgabe, wenn sie an zwei verschiedenen Tagen richtig war.</span></span></div>';
    if (ln > 0) h += '<button type="button" class="btn ' + (all && !today ? 'primary ' : '') + 'nw-big" data-mu="hap">' + (today ? '✅ Häppchen heute geschafft · nochmal?' : '🎵 Tages-Häppchen · 10 Aufgaben · ca. 5 Min') + '</button>';
    else h += '<p class="nw-small">Das Tages-Häppchen startet, sobald du die erste Etappe gelernt hast.</p>';
    h += '<ul class="nw-areas">' + areaStats(S).map(function (a) { return '<li><span>' + a.name + '</span><span class="nw-bar"><i style="width:' + a.p + '%"></i></span><b>' + a.p + ' %</b></li>'; }).join('') + '</ul></section>';
    h += '<section class="card voc-card nw-card"><p class="voc-eyebrow">Gezielt üben</p><div class="nw-grid">';
    h += lockBtn('t:werte', '🎵 Notenwerte', 0, ln);
    h += lockBtn('t:zaehl', '🔢 Zählen', 2, ln);
    h += lockBtn('t:fill', '🧩 Takt ergänzen', 2, ln);
    h += lockBtn('t:ohr', '👂 Rhythmus-Ohr', 2, ln);
    h += lockBtn('t:tf', '✅ Richtig oder falsch?', 3, ln);
    h += lockBtn('t:fix', '🔍 Fehler-Detektiv', 3, ln);
    h += lockBtn('t:build', '✏️ Takt-Baukasten', 4, ln);
    h += '</div><p class="nw-small">Bei jeder Aufgabe darfst du nachschauen – das zählt nicht als Fehler. Mit ▶ kannst du dir einen Takt anhören.</p></section>';
    /* Probe-Tests */
    h += '<section class="card voc-card nw-card"><p class="voc-eyebrow">Probe-Tests mit Note</p>';
    h += '<p class="voc-how">Wie im echten Test: keine Tipps, kein Nachschauen. Erst nach dem Abgeben gibt es Punkte, Prozent und eine Note. Jedes Mal kommen neue Takte.' + (all ? '' : ' <b>Die Probe-Tests gehen auf, sobald alle 5 Etappen gelernt sind.</b>') + '</p><div class="pr-list">';
    [1, 2, 3].forEach(function (n) {
      var res = probeRes(S, n), last = res[res.length - 1], best = res.slice().sort(function (a, b) { return a.g - b.g; })[0];
      h += '<div class="pr-card" style="--pc:' + ['#FFD66B', '#8FD3FF', '#F7A8C8'][n - 1] + '"><span class="pr-num">' + n + '</span><div class="pr-txt"><h3>Probe-Test ' + n + '<span class="pr-lvl">' + PLV[n - 1] + '</span></h3><p>' + ['Notenwerte, Richtig/Falsch, Zählen, ein Fehler, Takt bauen.', 'Mit gemischten Gruppen und Halben, zwei Fehler finden und verbessern.', 'Alles gemischt, wie der echte Test.'][n - 1] + ' · ca. 15 Min · 22 Punkte</p>' + (last ? '<p class="pr-status">Zuletzt: <b>Note ' + last.g + '</b> (' + Math.round(last.p / last.m * 100) + ' %)' + (best && best !== last ? ' · beste: Note ' + best.g : '') + '</p>' : '') + '</div><div class="pr-acts">' + (all ? '<button type="button" class="pr-open pr-tab" data-mu="probe" data-n="' + n + '">' + (last ? 'Nochmal schreiben' : 'Probe-Test schreiben') + '</button>' : '<button type="button" class="pr-open pr-tab" disabled>🔒 nach Etappe 5</button>') + '</div></div>';
    });
    h += '</div></section>';
    h += '<details class="levels"><summary><span class="lv-title">Merkzettel</span><span class="lv-sum">Notenwerte, Zählen, Fehler</span></summary><div class="lv-body mu-merk">' + merk() + '</div></details>';
    host.innerHTML = h;
  }
  function merk() {
    return '<table class="nw-tab"><tbody>' + [[16, 'hohler Kopf, kein Hals'], [8, 'hohler Kopf mit Hals'], [4, 'ausgefüllter Kopf mit Hals'], [2, 'ein Fähnchen'], [1, 'zwei Fähnchen']].map(function (z) { return '<tr><td>' + noteSvg(z[0]) + '</td><td><b>' + VFULL[z[0]] + '</b><br>' + schlag(z[0]) + ' · ' + z[1] + '</td></tr>'; }).join('') + '</tbody></table>' +
      '<p><b>1 Schlag (eine Viertel) sind:</b></p><div class="mu-kit">' + ONE.map(function (g) { return '<span>' + groupSvg(g) + '<small>' + GR[g].n + '</small></span>'; }).join('') + '</div>' +
      '<p><b>4/4-Takt:</b> genau 4 Schläge pro Takt. Zählen: <b>1 + 2 + 3 + 4 +</b>. Taktangabe vorne, Taktstrich am Ende.</p>' +
      '<p><b>Fehler finden:</b> 1. jede Gruppe einzeln prüfen (genau 1 Schlag?) · 2. Halbe = 2, Ganze = 4 · 3. alles zusammenzählen: genau 4?</p>' +
      '<p><b>Keine ganzen Schläge:</b> 3 Sechzehntel (¾) · 3 Achtel (1½) · 2 Sechzehntel (½) · 1 Achtel (½) · Achtel + 1 Sechzehntel (¾)</p>';
  }

  /* ---------- Etappe lernen ---------- */
  function cardHtml(c) {
    var i = PLAY.length; if (c.play) PLAY.push(c.play);
    return '<div class="nw-lcard"><p class="nw-lt">' + c.t + '</p><div class="mu-fig">' + c.fig() + '</div>' + (c.play ? playBtn(i) : '') + '<p class="nw-lx">' + c.x + '</p>' + (c.tip ? '<p class="nw-tip">💡 ' + c.tip + '</p>' : '') + '</div>';
  }
  function startLesson(i, readOnly) {
    var ln = learnedN();
    if (!readOnly && i > ln) i = ln;
    if (i >= LESSONS.length) { home(); return; }
    R = { L: LESSONS[i], ci: 0, read: !!readOnly || i < ln }; mode = 'lesson'; drawLesson();
  }
  function drawLesson() {
    var L = R.L, n = L.cards.length, c = L.cards[R.ci], last = R.ci === n - 1; PLAY = [];
    var h = header('Etappe ' + L.nr + ': ' + L.name, 'Lernkarte ' + (R.ci + 1) + ' von ' + n + (R.read ? ' · nachlesen' : ', danach ein kurzer Check'));
    h += '<section class="card voc-card nw-card"><span class="nw-bar nw-top"><i style="width:' + ((R.ci + 1) / (n + (R.read ? 0 : 1)) * 100) + '%"></i></span>';
    if (R.ci === 0 && !R.read) h += '<p class="nw-small">Lies jede Karte in Ruhe, wie im Heft. Danach kommen ein paar kurze Fragen. Dabei darfst du jederzeit nachschauen.</p>';
    h += cardHtml(c);
    h += '<div class="nw-row2">' + (R.ci > 0 ? '<button type="button" class="btn" data-mu="lprev">← Zurück</button>' : '<span></span>') + '<button type="button" class="btn primary" data-mu="lnext">' + (last ? (R.read ? 'Fertig ✓' : 'Verstanden – zum Check ✓') : 'Weiter →') + '</button></div></section>';
    host.innerHTML = h; window.scrollTo(0, 0);
  }
  function lessonNext() {
    if (R.ci < R.L.cards.length - 1) { R.ci++; drawLesson(); return; }
    if (R.read) { home(); return; }
    var L = R.L, S = st(), ln = learnedN(S);
    var mine = shuffle(SK.filter(function (s) { return s.L === L.i; })), items = mine.slice(0, 5);
    while (items.length < 5) items.push(pick(mine));
    var old = shuffle(SK.filter(function (s) { return s.L < Math.min(L.i, ln); })).sort(function (a, b) { var xa = S.it[a.id], xb = S.it[b.id]; return (xa ? xa.b : 0) - (xb ? xb.b : 0); });
    startRound(shuffle(items).concat(old.slice(0, 2)), 'Etappe ' + L.nr + ': Kurz-Check', false);
    R.lesson = L;
  }

  /* ---------- Runden (Häppchen, Check, Üben) ---------- */
  function startRound(sks, name, isHap) {
    R = { items: sks.map(function (s) { return { s: s, q: gen(s) }; }), i: 0, name: name, hap: isHap, ok: 0, first: {}, before: {}, peeked: {}, S: st() };
    R.items.forEach(function (it) { var x = R.S.it[it.s.id]; if (!(it.s.id in R.before)) R.before[it.s.id] = x ? x.b : -1; });
    mode = 'round'; renderQ();
  }
  function cur() { return R.items[R.i]; }
  function optsH(o, sel) { return '<div class="nw-opts mu-opts' + (o.length === 2 ? ' two' : '') + '">' + o.map(function (x, i) { return '<button type="button" class="nw-opt' + (i === sel ? ' sel' : '') + '" data-muo="' + i + '">' + esc(x) + '</button>'; }).join('') + '</div>'; }
  function gOptsH(o, sel) { return '<div class="mu-gopts">' + o.map(function (g, i) { return '<button type="button" class="mu-gopt' + (i === sel ? ' sel' : '') + '" data-mug2' + '="' + i + '" aria-label="' + esc(GR[g].n) + '">' + groupSvg(g) + '</button>'; }).join('') + '</div>'; }
  function qBody(q, test) {
    var h = '<p class="nw-q">' + q.ask + '</p>';
    if (q.fig) h += '<div class="mu-fig">' + q.fig + '</div>';
    if (q.k === 'build') {
      q.cur = q.cur || [];
      h += '<div class="mu-fig" id="muBuildFig">' + buildFig(q, test) + '</div>';
      h += '<div class="mu-kitbtns">' + KIT.map(function (g) { return '<button type="button" class="mu-gopt" data-mukit="' + g + '" aria-label="' + esc(GR[g].n) + '">' + groupSvg(g) + '<small>' + GR[g].n + '</small></button>'; }).join('') + '</div>';
      h += '<div class="nw-row2"><button type="button" class="btn" data-mu="bundo">⌫ Letzten Baustein weg</button><button type="button" class="btn" data-mu="bclear">Alles löschen</button></div>';
      h += '<button type="button" class="btn primary" data-mu="' + (test ? 'tnext' : 'check') + '">' + (test ? 'Weiter →' : 'Prüfen') + '</button>';
      return h;
    }
    if (q.m) {
      var o = { aria: 'Takt' };
      if (q.hiI != null) { o.hi = {}; o.hi[q.hiI] = '#FFF0A8'; }
      if (q.gapV) o.gapV = q.gapV;
      if (q.tapSol && !(q.k === 'fix' && q.step === 2)) o.tap = true;
      if (q.k === 'fix' && q.tapI != null) { o.hi = {}; o.hi[q.tapI] = '#FFE1E1'; }
      if (q.k === 'tap' || q.k === 'pos' || q.k === 'fix') { if (q.sel != null && q.k !== 'fix') { o.hi = {}; o.hi[q.sel] = '#FFE7A0'; } }
      h += '<div class="mu-fig mu-tapfig">' + measureSvg(q.m, o) + '</div>';
      if (!test && q.k !== 'fill') { var pi = PLAY.length; PLAY.push(q.m.filter(function (g) { return g !== '?'; })); h += playBtn(pi); }
    }
    if (q.k === 'fix') {
      if (q.step === 2) h += '<p class="nw-q">2. Welche Gruppe gehört an diese Stelle?</p>' + gOptsH(q.gopts, q.gsel);
      else if (test && q.tapI != null) h += '<p class="nw-small">Markiert. Du kannst noch eine andere Gruppe antippen.</p><p class="nw-q">2. Welche Gruppe gehört an diese Stelle?</p>' + gOptsH(q.gopts, q.gsel);
    } else if (q.gopts) h += gOptsH(q.gopts, test ? q.gsel : null);
    else if (q.opts) h += optsH(q.opts, test ? q.osel : null);
    if (test && (q.k === 'tap' || q.k === 'pos') && q.sel != null) h += '<p class="nw-small">Markiert. Du kannst noch umentscheiden.</p>';
    return h;
  }
  function buildFig(q, test) {
    var m = q.cur, s = sum(m);
    var fig = m.length ? measureSvg(m, { labels: !test && s === 16 }) : '<p class="nw-small mu-empty">Tippe unten auf die Bausteine. Dein Takt erscheint hier.</p>';
    if (!test) fig += '<p class="mu-count ' + (s === 16 ? 'ok' : s > 16 ? 'bad' : '') + '">' + (s > 16 ? '⚠️ ' + schlag(s) + ' – das ist zu viel!' : schlag(s) + ' von 4') + '</p>';
    return fig;
  }
  function renderQ(keep) {
    var it = cur(), q = it.q; if (!keep) { R.answered = false; delete R.peeked[it.s.id]; } PLAY = [];
    var n = R.items.length, h = header(R.name, 'Aufgabe ' + Math.min(R.i + 1, n) + ' von ' + n);
    h += '<section class="card voc-card nw-card"><span class="nw-bar nw-top"><i style="width:' + (R.i / n * 100) + '%"></i></span>' + qBody(q, false) + '<button type="button" class="btn small nw-peekb" data-mu="peek">📖 Nachschauen</button><div id="muPeek" class="nw-peek" hidden></div><div id="muFb" class="nw-fb" hidden></div></section>';
    host.innerHTML = h; window.scrollTo(0, 0);
  }
  function peek() {
    var it = cur(), box = $('muPeek'); if (!box) return;
    if (!box.hidden) { box.hidden = true; return; }
    if (!R.answered) R.peeked[it.s.id] = 1;
    var L = LESSONS[it.s.L], pp = PLAY.length;
    box.innerHTML = '<p class="nw-small"><b>📖 Nachschauen</b> – zählt nicht als Fehler.</p>' + L.cards.map(cardHtml).join('');
    box.hidden = false;
  }
  /* Antwort bewerten → { r: 1 | 0.5 | 0, sol: HTML der Lösung } */
  function grade(q) {
    var r = 0, sol = '';
    if (q.k === 'build') {
      var s = sum(q.cur), okS = s === 16, okC = okS && q.c.ok(q.cur);
      r = okS && okC ? 1 : okS ? 0.5 : 0;
      q.parts = [okS ? 1 : 0, okC ? 1 : 0];
      sol = !q.cur.length ? 'Du hast noch keinen Baustein gesetzt.' : !okS ? 'Dein Takt hat ' + schlag(s) + ', es müssen genau 4 sein.' : !okC ? '4 Schläge stimmen ✓, aber die Bedingung „' + esc(q.c.t) + '“ ist noch nicht erfüllt.' : '';
      if (r < 1) { var ex = exampleBuild(q.c); if (ex) sol += '<div class="mu-fig">' + measureSvg(ex, { labels: true }) + '</div><span class="nw-small">So könnte es aussehen.</span>'; }
    } else if (q.k === 'fix') {
      var a = q.tapI === q.tapSol[0] ? 1 : 0, b = q.gsel != null && val(q.gopts[q.gsel]) === 4 ? 1 : 0;
      q.parts = [a, b]; r = a && b ? 1 : a || b ? 0.5 : 0;
      var good = q.m.slice(); good[q.tapSol[0]] = q.gsol;
      sol = 'Falsch war die rot markierte Gruppe (' + esc(GR[q.m[q.tapSol[0]]].n) + ' = ' + bt(val(q.m[q.tapSol[0]])) + ' Schlag).<div class="mu-fig">' + measureSvg(q.m, { red: one(q.tapSol[0]), hi: one(q.tapSol[0], '#FFE1E1') }) + '</div>Richtig, zum Beispiel:<div class="mu-fig">' + measureSvg(good, { labels: true, hi: one(q.tapSol[0], '#DFF5E3') }) + '</div>';
    } else if (q.tapSol) {
      r = q.tapSol.indexOf(q.sel) >= 0 ? 1 : 0;
      sol = '<div class="mu-fig">' + measureSvg(q.m, { hi: one(q.tapSol[0], '#DFF5E3'), labels: q.k === 'pos' }) + '</div>';
    } else if (q.gopts) {
      r = q.gsel != null && (q.k === 'fill' ? val(q.gopts[q.gsel]) === q.gapV && !GR[q.gopts[q.gsel]].bad : q.gopts[q.gsel] === q.gsol) ? 1 : 0;
      sol = q.k === 'fill' ? '<div class="mu-fig">' + measureSvg(q.full, { labels: true }) + '</div>' : '<div class="mu-fig">' + groupSvg(q.gsol) + '</div>';
    } else {
      r = q.osel != null && q.opts[q.osel] === q.sol ? 1 : 0;
      sol = '<b>' + esc(q.sol) + '</b>';
      if (q.k === 'tf' && q.badI != null) sol += '<div class="mu-fig">' + measureSvg(q.m, { red: one(q.badI), hi: one(q.badI, '#FFE1E1') }) + '</div>';
      if ((q.k === 'cnt' || q.k === 'tf' || q.k === 'how') && q.sol !== 'falsch' && sum(q.m) === 16) sol += '<div class="mu-fig">' + measureSvg(q.m, { labels: true, cnt: q.k === 'cnt', hi: q.hiI != null ? one(q.hiI, '#FFF0A8') : null }) + '</div>';
    }
    return { r: r, sol: sol };
  }
  function one(i, v) { var o = {}; o[i] = v || 1; return o; }
  function exampleBuild(c) {
    for (var t = 0; t < 400; t++) { var m = goodMeasure(Math.random, { hp: 0.4, w: true }); if (c.ok(m)) return m; }
    return null;
  }
  function check() {
    if (R.answered) return;
    var it = cur(), q = it.q;
    if (q.k === 'build' && !q.cur.length) { toast('Tippe zuerst auf die Bausteine.'); return; }
    var g = grade(q);
    R.answered = true;
    var id = it.s.id, firstTime = !it.again, peeked = !!R.peeked[id];
    if (firstTime) { R.first[id] = g.r; if (peeked && g.r >= 1) seen(id, R.S); else rate(id, g.r, R.S); save(R.S); if (g.r >= 1) { R.ok++; if (window.LU5Pts) LU5Pts.add(1); } }
    if ((g.r < 1 || peeked) && firstTime) R.items.push({ s: it.s, q: gen(it.s), again: true });
    host.querySelectorAll('[data-muo],[data-mug2],[data-mukit],[data-mu="bundo"],[data-mu="bclear"]').forEach(function (b) { b.disabled = true; });
    host.querySelectorAll('[data-muo]').forEach(function (b) { var i = +b.getAttribute('data-muo'); if (q.opts[i] === q.sol) b.classList.add('ok'); else if (i === q.osel) b.classList.add('bad'); });
    host.querySelectorAll('[data-mug2]').forEach(function (b) { var i = +b.getAttribute('data-mug2'), gg = q.gopts[i], good = q.k === 'fill' ? val(gg) === q.gapV && !GR[gg].bad : q.k === 'fix' ? val(gg) === 4 && !GR[gg].bad : gg === q.gsol; if (good) b.classList.add('ok'); else if (i === q.gsel) b.classList.add('bad'); });
    var cb = host.querySelector('[data-mu="check"]'); if (cb) cb.hidden = true;
    var fb = $('muFb');
    var head = g.r >= 1 ? pick(['Richtig! ✓', 'Super! ✓', 'Genau! ✓', 'Stark! ✓']) : g.r > 0 ? 'Halb richtig.' : 'Noch nicht.';
    fb.className = 'nw-fb ' + (g.r >= 1 ? 'ok' : g.r > 0 ? 'half' : 'bad');
    fb.innerHTML = '<b>' + head + '</b>' + (g.r < 1 && g.sol ? (q.k === 'build' ? ' ' : ' Richtig ist: ') + g.sol : '') + (q.why && (g.r < 1 || q.k === 'how' || q.k === 'tf') ? '<br><span class="nw-small">' + esc(q.why) + '</span>' : '') +
      (g.r < 1 && firstTime ? '<br><span class="nw-small">Eine ähnliche Aufgabe kommt am Ende noch einmal.</span>' : peeked && firstTime ? '<br><span class="nw-small">Mit Nachschauen geschafft 👍 Am Ende kommt noch eine ähnliche – dann schaffst du sie allein.</span>' : '') +
      '<br><button type="button" class="btn primary" data-mu="next">Weiter →</button>';
    fb.hidden = false;
    var nb = fb.querySelector('[data-mu="next"]'); if (nb) nb.focus({ preventScroll: true });
  }
  function next() { R.i++; if (R.i >= R.items.length) end(); else renderQ(); }
  function end() {
    var S0 = st(), k = dayKey();
    if (R.lesson) {
      if (!S0.L[R.lesson.id]) { S0.L[R.lesson.id] = k; S0.ld = { day: k, n: learnedToday(S0) + 1 }; }
      save(S0);
      var L = R.lesson, nx = LESSONS[L.i + 1], n0 = Object.keys(R.first).length;
      var hl = header('Etappe ' + L.nr + ': ' + L.name, 'gelernt') + '<section class="card voc-card nw-card nw-end"><p class="nw-big-txt">🎉 Etappe ' + L.nr + ' gelernt' + esc(kidName(', ')) + '!</p>';
      hl += '<p>' + (R.ok === n0 ? '🌟 Alles beim ersten Mal richtig.' : '✅ ' + R.ok + ' von ' + n0 + ' Fragen beim ersten Mal richtig.') + ' Ab jetzt kommt „' + esc(L.name) + '“ im Tages-Häppchen dran, damit es im Kopf bleibt.</p>';
      hl += '<button type="button" class="btn primary" data-mu="home">Fertig</button>' + (nx ? '<button type="button" class="btn small" data-mu="lesson" data-i="' + (L.i + 1) + '">Gleich die nächste Etappe</button>' : '') + '</section>';
      host.innerHTML = hl; mode = 'end';
      toast('📖 Musik-Etappe ' + L.nr + ' geschafft! Super' + kidName(', ') + '!');
      if (window.LU5Plan) window.LU5Plan();
      return;
    }
    if (R.hap) { S0.hd = k; save(S0); }
    var S = st(), n = Object.keys(R.first).length, up = [];
    Object.keys(R.first).forEach(function (id) { var x = S.it[id]; if (x && x.b >= 2 && R.before[id] < 2) up.push(id); });
    var p = pct(S), h = header(R.name, 'geschafft');
    h += '<section class="card voc-card nw-card nw-end"><p class="nw-big-txt">' + (R.ok === n ? '🌟 Alles beim ersten Mal richtig' + esc(kidName(', ')) + '!' : '✅ ' + R.ok + ' von ' + n + ' beim ersten Mal richtig') + '</p>';
    h += '<div class="nw-prog"><span class="nw-ring mu-ring" style="--p:' + p + '"><b>' + p + ' %</b></span><span><b>Klappt schon: ' + p + ' %</b>' + (up.length ? '<br>📈 ' + up.length + (up.length === 1 ? ' Aufgabenart ist' : ' Aufgabenarten sind') + ' heute neu „sicher“ geworden.' : '') + '</span></div>';
    h += '<button type="button" class="btn primary" data-mu="home">Fertig</button>' + (R.hap ? '<button type="button" class="btn small" data-mu="hap">Noch ein Häppchen (Bonus)</button>' : '') + '</section>';
    host.innerHTML = h; mode = 'end';
    if (R.hap) toast('🎵 Musik-Häppchen geschafft! Super' + kidName(', ') + '!');
    if (window.LU5Plan) window.LU5Plan();
  }
  function topicRound(t) {
    var S = st(), ids = {
      werte: ['nm:w', 'nm:h', 'nm:q', 'nm:8', 'nm:16', 'vl:w', 'vl:h', 'eq:8', 'eq:16', 'eq:mix', 'eq:big', 'grp'],
      zaehl: ['pos', 'cnt', 'pos', 'cnt', 'pos', 'cnt', 't44', 'pos'],
      fill: ['fill', 'fill', 'fill', 'fill', 'fillh', 'fill', 'fillh', 'fill'],
      tf: ['tf', 'how', 'tf', 'how', 'tf', 'tf', 'how', 'tf'],
      fix: ['tap', 'fix', 'tap', 'fix', 'fix', 'fix'],
      build: ['build', 'build', 'build', 'build', 'build']
    }[t];
    var name = { werte: 'Notenwerte', zaehl: 'Zählen', fill: 'Takt ergänzen', tf: 'Richtig oder falsch?', fix: 'Fehler-Detektiv', build: 'Takt-Baukasten' }[t];
    var list = ids.map(function (id) { return SKM[id]; }).filter(function (s) { return unlocked(s.id, S) || t === 'werte' && s.L === 0; });
    if (!list.length) { home(); return; }
    if (t === 'werte') list = shuffle(list).slice(0, 10);
    startRound(list, name, false);
  }

  /* ---------- Rhythmus-Ohr ---------- */
  function startEar() {
    R = { ear: true, i: 0, n: 6, ok: 0 }; mode = 'ear'; earQ();
  }
  function earQ() {
    var a = goodMeasure(Math.random, { hp: 0.25 }), o = [a];
    for (var t = 0; t < 50 && o.length < 3; t++) {
      var b = a.slice(), i = Math.floor(Math.random() * b.length);
      if (b[i] === 'H') b.splice(i, 1, pick(ONE), pick(ONE)); else b[i] = pick(ONE.filter(function (g) { return g !== b[i]; }));
      if (!o.some(function (x) { return x.join() === b.join(); })) o.push(b);
    }
    R.m = a; R.o = shuffle(o); R.answered = false; PLAY = [a];
    var h = header('Rhythmus-Ohr', 'Aufgabe ' + (R.i + 1) + ' von ' + R.n);
    h += '<section class="card voc-card nw-card"><p class="nw-q">Hör genau hin: Welcher Takt wird gespielt?</p><p class="nw-small">Erst kommen 4 Einzähl-Klicks, dann der Rhythmus. Du kannst so oft hören, wie du willst.</p>' + playBtn(0);
    h += '<div class="mu-ear">' + R.o.map(function (m, i) { return '<button type="button" class="mu-gopt mu-earb" data-muear="' + i + '">' + measureSvg(m, {}) + '</button>'; }).join('') + '</div><div id="muFb" class="nw-fb" hidden></div></section>';
    host.innerHTML = h; window.scrollTo(0, 0);
    play(a);
  }
  function earPick(i) {
    if (R.answered) return; R.answered = true;
    var ok = R.o[i] === R.m; if (ok) R.ok++;
    host.querySelectorAll('[data-muear]').forEach(function (b) { var j = +b.getAttribute('data-muear'); b.disabled = true; if (R.o[j] === R.m) b.classList.add('ok'); else if (j === i) b.classList.add('bad'); });
    var fb = $('muFb'); fb.className = 'nw-fb ' + (ok ? 'ok' : 'bad');
    fb.innerHTML = '<b>' + (ok ? 'Richtig gehört! ✓' : 'Nicht ganz – der grüne Takt war es.') + '</b> Hör ihn dir ruhig noch einmal an.<br><button type="button" class="btn primary" data-mu="earnext">' + (R.i + 1 >= R.n ? 'Fertig' : 'Weiter →') + '</button>';
    fb.hidden = false;
  }

  /* ---------- Probe-Test ---------- */
  function buildProbe(n, seed) {
    var r = seeded(seed), T = [], i;
    function qs(list) { return list.map(function (id) { return gen(SKM[id], r, n); }); }
    var vals = n === 1 ? ['nm:w', 'nm:h', 'nm:q', 'nm:8'] : shuffle(['nm:w', 'nm:h', 'nm:q', 'nm:8', 'nm:16'], r).slice(0, 4);
    T.push({ t: 'Wie heißen die Noten?', pts: 1, qs: qs(vals) });
    T.push({ t: 'Rechne mit Notenwerten.', pts: 1, qs: qs(n === 1 ? ['vl:h', 'eq:8', 'eq:16'] : shuffle(['eq:8', 'eq:16', 'eq:mix', 'eq:big', 'vl:w'], r).slice(0, 3)) });
    var tfq = []; for (i = 0; i < 4; i++) { var q; do { q = gen(SKM.tf, r, n); } while ((i < 2) !== (q.sol === 'richtig')); tfq.push(q); }
    T.push({ t: 'Richtig oder falsch? Hat der Takt genau 4 Schläge?', pts: 1, qs: shuffle(tfq, r) });
    T.push({ t: 'Zählen.', pts: 1, qs: qs(n === 1 ? ['pos', 'cnt', 'cnt'] : ['pos', 'pos', 'cnt']) });
    T.push({ t: 'Finde den Fehler und schreibe richtig!', pts: 2, qs: qs(['fix', 'fix']) });
    T.push({ t: 'Ergänze den Takt.', pts: 1, qs: qs(n === 1 ? ['fill', 'fill'] : ['fill', 'fillh']) });
    T.push({ t: 'Schreibe den Takt richtig!', pts: 2, qs: [gen(SKM.build, r, n === 1 ? 1 : 2)] });
    var flat = []; T.forEach(function (t, ti) { t.qs.forEach(function (q, qi) { q.task = ti; q.nr = qi; q.pts = t.pts; flat.push(q); }); });
    return { n: n, T: T, flat: flat };
  }
  function startProbe(n) {
    var S = st(), att = probeRes(S, n).length;
    R = { probe: buildProbe(n, n * 7919 + att * 104729 + (S.P['s' + n] || 0)), i: 0, t0: Date.now() };
    S.P['s' + n] = (S.P['s' + n] || 0) + 1; save(S);
    mode = 'probe'; probeQ();
  }
  function probeQ() {
    var P = R.probe, q = P.flat[R.i], T = P.T[q.task]; PLAY = [];
    var h = header('Probe-Test ' + P.n + ' · ' + PLV[P.n - 1], 'Aufgabe ' + (R.i + 1) + ' von ' + P.flat.length + ' · keine Tipps');
    h += '<section class="card voc-card nw-card"><span class="nw-bar nw-top"><i style="width:' + (R.i / P.flat.length * 100) + '%"></i></span>';
    h += '<p class="voc-eyebrow">Aufgabe ' + (q.task + 1) + ': ' + esc(T.t) + (T.qs.length > 1 ? ' (' + String.fromCharCode(97 + q.nr) + ')' : '') + ' · ' + (q.pts === 1 ? '1 Punkt' : q.pts + ' Punkte') + '</p>';
    h += qBody(q, true);
    if (q.k !== 'build') h += '<button type="button" class="btn primary" data-mu="tnext">' + (R.i + 1 >= P.flat.length ? 'Abgeben ✓' : 'Weiter →') + '</button>';
    h += (R.i > 0 ? '<button type="button" class="btn small" data-mu="tprev">← Zurück</button>' : '') + '</section>';
    host.innerHTML = h; window.scrollTo(0, 0);
  }
  function probeNext() {
    var P = R.probe, q = P.flat[R.i];
    var answered = q.k === 'build' ? q.cur && q.cur.length : q.k === 'fix' ? q.tapI != null && q.gsel != null : q.tapSol ? q.sel != null : q.gopts ? q.gsel != null : q.osel != null;
    if (!answered && !R.skipOk) { R.skipOk = true; toast('Noch nichts gewählt. Nochmal auf „Weiter“ tippen, um die Aufgabe leer zu lassen.'); return; }
    R.skipOk = false;
    if (R.i + 1 >= P.flat.length) { probeEnd(); return; }
    R.i++; probeQ();
  }
  function gradeOf(p) { var B = [0.92, 0.81, 0.67, 0.5, 0.3]; for (var i = 0; i < B.length; i++) if (p >= B[i] - 1e-9) return i + 1; return 6; }
  function probeEnd() {
    var P = R.probe, got = 0, max = 0, rows = [];
    P.flat.forEach(function (q, i) {
      var g = grade(q), pts = q.pts === 2 && q.parts ? q.parts[0] + q.parts[1] : g.r >= 1 ? q.pts : 0;
      got += pts; max += q.pts; q.got = pts; q.solH = g.sol;
    });
    var p = got / max, note = gradeOf(p), S = st(), min = Math.max(1, Math.round((Date.now() - R.t0) / 60000));
    S.P['p' + P.n] = probeRes(S, P.n).concat([{ d: Date.now(), g: note, p: got, m: max }]);
    var all = 0; P.flat.forEach(function (q) { rate(q.sk, q.got >= q.pts ? 1 : 0, S); });
    save(S);
    var h = header('Probe-Test ' + P.n + ' · ' + PLV[P.n - 1], 'abgegeben nach ' + min + ' Min');
    h += '<section class="card voc-card nw-card nw-end"><p class="nw-big-txt">' + (note <= 2 ? '🌟 ' : '') + 'Note ' + note + '</p>';
    h += '<p class="ka-score"><b>' + got + ' von ' + max + ' Punkten</b> · ' + Math.round(p * 100) + ' %</p><div class="nw-bar"><i style="width:' + Math.round(p * 100) + '%"></i></div>';
    h += '<details class="ka-scale"><summary>Notenschlüssel</summary><p>1 ab 92 % · 2 ab 81 % · 3 ab 67 % · 4 ab 50 % · 5 ab 30 % · darunter 6. Das ist eine übliche Staffelung – die Lehrerin kann anders werten.</p></details>';
    h += '<p>' + (note <= 2 ? 'Richtig stark' + esc(kidName(', ')) + '! ' : '') + 'Hier siehst du jede Aufgabe. Die nicht ganz richtigen kommen in den nächsten Häppchen öfter dran.</p>';
    P.T.forEach(function (T, ti) {
      var tg = 0, tm = 0; T.qs.forEach(function (q) { tg += q.got; tm += q.pts; });
      h += '<details class="mu-rev"' + (tg < tm ? ' open' : '') + '><summary><b>' + (tg >= tm ? '✅' : '🔁') + ' Aufgabe ' + (ti + 1) + ': ' + esc(T.t) + '</b> <span>' + tg + ' / ' + tm + ' P.</span></summary>';
      T.qs.forEach(function (q, qi) {
        h += '<div class="mu-revq ' + (q.got >= q.pts ? 'ok' : q.got > 0 ? 'half' : 'bad') + '"><p>' + (T.qs.length > 1 ? '(' + String.fromCharCode(97 + qi) + ') ' : '') + q.ask.replace(/<\/?b>/g, '') + ' <b>' + q.got + '/' + q.pts + '</b></p>';
        if (q.fig) h += '<div class="mu-fig">' + q.fig + '</div>';
        if (q.m && q.opts) h += '<div class="mu-fig">' + measureSvg(q.m, q.hiI != null ? { hi: one(q.hiI, '#FFF0A8') } : {}) + '</div>';
        if (q.got < q.pts) h += '<p class="nw-small">Deine Antwort: ' + yourAns(q) + '</p><div>Richtig: ' + q.solH + '</div>' + (q.why ? '<p class="nw-small">' + esc(q.why) + '</p>' : '');
        h += '</div>';
      });
      h += '</details>';
    });
    h += '<button type="button" class="btn primary" data-mu="home">Fertig</button></section>';
    host.innerHTML = h; mode = 'end'; window.scrollTo(0, 0);
    toast('📝 Musik-Probe-Test ' + P.n + ' abgegeben: Note ' + note);
    if (window.LU5Plan) window.LU5Plan();
  }
  function yourAns(q) {
    if (q.k === 'build') return q.cur.length ? '<div class="mu-fig">' + measureSvg(q.cur, {}) + '</div>' : '– leer –';
    if (q.k === 'fix') return (q.tapI != null ? '<div class="mu-fig">' + measureSvg(q.m, { hi: one(q.tapI, '#FFE7A0') }) + '</div>' : 'nichts markiert') + (q.gsel != null ? ' ersetzt durch ' + esc(GR[q.gopts[q.gsel]].n) : '');
    if (q.tapSol) return q.sel != null ? '<div class="mu-fig">' + measureSvg(q.m, { hi: one(q.sel, '#FFE7A0') }) + '</div>' : '– leer –';
    if (q.gopts) return q.gsel != null ? esc(GR[q.gopts[q.gsel]].n) : '– leer –';
    return q.osel != null ? '<b>' + esc(q.opts[q.osel]) + '</b>' : '– leer –';
  }

  /* ---------- Klicks ---------- */
  function curQ() { return mode === 'probe' ? R.probe.flat[R.i] : mode === 'round' ? cur().q : null; }
  function redraw() { if (mode === 'probe') probeQ(); else { var fb = $('muFb'), pk = $('muPeek'); var keepPeek = pk && !pk.hidden; renderQ(true); if (keepPeek) peek(); } }
  $('muView').addEventListener('click', function (e) {
    var t = e.target, q = curQ(), el;
    if ((el = t.closest('[data-muear]')) && mode === 'ear') { earPick(+el.getAttribute('data-muear')); return; }
    if (q && !(mode === 'round' && R.answered)) {
      if ((el = t.closest('[data-muo]'))) { q.osel = +el.getAttribute('data-muo'); if (mode === 'round') check(); else { host.querySelectorAll('[data-muo]').forEach(function (b) { b.classList.toggle('sel', b === el); }); } return; }
      if ((el = t.closest('[data-mug]'))) {
        var gi = +el.getAttribute('data-mug');
        if (q.k === 'fix') { if (q.step === 2 && mode === 'round') return; q.tapI = gi; if (mode === 'round') { q.step = 2; } redraw(); return; }
        q.sel = gi; if (mode === 'round') { redraw(); check(); } else redraw(); return;
      }
      if ((el = t.closest('[data-mug2]'))) { q.gsel = +el.getAttribute('data-mug2'); if (mode === 'round') check(); else host.querySelectorAll('[data-mug2]').forEach(function (b) { b.classList.toggle('sel', b === el); }); return; }
      if ((el = t.closest('[data-mukit]')) && q.k === 'build') { q.cur = (q.cur || []).concat([el.getAttribute('data-mukit')]); $('muBuildFig').innerHTML = buildFig(q, mode === 'probe'); return; }
    }
    var b = t.closest('[data-mu]'); if (!b || b.disabled) return;
    var a = b.getAttribute('data-mu');
    if (a === 'home') home();
    else if (a === 'play') play(PLAY[+b.getAttribute('data-p')] || []);
    else if (a === 'lesson') startLesson(+b.getAttribute('data-i'), false);
    else if (a === 'lread') startLesson(+b.getAttribute('data-i'), true);
    else if (a === 'lnext') lessonNext();
    else if (a === 'lprev') { if (R.ci > 0) { R.ci--; drawLesson(); } }
    else if (a === 'peek') peek();
    else if (a === 'hap') startRound(pickHap(st(), 10), 'Tages-Häppchen', true);
    else if (a === 'check') check();
    else if (a === 'next') next();
    else if (a === 'bundo' && q) { q.cur = (q.cur || []).slice(0, -1); $('muBuildFig').innerHTML = buildFig(q, mode === 'probe'); }
    else if (a === 'bclear' && q) { q.cur = []; $('muBuildFig').innerHTML = buildFig(q, mode === 'probe'); }
    else if (a.indexOf('t:') === 0) { if (a === 't:ohr') startEar(); else topicRound(a.slice(2)); }
    else if (a === 'earnext') { R.i++; if (R.i >= R.n) { host.innerHTML = header('Rhythmus-Ohr', 'geschafft') + '<section class="card voc-card nw-card nw-end"><p class="nw-big-txt">👂 ' + R.ok + ' von ' + R.n + ' richtig gehört!</p><button type="button" class="btn primary" data-mu="home">Fertig</button><button type="button" class="btn small" data-mu="t:ohr">Nochmal</button></section>'; mode = 'end'; } else earQ(); }
    else if (a === 'probe') { if (learnedN() >= LESSONS.length) startProbe(+b.getAttribute('data-n')); }
    else if (a === 'tnext') probeNext();
    else if (a === 'tprev') { if (R.i > 0) { R.i--; R.skipOk = false; probeQ(); } }
  });

  function homeTile() {
    var el = $('muTileState'); if (!el) return;
    var S = st(), p = pct(S), ln = learnedN(S), today = S.hd === dayKey() || learnedToday(S) > 0;
    el.textContent = (ln < LESSONS.length ? 'Etappe ' + ln + '/' + LESSONS.length + ' · ' : '') + 'Klappt schon: ' + p + ' %' + (today ? ' · heute ✓' : '');
  }
  /* Tagesplan: d = Tage bis zum Test (null = kein Termin). Gibt Einträge { title, sub, min, done, btn, a } zurück. */
  function planItems(d) {
    var S = st(), ln = learnedN(S), tot = LESSONS.length, k = dayKey(), lt = learnedToday(S), out = [], i;
    var remStart = tot - ln + lt;
    if (remStart > 0) {
      var per = 1;
      if (d != null) {
        /* alle Etappen bis 3 Tage vor dem Test (dann bleiben 2 Tage für Probe-Tests), mittwochs frei */
        var ldays = 0;
        for (i = 0; i <= Math.max(0, d - 3); i++) { var dt = new Date(); dt.setDate(dt.getDate() + i); if (dt.getDay() !== 3 || i === 0) ldays++; }
        per = Math.ceil(remStart / Math.max(1, ldays));
      }
      per = Math.min(Math.max(per, lt), remStart);
      for (i = 0; i < per; i++) {
        if (i < lt) { var Ld = LESSONS[ln - lt + i]; out.push({ title: 'Musik: Etappe ' + Ld.nr + ' gelernt ✓', sub: Ld.name, min: 5, done: true, btn: 'Ansehen', a: 'home' }); }
        else { var L = LESSONS[ln + i - lt]; out.push({ title: 'Musik: Neu lernen – ' + L.name, sub: 'Etappe ' + L.nr + ' von ' + tot + ' · erst lesen, dann kurze Fragen · ca. 5 Min', min: 5, done: false, btn: 'Los', a: 'learn' }); }
      }
    }
    /* Häppchen, sobald es etwas von früher zu wiederholen gibt */
    if (ln - lt > 0 || ln >= tot && ln > 0) out.push({ title: 'Musik: Takt-Häppchen', sub: '10 kurze Aufgaben · ca. 5 Min · klappt schon ' + pct(S) + ' %', min: 5, done: S.hd === k, btn: S.hd === k ? 'Nochmal' : 'Los', a: 'hap' });
    /* Probe-Tests: wenn alles gelernt ist ab 4 Tagen vorher – spätestens 2 Tage vorher aber auf jeden Fall, auch wenn noch Etappen offen sind. Höchstens 2 am Tag. */
    if ((ln >= tot || (d != null && d <= 2)) && d != null && d >= 1 && d <= 4) {
      function wrote(n, cmp) { return probeRes(S, n).some(function (x) { var dk = dayKey(new Date(x.d)); return cmp === '<' ? dk < k : dk === k; }); }
      var open = [1, 2, 3].filter(function (n) { return !wrote(n, '<'); }), doneT = open.filter(function (n) { return wrote(n, '='); });
      var target = Math.min(2, Math.ceil(open.length / Math.max(1, d)));
      var picks = open.length ? doneT.concat(open.filter(function (n) { return doneT.indexOf(n) < 0; })).slice(0, Math.max(target, doneT.length)) : [];
      if (!open.length && d <= 2) {
        var worst = [1, 2, 3].sort(function (a, b) { var la = probeRes(S, a), lb = probeRes(S, b); return lb[lb.length - 1].g - la[la.length - 1].g; })[0];
        out.push({ title: 'Musik: Probe-Test ' + worst + ' noch einmal', sub: 'mit neuen Takten · ca. 15 Min, mit Note', min: 15, done: [1, 2, 3].some(function (n) { return wrote(n, '='); }), btn: 'Schreiben', a: 'p' + worst });
      }
      picks.forEach(function (n) { var dn = wrote(n, '='); out.push({ title: 'Musik: Probe-Test ' + n, sub: PLV[n - 1] + ' · ca. 15 Min, mit Note', min: 15, done: dn, btn: dn ? 'Ansehen' : 'Schreiben', a: 'p' + n }); });
    }
    return out;
  }
  window.LU5Mu = {
    open: function () { if (['round', 'lesson', 'probe', 'ear'].indexOf(mode) < 0) home(); },
    home: homeTile,
    planItems: planItems,
    run: function (a) {
      if (a === 'learn') { if (learnedN() < LESSONS.length) startLesson(learnedN(), false); else home(); }
      else if (a === 'hap') startRound(pickHap(st(), 10), 'Tages-Häppchen', true);
      else if (/^p[123]$/.test(a)) startProbe(+a.slice(1));
      else home();
    },
    pct: function () { return pct(); },
    learned: function () { return learnedN(); },
    _t: { GR: GR, gen: gen, SK: SK, buildProbe: buildProbe, measureSvg: measureSvg, sum: sum, goodMeasure: goodMeasure, badGroupMeasure: badGroupMeasure, BUILD: BUILD, planItems: planItems, grade: grade }
  };
  homeTile();
  if (window.LU5Plan) window.LU5Plan();
})();
