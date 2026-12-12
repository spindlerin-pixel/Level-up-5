/* =====================================================================
   Level Up 5 · Deutsch: Sachtexte-Profi (Heft „Umgang mit Sachtexten“, Dez. 2026)
   1. Was sind Sachtexte und wozu brauchen wir sie?
   2. Schlüsselwörter markieren
   3. Den Überblick behalten (Zwischenüberschriften/Randnotizen, Fragen mit Zeilenangabe, Mindmap)
   - Lernkarten wie im Heft (jederzeit nachschauen, zählt nicht als Fehler)
   - Tages-Häppchen: 10 kurze Fragen (Frage-Antwort, Lücken, Reihenfolge, Sachtext oder Geschichte?)
   - Text-Detektiv: kurze Sachtexte mit Zeilennummern – Zwischenüberschriften, Schlüsselwörter,
     Fragen mit Zeilenangabe, Mindmap
   - Lernstand in localStorage „de-sach“ (wird mit sync.js mitsynchronisiert)
   ===================================================================== */
(function () {
  function $(id) { return document.getElementById(id); }
  var view = $('deView'); if (!view) return;
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function dayKey(d) { d = d || new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function kidName(pre) { try { var n = JSON.parse(localStorage.getItem('lern-name')); n = n ? String(n).trim() : ''; return n ? (pre || '') + n : ''; } catch (e) { return ''; } }
  function store(k, v) { try { if (v === undefined) { var r = localStorage.getItem(k); return r ? JSON.parse(r) : null; } localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} return null; }
  function norm(s) { return String(s || '').toLowerCase().replace(/[„“"'.,!?:;()]/g, ' ').replace(/\s+/g, ' ').trim(); }

  /* ---------------- Stoff wie im Heft ---------------- */
  var LESSONS = [
    { id: 'L1', nr: 1, name: 'Was sind Sachtexte?', cards: [
      { t: 'Sachtexte informieren', x: '<b>Sachtexte informieren uns über die Wirklichkeit.</b> Sie <b>vermitteln Wissen</b>, <b>erklären Sachverhalte</b> oder <b>geben eine Anleitung</b>.' },
      { t: 'Sachtext oder Geschichte?', x: 'Sachtexte helfen uns, <b>Informationen zu finden</b> und <b>Neues zu lernen</b>.<br>Geschichten dagegen dienen der <b>Unterhaltung</b> und können auch <b>erfundene Ereignisse</b> enthalten.', tip: 'Frag dich: Will mich der Text informieren – oder unterhalten?' },
      { t: 'Wo finden wir Sachtexte?', x: 'Zum Beispiel in <b>Sachbüchern</b>, in der <b>Zeitung</b> oder im <b>Lexikon</b>. Auch Anleitungen, Rezepte und Schulbuchtexte sind Sachtexte.' }
    ] },
    { id: 'L2', nr: 2, name: 'Schlüsselwörter markieren', cards: [
      { t: 'Was sind Schlüsselwörter?', x: 'Schlüsselwörter sind <b>wichtige Wörter</b> in einem Text. Sie helfen uns, den <b>Inhalt zu verstehen</b> und die <b>wichtigsten Informationen</b> zu erkennen.', tip: 'Ein Schlüsselwort „schließt“ den Text auf – wie ein Schlüssel die Tür.' },
      { t: 'Wie finde ich Schlüsselwörter? (1/2)', x: '<b>1.</b> Ich lese den Text <b>aufmerksam</b> durch.<br><b>2.</b> Ich frage mich: <b>Worum geht es in den einzelnen Abschnitten?</b>' },
      { t: 'Wie finde ich Schlüsselwörter? (2/2)', x: '<b>3.</b> Ich achte besonders auf wichtige <b>Fachbegriffe, Ereignisse oder Personen</b>.<br><b>4.</b> Ich <b>markiere</b> Schlüsselwörter und <b>unterstreiche</b> wichtige Zusatzinformationen.', tip: 'Nicht zu viel markieren! Wörter wie „und“, „sehr“ oder „dann“ sind nie Schlüsselwörter.' }
    ] },
    { id: 'L3', nr: 3, name: 'Den Überblick behalten', cards: [
      { t: 'Methoden für den Überblick', x: 'Um den Inhalt eines Sachtextes zu <b>verstehen</b> und zu <b>veranschaulichen</b>, gibt es verschiedene Methoden.' },
      { t: 'Zwischenüberschriften / Randnotizen', x: 'Man kann den Text mit <b>Zwischenüberschriften</b> oder <b>Randnotizen</b> versehen, um den <b>Inhalt eines Sinnabschnitts zusammenzufassen</b>.', tip: 'Eine gute Zwischenüberschrift ist kurz und sagt, worum es im ganzen Abschnitt geht – nicht nur in einem Satz.' },
      { t: 'Fragen und Mindmap', x: 'Man kann <b>Fragen zum Text formulieren und beantworten</b> – mit <b>Zeilenangabe</b> (z. B. „Z. 4–5“).<br>Man kann eine <b>Mindmap</b> erstellen: das Thema in die Mitte, die wichtigsten Punkte als Äste.' }
    ] }
  ];
  var AREAS = [['was', 'Was sind Sachtexte?'], ['sw', 'Schlüsselwörter finden'], ['ueb', 'Überblick: Methoden'], ['zue', 'Zwischenüberschriften'], ['zeile', 'Fragen mit Zeilenangabe'], ['mind', 'Mindmap']];
  var ANAME = {}; AREAS.forEach(function (a) { ANAME[a[0]] = a[1]; });

  /* Häppchen-Fragen: [Bereich, Art, Frage, richtige Antwort(en), falsche Antworten, Erklärung, Lernkarte (Etappe-Index)] */
  var Q = [
    ['was', 'mc', 'Was machen Sachtexte?', 'Sie informieren uns über die Wirklichkeit.', ['Sie erzählen erfundene Abenteuer.', 'Sie sollen uns vor allem zum Lachen bringen.'], 'Sachtexte informieren über die Wirklichkeit: Sie vermitteln Wissen, erklären Sachverhalte oder geben eine Anleitung.', 0],
    ['was', 'mc', 'Wozu dienen Geschichten?', 'Zur Unterhaltung – sie können auch erfundene Ereignisse enthalten.', ['Sie geben immer eine Anleitung.', 'Sie enthalten nur wahre Informationen.'], 'Geschichten dienen der Unterhaltung und können erfundene Ereignisse enthalten. Sachtexte dagegen informieren.', 0],
    ['was', 'mc', 'Wo findest du <b>keinen</b> Sachtext?', 'In einem Märchenbuch', ['Im Lexikon', 'In der Zeitung'], 'Märchen sind erfundene Geschichten. Sachtexte stehen z. B. in Sachbüchern, in der Zeitung oder im Lexikon.', 0],
    ['was', 'gap', 'Sachtexte vermitteln ___, erklären Sachverhalte oder geben Anleitung.', ['Wissen'], ['Spaß', 'Märchen'], 'Sachtexte <b>vermitteln Wissen</b>, erklären Sachverhalte oder geben Anleitung.', 0],
    ['was', 'gap', 'Wir finden Sachtexte z. B. in Sachbüchern, in der Zeitung oder im ___.', ['Lexikon'], ['Märchenbuch', 'Comic'], 'Sachbücher, Zeitung, Lexikon – das sind typische Fundorte für Sachtexte.', 0],
    ['was', 'tf', 'Ein Sachtext darf erfundene Ereignisse enthalten.', 'falsch', ['richtig'], 'Falsch: Sachtexte informieren über die <b>Wirklichkeit</b>. Erfundene Ereignisse gibt es in Geschichten.', 0],
    ['was', 'tf', 'Auch eine Bastelanleitung ist ein Sachtext.', 'richtig', ['falsch'], 'Richtig: Sachtexte können auch eine <b>Anleitung</b> geben.', 0],
    ['was', 'kind', '„Igel halten von November bis März Winterschlaf. Dabei sinkt ihre Körpertemperatur auf etwa 5 Grad.“', 'Sachtext', ['Geschichte'], 'Der Text informiert über Tatsachen aus der Wirklichkeit → Sachtext.', 0],
    ['was', 'kind', '„Igel Igor wollte im Winter nicht schlafen. Heimlich schlich er zum Weihnachtsmarkt und naschte Zuckerwatte.“', 'Geschichte', ['Sachtext'], 'Ein Igel, der zum Weihnachtsmarkt geht – das ist erfunden und soll unterhalten → Geschichte.', 0],
    ['was', 'kind', '„Für das Experiment brauchst du ein Glas Wasser und einen Löffel Salz. Rühre das Salz langsam ein.“', 'Sachtext', ['Geschichte'], 'Eine Anleitung ist ein Sachtext – sie erklärt, wie man etwas macht.', 0],
    ['was', 'kind', '„Als Lena die alte Truhe öffnete, glitzerte darin ein Schatz. Plötzlich hörte sie eine Stimme …“', 'Geschichte', ['Sachtext'], 'Spannung, eine Figur und ein Geheimnis: Das soll unterhalten → Geschichte.', 0],
    ['was', 'kind', '„Der Dom zu Speyer gehört seit 1981 zum UNESCO-Welterbe.“', 'Sachtext', ['Geschichte'], 'Ein Fakt mit Jahreszahl, der informiert → Sachtext.', 0],
    ['sw', 'mc', 'Was sind Schlüsselwörter?', 'Wichtige Wörter, die helfen, den Inhalt zu verstehen.', ['Alle Wörter, die großgeschrieben werden.', 'Wörter, die besonders lang sind.'], 'Schlüsselwörter sind wichtige Wörter in einem Text. Sie helfen, den Inhalt zu verstehen und die wichtigsten Informationen zu erkennen.', 1],
    ['sw', 'mc', 'Was machst du als <b>Erstes</b>, um Schlüsselwörter zu finden?', 'Ich lese den Text aufmerksam durch.', ['Ich markiere sofort alle Nomen.', 'Ich lese nur die Überschrift.'], 'Schritt 1: Den Text aufmerksam durchlesen. Erst danach wird markiert.', 1],
    ['sw', 'mc', 'Worauf achtest du beim Suchen von Schlüsselwörtern besonders?', 'Auf Fachbegriffe, Ereignisse oder Personen', ['Auf Wörter wie „und“, „dann“, „sehr“', 'Auf die Satzzeichen'], 'Schritt 3: Besonders auf wichtige Fachbegriffe, Ereignisse oder Personen achten.', 1],
    ['sw', 'mc', 'Was ist der Unterschied zwischen Markieren und Unterstreichen?', 'Schlüsselwörter markiere ich, wichtige Zusatzinformationen unterstreiche ich.', ['Es gibt keinen Unterschied.', 'Ich unterstreiche Schlüsselwörter und markiere alles andere.'], 'Schritt 4: Schlüsselwörter <b>markieren</b> und wichtige Zusatzinformationen <b>unterstreichen</b>.', 1],
    ['sw', 'order', 'Bring die Schritte zum Finden von Schlüsselwörtern in die richtige Reihenfolge.', ['Text aufmerksam durchlesen', 'Fragen: Worum geht es in den einzelnen Abschnitten?', 'Auf Fachbegriffe, Ereignisse, Personen achten', 'Schlüsselwörter markieren, Zusatzinfos unterstreichen'], [], 'Lesen → Abschnitte verstehen → auf Fachbegriffe achten → markieren und unterstreichen.', 1],
    ['sw', 'gap', 'Ich frage mich: Worum geht es in den einzelnen ___?', ['Abschnitten'], ['Wörtern', 'Bildern'], 'Schritt 2: Worum geht es in den einzelnen <b>Abschnitten</b>?', 1],
    ['sw', 'mc', 'Welches Wort ist im Satz „Die Trompete hat drei Ventile.“ ein Schlüsselwort?', 'Ventile', ['hat', 'die'], 'Ventile ist ein Fachbegriff – er trägt die wichtige Information. „hat“ und „die“ sind keine Schlüsselwörter.', 1],
    ['sw', 'mc', 'Welches Wort ist im Satz „Möwen haben über den Augen Salzdrüsen.“ das wichtigste Schlüsselwort?', 'Salzdrüsen', ['über', 'haben'], 'Salzdrüsen ist der Fachbegriff mit der neuen Information.', 1],
    ['sw', 'tf', 'Je mehr man markiert, desto besser.', 'falsch', ['richtig'], 'Falsch: Wer alles markiert, sieht das Wichtige nicht mehr. Nur Schlüsselwörter markieren!', 1],
    ['ueb', 'mc', 'Wozu dienen Zwischenüberschriften oder Randnotizen?', 'Sie fassen den Inhalt eines Sinnabschnitts zusammen.', ['Sie machen den Text länger.', 'Sie ersetzen die Überschrift des ganzen Textes.'], 'Mit Zwischenüberschriften/Randnotizen fasst man den Inhalt eines Sinnabschnitts zusammen.', 2],
    ['ueb', 'mc', 'Was gehört zu einer Antwort auf eine Frage zum Text?', 'Die Zeilenangabe, wo die Antwort steht', ['Die Seitenzahl des Buches', 'Der Name des Autors'], 'Fragen zum Text formulieren und beantworten – mit <b>Zeilenangabe</b>, z. B. (Z. 3–4).', 2],
    ['ueb', 'mc', 'Was steht bei einer Mindmap in der Mitte?', 'Das Thema des Textes', ['Die erste Zeile des Textes', 'Eine Frage an den Lehrer'], 'In die Mitte kommt das Thema, die wichtigsten Punkte werden Äste.', 2],
    ['ueb', 'mc', 'Welche Methode hilft <b>nicht</b>, den Überblick über einen Sachtext zu behalten?', 'Den Text nur einmal schnell überfliegen', ['Eine Mindmap erstellen', 'Zwischenüberschriften schreiben'], 'Methoden laut Heft: Zwischenüberschriften/Randnotizen, Fragen mit Zeilenangabe, Mindmap.', 2],
    ['ueb', 'gap', 'Man kann Fragen zum Text formulieren und beantworten – mit ___.', ['Zeilenangabe'], ['Seitenzahl', 'Unterschrift'], 'Mit Zeilenangabe kann jeder nachprüfen, wo die Antwort steht.', 2],
    ['ueb', 'gap', 'Mit Zwischenüberschriften fasst man den Inhalt eines ___ zusammen.', ['Sinnabschnitts', 'Sinnabschnittes', 'Abschnitts', 'Abschnittes'], ['Satzes', 'Wortes'], 'Eine Zwischenüberschrift fasst einen ganzen <b>Sinnabschnitt</b> zusammen.', 2],
    ['ueb', 'tf', '„Z. 4–6“ bedeutet: Die Antwort steht in den Zeilen 4 bis 6.', 'richtig', ['falsch'], 'Richtig: Z. ist die Abkürzung für Zeile.', 2]
  ];

  /* ---------------- Text-Detektiv: kurze Sachtexte mit Zeilennummern ---------------- */
  /* p: Abschnitte, jeder Abschnitt = Liste von Zeilen (feste Zeilen, damit die Zeilenangabe stimmt) */
  var TEXTS = [
    { id: 'igel', title: 'Wie Igel den Winter überstehen', p: [
      ['Igel sind kleine Säugetiere. Auf ihrem', 'Rücken tragen sie 6 000 bis 8 000 Stacheln.', 'Bei Gefahr rollen sie sich zu einer', 'stacheligen Kugel zusammen.'],
      ['Igel sind nachtaktiv. Erst in der Dämmerung', 'gehen sie auf Futtersuche. Sie fressen', 'vor allem Käfer, Regenwürmer, Raupen', 'und Schnecken.'],
      ['Im Herbst fressen sich Igel ein dickes', 'Fettpolster an. Von November bis März', 'halten sie Winterschlaf. Ihre Körper-', 'temperatur sinkt dabei auf etwa 5 Grad,', 'und das Herz schlägt ganz langsam.'],
      ['Igel brauchen Gärten mit Laubhaufen und', 'Hecken. Dort finden sie Futter und einen', 'geschützten Platz zum Schlafen.']
    ], heads: ['Aussehen und Schutz', 'Nahrung in der Nacht', 'Der Winterschlaf', 'So kann man Igeln helfen'],
      badHeads: ['Igel im Zoo', 'Die Geschichte von Igel Igor', 'Igel können schwimmen'],
      keys: [['Säugetiere', 'Stacheln', 'Kugel'], ['nachtaktiv', 'Futtersuche', 'Käfer'], ['Fettpolster', 'Winterschlaf', 'Körpertemperatur'], ['Laubhaufen', 'Hecken', 'Platz zum Schlafen']],
      badKeys: [['auf', 'sie', 'bis'], ['erst', 'vor allem', 'und'], ['im', 'dabei', 'ganz'], ['dort', 'mit', 'einen']],
      qs: [['Wie viele Stacheln hat ein Igel?', '6 000 bis 8 000', ['etwa 600', 'genau 100'], 2], ['Wann gehen Igel auf Futtersuche?', 'In der Dämmerung', ['Am frühen Morgen', 'Mittags'], 5], ['Auf wie viel Grad sinkt die Körpertemperatur im Winterschlaf?', 'Auf etwa 5 Grad', ['Auf etwa 20 Grad', 'Auf 0 Grad'], 12], ['Was brauchen Igel im Garten?', 'Laubhaufen und Hecken', ['Rasen und Steine', 'Teiche und Brunnen'], 14]],
      mind: ['Igel', ['Aussehen', 'Nahrung', 'Winterschlaf', 'Lebensraum'], ['Ferien', 'Zirkus']] },
    { id: 'trompete', title: 'Die Trompete', p: [
      ['Die Trompete ist ein Blechblasinstrument.', 'Sie besteht meistens aus Messing. Ihr Rohr', 'ist fast eineinhalb Meter lang, aber es ist', 'mehrfach gebogen.'],
      ['Der Ton entsteht an den Lippen. Man drückt', 'sie an das Mundstück und lässt sie beim', 'Hineinblasen schwingen, fast wie beim Summen.'],
      ['Die Trompete hat drei Ventile. Drückt man', 'ein Ventil, wird der Weg der Luft länger,', 'und der Ton wird tiefer. Mit den Lippen', 'kann man zusätzlich hohe und tiefe Töne', 'spielen.'],
      ['Trompeten hört man im Orchester, in der', 'Blaskapelle und im Jazz. Weil sie so hell', 'und laut klingt, spielt sie oft die Melodie.']
    ], heads: ['Bauweise und Material', 'So entsteht der Ton', 'Die Ventile', 'Wo man Trompeten hört'],
      badHeads: ['Mein erstes Konzert', 'Die Geige', 'Trompeten sind leise'],
      keys: [['Blechblasinstrument', 'Messing', 'Rohr'], ['Lippen', 'Mundstück', 'schwingen'], ['Ventile', 'Weg der Luft', 'tiefer'], ['Orchester', 'Blaskapelle', 'Melodie']],
      badKeys: [['die', 'meistens', 'aber'], ['man', 'beim', 'fast'], ['drückt', 'und', 'zusätzlich'], ['weil', 'so', 'oft']],
      qs: [['Aus welchem Material besteht eine Trompete meistens?', 'Aus Messing', ['Aus Holz', 'Aus Kunststoff'], 2], ['Wo entsteht der Ton?', 'An den Lippen', ['Im Ventil', 'Am Ende des Rohres'], 5], ['Was passiert, wenn man ein Ventil drückt?', 'Der Weg der Luft wird länger, der Ton tiefer.', ['Der Ton wird lauter.', 'Die Trompete wird leiser.'], 9], ['Warum spielt die Trompete oft die Melodie?', 'Weil sie hell und laut klingt', ['Weil sie am billigsten ist', 'Weil sie die meisten Ventile hat'], 16]],
      mind: ['Trompete', ['Bauweise', 'Ton', 'Ventile', 'Einsatz'], ['Ferien', 'Fußball']] },
    { id: 'moewe', title: 'Möwen – Vögel am Meer', p: [
      ['Möwen sind Seevögel. Man findet sie an', 'fast allen Küsten der Welt, zum Beispiel', 'am Strand von Brighton in England.'],
      ['Möwen fressen Fische, Muscheln und', 'Würmer. In Städten suchen sie auch', 'Essensreste und klauen manchmal Pommes.'],
      ['Möwen können Salzwasser trinken. Über', 'ihren Augen haben sie Salzdrüsen. Damit', 'scheiden sie das Salz wieder aus.'],
      ['Möwen brüten oft in großen Kolonien.', 'Ein Paar bekommt meistens zwei bis drei', 'Junge. Die Eltern füttern sie gemeinsam.']
    ], heads: ['Wo Möwen leben', 'Was Möwen fressen', 'Salzwasser trinken', 'Brüten und Junge'],
      badHeads: ['Mein Urlaub am Meer', 'Möwen im Wald', 'Wie man Pommes macht'],
      keys: [['Seevögel', 'Küsten', 'Strand'], ['Fische', 'Muscheln', 'Essensreste'], ['Salzwasser', 'Salzdrüsen', 'Augen'], ['Kolonien', 'Junge', 'füttern']],
      badKeys: [['man', 'fast', 'zum Beispiel'], ['in', 'auch', 'manchmal'], ['können', 'ihren', 'damit'], ['oft', 'ein', 'meistens']],
      qs: [['Wo findet man Möwen?', 'An fast allen Küsten der Welt', ['Nur in England', 'Nur in Wäldern'], 2], ['Was suchen Möwen in Städten?', 'Essensreste', ['Nüsse', 'Blumen'], 5], ['Wo haben Möwen ihre Salzdrüsen?', 'Über den Augen', ['Am Schnabel', 'An den Füßen'], 8], ['Wie viele Junge bekommt ein Möwenpaar meistens?', 'Zwei bis drei', ['Zehn', 'Eins'], 11]],
      mind: ['Möwen', ['Lebensraum', 'Nahrung', 'Salzwasser', 'Junge'], ['Schule', 'Winterschlaf']] },
    { id: 'dom', title: 'Der Dom zu Speyer', p: [
      ['Der Dom zu Speyer ist eine sehr große', 'Kirche am Rhein. Er wurde vor fast', '1 000 Jahren gebaut: Kaiser Konrad II.', 'ließ ihn ab dem Jahr 1030 errichten.'],
      ['Der Dom ist im romanischen Stil gebaut.', 'Typisch dafür sind runde Bögen und', 'dicke Mauern. Er gilt als die größte', 'erhaltene romanische Kirche der Welt.'],
      ['In der Krypta unter dem Dom liegen', 'mehrere deutsche Kaiser und Könige', 'begraben.'],
      ['Seit 1981 gehört der Dom zum Welterbe', 'der UNESCO. Jedes Jahr besuchen ihn', 'viele Menschen aus aller Welt.']
    ], heads: ['Wann der Dom gebaut wurde', 'Der romanische Baustil', 'Gräber in der Krypta', 'Welterbe und Besucher'],
      badHeads: ['Mein Ausflug nach Speyer', 'Der Kölner Dom', 'Der Rhein als Fluss'],
      keys: [['Kirche', 'Konrad II.', '1030'], ['romanisch', 'runde Bögen', 'dicke Mauern'], ['Krypta', 'Kaiser', 'Könige'], ['1981', 'Welterbe', 'UNESCO']],
      badKeys: [['sehr', 'vor', 'ließ'], ['dafür', 'und', 'gilt'], ['unter', 'mehrere', 'dem'], ['seit', 'jedes', 'viele']],
      qs: [['Wer ließ den Dom bauen?', 'Kaiser Konrad II.', ['Karl der Große', 'Martin Luther'], 3], ['Woran erkennt man den romanischen Stil?', 'An runden Bögen und dicken Mauern', ['An spitzen Bögen und bunten Fenstern', 'An Glas und Stahl'], 6], ['Wer liegt in der Krypta begraben?', 'Mehrere deutsche Kaiser und Könige', ['Berühmte Musiker', 'Niemand'], 9], ['Seit wann gehört der Dom zum UNESCO-Welterbe?', 'Seit 1981', ['Seit 1030', 'Seit 2001'], 12]],
      mind: ['Dom zu Speyer', ['Bau', 'Baustil', 'Krypta', 'Welterbe'], ['Ferien', 'Speisekarte']] }
  ];
  TEXTS.forEach(function (T) { var n = 0; T.start = []; T.p.forEach(function (lines) { T.start.push(n + 1); n += lines.length; }); T.n = n; });

  /* ---------------- Lernstand ---------------- */
  var KEY = 'de-sach';
  function st() { var s = store(KEY) || {}; s.L = s.L || {}; s.a = s.a || {}; s.det = s.det || {}; return s; }
  function save(s) { store(KEY, s); }
  function rec(area, v) { var s = st(); s.a[area] = (s.a[area] || []).concat([v]).slice(-10); save(s); }
  function apct(area) { var a = st().a[area] || []; return a.length ? Math.round(a.reduce(function (x, y) { return x + y; }, 0) / a.length * 100) : null; }
  function pct() { var ps = AREAS.map(function (a) { return apct(a[0]); }).filter(function (p) { return p !== null; }); return ps.length ? Math.round(ps.reduce(function (x, y) { return x + y; }, 0) / AREAS.length) : 0; }
  function readN() { var s = st(); return LESSONS.filter(function (L) { return s.L[L.id]; }).length; }
  function doneToday() { var s = st(); return s.day === dayKey(); }

  /* ---------------- Ansicht ---------------- */
  var css = document.createElement('style');
  css.textContent = '#sachBox{margin:0 0 14px}' +
    '.sx-card{background:var(--surface);color:var(--ink);border:2.5px solid #E0A800;border-radius:18px;padding:16px;box-shadow:3px 3px 0 rgba(0,0,0,.12)}' +
    '.sx-eyebrow{margin:0 0 4px;font-size:.8rem;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:#9A6B00}' +
    '.sx-h{margin:0 0 6px;font-size:1.25rem}.sx-sub{margin:0 0 12px;color:var(--ink-soft)}' +
    '.sx-row{display:flex;gap:10px;align-items:center;margin:10px 0}.sx-ring{--p:0;width:64px;height:64px;border-radius:50%;flex:0 0 64px;display:grid;place-items:center;background:conic-gradient(#E0A800 calc(var(--p)*1%),rgba(128,128,128,.22) 0)}' +
    '.sx-ring b{display:grid;place-items:center;width:50px;height:50px;border-radius:50%;background:var(--surface);color:var(--ink);font-size:.95rem}' +
    '.sx-areas{list-style:none;padding:0;margin:8px 0 12px;display:grid;gap:6px}.sx-areas li{display:grid;grid-template-columns:1fr 90px 46px;gap:8px;align-items:center;font-size:.92rem}' +
    '.sx-bar{height:9px;border-radius:9px;background:rgba(128,128,128,.22);overflow:hidden}.sx-bar i{display:block;height:100%;background:#E0A800;border-radius:9px}' +
    '.sx-areas b{text-align:right}.sx-btns{display:grid;gap:8px}.sx-btns .btn{width:100%;justify-content:center;text-align:center}.sx-btns small{display:block;font-weight:500;font-size:.8rem;margin-top:3px;opacity:.85}' +
    '.sx-lc{border:2px solid rgba(224,168,0,.55);border-radius:14px;padding:12px 14px;margin:8px 0;background:rgba(255,201,40,.10)}.sx-lc p{margin:4px 0}.sx-lt{font-weight:800}.sx-tip{font-size:.92rem;color:var(--ink-soft)}' +
    '.sx-q{font-size:1.08rem;font-weight:700;margin:6px 0 10px}.sx-say{background:rgba(255,201,40,.13);border-left:5px solid #E0A800;border-radius:10px;padding:10px 12px;margin:0 0 10px;font-style:italic}' +
    '.sx-opts{display:grid;gap:8px}.sx-opt{font:inherit;text-align:left;padding:12px 14px;border:2px solid var(--line,#1F2A44);border-radius:12px;background:var(--surface);color:var(--ink);cursor:pointer}' +
    '.sx-opt.ok{background:#DDF5E4;color:#14361F;border-color:#2E9E5B}.sx-opt.bad{background:#FDE2E2;color:#5A1414;border-color:#C62828}.sx-opt.sel{outline:3px solid #E0A800}.sx-opt[disabled]{cursor:default}' +
    '.sx-in{width:100%;box-sizing:border-box;font:inherit;font-size:1.1rem;padding:12px;border:2px solid var(--line,#1F2A44);border-radius:12px;background:var(--surface);color:var(--ink)}' +
    '.sx-fb{margin:12px 0 4px;padding:10px 12px;border-radius:12px}.sx-fb.good{background:#DDF5E4;color:#14361F}.sx-fb.bad{background:#FFF1D6;color:#4A3200}' +
    '.sx-top{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px}.sx-top .btn{white-space:nowrap}.sx-top span{font-size:.9rem;text-align:right}.sx-prog{height:8px;border-radius:8px;background:rgba(128,128,128,.22);overflow:hidden;margin:0 0 10px}.sx-prog i{display:block;height:100%;background:#E0A800}' +
    '.sx-text{border:2px solid rgba(128,128,128,.35);border-radius:12px;padding:8px 6px;margin:0 0 12px;font-size:.86rem;line-height:1.45;overflow-x:auto;background:var(--surface)}' +
    '.sx-text h4{margin:2px 0 6px 2em}.sx-ln{display:flex;white-space:nowrap}.sx-ln span:first-child{flex:0 0 1.9em;color:var(--ink-soft);font-size:.8rem;text-align:right;padding-right:.6em;padding-top:.15em}.sx-gap{height:.6em}' +
    '.sx-hl{background:rgba(255,201,40,.45);border-radius:4px}' +
    '.sx-mind{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:6px 0 12px;text-align:center}.sx-mind .c{grid-column:1/-1;justify-self:center;padding:10px 18px;border-radius:999px;background:#FFC928;color:#1F2A44;font-weight:800}.sx-mind span{padding:8px;border:2px dashed #E0A800;border-radius:12px}' +
    '.sx-seq{display:grid;gap:6px;margin:0 0 8px;padding:0;list-style:none}.sx-seq li{padding:8px 10px;border-radius:10px;background:rgba(255,201,40,.18)}' +
    '.sx-end{text-align:center}.sx-big{font-size:2.2rem;font-weight:800;margin:6px 0}' +
    '#deView.sx-run > section:not(#sachBox), #deView.sx-run > details, #deView.sx-run > .note{display:none!important}';
  document.head.appendChild(css);
  var box = document.createElement('section'); box.id = 'sachBox'; box.setAttribute('aria-live', 'polite');
  var head = view.querySelector('header.top'); if (head && head.nextSibling) view.insertBefore(box, head.nextSibling); else view.appendChild(box);
  /* Titel der Deutsch-Seite: jetzt zwei Bereiche */
  (function () { var h = view.querySelector('header.top h1'), p = view.querySelector('header.top p'); if (h) h.textContent = 'Deutsch'; if (p) p.textContent = 'Neu: Umgang mit Sachtexten · weiter unten: Rechtschreib-Detektiv (kurze und lange Vokale)'; })();

  var run = null;
  function setRun(on) { view.classList.toggle('sx-run', !!on); }
  function cardHtml(c) { return '<div class="sx-lc"><p class="sx-lt">' + c.t + '</p><p>' + c.x + '</p>' + (c.tip ? '<p class="sx-tip">💡 ' + c.tip + '</p>' : '') + '</div>'; }

  function home() {
    run = null; setRun(false);
    var s = st(), p = pct(), rn = readN(), today = doneToday();
    var h = '<div class="sx-card"><p class="sx-eyebrow">Deutsch · Neu aus dem Heft</p><h2 class="sx-h">📰 Sachtexte-Profi</h2>' +
      '<p class="sx-sub">Was sind Sachtexte? Schlüsselwörter finden und den Überblick behalten – mit Lernkarten wie im Heft, Häppchen und dem Text-Detektiv.</p>' +
      '<div class="sx-row"><span class="sx-ring" style="--p:' + p + '"><b>' + p + ' %</b></span><span>' + (p >= 90 ? '<b>Wow, das sitzt richtig gut!</b>' : p >= 60 ? '<b>Schon mehr als die Hälfte klappt – super!</b>' : p > 0 ? '<b>Guter Start!</b> Jeden Tag ein Häppchen, dann wächst die Zahl.' : '<b>Los geht\'s!</b> Lies zuerst die Lernkarten.') + (today ? '<br>✅ Heute schon geübt – klasse' + esc(kidName(', ')) + '!' : '') + '</span></div>' +
      '<ul class="sx-areas">' + AREAS.map(function (a) { var q = apct(a[0]); return '<li><span>' + a[1] + '</span><span class="sx-bar"><i style="width:' + (q || 0) + '%"></i></span><b>' + (q === null ? 'neu' : q + ' %') + '</b></li>'; }).join('') + '</ul><div class="sx-btns">';
    LESSONS.forEach(function (L, i) { var r = s.L[L.id]; h += '<button type="button" class="btn' + (!r && i === rn ? ' primary' : '') + '" data-sx="lesson" data-i="' + i + '">' + (r ? '✅ ' : '📖 ') + L.nr + '. ' + L.name + '<small>' + (r ? 'gelesen · nochmal ansehen' : 'Lernkarten lesen, dann 4 kurze Fragen') + '</small></button>'; });
    h += '<button type="button" class="btn' + (rn >= LESSONS.length ? ' primary' : '') + '" data-sx="hap">🍬 Tages-Häppchen<small>10 kurze Fragen · ca. 5 Min</small></button>';
    h += '<button type="button" class="btn" data-sx="det">🔍 Text-Detektiv<small>Ein Sachtext mit Zeilennummern: Zwischenüberschriften, Schlüsselwörter, Fragen, Mindmap · ca. 10 Min</small></button>';
    h += '</div><details class="levels" style="margin-top:12px"><summary><span class="lv-title">Merkzettel</span><span class="lv-sum">alles aus dem Heft</span></summary><div class="lv-body">' + LESSONS.map(function (L) { return '<p class="sx-lt">' + L.nr + '. ' + L.name + '</p>' + L.cards.map(cardHtml).join(''); }).join('') + '</div></details></div>';
    box.innerHTML = h;
  }

  /* Lernkarten */
  function startLesson(i) {
    run = { kind: 'lesson', i: i, ci: 0 }; setRun(true); renderLesson();
  }
  function renderLesson() {
    var L = LESSONS[run.i], c = L.cards[run.ci], last = run.ci === L.cards.length - 1;
    box.innerHTML = '<div class="sx-card"><div class="sx-top"><button type="button" class="btn small" data-sx="home">← Zurück</button><span>' + L.nr + '. ' + L.name + '</span></div>' +
      '<div class="sx-prog"><i style="width:' + ((run.ci + 1) / L.cards.length * 100) + '%"></i></div>' + (run.ci === 0 ? '<p class="sx-sub">Lies jede Karte in Ruhe – genau wie in deinem Heft.</p>' : '') + cardHtml(c) +
      '<div class="sx-row">' + (run.ci > 0 ? '<button type="button" class="btn" data-sx="lprev">← Zurück</button>' : '') + '<button type="button" class="btn primary" data-sx="lnext">' + (last ? 'Verstanden – zu den Fragen' : 'Weiter →') + '</button></div></div>';
  }

  /* Fragen-Runde */
  function mkQ(q) { return { area: q[0], type: q[1], q: q[2], ans: q[3], bad: q[4], ex: q[5], card: q[6] }; }
  function startRound(list, title, kind) {
    run = { kind: kind || 'round', title: title, qs: list, i: 0, score: 0, n: list.length, tries: 0, resolved: false, seq: [], peek: false };
    setRun(true); prepare(); renderQ();
  }
  function prepare() {
    var q = run.qs[run.i]; run.tries = 0; run.resolved = false; run.seq = []; run.peek = false; run.fb = null; run.chosen = null;
    if (q.type === 'order') run.opts = shuffle(q.ans.map(function (x, k) { return k; }));
    else if (q.type === 'tf' || q.type === 'kind') run.opts = [q.ans].concat(q.bad).sort();
    else if (q.type === 'gap') run.opts = Math.random() < 0.5 ? shuffle([q.ans[0]].concat(q.bad)) : null;
    else run.opts = shuffle([q.ans].concat(q.bad));
  }
  function qText(q) {
    if (q.type === 'kind') return '<p class="sx-q">Sachtext oder Geschichte?</p><p class="sx-say">' + q.q + '</p>';
    if (q.type === 'tf') return '<p class="sx-q">Richtig oder falsch?</p><p class="sx-say">' + q.q + '</p>';
    if (q.type === 'gap') return '<p class="sx-q">' + (run.opts ? 'Welches Wort fehlt?' : 'Schreib das fehlende Wort.') + '</p><p class="sx-say">' + q.q.replace('___', '<b>_____</b>') + '</p>';
    return (q.textHtml || '') + '<p class="sx-q">' + q.q + '</p>';
  }
  function renderQ() {
    var q = run.qs[run.i], h = '<div class="sx-card"><div class="sx-top"><button type="button" class="btn small" data-sx="home">← Zurück</button><span>' + esc(run.title) + ' · ' + (run.i + 1) + '/' + run.n + '</span></div>' +
      '<div class="sx-prog"><i style="width:' + (run.i / run.n * 100) + '%"></i></div>' + qText(q);
    if (q.type === 'order') {
      h += '<ol class="sx-seq">' + run.seq.map(function (k) { return '<li>' + esc(q.ans[k]) + '</li>'; }).join('') + '</ol><div class="sx-opts">' +
        run.opts.filter(function (k) { return run.seq.indexOf(k) < 0; }).map(function (k) { return '<button type="button" class="sx-opt" data-seq="' + k + '"' + (run.resolved ? ' disabled' : '') + '>' + esc(q.ans[k]) + '</button>'; }).join('') + '</div>' +
        (run.seq.length && !run.resolved ? '<div class="sx-row"><button type="button" class="btn small" data-sx="sequndo">↩ Zurück</button></div>' : '');
    } else if (run.opts) {
      h += '<div class="sx-opts">' + run.opts.map(function (o, k) {
        var cls = 'sx-opt'; if (run.resolved && o === (Array.isArray(q.ans) ? q.ans[0] : q.ans)) cls += ' ok'; else if (run.chosen === o) cls += ' bad';
        return '<button type="button" class="' + cls + '" data-opt="' + k + '"' + (run.resolved || run.chosen === o ? ' disabled' : '') + '>' + o + '</button>';
      }).join('') + '</div>';
    } else {
      h += '<input class="sx-in" id="sxIn" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Deine Antwort"' + (run.resolved ? ' disabled' : '') + '><div class="sx-row"><button type="button" class="btn primary" data-sx="check"' + (run.resolved ? ' disabled' : '') + '>Prüfen</button></div>';
    }
    if (run.fb) h += '<div class="sx-fb ' + run.fb.c + '"><b>' + run.fb.t + '</b> ' + run.fb.x + '</div>';
    if (q.card !== undefined && q.card !== null && !run.resolved) h += '<div class="sx-row"><button type="button" class="btn small" data-sx="peek">📖 Nachschauen</button><span class="sx-tip">zählt nicht als Fehler</span></div>' + (run.peek ? LESSONS[q.card].cards.map(cardHtml).join('') : '');
    if (run.resolved) h += '<div class="sx-row"><button type="button" class="btn primary" data-sx="next">' + (run.i === run.n - 1 ? 'Fertig ✓' : 'Weiter →') + '</button></div>';
    h += '</div>';
    box.innerHTML = h;
    var inp = $('sxIn'); if (inp && !run.resolved) { inp.focus(); inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') check(); }); }
  }
  var PRAISE = ['Super!', 'Richtig!', 'Klasse!', 'Genau!', 'Stark!', 'Prima!', 'Spitze!'];
  function resolve(ok, half) {
    var q = run.qs[run.i], v = ok ? (half ? 0.5 : 1) : 0;
    run.score += v; run.resolved = true; rec(q.area, v); if (v > 0 && window.LU5Pts) LU5Pts.add(1);
    run.fb = ok ? { c: 'good', t: pick(PRAISE) + (half ? ' Im zweiten Versuch geschafft.' : ''), x: q.ex } : { c: 'bad', t: 'Nicht schlimm!', x: (q.type === 'order' ? 'Richtig ist: ' + q.ans.join(' → ') + '. ' : q.type === 'gap' ? 'Richtig ist: <b>' + esc(q.ans[0]) + '</b>. ' : '') + q.ex };
    renderQ();
  }
  function choose(k) {
    var q = run.qs[run.i], o = run.opts[k], right = Array.isArray(q.ans) ? q.ans[0] : q.ans;
    if (o === right) { resolve(true, run.tries > 0); return; }
    run.tries++; run.chosen = o;
    if (run.tries === 1 && run.opts.length >= 3) { run.fb = { c: 'bad', t: 'Noch nicht ganz.', x: 'Lies noch einmal genau – du hast noch einen Versuch.' }; renderQ(); return; }
    resolve(false);
  }
  function check() {
    var q = run.qs[run.i], inp = $('sxIn'); if (!inp) return; var v = norm(inp.value);
    if (!v) { inp.focus(); return; }
    var ok = q.ans.some(function (a) { return norm(a) === v; });
    if (ok) { resolve(true, run.tries > 0); return; }
    run.tries++;
    if (run.tries === 1) { run.fb = { c: 'bad', t: 'Noch nicht ganz.', x: 'Prüf die Schreibung – oder schau mit „Nachschauen“ ins Heft.' }; renderQ(); var i2 = $('sxIn'); if (i2) i2.value = inp.value; return; }
    resolve(false);
  }
  function seqTap(k) {
    var q = run.qs[run.i]; run.seq.push(k);
    if (run.seq.length < q.ans.length) { renderQ(); return; }
    var ok = run.seq.every(function (x, i) { return x === i; });
    if (ok) { resolve(true, run.tries > 0); return; }
    run.tries++;
    if (run.tries === 1) { run.seq = []; run.fb = { c: 'bad', t: 'Fast!', x: 'Die Reihenfolge stimmt noch nicht. Probier es noch einmal.' }; renderQ(); return; }
    resolve(false);
  }
  function finish() {
    var s = st(), p = Math.round(run.score / run.n * 100);
    if (run.kind === 'lesson') s.L[LESSONS[run.li].id] = s.L[LESSONS[run.li].id] || dayKey();
    if (run.kind === 'det') s.det[run.tid] = Math.max(s.det[run.tid] || 0, p);
    s.day = dayKey(); save(s);
    var msg = p >= 90 ? 'Hervorragend! Du bist ein echter Sachtext-Profi.' : p >= 70 ? 'Sehr stark! Fast alles richtig.' : p >= 50 ? 'Gut gemacht! Mit jedem Häppchen wird es leichter.' : 'Super, dass du drangeblieben bist – genau so lernt man!';
    box.innerHTML = '<div class="sx-card sx-end"><p class="sx-eyebrow">' + esc(run.title) + '</p><h2 class="sx-h">Geschafft' + esc(kidName(', ')) + '! 🎉</h2><p class="sx-big">' + p + ' %</p><p>' + msg + '</p>' +
      '<p class="sx-sub">Sachtexte insgesamt: <b>' + pct() + ' %</b> klappen schon.</p><div class="sx-btns"><button type="button" class="btn primary" data-sx="home">Zur Übersicht</button><button type="button" class="btn" data-go="home">Zum Tagesplan</button></div></div>';
    run = null; setRun(false); view.classList.remove('sx-run');
    if (window.LU5Plan) window.LU5Plan();
    if (window.LU5De && LU5De.home) LU5De.home();
  }

  function happchen() {
    var pool = Q.map(mkQ);
    /* schwächere Bereiche öfter */
    var w = pool.map(function (q) { var p = apct(q.area); return { q: q, w: Math.random() * (p === null ? 1.3 : 1 + (100 - p) / 60) }; }).sort(function (a, b) { return b.w - a.w; });
    var out = [], areas = {};
    w.forEach(function (x) { if (out.length < 10 && (areas[x.q.area] || 0) < 4) { out.push(x.q); areas[x.q.area] = (areas[x.q.area] || 0) + 1; } });
    startRound(shuffle(out), 'Tages-Häppchen', 'round');
  }
  function textHtml(T, hl) {
    var n = 0, h = '<div class="sx-text"><h4>' + esc(T.title) + '</h4>';
    T.p.forEach(function (lines, pi) {
      if (pi) h += '<div class="sx-gap"></div>';
      lines.forEach(function (ln) { n++; h += '<div class="sx-ln' + (hl === pi ? ' sx-hl' : '') + '"><span>' + (n % 5 === 0 || n === 1 ? n : '') + '</span><span>' + esc(ln) + '</span></div>'; });
    });
    return h + '</div>';
  }
  function detective(T) {
    T = T || (function () { var s = st(), open = TEXTS.filter(function (x) { return !s.det[x.id]; }); return open.length ? open[0] : TEXTS.slice().sort(function (a, b) { return (s.det[a.id] || 0) - (s.det[b.id] || 0); })[0]; })();
    var qs = [], pis = shuffle([0, 1, 2, 3]);
    pis.slice(0, 2).forEach(function (pi) {
      qs.push({ area: 'zue', type: 'mc', textHtml: textHtml(T, pi), q: 'Welche <b>Zwischenüberschrift</b> passt zum markierten Abschnitt (Z. ' + T.start[pi] + '–' + (T.start[pi] + T.p[pi].length - 1) + ')?', ans: T.heads[pi], bad: shuffle(T.heads.filter(function (h, k) { return k !== pi; })).slice(0, 1).concat(shuffle(T.badHeads).slice(0, 1)), ex: 'Eine Zwischenüberschrift fasst den <b>ganzen Sinnabschnitt</b> zusammen: „' + esc(T.heads[pi]) + '“.', card: 2 });
    });
    pis.slice(2, 4).forEach(function (pi) {
      qs.push({ area: 'sw', type: 'mc', textHtml: textHtml(T, pi), q: 'Welche drei Wörter sind die <b>Schlüsselwörter</b> im markierten Abschnitt?', ans: T.keys[pi].join(' · '), bad: [T.badKeys[pi].join(' · '), T.keys[(pi + 1) % 4].join(' · ')], ex: 'Schlüsselwörter sind Fachbegriffe und wichtige Informationen: <b>' + esc(T.keys[pi].join(', ')) + '</b>. Wörter wie „' + esc(T.badKeys[pi][0]) + '“ tragen keine Information.', card: 1 });
    });
    shuffle(T.qs).slice(0, 3).forEach(function (fq) {
      qs.push({ area: 'zeile', type: 'mc', textHtml: textHtml(T), q: esc(fq[0]), ans: fq[1] + ' (Z. ' + fq[3] + ')', bad: [fq[2][0] + ' (Z. ' + fq[3] + ')', fq[1] + ' (Z. ' + (fq[3] > 3 ? fq[3] - 3 : fq[3] + 4) + ')'], ex: 'Die Antwort steht in <b>Zeile ' + fq[3] + '</b>. Mit der Zeilenangabe kann jeder nachprüfen, wo es steht.', card: 2 });
    });
    var miss = Math.floor(Math.random() * 4), M = T.mind;
    qs.push({ area: 'mind', type: 'mc', textHtml: textHtml(T) + '<div class="sx-mind"><span class="c">' + esc(M[0]) + '</span>' + M[1].map(function (b, k) { return '<span>' + (k === miss ? '❓' : esc(b)) + '</span>'; }).join('') + '</div>', q: 'In der <b>Mindmap</b> fehlt ein Ast. Welcher passt?', ans: M[1][miss], bad: M[2], ex: 'Jeder Ast der Mindmap steht für einen Abschnitt des Textes. Der fehlende Ast heißt „' + esc(M[1][miss]) + '“.', card: 2 });
    startRound(qs, 'Text-Detektiv: ' + T.title, 'det'); run.tid = T.id;
  }

  box.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    var a = b.getAttribute('data-sx');
    if (a === 'home') { home(); window.scrollTo(0, 0); return; }
    if (a === 'lesson') { startLesson(+b.getAttribute('data-i')); window.scrollTo(0, 0); return; }
    if (a === 'hap') { happchen(); window.scrollTo(0, 0); return; }
    if (a === 'det') { detective(); window.scrollTo(0, 0); return; }
    if (!run) return;
    if (a === 'lprev') { run.ci = Math.max(0, run.ci - 1); renderLesson(); return; }
    if (a === 'lnext') {
      var L = LESSONS[run.i];
      if (run.ci < L.cards.length - 1) { run.ci++; renderLesson(); return; }
      var li = run.i, qs = shuffle(Q.filter(function (q) { return q[6] === li; })).slice(0, 4).map(mkQ);
      startRound(qs, 'Kurz-Check: ' + L.name, 'lesson'); run.li = li; return;
    }
    if (a === 'peek') { run.peek = !run.peek; renderQ(); return; }
    if (a === 'check') { check(); return; }
    if (a === 'sequndo') { run.seq.pop(); renderQ(); return; }
    if (a === 'next') { if (run.i >= run.n - 1) finish(); else { run.i++; prepare(); renderQ(); } window.scrollTo(0, 0); return; }
    if (b.hasAttribute('data-opt') && !run.resolved) { choose(+b.getAttribute('data-opt')); return; }
    if (b.hasAttribute('data-seq') && !run.resolved) { seqTap(+b.getAttribute('data-seq')); return; }
  });

  /* ---------------- Schnittstelle für Tagesplan und Lernstand ---------------- */
  window.LU5Sach = {
    open: function () { if (!run) home(); },
    pct: pct,
    doneToday: doneToday,
    stand: function () { return AREAS.map(function (a) { return { id: a[0], name: a[1], p: apct(a[0]) }; }); },
    /* Tagesplan: erst die Lernkarten (eine Etappe pro Tag), dann abwechselnd Häppchen und Text-Detektiv */
    plan: function () {
      var s = st(), rn = readN(), dn = doneToday(), d = new Date(), odd = Math.round(d.getTime() / 864e5) % 2;
      if (rn < LESSONS.length && !(dn && s.L[LESSONS[Math.max(0, rn - 1)].id] === dayKey())) { var L = LESSONS[rn]; return { title: 'Deutsch: Sachtexte – ' + L.name, sub: 'Lernkarten wie im Heft + 4 kurze Fragen · ca. 8 Min · klappt schon ' + pct() + ' %', min: 10, done: false, btn: 'Los', go: function () { startLesson(rn); } }; }
      if (dn) return { title: 'Deutsch: Sachtexte ✓', sub: 'Heute geschafft · klappt schon ' + pct() + ' %', min: 10, done: true, btn: 'Nochmal', go: function () { happchen(); } };
      var open = TEXTS.filter(function (x) { return !s.det[x.id]; }).length;
      if (odd || !open) return { title: 'Deutsch: Sachtexte-Häppchen', sub: '10 kurze Fragen · ca. 5–8 Min · klappt schon ' + pct() + ' %', min: 10, done: false, btn: 'Los', go: function () { happchen(); } };
      return { title: 'Deutsch: Text-Detektiv', sub: 'Ein Sachtext mit Zeilennummern · ca. 10 Min · klappt schon ' + pct() + ' %', min: 10, done: false, btn: 'Los', go: function () { detective(); } };
    },
    _t: { Q: Q, TEXTS: TEXTS, LESSONS: LESSONS }
  };
  home();
  if (window.LU5Plan) window.LU5Plan();
})();
