// ===== Modpack „Ex Nihilo“: Kapitel im Questbuch (Taste B) =====
Blockwelt.mod({ id: 'exn-quests', name: 'Ex Nihilo – Herausforderungen', version: '1.1', author: 'Blockwelt', description: 'Kapitel „Aus dem Nichts“ im Questbuch' }, api => {
  const Q = Blockwelt.quests; if (!Q) { console.warn('Ex Nihilo: Questbuch-Mod fehlt'); return; }
  api.on('exn:sift', e => { if (e.in === 2 || e.in === 37) Q.flag('exn_sift_dirt'); Q.flag('exn_sift'); });
  api.on('exn:hammer', () => Q.flag('exn_hammer')); api.on('exn:dirt', () => Q.flag('exn_dirt')); api.on('exn:clay', () => Q.flag('exn_clay')); api.on('exn:water', () => Q.flag('exn_water')); api.on('exn:string', () => Q.flag('exn_string'));
  Q.chapter('exnihilo', 'Aus dem Nichts', [
    { id: 'x_holz', t: 'Holz für den Anfang', d: 'Sammle 6 Eichenstämme.', have: [['eichenstamm', 6]], r: [['knochen', 3]] },
    { id: 'x_werkbank', t: 'Werkbank', d: 'Stelle eine Werkbank her.', have: [['werkbank', 1]], r: [['gebratenes_huehnchen', 4]] },
    { id: 'x_stab', t: 'Hirtenstab', d: 'Stelle einen Hirtenstab her – damit fallen mehr Setzlinge aus dem Laub.', have: [['hirtenstab', 1]], r: [['eichensetzling', 2]] },
    { id: 'x_fass', t: 'Das erste Fass', d: 'Kompostiere Laub im Fass zu Erde.', flag: ['exn_dirt', 1], r: [['erde', 8], ['@', 50]] },
    { id: 'x_sieb', t: 'Sieben lernen', d: 'Siebe 10 Blöcke Erde – dabei findest du auch Samen, Karotten und Kartoffeln.', flag: ['exn_sift_dirt', 10], r: [['faden', 6], ['xp', 15]] },
    { id: 'x_seide', t: 'Seidenzucht', d: 'Setze einen Fadenwurm ins Laub und gewinne mit dem Hirtenstab 8 Faden aus befallenem Laub.', flag: ['exn_string', 8], r: [['fadennetz', 1], ['xp', 20]] },
    { id: 'x_stein', t: 'Aus Steinchen wird Stein', d: 'Sammle 16 Bruchstein (4 Steinchen = 1 Bruchstein).', have: [['bruchstein', 16]], r: [['kohle', 4]] },
    { id: 'x_ofen', t: 'Feuer!', d: 'Stelle einen Ofen her.', have: [['ofen', 1]], r: [['@', 100]] },
    { id: 'x_hammer', t: 'Zerkleinern', d: 'Zerschlage 32 Blöcke mit einem Hammer (Bruchstein → Kies → Sand → Staub).', flag: ['exn_hammer', 32], r: [['feuerstein', 4]] },
    { id: 'x_netz', t: 'Bessere Netze', d: 'Stelle ein Feuersteinnetz her.', have: [['feuersteinnetz', 1]], r: [['@', 150]] },
    { id: 'x_eisen', t: 'Eisenzeit', d: 'Besitze 8 Eisenbarren (Eisenbrocken → Eisenerz → Ofen).', have: [['eisenbarren', 8]], r: [['eisenhammer', 1], ['xp', 30]] },
    { id: 'x_wasser', t: 'Wasser marsch', d: 'Gieße mit dem Holzeimer Wasser aus.', flag: ['exn_water', 1], r: [['@', 100]] },
    { id: 'x_feld', t: 'Felder im Himmel', d: 'Ernte 16 reifen Weizen auf deiner Insel.', flag: ['harvest_wheat', 16], r: [['knochen', 6]] },
    { id: 'x_ton', t: 'Töpferei', d: 'Mache Ton im Fass (Wasser + Staub).', flag: ['exn_clay', 1], r: [['ziegel', 8]] },
    { id: 'x_gold', t: 'Goldgräber', d: 'Besitze 4 Goldbarren.', have: [['goldbarren', 4]], r: [['@', 300]] },
    { id: 'x_generator', t: 'Automatisierung', d: 'Baue einen Erzgenerator (8 Bruchstein + 1 Eisenbarren).', have: [['erzgenerator', 1]], r: [['@', 500]] },
    { id: 'x_diamant', t: 'Aus dem Nichts zum Diamanten', d: 'Finde einen Diamanten im Sieb.', have: [['diamant', 1]], r: [['@', 1000], ['diamantnetz', 1], ['xp', 100]] }
  ]);
  api.on('worldStart', e => { if (e.wtype === 'sky') setTimeout(() => api.ui.sys('Ex Nihilo: Du startest mit fast nichts. B = Questbuch, J = Rezeptbuch.'), 1500); });
});
