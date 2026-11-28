// ===== Modpack „Ex Nihilo“: Kapitel im Questbuch (Taste B) =====
Blockwelt.mod({ id: 'exn-quests', name: 'Ex Nihilo – Herausforderungen', version: '1.1', author: 'Blockwelt', description: 'Kapitel „Aus dem Nichts“ im Questbuch' }, api => {
  const Q = Blockwelt.quests; if (!Q) { console.warn('Ex Nihilo: Questbuch-Mod fehlt'); return; }
  api.on('exn:witch', () => Q.flag('exn_witch'));
  api.on('exn:sift', e => { if (e.in === 2 || e.in === 37) Q.flag('exn_sift_dirt'); Q.flag('exn_sift'); });
  api.on('exn:hammer', () => Q.flag('exn_hammer')); api.on('exn:dirt', () => Q.flag('exn_dirt')); api.on('exn:clay', () => Q.flag('exn_clay')); api.on('exn:water', () => Q.flag('exn_water')); api.on('exn:string', () => Q.flag('exn_string'));
  Q.chapter('exnihilo', 'Aus dem Nichts', [
    { id: 'x_holz', x: 1, y: 3, shape: 'circle', big: true, t: 'Holz für den Anfang', d: 'Sammle 6 Eichenstämme.', have: [['eichenstamm', 6]], r: [['knochen', 3]] },
    { id: 'x_werkbank', x: 3, y: 3, deps: ['x_holz'], t: 'Werkbank', d: 'Stelle eine Werkbank her.', have: [['werkbank', 1]], r: [['gebratenes_huehnchen', 4]] },
    { id: 'x_stab', x: 5, y: 1, deps: ['x_werkbank'], t: 'Hirtenstab', d: 'Stelle einen Hirtenstab her – damit fallen mehr Setzlinge aus dem Laub.', have: [['hirtenstab', 1]], r: [['eichensetzling', 2]] },
    { id: 'x_fass', x: 5, y: 3, deps: ['x_werkbank'], t: 'Das erste Fass', d: 'Kompostiere Laub im Fass zu Erde.', flag: ['exn_dirt', 1], r: [['erde', 8], ['@', 50]] },
    { id: 'x_sieb', x: 7, y: 3, shape: 'diamond', big: true, deps: ['x_fass'], t: 'Sieben lernen', d: 'Siebe 10 Blöcke Erde – dabei findest du auch Samen, Karotten und Kartoffeln.', flag: ['exn_sift_dirt', 10], r: [['faden', 6], ['xp', 15]] },
    { id: 'x_seide', x: 7, y: 1, deps: ['x_stab', 'x_sieb'], t: 'Seidenzucht', d: 'Setze einen Fadenwurm ins Laub und gewinne mit dem Hirtenstab 8 Faden aus befallenem Laub.', flag: ['exn_string', 8], r: [['fadennetz', 1], ['xp', 20]] },
    { id: 'x_stein', x: 9, y: 3, deps: ['x_sieb'], t: 'Aus Steinchen wird Stein', d: 'Sammle 16 Bruchstein (4 Steinchen = 1 Bruchstein).', have: [['bruchstein', 16]], r: [['kohle', 4]] },
    { id: 'x_ofen', x: 11, y: 3, deps: ['x_stein'], t: 'Feuer!', d: 'Stelle einen Ofen her.', have: [['ofen', 1]], r: [['@', 100]] },
    { id: 'x_hammer', x: 9, y: 5, deps: ['x_stein'], t: 'Zerkleinern', d: 'Zerschlage 32 Blöcke mit einem Hammer (Bruchstein → Kies → Sand → Staub).', flag: ['exn_hammer', 32], r: [['feuerstein', 4]] },
    { id: 'x_netz', x: 9, y: 1, deps: ['x_seide'], t: 'Bessere Netze', d: 'Stelle ein Feuersteinnetz her.', have: [['feuersteinnetz', 1]], r: [['@', 150]] },
    { id: 'x_eisen', x: 13, y: 3, shape: 'hex', big: true, deps: ['x_ofen', 'x_hammer'], t: 'Eisenzeit', d: 'Besitze 8 Eisenbarren (Eisenbrocken → Eisenerz → Ofen).', have: [['eisenbarren', 8]], r: [['eisenhammer', 1], ['xp', 30]] },
    { id: 'x_wasser', x: 5, y: 5, shape: 'circle', deps: ['x_fass'], t: 'Wasser marsch', d: 'Gieße mit dem Holzeimer Wasser aus.', flag: ['exn_water', 1], r: [['@', 100]] },
    { id: 'x_feld', x: 7, y: 5, deps: ['x_sieb', 'x_wasser'], t: 'Felder im Himmel', d: 'Ernte 16 reifen Weizen auf deiner Insel.', flag: ['harvest_wheat', 16], r: [['knochen', 6]] },
    { id: 'x_ton', x: 11, y: 5, deps: ['x_hammer'], t: 'Töpferei', d: 'Mache Ton im Fass (Wasser + Staub).', flag: ['exn_clay', 1], r: [['ziegel', 8]] },
    { id: 'x_gold', x: 15, y: 2, deps: ['x_eisen'], t: 'Goldgräber', d: 'Besitze 4 Goldbarren.', have: [['goldbarren', 4]], r: [['@', 300]] },
    { id: 'x_generator', x: 15, y: 4, deps: ['x_eisen'], t: 'Automatisierung', d: 'Baue einen Erzgenerator (8 Bruchstein + 1 Eisenbarren).', have: [['erzgenerator', 1]], r: [['@', 500]] },
    { id: 'x_diamant', x: 17, y: 3, shape: 'diamond', big: true, deps: ['x_gold', 'x_netz'], t: 'Aus dem Nichts zum Diamanten', d: 'Finde einen Diamanten im Sieb.', have: [['diamant', 1]], r: [['@', 1000], ['diamantnetz', 1], ['xp', 100]] }
  ], { section: 'Ex Nihilo', icon: 'sieb', theme: 'insel', storyTitle: 'Aus dem Nichts', story: 'Du erwachst auf einer winzigen Insel über dem Nichts: ein Baum, etwas Erde, ein Fass. Kein Erz, kein Stein. Doch aus Laub wird Erde, aus Erde wird Kies, aus Kies wird Eisen. Alles entsteht aus dem Nichts.', frames: [{ x: 1, y: 1, w: 5, h: 5, t: 'Die kleine Insel' }, { x: 9, y: 1, w: 5, h: 5, t: 'Werkstatt' }] });
  api.on('exn:crucible', e => Q.flag('exn_crucible_' + e.type));
  Q.chapter('exn_lava', 'Hitze & Lava', [
    { id: 'x_porz', t: 'Porzellan', d: 'Mische Tonklumpen und Knochenmehl zu Porzellanton.', x: 1, y: 3, shape: 'circle', deps: ['x_ton'], have: [['porzellanton', 7]], r: [['knochen', 6]] },
    { id: 'x_tiegel', t: 'Der Tiegel', d: 'Forme einen ungebrannten Tiegel und brenne ihn im Ofen.', x: 3, y: 3, deps: ['x_porz'], have: [['tiegel', 1]], r: [['fackel', 8]] },
    { id: 'x_htiegel', t: 'Holztiegel', d: 'Baue einen Holztiegel – er macht ohne Hitze aus Laub Wasser.', x: 3, y: 1, deps: ['x_porz'], have: [['holztiegel', 1]], r: [['eichensetzling', 4]] },
    { id: 'x_eimer', t: 'Eisen-Eimer', d: 'Stelle einen Eimer aus 3 Eisenbarren her – er hält auch Lava.', x: 3, y: 5, deps: ['x_porz'], have: [['eimer', 1]], r: [['@', 100]] },
    { id: 'x_lava', t: 'Feuer aus Stein', d: 'Fülle 1000 mB Lava aus dem Tiegel ab. Hitze darunter: Fackel ×1, Glimmstein ×2, Lava ×4.', x: 5, y: 3, deps: ['x_tiegel', 'x_eimer'], shape: 'hex', big: true, icon: 'lavaeimer', flag: ['exn_crucible_lava', 1], fl: 'Lavaeimer abgefüllt', r: [['xp', 40]] },
    { id: 'x_wassert', t: 'Laubwasser', d: 'Fülle Wasser aus dem Holztiegel ab.', x: 5, y: 1, deps: ['x_htiegel'], icon: 'wassereimer_eisen', flag: ['exn_crucible_water', 1], fl: 'Wasser abgefüllt', r: [['@', 80]] },
    { id: 'x_steinfass', t: 'Steinfass', d: 'Baue ein Steinfass – es hält Lava, ohne zu brennen.', x: 7, y: 4, deps: ['x_lava'], have: [['steinfass', 1]], r: [['kohle', 8]] },
    { id: 'x_obsidian', t: 'Obsidian', d: 'Erzeuge Obsidian: Wasser auf eine Lavaquelle oder Wassereimer ins Lava-Steinfass.', x: 7, y: 2, deps: ['x_lava'], shape: 'diamond', icon: 'obsidian', flag: ['obsidian', 1], fl: 'Obsidian erzeugt', r: [['xp', 50]] },
    { id: 'x_portal', t: 'Ein Tor im Himmel', d: 'Baue aus 10 Obsidian ein Netherportal und entzünde es.', x: 9, y: 2, deps: ['x_obsidian'], icon: 'feuerzeug', flag: ['nether_portal', 1], fl: 'Portal entzündet', r: [['feuerzeug', 1]] },
    { id: 'x_nrack', t: 'Zerkleinerter Netherrack', d: 'Zerhämmere Netherrack und siebe 16-mal den zerkleinerten Netherrack.', x: 9, y: 4, deps: ['x_steinfass'], icon: 'zerkleinerter_netherrack', have: [['glimmstaub', 8]], r: [['netherquarz', 8]] },
    { id: 'x_glim', t: 'Licht ohne Fackel', d: 'Stelle 4 Glimmstein her – doppelte Hitze unter dem Tiegel.', x: 11, y: 3, deps: ['x_portal', 'x_nrack'], shape: 'hex', big: true, have: [['glimmstein', 4]], r: [['@', 800], ['xp', 80]] }
  ], { section: 'Ex Nihilo', icon: 'tiegel', theme: 'nether', storyTitle: 'Feuer aus Stein', story: 'Ohne Lava kein Obsidian, ohne Obsidian kein Weg in den Nether. Der Tiegel schmilzt Stein zu Lava – je heißer die Quelle darunter, desto schneller.', frames: [{ x: 7, y: 2, w: 5, h: 3, t: 'Tor zur Unterwelt' }] });
  Q.chapter('exn_sieb', 'Netze & Siebe', [
    { id: 'xs_10', t: 'Sieben üben', d: 'Siebe 50 Blöcke (alle Sorten zählen).', x: 1, y: 3, shape: 'circle', big: true, icon: 'sieb', deps: ['x_sieb'], flag: ['exn_sift', 50], fl: 'Gesiebt', r: [['fadennetz', 1]] },
    { id: 'xs_reihe', t: 'Siebstraße', d: 'Besitze 6 Siebe – benachbarte Siebe arbeiten gemeinsam (5×5-Bereich).', x: 3, y: 1, deps: ['xs_10'], have: [['sieb', 6]], r: [['@', 150]] },
    { id: 'xs_kies', t: 'Kiesgrube', d: 'Siebe 100 Blöcke.', x: 3, y: 3, deps: ['xs_10'], icon: 'kies', flag: ['exn_sift', 100], fl: 'Gesiebt', r: [['feuerstein', 8]] },
    { id: 'xs_staub', t: 'Feinstaub', d: 'Besitze 32 Staub (Sand mit dem Hammer).', x: 3, y: 5, deps: ['xs_10'], have: [['staub', 32]], r: [['knochen', 8]] },
    { id: 'xs_eisennetz', t: 'Eisennetz', d: 'Stelle ein Eisennetz her.', x: 5, y: 2, deps: ['xs_reihe', 'xs_kies'], have: [['eisennetz', 1]], r: [['xp', 40]] },
    { id: 'xs_brocken', t: 'Brockensammler', d: 'Besitze 32 Eisenbrocken und 16 Goldbrocken.', x: 5, y: 4, deps: ['xs_kies', 'xs_staub'], icon: 'eisenbrocken', have: [['eisenbrocken', 32], ['goldbrocken', 16]], r: [['@', 300]] },
    { id: 'xs_lapis', t: 'Blau im Kies', d: 'Siebe 8 Lapislazuli aus Kies.', x: 7, y: 5, deps: ['xs_brocken'], have: [['lapislazuli', 8]], r: [['buch', 2]] },
    { id: 'xs_diamantnetz', t: 'Diamantnetz', d: 'Stelle ein Diamantnetz her – die besten Chancen.', x: 7, y: 2, deps: ['xs_eisennetz'], shape: 'diamond', have: [['diamantnetz', 1]], r: [['xp', 100]] },
    { id: 'xs_1000', t: 'Siebmeister', d: 'Siebe 1.000 Blöcke.', x: 9, y: 3, deps: ['xs_diamantnetz', 'xs_lapis'], shape: 'hex', big: true, icon: 'diamantnetz', flag: ['exn_sift', 1000], fl: 'Gesiebt', r: [['diamant', 4], ['@', 2000]] },
    { id: 'xs_smaragd', t: 'Grüner Glanz', d: 'Siebe einen Smaragd aus Kies.', x: 11, y: 3, deps: ['xs_1000'], have: [['smaragd', 1]], r: [['xp', 80]] }
    ,{ id: 'xs_kupfer', t: 'Kupferader', d: 'Siebe 16 Kupferbrocken aus Kies – 4 Brocken ergeben ein Kupfererz.', x: 13, y: 2, deps: ['xs_smaragd'], have: [['kupferbrocken', 16]], r: [['xp', 30]] },
    { id: 'xs_red', t: 'Roter Kies', d: 'Siebe 16 Redstone aus Kies oder zerkleinertem Netherrack.', x: 13, y: 4, deps: ['xs_smaragd'], have: [['redstone', 16]], r: [['@', 200]] },
    { id: 'xs_verd', t: 'Verdichtet', d: 'Stelle 4 verdichteten Kies her (9 Kies = 1).', x: 15, y: 3, deps: ['xs_kupfer', 'xs_red'], have: [['verdichteter_kies', 4]], r: [['xp', 40]] },
    { id: 'xs_schwer', t: 'Schweres Sieb', d: 'Baue ein schweres Sieb – verdichtete Blöcke geben dort 7-fachen Ertrag.', x: 17, y: 2, deps: ['xs_verd'], shape: 'diamond', have: [['schweres_sieb', 1]], r: [['@', 500]] },
    { id: 'xs_auto', t: 'Von selbst', d: 'Baue ein automatisches Sieb, schließe es an Strom an und lass es 100 Blöcke sieben (Truhe darüber = Nachschub, darunter = Ausgabe).', x: 17, y: 4, deps: ['xs_verd'], shape: 'hex', big: true, icon: 'automatisches_sieb', flag: ['auto_sift', 100], fl: 'automatisch gesiebt', r: [['diamant', 4], ['xp', 150]] },
    { id: 'xs_samen', t: 'Samenbank', d: 'Siebe Grassamen, Kaktussamen und Pilzsporen.', x: 11, y: 5, deps: ['xs_lapis'], icon: 'grassamen', have: [['grassamen', 1], ['kaktussamen', 1], ['pilzsporen', 1]], r: [['knochenmehl', 16]] },
    { id: 'xs_hexe', t: 'Hexenwasser', d: 'Gib Pilzsporen in ein Fass mit Wasser – es wird zu Hexenwasser. Sand darin wird zu Seelensand.', x: 13, y: 6, deps: ['xs_samen'], icon: 'seelensand', flag: ['exn_witch', 1], fl: 'Hexenwasser erzeugt', r: [['@', 300]] }
  ], { section: 'Ex Nihilo', icon: 'diamantnetz', theme: 'insel', storyTitle: 'Das Sieb', story: 'Ein feines Netz trennt Wertvolles vom Staub. Je besser das Netz, desto mehr glitzert darin: Eisen, Gold, Lapis – und mit Glück ein Diamant.' });
  Q.chapter('exn_insel', 'Die Insel wächst', [
    { id: 'xi_100', t: 'Neuland', d: 'Vergrößere deine Insel: Setze 100 Blöcke.', x: 1, y: 3, shape: 'circle', big: true, icon: 'erde', deps: ['x_fass'], flag: ['placed', 100], fl: 'Blöcke gesetzt', r: [['erde', 16]] },
    { id: 'xi_baum', t: 'Wald im Himmel', d: 'Pflanze und fälle Bäume: Sammle 64 Stämme insgesamt.', x: 3, y: 2, deps: ['xi_100'], icon: 'eichensetzling', flag: ['logs', 64], fl: 'Stämme gefällt', r: [['knochenmehl', 8]] },
    { id: 'xi_gras', t: 'Grüne Wiese', d: 'Besitze 16 Erde – auf Erde wächst Gras, und auf Gras erscheinen Tiere.', x: 3, y: 4, deps: ['xi_100'], have: [['erde', 16]], r: [['weizensamen', 4]] },
    { id: 'xi_tiere', t: 'Erste Tiere', d: 'Besiege oder züchte: Sammle 4 Leder oder 4 Federn.', x: 5, y: 4, deps: ['xi_gras'], icon: 'feder', check: () => { const c = id => player.inv.reduce((a, s) => a + (s && s.id === id ? s.n : 0), 0); return c(ITKEY.leder) >= 4 || c(ITKEY.feder) >= 4; }, r: [['@', 100]] },
    { id: 'xi_licht', t: 'Licht im Nichts', d: 'Besitze 32 Fackeln – sonst erscheinen Monster auf der Insel.', x: 5, y: 2, deps: ['xi_baum'], have: [['fackel', 32]], r: [['kohle', 8]] },
    { id: 'xi_500', t: 'Landgewinnung', d: 'Setze 500 Blöcke.', x: 7, y: 3, deps: ['xi_licht', 'xi_tiere'], shape: 'diamond', icon: 'grasblock', flag: ['placed', 500], fl: 'Blöcke gesetzt', r: [['@', 400], ['xp', 40]] },
    { id: 'xi_dorf', t: 'Dorf im Himmel', d: 'Hole dir über die Dorfgründung einen Dorfbewohner und gib ihm einen Beruf.', x: 9, y: 2, deps: ['xi_500'], icon: 'dorfbewohner_spawn_ei', flag: ['villagerJob', 1], fl: 'Beruf vergeben', r: [['smaragd', 4]] },
    { id: 'xi_gen', t: 'Erzgenerator', d: 'Baue den Erzgenerator auf Stufe 3 aus (/is).', x: 9, y: 4, deps: ['xi_500'], icon: 'erzgenerator', val: ['Generatorstufe', () => ((typeof myAcct === 'function' && myAcct()) || { gen: 1 }).gen || 1, 3], r: [['@', 800]] },
    { id: 'xi_2000', t: 'Kontinent', d: 'Setze 2.000 Blöcke.', x: 11, y: 3, deps: ['xi_dorf', 'xi_gen'], shape: 'hex', big: true, icon: 'grasblock', flag: ['placed', 2000], fl: 'Blöcke gesetzt', r: [['diamant', 3], ['xp', 120]] },
    { id: 'xi_stern', t: 'Aus dem Nichts zum Stern', d: 'Das große Ziel: Schmiede auch hier den Weltenstern (Kapitel „Der Weltenstern“).', x: 13, y: 3, deps: ['xi_2000', 'x_glim'], shape: 'circle', big: true, icon: 'weltenstern', have: [['weltenstern', 1]], r: [['@', 10000], ['xp', 300]] }
  ], { section: 'Ex Nihilo', icon: 'grasblock', theme: 'insel', storyTitle: 'Ein neues Land', story: 'Aus ein paar Blöcken wird eine Insel, aus der Insel ein Land. Bäume, Felder, Tiere und schließlich ein Dorf – mitten im Himmel.' });
  api.on('worldStart', e => { if (WTYPE === 'sky') Q.select('exnihilo'); if (e.wtype === 'sky') setTimeout(() => api.ui.sys('Ex Nihilo: Du startest mit fast nichts. B = Questbuch, J = Rezeptbuch.'), 1500); });
});
