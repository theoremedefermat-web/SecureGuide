// Specs (short3.js) des Shorts 023 à 027 (Radar n°7 et n°8), version gratuite : voix Hortense, images reprises des Shorts précédents.
// Intro en phrase 1, réflexe en phrase 6, outro en phrase 7 (différente à chaque Short).
// Usage : node social/outils/specs7.js social/shorts
const fs = require('fs'); const path = require('path');
const dir = process.argv[2];
const subsOf = n => JSON.parse(fs.readFileSync(path.join(dir, n, 'subs.json'), 'utf8'));
const KIT = { kicker: 'GUIDE ANTI-ARNAQUE · GRATUIT', title: 'Le kit <em>anti-arnaques</em> 2026', url: 'www.secureguide.fr/kit' };
const bare = w => w.toLowerCase().replace(/[.,;:?!«»"]/g, '');

function build(o) {
  const subs = subsOf(o.dir);
  const P = (n, k) => subs[n - 1][k][0];               // début du morceau k de la phrase n
  const keys = new Set(o.hi.map(bare));                // mots à surligner dans les sous-titres
  const sentences = subs.map((ss, i) => ({ wav: `t${i + 1}.wav`, gap: i === 0 ? 0.45 : i === 5 ? 0.6 : 0.35,
    subs: ss.map(([a, b, t]) => [a, b, t, t.split(' ').filter(w => keys.has(bare(w)))]) }));
  o.imgs.forEach((f, i) => fs.copyFileSync(path.join(dir, f), path.join(dir, o.dir, `img${i + 1}.jpg`)));
  const last = P(7, subs[6].length - 1) - 0.05;        // l'encart final arrive avec la dernière partie de l'outro
  const scenes = [
    { type: 'img', src: o.intro.img, crop: [0.5, 0.5, 1.35], move: 'in', s: 1, o: 0, es: 2, eo: 0, tint: 'red' },
    { type: 'tag', text: o.intro.text, sub: o.intro.sub, s: 1, o: 0.05, es: 2, eo: 0 },
    ...o.scenes(P),
    { type: 'rules', kicker: 'LE RÉFLEXE', big: o.rules.big, bigSize: o.rules.size, bigAt: P(6, 1) - 0.1,
      items: o.rules.items.map(([ic, tx], j) => [ic, tx, j < 2 ? P(6, j + 1) + 0.1 : P(6, 2) + 1.4]), s: 6, o: 0, es: 7, eo: last }];
  const fx = [
    { s: 1, o: 0, sfx: 'boom', flash: '#fff' }, { s: 1, o: 0.05, sfx: 'glitch', glitch: 0.4, shake: [0.35, 16] },
    ...[2, 3, 4, 5].map(s => ({ s, o: -0.05, sfx: 'whoosh', flash: '#fff' })),
    ...o.fx(P),
    { s: 6, o: -1.5, sfx: 'riser' }, { s: 6, o: -0.05, sfx: 'whoosh', flash: '#fff' },
    { s: 6, o: P(6, 1) - 0.1, sfx: 'impact', shake: [0.45, 20] }, { s: 6, o: P(6, 1) + 0.1, sfx: 'pop' }, { s: 6, o: P(6, 2) + 0.1, sfx: 'pop' },
    { s: 7, o: last - 0.05, sfx: 'whoosh', flash: '#fff' }];
  return { out: o.out, dir: o.dir, label: 'ALERTE ARNAQUE', speed: 1.04, sentences, images: [], scenes, fx,
    quiet: o.quiet || [], cta: { ...KIT, sub: o.ctaSub, offset: last, sentence: 7 } };
}

const S = require("./specs7-shorts.js")(build);

for (const s of S) fs.writeFileSync(path.join(dir, s.out + ".spec.json"), JSON.stringify(s, null, 1));
console.log(S.map(s => s.out).join('\n'));
