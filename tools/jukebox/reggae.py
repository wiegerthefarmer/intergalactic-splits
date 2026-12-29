"""The reggae side of the jukebox: roots, dub, ska, rocksteady, lovers rock and dancehall."""
from band import Song, progression, voicings, tune, analog, drumbox
from songs import strum, hold, repeat

degrees = {'R': 0, '2': 2, '4': 5, '5': 7, '6': 9, '8': 12, 'b': -5, 'l': -1, 'u': -2}
def under(line, scale, chords, down=2):
    """A second voice, `down` steps of the scale lower. Long notes go to the chord."""
    out, long = [], sum(c[1] for c in chords)
    for b, n, l, m in line:
        tones = next(c.tones for at, held, c in chords if at <= b % long < at + held)
        # A black note in the chord takes the place of the white one beside it.
        near = {q for q in scale if q in tones or not ((q + 1) % 12 in tones and (q + 1) % 12 not in scale)} | set(tones)
        ladder = [q for q in range(30, 110) if q % 12 in (tones if l > .85 else near)]
        want = [q for q in ladder if q <= n - 3]
        out.append((b, want[-1] if l > .85 else ladder[max(0, min(range(len(ladder)), key=lambda i: abs(ladder[i] - n)) - down)], l, m))
    return out
def major(root): return {(root + s) % 12 for s in (0, 2, 4, 5, 7, 9, 11)}
def later(line, beats): return [(b + beats, n, l, m) for b, n, l, m in line]

class Riddim:
    """Drums, bass, a chopping guitar and piano, and a bubbling organ. `push` delays the
    sixteenths in between, for a shuffle."""
    def __init__(self, song, *, floor=33, top=77, push=.05, bass=1.34, skank=.72, organ=.54, keys=1):
        self.s, self.floor, self.top, self.push = song, floor, top, push
        self.kit = song.part(8, drums=True, level=1.18, reverb=.16, echo=.05, squash=3)
        self.hands = song.part(0, drums=True, level=.4, reverb=.2, pan=-.3)
        self.bass = song.part(33, level=bass, reverb=0, high=1300, squash=6)
        self.guitar = song.part(27, level=skank, reverb=.22, echo=.1, pan=.45, low=280, width=.3, tone=((520, 6, .7), (2200, -5, .8)))
        self.piano = song.part(keys, level=.42, reverb=.14, pan=-.45, low=300)
        self.organ = song.part(16, level=organ, reverb=.16, pan=-.15, width=1.2)
    def late(self, b):
        half = int(b * 2 + 1e-6) / 2; return b + self.push if abs(b - half - .25) < .02 else b
    def sing(self, part, line, vel=96, up=0): part.line([(self.late(b), n, l, m) for b, n, l, m in line], vel, up=up)
    def low(self, chords, *patterns, vel=104):
        """'R@0:.7 5@2:.5' is the root on the first beat and the fifth on the third."""
        for i, (at, l, c) in enumerate(chords):
            r = c.low(self.floor); r -= 12 if r > self.floor + 8 else 0
            for word in patterns[i % len(patterns)].split():
                where, q = word.split(':'); d, b = where.split('@'); b = float(b)
                n = c.third if d == '3' else (11 if c.kind.startswith('maj') else 10) if d == '7' else degrees[d]
                if b < l: self.bass.play(at + self.late(b), r + n, float(q), vel - (8 if b % 1 else 0))
    def chop(self, chords, vel=88, twice=False, piano=True):
        for at, l, notes in voicings(chords, self.top - 17, self.top, 3):
            for b in range(int(l)):
                strum(self.guitar, notes, at + b + .5, .13, vel, down=b % 2 == 0, spread=.006)
                if twice and b % 2: strum(self.guitar, notes, at + self.late(b + .75), .09, vel - 16, down=False, spread=.006)
                if piano: [self.piano.play(at + b + .5, n - 12, .14, vel - 8) for n in notes]
    def bubble(self, chords, vel=72):
        for at, l, notes in voicings(chords, self.top - 22, self.top - 5, 3):
            for b in range(int(l)):
                for q, x, long in ((.25, -16, .12), (.5, 8, .2), (.75, -8, .12)): [self.organ.play(at + self.late(b + q), n, long, vel + x) for n in (notes if q == .5 else notes[:2])]
    def beat(self, bars, style='drop', fill=True, vel=1., hands=True):
        s, k = self.s, dict(drop='....X.......X...', steppers='X...X...X...X...', rockers='X.....X.X.....X.')[style]
        n = bars - 1 if fill else bars
        s.drum(self.kit, n, dict(k=k, r='....X.......X...' if style != 'steppers' else '........X.......', s='................' if style != 'steppers' else '........o.......'), vel=vel)
        for bar in range(bars):
            for b in range(4):
                if bar >= n and b > 1: break
                for q, v in ((0, 88), (.25, 50 if (b + bar) % 2 else 0), (.5, 100), (.75, 58)):
                    if v: self.kit.play(bar * 4 + self.late(b + q), 46 if q == .5 and b == 3 and bar % 2 else 42, .2, v * vel)
        if fill:
            tom = ('........x.xx....', '............X...', '..............XX') if bars % 8 else ('........X..X....', '..........x...X.', '............X..X')
            s.drum(self.kit, 1, dict(k='....X.......X...', r='....X...........', t=tom[0], m=tom[1], f=tom[2]), at=n * 4, vel=vel)
        s.drum(self.kit, 1, dict(c='x...............'), vel=.75 * vel)
        if hands: s.drum(self.hands, bars, dict(x='o.o.o.o.o.o.o.o.', v='..x.......x.....', u='......xx......xx'))
    def band(self, chords, *patterns, bars=8, style='drop', vel=1., **k):
        self.chop(chords, 88 * vel, **k); self.bubble(chords, 74 * vel); self.low(chords, *patterns); self.beat(bars, style)
    def roll(self): self.s.drum(self.kit, 1, dict(t='X..X..X.........', m='........X..X....', f='............X.X.'))

# ---- Roots, in a minor key ----
def roots_of_the_rack():
    s = Song('Roots of the Rack', 73, seed=31, room='spring'); r = Riddim(s, floor=33, push=.07)
    tenor, bone = s.part(66, lead=True, level=.94, reverb=.28, echo=.2, tilt=1, pan=-.14, squash=3), s.part(57, level=.76, reverb=.28, echo=.2, tilt=1, pan=.2, squash=3)
    reed = s.part(22, lead=True, level=.88, reverb=.36, echo=.42, tilt=1); choir = s.part(53, level=.42, reverb=.4, width=1.4)
    verse, chorus = progression('Am|Am|Dm|Am|F|G|Am|Am'), progression('F|G|Am|Am|F|G|Em|Am'); scale = major(0)
    one, two = 'R@0:.7 R@1.5:.4 3@2:.4 5@2.5:.8 5@3.5:.35', 'R@0:.4 R@.75:.2 5@1.5:.4 7@2:.4 5@2.5:.4 3@3:.4 2@3.5:.4'
    a = tune('''-:1 E5:.5 D5:.5 C5:1 A4:1 | C5:.5 D5:.5 E5=:2 -:1 | -:1 F5:.5 E5:.5 D5:1 A4:1 | C5:.5 B4:.5 A4=:2 -:1 | -:1 C5:.5 D5:.5 E5:1 F5:1 | G5:.75 F5:.25 E5:.5 D5:.5 B4:1 -:1 | -:.5 C5:.5 D5:.5 E5:.5 G5:.5 E5:.5 D5:.5 C5:.5 | A4=:3 -:1''')
    b = tune('''A5:1.5 G5:.5 F5:1 C5:1 | B4:.5 D5:.5 G5:1.5 F5:.5 D5:1 | E5:1.5 D5:.5 C5:1 A4:1 | C5:.5 E5:.5 A5=:2 -:1 | A5:1 C6:1 A5:.5 G5:.5 F5:1 | G5:1 B5:.5 A5:.5 G5:1 D5:1 | E5:.5 G5:.5 B5:1 A5:.5 G5:.5 E5:1 | A5=:3 -:1''')
    def horns(line, chords, vel=98): r.sing(tenor, line, vel); r.sing(bone, under(line, scale, chords), vel - 10)
    s.move(0, 'Opening'); r.roll(); s.at += 4; r.band(verse[:4], one, two, bars=4); reed.line(tune('-:2 E5:.5 G5:.5 A5:1 | G5:.5 E5:.5 D5=:2 -:1 | -:1 F5:.5 A5:.5 G5:.5 F5:.5 D5:1 | E5=:3 -:1'), 92); s.move(4)
    s.move(0, 'Verse'); r.band(verse, one, two); r.sing(tenor, a, 96); s.move(8)
    r.band(verse, one, two); horns(a, verse); s.move(8)
    s.move(0, 'Chorus'); r.band(chorus, one, two, style='steppers'); horns(b, chorus, 104); hold(choir, chorus, 60, 77, 66, 3); s.move(8)
    s.move(0, 'Melodica'); r.band(verse, one, two); reed.line(tune('''-:.5 E5:.5 A5:.5 B5:.5 C6:1 B5:.5 A5:.5 | G5:.5 E5:.5 ~G5=:2 -:1 | -:.5 D5:.5 F5:.5 A5:.5 D6:1 C6:.5 A5:.5 | ~C6:.5 B5:.5 A5:.5 G5:.5 E5=:2 | F5:.25 G5:.25 A5:.5 C6:1 A5:.5 F5:.5 C5:1 | D5:.25 E5:.25 G5:.5 B5:1 D6:.5 B5:.5 G5:1 |
      E6:.5 D6:.5 C6:.5 A5:.5 G5:.5 E5:.5 D5:.5 C5:.5 | ~D5:.5 C5:.5 A4=:2 -:1'''), 98); s.move(8)
    s.move(0, 'Dub'); dub = progression('Am|Am|Dm|Am'); r.low(dub, one, two, vel=112); r.beat(4); [strum(r.guitar, n, q, .12, 98) for q, n in ((.5, (69, 72, 76)), (2.5, (69, 72, 76)), (8.5, (69, 74, 77)), (13.5, (69, 72, 76)))]; bone.line(tune("-:4 | -:2 E5':.5 E5':.5 D5':.5 C5':.5 | -:4 | -:1 A4:.5 C5:.5 D5:.5 E5:1.5"), 98); s.move(4)
    s.move(0, 'Chorus'); r.band(chorus, one, two, style='steppers'); horns(b, chorus, 106); hold(choir, chorus, 60, 77, 70, 3); s.move(8)
    s.move(0, 'Last verse'); r.band(verse, one, two); horns(a, verse, 102); reed.line([(q, n + 12, l, m) for q, n, l, m in a if q % 8 >= 4], 72); s.move(8)
    s.move(0, 'Ending'); r.band(progression('F|G|Em|Am'), one, two, bars=4); horns(tune("A5:1 C6:1 A5:.5 G5:.5 F5:1 | G5:1 B5:.5 A5:.5 G5:1 D5:1 | E5:.5 G5:.5 B5:1 A5:.5 G5:.5 E5:1 | A5=:4"), progression('F|G|Em|Am'), 100); s.move(4)
    r.bass.play(0, 33, 3, 104); strum(r.guitar, (57, 60, 64, 69), 0, 3, 92); [r.organ.play(0, n, 3.5, 88) for n in (57, 60, 64, 71)]; r.kit.play(0, 36, .2, 104); r.kit.play(0, 49, .2, 92); reed.line(tune('-:.5 E5:.5 G5:.5 A5=:2'), 84); s.move(1)
    return s

# ---- Dub: the band comes and goes, and the echo stays ----
def dub_in_the_gutter():
    s = Song('Dub in the Gutter', 70, seed=32, room='hall'); r = Riddim(s, floor=28, top=78, push=.06, bass=1.62, skank=.8, organ=.5)
    r.guitar.echo, r.guitar.reverb, r.piano.echo, r.kit.echo = .55, .4, .4, .12
    reed = s.part(22, lead=True, level=.98, reverb=.45, echo=.6, tilt=1); bone = s.part(57, lead=True, level=.8, reverb=.45, echo=.55, tilt=1, pan=.25, squash=3)
    rim = s.part(0, drums=True, level=.5, reverb=.6, echo=1., pan=.3); siren = s.part(synth=analog(.5, detune=(-4, 4), cut=1500, open=3800, sweep=.5, attack=.02, keep=.9, release=.3, vibrato=.9), level=.3, reverb=.5, echo=.8, pan=-.3)
    loop, lift = progression('Em|Em|Am|Em'), progression('C|D|Em|Em')
    deep, walk = 'R@0:.8 R@1:.3 5@1.5:.4 7@2:.4 8@2.5:.9', '8@0:.4 7@.5:.4 5@1:.8 3@2:.4 4@2.5:.4 3@3:.4 R@3.5:.4'
    hook = tune('''-:1 B4:.5 D5:.5 E5=:2 | G5:.5 F#5:.5 E5:.5 D5:.5 B4=:2 | -:1 C5:.5 E5:.5 A5:1 G5:1 | F#5:.5 G5:.5 E5=:3''')
    def throw(*at, notes=(71, 76, 79)): [strum(r.guitar, notes, q, .1, 104, spread=.005) for q in at]
    def drips(bars, seed):
        for k in range(bars): rim.play(k * 4 + (3.5, 1.25, 2.75, 3.25)[(k + seed) % 4], (37, 76, 37, 62)[(k + seed) % 4], .1, 104)
    s.move(0, 'Opening'); r.roll(); s.at += 4; r.low(loop, deep, walk); r.beat(4, hands=False); throw(.5, 8.5); drips(4, 0); s.move(4)
    s.move(0, 'Riddim'); r.band(repeat(loop, 2), deep, walk); r.sing(reed, hook, 98); r.sing(reed, later(hook, 16), 100); s.move(8)
    s.move(0, 'Drop'); r.low(repeat(loop, 2), deep, walk, vel=114); r.beat(8, hands=False); throw(.5, 6.5, 16.5, 22.5); throw(9.5, 25.5, notes=(69, 72, 76)); drips(8, 1); siren.line(tune('-:28 B5:.25 E6:.25 B5:.25 E6:.25 B5:.25 E6:.25'), 88); s.move(8)
    s.move(0, 'Horn'); r.band(repeat(lift, 2), deep, walk, style='steppers'); r.sing(bone, tune('''G4:1.5 E4:.5 G4:.5 C5:1.5 | A4:1.5 F#4:.5 A4:.5 D5:1.5 | B4:1 E5:.5 D5:.5 B4=:2 | -:4 | G4:.5 C5:.5 E5:1.5 D5:.5 C5:1 | A4:.5 D5:.5 F#5:1.5 E5:.5 D5:1 | E5:.5 G5:.5 E5:.5 D5:.5 B4=:2 | -:4'''), 100); s.move(8)
    s.move(0, 'Bass alone'); r.low(loop, deep, walk, vel=118); s.drum(r.kit, 4, dict(r='....X.......X...', h='..x...x...x...x.')); drips(4, 2); throw(2.5); r.sing(reed, tune('-:12 B4:.5 D5:.5 E5=:2'), 94); s.move(4)
    s.move(0, 'Riddim'); r.band(repeat(loop, 2), deep, walk); r.sing(reed, tune('''-:.5 E5:.5 G5:.5 A5:.5 B5=:2 | A5:.5 G5:.5 E5:.5 D5:.5 E5=:2 | -:.5 C5:.5 E5:.5 G5:.5 A5:1 C6:1 | B5:.5 G5:.5 E5=:3 | -:.5 B5:.5 D6:.5 B5:.5 E6=:2 | D6:.5 B5:.5 A5:.5 G5:.5 B5=:2 | A5:.5 G5:.5 E5:.5 C5:.5 E5:1 A4:1 | B4:.5 D5:.5 E5=:3'''), 100); bone.line(tune("-:14 B4':.5 B4':.5 A4':1 | -:14 E4':.5 G4':.5 E4':1"), 84); s.move(8)
    s.move(0, 'Deep dub'); r.low(repeat(loop, 2), deep, walk, vel=116); r.beat(4, hands=False, fill=False); s.drum(r.kit, 3, dict(k='....X.......X...', h='....x.......x...'), at=16); s.at += 28; r.roll(); s.at -= 28; throw(.5, 3.5, 12.5, 19.5); throw(8.5, 24.5, notes=(69, 72, 76)); drips(8, 3); r.sing(bone, tune('-:6 B4:.5 E5:1.5 | -:16 | -:2 G4:.5 A4:.5 B4:1'), 96); siren.line(tune('-:16 E6:.5 B5:.5 E6:.5 B5:.5'), 84); s.move(8)
    s.move(0, 'Horn'); r.band(repeat(lift, 2), deep, walk, style='steppers'); r.sing(bone, later(hook, 0), 96); r.sing(reed, tune('''-:2 G5:.5 E5:.5 G5:1 | -:2 A5:.5 F#5:.5 A5:1 | -:2 B5:.5 G5:.5 E5:1 | -:4 | E5:.5 G5:.5 C6:1.5 B5:.5 G5:1 | F#5:.5 A5:.5 D6:1.5 C6:.5 A5:1 | B5:.5 D6:.5 E6=:3 | -:4'''), 98); s.move(8)
    s.move(0, 'Ending'); r.low(loop, deep, walk, vel=108); r.beat(4, hands=False); throw(.5, 8.5); r.sing(reed, hook, 90); s.move(4); r.bass.play(0, 28, 3.5, 112); throw(0); r.kit.play(0, 36, .2, 108); r.kit.play(0, 49, .2, 84); rim.play(1.5, 37, .1, 100); s.move(1.5)
    return s

# ---- Ska: quick, with the whole horn line ----
def skank_you_very_much():
    s = Song('Skank You Very Much', 138, swing=.55, seed=33, room='club')
    kit = s.part(8, drums=True, level=1.05, reverb=.14, squash=3); bass = s.part(32, level=1.34, reverb=.02, squash=5, high=2600)
    guitar = s.part(27, level=.72, reverb=.12, pan=.45, low=300, width=.3, tone=((520, 5, .7), (2300, -4, .8))); piano = s.part(1, level=.6, reverb=.12, pan=-.4, low=260); organ = s.part(16, level=.46, reverb=.14, pan=-.15)
    trumpet, tenor, bone = s.part(56, lead=True, level=.86, reverb=.2, tilt=1, pan=.12, squash=3), s.part(66, lead=True, level=.9, reverb=.2, tilt=1, pan=-.18, squash=3), s.part(57, lead=True, level=.84, reverb=.2, tilt=1, pan=.3, squash=3)
    verse, bridge, scale = progression('F|F|Dm|Dm|Gm|C7|F|C7'), progression('Bb|Bb|F|F|G7|G7|C7|C7'), major(5)
    a = tune('''C5:.5 F5:.5 A5:1 C6:.5 A5:.5 F5:1 | G5:.5 A5:.5 G5:.5 F5:.5 D5':1 -:1 | D5:.5 F5:.5 A5:1 D6:.5 A5:.5 F5:1 | G5:.5 F5:.5 D5:.5 C5:.5 A4':1 -:1 | Bb4:.5 D5:.5 G5:1 Bb5:.5 A5:.5 G5:1 | E5:.5 G5:.5 C6:1 Bb5:.5 G5:.5 E5:1 | F5:.5 A5:.5 C6:.5 A5:.5 F5':1 C5':1 | ~C6=:2 -:2''')
    b = tune('''D6:1.5 C6:.5 Bb5:1 F5:1 | G5:.5 Bb5:.5 D6=:2 -:1 | C6:1.5 A5:.5 F5:1 C5:1 | F5:.5 A5:.5 C6=:2 -:1 | B5:1.5 A5:.5 G5:1 D5:1 | F5:.5 G5:.5 B5=:2 -:1 | C6':.5 C6':.5 -:.5 Bb5':1 G5':.5 E5':1 | C5:.5 D5:.5 E5:.5 G5:.5 C6':1 -:1''')
    def walk(chords):
        for i, (at, l, c) in enumerate(chords):
            r = c.low(29); nxt = chords[(i + 1) % len(chords)][2].low(29); same = nxt == r
            for q, n in enumerate((0, c.third, 7, 9 if same else nxt - r + (1 if nxt < r else -1))) if i % 2 == 0 else enumerate((12, 7, c.third, 2 if same else nxt - r + (1 if nxt < r else -1))): bass.play(at + q, r + n, .82, 102)
    def chop(chords, vel=88):
        for at, l, notes in voicings(chords, 60, 77, 3):
            for q in range(int(l)): strum(guitar, notes, at + q + .5, .16, vel, down=False, spread=.005); [(piano.play(at + q + .5, n, .2, vel - 6), organ.play(at + q + .5, n - 12, .22, vel - 12)) for n in notes]
    def beat(bars, ride=False): s.drum(kit, bars, {'k': '....X.......X...', 'r': '....X.......X...', ('d' if ride else 'h'): 'x.X.x.X.x.X.x.X.', 'p': '....x.......x...'}, skip=(bars - 1,)); s.drum(kit, 1, dict(k='X.......X.......', s='..x.X.x.X.x.X.XX', c='x...............', h='x.x.x...........'), at=(bars - 1) * 4)
    def rhythm(chords, bars=8, **k): walk(chords); chop(chords); beat(bars, **k)
    def section(line, chords, vel=100): trumpet.line(line, vel); tenor.line(under(line, scale, chords), vel - 8); bone.line([(q, n - 12, l, m) for q, n, l, m in line], vel - 8)
    s.move(0, 'Opening'); s.drum(kit, 1, dict(s='X.X.X...X.xxX.X.')); s.at += 4; rhythm(progression('F|Dm|Gm C7|F'), 4); section(tune("F5':1 A5':1 C6':1 -:1 | F5':1 A5':1 D6':1 -:1 | Bb5:.5 A5:.5 G5:1 E5:.5 G5:.5 Bb5:1 | A5':1 -:.5 C5':.5 F5':1 -:1"), progression('F|Dm|Gm C7|F'), 104); s.move(4)
    for vel in (98, 102): s.move(0, 'Horns'); rhythm(verse); section(a, verse, vel); s.move(8)
    s.move(0, 'Bridge'); rhythm(bridge, ride=True); section(b, bridge, 104); s.move(8); s.move(0, 'Horns'); rhythm(verse); section(a, verse, 102); s.move(8)
    s.move(0, 'Saxophone'); rhythm(verse, ride=True); tenor.line(tune('''F5:.5 G5:.5 A5:.5 C6:.5 D6:.5 C6:.5 A5:.5 F5:.5 | ~A5:1 G5:.5 F5:.5 C5=:2 | D5:.5 E5:.5 F5:.5 A5:.5 D6:1 C6:.5 A5:.5 | F5:.5 A5:.5 G5:.5 F5:.5 D5=:2 | G5:.5 A5:.5 Bb5:.5 D6:.5 F6:.5 D6:.5 Bb5:.5 G5:.5 | E5:.5 G5:.5 Bb5:.5 C6:.5 E6:1 C6:1 | ~F6:1 D6:.5 C6:.5 A5:.5 F5:.5 G5:.5 A5:.5 | G5:.5 E5:.5 C5:1 -:2'''), 104); s.move(8)
    rhythm(verse, ride=True); tenor.line(tune('''~C6:.5 C6:.5 A5:.5 C6:.5 ~C6:.5 C6:.5 A5:.5 F5:.5 | G5:.5 A5:.5 C6:.5 D6:.5 C6=:2 | ~D6:.5 D6:.5 A5:.5 D6:.5 ~D6:.5 D6:.5 A5:.5 F5:.5 | A5:.5 G5:.5 F5:.5 D5:.5 F5=:2 | Bb5:.5 G5:.5 D5:.5 G5:.5 Bb5:.5 D6:.5 G6:1 | E6:.5 C6:.5 Bb5:.5 G5:.5 E5:.5 G5:.5 C6:1 | A5:.5 C6:.5 F6:1 D6:.5 C6:.5 A5:.5 G5:.5 | E5=:2 -:2'''), 106); [p.line(tune("-:12 | -:2 F5':1 F5':1 | -:12 | -:2 E5':1 E5':1"), 84, up=u) for p, u in ((trumpet, 0), (bone, -12))]; s.move(8)
    s.move(0, 'Trombone'); rhythm(bridge); bone.line(tune('''~Bb4=:2 D5:1 F5:1 | ~D5:1 C5:.5 Bb4:.5 F4=:2 | ~A4=:2 C5:1 F5:1 | ~C5:1 A4:.5 G4:.5 F4=:2 | G4:.5 A4:.5 B4:1 D5:1 F5:1 | ~D5:1 B4:.5 A4:.5 G4=:2 | C5:.5 D5:.5 E5:1 G5:1 E5:1 | C5':1 E4':1 G4':1 C5':1'''), 106); s.move(8); rhythm(bridge, ride=True); section(b, bridge, 106); s.move(8)
    s.move(0, 'Piano'); rhythm(verse); piano.line(tune('''A5+C6:.5 A5+C6:.5 -:.5 A5+C6:.5 -:.5 G5+Bb5:.5 F5+A5:1 | C6:.5 A5:.5 F5:.5 G5:.5 A5+C6:1 -:1 | A5+D6:.5 A5+D6:.5 -:.5 A5+D6:.5 -:.5 G5+C6:.5 F5+A5:1 | D6:.5 C6:.5 A5:.5 F5:.5 D5+A5:1 -:1 | Bb5+D6:.5 G5:.5 Bb5+D6:.5 G5:.5 D6:.5 Bb5:.5 G5:1 | G5+C6:.5 E5:.5 G5+C6:.5 E5:.5 Bb5:.5 G5:.5 E5:1 | F5:.5 A5:.5 C6:.5 F6:.5 E6:.5 C6:.5 A5:.5 F5:.5 | G5+C6:1 G5+C6:1 -:2'''), 106); s.move(8)
    for vel in (104, 106): s.move(0, 'Last time'); rhythm(verse, ride=vel > 105); section(a, verse, vel); s.move(8)
    rhythm(bridge, ride=True); section(b, bridge, 108); s.move(8); rhythm(verse, ride=True); section(a, verse, 110); s.move(8)
    s.move(0, 'Ending'); rhythm(progression('Gm C7|F|Gm C7|F'), 4); section(tune("Bb5:.5 A5:.5 G5:1 E5:.5 G5:.5 Bb5:1 | A5':1 -:.5 C5':.5 F5':1 -:1 | Bb5:.5 A5:.5 G5:1 E5:.5 G5:.5 Bb5:1 | A5':1 C6':1 F6':1 -:1"), progression('Gm C7|F|Gm C7|F'), 108); s.move(4)
    [p.play(0, n, 1.4, 110) for p, n in ((trumpet, 81), (tenor, 72), (bone, 65), (bass, 29), (piano, 65), (piano, 69), (piano, 72), (organ, 60))]; strum(guitar, (65, 69, 72, 77), 0, 1.4, 96); kit.play(0, 36, .2, 112); kit.play(0, 49, .2, 104); s.move(1)
    return s

# ---- Rocksteady: slower than ska, and the guitar follows the bass ----
def sunday_spare():
    s = Song('Sunday Spare', 92, seed=34, room='plate'); r = Riddim(s, floor=31, top=78, push=.03, skank=.66, organ=.42)
    pluck = s.part(28, level=.6, reverb=.12, pan=.2, low=160); alto = s.part(65, lead=True, level=.94, reverb=.26, echo=.12, tilt=1, squash=3); oohs = s.part(53, level=.56, reverb=.36, width=1.5, pan=-.1); lead = s.part(17, lead=True, level=.74, reverb=.2, pan=-.2, drive=1.2)
    verse, bridge, scale = progression('G|Em|C|D|G|Em|C D|G'), progression('C|D|G|Em|C|D|G|G7'), major(7)
    one, two = 'R@0:.8 5@1:.4 6@1.5:.4 8@2:.4 6@2.5:.4 5@3:.7', 'R@0:.4 3@.5:.4 5@1:.9 3@2:.4 2@2.5:.4 R@3:.7'
    a = tune('''B4:1 D5:.5 B4:.5 G5:1.5 F#5:.5 | E5:1 D5:.5 B4:.5 G4:1 -:1 | C5:.5 D5:.5 E5:1 G5:.5 E5:.5 C5:1 | D5:1.5 E5:.5 D5:1 -:1 | B4:1 D5:.5 B4:.5 G5:1.5 A5:.5 | B5:1 A5:.5 G5:.5 E5:1 -:1 | E5:.5 G5:.5 C6:1 B5:.5 A5:.5 F#5:1 | G5=:3 -:1''')
    b = tune('''E5:.5 G5:.5 C6:1 B5:.5 A5:.5 G5:1 | A5:.5 B5:.5 A5:.5 F#5:.5 D5=:2 | B5:1 D6:.5 B5:.5 G5:1 D5:1 | E5:.5 G5:.5 B5=:2 -:1 | C6:1 B5:.5 A5:.5 G5:.5 E5:.5 C5:1 | F#5:.5 A5:.5 D6:1 C6:.5 B5:.5 A5:1 | G5:1 B5:.5 A5:.5 G5:.5 E5:.5 D5:1 | G5=:2 F5:1 D5:1''')
    def band(chords, bars=8, **k):
        start = len(r.bass.notes); r.band(chords, one, two, bars=bars, **k)
        for at, n, l, v, m in r.bass.notes[start:]: pluck.notes.append((at, n + 12, l * .7, v - 14, m))
    s.move(0, 'Opening'); r.roll(); s.at += 4; band(verse[:4], 4); lead.line(tune('G5:.5 A5:.5 B5:1 D6:.5 B5:.5 G5:1 | E5:.5 G5:.5 B5=:2 -:1 | C6:.5 B5:.5 G5:.5 E5:.5 G5=:2 | A5:.5 B5:.5 A5:.5 F#5:.5 D5=:2'), 88); s.move(4)
    s.move(0, 'Verse'); band(verse); r.sing(alto, a, 94); s.move(8); band(verse); r.sing(alto, a, 98); hold(oohs, verse, 62, 78, 74, 3); s.move(8)
    s.move(0, 'Bridge'); band(bridge, style='rockers'); r.sing(alto, b, 100); oohs.line(under(b, scale, bridge), 80); s.move(8)
    s.move(0, 'Verse'); band(verse); r.sing(alto, a, 100); hold(oohs, verse, 62, 78, 76, 3); s.move(8)
    s.move(0, 'Organ'); band(verse); lead.line(tune('''D5:.25 E5:.25 G5:.5 B5:.5 G5:.5 D6:1 B5:1 | G5:.5 E5:.5 B5:.5 G5:.5 E5=:2 | E5:.25 G5:.25 C6:.5 E6:.5 C6:.5 G5:1 E5:1 | F#5:.5 A5:.5 D6:.5 A5:.5 F#5=:2 | G5+B5:.5 G5+B5:.5 -:.5 G5+B5:.5 A5+C6:.5 B5+D6:1.5 | B5:.5 G5:.5 E5:.5 G5:.5 B5=:2 | C6:.5 E6:.5 G6:.5 E6:.5 D6:.5 C6:.5 A5:.5 F#5:.5 | G5=:3 -:1'''), 100); s.move(8)
    s.move(0, 'Bridge'); band(bridge, style='rockers'); r.sing(alto, b, 102); oohs.line(under(b, scale, bridge), 84); s.move(8)
    s.move(0, 'Breakdown'); r.low(verse[:4], one, two, vel=110); r.beat(4); hold(oohs, verse[:4], 62, 78, 84, 3); r.sing(alto, tune("-:2 B5:.5 D6:.5 B5:1 | -:4 | -:2 G5:.5 C6:.5 E6:1 | D6:.5 B5:.5 A5:1 -:2"), 92); s.move(4)
    s.move(0, 'Last verse'); band(verse, style='rockers'); r.sing(alto, a, 104); hold(oohs, verse, 62, 78, 80, 3); lead.line([(q + 2, n, .4, '') for q, _, n in ((0, 0, 86), (4, 0, 83), (8, 0, 84), (12, 0, 81))], 76); s.move(8)
    s.move(0, 'Ending'); band(progression('C D|G|C D|G'), 4); r.sing(alto, tune('E5:.5 G5:.5 C6:1 B5:.5 A5:.5 F#5:1 | G5=:2 -:2 | E5:.5 G5:.5 C6:1 D6:.5 C6:.5 A5:1 | B5=:4'), 98); s.move(4)
    r.bass.play(0, 31, 3, 100); strum(r.guitar, (62, 67, 71, 74), 0, 3, 90); [r.organ.play(0, n, 3, 84) for n in (62, 67, 71)]; alto.play(0, 79, 3, 92, '='); [oohs.play(0, n, 3, 80) for n in (67, 71, 74)]; r.kit.play(0, 36, .2, 100); r.kit.play(0, 49, .2, 86); s.move(1)
    return s

# ---- Lovers rock: the soft side ----
def lovers_lane():
    s = Song('Lovers Lane', 76, seed=35, room='plate'); r = Riddim(s, floor=33, top=78, push=.05, bass=1.26, skank=.56, organ=.4, keys=4)
    r.piano.level, r.piano.reverb = .66, .24
    sax, flute = s.part(64, lead=True, level=.88, reverb=.36, echo=.16, tilt=1, squash=3), s.part(73, lead=True, level=.8, reverb=.4, echo=.2, tilt=1, pan=.15); strings = s.part(48, level=.6, reverb=.4, width=1.4, low=200); oohs = s.part(53, level=.46, reverb=.42, width=1.5); bells = s.part(11, level=.42, reverb=.4, echo=.3, pan=-.3)
    verse, chorus, scale = progression('Dmaj7|Bm7|Em7|A7|Dmaj7|Bm7|Em7 A7|D6'), progression('Gmaj7|F#m7|Em7|A7|Gmaj7|F#m7 Bm7|Em7 A7|Dmaj7'), major(2)
    one, two = 'R@0:.9 R@1.5:.4 5@2:.8 8@3:.4 5@3.5:.4', 'R@0:.6 3@1:.4 5@1.5:.9 3@2.5:.4 2@3:.4 R@3.5:.4'
    a = tune('''F#5:1.5 E5:.5 D5:1 A4:1 | B4:.5 D5:.5 F#5=:2 -:1 | G5:1.5 F#5:.5 E5:1 B4:1 | C#5:.5 E5:.5 G5=:2 -:1 | F#5:1.5 A5:.5 D6:1 C#6:1 | B5:.5 A5:.5 F#5=:2 -:1 | E5:.5 G5:.5 B5:1 A5:.5 G5:.5 E5:1 | D5=:3 -:1''')
    b = tune('''B5:1.5 A5:.5 G5:1 F#5:1 | A5:1.5 G5:.5 F#5:1 C#5:1 | E5:.5 F#5:.5 G5:1 B5:1 D6:1 | C#6:1 B5:.5 A5:.5 E5=:2 | B5:1 D6:.5 B5:.5 G5:1 D5:1 | F#5:.5 A5:.5 C#6:1 D6:1 B5:1 | G5:.5 B5:.5 E6:1 D6:.5 C#6:.5 A5:1 | D6=:3 -:1''')
    def stars(chords): [bells.play(at + q, c.up(k, 74), .5, 70 - 5 * k) for at, l, c in chords if at % 8 == 4 for k, q in enumerate((2, 2.25, 2.5, 2.75))]
    s.move(0, 'Opening'); r.roll(); s.at += 4; r.band(verse[:4], one, two, bars=4, vel=.94); hold(strings, verse[:4], 62, 81, 66, 4); flute.line(tune('-:2 A5:.5 D6:.5 C#6:1 | B5:.5 A5:.5 F#5=:2 -:1 | -:2 B5:.5 D6:.5 E6:1 | C#6=:3 -:1'), 86); s.move(4)
    s.move(0, 'Verse'); r.band(verse, one, two, vel=.94); r.sing(sax, a, 92); stars(verse); s.move(8); r.band(verse, one, two, vel=.96); r.sing(sax, a, 96); hold(strings, verse, 62, 81, 66, 4); s.move(8)
    s.move(0, 'Chorus'); r.band(chorus, one, two, vel=1.); r.sing(sax, b, 100); oohs.line(under(b, scale, chorus), 78); hold(strings, chorus, 62, 81, 74, 4); stars(chorus); s.move(8)
    s.move(0, 'Flute'); r.band(verse, one, two, vel=.94); hold(strings, verse, 60, 78, 60, 4); flute.line(tune('''A5:.5 B5:.5 D6:1 F#6:.5 E6:.5 D6:1 | B5:.5 D6:.5 A5=:2 -:1 | B5:.5 D6:.5 G6:1 F#6:.5 E6:.5 D6:1 | E6:.5 C#6:.5 A5=:2 -:1 | D6:.25 E6:.25 F#6:.5 A6:1 F#6:.5 E6:.5 D6:1 | F#6:.5 D6:.5 B5=:2 -:1 | G5:.5 B5:.5 D6:.5 E6:.5 C#6:.5 E6:.5 G6:1 | F#6=:3 -:1'''), 94); s.move(8)
    s.move(0, 'Chorus'); r.band(chorus, one, two, style='rockers'); r.sing(sax, b, 102); oohs.line(under(b, scale, chorus), 82); hold(strings, chorus, 62, 81, 76, 4); s.move(8)
    s.move(0, 'Verse'); r.low(verse, one, two); r.beat(8, hands=False); hold(r.piano, verse, 57, 74, 78, 4); hold(strings, verse, 62, 81, 62, 4); r.sing(sax, a, 94); flute.line([(q + .5, n + 5 if n % 12 == 9 else n + 12, .8, m) for q, n, l, m in a if l >= 2], 68); s.move(8)
    s.move(0, 'Last chorus'); r.band(chorus, one, two, style='rockers'); r.sing(sax, b, 106); flute.line(later([(q, n + 12, l, m) for q, n, l, m in b if n < 86 and q % 8 >= 4], 0), 66); oohs.line(under(b, scale, chorus), 86); hold(strings, chorus, 62, 81, 82, 4); stars(chorus); s.move(8)
    s.move(0, 'Ending'); r.band(progression('Em7 A7|Dmaj7'), one, two, bars=2, vel=.9); sax.line(tune('G5:.5 B5:.5 E6:1 D6:.5 C#6:.5 A5:1 | F#5=:3 -:1'), 90); s.move(2)
    r.bass.play(0, 38, 3.5, 92); strum(r.guitar, (62, 66, 69, 73), 0, 3, 78); [strings.play(0, n, 4, 70) for n in (62, 66, 69, 73, 78)]; [r.piano.play(0, n, 4, 74) for n in (50, 57, 61, 66)]; r.kit.play(0, 49, .2, 66); r.kit.play(0, 36, .2, 84); [bells.play(.5 + k * .25, n, 1, 66) for k, n in enumerate((74, 78, 81, 85, 90))]; s.move(1.2)
    return s

# ---- Dancehall, on machines ----
def kingston_kingpin():
    s = Song('Kingston Kingpin', 94, seed=36, room='club')
    kit = s.part(drums=True, synth=drumbox(), level=1.3, reverb=.05, squash=4, loose=0); hands = s.part(0, drums=True, level=.46, reverb=.14, pan=.3)
    bass = s.part(synth=analog(.5, detune=(-4, 4), cut=300, open=1500, sweep=.09, decay=.35, keep=.6, release=.06, sub=.7, spread=.1), level=1.28, reverb=0, duck=.3, loose=0)
    stab = s.part(synth=analog(detune=(-9, 0, 9), cut=1500, open=5200, sweep=.08, decay=.15, keep=.3, release=.08), level=.6, reverb=.18, echo=.2, low=280, pan=-.25)
    lead = s.part(lead=True, synth=analog(.35, detune=(-6, 6), cut=2600, open=7000, sweep=.12, decay=.2, keep=.5, release=.1, vibrato=.2), level=.84, reverb=.16, echo=.26); steel = s.part(114, lead=True, level=.92, reverb=.24, echo=.2, pan=.1); brass = s.part(61, level=.62, reverb=.18, low=180); pad = s.part(synth=analog(detune=(-11, -4, 5, 12), cut=1700, open=1100, sweep=.6, attack=.3, keep=1, release=.5, spread=.95), level=.44, reverb=.3, low=200, duck=.25)
    loop, lift, scale = progression('Gm|Gm|Eb|F'), progression('Eb|F|Gm|Gm|Eb|F|D7|D7'), major(10)
    hook = tune('''D5:.75 D5:.75 F5:.5 D5:.75 C5:.75 Bb4:.5 | G4:.75 Bb4:.75 C5:.5 D5':1 -:1 | Eb5:.75 Eb5:.75 G5:.5 Eb5:.75 D5:.75 Bb4:.5 | C5:.75 A4:.75 C5:.5 F5':1 -:1 | D5:.75 D5:.75 F5:.5 G5:.75 F5:.75 D5:.5 | Bb5:.75 A5:.75 G5:.5 D5':1 -:1 | G5:.75 F5:.75 Eb5:.5 Bb5:.75 G5:.75 Eb5:.5 | F5:.75 A5:.75 C6:.5 A5':1 -:1''')
    sail = tune('''Bb5:1.5 G5:.5 Eb5:1 G5:1 | A5:1.5 F5:.5 C6:1 A5:1 | Bb5:.75 A5:.75 G5:.5 D5=:2 | -:2 D5:.5 G5:.5 A5:1 | Bb5:1.5 G5:.5 Eb6:1 D6:1 | C6:1.5 A5:.5 F5:1 A5:1 | F#5:.75 A5:.75 D6:.5 C6:1 A5:1 | D6=:2 -:2''')
    def low(chords, vel=108):
        for i, (at, l, c) in enumerate(chords):
            r = c.low(31); r -= 12 if r > 38 else 0
            for q, n, long in (((0, 0, .6), (.75, 0, .5), (1.5, 7, .4), (2, 0, .6), (2.75, c.third, .5), (3.5, 7, .4)) if i % 2 == 0 else ((0, 0, .6), (.75, 12, .5), (1.5, 10 if c.third == 3 else 9, .4), (2, 7, .6), (2.75, c.third, .5), (3.5, 2, .4))): bass.play(at + q, r + n, long, vel)
    def beat(bars, full=True, fill=True): s.drum(kit, bars, dict(k='X...X...X...X...' if full else 'X.......X.......', s='...X..X....X..X.', h='x.x.x.x.x.x.x.x.', l='............X...' if full else '................'), skip=(bars - 1,) if fill else ()); fill and s.drum(kit, 1, dict(k='X...X...X.......', s='...X..X.X.XXXXXX', h='x.x.x.x.........'), at=(bars - 1) * 4); s.drum(kit, 1, dict(c='x...............')); s.drum(hands, bars, dict(z='..x..x.x..x..x.x', w='x...x.....x.x...'), vel=.8)
    def stabs(chords, vel=92): [stab.play(at + q, n, .16, vel - (q % 1) * 8) for at, l, notes in voicings(chords, 60, 77, 3) for q in (.5, 1.5, 2.5, 3.5) for n in notes]
    def band(chords, bars=8, **k): low(chords); stabs(chords); beat(bars, **k)
    two = repeat(loop, 2)
    s.move(0, 'Opening'); stabs(loop); hold(pad, loop, 60, 77, 80, 3); s.drum(kit, 4, dict(s='...X..X....X..X.')); s.drum(hands, 4, dict(z='..x..x.x..x..x.x')); steel.line(tune("-:3 D5:.5 F5:.5 | G5=:3 -:1 | -:3 G5:.5 Bb5:.5 | A5=:2 -:2"), 88); s.move(4)
    s.move(0, 'Hook'); band(two); lead.line(hook, 100); s.move(8); band(two); lead.line(hook, 102); steel.line([(q, n + 12, l, m) for q, n, l, m in hook if q % 8 >= 4], 76); s.move(8)
    s.move(0, 'Steel drums'); band(lift); steel.line(sail, 98); hold(pad, lift, 60, 77, 86, 3); s.move(8); band(lift); steel.line(sail, 102); lead.line(under(sail, scale, lift), 74); hold(pad, lift, 60, 77, 90, 3); s.move(8)
    s.move(0, 'Riddim'); low(two, 114); beat(8, full=False); [[brass.play(k + q, n, .3, 100) for n in ns] for k in (0, 16) for q, ns in ((6.5, (62, 67, 70)), (7, (62, 67, 70)), (14.5, (60, 65, 69)), (15, (60, 65, 69)))]; s.move(8)
    s.move(0, 'Hook'); band(two); lead.line(hook, 106); steel.line(under(hook, scale, loop), 84); s.move(8)
    s.move(0, 'Solo'); band(lift); lead.line(tune('''G5:.25 Bb5:.25 Eb6:.5 D6:.5 Bb5:.5 G5:.5 F5:.5 Eb5':1 | A5:.25 C6:.25 F6:.5 Eb6:.5 C6:.5 A5:.5 G5:.5 F5':1 | G5:.25 Bb5:.25 D6:.5 G6:1 F6:.5 D6:.5 Bb5':1 | ~D6:.5 C6:.5 Bb5:.5 A5:.5 G5=:2 | Eb6:.25 D6:.25 Eb6:.5 G6:.5 Eb6:.5 Bb5:.5 G5:.5 Bb5':1 | F6:.25 Eb6:.25 F6:.5 A6:.5 F6:.5 C6:.5 A5:.5 C6':1 | D6:.5 F#5:.5 A5:.5 C6:.5 Eb6:.5 D6:.5 C6:.5 A5:.5 | F#5:.5 A5:.5 D6=:2 -:1'''), 104); hold(pad, lift, 60, 77, 86, 3); s.move(8)
    s.move(0, 'Steel drums'); band(lift); steel.line(sail, 106); lead.line(under(sail, scale, lift), 84); hold(pad, lift, 60, 77, 94, 3); s.move(8)
    s.move(0, 'Last hook'); band(two); lead.line(hook, 108); steel.line([(q, n + 12, l, m) for q, n, l, m in hook], 82); [[brass.play(k + q, n, .3, 98) for n in ns] for k in (0, 16) for q, ns in ((6.5, (62, 67, 70)), (7, (62, 67, 70)), (14.5, (60, 65, 69)), (15, (60, 65, 69)))]; s.move(8)
    s.move(0, 'Ending'); band(loop, 4); lead.line([x for x in hook if x[0] < 16], 104); s.move(4)
    bass.play(0, 31, 1, 112); [stab.play(0, n, .3, 100) for n in (62, 67, 70)]; [brass.play(0, n, .6, 104) for n in (62, 67, 70, 74)]; kit.play(0, 36, .2, 112); kit.play(0, 49, .2, 104); steel.line(tune('-:.5 G5:.25 Bb5:.25 D6:.25 G6:1.5'), 92); s.move(1)
    return s

order = ['roots_of_the_rack', 'skank_you_very_much', 'lovers_lane', 'dub_in_the_gutter', 'sunday_spare', 'kingston_kingpin']
