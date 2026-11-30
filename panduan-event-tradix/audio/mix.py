"""Score + foley + the user's VO → out/mix.wav (48 kHz stereo, ~−16 LUFS; mux.sh masters to −14).
Score: original, synthesised (no samples): 120 bpm, D major, one chord per 2 s bar — marimba, plucked bass, soft kick, shaker,
claps in the prize section, a quiet pad; the marimba theme lifts where nobody speaks, the music ducks ~16 dB under the voice.
Foley: every on-screen action from events.json, pitched sounds take chord tones."""
import json, os, sys, subprocess
import numpy as np, soundfile as sf
LIB = os.environ.get('LIB', '/root/lemo-opuscar'); sys.path.insert(0, os.path.join(LIB, 'core/audio'))
import sfx
from sfx import SR, t_, env_exp, bp, lp, hp, noise, norm, add, limit
from scipy.ndimage import maximum_filter1d, uniform_filter1d

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
EV = json.load(open(os.path.join(ROOT, 'events.json')))['ev']
TL = json.load(open(os.path.join(ROOT, 'vo/timeline.json'))); DUR = TL['dur']; N = int(DUR * SR)
mf = lambda m: 440 * 2 ** ((m - 69) / 12)
BAR, BEAT = 2.0, .5
PROG = ['D', 'Bm', 'G', 'A']
CH = {'D': [62, 66, 69], 'Bm': [59, 62, 66], 'G': [55, 59, 62], 'A': [57, 61, 64]}
RT = {'D': 38, 'Bm': 35, 'G': 43, 'A': 45}
chord = lambda t: PROG[int(t // BAR) % 4]

def marimba(m, v=1., d=.8):
    f = mf(m); tt = t_(d); x = np.sin(2*np.pi*f*tt)*env_exp(d, .3) + .32*np.sin(2*np.pi*f*3.93*tt)*env_exp(d, .045) + .1*np.sin(2*np.pi*f*9.2*tt)*env_exp(d, .01)
    x[:72] *= np.linspace(0, 1, 72); return x*v
def vib(m, v=1., d=2.5):
    f = mf(m); tt = t_(d); return (np.sin(2*np.pi*f*tt) + .2*np.sin(2*np.pi*f*4*tt)*env_exp(d, .3))*env_exp(d, 1.1)*(1 + .15*np.sin(2*np.pi*5.5*tt))*v
def glock(m, v=1., d=1.2):
    f = mf(m); tt = t_(d); return (np.sin(2*np.pi*f*tt)*env_exp(d, .45) + .4*np.sin(2*np.pi*f*2.76*tt)*env_exp(d, .1))*v
def pluck(m, v=1., d=.45):
    f = mf(m); tt = t_(d); x = sum(a*np.sin(2*np.pi*f*h*tt)*env_exp(d, .18/h) for h, a in [(1, 1), (2, .45), (3, .2)]); x[:48] *= np.linspace(0, 1, 48); return x*v
def kick(v=1.):
    d = .22; tt = t_(d); f = 62 + 70*np.exp(-tt/.03); return np.sin(2*np.pi*np.cumsum(f)/SR)*env_exp(d, .07)*v
def shaker(v=1.):
    d = .07; return hp(noise(d), 5000)*env_exp(d, .015)*v
def clap(v=1.):
    d = .18; n = bp(noise(d), 900, 4000); e = np.zeros_like(n)
    for o in (0, .01, .02): s = int(o*SR); e[s:] += env_exp(d - o, .03)[:len(e) - s]
    return n*e*v
def pad(ms, d, v=1.):
    tt = t_(d); x = sum(np.sin(2*np.pi*mf(m)*2**(c/1200)*tt) for m in ms for c in (-5, 5)); e = np.minimum(1, tt/.4)*np.minimum(1, (d - tt)/.4)
    return lp(x, 1600)*e*v/len(ms)

# ── score ──
mus = np.zeros((N, 2))
GAPS = [(0, 1.5), (19.6, 20.55), (40.6, 41.6), (58.6, DUR)]   # where nobody speaks: the theme lifts
inGap = lambda t: any(a <= t < b for a, b in GAPS)
HEAD = [(0, 2, 1), (1, 4, .5), (1.5, 5, .5), (2, 7, 1.5), (3.5, 6, .5)]   # scale-degree theme (D major degrees)
DEG = [62, 64, 66, 67, 69, 71, 73, 74]
END_T = 61.6
nb = int(END_T // BAR) + 1
for b in range(nb):
    t0 = b*BAR; ch = chord(t0); prize = 22.5 <= t0 < 40.5; quiet = 41.6 <= t0 < 54.5
    if t0 < 58.6:
        add(mus, pad(CH[ch], BAR + .1, .22), t0, 1.0)
        add(mus, pluck(RT[ch], .7), t0, 1.0); add(mus, pluck(RT[ch], .5), t0 + 2*BEAT, 1.0)
        for k in (0, 2): add(mus, kick(.5 if k == 0 else .35), t0 + k*BEAT, 1.0)
        if not quiet:
            for k in range(8): add(mus, shaker(.25 + (.08 if k % 2 == 0 else 0)), t0 + k*BEAT/2, 1.0, .35)
        if prize:
            for k in (1, 3): add(mus, clap(.35), t0 + k*BEAT, 1.0, -.2)
        if inGap(t0) or inGap(t0 + 1.0):
            for bt, dg, d in HEAD: add(mus, marimba(DEG[dg] + 12, .75, max(.3, d*BEAT + .3)), t0 + bt*BEAT, 1.0, .1)
        else:
            tones = sorted(m + 12 for m in CH[ch]); add(mus, marimba(tones[2], .4), t0, 1.0, .1); add(mus, marimba(tones[1], .35), t0 + 2*BEAT, 1.0, .1)
            if quiet: add(mus, vib(tones[0], .25, 1.8), t0, 1.0, -.1)
# ending: theme, then one held D chord to the end
for bt, dg, d in HEAD: add(mus, marimba(DEG[dg] + 12, .8, max(.3, d*BEAT + .3)), 58.6 + bt*BEAT, 1.0, .1)
for m in [50, 62, 66, 69, 74]: add(mus, vib(m, .35, END_T - 60.6 + .8), 60.6, 1.0)
add(mus, pad([50, 57, 62, 66], DUR - 60.6 - .1, .3), 60.6, 1.0); add(mus, kick(.6), 60.6, 1.0)
for k, m in enumerate([81, 86, 90, 93]): add(mus, glock(m, .3), 56.0 + k*.28, 1.0, -.3 + .2*k)   # curtain call hops

# ── foley ──
fol = np.zeros((N, 2))
def tone_at(t, k=0, octv=1): ns = sorted(m % 12 + 72 for m in CH[chord(t)]); return ns[k % 3] + 12*(octv - 1 + k // 3)
def blip(f, d=.12, v=1.):
    tt = t_(d); return np.sin(2*np.pi*f*tt)*env_exp(d, .025)*(1 - np.exp(-tt/.002))*v
def sweep(f0, f1, d=.16, v=1.):
    tt = t_(d); f = f0 + (f1 - f0)*tt/d; return np.sin(2*np.pi*np.cumsum(f)/SR)*env_exp(d, .045)*v
def fall(d=.35, v=1.):
    tt = t_(d); f = 1800*(1 - .7*tt/d); return np.sin(2*np.pi*np.cumsum(f)/SR)*np.sin(np.pi*tt/d)**2*v
def crumble(d=.4, n=24, v=1.):
    o = np.zeros(int((d + .1)*SR)); r = np.random.default_rng(5)
    for k in range(n): c = sfx.click(.7 + r.random()*.8, .3 + r.random()*.7); s = int(r.random()**1.3*d*SR); o[s:s + len(c)] += c[:len(o) - s]
    return o*v
def bell2(t, v=1.):
    o = np.zeros(int(1.4*SR)); a = glock(tone_at(t, 0, 2), .8); b = glock(tone_at(t, 2, 2), .8); o[:len(a)] += a; s = int(.12*SR); o[s:s + len(b)] += b[:len(o) - s]; return o*v
for e in EV:
    t, ty = e['t'], e['type']; k = e.get('k', 0)
    if ty == 'fall': add(fol, sfx.whoosh(.8, .5), t, .6)
    elif ty == 'thud': add(fol, sfx.thump(.8, 70), t, .8)
    elif ty == 'pop': add(fol, marimba(tone_at(t, 2 if e.get('big') else 1), .8) + 0, t, .7); add(fol, sweep(500, 1500, .14, .35), t, .5)
    elif ty == 'jump': add(fol, sweep(300, 900, .15, .4), t, .5)
    elif ty == 'hop': add(fol, blip(1400, .06, .4), t, .5)
    elif ty == 'land': add(fol, sfx.thump(e.get('v', .5), 110), t, .6)
    elif ty == 'press': add(fol, sfx.click(.9, .7), t, .8); add(fol, sfx.thump(.5, 90), t, .6)
    elif ty == 'badge': add(fol, glock(tone_at(t, 1, 2), .5), t, .5, .2)
    elif ty == 'key': add(fol, sfx.click(1.6 + .1*(k % 3), .35), t, .6, .2)
    elif ty == 'ding': add(fol, bell2(t, .6), t, .7)
    elif ty == 'sharp': add(fol, glock(tone_at(t, 2, 2), .6), t, .6)
    elif ty == 'fly': add(fol, sfx.whoosh(.55, .5), t, .6)
    elif ty == 'tap': add(fol, sfx.click(1.2, .5), t, .7)
    elif ty == 'tick': add(fol, blip(mf(tone_at(t, k % 3, 2)), .08, .35), t, .5)
    elif ty == 'drop': add(fol, fall(.3, .35), t, .5)
    elif ty == 'slam': add(fol, sfx.thump(1., 80), t, 1.0); add(fol, bell2(t, .5), t + .05, .6)
    elif ty == 'stack': add(fol, sfx.clack(1 + .06*k, .5), t, .6)
    elif ty == 'crush': add(fol, sfx.thump(1., 60), t, 1.0); add(fol, crumble(.5, 26, .5), t, .7)
    elif ty == 'gate': add(fol, sfx.clack(.8, .7), t, .7); add(fol, marimba(tone_at(t, 0), .6), t, .5)
    elif ty == 'coin': add(fol, blip(2600 + 200*k, .1, .35), t, .5, .2)
    elif ty == 'slide': add(fol, bp(noise(.7), 800, 2500)*np.sin(np.pi*t_(.7)/.7)*.25, t, .6)
    elif ty == 'titleLand': add(fol, sfx.thump(.9, 75), t, .9); add(fol, bell2(t, .55), t + .05, .6)

# ── voice ──
vo, sr = sf.read(os.path.join(ROOT, 'vo/placed.wav')); vo = sfx.compress(norm(vo, .9), thr=.3, ratio=3)
voice = np.zeros((N, 2)); add(voice, vo, 0, 1.0)
act = (maximum_filter1d(np.abs(vo[:N]), int(.05*SR)) > .02).astype(float)
a = uniform_filter1d(maximum_filter1d(act, int(.5*SR)), int(.3*SR))
duck = 1 - a*(1 - 10**(-16/20))
rms = lambda x: np.sqrt(np.mean(x[np.abs(x).sum(1) > 1e-4]**2))
voice *= 10**(-20.5/20)/rms(voice)
mus *= 10**(-22/20)/rms(mus)       # bed sits well under the voice even before ducking
fol *= 10**(-26/20)/rms(fol)
for c in range(2): fol[:, c] = limit(fol[:, c], .3)
mix = voice + mus*duck[:, None]*1.6 + fol*(1 - .4*a)[:, None]
f = int(.4*SR); mix[-f:] *= np.linspace(1, 0, f)[:, None]
for c in range(2): mix[:, c] = limit(mix[:, c], .8)
def lufs(x):
    p = os.path.join(ROOT, 'out', '_l.wav'); sf.write(p, x.astype(np.float32), SR)
    err = subprocess.run(['ffmpeg', '-nostats', '-i', p, '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr; os.remove(p)
    import re; return float(re.findall(r'I:\s+(-?[\d.]+) LUFS', err)[-1])
os.makedirs(os.path.join(ROOT, 'out'), exist_ok=True)
for _ in range(2):
    mix *= 10**((-16 - lufs(mix))/20)
    for c in range(2): mix[:, c] = limit(mix[:, c], .72)
sf.write(os.path.join(ROOT, 'out/mix.wav'), mix.astype(np.float32), SR)
print('mix', DUR, 's', round(lufs(mix), 1), 'LUFS peak', round(float(np.abs(mix).max()), 3))
