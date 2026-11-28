// Abenteuerbuch – Kapitel des Grundspiels mit durchgehender Geschichte und Endziel „Der Weltenstern“.
// Braucht questbook.js. Ex Nihilo bringt eigene Kapitel mit (mods/exnihilo/quests.js).
Blockwelt.mod({ id: 'abenteuer', name: 'Abenteuerbuch – Kapitel', version: '1.0', author: 'Blockwelt', description: '11 Kapitel, Geschichte und Endziel „Der Weltenstern“' }, api => {
  const Q = Blockwelt.quests; if (!Q) { console.warn('Abenteuer: Questbuch-Mod fehlt'); return; }
  const has = k => { try { return !!api.item(k); } catch (e) { return false; } };
  const acct = () => (typeof myAcct === 'function' ? myAcct() : null) || { money: 0, jobs: {}, gen: 1 };
  const jobMax = () => Math.max(0, ...Object.values(acct().jobs || {}).map(j => j.lvl || 1));
  const kind = () => (typeof dimKind === 'function' ? dimKind(player.p.x) : 'overworld');
  // ---------- Das Endziel: der Weltenstern ----------
  const STAR = api.itemDef({ id: 365, key: 'weltenstern', name: 'Weltenstern', stack: 1, price: [0, 5000], icon: (g, d) => {
    d.poly(g, [[16, 1], [20, 11], [31, 12], [22, 19], [25, 30], [16, 24], [7, 30], [10, 19], [1, 12], [12, 11]], [255, 226, 120], true, 365);
    d.poly(g, [[16, 8], [19, 14], [24, 15], [20, 19], [21, 24], [16, 21], [11, 24], [12, 19], [8, 15], [13, 14]], [130, 240, 230], false, 366); g.fillStyle = '#fff'; g.fillRect(14, 12, 3, 3); } });
  api.recipe(['GSG', 'KDK', 'GBG'], { G: 'glutstab', S: 'smaragd', K: 'dimensionskristall', D: 'diamantblock', B: 'verzaubertes_buch' }, STAR);
  const finale = () => { const p = player.p; for (let i = 0; i < 6; i++) setTimeout(() => { particles(p.x, p.y + 2, p.z, [1, .9, .4], 30, 1.6, 6, 4); particles(p.x, p.y + 2, p.z, [.4, 1, .9], 20, 1.2, 5, 4); sfx('pop', null, .7, 1 + i * .15); }, i * 350);
    setTimeout(() => { api.ui.sys('★ Der Weltenstern leuchtet. Die Splitter der Blockwelt sind wieder vereint – und doch wartet hinter jedem Portal eine neue Welt.'); api.ui.sys('Danke fürs Spielen! Du bist jetzt „Hüter der Blockwelt“. Freies Spiel: Baue, erkunde, handle.'); }, 2200); Q.flag('weltenhueter'); };

  // ===================== Das Ziel =====================
  Q.chapter('ziel', 'Der Weltenstern', [
    { id: 'z_auftakt', t: 'Der Ruf', d: 'Öffne das Abenteuerbuch und lies die Geschichte. Dein Ziel: den Weltenstern schmieden.', x: 1, y: 3, shape: 'circle', big: true, icon: 'buch', val: ['Abenteuerbuch geöffnet', () => 1, 1], r: [['brot', 4], ['fackel', 8]] },
    { id: 'z_oberwelt', t: 'Splitter der Erde', d: 'Der Splitter der Oberwelt ist ein Diamantblock. Schließe dafür das Kapitel „Unter Tage“ ab.', x: 4, y: 1, deps: ['z_auftakt'], shape: 'diamond', icon: 'diamantblock', have: [['diamantblock', 1]], r: [['xp', 50]] },
    { id: 'z_leben', t: 'Splitter des Lebens', d: 'Die Dorfbewohner hüten den Smaragd – handle mit ihnen.', x: 4, y: 2.4, deps: ['z_auftakt'], shape: 'diamond', icon: 'smaragd', have: [['smaragd', 1]], r: [['xp', 50]] },
    { id: 'z_magie', t: 'Splitter der Magie', d: 'Ein verzaubertes Buch bindet die Kräfte zusammen.', x: 4, y: 3.8, deps: ['z_auftakt'], shape: 'diamond', icon: 'verzaubertes_buch', have: [['verzaubertes_buch', 1]], r: [['xp', 50]] },
    { id: 'z_glut', t: 'Splitter der Glut', d: 'Im Nether schweben Glutgeister. Ihr Glutstab ist der Funke des Weltensterns.', x: 4, y: 5.2, deps: ['z_auftakt'], shape: 'diamond', icon: 'glutstab', have: [['glutstab', 2]], r: [['xp', 50]] },
    { id: 'z_jenseits', t: 'Splitter des Jenseits', d: 'Zwei Dimensionskristalle öffnen den Weg zwischen den Welten.', x: 6, y: 3, deps: ['z_glut'], shape: 'diamond', icon: 'dimensionskristall', have: [['dimensionskristall', 2]], r: [['xp', 80]] },
    { id: 'z_stern', t: 'Der Weltenstern', d: 'Schmiede den Weltenstern an der Werkbank: Glutstäbe, Smaragd, Dimensionskristalle, Diamantblock und verzaubertes Buch.', x: 8, y: 3, deps: ['z_oberwelt', 'z_leben', 'z_magie', 'z_jenseits'], shape: 'hex', big: true, icon: 'weltenstern', have: [['weltenstern', 1]], r: [['xp', 500], ['@', 10000], ['diamant', 16]], onClaim: finale },
    { id: 'z_hueter', t: 'Hüter der Blockwelt', d: 'Kehre nach deinem Sieg in eine fremde Dimension zurück – die Reise endet nie.', x: 10, y: 3, deps: ['z_stern'], shape: 'circle', big: true, icon: 'dimensionsstein', flag: ['dim_random', 4], fl: 'Besuche fremder Dimensionen', r: [['@', 5000], ['dimensionskristall', 2]] }
  ], { section: 'Das Ziel', icon: 'weltenstern', theme: 'leere', storyTitle: 'Die zerbrochene Welt',
    story: 'Einst hielt der Weltenstern alle Welten zusammen. Als er zerbrach, verstreuten sich seine Splitter: in die Tiefen der Erde, in die Dörfer, in die Magie, in die Glut des Nethers und in Welten jenseits der Portale. Sammle sie, schmiede den Stern neu – und werde Hüter der Blockwelt.',
    frames: [{ x: 4, y: 1, w: 1, h: 4.4, t: 'Splitter' }] });

  // ===================== Abenteuer =====================
  Q.chapter('start', 'Erste Schritte', [
    { id: 's_holz', t: 'Holz hacken', d: 'Fälle einen Baum und sammle 8 Eichenstämme.', x: 1, y: 3, shape: 'circle', big: true, have: [['eichenstamm', 8]], r: [['apfel', 3]] },
    { id: 's_bretter', t: 'Bretter', d: 'Verarbeite Stämme zu 16 Eichenholzbrettern.', x: 3, y: 2, deps: ['s_holz'], have: [['eichenholzbretter', 16]], r: [['stock', 4]] },
    { id: 's_bank', t: 'Werkbank', d: 'Stelle eine Werkbank her.', x: 3, y: 4, deps: ['s_holz'], have: [['werkbank', 1]], r: [['stock', 8]] },
    { id: 's_pick', t: 'Spitzhacke', d: 'Stelle eine Holzspitzhacke her.', x: 5, y: 2, deps: ['s_bank', 's_bretter'], have: [['holzspitzhacke', 1]], r: [['fackel', 8]] },
    { id: 's_axt', t: 'Holzfäller', d: 'Stelle eine Axt her – damit geht Holz schneller.', x: 5, y: 4, deps: ['s_bank'], have: [['holzaxt', 1]], r: [['apfel', 2]] },
    { id: 's_stein', t: 'Steinzeit', d: 'Baue 32 Bruchstein ab.', x: 7, y: 1, deps: ['s_pick'], have: [['bruchstein', 32]], r: [['steinspitzhacke', 1]] },
    { id: 's_schwert', t: 'Bewaffnet', d: 'Stelle ein Steinschwert her.', x: 7, y: 3, deps: ['s_pick'], have: [['steinschwert', 1]], r: [['brot', 3]] },
    { id: 's_kohle', t: 'Kohle', d: 'Finde 8 Kohle.', x: 7, y: 5, deps: ['s_axt'], have: [['kohle', 8]], r: [['fackel', 8]] },
    { id: 's_fackel', t: 'Es werde Licht', d: 'Stelle 16 Fackeln her. Monster erscheinen nur, wo es dunkel ist (Licht ≤ 7).', x: 9, y: 5, deps: ['s_kohle'], have: [['fackel', 16]], r: [['xp', 10]] },
    { id: 's_ofen', t: 'Ofen', d: 'Baue einen Ofen aus 8 Bruchstein.', x: 9, y: 1, deps: ['s_stein'], have: [['ofen', 1]], r: [['kohle', 8]] },
    { id: 's_glas', t: 'Durchblick', d: 'Schmelze Sand zu 8 Glas.', x: 11, y: 1, deps: ['s_ofen'], have: [['glas', 8]], r: [['glasscheibe', 8]] },
    { id: 's_bett', t: 'Gute Nacht', d: 'Baue ein Bett aus Wolle und schlafe darin – das überspringt die Nacht.', x: 9, y: 3, deps: ['s_schwert'], shape: 'circle', have: [['bett', 1]], r: [['xp', 15]] },
    { id: 's_schlaf', t: 'Ausgeschlafen', d: 'Lege dich ins Bett (Rechtsklick in der Nacht).', x: 11, y: 3, deps: ['s_bett'], icon: 'bett', flag: ['bed', 1], fl: 'Im Bett gelegen', r: [['gebratenes_huehnchen', 4]] },
    { id: 's_truhe', t: 'Vorräte', d: 'Stelle eine Truhe her.', x: 11, y: 5, deps: ['s_fackel'], have: [['truhe', 1]], r: [['@', 50]] },
    { id: 's_haus', t: 'Ein Zuhause', d: 'Baue dir ein Haus: Platziere 200 Blöcke, eine Tür und eine Truhe.', x: 13, y: 3, deps: ['s_glas', 's_schlaf', 's_truhe'], shape: 'hex', big: true, icon: 'tuer', flag: ['placed', 200], fl: 'Blöcke gesetzt', r: [['xp', 40], ['@', 200]] }
  ], { section: 'Abenteuer', icon: 'eichenstamm', theme: 'wiese', storyTitle: 'Der erste Tag', story: 'Du erwachst in einer fremden Welt. Die Sonne steht hoch, doch wenn sie sinkt, kriechen Untote aus den Schatten. Baue dir vor der ersten Nacht Werkzeug, Licht und ein Dach über dem Kopf.',
    frames: [{ x: 1, y: 1, w: 5, h: 5, t: 'Morgen' }, { x: 7, y: 1, w: 5, h: 5, t: 'Abend' }] });

  Q.chapter('bergbau', 'Unter Tage', [
    { id: 'b_tief', t: 'Hinab', d: 'Steige unter Höhe 20 hinab.', x: 1, y: 3, shape: 'circle', big: true, icon: 'steinspitzhacke', deps: ['s_stein'], val: ['Tiefer als Y 20', () => kind() === 'overworld' && player.p.y < 20 ? 1 : 0, 1], r: [['fackel', 16]] },
    { id: 'b_kohle', t: 'Schwarzes Gold', d: 'Baue 20 Steinkohleerz ab.', x: 3, y: 1, deps: ['b_tief'], icon: 'steinkohleerz', flag: ['mine_coal', 20], fl: 'Kohleerz', r: [['@', 40]] },
    { id: 'b_eisen', t: 'Eisenerz', d: 'Baue 16 Eisenerz ab.', x: 3, y: 3, deps: ['b_tief'], icon: 'eisenerz', flag: ['mine_iron', 16], fl: 'Eisenerz', r: [['kohle', 8]] },
    { id: 'b_gold', t: 'Gold!', d: 'Baue 8 Golderz ab.', x: 3, y: 5, deps: ['b_tief'], icon: 'golderz', flag: ['mine_gold', 8], fl: 'Golderz', r: [['@', 100]] },
    { id: 's_eisen', t: 'Eisenzeit', d: 'Schmelze 10 Eisenbarren.', x: 5, y: 3, deps: ['b_eisen'], have: [['eisenbarren', 10]], r: [['eimer', 1], ['@', 100]] },
    { id: 'b_werkzeug', t: 'Eisenwerkzeug', d: 'Besitze Eisenspitzhacke, Eisenaxt und Eisenschaufel.', x: 7, y: 2, deps: ['s_eisen'], icon: 'eisenspitzhacke', have: [['eisenspitzhacke', 1], ['eisenaxt', 1], ['eisenschaufel', 1]], r: [['xp', 30]] },
    { id: 's_eimer', t: 'Eimer', d: 'Stelle einen Eimer her und schöpfe eine Wasserquelle.', x: 7, y: 4, deps: ['s_eisen'], have: [['wassereimer_eisen', 1]], r: [['xp', 20]] },
    { id: 's_ruestung', t: 'Rüstung', d: 'Besitze einen Eisenbrustpanzer.', x: 7, y: 6, deps: ['s_eisen'], have: [['eisenbrustpanzer', 1]], r: [['@', 150]] },
    { id: 'b_lapis', t: 'Blaues Gestein', d: 'Baue 6 Lapislazulierz ab.', x: 5, y: 5, deps: ['b_gold'], icon: 'lapislazulierz', flag: ['mine_lapis', 6], fl: 'Lapiserz', r: [['buch', 2]] },
    { id: 's_dia', t: 'Diamanten!', d: 'Finde 3 Diamanten.', x: 9, y: 2, deps: ['b_werkzeug'], shape: 'diamond', big: true, have: [['diamant', 3]], r: [['xp', 50], ['@', 300]] },
    { id: 'b_diapick', t: 'Diamantspitzhacke', d: 'Stelle eine Diamantspitzhacke her – nur sie baut Obsidian ab.', x: 11, y: 1, deps: ['s_dia'], have: [['diamantspitzhacke', 1]], r: [['fackel', 32]] },
    { id: 'b_block', t: 'Schatzkammer', d: 'Stelle einen Diamantblock her (9 Diamanten) – ein Splitter des Weltensterns!', x: 11, y: 3, deps: ['s_dia'], shape: 'diamond', have: [['diamantblock', 1]], r: [['xp', 100]] },
    { id: 's_obs', t: 'Obsidian', d: 'Gieße Wasser auf eine Lavaquelle – es entsteht Obsidian. Sammle 10 Stück.', x: 11, y: 5, deps: ['s_eimer', 'b_diapick'], shape: 'hex', big: true, have: [['obsidian', 10]], r: [['feuerzeug', 1]] },
    { id: 'b_maulwurf', t: 'Maulwurf', d: 'Baue insgesamt 2.000 Blöcke ab.', x: 13, y: 3, deps: ['b_block'], shape: 'circle', icon: 'diamantschaufel', flag: ['mined', 2000], fl: 'Blöcke abgebaut', r: [['@', 500], ['xp', 60]] }
  ], { section: 'Abenteuer', icon: 'eisenerz', theme: 'jagd', storyTitle: 'Die Adern der Welt', story: 'Tief im Stein glitzern Kohle, Eisen und Gold. Noch tiefer, wo kaum Licht hinfällt, liegen Diamanten – und aus ihnen formt sich der erste Splitter des Weltensterns.' });

  Q.chapter('nether', 'Der Nether', [
    { id: 'n_portal', t: 'Das Tor', d: 'Baue einen Rahmen aus Obsidian (innen mind. 2×3, außen 4×5) und entzünde ihn mit dem Feuerzeug.', x: 1, y: 3, shape: 'hex', big: true, icon: 'obsidian', flag: ['nether_portal', 1], fl: 'Portal entzündet', r: [['xp', 30]] },
    { id: 'n_enter', t: 'Hinab in die Glut', d: 'Stelle dich 2,5 Sekunden ins Portal. 1 Block im Nether = 8 Blöcke in der Oberwelt.', x: 3, y: 3, deps: ['n_portal'], icon: 'netherrack', shape: 'circle', flag: ['dim_nether', 1], fl: 'Nether betreten', r: [['gebratenes_schweinefleisch', 8]] },
    { id: 'n_rack', t: 'Netherrack', d: 'Sammle 64 Netherrack.', x: 5, y: 1, deps: ['n_enter'], have: [['netherrack', 64]], r: [['@', 80]] },
    { id: 'n_glow', t: 'Leuchtende Decke', d: 'Sammle 16 Glimmstaub von der Höhlendecke.', x: 5, y: 3, deps: ['n_enter'], have: [['glimmstaub', 16]], r: [['xp', 25]] },
    { id: 'n_quarz', t: 'Quarz', d: 'Baue 16 Netherquarzerz ab.', x: 5, y: 5, deps: ['n_enter'], icon: 'netherquarz', flag: ['mine_quartz', 16], fl: 'Quarzerz', r: [['@', 150]] },
    { id: 'n_sand', t: 'Seelensand', d: 'Sammle 16 Seelensand – darauf läuft man langsamer.', x: 7, y: 1, deps: ['n_rack'], have: [['seelensand', 16]], r: [['knochen', 8]] },
    { id: 'n_stein', t: 'Glimmstein', d: 'Stelle 8 Glimmsteinblöcke her – eine Lichtquelle, die Regen nicht löscht.', x: 9, y: 1, deps: ['n_sand', 'n_glow'], have: [['glimmstein', 8]], r: [['xp', 30]] },
    { id: 'n_lava', t: 'Lavameer', d: 'Fülle einen Lavaeimer im Nether. Lavaeimer brennen im Ofen sehr lange.', x: 7, y: 3, deps: ['n_glow'], have: [['lavaeimer', 1]], r: [['@', 120]] },
    { id: 'n_magma', t: 'Heiße Würfel', d: 'Besiege 5 Magmawürfel.', x: 7, y: 5, deps: ['n_quarz'], icon: 'magmacreme', flag: ['kill_magmawuerfel', 5], fl: 'Magmawürfel besiegt', r: [['xp', 40]] },
    { id: 'n_creme', t: 'Magmacreme', d: 'Sammle 4 Magmacreme.', x: 9, y: 5, deps: ['n_magma'], have: [['magmacreme', 4]], r: [['@', 200]] },
    { id: 'n_blaze', t: 'Glutgeister', d: 'Besiege Glutgeister und sammle 3 Glutstäbe. Achtung, Feuerbälle!', x: 9, y: 3, deps: ['n_lava'], shape: 'diamond', big: true, icon: 'glutstab', have: [['glutstab', 3]], r: [['xp', 60], ['@', 300]] },
    { id: 'n_back', t: 'Heimkehr', d: 'Kehre lebend durch ein Netherportal in die Oberwelt zurück.', x: 11, y: 3, deps: ['n_blaze'], shape: 'circle', big: true, icon: 'bett', flag: ['nether_back', 1], fl: 'Zurückgekehrt', r: [['diamant', 2]] },
    { id: 'n_feuerfest', t: 'Feuerprobe', d: 'Besiege insgesamt 20 Kreaturen im Nether-Kapitel (Magmawürfel + Glutgeister).', x: 13, y: 3, deps: ['n_back', 'n_creme'], shape: 'hex', icon: 'magmacreme', val: ['Glut-Kreaturen besiegt', () => (Q.flags.kill_magmawuerfel || 0) + (Q.flags.kill_glutgeist || 0), 20], r: [['glutstab', 2], ['xp', 80]] }
  ], { section: 'Abenteuer', icon: 'netherrack', theme: 'nether', storyTitle: 'Die Unterwelt', story: 'Unter der Welt brennt ein Meer aus Lava. Dort schweben Glutgeister, deren Stäbe die Glut des Weltensterns in sich tragen. Ein Rahmen aus Obsidian und ein Funke vom Feuerzeug öffnen das Tor.',
    frames: [{ x: 5, y: 1, w: 5, h: 5, t: 'Schätze der Unterwelt' }] });

  Q.chapter('dims', 'Dimensionen', [
    { id: 'v_stein', t: 'Dimensionsstein', d: 'Stelle 10 Dimensionssteine her (Obsidian, Netherquarz, Diamant → 4 Stück).', x: 1, y: 2, deps: ['n_back'], have: [['dimensionsstein', 10]], r: [['xp', 40]] },
    { id: 'v_kristall', t: 'Kristall', d: 'Stelle einen Dimensionskristall her (Glimmstaub, Lapislazuli, Diamant).', x: 1, y: 4, deps: ['n_back'], shape: 'diamond', have: [['dimensionskristall', 1]], r: [['glimmstaub', 8]] },
    { id: 'v_portal', t: 'Riss im Gefüge', d: 'Baue einen Rahmen aus Dimensionsstein (innen mind. 2×3) und entzünde ihn mit dem Kristall. Jedes neue Portal führt in eine neue, zufällige Welt.', x: 3, y: 3, deps: ['v_stein', 'v_kristall'], shape: 'hex', big: true, icon: 'dimensionsstein', flag: ['dim_portal', 1], fl: 'Portal geöffnet', r: [['xp', 50]] },
    { id: 'v_reise', t: 'Fremde Welt', d: 'Besuche eine zufällige Dimension. Name, Landschaft und Schwerkraft sind jedes Mal anders.', x: 5, y: 3, deps: ['v_portal'], shape: 'circle', icon: 'dimensionskristall', flag: ['dim_random', 1], fl: 'Dimensionen besucht', r: [['@', 400]] },
    { id: 'v_heim', t: 'Der Weg zurück', d: 'Das gleiche Portal bringt dich zurück in die Oberwelt. Kehre einmal heim.', x: 7, y: 1, deps: ['v_reise'], icon: 'bett', val: ['In der Oberwelt', () => kind() === 'overworld' && (Q.flags.dim_random || 0) > 0 ? 1 : 0, 1], r: [['dimensionsstein', 4]] },
    { id: 'v_proben', t: 'Mitbringsel', d: 'Bringe 32 Blöcke aus einer fremden Welt mit (beliebig – sammle sie dort).', x: 7, y: 3, deps: ['v_reise'], icon: 'truhe', val: ['Blöcke in fremden Welten abgebaut', () => Q.flags.mined_far || 0, 32], r: [['@', 300]] },
    { id: 'v_drei', t: 'Weltenwanderer', d: 'Besuche 3 verschiedene Zufallsdimensionen.', x: 9, y: 2, deps: ['v_heim'], icon: 'dimensionskristall', flag: ['dim_random', 3], fl: 'Dimensionen besucht', r: [['diamant', 5], ['xp', 100]] },
    { id: 'v_rand', t: 'Am Rand der Welt', d: 'Erreiche eine Weltgrenze (jede Dimension hat ihre eigene, /weltgrenze zeigt sie an).', x: 9, y: 4, deps: ['v_proben'], shape: 'diamond', icon: 'glas', flag: ['border', 1], fl: 'Weltgrenze erreicht', r: [['@', 1000]] },
    { id: 'v_fuenf', t: 'Kartograf', d: 'Besuche 6 Zufallsdimensionen.', x: 11, y: 3, deps: ['v_drei', 'v_rand'], shape: 'hex', big: true, icon: 'dimensionsstein', flag: ['dim_random', 6], fl: 'Dimensionen besucht', r: [['dimensionskristall', 2], ['xp', 150]] }
  ], { section: 'Abenteuer', icon: 'dimensionskristall', theme: 'leere', storyTitle: 'Jenseits der Portale', story: 'Hinter Rahmen aus Dimensionsstein liegen Welten, die nie ein Mensch gesehen hat: schwebende Inseln, Felsnadeln, endlose Höhlen. Jede ist anders – und jede hat einen Rand.',
    frames: [{ x: 5, y: 1, w: 5, h: 4, t: 'Jenseits' }] });
  api.on('blockBroken', () => { if (player.gm === 0 && kind() === 'random') Q.flag('mined_far'); });

  // ===================== Leben =====================
  Q.chapter('dorf', 'Feld & Dorf', [
    { id: 'd_hacke', t: 'Ab aufs Feld', d: 'Stelle eine Hacke her und mache Ackerboden (Rechtsklick auf Erde, Wasser in der Nähe hält ihn feucht).', x: 1, y: 3, shape: 'circle', big: true, have: [['holzhacke', 1]], r: [['weizensamen', 8]] },
    { id: 'd_weizen', t: 'Erste Ernte', d: 'Ernte 16 reifen Weizen.', x: 3, y: 3, deps: ['d_hacke'], icon: 'weizen', flag: ['harvest_wheat', 16], fl: 'Weizen geerntet', r: [['knochen', 8], ['xp', 20]] },
    { id: 'd_mehl', t: 'Dünger', d: 'Mahle Knochen zu 9 Knochenmehl – damit wächst alles schneller.', x: 3, y: 1, deps: ['d_hacke'], have: [['knochenmehl', 9]], r: [['karotte', 2], ['kartoffel', 2]] },
    { id: 'd_brot', t: 'Bäckerei', d: 'Backe 8 Brote.', x: 5, y: 2, deps: ['d_weizen'], have: [['brot', 8]], r: [['@', 50]] },
    { id: 'd_karotte', t: 'Möhren', d: 'Ernte 32-mal reife Karotten.', x: 5, y: 4, deps: ['d_weizen', 'd_mehl'], icon: 'karotte', flag: ['harvest_carrot', 32], fl: 'Ernten', r: [['xp', 20]] },
    { id: 'd_kartoffel', t: 'Erdäpfel', d: 'Ernte 32-mal reife Kartoffeln.', x: 5, y: 6, deps: ['d_weizen'], icon: 'kartoffel', flag: ['harvest_potato', 32], fl: 'Ernten', r: [['xp', 20]] },
    { id: 'd_zucker', t: 'Am Ufer', d: 'Sammle 16 Zuckerrohr (wächst nur direkt neben Wasser).', x: 5, y: 0, deps: ['d_mehl'], have: [['zuckerrohr', 16]], r: [['papier', 6]] },
    { id: 'd_dorf', t: 'Dorfgründung', d: 'Liefere je 64 Karotten, Kartoffeln, Weizen und Zuckerrohr. Dafür bekommst du ein Dorfbewohner-Spawn-Ei.', x: 7, y: 3, deps: ['d_brot', 'd_zucker', 'd_karotte', 'd_kartoffel'], shape: 'hex', big: true, have: [['karotte', 64], ['kartoffel', 64], ['weizen', 64], ['zuckerrohr', 64]], icon: 'dorfbewohner_spawn_ei', take: true, repeat: true, r: [['dorfbewohner_spawn_ei', 1], ['xp', 50]] },
    { id: 'd_beruf', t: 'Arbeit für alle', d: 'Gib einem Dorfbewohner einen Beruf: Stelle Komposter, Räucherofen, Schmiedetisch oder Lesepult in die Nähe.', x: 9, y: 3, deps: ['d_dorf'], icon: 'komposter', flag: ['villagerJob', 1], fl: 'Beruf vergeben', r: [['smaragd', 5]] },
    { id: 'd_vier', t: 'Ein ganzes Dorf', d: 'Vergib 4 Berufe.', x: 11, y: 5, deps: ['d_beruf'], icon: 'lesepult', flag: ['villagerJob', 4], fl: 'Berufe vergeben', r: [['@', 400]] },
    { id: 'd_handel', t: 'Händler', d: 'Handle 20-mal mit Dorfbewohnern.', x: 11, y: 1, deps: ['d_beruf'], icon: 'smaragd', flag: ['trade', 20], fl: 'Handel', r: [['@', 200], ['smaragd', 5]] },
    { id: 'd_meister', t: 'Meisterhaft', d: 'Bringe einen Dorfbewohner auf die Stufe Meister.', x: 11, y: 3, deps: ['d_beruf'], shape: 'diamond', icon: 'smaragd', flag: ['villagerMaster', 1], fl: 'Meister', r: [['diamant', 3], ['xp', 100]] },
    { id: 'd_reich', t: 'Smaragdschatz', d: 'Besitze 32 Smaragde.', x: 13, y: 2, deps: ['d_handel', 'd_meister'], shape: 'hex', have: [['smaragd', 32]], r: [['xp', 120]] },
    { id: 'd_grosshandel', t: 'Großhändler', d: 'Handle 200-mal.', x: 13, y: 4, deps: ['d_meister', 'd_vier'], shape: 'circle', icon: 'smaragd', flag: ['trade', 200], fl: 'Handel', r: [['@', 2000]] }
  ], { section: 'Leben', icon: 'weizen', theme: 'feld', storyTitle: 'Die verlassenen Felder', story: 'Die Dörfer sind leer, seit der Weltenstern zerbrach. Nur wer reiche Ernte bringt, kann neue Dorfbewohner rufen. Sie hüten den Smaragd – den Splitter des Lebens.',
    frames: [{ x: 9, y: 1, w: 5, h: 5, t: 'Das Dorf' }] });

  Q.chapter('kueche', 'Küche & Vorrat', [
    { id: 'k_ofen', t: 'Herd an', d: 'Gare 8 Fleischstücke oder Kartoffeln im Ofen.', x: 1, y: 3, shape: 'circle', big: true, icon: 'ofen', flag: ['cooked', 8], fl: 'Gegartes', r: [['kohle', 8]] },
    { id: 'k_schwein', t: 'Schweinebraten', d: 'Besitze 8 gebratenes Schweinefleisch.', x: 3, y: 1, deps: ['k_ofen'], have: [['gebratenes_schweinefleisch', 8]], r: [['@', 40]] },
    { id: 'k_steak', t: 'Steakhaus', d: 'Besitze 8 Steaks.', x: 3, y: 3, deps: ['k_ofen'], have: [['steak', 8]], r: [['@', 40]] },
    { id: 'k_huhn', t: 'Brathähnchen', d: 'Besitze 8 gebratenes Hühnchen.', x: 3, y: 5, deps: ['k_ofen'], have: [['gebratenes_huehnchen', 8]], r: [['feder', 8]] },
    { id: 'k_hammel', t: 'Hammelkeule', d: 'Besitze 8 gebratenes Hammelfleisch.', x: 5, y: 2, deps: ['k_schwein', 'k_steak'], have: [['gebratenes_hammelfleisch', 8]], r: [['wolle', 4]] },
    { id: 'k_kartoffel', t: 'Ofenkartoffeln', d: 'Besitze 16 Ofenkartoffeln.', x: 5, y: 4, deps: ['k_huhn'], have: [['ofenkartoffel', 16]], r: [['@', 60]] },
    { id: 'k_menue', t: 'Festmahl', d: 'Besitze von jedem gebratenen Fleisch 4 Stück und 4 Brote.', x: 7, y: 3, deps: ['k_hammel', 'k_kartoffel'], shape: 'hex', big: true, icon: 'steak', have: [['gebratenes_schweinefleisch', 4], ['steak', 4], ['gebratenes_huehnchen', 4], ['gebratenes_hammelfleisch', 4], ['brot', 4]], r: [['xp', 60], ['@', 300]] },
    { id: 'k_koch', t: 'Chefkoch', d: 'Gare insgesamt 256 Speisen.', x: 9, y: 2, deps: ['k_menue'], icon: 'raeucherofen', flag: ['cooked', 256], fl: 'Gegartes', r: [['@', 800]] },
    { id: 'k_schmelz', t: 'Hüttenwerk', d: 'Entnimm insgesamt 500 Gegenstände aus Öfen.', x: 9, y: 4, deps: ['k_menue'], icon: 'eisenbarren', flag: ['smelted', 500], fl: 'Geschmolzen/gegart', r: [['eisenblock', 1]] },
    { id: 'k_vorrat', t: 'Vorratskammer', d: 'Stelle 8 Truhen her.', x: 11, y: 3, deps: ['k_koch', 'k_schmelz'], shape: 'circle', have: [['truhe', 8]], r: [['xp', 50]] }
  ], { section: 'Leben', icon: 'steak', theme: 'feld', storyTitle: 'Ein voller Magen', story: 'Wer Abenteuer bestehen will, braucht Vorräte. Ein Ofen, ein paar Tiere und eine gut gefüllte Vorratskammer sind mehr wert als jedes Schwert.' });

  Q.chapter('jagd', 'Kreaturen', [
    { id: 'j_zombie', t: 'Untote', d: 'Besiege 10 Zombies.', x: 1, y: 1, icon: 'verrottetes_fleisch', flag: ['kill_zombie', 10], fl: 'Zombies', r: [['eisenbarren', 2]] },
    { id: 'j_skelett', t: 'Knochenjagd', d: 'Besiege 10 Skelette.', x: 1, y: 3, icon: 'knochen', flag: ['kill_skeleton', 10], fl: 'Skelette', r: [['pfeil', 16]] },
    { id: 'j_bauer', t: 'Viehzucht', d: 'Sammle 10 Leder (Kühe).', x: 1, y: 5, icon: 'leder', have: [['leder', 10]], r: [['@', 100]] },
    { id: 'j_bogen', t: 'Bogenschütze', d: 'Stelle einen Bogen her.', x: 3, y: 3, deps: ['j_skelett'], have: [['bogen', 1]], r: [['pfeil', 32]] },
    { id: 'j_spinne', t: 'Achtbeiner', d: 'Besiege 8 Spinnen. Tagsüber sind sie friedlich – bis man sie angreift. Sie klettern Wände hoch!', x: 3, y: 1, deps: ['j_zombie'], icon: 'spinnenauge', flag: ['kill_spider', 8], fl: 'Spinnen', r: [['faden', 8]] },
    { id: 'j_schleim', t: 'Glibber', d: 'Besiege 10 Schleime – große teilen sich in kleine. Sie leben tief unter der Erde.', x: 3, y: 5, deps: ['j_bauer'], icon: 'schleimball', flag: ['kill_slime', 10], fl: 'Schleime', r: [['xp', 30]] },
    { id: 'j_wolle', t: 'Schafschur', d: 'Sammle 16 Wolle.', x: 5, y: 5, deps: ['j_schleim'], have: [['wolle', 16]], r: [['bett', 1]] },
    { id: 'j_feder', t: 'Federn', d: 'Sammle 16 Federn.', x: 5, y: 1, deps: ['j_spinne'], have: [['feder', 16]], r: [['pfeil', 16]] },
    { id: 'j_held', t: 'Monsterjäger', d: 'Besitze ein Diamantschwert.', x: 7, y: 3, deps: ['j_spinne', 'j_bogen', 'j_schleim'], shape: 'diamond', big: true, have: [['diamantschwert', 1]], r: [['xp', 80], ['@', 250]] },
    { id: 'j_hundert', t: 'Hundert Siege', d: 'Besiege 100 Kreaturen.', x: 9, y: 2, deps: ['j_held'], icon: 'eisenschwert', flag: ['kills', 100], fl: 'Kreaturen besiegt', r: [['@', 500]] },
    { id: 'j_nacht', t: 'Nachtwache', d: 'Besiege 50 Zombies.', x: 9, y: 4, deps: ['j_held'], icon: 'verrottetes_fleisch', flag: ['kill_zombie', 50], fl: 'Zombies', r: [['diamant', 2]] },
    { id: 'j_legende', t: 'Legende', d: 'Besiege 500 Kreaturen.', x: 11, y: 3, deps: ['j_hundert', 'j_nacht'], shape: 'hex', big: true, icon: 'diamantschwert', flag: ['kills', 500], fl: 'Kreaturen besiegt', r: [['@', 3000], ['xp', 200]] }
  ], { section: 'Leben', icon: 'knochen', theme: 'jagd', storyTitle: 'Die Nacht gehört ihnen', story: 'Seit der Weltenstern zerbrach, kriechen Untote durch jede Dunkelheit. Schleime blubbern in den Tiefen, Spinnen lauern an Felswänden. Zeit, zurückzuschlagen.' });

  // ===================== Bauen =====================
  Q.chapter('bau', 'Baumeister', [
    { id: 'u_start', t: 'Grundstein', d: 'Setze 100 Blöcke.', x: 1, y: 3, shape: 'circle', big: true, icon: 'ziegelsteine', flag: ['placed', 100], fl: 'Blöcke gesetzt', r: [['fackel', 16]] },
    { id: 'u_tuer', t: 'Hereinspaziert', d: 'Stelle 2 Türen und 2 Falltüren her.', x: 3, y: 1, deps: ['u_start'], icon: 'tuer', have: [['tuer', 2], ['falltuer', 2]], r: [['@', 40]] },
    { id: 'u_fenster', t: 'Fenster', d: 'Besitze 32 Glasscheiben.', x: 3, y: 3, deps: ['u_start'], have: [['glasscheibe', 32]], r: [['glas', 8]] },
    { id: 'u_ziegel', t: 'Ziegelei', d: 'Brenne Ton zu Ziegeln und baue 32 Ziegelsteine.', x: 3, y: 5, deps: ['u_start'], have: [['ziegelsteine', 32]], r: [['@', 120]] },
    { id: 'u_steinz', t: 'Steinmetz', d: 'Besitze 64 Steinziegel.', x: 5, y: 2, deps: ['u_tuer', 'u_fenster'], have: [['steinziegel', 64]], r: [['moosiger_bruchstein', 16]] },
    { id: 'u_deko', t: 'Dekorateur', d: 'Besitze 16 Marmor, 16 Sandstein und 16 Wolle.', x: 5, y: 4, deps: ['u_ziegel'], icon: 'marmor', have: [['marmor', 16], ['sandstein', 16], ['wolle', 16]], r: [['xp', 30]] },
    { id: 'u_licht', t: 'Beleuchtung', d: 'Stelle 8 Leuchtstein her – ein heller Lichtblock (Glas + Kohle).', x: 7, y: 1, deps: ['u_steinz'], have: [['leuchtstein', 8]], r: [['@', 150]] },
    { id: 'u_regal', t: 'Bibliothek', d: 'Stelle 8 Bücherregale her.', x: 7, y: 3, deps: ['u_steinz', 'u_deko'], have: [['buecherregal', 8]], r: [['buch', 4]] },
    { id: 'u_kisten', t: 'Lagerhaus', d: 'Besitze 32 Kistenholz.', x: 7, y: 5, deps: ['u_deko'], have: [['kistenholz', 32]], r: [['truhe', 2]] },
    { id: 'u_tausend', t: 'Großbaustelle', d: 'Setze 1.000 Blöcke.', x: 9, y: 3, deps: ['u_licht', 'u_regal', 'u_kisten'], shape: 'diamond', big: true, icon: 'steinziegel', flag: ['placed', 1000], fl: 'Blöcke gesetzt', r: [['@', 500], ['xp', 60]] },
    { id: 'u_edel', t: 'Prunk', d: 'Besitze je einen Eisen-, Gold- und Diamantblock.', x: 11, y: 2, deps: ['u_tausend'], icon: 'goldblock', have: [['eisenblock', 1], ['goldblock', 1], ['diamantblock', 1]], r: [['xp', 80]] },
    { id: 'u_stadt', t: 'Stadtgründer', d: 'Setze 5.000 Blöcke.', x: 11, y: 4, deps: ['u_tausend'], shape: 'hex', big: true, icon: 'ziegelsteine', flag: ['placed', 5000], fl: 'Blöcke gesetzt', r: [['@', 2500], ['xp', 150]] }
  ], { section: 'Bauen', icon: 'ziegelsteine', theme: 'wiese', storyTitle: 'Neue Mauern', story: 'Eine Welt ohne Häuser ist nur Wildnis. Brenne Ziegel, schleife Stein, setze Fenster ein – und baue aus der Wildnis eine Heimat.' });

  // ===================== Magie =====================
  Q.chapter('magie', 'Verzauberung', [
    { id: 'd_level', t: 'Erfahren', d: 'Erreiche Spielerlevel 10. XP-Kugeln gibt es von Kreaturen, Erzen, dem Ofen und vom Handel.', x: 1, y: 3, shape: 'circle', big: true, icon: 'lapislazuli', level: 10, r: [['lapislazuli', 6]] },
    { id: 'm_papier', t: 'Papier', d: 'Stelle 12 Papier aus Zuckerrohr her.', x: 3, y: 1, deps: ['d_level'], have: [['papier', 12]], r: [['leder', 4]] },
    { id: 'm_buch', t: 'Bücherwurm', d: 'Stelle 6 Bücherregale her.', x: 5, y: 1, deps: ['m_papier'], have: [['buecherregal', 6]], r: [['xp', 20]] },
    { id: 'd_tisch', t: 'Magie', d: 'Baue einen Verzauberungstisch.', x: 3, y: 3, deps: ['d_level'], have: [['verzauberungstisch', 1]], r: [['buch', 3]] },
    { id: 'm_lapis', t: 'Lapisvorrat', d: 'Besitze 32 Lapislazuli.', x: 3, y: 5, deps: ['d_level'], have: [['lapislazuli', 32]], r: [['xp', 30]] },
    { id: 'd_ench', t: 'Verzaubert', d: 'Verzaubere einen Gegenstand.', x: 5, y: 3, deps: ['d_tisch', 'm_buch'], shape: 'diamond', icon: 'verzaubertes_buch', flag: ['enchanted', 1], fl: 'Verzauberungen', r: [['xp', 60]] },
    { id: 'm_level20', t: 'Gelehrter', d: 'Erreiche Level 20.', x: 7, y: 5, deps: ['d_ench', 'm_lapis'], icon: 'lapislazuli', level: 20, r: [['lapislazuli', 16]] },
    { id: 'm_amboss', t: 'Schmiedekunst', d: 'Stelle einen Amboss her.', x: 7, y: 1, deps: ['d_ench'], have: [['amboss', 1]], r: [['@', 200]] },
    { id: 'm_buchz', t: 'Zauberbuch', d: 'Besitze ein verzaubertes Buch – ein Splitter des Weltensterns.', x: 7, y: 3, deps: ['d_ench'], have: [['verzaubertes_buch', 1]], r: [['xp', 40]] },
    { id: 'm_zehn', t: 'Zaubermeister', d: 'Verzaubere 10 Gegenstände.', x: 9, y: 2, deps: ['m_amboss', 'm_buchz'], icon: 'verzauberungstisch', flag: ['enchanted', 10], fl: 'Verzauberungen', r: [['diamant', 3]] },
    { id: 'd_ruestung', t: 'Gut geschützt', d: 'Besitze einen Diamantbrustpanzer.', x: 9, y: 4, deps: ['m_buchz', 'm_level20'], have: [['diamantbrustpanzer', 1]], r: [['@', 500]] },
    { id: 'm_voll', t: 'Unbesiegbar', d: 'Besitze die vollständige Diamantrüstung (auch angezogen zählt).', x: 11, y: 3, deps: ['m_zehn', 'd_ruestung'], shape: 'hex', big: true, icon: 'diamanthelm', have: [['diamanthelm', 1], ['diamantbrustpanzer', 1], ['diamanthose', 1], ['diamantstiefel', 1]], r: [['xp', 200], ['@', 1500]] }
  ], { section: 'Magie', icon: 'verzauberungstisch', theme: 'magie', storyTitle: 'Die alte Kunst', story: 'Lapislazuli, Bücher und Erfahrung – mehr braucht es nicht, um Werkzeug und Rüstung mit Kräften zu füllen. Die Magie ist einer der fünf Splitter.' });

  // ===================== Wirtschaft =====================
  Q.chapter('handel', 'Handel & Jobs', [
    { id: 'w_job', t: 'Angestellt', d: 'Nimm einen Job an (/jobs). Jobs zahlen Münzen fürs Abbauen, Fällen, Jagen, Bauen …', x: 1, y: 3, shape: 'circle', big: true, icon: 'eisenspitzhacke', val: ['Job angenommen', () => Object.keys(acct().jobs || {}).length, 1], r: [['@', 50]] },
    { id: 'w_100', t: 'Erstes Gehalt', d: 'Besitze 500 Münzen.', x: 3, y: 2, deps: ['w_job'], icon: 'goldbarren', val: ['Münzen', () => acct().money, 500], r: [['xp', 20]] },
    { id: 'w_lvl5', t: 'Befördert', d: 'Erreiche Jobstufe 5.', x: 3, y: 4, deps: ['w_job'], icon: 'goldbarren', val: ['Höchste Jobstufe', jobMax, 5], r: [['@', 300]] },
    { id: 'w_zwei', t: 'Nebenjob', d: 'Habe 2 Jobs gleichzeitig.', x: 5, y: 4, deps: ['w_lvl5'], icon: 'eisenaxt', val: ['Jobs', () => Object.keys(acct().jobs || {}).length, 2], r: [['@', 200]] },
    { id: 'w_shop', t: 'Einkaufsbummel', d: 'Öffne den Shop mit /shop.', x: 5, y: 2, deps: ['w_100'], icon: 'smaragd', flag: ['cmd_shop', 1], fl: 'Shop geöffnet', r: [['@', 50]] },
    { id: 'w_ah', t: 'Auktionshaus', d: 'Öffne das Auktionshaus mit /ah. Dort handelst du mit anderen Spielern.', x: 7, y: 2, deps: ['w_shop'], icon: 'truhe', flag: ['cmd_ah', 1], fl: 'Auktionshaus geöffnet', r: [['@', 50]] },
    { id: 'w_5000', t: 'Wohlhabend', d: 'Besitze 5.000 Münzen.', x: 7, y: 4, deps: ['w_zwei'], icon: 'goldblock', val: ['Münzen', () => acct().money, 5000], r: [['diamant', 2]] },
    { id: 'w_lvl15', t: 'Chefetage', d: 'Erreiche Jobstufe 15.', x: 9, y: 3, deps: ['w_5000', 'w_ah'], shape: 'diamond', icon: 'diamantspitzhacke', val: ['Höchste Jobstufe', jobMax, 15], r: [['@', 2000]] },
    { id: 'w_million', t: 'Magnat', d: 'Besitze 50.000 Münzen.', x: 11, y: 3, deps: ['w_lvl15'], shape: 'hex', big: true, icon: 'diamantblock', val: ['Münzen', () => acct().money, 50000], r: [['xp', 300]] }
  ], { section: 'Wirtschaft', icon: 'goldbarren', theme: 'feld', storyTitle: 'Münzen und Märkte', story: 'Wo Menschen leben, wird gehandelt. Jobs bringen Münzen, der Shop und das Auktionshaus verbinden dich mit allen Spielern auf dem Server.' });
  api.on('command', e => { if (['shop', 'ah'].includes(e.name)) Q.flag('cmd_' + e.name); });
  // ===================== Das End =====================
  Q.chapter('end', 'Das End', [
    { id: 'e_perle', t: 'Lange Schatten', d: 'Besiege Endermänner und sammle 4 Enderperlen. Schau ihnen nicht in die Augen – sonst greifen sie an!', x: 1, y: 3, shape: 'circle', big: true, deps: ['n_blaze'], have: [['enderperle', 4]], r: [['xp', 40]] },
    { id: 'e_auge', t: 'Das Enderauge', d: 'Stelle 2 Enderaugen her (Enderperle + Glimmstaub).', x: 3, y: 3, deps: ['e_perle'], have: [['enderauge', 2]], r: [['@', 200]] },
    { id: 'e_portal', t: 'Das dunkle Tor', d: 'Entzünde einen Obsidianrahmen (innen mind. 2×3) mit einem Enderauge.', x: 5, y: 2, deps: ['e_auge'], shape: 'hex', icon: 'enderauge', flag: ['end_portal', 1], r: [['xp', 50]] },
    { id: 'e_enter', t: 'Ins End', d: 'Betritt das End – Inseln über dem Nichts. Pass auf, wohin du trittst!', x: 7, y: 2, deps: ['e_portal'], shape: 'circle', icon: 'endstein', flag: ['dim_end', 1], r: [['@', 500]] },
    { id: 'e_stein', t: 'Endstein', d: 'Sammle 64 Endstein.', x: 9, y: 1, deps: ['e_enter'], have: [['endstein', 64]], r: [['xp', 40]] },
    { id: 'e_ziegel', t: 'Endsteinziegel', d: 'Stelle 32 Endsteinziegel her.', x: 11, y: 1, deps: ['e_stein'], have: [['endsteinziegel', 32]], r: [['@', 300]] },
    { id: 'e_jagd', t: 'Endermann-Jäger', d: 'Besiege 15 Endermänner.', x: 9, y: 3, deps: ['e_enter'], icon: 'enderperle', flag: ['kill_enderman', 15], fl: 'Endermänner besiegt', r: [['diamant', 3]] },
    { id: 'e_saeule', t: 'Gipfelstürmer', d: 'Klettere auf eine der Obsidiansäulen (höher als Y 60 im End).', x: 11, y: 3, deps: ['e_jagd'], icon: 'obsidian', val: ['Höhe im End', () => kind() === 'end' ? Math.floor(player.p.y) : 0, 60], r: [['xp', 80]] },
    { id: 'e_heim', t: 'Zurück vom Rand', d: 'Kehre durch ein Endportal zurück in die Oberwelt.', x: 13, y: 2, deps: ['e_ziegel', 'e_saeule'], shape: 'hex', big: true, icon: 'bett', flag: ['end_back', 1], r: [['@', 2000], ['xp', 150]] }
  ], { section: 'Abenteuer', icon: 'enderauge', theme: 'leere', storyTitle: 'Am Ende der Welt', story: 'Hinter einem Tor aus Obsidian, entzündet von einem Enderauge, schweben bleiche Inseln über dem Nichts. Lange schwarze Gestalten wandern dort – und hassen es, angestarrt zu werden.' });

  // ===================== Technik =====================
  const RS = k => has(k);
  Q.chapter('technik', 'Redstone & Strom', [
    { id: 't_staub', t: 'Roter Staub', d: 'Baue Redstone-Erz tief unter der Erde ab (oder siebe Kies) und sammle 32 Redstone.', x: 1, y: 2, shape: 'circle', big: true, have: [['redstone', 32]], r: [['xp', 20]] },
    { id: 't_hebel', t: 'An / Aus', d: 'Stelle einen Hebel und eine Redstone-Lampe her. Verbinde sie mit Redstone und leg den Hebel um.', x: 3, y: 1, deps: ['t_staub'], icon: 'redstonelampe', have: [['hebel', 1], ['redstonelampe', 1]], r: [['redstone', 16]] },
    { id: 't_fackel', t: 'Umkehrung', d: 'Stelle 4 Redstone-Fackeln her. Eine Fackel auf einem versorgten Block geht aus – ein Inverter!', x: 3, y: 3, deps: ['t_staub'], have: [['redstonefackel', 4]], r: [['@', 80]] },
    { id: 't_verst', t: 'Verstärker', d: 'Stelle 2 Verstärker her. Sie frischen das Signal auf 15 auf und verzögern es (Rechtsklick).', x: 5, y: 2, deps: ['t_hebel', 't_fackel'], have: [['verstaerker', 2]], r: [['xp', 30]] },
    { id: 't_kolben', t: 'Kolbenkraft', d: 'Stelle einen Kolben und einen klebrigen Kolben her.', x: 7, y: 1, deps: ['t_verst'], icon: 'kolben', have: [['kolben', 1], ['klebriger_kolben', 1]], r: [['@', 200]] },
    { id: 't_noten', t: 'Musik', d: 'Stelle 4 Notenblöcke her (Rechtsklick ändert den Ton).', x: 7, y: 3, deps: ['t_verst'], have: [['notenblock', 4]], r: [['xp', 30]] },
    { id: 't_block', t: 'Dauerstrom', d: 'Stelle einen Redstone-Block her.', x: 9, y: 2, deps: ['t_kolben', 't_noten'], shape: 'diamond', have: [['redstoneblock', 1]], r: [['@', 300]] },
    { id: 't_kupfer', t: 'Kupfer', d: 'Schmelze 16 Kupferbarren.', x: 1, y: 6, shape: 'circle', big: true, have: [['kupferbarren', 16]], r: [['xp', 20]] },
    { id: 't_kabel', t: 'Verkabelt', d: 'Stelle 32 Kupferkabel her.', x: 3, y: 6, deps: ['t_kupfer'], have: [['kupferkabel', 32]], r: [['@', 80]] },
    { id: 't_solar', t: 'Sonnenkraft', d: 'Stelle ein Solarpanel her – es liefert tagsüber unter freiem Himmel Strom.', x: 5, y: 5, deps: ['t_kabel'], have: [['solarpanel', 1]], r: [['xp', 30]] },
    { id: 't_gen', t: 'Generator', d: 'Stelle einen Kohlegenerator her – Rechtsklick mit Kohle oder Holz füllt ihn auf.', x: 5, y: 7, deps: ['t_kabel'], have: [['kohlegenerator', 1]], r: [['kohle', 16]] },
    { id: 't_licht', t: 'Licht an!', d: 'Stelle einen Lichtschalter und eine Deckenlampe her: Stromquelle → Kabel → Schalter → Kabel → Lampe.', x: 7, y: 6, deps: ['t_solar', 't_gen'], icon: 'deckenlampe', have: [['lichtschalter', 1], ['deckenlampe', 1]], r: [['@', 150]] },
    { id: 't_bat', t: 'Für die Nacht', d: 'Stelle eine Batterie her – sie speichert Strom vom Tag für die Nacht.', x: 9, y: 6, deps: ['t_licht'], shape: 'diamond', have: [['batterie', 1]], r: [['xp', 60]] },
    { id: 't_haus', t: 'Smart Home', d: 'Besitze 8 Lampen (Decken-, Stehlampen oder Leuchtpaneele) und 4 Lichtschalter.', x: 11, y: 4, deps: ['t_block', 't_bat'], shape: 'hex', big: true, icon: 'stehlampe', val: ['Lampen', () => ['deckenlampe', 'stehlampe', 'leuchtpaneel'].reduce((a, k) => a + player.inv.reduce((b, s) => b + (s && s.id === ITKEY[k] ? s.n : 0), 0), 0), 8], have: [['lichtschalter', 4]], r: [['@', 1500], ['xp', 120]] }
  ].filter(q => (q.have || []).every(([k]) => RS(k))), { section: 'Technik', icon: 'redstone', theme: 'magie', storyTitle: 'Funken und Signale', story: 'Roter Staub trägt Signale, Kupfer trägt Strom. Mit Hebeln, Fackeln, Kolben und Lampen baust du Türen, die sich von selbst öffnen, und Häuser, in denen das Licht per Schalter angeht.',
    frames: [{ x: 1, y: 1, w: 9, h: 3, t: 'Redstone' }, { x: 1, y: 5, w: 9, h: 3, t: 'Strom' }] });

  // ===================== Bauen: weitere Quests =====================
  Q.chapter('bau', 'Baumeister', [
    { id: 'u_treppe', t: 'Treppauf', d: 'Stelle 16 Treppen her (beliebiges Material).', x: 13, y: 1, deps: ['u_tausend'], icon: 'eichetreppe', val: ['Treppen', () => player.inv.reduce((a, s) => a + (s && s.id >= 1000 && s.id <= 1008 ? s.n : 0), 0), 16], r: [['@', 100]] },
    { id: 'u_stufe', t: 'Halbe Sachen', d: 'Stelle 24 Stufen her.', x: 13, y: 3, deps: ['u_tausend'], icon: 'steinstufe', val: ['Stufen', () => player.inv.reduce((a, s) => a + (s && s.id >= 1010 && s.id <= 1018 ? s.n : 0), 0), 24], r: [['@', 100]] },
    { id: 'u_zaun', t: 'Eingezäunt', d: 'Besitze 32 Zäune und ein Zauntor.', x: 13, y: 5, deps: ['u_tausend'], icon: 'eichenzaun', have: [['eichenzaun', 32], ['eichenzauntor', 1]], r: [['xp', 30]] },
    { id: 'u_farbe', t: 'Farbenfroh', d: 'Besitze 8 verschiedene Farbstoffe.', x: 15, y: 2, deps: ['u_treppe', 'u_stufe'], icon: 'rot_farbstoff', val: ['Farbstoffe', () => new Set(player.inv.filter(s => s && s.id >= 370 && s.id <= 384).map(s => s.id)).size, 8], r: [['wolle', 16]] },
    { id: 'u_bunt', t: 'Regenbogen', d: 'Besitze farbige Wolle in 6 verschiedenen Farben.', x: 17, y: 3, deps: ['u_farbe', 'u_zaun'], shape: 'hex', big: true, icon: 'rote_wolle', val: ['Wollfarben', () => new Set(player.inv.filter(s => s && s.id >= 1021 && s.id <= 1035).map(s => s.id)).size, 6], r: [['@', 800], ['xp', 80]] }
  ].filter(q => (q.have || [['eichetreppe']]).every(([k]) => has(k))));

  // Erzgenerator (Skyblock)
  Q.chapter('handel', 'Handel & Jobs', [
    { id: 'w_gen', t: 'Generator-Upgrade', d: 'Nur Skyblock: Bringe deinen Erzgenerator auf Stufe 4 (/is).', x: 9, y: 5, deps: ['w_5000'], icon: 'erzgenerator', val: ['Generatorstufe', () => acct().gen || 1, 4], r: [['@', 1000]] }
  ]);
});
