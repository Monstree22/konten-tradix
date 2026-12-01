import { renderFilm, buildEvents, texts, DUR } from './film.js';
const g = document.getElementById('c').getContext('2d');
await Promise.all(['800 40px "Barlow Condensed"', '600 40px "Barlow Condensed"', 'italic 600 40px "Barlow Condensed"', '500 40px "IBM Plex Mono"'].map(f => document.fonts.load(f)));
window.DUR = DUR; window.EV = buildEvents(); window.TEXTS = texts;
window.render = t => renderFilm(g, t);
window.READY = true;
