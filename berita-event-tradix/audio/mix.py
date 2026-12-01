"""News-theme score + package foley + the user's VO → out/mix.wav (~−16 LUFS; mux.sh masters to −14).
120 bpm, D minor: spiccato strings in root–fifth–octave eighths, pizzicato bass on the beat, horn pad, low-passed 16th saw pulse,
kick on 1 & 3, snare on 2 & 4; timpani on hard cuts; glockenspiel as rows land; one beat of silence before the $500,000 break,
then the heaviest hit; a major lift for the last story; tutti on the end card. All synthesized; ducked ~7 dB under the voice."""
import json, os, sys, subprocess, re
import numpy as np, soundfile as sf
LIB = os.environ.get('LIB', '/root/lemo-opuscar'); sys.path.insert(0, os.path.join(LIB, 'core/audio'))
import sfx
from sfx import SR, t_, env_exp, bp, lp, hp, noise, norm, add, limit
from scipy.ndimage import maximum_filter1d, uniform_filter1d

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
E = json.load(open(os.path.join(ROOT, 'events.json'))); EV, DUR = E['ev'], E['dur']; N = int(DUR * SR)
mf = lambda m: 440 * 2 ** ((m - 69) / 12)
BEAT = .5; T0 = 1.5
MINOR = ['Dm', 'Bb', 'Gm', 'A']; MAJOR = ['D', 'Bm', 'G', 'A']
ROOTS = {'Dm': 38, 'Bb': 46, 'Gm': 43, 'A': 45, 'D': 38, 'Bm': 47, 'G': 43}
TRI = {'Dm': [62, 65, 69], 'Bb': [58, 62, 65], 'Gm': [55, 58, 62], 'A': [57, 61, 64], 'D': [62, 66, 69], 'Bm': [59, 62, 66], 'G': [55, 59, 62]}
def chord(t): b = int(max(0, t - T0) // 2); return (MAJOR if t >= 41.5 else MINOR)[b % 4]
SIL = (39.5, 40.0); END = 57.5

def saw(f, tt): return 2*((f*tt) % 1) - 1
def spicc(m, v=1., d=.14):
    tt = t_(d); f = mf(m); x = sum(saw(f*2**(c/1200), tt) for c in (-7, 7))/2; return lp(x, 3500)*env_exp(d, .05)*np.minimum(1, tt/.004)*v
def pizz(m, v=1., d=.4):
    f = mf(m); tt = t_(d); return (np.sin(2*np.pi*f*tt) + .4*np.sin(2*np.pi*2*f*tt))*env_exp(d, .12)*np.minimum(1, tt/.003)*v
def horn(ms, d, v=1.):
    tt = t_(d); x = sum(lp(saw(mf(m), tt), 900) for m in ms)/len(ms); return x*np.minimum(1, tt/.25)*np.minimum(1, (d - tt)/.3)*v
def pulse(m, v=1., d=.11):
    tt = t_(d); return lp(saw(mf(m), tt), 700)*env_exp(d, .05)*v
def kick(v=1.): d = .25; tt = t_(d); f = 50 + 80*np.exp(-tt/.03); return np.sin(2*np.pi*np.cumsum(f)/SR)*env_exp(d, .09)*v
def snare(v=1.): d = .2; tt = t_(d); return (bp(noise(d), 1500, 7000)*env_exp(d, .05) + .5*np.sin(2*np.pi*185*tt)*env_exp(d, .03))*v
def timp(v=1., m=38): d = 1.4; tt = t_(d); f = mf(m)*(1 + .05*np.exp(-tt/.05)); return (np.sin(2*np.pi*np.cumsum(f*np.ones_like(tt))/SR) + .3*lp(noise(d), 300)*env_exp(d, .05))*env_exp(d, .45)*v
def glock(m, v=1., d=1.0): f = mf(m); tt = t_(d); return (np.sin(2*np.pi*f*tt)*env_exp(d, .4) + .35*np.sin(2*np.pi*f*2.76*tt)*env_exp(d, .1))*v
def crash(v=1.): d = 1.8; return hp(noise(d), 4000)*env_exp(d, .6)*v

mus = np.zeros((N, 2))
# sting tutti
for m in TRI['Dm'] + [50]: add(mus, horn([m], 1.2, .7), .2, 1)
add(mus, timp(1., 38), .2, 1); add(mus, crash(.6), .2, 1)
t = T0
while t < END:
    if SIL[0] <= t < SIL[1]: t += BEAT/2; continue
    ch = chord(t); r = ROOTS[ch]; b = round((t - T0)/BEAT)
    add(mus, pizz(r, .8), t, 1)
    if b % 2 == 0: add(mus, kick(.8), t, 1)
    else: add(mus, snare(.5), t, 1, .1)
    for k, m in enumerate([r + 24, r + 31, r + 36, r + 31]):
        if k < 2: add(mus, spicc(m, .5), t + k*BEAT/2, 1, -.25 + .5*k)
    for k in range(4): add(mus, pulse(r + 12, .35), t + k*BEAT/4, 1)
    if b % 4 == 0: add(mus, horn(TRI[ch], 2.0, .45), t, 1)
    t += BEAT
for e in EV:
    if e['type'] == 'timpani': add(mus, timp(.8), e['t'], 1)
add(mus, timp(1.3, 33), SIL[1], 1); add(mus, crash(.8), SIL[1], 1); add(mus, kick(1.2), SIL[1], 1)   # the heaviest hit
# end card tutti, held
for m in [50, 62, 66, 69, 74]: add(mus, horn([m], DUR - END - .4, .5), END, 1)
add(mus, timp(1., 38), END, 1); add(mus, crash(.6), END, 1)

fol = np.zeros((N, 2)); PEN = [74, 77, 81, 84, 86, 89, 93]
for e in EV:
    t, ty, k = e['t'], e['type'], e.get('k', 0)
    if ty == 'slash': add(fol, sfx.whoosh(.18, .6), t, 1)
    elif ty == 'whoosh': add(fol, sfx.whoosh(.35, .6), t, 1)
    elif ty == 'glock': add(fol, glock(PEN[k % 7], .6), t, 1); add(fol, sfx.click(1.3, .3), t, 1)
    elif ty == 'flip': add(fol, sfx.click(1.0, .5), t, 1); add(fol, sfx.whoosh(.15, .25), t, 1)
    elif ty == 'tick': add(fol, sfx.click(1.4, .5), t, 1); add(fol, glock(86, .35, .6), t, 1)
    elif ty == 'stamp': add(fol, sfx.thump(1., 70), t, 1); add(fol, sfx.clack(.8, .6), t + .01, 1)
    elif ty == 'flap': add(fol, sfx.click(2.0 + .2*np.sin(t*50), .3), t, 1, .2*np.sin(t*13))
    elif ty == 'step': add(fol, sfx.click(1.6, .35), t, 1)
    elif ty == 'hit': add(fol, sfx.thump(1., 55), t, 1)

vo, _ = sf.read(os.path.join(ROOT, 'vo/placed.wav')); vo = hp(vo, 90); vo = sfx.compress(norm(vo, .9), thr=.3, ratio=3)
voice = np.zeros((N, 2)); add(voice, vo, 0, 1)
act = (maximum_filter1d(np.abs(voice[:, 0]), int(.05*SR)) > .02).astype(float)
a = uniform_filter1d(maximum_filter1d(act, int(.5*SR)), int(.3*SR))
rms = lambda x: np.sqrt(np.mean(x[np.abs(x).sum(1) > 1e-4]**2))
voice *= 10**(-20.5/20)/rms(voice); mus *= 10**(-22/20)/rms(mus); fol *= 10**(-25/20)/rms(fol)
# under speech: duck ~7 dB and thin the 1.2–5 kHz band of the music
mid = np.stack([bp(mus[:, c], 1200, 5000) for c in range(2)], 1)
mus = (mus - mid*a[:, None]*.5)*(1 - a*(1 - 10**(-7/20)))[:, None]
s0, s1 = int(SIL[0]*SR), int(SIL[1]*SR); mus[s0:s1] = 0; fol[s0:s1] = 0
for c in range(2): fol[:, c] = limit(fol[:, c], .35)
mix = voice + mus*1.2 + fol*(1 - .3*a)[:, None]
f = int(.5*SR); mix[-f:] *= np.linspace(1, 0, f)[:, None]
os.makedirs(os.path.join(ROOT, 'out'), exist_ok=True)
def lufs(x):
    p = os.path.join(ROOT, 'out', '_l.wav'); sf.write(p, x.astype(np.float32), SR)
    err = subprocess.run(['ffmpeg', '-nostats', '-i', p, '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr; os.remove(p)
    return float(re.findall(r'I:\s+(-?[\d.]+) LUFS', err)[-1])
for _ in range(2):
    mix *= 10**((-16 - lufs(mix))/20)
    for c in range(2): mix[:, c] = limit(mix[:, c], .72)
sf.write(os.path.join(ROOT, 'out/mix.wav'), mix.astype(np.float32), SR)
print('mix', DUR, 's', round(lufs(mix), 1), 'LUFS')
