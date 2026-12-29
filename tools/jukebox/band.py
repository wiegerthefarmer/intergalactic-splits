"""The band behind the jukebox: writes parts down, plays them and mixes them.

Parts for real instruments are played by FluidSynth with the MuseScore General
soundfont (MIT). The synthesizers and the game console are made here."""
import re, subprocess, tempfile
from pathlib import Path
import numpy as np
from scipy import signal
from scipy.ndimage import minimum_filter1d, uniform_filter1d

rate = 44100
soundfont = '/usr/share/sounds/sf3/MuseScore_General_Full.sf3'

# ---- Notes and chords ----
steps = dict(C=0, D=2, E=4, F=5, G=7, A=9, B=11)
def pitch(name):
    m = re.fullmatch(r'([A-G])([#b]?)(-?\d)', name)
    return steps[m[1]] + {'#': 1, 'b': -1, '': 0}[m[2]] + 12 * (int(m[3]) + 1)
shapes = {
    '': (0, 4, 7), 'm': (0, 3, 7), '5': (0, 7), '7': (0, 4, 7, 10), 'm7': (0, 3, 7, 10), 'maj7': (0, 4, 7, 11), '6': (0, 4, 7, 9), 'm6': (0, 3, 7, 9),
    '9': (0, 4, 7, 10, 14), 'm9': (0, 3, 7, 10, 14), 'maj9': (0, 4, 7, 11, 14), '13': (0, 4, 10, 14, 21), '7#9': (0, 4, 7, 10, 15), '7b9': (0, 4, 7, 10, 13),
    'dim7': (0, 3, 6, 9), 'm7b5': (0, 3, 6, 10), 'sus4': (0, 5, 7), 'sus2': (0, 2, 7), '7sus4': (0, 5, 7, 10), 'aug': (0, 4, 8), 'add9': (0, 4, 7, 14)}
class Chord:
    def __init__(self, name):
        m = re.fullmatch(r'([A-G][#b]?)([^/]*)(?:/([A-G][#b]?))?', name)
        self.name, self.kind = name, m[2]
        self.root = pitch(m[1] + '-1') % 12
        self.bass = pitch(m[3] + '-1') % 12 if m[3] else self.root
        self.tones = [(self.root + s) % 12 for s in shapes[m[2]]]
        self.third = 3 if 3 in shapes[m[2]] else 4
    def low(self, floor=28):
        """The bass note at or above `floor`."""
        return floor + (self.bass - floor) % 12
    def up(self, n, floor=48):
        """The n-th chord tone counted up from the lowest one above `floor`."""
        ladder = sorted(floor + (t - floor) % 12 for t in dict.fromkeys(self.tones))
        return ladder[n % len(ladder)] + 12 * (n // len(ladder))
def progression(text):
    """'Am | F G' becomes [(beat, length, chord)] with four beats a bar."""
    out, at = [], 0
    for bar in text.split('|'):
        names = bar.split()
        if not names: continue
        long = 4 / len(names)
        for name in names:
            out.append((at, long, out[-1][2] if name == '%' else Chord(name))); at += long
    return out
def voicings(chords, low, high, size=None, rootless=False):
    """Close voicings that move as little as possible from chord to chord."""
    last, out = None, []
    for at, long, chord in chords:
        tones = chord.tones[1:] if rootless and len(chord.tones) > 3 else chord.tones
        tones = list(dict.fromkeys(tones))
        if size and len(tones) > size: tones = [t for i, t in enumerate(tones) if i != (2 if not rootless else 1)][:size]
        options = []
        for start in range(low, high):
            if start % 12 not in tones: continue
            order = sorted(tones, key=lambda t: (t - start) % 12)
            notes, n = [], start
            for t in order: n = n + (t - n) % 12; notes.append(n)
            if size and len(notes) < size: notes.append(notes[0] + 12)
            if notes[-1] <= high: options.append(notes)
        center = (low + high) / 2
        cost = lambda v: abs(np.mean(v) - center) * .35 + (sum(min(abs(n - q) for q in last) for n in v) if last else 0)
        last = min(options or [[low + (t - low) % 12 for t in tones]], key=cost); out.append((at, long, last))
    return out
def tune(text, up=0):
    """'E5:1.5 D5:.5 -:1 ~C5:2' becomes [(beat, note, length, mark)].
    ~ slides into the note, ' is short, ! is loud and = is a slow vibrato."""
    out, at = [], 0
    for word in text.replace('|', ' ').split():
        name, long = word.split(':'); long = float(eval(long))
        mark = ''.join(c for c in name if c in "~'!="); name = name.strip("~'!=")
        if name != '-':
            for n in name.split('+'): out.append((at, pitch(n) + up, long, mark))
        at += long
    return out

# ---- Parts ----
class Part:
    def __init__(self, song, program=0, *, bank=0, drums=False, pan=0, level=1., reverb=.15, echo=0., low=0, high=0, drive=0., cab=False, width=1., loose=.006, squash=0., synth=None, duck=0., tilt=0., tone=(), lead=False):
        self.song, self.program, self.bank, self.drums, self.pan, self.level = song, program, bank, drums, pan, level
        self.reverb, self.echo, self.low, self.high, self.drive, self.cab = reverb, echo, low, high, drive, cab
        self.width, self.loose, self.squash, self.synth, self.duck, self.tilt, self.tone, self.lead = width, loose, squash, synth, duck, tilt, tone, lead
        self.notes, self.curves = [], []
    def play(self, at, note, long, vel=90, mark=''):
        self.notes.append((self.song.at + at, note, long, vel, mark))
    def swell(self, at, long, low=60, high=127):
        """Raise the volume pedal from `low` to `high`."""
        self.curves.append((self.song.at + at, long, low, high))
    def line(self, notes, vel=92, at=0, up=0, long=.92):
        for beat, note, length, mark in notes:
            self.play(at + beat, note + up, length * (.45 if "'" in mark else long), vel + (14 if '!' in mark else 0) + (4 if beat % 2 == 0 else -3 if beat % 1 else 0), mark)
kit_notes = dict(k=36, s=38, r=37, h=42, o=46, p=44, c=49, C=57, d=51, b=53, t=50, m=47, f=43, F=41, l=39, a=54, w=56, z=69, x=70, S=40, u=64, v=63, j=62, n=55)
class Song:
    def __init__(self, name, bpm, swing=.5, seed=1, room='plate'):
        self.name, self.bpm, self.swing, self.at, self.parts, self.room = name, bpm, swing, 0, [], room
        self.random = np.random.default_rng(seed); self.marks = []
    def part(self, *a, **k):
        p = Part(self, *a, **k); self.parts.append(p); return p
    def move(self, bars, name='', beats=4):
        if name: self.marks.append((self.time(self.at), name))
        self.at += bars * beats
    def time(self, beat):
        whole = np.floor(beat); f = beat - whole; s = self.swing
        return (whole + (f * s / .5 if f < .5 else s + (f - .5) * (1 - s) / .5)) * 60 / self.bpm
    def drum(self, part, bars, lines, beats=4, vel=1., at=0, skip=()):
        """Each line is one drum and a pattern: X loud, x normal, o soft."""
        for bar in range(bars):
            if bar in skip: continue
            for name, pattern in lines.items():
                pattern = pattern.replace(' ', ''); cells = len(pattern); span = beats * max(1, round(cells / (beats * 4))) if cells > beats * 4 else beats
                if bar % (span // beats): continue
                for i, c in enumerate(pattern):
                    if c in '.-': continue
                    part.play(at + bar * beats + i * span / cells, kit_notes[name[0]], .2, {'X': 116, 'x': 94, 'o': 58, ',': 38}[c] * vel)

# ---- Playing the parts ----
def varlen(n):
    out = [n & 127]
    while n := n >> 7: out.append(n & 127 | 128)
    return bytes(reversed(out))
def midi(part, song, end):
    """One part as a MIDI file. Time is in milliseconds."""
    ch, ev, rnd = 9 if part.drums else 0, [], song.random
    if not part.drums or part.program: ev.append((0, 0, bytes([0xC0 | ch, part.program])))
    ev += [(0, 0, bytes([0xB0 | ch, 101, 0])), (0, 0, bytes([0xB0 | ch, 100, 0])), (0, 0, bytes([0xB0 | ch, 6, 12])), (0, 0, bytes([0xB0 | ch, 11, 127]))]
    bend = lambda t, semis: ev.append((max(0, round(t)), 1, bytes([0xE0 | ch, (v := int(np.clip(8192 + semis / 12 * 8191, 0, 16383))) & 127, v >> 7])))
    for at, long, low, high in part.curves:
        a, b = song.time(at) * 1000, song.time(at + long) * 1000
        for i in range(25): ev.append((round(a + (b - a) * i / 24), 1, bytes([0xB0 | ch, 11, int(low + (high - low) * i / 24)])))
    last = {}
    for at, note, long, vel, mark in sorted(part.notes, key=lambda n: n[0]):
        t = song.time(at) * 1000 + 12 + np.clip(rnd.normal(0, part.loose), -2.2 * part.loose, 2.2 * part.loose) * 1000
        off = song.time(at + long) * 1000 + 12
        t = max(0, t); off = max(t + 28, off)
        # A repeated note ends before it is struck again.
        if (q := last.get(note)) and q[1] > t - 3: ev[q[0]] = (max(0, round(t) - 3), 1, ev[q[0]][2])
        ev.append((round(t), 2, bytes([0x90 | ch, int(note), int(np.clip(vel + rnd.normal(0, 3.5), 8, 127))])))
        ev.append((round(off), 1, bytes([0x80 | ch, int(note), 0]))); last[note] = (len(ev) - 1, round(off))
        if '~' in mark:
            for i in range(9): bend(t + i * 11, -2 * (1 - i / 8) ** 1.5)
        if '=' in mark or (part.tilt and off - t > 380):
            deep, first = .16 + .14 * ('=' in mark), 190
            for q in np.arange(t + first, off - 20, 14): bend(q, deep * min(1, (q - t - first) / 260) * np.sin((q - t - first) / 1000 * 2 * np.pi * 5.4))
            bend(off + 1, 0)
    ev.append((round(end * 1000), 3, bytes([0xB0 | ch, 119, 0])))
    ev.sort(key=lambda e: (e[0], e[1])); track, now = b'\xff\x51\x03' + (1000000).to_bytes(3, 'big'), 0
    track = b'\x00' + track
    for t, _, data in ev: track += varlen(t - now) + data; now = t
    track += b'\x00\xff\x2f\x00'
    return b'MThd' + (6).to_bytes(4, 'big') + bytes([0, 0, 0, 1, 1000 >> 8, 1000 & 255]) + b'MTrk' + len(track).to_bytes(4, 'big') + track
def perform(part, song, end):
    """The sound of a part, two channels."""
    n = int(end * rate)
    if part.synth: raw = part.synth(part, song, n)
    else:
        with tempfile.TemporaryDirectory() as d:
            Path(d, 'part.mid').write_bytes(midi(part, song, end))
            subprocess.run(['fluidsynth', '-ni', '-q', '-g', '.7', '-r', str(rate), '-R', '0', '-C', '0', '-o', 'synth.dynamic-sample-loading=1', '-o', 'synth.polyphony=256', '-T', 'raw', '-O', 'float', '-F', d + '/out', soundfont, d + '/part.mid'], check=True, capture_output=True)
            raw = np.fromfile(d + '/out', np.float32).reshape(-1, 2).T.astype(float)
    out = np.zeros((2, n)); m = min(n, raw.shape[1]); out[:, :m] = raw[:, :m]
    return out

# ---- Sound shaping ----
def filt(x, kind, hz, order=2): return signal.sosfilt(signal.butter(order, hz, kind, fs=rate, output='sos'), x)
def bell(x, hz, db, q=1.):
    a, w = 10 ** (db / 40), 2 * np.pi * hz / rate; al = np.sin(w) / 2 / q
    b0, b1, b2, a0, a1, a2 = 1 + al * a, -2 * np.cos(w), 1 - al * a, 1 + al / a, -2 * np.cos(w), 1 - al / a
    return signal.lfilter([b0 / a0, b1 / a0, b2 / a0], [1, a1 / a0, a2 / a0], x)
def amp(x, drive):
    """A guitar amplifier: tight in the bass, clipping in two stages, and a speaker."""
    x = filt(x.mean(0), 'high', 110); x = bell(x, 750, 5, .7); x = x / (np.sqrt(np.mean(x ** 2)) + 1e-9) * .16
    # Four times the rate, so that the clipping does not fold back as noise.
    y = signal.resample_poly(x.astype(np.float32), 4, 1)
    y = np.tanh(y * drive + .12) - np.tanh(.12); y = np.tanh(y * 1.6)
    y = signal.resample_poly(y, 1, 4)[:len(x)].astype(float)
    y = filt(filt(y, 'high', 85), 'low', 4700, 3)
    y = bell(bell(y, 2600, 4, 1.1), 380, -3, .9); return np.array([y, y])
def squash(x, ratio=3., over=-18., attack=.008, release=.14, block=64):
    n = x.shape[-1] // block; power = np.abs(x[:, :n * block]).max(0).reshape(n, block).max(1)
    db = 20 * np.log10(power + 1e-6); want = np.minimum(0, (over - db) * (1 - 1 / ratio)); g = np.empty(n); v = 0.
    a, r = 1 - np.exp(-block / rate / attack), 1 - np.exp(-block / rate / release)
    for i, w in enumerate(want.tolist()): v += (w - v) * (a if w < v else r); g[i] = v
    return x * 10 ** (np.interp(np.arange(x.shape[-1]), np.arange(n) * block + block / 2, g) / 20)
rooms = dict(club=(.55, .012, 5200), plate=(1.5, .02, 6800), hall=(2.6, .03, 5200), spring=(1.9, .028, 3600), gate=(.32, .004, 7000))
def reverb(x, kind, seed=7):
    long, wait, bright = rooms[kind]; rnd = np.random.default_rng(seed); n = int(long * 1.3 * rate); t = np.arange(n) / rate
    out = []
    for c in range(2):
        ir = rnd.normal(0, 1, n) * (np.exp(-6.9 * t / long) if kind != 'gate' else np.where(t < .24, .8, np.exp(-(t - .24) * 60)))
        ir *= np.minimum(1, t / .004)
        if kind == 'spring':
            # The wire answers with a string of chirps.
            for k in range(1, 9):
                m = int(.09 * rate); q = np.arange(m) / rate; s = int((.034 * k + c * .003) * rate); ir[s:s + m] += .9 * .72 ** k * np.sin(2 * np.pi * (3000 * q - 14000 * q * q)) * np.sin(np.pi * np.arange(m) / m) ** 2
        ir = filt(filt(ir, 'low', bright), 'high', 220); ir /= np.sqrt(np.sum(ir ** 2))
        wet = signal.fftconvolve(x[c] * .75 + x[1 - c] * .25, ir)[:x.shape[-1]]
        out.append(np.concatenate([np.zeros(int(wait * rate)), wet])[:x.shape[-1]])
    return np.array(out)
def echo(x, seconds, again=.38, times=5):
    d, out, mono = int(seconds * rate), np.zeros_like(x), filt(x.mean(0), 'low', 3200)
    for k in range(1, times + 1):
        if d * k >= x.shape[-1]: break
        out[k % 2, d * k:] += mono[:-d * k] * again ** (k - 1); out[1 - k % 2, d * k:] += mono[:-d * k] * again ** (k - 1) * .35
    return out
def loudness(x):
    """Integrated loudness (ITU-R BS.1770)."""
    y = signal.lfilter([1.53090959, -2.65116903, 1.16916686], [1, -1.66363794, .71265753], x); y = signal.lfilter([1, -2, 1], [1, -1.98916967, .98919160], y)
    n, hop = int(.4 * rate), int(.1 * rate); total = np.cumsum(np.concatenate([[0], np.sum(y ** 2, 0)])); p = (total[n::hop] - total[:-n:hop][:len(total[n::hop])]) / n + 1e-12
    db = -.691 + 10 * np.log10(p); p = p[db > -70]; return -.691 + 10 * np.log10(np.mean(p[10 * np.log10(p) - .691 > -.691 + 10 * np.log10(np.mean(p)) - 10]))
def limit(x, top=.86, look=180):
    g = np.minimum(1, top / np.maximum(np.abs(x).max(0), 1e-9)); return x * uniform_filter1d(minimum_filter1d(g, 2 * look + 1), look)

def mix(song, pool=map, tail=2.8, fade=0.):
    """Play every part and put them together. Returns the sound and the level of each part."""
    end = song.time(song.at) + tail; parts = [p for p in song.parts if p.notes]
    takes = list(pool(lambda p: perform(p, song, end), parts)); n = int(end * rate); dry, wet, late = np.zeros((3, 2, n)); levels = []
    kick = np.zeros(n)
    for p in parts:
        if p.drums:
            for at, note, *_ in p.notes:
                if note in (35, 36): i = int(song.time(at) * rate); m = int(.2 * rate); k = kick[i:i + m]; k[:] = np.maximum(k, (1 - np.arange(len(k)) / m) ** 1.5)
    for p, x in zip(parts, takes):
        if p.cab: x = amp(x, p.drive)
        elif p.drive: s = np.sqrt(np.mean(x ** 2)) + 1e-9; x = np.tanh(x / s * .3 * p.drive) * s / .3 / p.drive ** .5
        for hz_, db, q in p.tone: x = bell(x, hz_, db, q)
        if p.low: x = filt(x, 'high', p.low)
        if p.high: x = filt(x, 'low', p.high)
        # Every part comes in at the same loudness, so `level` is the balance.
        x = x / 10 ** ((loudness(x) + 23) / 20)
        if p.squash: x = squash(x, over=-23 - p.squash, ratio=3); x = x / 10 ** ((loudness(x) + 23) / 20)
        if p.duck: x = x * (1 - p.duck * kick)
        mid, side = (x[0] + x[1]) / 2, (x[0] - x[1]) / 2 * p.width; x = np.array([mid + side, mid - side])
        a = (p.pan + 1) * np.pi / 4; x = x * p.level * np.array([[np.cos(a)], [np.sin(a)]]) * 2 ** .5
        dry += x; wet += x * p.reverb; late += x * p.echo; levels.append((p, loudness(x)))
    late = echo(late, 60 / song.bpm * .75); out = dry + late + reverb(wet + late * .4, song.room) * 1.6
    out = filt(out, 'high', 32); out = squash(out, 1.8, -16, .02, .2); gain = 10 ** ((-14.5 - loudness(out)) / 20); out = limit(out * gain)
    if fade: m = int(fade * rate); out[:, -m:] *= np.cos(np.linspace(0, np.pi / 2, m)) ** 1.3
    return out, levels
def save(x, path, quality='112k', **tags):
    names = [v for k, t in tags.items() for v in ('-metadata', k + '=' + t)]
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(rate), '-ac', '2', '-i', '-', *names, '-c:a', 'libmp3lame', '-b:a', quality, '-f', 'mp3', str(path)], input=x.T.astype(np.float32).tobytes(), check=True)

# ---- Synthesizers ----
def hz(note): return 440 * 2 ** ((note - 69) / 12)
def saw(f, n, phase=0.):
    d = f / rate; p = (phase + d * np.arange(n)) % 1; y = 2 * p - 1
    a = p < d; q = p[a] / d; y[a] -= 2 * q - q * q - 1; b = p > 1 - d; q = (p[b] - 1) / d; y[b] -= q * q + 2 * q + 1; return y
def pulse(f, n, duty=.5, phase=0.): return (saw(f, n, phase) - saw(f, n, phase + duty)) / 1.1
def shape(n, held, attack, decay, keep, release):
    t = np.arange(n) / rate; h = held / rate; e = np.where(t < attack, t / attack, keep + (1 - keep) * np.exp(-(t - attack) / max(decay, 1e-3)))
    return e * np.exp(-np.maximum(t - h, 0) / release * 4)
def analog(wave='saw', detune=(-7, 0, 7), cut=900, open=3000, sweep=.2, attack=.006, decay=.4, keep=.7, release=.12, sub=0., spread=.6, vibrato=0.):
    """A polyphonic synthesizer. The filter closes from `open` to `cut` during each note."""
    def play(part, song, n):
        out, seen = np.zeros((2, n + rate * 4)), {}
        for at, note, long, vel, mark in part.notes:
            i = int(song.time(at) * rate); held = int((song.time(at + long) - song.time(at)) * rate); key = (note, held, mark)
            if key not in seen:
                m = held + int(release * 1.6 * rate); f = hz(note); t = np.arange(m) / rate; y = np.zeros((2, m))
                for k, cents in enumerate(detune):
                    ff = f * 2 ** (cents / 1200)
                    if vibrato and held > rate * .3 or '~' in mark:
                        bend = vibrato * np.clip((t - .22) / .3, 0, 1) * np.sin(2 * np.pi * 5.6 * t) - (2 * np.clip(1 - t / .07, 0, 1) ** 1.5 if '~' in mark else 0)
                        ph = np.cumsum(ff * 2 ** (bend / 12)) / rate + k * .37; v = 2 * (ph % 1) - 1; v = filt(v, 'low', 9000)
                    else: v = saw(ff, m, k * .37) if wave == 'saw' else pulse(ff, m, wave, k * .37)
                    side = 0 if len(detune) < 2 else (2 * k / (len(detune) - 1) - 1) * spread
                    y += v * np.array([[1 - max(0, side)], [1 + min(0, side)]])
                if sub: y += sub * np.sin(2 * np.pi * f / 2 * t)
                e = np.exp(-t / sweep); lo, hi = filt(y, 'low', min(cut, 16000)), filt(y, 'low', min(open, 17000)); y = lo + (hi - lo) * e
                seen[key] = y * shape(m, held, attack, decay, keep, release) / len(detune) ** .5
            y = seen[key]; out[:, i:i + y.shape[1]] += y[:, :out.shape[1] - i] * (vel / 100) ** 1.4
        return out[:, :n]
    return play
def drumbox(style='eighties'):
    """Synthetic drums, by the same note numbers as the real ones."""
    rnd = np.random.default_rng(3); t = np.arange(int(.9 * rate)) / rate; hiss = rnd.normal(0, 1, (2, len(t))); tone = lambda f, fall, base: np.sin(2 * np.pi * np.cumsum(base + f * np.exp(-t / fall)) / rate)
    env = lambda d: np.exp(-t / d); both = lambda x: np.array([x, x])
    if style == 'console':
        # The noise channel of an old console holds each value for a while.
        def grit(step, d): v = np.repeat(rnd.choice([-1., 1.], len(t) // step + 1), step)[:len(t)]; return both(v * env(d))
        sound = {36: both(np.sign(tone(260, .03, 45)) * env(.07)) + grit(30, .012) * .5, 38: grit(9, .07) + both(np.sign(tone(120, .02, 170)) * env(.03)) * .5, 42: grit(2, .016) * .6, 46: grit(2, .09) * .6, 49: grit(4, .32) * .8, 47: both(np.sign(tone(200, .06, 110)) * env(.1)), 43: both(np.sign(tone(150, .06, 75)) * env(.12)), 50: both(np.sign(tone(260, .06, 160)) * env(.09))}
    else:
        clap = sum(np.where(t >= d, np.exp(-(t - d) / (.012 if d < .03 else .13)), 0) for d in (0, .011, .021, .031))
        snare = filt(hiss, 'high', 900) * env(.13) * .8 + both(tone(110, .03, 185) * env(.1)) * 1.1
        sound = {36: both(tone(190, .028, 47) * env(.2) * 1.5 + filt(hiss[0], 'high', 2500) * env(.004) * .5), 38: snare + reverb(np.concatenate([snare * .55], 1), 'gate') * 1.5, 39: filt(filt(hiss, 'high', 700), 'low', 6000) * clap,
                 42: filt(hiss, 'high', 7500) * env(.028), 46: filt(hiss, 'high', 6800) * env(.16), 49: filt(hiss, 'high', 4200) * env(.5) * .9, 54: filt(hiss, 'high', 5200) * env(.05),
                 50: both(tone(140, .08, 150) * env(.22)) + filt(hiss, 'low', 3000) * env(.05) * .3, 47: both(tone(110, .09, 105) * env(.26)) + filt(hiss, 'low', 2500) * env(.05) * .3, 43: both(tone(90, .1, 72) * env(.32)) + filt(hiss, 'low', 2000) * env(.05) * .3}
    trim = {36: 1., 38: .62, 39: .5, 42: .22, 46: .24, 49: .34, 54: .25, 50: .6, 47: .6, 43: .65}; side = {42: .15, 46: .15, 49: -.3, 50: -.4, 47: 0, 43: .4, 54: -.35}
    def play(part, song, n):
        out = np.zeros((2, n + len(t)))
        for at, note, _, vel, _ in part.notes:
            i = int(song.time(at) * rate); s = side.get(note, 0); y = sound[note] * trim[note] / np.abs(sound[note]).max() * (vel / 100) ** 1.5
            out[0, i:i + len(t)] += y[0, :out.shape[1] - i] * (1 - max(0, s)); out[1, i:i + len(t)] += y[1, :out.shape[1] - i] * (1 + min(0, s))
        return out[:, :n]
    return play
