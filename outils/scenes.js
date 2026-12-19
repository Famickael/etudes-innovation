/* Prépare data/scenes-innovation.json : les cinq dessins du haut de la page Découverte,
   chaque forme ramenée à des contours de K points pour pouvoir se déformer de l'un à l'autre.
   Usage : node outils/scenes.js (demande Playwright). */
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const R = path.join(__dirname, '..'), K = 40;
const SCENES = [['identifier', 'Identifier', 'une opportunité'], ['concevoir', 'Concevoir', 'un concept'], ['valider', 'Valider', 'auprès des bénéficiaires'], ['developper', 'Développer', 'la solution'], ['deployer', 'Déployer', 'et diffuser']];
(async () => {
  const b = await chromium.launch(), p = await b.newPage(), out = [];
  for (const [id, mot, suite] of SCENES) {
    const svg = fs.readFileSync(path.join(R, 'assets/illustrations/etape-' + id + '.svg'), 'utf8');
    await p.setContent('<body>' + svg + '</body>');
    const formes = await p.evaluate((K) => {
      const res = [];
      document.querySelectorAll('svg path').forEach(el => {
        const fill = el.getAttribute('fill'); if (!fill || fill === 'none') return;
        const subs = el.getAttribute('d').split(/(?=M)/).filter(s => s.trim());
        const contours = subs.map(d => {
          const t = document.createElementNS('http://www.w3.org/2000/svg', 'path'); t.setAttribute('d', d);
          const L = t.getTotalLength(); let pts = [];
          for (let i = 0; i < K; i++) { const q = t.getPointAtLength(L * i / K); pts.push([q.x, q.y]); }
          let aire = 0; for (let i = 0; i < K; i++) { const a = pts[i], c = pts[(i + 1) % K]; aire += a[0] * c[1] - c[0] * a[1]; }
          if (aire < 0) pts.reverse();                       /* même sens de parcours partout */
          let dep = 0; pts.forEach((q, i) => { if (q[1] - q[0] < pts[dep][1] - pts[dep][0]) dep = i; });   /* départ : le point le plus en haut à droite */
          pts = pts.slice(dep).concat(pts.slice(0, dep));
          return { aire: Math.abs(aire) / 2, pts: pts.map(q => [Math.round(q[0]), Math.round(q[1])]) };
        }).sort((a, c) => c.aire - a.aire);
        res.push({ c: fill.toLowerCase() === 'white' ? '#ffffff' : fill.toLowerCase(), s: contours.map(c => c.pts.flat()) });
      });
      return res;
    }, K);
    out.push({ id, mot, suite, formes });
  }
  await b.close();
  fs.writeFileSync(path.join(R, 'data/scenes-innovation.json'), JSON.stringify({ note: 'Produit par outils/scenes.js depuis assets/illustrations/etape-*.svg.', points: K, scenes: out }));
  console.log(out.map(s => s.id + ':' + s.formes.length + ' formes, ' + Math.max(...s.formes.map(f => f.s.length)) + ' contours au plus').join('\n'));
})();
