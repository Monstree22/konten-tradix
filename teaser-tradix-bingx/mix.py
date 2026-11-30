"""mix.py — original score (synthesised: marimba, vibraphone, glockenspiel, sine pulse, pad) + procedural foley + the user's VO.
Reads events.json (window.EV) so every sound sits on its frame. Writes out/mix.wav (48 kHz stereo)."""
import json, os, subprocess, sys
import numpy as np, soundfile as sf

HERE = os.path.dirname(os.path.abspath(__file__))
LIB = os.environ.get('LIB', '/root/lemo-opuscar')
sys.path.insert(0, os.path.join(LIB, 'core', 'audio'))
import sfx
from sfx import SR, t_, env_exp, lp, hp, bp, noise, norm, add

ev = json.load(open(os.path.join(HERE, 'events.json')))
DUR, EV = ev['dur'], ev['ev']
N = int(DUR * SR)
VO_AT, FREEZE, SIAP, CARD, OFF1 = 0.5, 5.25, 5.48, 8.5, 13.9
mf = lambda m: 440 * 2 ** ((m - 69) / 12)

# ── instruments ──
def marimba(m, v=1.0, d=0.9):
    f = mf(m); tt = t_(d)
    x = np.sin(2 * np.pi * f * tt) * env_exp(d, .32) + .35 * np.sin(2 * np.pi * f * 3.93 * tt) * env_exp(d, .05) + .12 * np.sin(2 * np.pi * f * 9.2 * tt) * env_exp(d, .015)
    x[:96] *= np.linspace(0, 1, 96); return x * v
def vib(m, v=1.0, d=3.5):
    f = mf(m); tt = t_(d)
    x = (np.sin(2 * np.pi * f * tt) + .25 * np.sin(2 * np.pi * f * 4 * tt) * env_exp(d, .3)) * env_exp(d, 1.3) * (1 + .18 * np.sin(2 * np.pi * 5.5 * tt))
    x[:96] *= np.linspace(0, 1, 96); return x * v
def glock(m, v=1.0, d=1.4):
    f = mf(m); tt = t_(d)
    return (np.sin(2 * np.pi * f * tt) * env_exp(d, .5) + .4 * np.sin(2 * np.pi * f * 2.76 * tt) * env_exp(d, .12)) * v
def pulse(v=1.0, m=38):
    d = .32; tt = t_(d); f = mf(m)
    return np.sin(2 * np.pi * f * tt + 2 * np.sin(2 * np.pi * f * 2 * tt) * env_exp(d, .03)) * env_exp(d, .09) * v
def pad(ms, d, v=1.0, att=.8):
    tt = t_(d); x = np.zeros_like(tt)
    for m in ms:
        for dt in (-6, 6):
            f = mf(m) * 2 ** (dt / 1200); x += np.sin(2 * np.pi * f * tt) + .25 * np.sin(2 * np.pi * 2 * f * tt)
    e = np.minimum(1, tt / att) * np.minimum(1, (d - tt) / .6)
    return lp(x, 1800) * e * v / len(ms)

music = np.zeros((N, 2)); fol = np.zeros((N, 2))
B = .5
# bar 1–3 (0 → freeze): additive process on D (D4=62, A4=69, F#5=78, E5=76)
for k in range(1, int(FREEZE / B)):
    t = k * B
    add(music, pulse(.55), t, .9)
    add(music, marimba(62, .55), t, .8, -.15)
    if t >= 2.0: add(music, marimba(69, .45), t + .25, .7, .25)
    if t >= 3.75: add(music, marimba(78, .35), t + .125, .6, .4); add(music, marimba(76, .3), t + .375, .5, -.35)
add(music, vib(74, .5, 2.0), 4.25, .8)   # grid lands
add(music, vib(66, .4, 2.0), 4.25, .6)
for t, m in zip([4.625, 4.875, 5.125], [81, 83, 86]): add(music, glock(m, .45), t, .7, (m - 83) / 6)
# after the freeze: pad under the voice, thin marimba
add(music, pad([50, 57, 64, 66], CARD - 5.98 + .5, .35), 5.98, .9)
for t in np.arange(6.0, CARD, 1.0): add(music, marimba(62, .35), t, .6, -.1)
add(music, pulse(.6), 7.0, 1.0)
# end card: one chord everything lands on
for m, p in [(50, 0), (62, -.2), (66, .2), (69, -.1), (76, .3), (81, -.3)]: add(music, vib(m, .5, 4.2), CARD, .55, p)
add(music, pad([50, 57, 62, 66, 69], OFF1 - CARD, .3, att=.05), CARD, .8)

# ── foley ──
def shimmer(d):
    n = bp(noise(d), 5000, 11000); tt = t_(d)
    return norm(n * np.sin(np.pi * tt / d) ** 2) * .5
def glass(m, v=1.0):
    d = .25; tt = t_(d); f = mf(m)
    return (np.sin(2 * np.pi * f * tt) * env_exp(d, .06) + .3 * np.sin(2 * np.pi * f * 2.4 * tt) * env_exp(d, .02)) * v
def press():
    d = .5; tt = t_(d); f = 220 * (1 - .45 * np.minimum(1, tt / .25))
    x = .7 * np.sin(2 * np.pi * np.cumsum(f) / SR) * env_exp(d, .12)
    th = sfx.thump(.9, 90); x[:len(th)] += .8 * th[:len(x)]
    return x
def crtoff():
    d = .3; tt = t_(d); f = 2400 * (1 - .9 * tt / d)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env_exp(d, .08) * .5
PENTA = [74, 76, 78, 81, 83, 86, 88]
for e in EV:
    t, ty, v = e['t'], e['type'], e.get('v', 1.0)
    if ty == 'tick': add(fol, sfx.click(1.4, .45 * v), t, .8)
    elif ty == 'grain': add(fol, sfx.click(2.2, .15), t, .5, (np.sin(t * 40)) * .4)
    elif ty == 'lock': add(fol, sfx.click(1.1, .55), t, .9); add(fol, glass(PENTA[e['i'] * 2 % 7], .35), t, .7)
    elif ty == 'whoosh': add(fol, sfx.whoosh(.35, .5 * v), t, .8)
    elif ty == 'shimmer': add(fol, shimmer(e.get('d', 1.0)), t, .6)
    elif ty == 'break': add(fol, sfx.whoosh(.25, .4), t, .7)
    elif ty == 'land': add(fol, glass(PENTA[e['i'] % 7], .28), t, .8, e.get('pan', 0) * .7)
    elif ty == 'pop': add(fol, sfx.pop(.4), t, .7)
    elif ty == 'retract': add(fol, sfx.click(.8, .4), t, .8)
    elif ty == 'press': add(fol, press(), t, 1.0)
    elif ty == 'crtoff': add(fol, crtoff(), t, .8)

# ── voice (the user's ElevenLabs recording, used as is) ──
wav = os.path.join(HERE, 'out', 'vo.wav'); os.makedirs(os.path.dirname(wav), exist_ok=True)
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', os.path.join(HERE, 'audio', 'vo.mp3'), '-ac', '1', '-ar', str(SR), wav], check=True)
vo, _ = sf.read(wav); vo = sfx.compress(norm(vo, .9), thr=.3, ratio=3)
voice = np.zeros((N, 2)); add(voice, vo, VO_AT, 1.0)

# ducking: music −8 dB, foley −4 dB under the voice
from scipy.ndimage import uniform_filter1d, maximum_filter1d
venv = maximum_filter1d(np.abs(voice[:, 0]), int(.05 * SR)); venv = uniform_filter1d((venv > .02).astype(float), int(.12 * SR))
music *= (1 - venv * (1 - 10 ** (-8 / 20)))[:, None]; fol *= (1 - venv * (1 - 10 ** (-4 / 20)))[:, None]

# balance by RMS: voice ~10 dB above music
rms = lambda x: np.sqrt(np.mean(x[np.abs(x).sum(1) > 1e-4] ** 2)) if np.any(np.abs(x) > 1e-4) else 1
music *= (rms(voice) / rms(music)) * 10 ** (-10 / 20)
fol *= (rms(voice) / rms(fol)) * 10 ** (-12 / 20)
mix = voice + music + fol
# digital zero during the freeze (picture stops, sound stops) and after the CRT-off
z0, z1 = int(FREEZE * SR), int(SIAP * SR); mix[z0:z1] = 0
fz = int(.01 * SR); mix[z0 - fz:z0] *= np.linspace(1, 0, fz)[:, None]
o1 = int(OFF1 * SR); mix[o1:] = 0; mix[o1 - int(.3 * SR):o1] *= np.linspace(1, 0, int(.3 * SR))[:, None]
mix = np.stack([sfx.limit(mix[:, c], .9) for c in range(2)], 1)
sf.write(os.path.join(HERE, 'out', 'mix.wav'), mix.astype(np.float32), SR)
print('mix.wav', DUR, 's')
