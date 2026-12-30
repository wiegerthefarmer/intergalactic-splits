"""The songs in the jukebox, written out part by part."""
from band import Song, Chord, progression, voicings, tune, pitch, analog, drumbox

def strum(part, chord, at, long, vel=80, down=True, spread=.018):
    """A chord on a guitar, one string after the other."""
    notes = sorted(chord, reverse=not down)
    for i, n in enumerate(notes): part.play(at + i * spread, n, long, vel - i * 2)
def hold(part, chords, low, high, vel=70, size=None, rootless=False, long=.97):
    for at, length, notes in voicings(chords, low, high, size, rootless):
        for n in notes: part.play(at, n, length * long, vel)
def rhythm(part, chords, low, high, hits, vel=80, size=None, rootless=False, long=.2):
    """Chords on the beats in `hits`: (beat in the bar, length or None, loudness)."""
    for at, length, notes in voicings(chords, low, high, size, rootless):
        for beat, held, v in hits:
            b = at // 4 * 4 + beat
            if at <= b < at + length:
                for n in notes: part.play(b, n, held or long, vel * v)
def repeat(chords, times):
    long = sum(c[1] for c in chords); return [(at + i * long, l, c) for i in range(times) for at, l, c in chords]
ROLL = dict(s='...............o', t='........X.X.....', m='...........XX...', f='..............XX')

# ---- 1. Synthwave: the song from the title screen, in full ----
def neon_lanes():
    s = Song('Intergalactic Splits', 116, seed=11, room='hall')
    kit = s.part(drums=True, synth=drumbox(), level=1.28, reverb=.05, squash=4, loose=0)
    bass = s.part(synth=analog(detune=(-6, 6), cut=420, open=2600, sweep=.12, decay=.3, keep=.55, release=.05, sub=.35, spread=.15), level=.88, reverb=0, duck=.45, loose=0)
    pad = s.part(synth=analog(detune=(-12, -5, 0, 6, 11), cut=2600, open=1300, sweep=.8, attack=.28, keep=1, release=.5, spread=.95), level=.62, reverb=.3, duck=.3, low=170)
    arp = s.part(synth=analog(.5, detune=(0,), cut=1900, open=7500, sweep=.1, decay=.12, keep=.25, release=.06), level=.5, reverb=.16, echo=.5, pan=.3, low=250)
    pluck = s.part(lead=True, synth=analog(.25, detune=(-4, 4), cut=2400, open=8000, sweep=.14, decay=.3, keep=.35, release=.2, vibrato=.12), level=.62, reverb=.25, echo=.45, pan=-.12)
    lead = s.part(lead=True, synth=analog(detune=(-8, 0, 8), cut=4400, open=8500, sweep=.25, attack=.015, keep=.85, release=.14, vibrato=.22, spread=.4), level=.92, reverb=.24, echo=.42, low=200)
    high = s.part(synth=analog(.5, detune=(-6, 6), cut=2400, open=3600, attack=.02, keep=.8, release=.15, vibrato=.18, spread=.9), level=.42, reverb=.3, echo=.4, low=400)
    hook = tune('''E5:1.5 D5:.5 C5:1 D5:1 | C5:1.5 A4:.5 A4:2 | A4:1 C5:1 D5:1.5 C5:.5 | B4:1.5 C5:.5 B4:1 G#4:1 |
      E5:1.5 G5:.5 E5:1 D5:1 | C5:1.5 D5:.5 C5:1 A4:1 | G4:1 C5:1 E5:1.5 F5:.5 | D5:2 B4:1 D5:1 |
      F5:1.5 E5:.5 C5:1 F5:1 | G5:1.5 F5:.5 D5:1 G5:1 | A5:3 G5:.5 E5:.5 | A5:3.5 -:.5''')
    verse = tune('''-:1 E5:.5 D5:.5 C5:1 A4:1 | C5:1.5 B4:.5 A4:2 | -:1 C5:.5 D5:.5 C5:1 A4:1 | F4:1.5 G4:.5 A4:2 |
      -:1 G4:.5 A4:.5 C5:1 E5:1 | D5:1.5 C5:.5 G4:2 | -:1 B4:.5 C5:.5 D5:1 B4:1 | G4:1.5 A4:.5 B4:2 |
      -:1 E5:.5 D5:.5 C5:1 E5:1 | A5:1.5 G5:.5 E5:2 | -:1 F5:.5 E5:.5 C5:1 A4:1 | C5:1.5 D5:.5 C5:2 |
      -:1 D5:.5 E5:.5 F5:1 D5:1 | A5:1 F5:1 D5:2 | -:1 E5:.5 D5:.5 B4:1 G#4:1 | B4:1 D5:1 E5:2''')
    loop, chorus = progression('Am|F|C|G'), progression('Am|F|Dm|E|Am|F|C|G|F|G|Am|Am')
    long = progression('Am|Am|F|F|C|C|G|G|Am|Am|F|F|Dm|Dm|E|E')
    def bassline(chords, vel=92, busy=True):
        for at, length, c in chords:
            low = c.low(33)
            for i in range(int(length * 2)): bass.play(at + i / 2, low + (12 if busy and i % 4 == 3 else 7 if busy and i % 8 == 7 else 0), .42, vel + (8 if i % 2 == 0 else 0))
    def climb(chords, vel=80):
        for at, length, c in chords:
            for i in range(int(length * 4)): arp.play(at + i / 4, c.up([0, 1, 2, 3, 2, 1, 2, 3][i % 8], 69), .17, vel + (12 if i % 4 == 0 else 0))
    def beat(bars, full=True, fill=True):
        s.drum(kit, bars, dict(k='X...X...X...X...', s='....X.......X...', h='..x...x...x...x.' if not full else 'o.x.o.x.o.x.o.xo'))
        if full: s.drum(kit, bars, dict(l='....o.......o...', o='..............o.' if bars < 3 else '................'))
        if fill: s.drum(kit, 1, dict(t='........XX......', m='..........XX....', f='............XXXX'), at=(bars - 1) * 4, vel=.9)
        s.drum(kit, 1, dict(c='X' + '.' * 15), vel=.85)
    # Opening
    s.move(0, 'Opening'); climb(repeat(loop, 2)); hold(pad, repeat(loop, 2), 55, 74, 70); s.drum(kit, 4, dict(k='x...x...x...x...'), at=16, vel=.7); s.drum(kit, 1, dict(t='....X.X.........', m='........X.X.....', f='............X.XX'), at=28); s.move(8)
    s.move(0, 'Groove'); climb(repeat(loop, 2), 74); hold(pad, repeat(loop, 2), 55, 74, 76); bassline(repeat(loop, 2)); beat(8); s.move(8)
    s.move(0, 'Verse'); hold(pad, long, 55, 74, 72); bassline(long, 88); climb(long[8:], 60); pluck.line(verse, 92); beat(16, False); s.move(16)
    s.move(0, 'Chorus'); hold(pad, chorus, 57, 76, 92); climb(chorus, 74); bassline(chorus, 98); lead.line(hook, 96); beat(12); s.move(12)
    s.move(0, 'Break'); climb(loop, 78); hold(pad, loop, 55, 74, 70); bassline(loop, 86); s.drum(kit, 4, dict(k='X...X...X...X...', h='..x...x...x...x.')); s.move(4)
    s.move(0, 'Second verse'); hold(pad, long[8:], 55, 74, 74); bassline(long[8:], 90); climb(long[8:], 62); pluck.line([n for n in verse if n[0] >= 32], 94, at=-32); high.line([(b, n + (3 if (n % 12) in (9, 4, 11, 2) else 4), l, m) for b, n, l, m in verse if b >= 32 and l >= 1], 66, at=-32); beat(8); s.move(8)
    s.move(0, 'Chorus'); hold(pad, chorus, 57, 76, 94); climb(chorus, 76); bassline(chorus, 98); lead.line(hook, 98); high.line([n for n in hook if n[0] >= 16], 74, up=12); beat(12); s.move(12)
    bridge = progression('F|G|Em|Am|F|G|E|E'); s.move(0, 'Bridge'); hold(pad, bridge, 53, 76, 88); climb(bridge, 66)
    pluck.line(tune('A4:2 C5:2 | B4:2 D5:2 | G4:2 B4:2 | A4:3 E4:1 | C5:2 F5:2 | D5:2 G5:2 | G#5:4 | B5:4'), 96); bassline(bridge[4:], 84, False)
    s.drum(kit, 4, dict(k='x...x...x...x...'), at=16, vel=.8); s.drum(kit, 1, dict(s='o...o...x...x...'), at=24); s.drum(kit, 1, dict(s='o.o.x.x.xxxxXXXX'), at=28); s.move(8)
    s.move(0, 'Last chorus')
    for turn in range(2):
        hold(pad, chorus, 57, 79, 98); climb(chorus, 80); bassline(chorus, 102); lead.line(hook, 102); high.line(hook, 80, up=12); beat(12); s.move(12)
        if turn == 0: break
    s.move(0, 'Ending'); climb(repeat(loop, 2), 72); hold(pad, repeat(loop, 2), 55, 74, 76); bassline(loop, 88); s.drum(kit, 4, dict(k='X...X...X...X...', h='..x...x...x...x.', s='....X.......X...')); pluck.line(tune('E5:1.5 D5:.5 C5:1 D5:1 | C5:1.5 A4:.5 A4:2 | -:4 | -:4 | E5:1.5 D5:.5 C5:1 D5:1 | C5:1.5 A4:.5 A4:6'), 84); s.move(8)
    for n in (45, 57, 64, 69, 72): pad.play(0, n, 6, 84)
    s.drum(kit, 1, dict(c='X...............', k='X...............')); s.move(1)
    return s

# ---- 2. Rock and roll ----
def rack_em_up():
    s = Song("Rack 'Em Up", 174, swing=.58, seed=12, room='club')
    kit = s.part(8, drums=True, level=1.15, reverb=.12, squash=3)
    bass = s.part(32, level=1.12, reverb=.03, low=40, squash=5)
    piano = s.part(1, level=.95, reverb=.12, pan=-.35, squash=3)
    guitar = s.part(27, level=.72, reverb=.16, pan=.45, cab=True, drive=2.2)
    sax = s.part(66, lead=True, level=1.12, reverb=.18, squash=4, drive=1.2, tilt=1)
    horns = s.part(61, level=.6, reverb=.16, pan=.15, low=180)
    solo = s.part(27, lead=True, level=1.05, reverb=.2, echo=.14, pan=.18, cab=True, drive=4.5, tilt=1)
    blues = progression('A7|A7|A7|A7|D7|D7|A7|A7|E7|D7|A7|E7')
    head = tune('''A4:.5 C5:.5 C#5:1 E5:.5 F#5:1 E5:.5 | C#5:.5 A4':1 -:2.5 | A4:.5 C5:.5 C#5:1 E5:.5 F#5:1 E5:.5 | G5:.5 F#5:.5 E5':1 -:2 |
      A4:.5 C5:.5 D5:1 F#5:.5 A5:1 F#5:.5 | D5:.5 A4':1 -:2.5 | A4:.5 C5:.5 C#5:1 E5:.5 F#5:1 E5:.5 | C#5:.5 A4':1 -:2.5 |
      B4:.5 D5:.5 E5:1 G#5:.5 B5!:1 G#5:.5 | A4:.5 C5:.5 D5:1 F#5:.5 A5!:1 F#5:.5 | E5:.5 C5:.5 C#5:.5 A4:1.5 -:1 | E5:.5 E5:.5 D5:.5 C5:.5 B4:.5 A4':1.5''')
    def boogie(chords, vel=98):
        for i, (at, length, c) in enumerate(chords):
            low = c.low(33); walk = [0, 4, 7, 9] if i % 2 == 0 or chords[i - 1][2].root != c.root else [10, 9, 7, 4]
            for b, n in enumerate(walk): bass.play(at + b, low + n, .82, vel + (6 if b % 2 == 0 else 0))
    def chop(chords, vel=80):
        for at, length, c in chords:
            shape_ = [n for n in voicings([(0, 4, c)], 55, 69, 3, True)[0][2]]
            for b in (1, 3): strum(guitar, shape_, at + b, .3, vel)
            guitar.play(at + 2.5, shape_[0], .2, vel - 20)
    def comp(chords, vel=74):
        for at, length, c in chords:
            top = voicings([(0, 4, c)], 60, 76, 3)[0][2]
            for b, v in ((.5, 0), (1.5, 6), (2.5, 0), (3, -12), (3.5, 6)): [piano.play(at + b, n, .3, vel + v) for n in top]
            for b in range(4): piano.play(at + b, c.low(40) + [0, 7, 9, 7][b], .5, vel - 8)
    def beat(bars, fill=True, ride=False, vel=1.):
        s.drum(kit, bars, {'k': 'X...x.x.' if not ride else 'X.x.X.x.', 's': '..X...X.', ('d' if ride else 'h'): 'x.xoxoxo'}, vel=vel, skip=(bars - 1,) if fill else ())
        if fill: s.drum(kit, 1, dict(k='X...X...', s='..XxxXXX', c='........'), at=(bars - 1) * 4, vel=vel)
        s.drum(kit, 1, dict(c='X.......'), vel=.8 * vel)
    def stabs(chords):
        for at, length, c in chords:
            for n in voicings([(0, 4, c)], 58, 74, 3, True)[0][2]: horns.play(at + 1.5, n, .3, 90); horns.play(at + 3, n, .75 if at % 8 else .3, 84)
    def right(at, c, kind, vel=96):
        """What the pianist's right hand does for a bar."""
        r = c.low(72)
        if kind == 'hammer':
            for i in range(8): [piano.play(at + i / 2, r + n, .32, vel + (8 if i % 2 else 0)) for n in ((3 if i % 4 == 0 else 4), 7, 12)]
        elif kind == 'triplets':
            for i in range(12): piano.play(at + i / 3, r + [12, 7, 4][i % 3], .3, vel + (8 if i % 3 == 0 else -4))
        elif kind == 'tremolo':
            for i in range(16): piano.play(at + i / 4, r + [0, 12][i % 2], .22, vel - 6 + i % 2 * 6); piano.play(at + i / 4, r + [4, 7][i % 2], .22, vel - 10)
        else: piano.line(tune(kind), vel, at=at)
    # Opening: the guitar calls, the band falls in.
    s.move(0, 'Opening'); solo.line(tune("~F#5:.5 E5+A5:.5 E5+A5:.5 E5+A5:.5 ~F#5:.5 E5+A5:.5 E5+A5:.5 E5+A5:.5 | ~F#5:.5 E5+A5:.5 G5:.5 E5:.5 D5:.5 C5:.5 C#5:.5 A4:.5 | A4:.5 C5:.5 C#5:.5 E5:.5 F#5:.5 A5:.5 F#5:.5 E5:.5 | E5':1 -:3"), 100)
    s.drum(kit, 1, dict(s='....x.xx', k='X.......'), at=8); s.drum(kit, 1, dict(s='X.XxXXXX', k='X...X...'), at=12); [bass.play(12, 40, .5, 110), [piano.play(12, n, .5, 104) for n in (52, 64, 68, 74)]]; s.move(4)
    for turn in range(2):
        s.move(0, 'Tune'); boogie(blues); chop(blues); beat(12); sax.line(head, 100)
        if turn: stabs(blues)
        for bar, lick in ((1, '-:1.5 A5+C#6:.5 A5+C#6:.5 G5+C6:.5 E5+A5:1'), (3, '-:2 E6:.5 C6:.5 C#6:.5 A5:.5'), (5, '-:1.5 A5+D6:.5 A5+D6:.5 F#5+C6:.5 D5+A5:1'), (7, '-:1.5 A5+C#6:.5 A5+C#6:.5 G5+C6:.5 E5+A5:1')): right(bar * 4, blues[bar][2], lick, 90)
        s.move(12)
    s.move(0, 'Piano solo')
    for turn, plan in enumerate(((0, 'hammer'), (1, 'C#6:.5 A5:.5 G5:.5 E5:.5 D5:.5 C5:.5 C#5:.5 A4:.5'), (2, 'triplets'), (3, 'A5:.5 C6:.5 C#6:.5 E6:.5 G6:.5 E6:.5 C#6:.5 A5:.5'), (4, 'hammer'), (5, 'F#6:.5 D6:.5 C6:.5 A5:.5 F#5:.5 D5:.5 F5:.5 F#5:.5'), (6, 'triplets'), (7, "A5+C#6+E6':1 -:.5 A5+C#6+E6':1 -:.5 A5+C#6+E6':1"), (8, 'hammer'), (9, 'hammer'), (10, 'E6:.5 C6:.5 C#6:.5 A5:.5 G5:.5 E5:.5 C5:.5 C#5:.5'), (11, "A4':1 E5:.5 F5:.5 F#5:.5 G5:.5 G#5:.5 E5:.5")), 0): right(plan[0] * 4, blues[plan[0]][2], plan[1], 100)
    boogie(blues); chop(blues, 70); beat(12); s.move(12)
    for bar, kind in enumerate(('tremolo', 'tremolo', 'E6+G6:.5 E6+G6:.5 E6+A6:.5 E6+G6:.5 C#6+E6:.5 A5+C#6:.5 G5+C6:.5 A5+C#6:.5', "E6:.5 D6:.5 C6:.5 A5:.5 G5':1 A5:1", 'tremolo', 'tremolo', 'triplets', 'triplets', 'hammer', 'hammer', 'C#6:.5 E6:.5 A6:.5 E6:.5 C6:.5 A5:.5 G5:.5 E5:.5', "A5+E6+A6':1 -:3")): right(bar * 4, blues[bar][2], kind, 104)
    boogie(blues, 102); chop(blues, 76); stabs(blues[:8]); beat(12, ride=True); s.move(12)
    s.move(0, 'Stop time')
    for bar in range(4):
        [bass.play(bar * 4, 33 + 12, .4, 112), kit.play(bar * 4, 36, .2, 112), kit.play(bar * 4, 38, .2, 104), kit.play(bar * 4 + 2.5, 38, .2, 50 if bar < 3 else 100)]; [piano.play(bar * 4, n, .4, 104) for n in (57, 61, 64, 67)]; [horns.play(bar * 4, n, .35, 96) for n in (57, 61, 67)]
    s.drum(kit, 4, dict(p='..x...x.')); sax.line(head, 104); boogie([(c[0], c[1], c[2]) for c in blues[4:]]); chop(blues[4:]); comp(blues[4:]); s.at += 16; beat(8); s.at -= 16; s.move(12)
    s.move(0, 'Guitar solo')
    solo.line(tune('''~F#5:.5 E5+A5:.5 E5+A5:.5 ~F#5:.5 E5+A5:.5 E5+A5:.5 ~F#5:.5 E5+A5:.5 | G5:.5 A5:.5 G5:.5 E5:.5 D5:.5 C5:.5 C#5:.5 A4:.5 | -:.5 A4:.5 C5:.5 C#5:.5 E5:1 F#5:.5 E5:.5 | ~A5=:2.5 G5:.5 E5:1 |
      ~A5:.5 F#5+A5:.5 F#5+A5:.5 ~A5:.5 F#5+A5:.5 F#5+A5:.5 ~A5:.5 F#5+A5:.5 | C6:.5 A5:.5 F#5:.5 D5:.5 F5:.5 D5:.5 C5:.5 A4:.5 | C#5:.5 E5:.5 G5:.5 A5:.5 ~C6:1 A5:1 | G5:.5 E5:.5 C5:.5 C#5:.5 A4':2 |
      ~G#5:.5 E5+B5:.5 E5+B5:.5 ~G#5:.5 E5+B5:.5 E5+B5:.5 D5:.5 B4:.5 | ~F#5:.5 D5+A5:.5 D5+A5:.5 ~F#5:.5 D5+A5:.5 D5+A5:.5 C5:.5 A4:.5 | A4:.5 C5:.5 C#5:.5 E5:.5 G5:.5 E5:.5 C#5:.5 A4:.5 | E5':1 E5:.5 G5:.5 G#5:.5 B5:.5 D6:1'''), 104); boogie(blues); comp(blues, 70); beat(12); s.move(12)
    solo.line(tune('''~E6=:3 D6:.5 C6:.5 | A5:.5 C6:.5 A5:.5 G5:.5 E5:1 -:1 | ~E6:1 ~E6:1 ~E6:1 D6:.5 C6:.5 | C#6:.5 A5:.5 G5:.5 E5:.5 G5:.5 A5:1.5 |
      ~F#6=:2 D6:.5 C6:.5 A5:1 | F#5:.5 A5:.5 C6:.5 D6:.5 F6:.5 D6:.5 C6:.5 A5:.5 | E5+A5:.5 E5+A5:.5 E5+A5:.5 G5:.5 E5+A5:.5 E5+A5:.5 E5+A5:.5 G5:.5 | E5+A5:.5 G5:.5 E5:.5 D5:.5 C#5:.5 A4:1.5 |
      B5:.5 D6:.5 E6:.5 D6:.5 B5:.5 G#5:.5 E5:.5 D5:.5 | A5:.5 C6:.5 D6:.5 C6:.5 A5:.5 F#5:.5 D5:.5 C5:.5 | C#5:.5 E5:.5 A5:.5 C#6:.5 ~E6:1 C#6:.5 A5:.5 | A5!:2 -:2'''), 108); boogie(blues, 102); comp(blues, 76); stabs(blues[4:]); beat(12, ride=True); s.move(12)
    s.move(0, 'Breakdown'); boogie(blues, 104); s.drum(kit, 8, dict(l='..X...X.', k='X...X...', h='o.o.o.o.')); s.drum(kit, 4, dict(l='..X...X.', k='X...X...', s='o.X.o.Xo'), at=32); s.drum(kit, 1, dict(s='..XXXXXX'), at=44)
    sax.line(tune("A3:.5 C4:.5 C#4':1 -:2 | -:4 | A3:.5 C4:.5 C#4':1 -:2 | G4:.5 E4:.5 C4:.5 A3':.5 -:2 | A3:.5 C4:.5 D4':1 -:2 | -:4 | A3:.5 C4:.5 C#4':1 -:2 | -:4 | E4:.5 G4:.5 G#4:1 B4:.5 D5:1 B4:.5 | D4:.5 F4:.5 F#4:1 A4:.5 C5:1 A4:.5 | ~E5=:4 | ~E5!=:3.5 -:.5"), 98); [right(b * 4, blues[b][2], '-:2 E5+A5:.5 G5:.5 E5+A5:1', 84) for b in (1, 5, 7)]; s.move(12)
    for turn in range(2):
        s.move(0, 'Tune'); boogie(blues, 104); chop(blues, 84); comp(blues, 82); stabs(blues); beat(12, ride=True, fill=not turn); sax.line(head, 106)
        if turn: [right(b * 4, blues[b][2], k, 92) for b, k in ((1, 'tremolo'), (3, 'triplets'), (5, 'tremolo'), (7, 'triplets'))]; solo.line(tune('-:4 | -:1.5 E5+A5:.5 E5+A5:.5 G5:.5 E5:1 | -:4 | -:1.5 E5+A5:.5 ~F#5:.5 E5+A5:.5 E5:1 | -:4 | -:1.5 F#5+A5:.5 F#5+A5:.5 C6:.5 A5:1'), 92)
        s.move(12)
    s.move(0, 'Ending'); end = tune("A4:.5 C5:.5 C#5:.5 E5:.5 G5:.5 F#5:.5 F5:.5 E5:.5 | A5':1 -:.5 G#5':.5 A5!:4"); sax.line(end, 108); solo.line(end, 100)
    for b, n in ((0, 33), (1, 37), (2, 38), (3, 39), (4, 40), (5.5, 44), (6, 45)): bass.play(b, n, .9 if b < 6 else 3, 106)
    for b, notes, l in ((4, (57, 61, 64, 67), .5), (5.5, (56, 60, 63, 66), .3), (6, (57, 61, 64, 67, 71), 3.5)): [p.play(b, n, l, 100) for n in notes for p in (piano, horns)]
    s.drum(kit, 1, dict(s='x.xxx.xx', k='X...X...')); [kit.play(b, k, .3, 116) for b, k in ((4, 36), (4, 38), (5.5, 36), (5.5, 38), (6, 36), (6, 49), (6, 57))]; s.move(3)
    return s

# ---- 3. Disco ----
def seven_ten_split():
    s = Song('Seven Ten Split', 117, swing=.52, seed=13, room='plate')
    kit = s.part(8, drums=True, level=1.25, reverb=.07, squash=4)
    hands = s.part(0, drums=True, level=.62, reverb=.16, pan=.12)
    bass = s.part(33, level=1.18, reverb=.01, squash=6, drive=1.3, duck=.15)
    chank = s.part(28, bank=8, level=.6, reverb=.08, pan=-.6, low=300, squash=4)
    clav = s.part(7, level=.55, reverb=.08, pan=.55, low=220, squash=3, high=6500)
    keys = s.part(4, level=.62, reverb=.15, pan=-.2, width=1.4)
    strings = s.part(48, lead=True, level=.92, reverb=.3, width=1.3, low=220)
    brass = s.part(61, level=.85, reverb=.2, pan=.1, low=150, squash=3)
    sax = s.part(65, lead=True, level=.98, reverb=.24, echo=.14, tilt=1, squash=3)
    bells = s.part(11, level=.42, reverb=.3, pan=.35)
    groove, lift = progression('Dm9|G13|Dm9|G13'), progression('Bbmaj7|C|Am7|Dm7|Bbmaj7|C|Asus4|A7')
    chorus = progression('Gm7|C9|Fmaj7|Bbmaj7|Em7b5|A7|Dm9|Dm9|Gm7|C9|Fmaj7|Bbmaj7|Em7b5|A7|Dm9|Dm9')
    def funk(chords, vel=100):
        for i, (at, length, c) in enumerate(chords):
            r = c.low(34) if c.low(34) < 44 else c.low(28); line = [(0, 0, .4), (.75, 0, .2), (1, 12, .25), (1.5, 0, .2), (1.75, 10 if c.third == 3 or '9' in c.kind or '7' in c.kind else 9, .2), (2, 12, .3), (2.75, 7, .2), (3, 0, .3), (3.5, 12, .2), (3.75, 10 if c.third == 3 else 9, .2)] if i % 2 == 0 else [(0, 0, .4), (.75, 0, .2), (1, 12, .25), (1.75, 7, .2), (2, 0, .3), (2.5, 3 if c.third == 3 else 4, .2), (2.75, 5, .2), (3, 7, .3), (3.5, 10 if c.third == 3 else 9, .2), (3.75, 11 if c.third == 4 else 7, .2)]
            for b, n, l in line: bass.play(at + b, r + n, l, vel + (10 if b % 1 == 0 else -6))
    def octaves(chords, vel=100):
        for i, (at, length, c) in enumerate(chords):
            r = c.low(33); nxt = chords[(i + 1) % len(chords)][2].low(33)
            for b in range(int(length) * 2): bass.play(at + b / 2, r + (12 if b % 2 else 0), .34, vel + (0 if b % 2 else 8))
            if c.root != chords[(i + 1) % len(chords)][2].root: bass.play(at + length - .25, nxt + (1 if nxt > r else -1), .2, vel - 8)
    def scratch(chords, vel=84):
        for at, length, c in chords:
            v = voicings([(0, 4, c)], 62, 77, 3, True)[0][2]
            for b, l, q in ((0, .12, 0), (.5, .1, -22), (.75, .16, 6), (1.25, .1, -20), (1.5, .16, 4), (2.25, .12, 0), (2.5, .1, -20), (2.75, .16, 6), (3.25, .1, -18), (3.5, .2, 2)): strum(chank, v, at + b, l, vel + q, spread=.006, down=(b * 4) % 2 == 0)
    def clavinet(chords, vel=80):
        for i, (at, length, c) in enumerate(chords):
            r = c.low(50); q = 10 if c.third == 3 or '7' in c.kind or '13' in c.kind else 9
            for b, n in ((0, 0), (.5, 12), (.75, 0), (1.5, q), (1.75, 12), (2.25, 0), (2.75, 7), (3, q), (3.25, 12), (3.75, q)): clav.play(at + b, r + n, .15, vel + (8 if b % 1 == 0 else 0))
    def beat(bars, fill=True, vel=1., open_=True):
        s.drum(kit, bars, dict(k='X...X...X...X...', s='....X.......X..o', h='xo..xo..xo..xo..', o='..x...x...x...x.' if open_ else '................'), vel=vel, skip=(bars - 1,) if fill else ())
        if fill: s.drum(kit, 1, dict(k='X...X...X...X...', s='....X..xx.xxXXXX', o='..x...x.........'), at=(bars - 1) * 4, vel=vel)
        s.drum(kit, 1, dict(c='X...............'), vel=.85 * vel)
        s.drum(hands, bars, dict(a='o.xoo.xoo.xoo.xo', l='....x.......x...'))
    def congas(bars): s.drum(hands, bars, dict(v='....x.....xx....', u='x.....x.......x.', j='..o.....o...o...'))
    verse = tune('''-:.5 A4:.5 C5:.5 D5:1 C5:.5 D5':1 | -:.5 F5:.5 E5:.5 D5:1.5 B4':1 | -:.5 A4:.5 C5:.5 D5:1 F5:.5 G5':1 | F5:.5 E5:.5 D5:1 B4:2 |
      -:.5 A4:.5 C5:.5 D5:1 C5:.5 D5':1 | -:.5 F5:.5 G5:.5 A5:1.5 F5':1 | -:.5 A5:.5 G5:.5 F5:1 D5:.5 F5':1 | E5:.5 F5:.5 E5:.5 D5:.5 B4:2''')
    theme = tune('''D5:1.5 F5:.5 G5:1 A5:1 | Bb5:1.5 A5:.5 G5:1 E5:1 | C5:1.5 E5:.5 F5:1 G5:1 | A5:1.5 G5:.5 F5:1 D5:1 | Bb4:1.5 D5:.5 E5:1 G5:1 | C#5:1 E5:1 G5:1 A5:1 | F5:3 E5:.5 D5:.5 | A5:3 -:1 |
      D5:1.5 F5:.5 G5:1 A5:1 | Bb5:1.5 A5:.5 G5:1 E5:1 | C5:1.5 E5:.5 F5:1 G5:1 | A5:1.5 Bb5:.5 C6:1 D6:1 | E6:1.5 D6:.5 Bb5:1 G5:1 | A5:1 C#6:1 E6:1 G6:1 | F6:3 E6:.5 D6:.5 | D6:3 -:1''')
    def hits(chords, kind=0):
        for i, (at, length, c) in enumerate(chords):
            v = voicings([(0, 4, c)], 60, 77, 3, True)[0][2]
            for b, l in (((3.5, .2), (3.75, .2)) if kind == 0 else ((1.5, .3), (2.5, .2), (2.75, .5))):
                if kind or i % 2: [brass.play(at + b, n, l, 100) for n in v]
    s.move(0, 'Opening'); beat(8, open_=False); congas(8); [funk(groove), scratch(groove, 78)]; s.at += 16; funk(groove); scratch(groove); clavinet(groove); s.at -= 16
    strings.swell(24, 7.5, 40, 120); [strings.play(24 + i * .5, n, .55, 80) for i, n in enumerate((62, 64, 65, 67, 69, 71, 72, 74, 76, 77, 79, 81, 83, 84, 86, 88))]; s.move(8); strings.swell(0, 1, 110, 110)
    for turn in range(2):
        s.move(0, 'Verse'); two = repeat(groove, 2); beat(8); congas(8); funk(two); scratch(two); hold(keys, two, 55, 74, 72, 4, True); hits(two); sax.line(verse, 96)
        if turn: clavinet(two, 76)
        s.move(8)
        s.move(0, 'Lift'); beat(8); octaves(lift); scratch(lift, 76); hold(keys, lift, 55, 74, 78, 4); hold(strings, lift, 67, 84, 74, 3)
        brass.line(tune("-:2 F4+A4+D5:.5 -:1.5 | -:2 G4+C5+E5:.5 -:1.5 | -:2 G4+C5+E5:.5 -:1.5 | -:2 A4+D5+F5:.5 -:1.5 | -:2 F4+A4+D5:.5 -:1.5 | -:2 G4+C5+E5:.5 -:1.5 | A4+D5+E5:3.5 -:.5 | A4+C#5+E5:1 -:.5 A4+C#5+G5:.5 A4+C#5+G5:1.5 -:.5"), 96); s.move(8)
        s.move(0, 'Chorus'); beat(16); congas(16); octaves(chorus, 104); scratch(chorus, 80); hold(keys, chorus, 55, 74, 74, 4, True); strings.line(theme, 96, long=.98); strings.line([n for n in theme if n[0] >= 32], 80, up=-12, long=.98); hits(chorus, 1)
        [bells.line(tune(t), 84, at=b) for b, t in ((28, 'D6:.5 F6:.5 A6:.5 F6:.5 D6:2'), (60, 'D6:.5 F6:.5 A6:.5 D7:.5 A6:2'))]; s.move(16)
        if not turn: s.move(0, 'Groove'); beat(4); congas(4); funk(groove); scratch(groove); clavinet(groove); hits(groove); s.move(4)
    s.move(0, 'Breakdown'); s.drum(kit, 8, dict(k='X...X...X...X...', h='o.x.o.x.o.x.o.x.')); congas(8); s.drum(hands, 8, dict(l='....x.......x...', a='o.xoo.xoo.xoo.xo')); two = repeat(groove, 2); funk(two, 106); clavinet(two, 84); s.at += 16; scratch(groove, 72); s.at -= 16
    sax.line(tune('''-:4 | -:4 | -:2 A5:.5 C6:.5 D6':1 | -:4 | D5:.5 F5:.5 G5:.5 Ab5:.5 A5:1 C6:1 | ~D6=:3 C6:.5 A5:.5 | C6:.5 A5:.5 G5:.5 F5:.5 G5:.5 F5:.5 D5:.5 C5:.5 | D5:1 F5:.5 G5:.5 ~A5=:2'''), 102); s.drum(kit, 1, dict(s='o.o.x.x.x.xxXXXX'), at=28); s.move(8)
    s.move(0, 'Last chorus'); beat(16); congas(16); octaves(chorus, 106); scratch(chorus, 84); clavinet(chorus, 70); hold(keys, chorus, 55, 74, 78, 4, True); strings.line(theme, 102, long=.98); strings.line(theme, 84, up=-12, long=.98); hits(chorus, 1)
    sax.line(tune('''-:4 | -:4 | -:2 C6:.5 D6:.5 C6':1 | -:4 | -:4 | -:2 A5:.5 C#6:.5 E6:1 | ~F6=:3 D6:1 | C6:.5 A5:.5 F5:.5 D5:.5 F5:1 G5:1 | -:4 | -:4 | -:2 C6:.5 D6:.5 F6':1 | -:4 | -:4 | -:2 E6:.5 D6:.5 C#6:1 | ~D6=:4 | A5:.5 C6:.5 D6:3'''), 92); s.move(16)
    s.move(0, 'Ending'); beat(4, fill=False); congas(4); funk(groove); scratch(groove); clavinet(groove); strings.line(tune('D6:4 | B5:4 | D6:4 | F6:2 E6:2'), 88); hits(groove); s.move(4)
    for p, notes in ((bass, (38,)), (keys, (57, 60, 64, 65)), (strings, (62, 69, 74, 77, 81)), (brass, (62, 65, 69, 72))): [p.play(0, n, .5, 112) for n in notes]
    [kit.play(0, k, .3, 118) for k in (36, 38, 49, 57)]; s.move(1)
    return s

# ---- 4. Arena rock ----
def thunder_alley():
    s = Song('Thunder Alley', 138, seed=14, room='plate')
    kit = s.part(16, drums=True, level=1.42, reverb=.16, squash=5, loose=.004)
    bass = s.part(34, level=1.02, reverb=.01, drive=2.2, squash=6)
    walls = [s.part(27, level=.72, reverb=.06, pan=side * .92, cab=True, drive=7.5, width=.2, loose=.009) for side in (-1, 1)]
    mutes = [s.part(28, level=.62, reverb=.05, pan=side * .88, cab=True, drive=7, width=.2, loose=.007) for side in (-1, 1)]
    lead = s.part(27, lead=True, level=1.02, reverb=.22, echo=.26, cab=True, drive=11, tilt=1, squash=5, width=.3)
    twin = s.part(27, level=.62, reverb=.22, echo=.2, cab=True, drive=11, tilt=1, squash=5, pan=.35, width=.3)
    organ = s.part(18, level=.5, reverb=.2, low=200, width=1.3)
    crowd = s.part(0, drums=True, level=.7, reverb=.5, loose=.014, width=1.4)
    def power(at, root, long, vel=100):
        for g in walls: [g.play(at, root + n, long, vel) for n in (0, 7, 12)]
    def chug(at, root, vel=96):
        for g in mutes: [g.play(at, root + n, .2, vel) for n in (0, 7)]
    E2, G2, A2, B2, C3, D3 = (pitch(n) for n in ('E2', 'G2', 'A2', 'B2', 'C3', 'D3'))
    def riff(bars):
        """Two bars: chugging on E, answered by chords."""
        for bar in range(0, bars, 2):
            a = bar * 4; turn = bar % 4 == 2
            power(a, E2, .9, 112); [chug(a + b, E2, 100 if b % 1 == 0 else 86) for b in (1, 1.5, 2, 2.25, 2.5)]; power(a + 3, G2, .45); power(a + 3.5, A2, .95)
            [chug(a + 4 + b, E2) for b in (.5, 1, 1.5)]; power(a + 6, *((D3, .45) if not turn else (C3, .95))); power(a + 6.5 if not turn else a + 7, *((B2, .95) if not turn else (D3, .9)))
            if not turn: chug(a + 7.5, E2)
            for b, n, l in ((0, E2, .9), (1, E2, .4), (1.5, E2, .4), (2, E2, .2), (2.25, E2, .2), (2.5, E2, .4), (3, G2, .45), (3.5, A2, .95), (4.5, E2, .4), (5, E2, .4), (5.5, E2, .4)) + (((6, D3, .45), (6.5, B2, .95), (7.5, E2, .4)) if not turn else ((6, C3, .95), (7, D3, .9))): bass.play(a + b, n - 12 if n > 45 else n, l, 104)
    def drive_(chords, vel=100):
        for at, long, c in chords:
            r = c.low(40); power(at, r, long * .96, vel)
            for i in range(int(long * 2)): bass.play(at + i / 2, c.low(28), .42, 100 + (6 if i % 2 == 0 else 0))
    def beat(bars, kind='rock', fill=True):
        grooves = dict(rock=dict(k='X.....x.X.x.....', s='....X.......X...', h='X.x.X.x.X.x.X.x.'), wide=dict(k='X.....x.x.x...x.', s='....X.......X...', d='X.x.X.x.X.x.X.x.', b='................'), half=dict(k='X.........x.....', s='........X.......', d='x...x...x...x...'))
        s.drum(kit, bars, grooves[kind], skip=(bars - 1,) if fill else ())
        if fill: s.drum(kit, 1, dict(k='X.....x.X...X...', s='....X.XXXX......', t='..........XX....', m='............XX..', f='..............XX'), at=(bars - 1) * 4)
        s.drum(kit, 1, dict(c='X...............'))
    chorus = progression('G|D|Em|C|G|D|Em|C D')
    song = tune('''B4:1.5 D5:.5 G5:2 | F#5:1.5 E5:.5 D5:2 | E5:1.5 G5:.5 B5:1.5 A5:.5 | G5:3 E5:1 | D5:1.5 G5:.5 B5:2 | A5:1.5 G5:.5 F#5:1 D5:1 | E5:1 G5:1 B5:1 D6:1 | C6:1.5 B5:.5 A5:2 |
      B4:1.5 D5:.5 G5:2 | F#5:1.5 E5:.5 D5:2 | E5:1.5 G5:.5 B5:1.5 A5:.5 | G5:3 E5:1 | D5:1.5 G5:.5 B5:2 | A5:1.5 G5:.5 F#5:1 D5:1 | E5:1 G5:1 ~B5=:2 | A5:1 G5:1 F#5:1 D5:1''')
    talk = tune('''-:2 E4:.5 G4:.5 A4:.5 B4:.5 | ~D5:1 B4:.5 A4:1 -:1.5 | -:2 B4:.5 A4:.5 G4:.5 A4:.5 | E4:2.5 -:1.5 | -:2 E4:.5 G4:.5 A4:.5 B4:.5 | ~D5:1 E5:.5 D5:1 -:1.5 | -:1 G5:.5 E5:.5 D5:.5 B4:.5 A4:.5 G4:.5 | ~B4=:3 -:1''')
    rise = progression('C|D|C|D'); climb = tune('E5:1 G5:.5 E5:.5 C5:2 | F#5:1 A5:.5 F#5:.5 D5:2 | G5:1 A5:.5 G5:.5 E5:1 G5:1 | A5:1 B5:1 C6:1 D6:1')
    s.move(0, 'Opening'); s.at += 16; s.drum(kit, 4, dict(h='x...x...x...x...', k='X...............')); s.drum(kit, 1, dict(s='....X.X.XXXXXXXX'), at=12); s.at -= 16; riff(8); s.move(8)
    s.move(0, 'Riff'); riff(4); beat(4); hold(organ, progression('Em|Em|Em|C D'), 60, 76, 70, 3); s.move(4)
    for turn in range(2):
        s.move(0, 'Verse'); riff(8); beat(8); lead.line(talk, 96); s.move(8)
        if not turn: riff(8); beat(8); lead.line(talk, 98); twin.line([n for n in talk if n[0] >= 16], 80, up=-5); hold(organ, progression('Em|Em|Em|C D|Em|Em|Em|C D'), 60, 76, 66, 3); s.move(8)
        s.move(0, 'Rise'); drive_(rise); beat(4); lead.line(climb, 100); hold(organ, rise, 62, 79, 78, 3); s.move(4)
        s.move(0, 'Chorus'); both = repeat(chorus, 2); drive_(both, 108); beat(8, 'wide'); s.at += 32; beat(8, 'wide'); s.at -= 32; lead.line(song, 104); hold(organ, both, 62, 81, 84, 4); twin.line([(b, n - (3 if n % 12 in (2, 7, 11, 6) else 4), l, m) for b, n, l, m in song if b >= 32], 86); s.move(16)
        if not turn: s.move(0, 'Riff'); riff(4); beat(4); s.move(4)
    s.move(0, 'Solo'); under = repeat(progression('Em|C|G|D'), 4); drive_(under, 98); beat(8, 'rock'); s.at += 32; beat(8, 'wide'); s.at -= 32; hold(organ, under, 60, 77, 72, 3)
    lead.line(tune('''~B5=:3 A5:.5 G5:.5 | ~E5:1.5 G5:.5 E5:1 D5:.5 B4:.5 | D5:.5 G5:.5 ~B5:1.5 A5:.5 G5:.5 B5:.5 | ~A5=:3 -:1 |
      E5:.25 G5:.25 A5:.25 B5:.25 D6:.5 B5:.5 ~E6=:2 | D6:.5 C6:.5 B5:.5 G5:.5 E5:.5 G5:.5 A5:.5 B5:.5 | D6:.5 B5:.5 G5:.5 B5:.5 D6:.5 E6:.5 D6:.5 B5:.5 | ~A5:1 F#5:.5 A5:.5 D6=:2 |
      E6:.25 D6:.25 B5:.25 A5:.25 B5:.25 A5:.25 G5:.25 E5:.25 G5:.25 E5:.25 D5:.25 B4:.25 D5:.5 E5:.5 | G5:.25 A5:.25 B5:.25 D6:.25 E6:.5 D6:.5 ~G6=:2 | ~G6:1 E6:.5 D6:.5 B5:.5 D6:.5 E6:1 | ~F#6=:3 D6:.5 E6:.5'''), 106)
    for bar, (_, _, c) in enumerate(under[12:]):
        for i in range(24 if bar < 3 else 12): lead.play(48 + bar * 4 + i / 6, c.up([0, 1, 2, 3, 2, 1][i % 6], 71), .15, 100); twin.play(48 + bar * 4 + i / 6, c.up([1, 2, 3, 4, 3, 2][i % 6], 71), .15, 90)
    lead.line(tune('~A6!=:2'), 112, at=62); twin.line(tune('~F#6=:2'), 96, at=62); s.move(16)
    s.move(0, 'Stomp')
    for bar in range(8): [crowd.play(bar * 4 + b, k, .3, 112) for b, k in ((0, 36), (0, 41), (1, 36), (1, 41), (2, 39), (2, 38))]
    s.drum(kit, 8, dict(k='X...X...........', f='x...x...........', s='........X.......'), vel=.9); [power(b, r, 1.9, 96) for b, r in ((16, E2), (20, G2), (24, A2), (28, C3), (30, D3))]; [bass.play(b, r - (12 if r > 45 else 0), 1.9, 104) for b, r in ((16, E2), (20, G2), (24, A2), (28, C3), (30, D3))]
    lead.line(tune('-:4 | -:4 | -:4 | -:4 | ~B5:1.5 A5:.5 G5:2 | ~D6:1.5 B5:.5 A5:2 | ~E6=:4 | G6:1 F#6:1 E6:1 D6:1'), 98); s.drum(kit, 1, dict(s='....X.X.XXXXXXXX'), at=28); s.move(8)
    s.move(0, 'Last chorus')
    drive_(both, 112); beat(8, 'wide'); s.at += 32; beat(8, 'wide'); s.at -= 32; lead.line(song, 108); twin.line([(b, n - (3 if n % 12 in (2, 7, 11, 6) else 4), l, m) for b, n, l, m in song], 92); hold(organ, both, 64, 83, 90, 4); s.move(16)
    s.move(0, 'Ending'); riff(3); beat(3, fill=False); s.at += 12
    for b, r in ((0, C3), (1, D3)): power(b, r, .9, 112); bass.play(b, r - 12, .9, 110); kit.play(b, 36, .2, 116); kit.play(b, 38, .2, 116); kit.play(b, 49, .2, 104)
    power(2, E2, 6, 118); bass.play(2, 28, 6, 112); lead.line(tune('~E6!=:6'), 104, at=2); [kit.play(2, k, .3, 120) for k in (36, 49, 57)]; [organ.play(2, n, 6, 90) for n in (64, 67, 71, 76)]; s.drum(kit, 1, dict(f='....xxxxXXXX....', s='....x.x.xxxx....'), at=4); s.at -= 12; s.move(5)
    return s

# ---- 5. Surf ----
def hang_ten_pins():
    s = Song('Hang Ten Pins', 164, seed=15, room='spring')
    kit = s.part(8, drums=True, level=1.3, reverb=.06, squash=4)
    bass = s.part(34, level=1.05, reverb=.02, squash=5, high=2600)
    twang = s.part(27, lead=True, level=1.08, reverb=.45, drive=1.3, low=100, squash=3, loose=.004, width=.3, tone=((230, 9, .6), (1900, -7, .7), (4200, -3, 1)))
    chop = s.part(27, level=.66, reverb=.3, pan=-.55, low=180, width=.3, tone=((420, 7, .6), (2000, -7, .7)))
    organ = s.part(17, level=.5, reverb=.2, pan=.4, low=200)
    sax = s.part(66, lead=True, level=1.02, reverb=.2, drive=1.4, tilt=1, squash=4, pan=.1)
    sea = progression('Em|Em|D|D|C|C|B7|B7|Em|Em|D|D|C|B7|Em|Em'); sun = progression('G|G|C|C|G|G|D|D|G|G|C|Am|G|D|G|B7')
    wave = tune('''E4:2 F#4:1 G4:1 | A4:1 G4:1 F#4:1 E4:1 | D4:2 E4:1 F#4:1 | G4:1 F#4:1 E4:1 D4:1 | C4:2 D4:1 E4:1 | F#4:1 E4:1 D4:1 C4:1 | B3:2 D#4:1 F#4:1 | B4:2 A4:1 F#4:1 |
      E4:2 F#4:1 G4:1 | B4:1 A4:1 G4:1 E4:1 | D4:2 F#4:1 A4:1 | D5:1 C5:1 A4:1 F#4:1 | C5:1 B4:1 A4:1 G4:1 | F#4:1 A4:1 G4:1 D#4:1 | E4:4 | E4:2 -:2''')
    beach = tune('''B4:1 D5:1 G5:1.5 F#5:.5 | E5:1 D5:1 B4:2 | C5:1 E5:1 G5:1.5 A5:.5 | G5:1 E5:1 C5:2 | B4:1 D5:1 G5:1.5 F#5:.5 | E5:1 D5:1 B4:1 G4:1 | A4:1 B4:.5 A4:.5 F#4:1 A4:1 | D5:3 -:1 |
      B4:1 D5:1 G5:1.5 F#5:.5 | E5:1 D5:1 B4:2 | C5:1 E5:1 G5:1.5 A5:.5 | C6:1 B5:1 A5:1 E5:1 | D5:1 G5:1 B5:1 G5:1 | A5:1 F#5:1 D5:1 F#5:1 | G5:3 -:1 | B4:.5 D#5:.5 F#5:.5 A5:.5 B5':1 -:1''')
    def pick(part, notes, up=0, vel=94, at=0):
        """Every note is picked again and again, sixteen to the bar."""
        for b, n, l, m in notes:
            for i in range(int(l * 4)): part.play(at + b + i / 4, n + up, .23, vel + (14 if i == 0 else 4 if i % 2 == 0 else -8))
    def low(chords, up=0):
        for at, length, c in chords:
            r = c.low(28) + up
            for b, n in ((0, 0), (1, 0), (1.5, 0), (2, 7), (3, 0), (3.5, 7 if c.third == 3 else 4)): bass.play(at + b, r + n, .45, 102 if b % 2 == 0 else 90)
    def strums(chords, up=0, vel=82):
        for at, length, notes in voicings(chords, 55, 72, 3):
            for b, l in ((1, .3), (1.5, .3), (3, .5)): strum(chop, [n + up for n in notes], at + b, l, vel, down=b != 1.5)
    def beat(bars, ride=False, fill=True):
        s.drum(kit, bars, {'k': 'X...x...X...x...', 's': '....X.X.....X...', ('d' if ride else 'h'): 'X.x.X.x.X.x.X.x.'}, skip=(bars - 1,) if fill else ())
        if fill: s.drum(kit, 1, dict(k='X...X...X...X...', s='xoxoXoxo........', t='........XoXo....', f='............XxXX'), at=(bars - 1) * 4)
        s.drum(kit, 1, dict(c='X...............'))
    s.move(0, 'Opening')
    for i in range(32): twang.play(i / 8 * 1.0, pitch('E5') - i, .13, 108 - i // 2)
    twang.play(4, 40, 4, 112); s.drum(kit, 2, dict(f='XoxoXoxoXoxoXoxo'), at=8, vel=.85); s.drum(kit, 1, dict(m='XoxoXoxo........', t='........XxXx....', s='............XXXX'), at=12); pick(twang, tune('E3:4 | E3:2 G3:1 A3:1'), at=8, vel=88); s.move(4)
    s.move(0, 'Wave'); low(sea); beat(16); pick(twang, wave); s.at += 32; strums(sea[:8]); s.at -= 32; s.move(16)
    s.move(0, 'Bigger wave'); low(sea); strums(sea); beat(16, ride=True); pick(twang, wave, 12); hold(organ, sea, 59, 76, 78, 3); s.move(16)
    s.move(0, 'Beach'); low(sun); strums(sun); beat(16); twang.line(beach, 104); hold(organ, sun, 59, 76, 70, 3); s.move(16)
    s.move(0, 'Wave'); low(sea); strums(sea); beat(16, ride=True); pick(twang, wave); sax.line(tune('''-:4 | -:2 E4:.5 G4:.5 B4':1 | -:4 | -:2 D4:.5 F#4:.5 A4':1 | -:4 | -:2 C5:.5 B4:.5 G4':1 | -:4 | ~F#5=:2 D#5:1 B4:1 | -:4 | -:2 B4:.5 D5:.5 E5':1 | -:4 | -:2 A4:.5 C5:.5 D5':1 | G4:1 E4:1 C5:1 E5:1 | D#5:1 F#5:1 A5:1 F#5:1 | ~E5=:4 | E5:2 -:2'''), 96); s.move(16)
    s.move(0, 'Drums')
    for bar in range(8):
        accents = [0, 3, 6, 8, 11, 14] if bar % 2 == 0 else [0, 3, 6, 10, 12, 14]
        for i in range(16): kit.play(bar * 4 + i / 4, 43 if bar < 6 or i < 4 else 47 if i < 8 else 50 if i < 12 else 38, .2, (118 if i in accents else 58) + bar)
        kit.play(bar * 4, 36, .2, 116); kit.play(bar * 4 + 2, 36, .2, 104)
    [bass.play(b * 8, 28, 1.6, 104) for b in range(4)]; pick(twang, tune('B3:2 C4:1 D#4:1 | E4:1 F#4:1 G4:1 A4:1'), at=24, vel=92); s.move(8)
    s.move(0, 'Saxophone'); low(sea); strums(sea, vel=86); beat(16); hold(organ, sea, 59, 76, 76, 3)
    sax.line(tune('''~B4!=:3 G4:.5 B4:.5 | D5:.5 E5:.5 D5:.5 B4:.5 G4:1 E4:1 | ~A4=:3 F#4:.5 A4:.5 | D5:.5 C5:.5 A4:.5 F#4:.5 D4:2 | E4:.5 G4:.5 C5:.5 E5:.5 ~G5=:2 | F#5:.5 E5:.5 D5:.5 C5:.5 B4:1 G4:1 | F#4:.5 A4:.5 B4:.5 D#5:.5 ~F#5=:2 | A5:1 F#5:.5 D#5:.5 B4:2 |
      ~E5!:1 ~E5:1 ~E5:1 D5:.5 B4:.5 | E5:.5 D5:.5 B4:.5 A4:.5 G4:.5 A4:.5 B4:1 | ~D5:1 ~D5:1 ~D5:1 C5:.5 A4:.5 | D5:.5 E5:.5 F#5:.5 A5:.5 ~A5=:2 | G5:.5 E5:.5 C5:.5 E5:.5 G5:1 E5:1 | F#5:.5 D#5:.5 B4:.5 D#5:.5 F#5:1 A5:1 | ~G5!=:4 | E5:3 -:1'''), 106); pick(twang, [(b, n, l, m) for b, n, l, m in wave if b % 8 < 2], vel=70); s.move(16)
    s.move(0, 'Beach'); low(sun); strums(sun); beat(16, ride=True); twang.line(beach, 108); hold(organ, sun, 62, 79, 80, 3); sax.line([(b, n - 12, l, m) for b, n, l, m in beach if l >= 1 and b % 2 == 0], 72); s.move(16)
    s.move(0, 'Last wave'); low(sea, 2); strums(sea, 2, 88); beat(16, ride=True); pick(twang, wave, 14, 100); hold(organ, [(a, l, Chord(dict(Em='F#m', D='E', C='D', B7='C#7')[c.name])) for a, l, c in sea], 61, 78, 82, 3); sax.line([(b, n + 2, l, m) for b, n, l, m in wave if l >= 1], 84); s.move(16)
    s.move(0, 'Ending'); pick(twang, tune('F#4:1 A4:1 C#5:1 E5:1 | F#5:1 E5:1 C#5:1 B4:1'), vel=104); s.drum(kit, 2, dict(k='X...X...X...X...', f='XoxoXoxoXoxoXoxo', s='............XXXX')); [bass.play(b, 30, .9, 104) for b in range(8)]
    for p, notes in ((bass, (30,)), (chop, (54, 61, 66, 69, 73)), (organ, (66, 69, 73, 78)), (twang, (42, 54)), (sax, (66,))): [p.play(8, n, 5, 110) for n in notes]
    [kit.play(8, k, .3, 118) for k in (36, 38, 49, 57)]; s.move(3)
    return s

# ---- 6. A slow dance. Three notes to the beat ----
def last_frame():
    s = Song('Last Frame of the Night', 69, seed=16, room='hall')
    kit = s.part(40, drums=True, level=1.1, reverb=.16)
    bass = s.part(32, level=1.12, reverb=.04, low=38, squash=4)
    piano = s.part(0, level=.86, reverb=.18, pan=-.25)
    guitar = s.part(26, level=.62, reverb=.25, pan=.45)
    oohs = s.part(53, level=.82, reverb=.34, width=1.3, low=160)
    aahs = s.part(52, level=.6, reverb=.4, width=1.4, low=200)
    sax = s.part(66, lead=True, level=1.18, reverb=.28, echo=.08, tilt=1, squash=3)
    vibes = s.part(11, lead=True, level=.62, reverb=.32, pan=.2)
    strings = s.part(49, level=.66, reverb=.35, width=1.4, low=200)
    T = 1 / 3
    first = progression('C Am|F G|C Am|F G|C C7|F Fm|C Am|F G'); second = progression('C Am|F G|C Am|F G|C C7|F Fm|Dm7 G7|C C7'); home = progression('C Am|F G|C Am|F G|C C7|F Fm|Dm7 G7|C G7')
    middle = progression('F|C|F|C C7|F|C Am|D7|G7')
    one = '''G4:2/3 C5:1/3 E5:4/3 D5:1/3 C5:1/3 A4:1 | C5:2/3 A4:1/3 F4:1 ~G4=:2 | G4:2/3 C5:1/3 E5:4/3 F5:1/3 E5:1/3 C5:1 | A5:1 G5:1/3 F5:1/3 E5:1/3 ~D5=:2 | E5:1 G5:1 ~Bb5:5/3 A5:1/3 | A5:5/3 G5:1/3 Ab5:1 F5:1 |'''
    a1, a2 = tune(one + 'E5:2/3 D5:1/3 C5:1 A4:2/3 C5:1/3 E5:1 | D5:2/3 E5:1/3 D5:1 D5:2/3 E5:1/3 B4:1'), tune(one + 'D5:2/3 E5:1/3 F5:1 E5:2/3 D5:1/3 B4:1 | C5=:3 -:1')
    b = tune('''A5:2/3 G5:1/3 F5:1 C5:2 | G5:2/3 F5:1/3 E5:1 C5:2 | A5:2/3 Bb5:1/3 A5:1 F5:2 | E5:2/3 F5:1/3 G5:1 ~Bb5=:2 | A5:1 C6:1 A5:1 F5:1 | G5:1 E5:1 C5:2 | F#5:1 A5:1 D5:1 F#5:1 | ~G5=:3 G5:1/3 A5:1/3 B5:1/3''')
    def band(chords, up=0, soft=1., full=True):
        c2 = [(a, l, c) for a, l, c in chords]
        for at, l, notes in voicings(c2, 55, 72, 3):
            for i in range(round(l * 3)): [piano.play(at + i * T, n + up, .3, (74 if i % 3 == 0 else 58) * soft) for n in notes]
        for i, (at, l, c) in enumerate(c2):
            r = c.low(33) + up; nxt = c2[(i + 1) % len(c2)][2].low(33) + up
            bass.play(at, r, 1.5, 98 * soft); bass.play(at + 5 * T, r + 7 if l < 3 else r, .3, 74 * soft)
            if l > 2: bass.play(at + 2, r + 7, 1.5, 90 * soft); bass.play(at + 3 + 2 * T, nxt - 1 if nxt > r else nxt + 1, .3, 78 * soft)
            piano.play(at, r + 12, 1.6, 66 * soft)
            for k, n in enumerate((0, 1, 2, 3, 2, 1) * (2 if l > 2 else 1)): guitar.play(at + k * T, c.up(n, 52) + up, .6, 70 * soft)
        if full: hold(oohs, [(a, l, c) for a, l, c in c2], 55, 74, 74 * soft, 3) if not up else [oohs.play(a, n + up, l * .97, 76 * soft) for a, l, v in voicings(c2, 55, 74, 3) for n in v]
    def beat(bars, fill=True, vel=1.): s.drum(kit, bars, dict(k='X....xX.....', s='...X.....X..', h='xoxxoxxoxxox'), vel=vel, skip=(bars - 1,) if fill else ()); fill and s.drum(kit, 1, dict(k='X.....X.....', s='...X..x.xXxx', h='xoxxox......'), at=(bars - 1) * 4, vel=vel)
    s.move(0, 'Opening'); band(progression('C Am|F G|C Am|F G'), soft=.85); beat(4, vel=.8); vibes.line(tune('E5+G5:2 E5+A5:2 | F5+A5:2 D5+G5:2 | E5+G5:2 C5+E5:2 | A4+C5:2 B4+D5:2'), 78); s.move(4)
    s.move(0, 'First verse'); band(first); beat(8); sax.line(a1, 92); s.move(8)
    s.move(0, 'Second verse'); band(second); beat(8); sax.line(a2, 95); vibes.line(tune('-:4 | -:2 B5:1/3 D6:1/3 G6:4/3 | -:4 | -:2 G5:1/3 B5:1/3 D6:4/3 | -:4 | -:4 | -:4 | -:1 E5:1/3 G5:1/3 C6:1/3 E6:2'), 72); s.move(8)
    s.move(0, 'Middle'); band(middle, soft=1.05); beat(8); sax.line(b, 100); hold(strings, middle, 60, 79, 82, 3); hold(aahs, middle, 64, 81, 74, 3); s.move(8)
    s.move(0, 'Third verse'); band(home); beat(8); sax.line(a2, 97); hold(strings, home, 60, 79, 70, 3); s.move(8)
    s.move(0, 'Vibraphone'); band(first, soft=.88, full=False); beat(8, vel=.85); hold(aahs, first, 60, 77, 62, 3)
    vibes.line(tune('''G5:1/3 E5:1/3 C5:1/3 E5:1/3 G5:1/3 C6:1/3 A5:1 E5:1 | F5:1/3 A5:1/3 C6:1/3 A5:1 B5:1/3 G5:1/3 D5:1/3 G5:1 | E5+C6:1 D5+B5:1 C5+A5:1 E5:1/3 A5:1/3 C6:1/3 | D6:1 C6:1/3 A5:1/3 F5:1/3 G5:1 D5:1 |
      E5:1/3 G5:1/3 C6:1/3 E6:1 Bb5:1/3 G5:1/3 E5:1/3 Bb5:1 | A5:1/3 C6:1/3 F6:1/3 A5:1 Ab5:1/3 C6:1/3 F6:1/3 Ab5:1 | G5:1/3 C6:1/3 E6:1/3 G6:1 E6:1 C6:1 | F5+A5:1 A5+C6:1 G5+B5:1 B5+D6:1'''), 86); s.move(8)
    s.move(0, 'Up a step'); up = 2; band(home, up, 1.12); beat(8, vel=1.1); sax.line([(x, n + up, l, m) for x, n, l, m in a2], 104); [strings.play(a, n + up + 12, l * .97, 86) for a, l, v in voicings(home, 55, 74, 3) for n in v]; [aahs.play(a, n + up, l * .97, 84) for a, l, v in voicings(home, 60, 79, 3) for n in v]; s.move(8)
    s.move(0, 'Ending'); tail = progression('C Am|F Fm|C'); band(tail[:4], up, .9); beat(2, fill=False, vel=.85); sax.line([(x, n + up, l, m) for x, n, l, m in tune('E5:2/3 D5:1/3 C5:1 A4:2 | A4:2/3 C5:1/3 F5:1 Ab5:1 F5:1 | ~E5=:4')], 92)
    s.at += 8; [p.play(0, n + up, 5, v) for p, notes, v in ((oohs, (60, 64, 67, 74), 74), (strings, (64, 67, 71, 76), 66), (piano, (36, 48, 60, 64, 67), 72), (bass, (36,), 88)) for n in notes]; vibes.line([(x, n + up, l, m) for x, n, l, m in tune('-:1 G5:1/3 C6:1/3 E6:1/3 G6:1/3 B6:1/3 D7:4')], 70); kit.play(0, 49, 1, 50); kit.play(0, 36, .3, 80); s.at -= 8; s.move(4)
    return s

# ---- 7. Big band ----
scales = {3: (0, 2, 3, 5, 7, 9, 10), 4: (0, 2, 4, 5, 7, 9, 10)}
def improvise(song, chords, low, high, busy=.8, phrase=8):
    """An eighth-note line that lands on chord tones on the beat and walks between them."""
    rnd, out, n, way = song.random, [], (low + high) // 2, 1
    grid = [(b, c) for at, l, c in chords for b in [at + i / 2 for i in range(int(l * 2))]]
    for i, (b, c) in enumerate(grid):
        spot = b % phrase
        if spot >= phrase - 1.5 or spot < .5 and rnd.random() < .5 or rnd.random() > busy: continue
        major = c.kind in ('6', 'maj7', '', 'add9'); scale = [(c.root + q) % 12 for q in ((0, 2, 4, 5, 7, 9, 11) if major else scales[c.third])]
        nxt = grid[min(i + 1, len(grid) - 1)][1]
        if b % 1 == 0:
            options = [q for q in range(n - 5, n + 6) if q % 12 in c.tones and q != n and low <= q <= high]; ahead = [q for q in options if (q - n) * way > 0]
            q = min(ahead or options or [n], key=lambda q: abs(abs(q - n) - 2) + rnd.random() * 1.6)
        else:
            goal = min([q for q in range(n - 4, n + 5) if q % 12 in nxt.tones and (q - n) * way >= 0] or [n + 2 * way], key=lambda q: abs(q - n - 3 * way)); side = -1 if way > 0 else 1
            near = [q for q in (goal + side, goal + 2 * side, goal - side) if q % 12 in scale]; q = near[0] if near and rnd.random() < .8 else goal + side
        if q > high - 3: way = -1
        elif q < low + 3: way = 1
        elif rnd.random() < .16: way = -way
        n = int(q); last = spot >= phrase - 2.5 or rnd.random() < .07; out.append((b, n, .9 if last else .5, "'" if last and rnd.random() < .5 else ''))
    return out
def swing_shift():
    s = Song('Swing Shift', 162, swing=.635, seed=17, room='club')
    kit = s.part(32, drums=True, level=1.12, reverb=.14, squash=2)
    bass = s.part(32, level=1.15, reverb=.03, low=38, squash=4)
    guitar = s.part(26, level=.55, reverb=.08, pan=-.5, low=180)
    piano = s.part(0, level=.72, reverb=.14, pan=.4)
    reeds = [s.part(p, level=l, reverb=.2, pan=x, squash=2, lead=l > .8) for p, l, x in ((65, .82, -.25), (65, .5, -.5), (66, .52, -.1), (67, .5, -.4))]
    trumpets = s.part(56, level=.82, reverb=.24, pan=.3, squash=2); bones = s.part(57, level=.72, reverb=.22, pan=.55, squash=2)
    clarinet = s.part(71, lead=True, level=1.02, reverb=.24, tilt=1, squash=2); horn = s.part(56, lead=True, level=1.05, reverb=.22, tilt=1, pan=.1, squash=3)
    A = progression('Bb6 G7|Cm7 F7|Bb6 G7|Cm7 F7|Bb7|Eb6 Ebm6|Bb6 G7|Cm7 F7'); Z = progression('Bb6 G7|Cm7 F7|Bb6 G7|Cm7 F7|Bb7|Eb6 Ebm6|Cm7 F7|Bb6'); B = progression('D9|D9|G9|G9|C9|C9|F9|F9')
    theme = tune('''F5:.5 D5:.5 Bb4:.5 G4':.5 -:.5 Bb4:.5 D5':1 | -:.5 Eb5:.5 C5:.5 A4:.5 F4':1 -:1 | F5:.5 D5:.5 Bb4:.5 G4':.5 -:.5 Bb4:.5 D5':1 | Eb5:.5 D5:.5 C5:.5 F5!':1 -:1.5 | Ab5:1 F5:.5 D5':.5 -:.5 F5:.5 Ab5':1 | G5:1 Eb5:.5 C5:.5 Gb5:1 Eb5':1 |''')
    end1, end2 = tune("F5:.5 D5:.5 Bb4:.5 G4:.5 B4:.5 D5:.5 F5:.5 D5:.5 | C5:.5 Eb5:.5 D5:.5 C5:.5 F4':1 -:1"), tune("Eb5:.5 D5:.5 C5:.5 G4:.5 A4:.5 C5:.5 Eb5:.5 C5:.5 | Bb4':1 -:.5 F5:.5 Bb5!':1 -:1")
    bridge = tune('''F#5:1.5 E5:.5 C5':1 A4:1 | D5:.5 F#5:.5 A5:1.5 -:1.5 | F5:1.5 D5:.5 B4':1 G4:1 | B4:.5 D5:.5 F5:1.5 -:1.5 | E5:1.5 D5:.5 Bb4':1 G4:1 | C5:.5 E5:.5 G5:1.5 -:1.5 | Eb5:1.5 C5:.5 A4':1 F4:1 | A4:.5 C5:.5 Eb5:.5 F5:.5 G5:.5 A5:.5 C6':1''')
    def walk(chords, vel=98):
        flat = [(at + b, c) for at, l, c in chords for b in range(int(l))]; n = 38
        for i, (b, c) in enumerate(flat):
            fresh = i == 0 or flat[i - 1][1] is not c; nxt = flat[(i + 1) % len(flat)]
            if fresh: n = min((q for q in range(32, 52) if q % 12 == c.bass), key=lambda q: abs(q - n))
            elif nxt[1] is not c: t = min((q for q in range(32, 52) if q % 12 == nxt[1].bass), key=lambda q: abs(q - n)); n = t + (1 if n > t or t <= 33 else -1)
            else: n = min((q for q in range(32, 52) if q % 12 in c.tones and q != n), key=lambda q: abs(q - n) + song_random() * 3)
            bass.play(b, n, .9, vel + (5 if i % 2 else 0))
    song_random = s.random.random
    def four(chords, vel=72):
        for at, l, v in voicings(chords, 50, 66, 3, True):
            for b in range(int(l)): strum(guitar, v, at + b, .55, vel + (10 if (at + b) % 2 == 1 else 0), spread=.012)
    def comp(chords, vel=74):
        for at, l, v in voicings(chords, 56, 73, 4, True):
            for b in ((0, 1.5) if song_random() < .5 else (.5, 1.5) if l < 3 else (0, 1.5, 3.5)):
                if song_random() < .8: [piano.play(at + b, n, .3 if song_random() < .7 else .9, vel) for n in v]
    def block(notes, chords, vel=94):
        """The tune in close harmony for four saxophones."""
        for b, n, l, m in notes:
            c = next(c for at, long, c in chords if at <= b < at + long); below = [q for q in range(n - 1, n - 16, -1) if q % 12 in c.tones and n - q > 1]
            for p, q in zip(reeds, [n] + below[:2] + [n - 12]): p.play(b, q, l * (.5 if "'" in m else .92), vel + (12 if '!' in m else 0) + (5 if b % 1 else 0))
    def punch(chords, spots, vel=104):
        for at, l, v in voicings(chords, 62, 80, 4):
            for b, long in spots:
                if at <= b < at + l: [trumpets.play(b, n, long, vel) for n in v[1:]]; [bones.play(b, n - 12, long, vel - 6) for n in v[:3]]
    def beat(bars, fill=True, vel=1., hot=False):
        s.drum(kit, bars, dict(d='X.xxX.xx', p='..X...X.', k='x.x.x.x.' if not hot else 'X.x.X.x.', s='..o...o.' if not hot else '..X...X.'), vel=vel, skip=(bars - 1,) if fill else ())
        if fill: s.drum(kit, 1, dict(d='X.x.....', s='...xX.XX', k='X...X..X', p='..X...X.'), at=(bars - 1) * 4, vel=vel)
    s.move(0, 'Opening'); s.drum(kit, 4, dict(f='X.xxX.xx', k='X...X...', p='..X...X.')); s.at += 16; intro = progression('Cm7|F7|Bb6 G7|Cm7 F7'); punch(intro, ((0, .3), (1.5, .3), (4, .3), (5.5, 1.5), (8, .3), (9.5, .3), (12, .3), (13.5, .3), (14.5, 1.2))); walk(intro); four(intro); beat(4, hot=True); s.at -= 16; s.move(8)
    s.move(0, 'Tune')
    for part, notes, spots in ((A, theme + [(b + 24, *r) for b, *r in end1], ((5.5, .3), (7, .3), (13.5, .3), (14.5, .3), (31, .3))), (Z, theme + [(b + 24, *r) for b, *r in end2], ((5.5, .3), (7, .3), (13.5, .3), (14.5, .3), (17.5, .3), (19, .8), (21.5, .3), (23, .8))), (B, bridge, ()), (Z, theme + [(b + 24, *r) for b, *r in end2], ((1.5, .3), (5.5, .3), (7, .3), (9.5, .3), (13.5, .3), (14.5, 1), (17.5, .3), (19, .8), (21.5, .3), (23, .8)))):
        walk(part); four(part); beat(8); comp(part, 62)
        if part is B: [p.line(notes, 98) for p in (horn,)]; [r.play(at, n, l * .95, 66) for at, l, v in voicings(B, 53, 70, 3, True) for r, n in zip(reeds[1:], v)]
        else: block(notes, part); punch(part, spots, 96)
        s.move(8)
    s.move(0, 'Clarinet')
    for i, part in enumerate((A, Z)):
        walk(part); four(part, 66); comp(part, 66); beat(8, vel=.92); clarinet.line(improvise(s, part, 62, 86, .88 + i * .05), 98)
        if i: [r.play(at, n, l * .95, 62) for at, l, v in voicings(part, 53, 70, 3, True) for r, n in zip(reeds[1:], v)]
        s.move(8)
    s.move(0, 'Trumpet')
    for i, part in enumerate((B, Z)): walk(part); four(part, 70); comp(part, 70); beat(8, hot=bool(i)); horn.line(improvise(s, part, 58, 80, .8), 104); block([(b, n, l, m) for b, n, l, m in tune("-:4 | -:1.5 F4:.5 A4:.5 C5':.5 -:1 |" * 4 if part is Z else '-:4 | -:4 |' * 4)], part, 80); s.move(8)
    s.move(0, 'Piano'); walk(A); four(A, 60); beat(8, vel=.8); piano.line(improvise(s, A, 65, 91, .93), 94); comp([(a, l, c) for a, l, c in A if (a // 4) % 2], 52); s.move(8)
    s.move(0, 'Bass and drums'); walk(Z, 108); s.drum(kit, 7, dict(p='..X...X.', d='x.xxx.xx'), vel=.8); s.drum(kit, 1, dict(s='XxXxXXXX', k='X.X.X.X.'), at=28); punch(Z, ((6.5, .3), (14.5, .3), (22.5, .3), (27, .3), (28, .3))); s.move(8)
    s.move(0, 'Shout')
    shout = tune('''F5:.5 F5:.5 -:.5 Ab5:.5 -:.5 F5:.5 G5':1 | -:.5 G5:.5 F5:.5 Eb5:.5 C5':1 -:1 | F5:.5 F5:.5 -:.5 Ab5:.5 -:.5 F5:.5 G5':1 | C6:1 A5':.5 F5':1 -:1.5 | D6:1.5 Bb5:.5 Ab5':1 F5:1 | G5:.5 Bb5:.5 C6:.5 Bb5:.5 Gb5':1 Eb5:1 | F5:.5 G5:.5 Bb5:.5 D6:.5 B5:1 G5':1 | C6:.5 A5:.5 F5:.5 Eb5:.5 D5':1 -:1''')
    for i, part in enumerate((A, Z)):
        walk(part, 106); four(part, 84); comp(part, 80); beat(8, hot=True)
        for b, n, l, m in shout:
            c = next(c for at, long, c in part if at <= b < at + long); below = [q for q in range(n - 1, n - 18, -1) if q % 12 in c.tones and n - q > 1]; long = l * (.5 if "'" in m else .9)
            [trumpets.play(b, q, long, 110) for q in [n] + below[:2]]; [bones.play(b, q - 12, long, 104) for q in [n] + below[:2]]; [r.play(b, q, long, 88) for r, q in zip(reeds, [n - 12] + [q - 12 for q in below[:2]] + [n - 24])]
        if i: clarinet.line(improvise(s, part, 74, 94, .7), 92)
        s.move(8)
    s.move(0, 'Tune'); walk(B, 102); four(B); comp(B); beat(8); horn.line(bridge, 102); clarinet.line([(b, n + 12, l, m) for b, n, l, m in bridge if n < 80], 74); s.move(8)
    notes = theme + [(b + 24, *r) for b, *r in end2]; walk(Z, 106); four(Z, 82); comp(Z, 78); beat(8, hot=True); block(notes, Z, 104); punch(Z, ((1.5, .3), (5.5, .3), (7, .3), (9.5, .3), (13.5, .3), (14.5, 1), (17.5, .3), (19, .8), (21.5, .3), (23, .8)), 108); s.move(8)
    s.move(0, 'Ending'); tag = progression('Cm7 F7|D7 G7|Cm7 F7|Bb6'); again = tune("Eb5:.5 D5:.5 C5:.5 G4:.5 A4:.5 C5:.5 Eb5:.5 C5:.5 | F#5:.5 E5:.5 D5:.5 A4:.5 B4:.5 D5:.5 F5:.5 D5:.5 | Eb5:.5 D5:.5 C5:.5 G4:.5 A4:.5 C5:.5 Eb5:.5 C5:.5 | Bb4':1 -:.5 A5':.5 Bb5!:4"); walk(tag[:-1], 104); four(tag[:-1], 80); beat(3, fill=False, hot=True); block(again, tag[:-1] + [(12, 8, tag[-1][2])], 106)
    s.at += 12; [bass.play(b, n, l, 108) for b, n, l in ((0, 34, .4), (1.5, 33, .3), (2, 34, 3.5))]; [p.play(2, n, 3.5, 108) for p, ns in ((trumpets, (74, 77, 79, 84)), (bones, (58, 62, 65)), (piano, (46, 58, 62, 67, 72))) for n in ns]; [kit.play(b, k, .3, 114) for b, k in ((0, 36), (1.5, 38), (2, 36), (2, 49), (2, 57))]; s.at -= 12; s.move(5)
    return s

# ---- 8. A game console from long ago ----
def extra_life():
    s = Song('Extra Life', 152, seed=18, room='club')
    chip = lambda duty, **k: analog(duty, detune=(0,), cut=15000, open=15000, attack=.002, **k)
    one = s.part(lead=True, synth=chip(.25, decay=.25, keep=.6, release=.03, vibrato=.16), level=.95, reverb=.06, echo=.16, pan=-.18, loose=0); two = s.part(synth=chip(.125, decay=.18, keep=.5, release=.03, vibrato=.1), level=.6, reverb=.05, echo=.2, pan=.45, loose=0)
    chords_ = s.part(synth=chip(.5, decay=.1, keep=.4, release=.01), level=.46, reverb=.04, pan=.25, loose=0, high=9000); wide = s.part(synth=analog(.5, detune=(-9, 9), cut=5000, open=7000, attack=.02, keep=.9, release=.1, spread=1), level=.42, reverb=.2, loose=0, low=200)
    low = s.part(synth=chip(.5, decay=.2, keep=.7, release=.01, sub=.7), level=1.02, reverb=0, loose=0, high=1300); noise = s.part(drums=True, synth=drumbox('console'), level=1.12, reverb=.04, loose=0)
    walk, sky, boss = progression('C|G|Am|F|C|G|F|G'), progression('F|G|Em|Am|F|G|C|C'), progression('Am|Am|F|F|Dm|Dm|E|E')
    a = tune('''E5:.5 G5:.5 C6:.5 G5':.5 E5:.5 G5:.5 C6:1 | D6:.5 B5:.5 G5:1 D5:.5 G5:.5 B5':1 | C6:.5 B5:.5 A5:.5 E5':.5 C5:.5 E5:.5 A5:1 | G5:.5 F5:.5 A5:.5 C6:1.5 A5:1 | E5:.5 G5:.5 C6:.5 G5':.5 E6:.5 D6:.5 C6:1 | D6:.5 B5:.5 G5:1 B5:.5 D6:.5 G6':1 | F6:.5 E6:.5 D6:.5 C6:.5 A5:1 C6:1 | B5:.5 C6:.5 D6:.5 B5:.5 G5:2''')
    a_ = [n for n in a if n[0] < 28] + [(b + 28, *r) for b, *r in tune('B5:.5 G5:.5 A5:.5 B5:.5 C6:.5 D6:.5 E6:.5 F6:.5')]
    c = tune('''A5:1 C6:.5 A5:.5 F6:1.5 E6:.5 | D6:1 B5:.5 D6:.5 G5:2 | G5:1 B5:.5 G5:.5 E6:1.5 D6:.5 | C6:1.5 B5:.5 A5:2 | A5:.5 C6:.5 F6:1 E6:.5 D6:.5 C6:1 | B5:.5 D6:.5 G6:1.5 F6:.5 D6:1 | E6=:3 C6:.5 D6:.5 | E6:1.5 G6:.5 C6:2''')
    fight = tune('''A5:.5 A5':.5 C6:.5 A5:.5 Eb6:.5 D6:.5 C6:.5 A5:.5 | E5:.5 G5:.5 A5:1 -:2 | F5:.5 F5':.5 A5:.5 F5:.5 C6:.5 B5:.5 A5:.5 F5:.5 | C5:.5 E5:.5 F5:1 -:2 | D5:.5 D5':.5 F5:.5 D5:.5 A5:.5 G#5:.5 A5:.5 D6:.5 | F6:.5 E6:.5 D6:1 -:2 | E6:.25 D6:.25 B5:.25 G#5:.25 E5:.25 G#5:.25 B5:.25 D6:.25 E6:.25 D6:.25 B5:.25 G#5:.25 E5:.25 G#5:.25 B5:.25 D6:.25 | E6:.5 F6:.5 G#6:.5 B6:.5 E6:2''')
    def arps(chords, up=0, vel=80):
        for at, l, ch in chords:
            for i in range(int(l * 8)): chords_.play(at + i / 8, ch.up([0, 1, 2, 3][i % 4], 60) + up, .11, vel + (12 if i % 8 == 0 else 0))
    def bass(chords, kind=0, up=0):
        for at, l, ch in chords:
            r = ch.low(36) + up
            for i in range(int(l * (4 if kind == 2 else 2))): low.play(at + i / (4 if kind == 2 else 2), r + ((0, 12)[i % 2] if kind == 0 else (0, 0, 12, 0, 7, 0, 12, 10)[i % 8] if kind == 1 else (0, 0, 12, 0, 0, 12, 0, 3)[i % 8] if ch.third == 3 else (0, 0, 12, 0, 0, 12, 0, 4)[i % 8]), .42 if kind != 2 else .2, 100)
    def beat(bars, kind=0, fill=True):
        g = [dict(k='X.....x.X.......', s='....X.......X...', h='x.o.x.o.x.o.x.o.'), dict(k='X..x..x.X..x....', s='....X.......X..x', h='x.xox.xox.xox.xo', o='......X.......X.'), dict(k='X...X...X...X...', s='....X.......X...', h='xoxoxoxoxoxoxoxo')][kind]
        s.drum(noise, bars, g, skip=(bars - 1,) if fill else ()); fill and s.drum(noise, 1, dict(k='X.......X.......', s='....X.xxX.xxXXXX', t='..........X.....'), at=(bars - 1) * 4); s.drum(noise, 1, dict(c='X...............'), vel=.8)
    third = lambda notes, chords, up=0: [(b, max((q for q in range(n - 9, n - 2) if q % 12 in next(ch for at, l, ch in chords if at <= b < at + l).tones), default=n - 4) + up, l, m) for b, n, l, m in notes]
    s.move(0, 'Press start'); one.line(tune('C6:.25 E6:.25 G6:.25 C7:.25 -:1 G5:.25 C6:.25 E6:.25 G6:.25 -:1 | -:4'), 96); arps(walk[:4]); s.at += 8; bass(progression('Am|F')); s.drum(noise, 1, dict(h='x.o.x.o.x.o.x.o.')); s.drum(noise, 1, dict(s='o.o.x.x.X.X.XXXX'), at=4); s.at -= 8; s.move(4)
    s.move(0, 'World one'); bass(walk); beat(8); one.line(a, 98); arps(walk, vel=66); s.move(8); bass(walk, 1); beat(8, 1); one.line(a_, 100); two.line(third(a_, walk), 88); arps(walk, vel=70); s.move(8)
    s.move(0, 'Sky'); [(bass(sky, 1), beat(8, 1), one.line(c, 102), arps(sky, vel=78), hold(wide, sky, 60, 77, 80, 3), i and two.line(third(c, sky), 92), s.move(8)) for i in range(2)]
    s.move(0, 'World two'); bass(walk, 1); beat(8); two.line([(b, n, l, m) for b, n, l, m in a], 100); arps(walk, 12, 60); one.line(tune('-:4 | -:4 | -:4 | -:2 F5:.5 A5:.5 C6:1 | -:4 | -:4 | -:2 C6:.25 D6:.25 E6:.25 F6:.25 A6:1 | G6:1 F6:1 D6:1 B5:1'), 86); s.move(8)
    bass(walk, 1); beat(8, 1); one.line(a_, 102); two.line(third(a_, walk), 92); arps(walk, vel=74); hold(wide, walk, 60, 77, 70, 3); s.move(8)
    s.move(0, 'Boss'); [(bass(boss, 2), beat(8, 2), one.line(fight, 102), arps(boss, vel=72), i and two.line(third(fight, boss), 94), i and hold(wide, boss, 57, 74, 80, 3), s.move(8)) for i in range(2)]
    s.move(0, 'Bonus round'); arps(sky, 12, 84); hold(wide, sky, 60, 77, 84, 3); [low.play(at, ch.low(36), l * .95, 96) for at, l, ch in sky]; two.line([(b, n, l, m) for b, n, l, m in c if l >= 1], 92); s.drum(noise, 4, dict(k='X...X...X...X...'), at=16); s.drum(noise, 1, dict(s='o.o.o.o.x.x.x.x.'), at=24); s.drum(noise, 1, dict(s='xxxxxxxxXXXXXXXX'), at=28); s.move(8)
    s.move(0, 'Sky'); up = progression('G|A|F#m|Bm|G|A|D|D')
    for i in range(2): bass(up, 1); beat(8, 1); one.line([(b, n + 2, l, m) for b, n, l, m in c], 106); two.line([(b, n + 2, l, m) for b, n, l, m in third(c, sky)], 96); arps(up, vel=82); hold(wide, up, 62, 79, 88, 3); s.move(8)
    s.move(0, 'World one'); top = progression('D|A|Bm|G|D|A|G|A'); bass(top, 1); beat(8, 1); one.line([(b, n + 2, l, m) for b, n, l, m in a_], 104); two.line([(b, n + 2, l, m) for b, n, l, m in third(a_, walk)], 94); arps(top, vel=80); hold(wide, top, 62, 79, 80, 3); s.move(8)
    s.move(0, 'Game over'); one.line(tune("D6:.5 A5:.5 F#5:.5 A5:.5 D6:.5 F#6:.5 A6':1 | B6:.5 A6:.5 G6:.5 E6:.5 C#6:1 E6:1 | D6=:6"), 102); two.line(tune("F#5:2 A5:2 | G5:2 G5:2 | F#5:6"), 92); bass(progression('D|G A')); beat(2, fill=False); low.play(8, 38, 5, 104); wide.play(8, 62, 5, 80); wide.play(8, 66, 5, 80); wide.play(8, 69, 5, 80); noise.play(8, 49, .2, 110); noise.play(8, 36, .2, 110); s.move(4)
    return s

# ---- 9. Reggae ----
def island_spare():
    s = Song('Island Spare', 78, seed=19, room='spring')
    kit = s.part(8, drums=True, level=1.2, reverb=.16, echo=.06, squash=3)
    hands = s.part(0, drums=True, level=.42, reverb=.2, pan=-.3)
    bass = s.part(33, level=1.36, reverb=0, high=1500, squash=6)
    skank = s.part(27, level=.74, reverb=.22, echo=.1, pan=.45, low=280, width=.3, tone=((520, 6, .7), (2200, -5, .8)))
    piano = s.part(1, level=.42, reverb=.14, pan=-.45, low=300)
    organ = s.part(16, level=.56, reverb=.16, pan=-.15, width=1.2)
    tenor, bone = s.part(66, lead=True, level=.95, reverb=.26, echo=.2, tilt=1, pan=-.12, squash=3), s.part(57, level=.72, reverb=.26, echo=.2, tilt=1, pan=.2, squash=3)
    steel = s.part(114, lead=True, level=.95, reverb=.26, echo=.22, pan=.1); reed = s.part(22, lead=True, level=.9, reverb=.34, echo=.42, tilt=1)
    verse, chorus = progression('C|F|C|G|C|F|Am G|C'), progression('Am|F|C|G|Am|F|G|C')
    v = tune('''-:1 G4:.5 A4:.5 C5:1 E5:1 | D5:.5 C5:.5 A4:1.5 -:1.5 | -:1 G4:.5 A4:.5 C5:1 E5:1 | D5:1.5 C5:.5 B4:1 -:1 | -:1 G4:.5 A4:.5 C5:1 E5:1 | F5:.5 E5:.5 C5:1.5 -:1.5 | E5:.75 D5:.25 C5:1 D5:.5 B4:.5 G4:1 | C5=:2.5 -:1.5''')
    h = tune('''E5:1 C5:.5 E5:.5 A5:1.5 G5:.5 | F5:1 E5:.5 D5:.5 C5=:2 | E5:1 G5:.5 E5:.5 C5:1.5 D5:.5 | D5:1 C5:.5 D5:.5 B4=:2 | E5:1 C5:.5 E5:.5 A5:1.5 B5:.5 | C6:1 A5:.5 G5:.5 F5=:2 | G5:1 F5:.5 D5:.5 B4:1 D5:1 | C5=:3 -:1''')
    def low(chords, vel=104, sparse=False):
        for i, (at, l, c) in enumerate(chords):
            r = c.low(33) if c.low(33) < 44 else c.low(28); third = c.third
            line = ([(0, 0, .7), (1, 0, .3), (1.5, third, .35), (2, 7, .7), (3, 7, .3), (3.5, third, .35)] if i % 2 == 0 else [(0, 0, .7), (.75, 0, .2), (1.5, 7, .35), (2, 9 if third == 4 else 10, .4), (2.5, 7, .4), (3, third, .4), (3.5, 2, .4)]) if l > 2 else [(0, 0, .7), (1, 0, .3), (1.5, third, .35)]
            for b, n, q in line:
                if b < l and not (sparse and b in (1, 3.5)): bass.play(at + b, r + n, q, vel)
    def chop(chords, vel=88, echo=False):
        for at, l, notes in voicings(chords, 60, 77, 3):
            for b in range(int(l)):
                strum(skank, notes, at + b + .5, .13, vel, down=b % 2 == 0, spread=.006); [piano.play(at + b + .5, n - 12, .14, vel - 8) for n in notes]
    def bubble(chords, vel=72):
        for at, l, notes in voicings(chords, 55, 72, 3):
            for b in range(int(l)):
                for q, x, long in ((.25, -16, .12), (.5, 8, .2), (.75, -8, .12)): [organ.play(at + b + q, n, long, vel + x) for n in (notes if q == .5 else notes[:2])]
    def beat(bars, steppers=False, fill=True):
        s.drum(kit, bars, dict(k='....X.......X...' if not steppers else 'X...X...X...X...', r='....X.......X...', h='x.oxx.o.x.oxx.ox', o='..............o.' if steppers else '................'), skip=(bars - 1,) if fill else ())
        if fill: s.drum(kit, 1, dict(k='....X.......X...', r='....X...........', h='x.oxx.o.........', t='........x.xx....', m='............X...', f='..............XX'), at=(bars - 1) * 4)
        s.drum(kit, 1, dict(c='x...............'), vel=.8); s.drum(hands, bars, dict(x='o.o.o.o.o.o.o.o.', v='..x.......x.....', u='......xx......xx'))
    s.move(0, 'Opening'); s.drum(kit, 1, dict(t='X..X..X.........', m='........X..X....', f='............X.X.')); s.at += 4; two = progression('C|F|G'); chop(two); bubble(two); low(two); beat(3); bone.line(tune("-:4 | -:2 A4:.5 C5:.5 F5':1 | D5:.5 B4:.5 G4:1 -:2"), 92); tenor.line(tune("-:4 | -:2 C5:.5 F5:.5 A5':1 | B4:.5 G4:.5 D4:1 -:2"), 90); s.at -= 4; s.move(4)
    s.move(0, 'Verse'); chop(verse); bubble(verse); low(verse); beat(8); tenor.line(v, 96); s.move(8)
    chop(verse); bubble(verse); low(verse); beat(8); tenor.line(v, 98); bone.line([(b, n - (3 if n % 12 in (0, 5, 7, 2) else 4), l, m) for b, n, l, m in v], 84); s.move(8)
    s.move(0, 'Chorus'); chop(chorus, 92); bubble(chorus, 78); low(chorus); beat(8, True); tenor.line(h, 102); bone.line([(b, n - (3 if n % 12 in (0, 5, 7, 2) else 4), l, m) for b, n, l, m in h], 90); s.move(8)
    s.move(0, 'Steel drums'); chop(verse, 82); bubble(verse); low(verse); beat(8); steel.line(tune('''G5:.25 A5:.25 C6:.5 E6:.5 C6:.5 G5:.5 E5:.5 G5':1 | A5:.25 C6:.25 F6:.5 E6:.5 C6:.5 A5:1 -:1 | E6:.25 E6:.25 E6:.5 D6:.5 C6:.5 G5:.5 A5:.5 C6':1 | B5:.25 D6:.25 G6:.5 F6:.5 D6:.5 B5:.5 G5:.5 B5':1 |
      C6:.25 G5:.25 E5:.25 G5:.25 C6:.25 G5:.25 E5:.25 G5:.25 C6:.5 E6:.5 G6:1 | A6:.5 G6:.25 F6:.25 E6:.5 C6:.5 A5:.5 C6:.5 F6':1 | E6:.5 C6:.5 A5:.5 E6:.5 D6:.25 B5:.25 G5:.5 B5:.5 D6:.5 | C6:.25 E6:.25 G6:.25 E6:.25 C6:1 -:2'''), 96); s.move(8)
    s.move(0, 'Chorus'); chop(chorus, 92); bubble(chorus, 80); low(chorus); beat(8, True); tenor.line(h, 104); bone.line([(b, n - (3 if n % 12 in (0, 5, 7, 2) else 4), l, m) for b, n, l, m in h], 92); steel.line([(b, n + 12, .4, '') for b, n, l, m in h if b % 4 >= 2.5], 74); s.move(8)
    s.move(0, 'Dub'); dub = progression('Am|Am|F|G'); low(dub, 112); s.drum(kit, 4, dict(k='....X.......X...', r='....X.......X.x.', h='x.oxx.o.x.oxx.ox'), skip=(3,)); s.drum(kit, 1, dict(t='..X..X..........', f='........X..X..X.'), at=12); [strum(skank, (69, 72, 76), b, .12, 96) for b in (.5, 4.5, 6.5)]; strum(skank, (69, 72, 77), 8.5, .12, 96); reed.line(tune('-:1 E5:.5 D5:.5 ~C5=:2 | A4:.5 C5:.5 D5:.5 E5:1.5 -:1 | -:1 F5:.5 E5:.5 ~C5=:2 | D5:.5 B4:.5 G4:1 -:2'), 98); s.move(4)
    s.move(0, 'Last chorus'); chop(chorus, 94); bubble(chorus, 82); low(chorus); beat(8, True); tenor.line(h, 106); bone.line([(b, n - (3 if n % 12 in (0, 5, 7, 2) else 4), l, m) for b, n, l, m in h], 94); reed.line([(b, n + 12, l, m) for b, n, l, m in h if n < 78 and b % 8 >= 4], 70); s.move(8)
    s.move(0, 'Ending'); chop(verse[:4]); bubble(verse[:4]); low(verse[:4]); beat(4); steel.line(tune('-:1 G5:.5 A5:.5 C6:1 E6:1 | D6:.5 C6:.5 A5:1.5 -:1.5 | -:1 G5:.5 A5:.5 C6:1 E6:1 | D6:1.5 C6:.5 B5:1 -:1'), 88); s.move(4)
    [p.play(0, n, l, 96) for p, ns, l in ((bass, (36,), 3), (organ, (60, 64, 67, 69), 3.5), (tenor, (64,), 3), (bone, (60,), 3)) for n in ns]; strum(skank, (60, 64, 67, 72), 0, 3, 90); kit.play(0, 36, .2, 104); kit.play(0, 49, .2, 90); steel.line(tune('-:.5 G5:.25 C6:.25 E6:.25 G6:.25 C7:2'), 80); s.move(1)
    return s

# ---- 10. A slow blues. Three notes to the beat ----
def gutterball_blues():
    s = Song('Gutterball Blues', 65, seed=20, room='plate')
    kit = s.part(8, drums=True, level=1.02, reverb=.14, squash=2)
    bass = s.part(33, level=1.22, reverb=.01, squash=5, high=2400)
    organ = s.part(16, bank=8, level=.72, reverb=.18, pan=-.35, width=1.4, drive=1.3)
    piano = s.part(0, level=.82, reverb=.16, pan=.38)
    guitar = s.part(27, lead=True, level=1.12, reverb=.26, echo=.08, cab=True, drive=2.6, tilt=1, squash=3)
    harp = s.part(22, lead=True, level=.98, reverb=.24, echo=.1, tilt=1, drive=1.8, squash=3, pan=-.1)
    horns = s.part(61, level=.46, reverb=.24, pan=.15, low=170)
    T = 1 / 3; blues = progression('G7|C9|G7|G7|C9|C9|G7|E7|Am7|D9|G7 C9|G7 D9')
    def band(chords, vel=1., fills=True):
        for i, (at, l, c) in enumerate(chords):
            r = c.low(31); nxt = chords[(i + 1) % len(chords)][2].low(31); third = c.third
            for b, n, q in ((0, 0, .9), (1, 0, .3), (1 + 2 * T, third, .3)) + (((2, 7, .9), (3, 7, .3), (3 + 2 * T, (nxt - r) + (1 if nxt < r else -1), .3)) if l > 2 else ()): bass.play(at + b, r + n, q, 100 * vel)
        for at, l, notes in voicings(chords, 53, 71, 4, True):
            for n in notes: organ.play(at, n, l * .96, 72 * vel)
            for b in range(int(l)):
                for k in (0, 1, 2): [piano.play(at + b + k * T, n + (12 if n < 60 else 0), .28, (66 if k else 76) * vel) for n in notes[-3:]]
    def beat(bars, vel=1., ride=False): s.drum(kit, bars, {'k': 'X....xX....x', 's': '...X..o..X..', ('d' if ride else 'h'): 'XoxxoxxoxxoX'}, vel=vel, skip=(bars - 1,)); s.drum(kit, 1, dict(k='X.....X.....', s='...X.xxxXxXX', h='xoxxox......'), at=(bars - 1) * 4, vel=vel); s.drum(kit, 1, dict(c='x...........'), vel=.8 * vel)
    s.move(0, 'Opening'); guitar.line(tune('G5:1/3 F5:1/3 D5:1/3 F5:1/3 E5:1/3 D5:1/3 Eb5:1/3 D5:1/3 C5:1/3 D5:1 | ~Bb4:2/3 G4:1/3 F4:1/3 G4:4/3 -:4/3'), 98); s.at += 4; band(progression('G7 C9|G7 D9')); s.drum(kit, 1, dict(h='xoxxoxxoxxox', r='...x.....x..')); s.drum(kit, 1, dict(s='......x.xXXX', k='X.....X.....', h='xoxxox......'), at=4); s.at -= 4; s.at += 8; guitar.line(tune('B4:1/3 D5:1/3 F5:1/3 D5:1/3 ~B4:1/3 G4:1/3 D5:2'), 90); s.at -= 8; s.move(3)
    s.move(0, 'Guitar'); band(blues, .92); beat(12, .9); guitar.line(tune('''~D5=:4/3 Bb4:1/3 G4:1/3 Bb4:1/3 G4=:5/3 | -:1 G4:1/3 Bb4:1/3 C5:1/3 ~D5:1/3 C5:1/3 Bb4:1/3 G4:1 | -:1 ~B4:1/3 D5:1/3 G5:1/3 F5:2/3 D5:1/3 ~B4:1/3 G4:2/3 | G4=:2 -:2 |
      -:2/3 G4:1/3 Bb4:1/3 C5:1/3 Eb5:1/3 ~E5=:2 | D5:1/3 C5:1/3 Bb4:1/3 G4:1 -:2 | -:2/3 D5:1/3 G5:1 ~F5:1/3 D5:1/3 Bb4:1/3 G4:1 | ~B4:2/3 E5:1/3 G#5:1 D5:1/3 B4:1/3 G#4:1/3 E4:1 | A4:2/3 C5:1/3 E5:1 ~G5=:2 | F#5:1/3 E5:1/3 D5:1/3 C5:1/3 A4:1/3 F#4:1/3 D5:2 | ~Bb4:1/3 B4:1/3 D5:1/3 G4:1 G5:1/3 E5:1/3 C5:1/3 G4:1 | G4:2 D5:1/3 C5:1/3 A4:1/3 F#4:1'''), 98); s.move(12)
    s.move(0, 'Harmonica'); band(blues); beat(12); harp.line(tune('''~G5!=:7/3 F5:1/3 D5:1/3 F5:1 | ~E5:2/3 C5:1/3 Bb4:1/3 G4:5/3 -:1 | D5:1/3 F5:1/3 G5:1/3 ~Bb5=:2 G5:1 | F5:1/3 D5:1/3 Bb4:1/3 G4:1 -:2 | ~G5=:4/3 E5:1/3 C5:1/3 G5:1/3 ~Bb5:5/3 | A5:1/3 G5:1/3 E5:1/3 C5:1 -:2 |
      ~D5:1 ~D5:1 F5:1/3 D5:1/3 Bb4:1/3 G4:1 | ~G#5=:2 E5:1/3 D5:1/3 B4:1/3 E5:1 | C6:4/3 A5:1/3 G5:1/3 E5:1/3 C5:1 E5:2/3 | ~F#5=:2 A5:1/3 F#5:1/3 D5:1/3 C5:1 | ~B4:2/3 D5:1/3 G5:1 ~Bb5:1/3 G5:1/3 E5:1/3 C5:1 | G5=:2 F#5:1/3 D5:1/3 A4:1/3 D5:1'''), 102); guitar.line(tune('-:4 | -:3 G4:1/3 Bb4:1/3 C5:1/3 | -:4 | -:2 G5:1/3 F5:1/3 D5:1/3 ~Bb4:1/3 G4:2/3 | -:4 | -:2 Bb4:1/3 C5:1/3 Eb5:1/3 ~E5:1'), 80); s.move(12)
    s.move(0, 'Piano'); band(blues, .86); beat(12, .86, ride=True); piano.line(tune('''B5+D6:1/3 B5+D6:1/3 B5+D6:1/3 A5+C6:1/3 G5+B5:1/3 F5+A5:1/3 D5+G5:1 G5:1/3 A#5:1/3 B5:1/3 | E6:1/3 D6:1/3 C6:1/3 Bb5:1/3 G5:1/3 E5:1/3 G5+C6:2 | D6:1/6 G6:1/6 D6:1/6 G6:1/6 D6:1/6 G6:1/6 D6:1/6 G6:1/6 D6:1/6 G6:1/6 D6:1/6 G6:1/6 F6:1/3 D6:1/3 B5:1/3 G5:1 | F5:1/3 F#5:1/3 G5:1/3 B5:1/3 D6:1/3 F6:1/3 D6+G6:2 |
      E6+G6:1/3 E6+G6:1/3 E6+G6:1/3 D6+F6:1/3 C6+E6:1/3 Bb5+D6:1/3 G5+C6:2 | C6:1/3 Bb5:1/3 G5:1/3 E5:1/3 D5:1/3 C5:1/3 Eb5:1/3 E5:1/3 G5:1/3 C6:1 | B5:1/3 D6:1/3 G6:1/3 F6:1/3 D6:1/3 Bb5:1/3 G5:1/3 F5:1/3 D5:1/3 G5:1 | G#5+B5:1/3 G#5+B5:1/3 G#5+B5:1/3 B5+D6:1 E6:1/3 D6:1/3 B5:1/3 G#5:1 |
      A5:1/3 C6:1/3 E6:1/3 G6:1/3 E6:1/3 C6:1/3 A5+E6:2 | F#5:1/3 A5:1/3 C6:1/3 E6:1/3 D6:1/3 C6:1/3 A5:1/3 F#5:1/3 E5:1/3 D5:1 | G5+B5:1/3 D6:1/3 G6:1/3 F6:1 E6:1/3 Bb5:1/3 G5:1/3 E5:1 | D5:1/3 F5:1/3 F#5:1/3 G5:1 F#5+A5+C6:2'''), 100); s.move(12)
    s.move(0, 'All together'); band(blues, 1.12); beat(12, 1.1, ride=True)
    for i, (at, l, c) in enumerate(blues):
        for n in voicings([(0, 4, c)], 58, 75, 3, True)[0][2]:
            if l > 2: horns.play(at + 5 * T, n, .25, 92); horns.play(at + 2, n, 1.6, 86)
    guitar.line(tune('''~G5!=:2 ~Bb5:1/3 G5:1/3 F5:1/3 D5:1 | ~E5:1/3 G5:1/3 C6:1/3 ~Bb5=:2 G5:1 | ~D6!=:3 Bb5:1/3 G5:1/3 F5:1/3 | D5:1/3 F5:1/3 G5:1/3 ~Bb5:1/3 G5:1/3 F5:1/3 D5:1/3 ~Bb4:1/3 G4:1/3 F4:1/3 G4:2/3 |
      ~C6:2/3 ~C6:1/3 ~C6:2/3 ~C6:1/3 Bb5:1/3 G5:1/3 E5:1/3 G5:1 | ~E6=:2 D6:1/3 C6:1/3 Bb5:1/3 G5:1 | ~G5:1/3 Bb5:1/3 D6:1/3 G6=:2 F6:1/3 D6:1/3 Bb5:1/3 | ~B5:1/3 G#5:1/3 E5:1/3 D5:1/3 E5:1/3 G#5:1/3 ~B5=:2 | C6:1/3 A5:1/3 E5:1/3 G5:1 ~E6:1 C6:1/3 A5:1/3 G5:1/3 | ~F#5:1/3 A5:1/3 C6:1/3 ~E6=:2 D6:1/3 C6:1/3 A5:1/3 | B5:1/3 G5:1/3 D5:1/3 F5:1 E5:1/3 G5:1/3 Bb5:1/3 C6:1 | ~Bb5:2/3 G5:1/3 F5:1/3 D5:1/3 ~Bb4:1/3 A4:1/3 C5:1/3 F#5:1/3 A5:1'''), 108); harp.line(tune('-:3 D5:1 | -:4 | -:4 | -:4 | -:4 | -:4 | -:4 | -:4 | E5=:4 | F#5=:4 | G5:2 E5:2 | D5:2 C5:2'), 70); s.move(12)
    s.move(0, 'Ending'); band(progression('G7'), .95); s.drum(kit, 1, dict(h='xoxxoxx.....', k='X.....X.....', s='...X........')); guitar.line(tune('G5:1/3 F5:1/3 D5:1/3 F5:1/3 E5:1/3 D5:1/3 Eb5:1/3 D5:1/3 C5:1/3 D5:1/3 ~Bb4:1/3 G4:1/3'), 96); s.at += 4
    for b, ns in ((0, (43, 56, 60, 63, 66)), (1, (43, 55, 59, 65, 69))): [p.play(b, n + (12 if p is horns else 0), .6 if b == 0 else 4.5, 88) for n in ns[1:] for p in (organ, piano, horns)]; bass.play(b, 32 if b == 0 else 31, .8 if b == 0 else 4.5, 104); kit.play(b, 36, .2, 104); kit.play(b, 49, .2, 96)
    guitar.line(tune('-:5/3 D5:1/3 F5:1/3 G5:1/3 ~Bb5:1/3 G5:1/3 ~D6=:3'), 88); s.at -= 4; s.move(3)
    return s

order = ['neon_lanes', 'rack_em_up', 'seven_ten_split', 'thunder_alley', 'hang_ten_pins', 'last_frame', 'swing_shift', 'extra_life', 'island_spare', 'gutterball_blues']
