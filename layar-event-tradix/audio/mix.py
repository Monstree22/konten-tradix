"""Screencast score + UI foley + the user's VO → out/mix.wav (~−16 LUFS; mux.sh masters to −14).
Two resolutions in the music: a hi-fi band (electric-piano chords, upright bass, brushed kit, glockenspiel) is the world;
a chiptune square voice is Tixi, playing on its actions. 104 bpm-feel at 120 grid, D major (D–Bm–G–A), all synthesized; ducked under the voice."""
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
PROG = ['D', 'Bm', 'G', 'A']; CH = {'D': [62, 66, 69, 73], 'Bm': [62, 66, 69, 71], 'G': [62, 66, 67, 71], 'A': [61, 64, 69, 71]}; RT = {'D': 38, 'Bm': 47, 'G': 43, 'A': 45}
chord = lambda t: PROG[int(t // BAR) % 4]
CHAPS = sorted(e['t'] for e in EV if e['type'] == 'chapter')

def epiano(m, v=1., d=1.6):
    f = mf(m); tt = t_(d); x = np.sin(2*np.pi*f*tt + 1.2*np.sin(2*np.pi*f*tt)*env_exp(d, .25))*env_exp(d, .9); x[:96] *= np.linspace(0, 1, 96); return x*v
def bass(m, v=1., d=.45):
    f = mf(m); tt = t_(d); return (np.sin(2*np.pi*f*tt) + .3*np.sin(2*np.pi*2*f*tt))*env_exp(d, .2)*np.minimum(1, tt/.006)*v
def kick(v=1.):
    d = .25; tt = t_(d); f = 50 + 70*np.exp(-tt/.03); return np.sin(2*np.pi*np.cumsum(f)/SR)*env_exp(d, .09)*v
def brush(v=1., d=.18):
    return bp(noise(d), 2000, 9000)*np.sin(np.pi*t_(d)/d)**1.5*v
def rim(v=1.):
    d = .06; tt = t_(d); return (np.sin(2*np.pi*1700*tt)*env_exp(d, .012) + hp(noise(d), 3000)*env_exp(d, .006))*v
def glock(m, v=1., d=1.0):
    f = mf(m); tt = t_(d); return (np.sin(2*np.pi*f*tt)*env_exp(d, .4) + .35*np.sin(2*np.pi*f*2.76*tt)*env_exp(d, .1))*v
def chip(m, v=1., d=.16):
    f = mf(m); tt = t_(d); return np.sign(np.sin(2*np.pi*f*tt))*.35*env_exp(d, .1)*np.minimum(1, tt/.003)*v
def tom(v=1., f0=120):
    d = .35; tt = t_(d); f = f0*(1 - .3*tt/d); return np.sin(2*np.pi*np.cumsum(f)/SR)*env_exp(d, .12)*v
def crash(v=1.): d = 1.5; return hp(noise(d), 4500)*env_exp(d, .5)*v

mus = np.zeros((N, 2)); END = 64.5
for b in range(int(END // BAR) + 1):
    t0 = b*BAR; ch = chord(t0)
    if t0 >= END: break
    for k, m in enumerate(CH[ch]): add(mus, epiano(m, .3, 1.9), t0 + k*.012, 1, (k - 1.5)*.15)
    add(mus, epiano(CH[ch][1] + 12, .2, .8), t0 + 1.25, 1, .2)
    add(mus, bass(RT[ch], .8), t0, 1); add(mus, bass(RT[ch] + 7, .55), t0 + 1.0, 1); add(mus, bass(RT[ch], .6), t0 + 1.5, 1)
    add(mus, kick(.6), t0, 1); add(mus, kick(.45), t0 + 1.25, 1)
    for k in range(4): add(mus, brush(.35 if k % 2 else .2), t0 + k*BEAT, 1, .25)
    add(mus, rim(.4), t0 + .5, 1, -.2); add(mus, rim(.4), t0 + 1.5, 1, -.2)
for c in CHAPS:   # tom fill + crash at the chapter seams
    for i, f in enumerate([180, 150, 120, 95]): add(mus, tom(.6, f), c - .5 + i*.125, 1, (i - 1.5)*.3)
    add(mus, crash(.4), c, 1)
for m in [50, 62, 66, 69, 73]: add(mus, epiano(m, .35, 4.0), 62.0, 1)

fol = np.zeros((N, 2)); PEN = [74, 76, 78, 81, 83, 86, 88]
def keyclk(k):
    r = np.random.default_rng(k); d = .05; tt = t_(d)
    return (lp(noise(d), 1800)*env_exp(d, .008)*.8 + hp(noise(d), 4000)*env_exp(d, .003)*.6)*(.7 + .3*r.random())
def swish(v=1.): d = .3; return bp(noise(d), 1200, 5000)*np.sin(np.pi*t_(d)/d)**2*v
def chime(v=1.):
    o = np.zeros(int(1.2*SR)); a = glock(86, .7); b = glock(90, .7); o[:len(a)] += a; s = int(.1*SR); o[s:s + len(b)] += b[:len(o) - s]; return o*v
for e in EV:
    t, ty, k = e['t'], e['type'], e.get('k', 0)
    if ty == 'key': add(fol, keyclk(int(t*1000)), t, 1, .15)
    elif ty == 'click': add(fol, sfx.click(1.3, .6), t, 1)
    elif ty == 'swish': add(fol, swish(.5), t, 1)
    elif ty == 'jump': add(fol, chip(81, .6, .1), t, 1); add(fol, chip(88, .5, .1), t + .06, 1)
    elif ty == 'land': add(fol, chip(62, .6, .09), t, 1)
    elif ty == 'born': [add(fol, chip(m, .6, .12), t + i*.06, 1) for i, m in enumerate([74, 78, 81, 86])]
    elif ty == 'stomp': add(fol, chip(57, .8, .2), t, 1); add(fol, sfx.thump(.5, 90), t, 1)
    elif ty == 'chime': add(fol, chime(.6), t, 1)
    elif ty == 'step': add(fol, chip(PEN[k % 7], .5, .07), t, 1)
    elif ty == 'send': add(fol, swish(.5), t, 1); add(fol, glock(88, .5), t + .05, 1)
    elif ty == 'tick': add(fol, chip(PEN[k % 7] + 12, .3, .05), t, 1)
    elif ty == 'badge': add(fol, chime(.7), t, 1)
    elif ty == 'pop': add(fol, sfx.pop(.5), t, 1); add(fol, glock(PEN[k + 2], .4), t, 1)
    elif ty == 'toggle': add(fol, sfx.click(1.0, .6), t, 1); add(fol, chip(81, .5, .1), t + .03, 1)
    elif ty == 'slide': add(fol, bp(noise(1.0), 900, 2600)*np.sin(np.pi*t_(1.0))*.25, t, 1)
    elif ty == 'title': add(fol, glock(86, .5, 1.4), t, 1)
    elif ty == 'freeze': pass

vo, _ = sf.read(os.path.join(ROOT, 'vo/placed.wav')); vo = sfx.compress(norm(vo, .9), thr=.3, ratio=3)
voice = np.zeros((N, 2)); add(voice, vo, 0, 1)
act = (maximum_filter1d(np.abs(voice[:, 0]), int(.05*SR)) > .02).astype(float)
a = uniform_filter1d(maximum_filter1d(act, int(.5*SR)), int(.3*SR)); duck = 1 - a*(1 - 10**(-15/20))
# a short drop to room tone before the two promises (freeze)
for e in EV:
    if e['type'] == 'freeze': s = int((e['t'] - .35)*SR); duck[s:s + int(.35*SR)] *= .15
rms = lambda x: np.sqrt(np.mean(x[np.abs(x).sum(1) > 1e-4]**2))
voice *= 10**(-20.5/20)/rms(voice); mus *= 10**(-20/20)/rms(mus); fol *= 10**(-25/20)/rms(fol)
for c in range(2): fol[:, c] = limit(fol[:, c], .35)
mix = voice + mus*duck[:, None]*1.5 + fol*(1 - .3*a)[:, None]
f = int(.8*SR); mix[-f:] *= np.linspace(1, 0, f)[:, None]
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
