// Short « éducatif » (format 2026-12) : rythme posé, une idée par écran, voix humaine enregistrée,
// sous-titres mot à mot, éléments qui apparaissent quand la voix les nomme, musique douce discrète.
// Usage : node social/short-edu.js social/edu/XXX.json [--preview]
//   Le JSON liste les scènes (texte dit + visuel). "audio" = fichier voix à côté du JSON.
//   Laisser ~1 s de silence entre deux paragraphes : les silences servent à caler les scènes.
//   Sans fichier audio (ou --preview), la vidéo est muette avec des durées estimées.
const fs = require('fs'); const path = require('path'); const os = require('os'); const { execFileSync } = require('child_process');
let chromium; try { ({ chromium } = require('playwright')); } catch { ({ chromium } = require('playwright-core')); }
const dir = __dirname;
const FF = fs.readFileSync(path.join(dir, 'fonts.html'), 'utf8');
const mark = fs.readFileSync(path.join(dir, '../src/brand/mark.svg'), 'utf8');
const file = process.argv[2]; const base = path.dirname(file); const S = JSON.parse(fs.readFileSync(file, 'utf8'));
const preview = process.argv.includes('--preview');
const out = file.replace(/\.json$/, preview ? '.apercu.mp4' : '.mp4');
const FPS = 30, W = 1080, H = 1920;
const probe = f => parseFloat(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).toString());
const ff = args => execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...args], { stdio: 'inherit' });
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'sgedu-'));
const audioIn = S.audio && path.join(base, S.audio);
const hasAudio = !preview && audioIn && fs.existsSync(audioIn);

// ---------- Timing des scènes ----------
const N = S.scenes.length;
let bounds; // [début, fin] de parole de chaque scène
if (hasAudio) {
  const voice = path.join(tmp, 'voice.wav');
  // Voix nettoyée : coupe-bas, débruitage léger, présence, compression douce.
  ff(['-i', audioIn, '-af', 'highpass=f=80,afftdn=nf=-25,equalizer=f=3000:t=q:w=1.2:g=2.5,acompressor=threshold=-22dB:ratio=2.5:attack=8:release=120,loudnorm=I=-16:TP=-1.5',
    '-ar', '44100', '-ac', '2', voice]);
  const log = require('child_process').spawnSync('ffmpeg', ['-i', voice, '-af', 'silencedetect=noise=-38dB:d=0.55', '-f', 'null', '-']).stderr.toString();
  const st = [...log.matchAll(/silence_start: ([\d.]+)/g)].map(m => +m[1]);
  const en = [...log.matchAll(/silence_end: ([\d.]+)/g)].map(m => +m[1]);
  const total = probe(voice);
  let sil = st.map((s, i) => [s, en[i] ?? total]).filter(([a, b]) => a > 0.3 && b < total - 0.2);
  // Garde les N-1 silences les plus longs comme frontières de paragraphes.
  sil = sil.sort((x, y) => (y[1] - y[0]) - (x[1] - x[0])).slice(0, N - 1).sort((x, y) => x[0] - y[0]);
  const head = (st[0] !== undefined && st[0] < 0.05) ? en[0] : 0;
  const tail = (st.length && (en[st.length - 1] ?? total) >= total - 0.05) ? st[st.length - 1] : total;
  if (Array.isArray(S.bounds) && S.bounds.length === N) { // bornes connues (voix générée scène par scène)
    bounds = S.bounds;
  } else if (sil.length === N - 1) {
    bounds = S.scenes.map((_, i) => [i ? sil[i - 1][1] : head, i < N - 1 ? sil[i][0] : tail]);
  } else { // repli : au prorata des caractères
    console.warn(`! ${sil.length} silences trouvés pour ${N - 1} attendus : découpage au prorata du texte.`);
    const c = S.scenes.map(s => s.text.length), sum = c.reduce((a, b) => a + b); let t = head;
    bounds = c.map(n => { const d = (tail - head) * n / sum; const b = [t, t + d]; t += d; return b; });
  }
  S._voice = voice; S._dur = total + 1.2;
} else {
  let t = 0.4; bounds = S.scenes.map(s => { const d = s.text.length / 15.5; const b = [t, t + d]; t += d + 0.7; return b; });
  S._dur = bounds[N - 1][1] + 1.2;
}
// Mots horodatés (au prorata des caractères dans chaque scène) pour les sous-titres et les apparitions.
S.scenes.forEach((s, i) => {
  const [a, b] = bounds[i]; const words = s.text.split(/\s+/).filter(Boolean);
  const w = words.map(x => x.length + 1.5), sum = w.reduce((p, q) => p + q); let t = a;
  s.words = words.map((x, j) => { const d = (b - a) * w[j] / sum; const o = { w: x, t0: t, t1: t + d }; t += d; return o; });
  s.t0 = a; s.t1 = b;
  (s.items || []).forEach(it => {
    const k = s.words.find(o => o.w.toLowerCase().replace(/[^\p{L}\d]/gu, '').startsWith(it.at.toLowerCase().replace(/[^\p{L}\d]/gu, '')));
    it.when = k ? k.t0 : a;
  });
});
// Chaque scène reste affichée jusqu'au début de la suivante.
S.scenes.forEach((s, i) => { s.show0 = i ? S.scenes[i - 1].hide : 0; s.hide = i < N - 1 ? (s.t1 + S.scenes[i + 1].t0) / 2 : S._dur; });

// ---------- Rendu image ----------
const html = `<!doctype html><html><head><meta charset="utf-8">${FF}<style>
*{box-sizing:border-box;margin:0;padding:0}
body{width:${W}px;height:${H}px;overflow:hidden;font-family:Archivo,Inter,sans-serif;color:#0f1b2d;
 background:radial-gradient(1200px 900px at 80% 0%,#e6eefb 0%,transparent 60%),radial-gradient(900px 900px at 0% 100%,#fdf1e3 0%,transparent 60%),#f7f8fb}
#top{position:absolute;top:110px;left:80px;right:80px;display:flex;align-items:center;gap:22px}
#top svg{width:78px;height:78px}
#brand{font-size:40px;font-weight:800;letter-spacing:-.5px}#brand small{display:block;font-size:27px;font-weight:500;color:#5a6678;letter-spacing:0}
#bar{position:absolute;top:60px;left:80px;right:80px;height:8px;border-radius:8px;background:#dfe4ec;overflow:hidden}
#bar i{display:block;height:100%;width:0;background:#1f5fd6;border-radius:8px}
.sc{position:absolute;left:80px;right:80px;top:330px;bottom:560px;display:flex;flex-direction:column;justify-content:center;opacity:0}
.chip{align-self:flex-start;font-size:32px;font-weight:700;color:#1f5fd6;background:#e3ecfd;padding:12px 26px;border-radius:40px;margin-bottom:40px;text-transform:uppercase;letter-spacing:1.5px}
h1{font-size:86px;line-height:1.08;font-weight:800;letter-spacing:-1.5px}
.big{font-size:104px;line-height:1.05;font-weight:800;letter-spacing:-2px;color:#0f1b2d}
.sub{font-size:52px;line-height:1.25;color:#3d4a5c;margin-top:36px;font-weight:500}
.items{margin-top:56px;display:flex;flex-direction:column;gap:26px}
.it{display:flex;align-items:center;gap:30px;background:#fff;border-radius:28px;padding:30px 36px;font-size:50px;font-weight:600;box-shadow:0 10px 30px rgba(15,27,45,.08);opacity:0}
.it b{flex:none;width:76px;height:76px;border-radius:50%;display:grid;place-items:center;font-size:44px;color:#fff}
.bad b{background:#d64545}.ok b{background:#1e9e62}.num b{background:#1f5fd6}
.ico{width:220px;height:220px;border-radius:50px;background:#fff;box-shadow:0 14px 40px rgba(15,27,45,.1);display:grid;place-items:center;margin-bottom:50px}
.ico svg{width:130px;height:130px}
#cap{position:absolute;left:70px;right:70px;bottom:250px;text-align:center;font-size:58px;line-height:1.3;font-weight:700;color:#0f1b2d}
#cap span{opacity:.28;transition:none}#cap span.on{opacity:1}#cap span.now{color:#1f5fd6;opacity:1}
#src{position:absolute;bottom:120px;left:0;right:0;text-align:center;font-size:28px;color:#7a8596}
</style></head><body>
<div id="bar"><i></i></div><div id="top">${mark}<div id="brand">SecureGuide<small>Le Radar des arnaques</small></div></div>
<div id="scenes"></div><div id="cap"></div><div id="src"></div>
<script>
const S = ${JSON.stringify(S)};
const ICON = {
 mail:'<svg viewBox="0 0 24 24" fill="none" stroke="#1f5fd6" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>',
 card:'<svg viewBox="0 0 24 24" fill="none" stroke="#1f5fd6" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="5" width="19" height="14" rx="2"/><path d="M2.5 10h19M6 15h4"/></svg>'};
const mk = {bad:'✕', ok:'✓'};
const root = document.getElementById('scenes');
S.scenes.forEach((s,i)=>{ const d=document.createElement('div'); d.className='sc'; d.id='s'+i;
 d.innerHTML = '<div class="chip">'+s.label+'</div>' + (s.icon?'<div class="ico">'+ICON[s.icon]+'</div>':'') +
  (s.title?'<h1>'+s.title+'</h1>':'') + (s.big?'<div class="big">'+s.big+'</div>':'') + (s.sub?'<div class="sub">'+s.sub+'</div>':'') +
  (s.items?'<div class="items">'+s.items.map((it,j)=>'<div class="it '+it.k+'"><b>'+(it.k==='num'?j+1:mk[it.k])+'</b>'+it.t+'</div>').join('')+'</div>':'');
 root.appendChild(d); });
const ease = x => x<=0?0:x>=1?1:1-Math.pow(1-x,3);
let capScene=-1, capLine=-1;
window.setT = t => {
 document.querySelector('#bar i').style.width = (100*Math.min(1,t/S._dur))+'%';
 S.scenes.forEach((s,i)=>{ const el=document.getElementById('s'+i);
  const a = ease((t-s.show0)/0.45) * (i===S.scenes.length-1?1:1-ease((t-s.hide+0.3)/0.3));
  el.style.opacity=a; el.style.transform='translateY('+((1-ease((t-s.show0)/0.45))*40 - ease((t-s.hide+0.3)/0.3)*30)+'px)';
  (s.items||[]).forEach((it,j)=>{ const e=el.querySelectorAll('.it')[j]; const p=ease((t-it.when+0.1)/0.4); e.style.opacity=p; e.style.transform='translateX('+((1-p)*60)+'px)'; });
  const sub=el.querySelector('.sub'); if(sub && (s.title||s.big) && s.words){ /* sous-titre visuel : apparaît à mi-scène pour les écrans "à retenir" */
   const k = s.big ? s.words[Math.floor(s.words.length*0.55)].t0 : s.t0+0.6; const p=ease((t-k)/0.4); sub.style.opacity=p; }
 });
 // Sous-titres : lignes de ~5 mots de la scène en cours, mot courant surligné.
 let cur = S.scenes.findIndex(s=>t>=s.t0-0.05 && t<=s.t1+0.25);
 const cap=document.getElementById('cap');
 if(cur<0){ cap.innerHTML=''; capScene=-1; return; }
 const s=S.scenes[cur]; const lines=[]; let L=[];
 s.words.forEach((w,j)=>{ L.push(j); if(L.length>=5 || /[.?!:,…]$/.test(w.w) && L.length>=3){ lines.push(L); L=[]; } }); if(L.length) lines.push(L);
 let li = lines.findIndex(l=>t < s.words[l[l.length-1]].t1); if(li<0) li=lines.length-1;
 if(capScene!==cur || capLine!==li){ cap.innerHTML = lines[li].map(j=>'<span data-j="'+j+'">'+s.words[j].w+'</span>').join(' '); capScene=cur; capLine=li; }
 cap.querySelectorAll('span').forEach(sp=>{ const w=s.words[+sp.dataset.j]; sp.className = t>=w.t1?'on':(t>=w.t0?'now':''); });
 document.getElementById('src').textContent = S.source||'';
};
</script></body></html>`;
fs.writeFileSync(path.join(tmp, 'page.html'), html);

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
  await page.goto('file://' + path.join(tmp, 'page.html')); await page.evaluate(() => document.fonts.ready);
  const frames = Math.ceil(S._dur * FPS); const fdir = path.join(tmp, 'f'); fs.mkdirSync(fdir);
  for (let f = 0; f < frames; f++) {
    await page.evaluate(t => window.setT(t), f / FPS);
    await page.screenshot({ path: path.join(fdir, String(f).padStart(5, '0') + '.jpg'), type: 'jpeg', quality: 90 });
    if (f % 150 === 0) process.stdout.write(`\r${f}/${frames}`);
  }
  await browser.close(); console.log();
  const vid = path.join(tmp, 'v.mp4');
  ff(['-framerate', String(FPS), '-i', path.join(fdir, '%05d.jpg'), '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '20', '-preset', 'medium', vid]);
  // Musique douce : nappe de deux accords lents, très en retrait sous la voix.
  const d = S._dur.toFixed(2);
  const pad = `0.06*(sin(2*PI*220*t)+0.7*sin(2*PI*277.18*t)+0.6*sin(2*PI*329.63*t))*(0.5+0.5*sin(2*PI*t/8))+0.06*(sin(2*PI*196*t)+0.7*sin(2*PI*246.94*t)+0.6*sin(2*PI*293.66*t))*(0.5-0.5*sin(2*PI*t/8))`;
  const music = path.join(tmp, 'm.wav');
  ff(['-f', 'lavfi', '-i', `aevalsrc='${pad}':d=${d}:s=44100`, '-af', `lowpass=f=1800,aecho=0.8:0.7:400:0.3,afade=t=in:d=1.5,afade=t=out:st=${(S._dur - 1.5).toFixed(2)}:d=1.5`, '-ac', '2', music]);
  if (hasAudio) {
    ff(['-i', vid, '-i', S._voice, '-i', music, '-filter_complex', '[2]volume=0.5[m];[1]adelay=0|0[v];[v][m]amix=inputs=2:normalize=0,alimiter=limit=0.95[a]',
      '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', out]);
  } else {
    ff(['-i', vid, '-i', music, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-shortest', out]);
  }
  console.log('→', out, S._dur.toFixed(1) + ' s');
})();
