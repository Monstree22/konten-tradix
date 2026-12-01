"""Game-show score + toy foley + the user's VO → out/mix.wav (~−16 LUFS; mux.sh masters to −14).
All synthesized from the picture's events: sine kick, noise snare/clap, hats, slap bass, saw brass stabs, square lead, pluck, bell.
120 bpm, D major loop D–A–Bm–G (one chord per bar); a jingle (crash + rising brass) into each round; ducked under the voice."""
import json, os, sys, subprocess, re
import numpy as np, soundfile as sf
LIB = os.environ.get('LIB', '/root/lemo-opuscar'); sys.path.insert(0, os.path.join(LIB, 'core/audio'))
import sfx
from sfx import SR, t_, env_exp, bp, lp, hp, noise, norm, add, limit
from scipy.ndimage import maximum_filter1d, uniform_filter1d

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
E = json.load(open(os.path.join(ROOT, 'events.json'))); EV, DUR = E['ev'], E['dur']; N = int(DUR * SR)
mf = lambda m: 440 * 2 ** ((m - 69) / 12)
BAR, BEAT = 2.0, .5
PROG = ['D', 'A', 'Bm', 'G']; CH = {'D': [62, 66, 69], 'A': [61, 64, 69], 'Bm': [62, 66, 71], 'G': [62, 67, 71]}; RT = {'D': 38, 'A': 45, 'Bm': 47, 'G': 43}
chord = lambda t: PROG[int(t // BAR) % 4]
ROUNDS = sorted(e['t'] for e in EV if e['type'] == 'jingle'); END0 = 54.5

def kick(v=1.):
    d = .25; tt = t_(d); f = 55 + 90*np.exp(-tt/.025); return np.tanh(1.6*np.sin(2*np.pi*np.cumsum(f)/SR)*env_exp(d, .08))*v
def snare(v=1.):
    d = .2; tt = t_(d); return (bp(noise(d), 1500, 6000)*env_exp(d, .05) + .5*np.sin(2*np.pi*190*tt)*env_exp(d, .03))*v
def hat(v=1.):
    d = .05; return hp(noise(d), 7000)*env_exp(d, .012)*v
def clap(v=1.):
    d = .2; n = bp(noise(d), 900, 4000); e = np.zeros_like(n)
    for o in (0, .012, .024): s = int(o*SR); e[s:] += env_exp(d - o, .035)[:len(e) - s]
    return n*e*v
def slap(m, v=1., d=.3):
    f = mf(m); tt = t_(d); return np.tanh(2*(np.sin(2*np.pi*f*tt) + .35*np.sin(2*np.pi*2*f*tt)))*env_exp(d, .12)*v
def saw(f, tt): return 2*((f*tt) % 1) - 1
def brass(ms, v=1., d=.35):
    tt = t_(d); x = sum(saw(mf(m)*2**(c/1200), tt) for m in ms for c in (-8, 8)); out = np.zeros_like(x)
    for i in range(0, len(x), 480): fc = 600 + 3500*np.exp(-i/SR/.12); out[i:i+480] = lp(x[max(0, i-1500):i+480], fc)[-len(out[i:i+480]):]
    return out*env_exp(d, .2)*np.minimum(1, tt/.01)*v/len(ms)
def pluck(m, v=1., d=.4):
    f = mf(m); tt = t_(d); return (np.sin(2*np.pi*f*tt)*env_exp(d, .25) + .3*np.sin(2*np.pi*f*3.9*tt)*env_exp(d, .04))*v
def bell(m, v=1., d=1.0):
    f = mf(m); tt = t_(d); return (np.sin(2*np.pi*f*tt)*env_exp(d, .4) + .4*np.sin(2*np.pi*f*2.76*tt)*env_exp(d, .1))*v
def sq(m, v=1., d=.25):
    f = mf(m); tt = t_(d); return np.sign(np.sin(2*np.pi*f*tt*(1 + .004*np.sin(2*np.pi*6*tt))))*env_exp(d, .15)*np.minimum(1, tt/.005)*v*.4
def crash(v=1.):
    d = 1.4; return hp(noise(d), 4000)*env_exp(d, .45)*v

mus = np.zeros((N, 2))
for b in range(int(min(DUR, 62.0) // BAR) + 1):
    t0 = b*BAR; ch = chord(t0); safe = 41.5 <= t0 < END0
    if t0 >= 62.0: break
    for k in range(4):
        add(mus, kick(.8 if k % 2 == 0 else .55), t0 + k*BEAT, 1)
        if k % 2: add(mus, clap(.5) if not safe else snare(.35), t0 + k*BEAT, 1, -.1)
    for k in range(8): add(mus, hat(.35 if k % 2 else .2), t0 + k*BEAT/2, 1, .3)
    for k, off in enumerate([0, .75, 1.0, 1.5]): add(mus, slap(RT[ch] + (12 if k == 2 else 0), .7), t0 + off, 1)
    for k in range(4): add(mus, pluck(CH[ch][k % 3] + 12, .35), t0 + k*BEAT + .25, 1, .2)
    if not safe: add(mus, brass([m + 12 for m in CH[ch]], .45), t0 + 1.5, 1, -.15)
for r in ROUNDS:   # jingle: crash + rising brass into each round card
    add(mus, crash(.5), r, 1); [add(mus, brass([m + 12 + 2*i for m in CH['D']], .6, .2), r + i*.125, 1) for i in range(4)]
# finale: lead melody on the photo and a held chord
for i, m in enumerate([74, 78, 81, 86, 85, 81, 86]): add(mus, sq(m, .6, .3), 56.0 + i*.25, 1)
for m in [50, 62, 66, 69, 74]: add(mus, bell(m + 12, .4, 2.5), 60.0, 1)

fol = np.zeros((N, 2))
def pop_(f=600, v=1.): d = .14; tt = t_(d); fr = f + 1200*tt/d; return np.sin(2*np.pi*np.cumsum(fr)/SR)*env_exp(d, .04)*v
def boing(v=1.): d = .5; tt = t_(d); f = 160 + 240*np.exp(-tt/.2)*(1 + .5*np.sin(2*np.pi*14*tt)*np.exp(-tt/.2)); return np.sin(2*np.pi*np.cumsum(f)/SR)*env_exp(d, .18)*v
def whistle(d=.3, v=1.): tt = t_(d); f = 2000*(1 - .6*tt/d); return np.sin(2*np.pi*np.cumsum(f)/SR)*np.sin(np.pi*tt/d)**2*v
def buzz(v=1.): d = .4; tt = t_(d); return np.sign(np.sin(2*np.pi*110*tt))*env_exp(d, .25)*v*.5
def servo(v=1.): d = .7; tt = t_(d); f = 300 + 500*tt/d; return np.sign(np.sin(2*np.pi*np.cumsum(f)/SR))*.2*np.sin(np.pi*tt/d)*v
PEN = [74, 76, 78, 81, 83, 86, 88]
for e in EV:
    t, ty, k = e['t'], e['type'], e.get('k', 0)
    if ty == 'pop': add(fol, pop_(500 + 80*k, .6), t, 1)
    elif ty == 'sticker': add(fol, pop_(700, .5), t, 1); add(fol, sfx.click(1.2, .4), t, 1)
    elif ty == 'fall': add(fol, whistle(.3, .3), t, 1)
    elif ty == 'land': add(fol, sfx.thump(.7, 120), t, 1); add(fol, boing(.4), t + .02, 1)
    elif ty == 'pip': add(fol, bell(PEN[k % 7], .5, .5), t, 1, (k % 3 - 1)*.3)
    elif ty == 'type': add(fol, sfx.click(1.7, .4), t, 1, .2)
    elif ty == 'stamp': add(fol, sfx.thump(1., 80), t, 1); add(fol, sfx.clack(.9, .5), t, 1)
    elif ty == 'judge': add(fol, bell(86, .6, .8), t, 1); add(fol, bell(90, .5, .8), t + .12, 1)
    elif ty == 'scan': add(fol, sq(81 + k, .4, .1), t, 1)
    elif ty == 'whoosh': add(fol, sfx.whoosh(.6, .5), t, 1)
    elif ty == 'tick': add(fol, sq(PEN[k % 7] + 12, .35, .07), t, 1)
    elif ty == 'buzz': add(fol, buzz(.7), t, 1)
    elif ty == 'ding': add(fol, bell(88, .6, .8), t, 1)
    elif ty == 'servo': add(fol, servo(.6), t, 1)
    elif ty == 'shutter': add(fol, sfx.click(.8, .8), t, 1); add(fol, hp(noise(.12), 3000)*env_exp(.12, .03)*.5, t + .03, 1)
    elif ty == 'shout': pass

vo, _ = sf.read(os.path.join(ROOT, 'vo/placed.wav')); vo = sfx.compress(norm(vo, .9), thr=.3, ratio=3)
voice = np.zeros((N, 2)); add(voice, vo, 0, 1)
act = (maximum_filter1d(np.abs(voice[:, 0]), int(.05*SR)) > .02).astype(float)
a = uniform_filter1d(maximum_filter1d(act, int(.5*SR)), int(.3*SR)); duck = 1 - a*(1 - 10**(-14/20))
rms = lambda x: np.sqrt(np.mean(x[np.abs(x).sum(1) > 1e-4]**2))
voice *= 10**(-20.5/20)/rms(voice); mus *= 10**(-19/20)/rms(mus); fol *= 10**(-24/20)/rms(fol)
for c in range(2): fol[:, c] = limit(fol[:, c], .35)
mix = voice + mus*duck[:, None]*1.4 + fol*(1 - .3*a)[:, None]
f = int(.6*SR); mix[-f:] *= np.linspace(1, 0, f)[:, None]
for c in range(2): mix[:, c] = np.tanh(mix[:, c]*1.1)/1.1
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
