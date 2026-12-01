import { renderFilm, buildEvents, texts, setCues, DUR } from './film.js';
const g = document.getElementById('c').getContext('2d');
await Promise.all(['700 40px Fredoka', '600 40px Fredoka'].map(f => document.fonts.load(f)));
const tl = await (await fetch('vo/timeline.json')).json();
setCues(tl.cues.map(c => ({ t0: c.t0, t1: c.t1, text: c.zh })));
window.DUR = DUR; window.EV = buildEvents(); window.TEXTS = texts;
window.render = t => renderFilm(g, t);
window.READY = true;
