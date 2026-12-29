"""Four more records for the jukebox: country, bossa nova, funk and house."""
from band import Song, progression, voicings, tune, analog, drumbox
from songs import strum, hold, rhythm, repeat
from reggae import under, major, later

# ---- Country: a train beat, a fiddle and a banjo ----
def two_step_approach():
    s = Song('Two-Step Approach', 106, swing=.52, seed=41, room='plate')
    kit = s.part(0, drums=True, level=.98, reverb=.1, squash=3); bass = s.part(32, level=1.26, reverb=.01, squash=5, high=2600)
    guitar = s.part(25, level=.66, reverb=.12, pan=.4, low=140); banjo = s.part(105, lead=True, level=.6, reverb=.12, pan=-.38); piano = s.part(3, level=.5, reverb=.14, pan=-.2, low=200)
    fiddle, second = s.part(40, lead=True, level=.9, reverb=.24, tilt=1, squash=3), s.part(40, level=.62, reverb=.26, tilt=1, pan=.3); twang = s.part(27, lead=True, level=.96, reverb=.24, echo=.14, tilt=1, squash=4, pan=.12, tone=((2400, 5, .8), (300, -3, .8)))
    verse, chorus, scale = progression('G|G|C|G|G|Em|A7|D7'), progression('C|G|D7|G|C|G Em|C D7|G'), major(7)
    a = tune('''-:.5 D5:.5 G5:.5 A5:.5 ~B5:1 A5:.5 G5:.5 | D5:.5 E5:.5 G5=:2 -:1 | -:.5 G5:.5 A5:.5 C6:.5 ~E6:1 D6:.5 C6:.5 | B5:.5 A5:.5 G5=:2 -:1 | -:.5 D5:.5 G5:.5 A5:.5 ~B5:1 D6:.5 B5:.5 | G5:.5 A5:.5 B5=:2 -:1 | ~C#6:1 A5:.5 G5:.5 E5:1 G5:1 | F#5:.5 G5:.5 A5=:2 -:1''')
    b = tune('''~E6:1.5 D6:.5 C6:1 G5:1 | ~B5:1.5 A5:.5 G5:1 D5:1 | F#5:.5 A5:.5 C6:1 A5:.5 F#5:.5 D5:1 | G5:.5 A5:.5 B5=:2 -:1 | ~E6:1.5 D6:.5 C6:.5 D6:.5 E6:1 | D6:1 B5:1 G5:1 B5:1 | C6:.5 B5:.5 A5:.5 G5:.5 F#5:.5 G5:.5 A5:1 | G5=:3 -:1''')
    def low(chords):
        for i, (at, l, c) in enumerate(chords):
            r = c.low(31); nxt = chords[(i + 1) % len(chords)][2].low(31); r2 = r - 5 if r > 35 else r + 7
            if l > 2 and i % 4 == 3 and nxt != r: line = [(q, r + d) for q, d in enumerate((0, c.third, 7, nxt - r - 1 if nxt > r else nxt - r + 1))]
            else: line = [(q, r if q % 4 == 0 else r2) for q in range(0, int(l), 2)]
            for q, n in line: bass.play(at + q, n, .8, 104)
    def boom(chords):
        for at, l, notes in voicings(chords, 55, 74, 4):
            for q in range(int(l)): strum(guitar, notes, at + q + .5, .4, 92, spread=.01); strum(guitar, notes[1:], at + q + .75, .2, 66, down=False, spread=.008)
    def tinkle(chords, vel=78): rhythm(piano, chords, 60, 77, ((1, .3, .9), (1.5, .3, 1), (3, .3, .9), (3.5, .4, 1)), vel, 3)
    def pick(chords, vel=84):
        # Three fingers rolling over the strings, with the high one ringing through.
        for at, l, c in chords:
            for k in range(int(l * 4)): banjo.play(at + k / 4, (c.up(3, 55), c.up(4, 55), 79 if 7 in c.tones or 2 in c.tones else c.up(5, 60), c.up(5, 55), c.up(4, 55), c.up(3, 55), 79 if 7 in c.tones else c.up(6, 55), c.up(5, 55))[k % 8], .3, vel + (12 if k % 4 == 0 else 0))
    def beat(bars, full=True): s.drum(kit, bars, dict(s='ooXoooXoooXoooXo' if full else '................', k='x...x...x...x...', p='..x...x...x...x.'), skip=(bars - 1,)); s.drum(kit, 1, dict(s='ooXoooXoXxxXxXXX', k='x...x...x...x...'), at=(bars - 1) * 4); s.drum(kit, 1, dict(c='x...............'), vel=.8)
    def band(chords, bars=8, full=True): low(chords); boom(chords); beat(bars, full)
    s.move(0, 'Opening'); s.drum(kit, 1, dict(s='oooooooooxoxXxXX')); fiddle.line(tune('D5:.25 E5:.25 F#5:.25 G5:.25 A5:.25 B5:.25 C6:.25 D6:.25 ~D6=:2'), 96); s.at += 4; band(verse[:3] + [(12, 4, progression('D7')[0][2])], 4); pick(verse[:3] + [(12, 4, progression('D7')[0][2])]); twang.line(tune('G4:.5 B4:.5 D5:.5 E5:.5 ~G5=:2 | D5:.5 B4:.5 A4:.5 G4:.5 ~B4:1 G4:1 | C5:.5 E5:.5 G5:.5 A5:.5 ~G5=:2 | F#4:.5 A4:.5 C5:.5 D5:.5 F#5:1 D5:1'), 98); s.move(4)
    s.move(0, 'Verse'); band(verse, full=False); fiddle.line(a, 96); s.move(8); band(verse); pick(verse, 70); tinkle(verse); fiddle.line(a, 100); s.move(8)
    s.move(0, 'Chorus'); band(chorus); tinkle(chorus, 86); fiddle.line(b, 106); second.line(under(b, scale, chorus), 96); s.move(8)
    s.move(0, 'Banjo'); band(verse); banjo.line(tune('''G4:.25 B4:.25 D5:.25 G5:.25 B4:.25 D5:.25 G5:.25 D5:.25 B5:.25 G5:.25 D5:.25 B4:.25 D5:.25 G5:.25 B5:.25 D6:.25 | B5:.25 G5:.25 D5:.25 E5:.25 G5:.25 E5:.25 D5:.25 B4:.25 A4:.25 B4:.25 D5:.25 B4:.25 G4:1 | C5:.25 E5:.25 G5:.25 C6:.25 E5:.25 G5:.25 C6:.25 G5:.25 E6:.25 C6:.25 G5:.25 E5:.25 G5:.25 A5:.25 C6:.25 E6:.25 | D6:.25 B5:.25 G5:.25 D5:.25 E5:.25 G5:.25 A5:.25 B5:.25 G5:1 -:1 |
      D6:.25 B5:.25 G5:.25 D6:.25 B5:.25 G5:.25 D6:.25 B5:.25 G5:.25 B5:.25 D6:.25 G6:.25 D6:.25 B5:.25 G5:.25 D5:.25 | E5:.25 G5:.25 B5:.25 E6:.25 B5:.25 G5:.25 E5:.25 G5:.25 B5:.25 G5:.25 E5:.25 D5:.25 B4:1 | A4:.25 C#5:.25 E5:.25 G5:.25 A5:.25 G5:.25 E5:.25 C#5:.25 E5:.25 G5:.25 A5:.25 C#6:.25 E6:.25 C#6:.25 A5:.25 G5:.25 | F#5:.25 A5:.25 C6:.25 D6:.25 C6:.25 A5:.25 F#5:.25 D5:.25 E5:.25 F#5:.25 A5:.25 C6:.25 D6:1'''), 108); tinkle(verse); s.move(8)
    s.move(0, 'Chorus'); band(chorus); tinkle(chorus, 86); pick(chorus, 72); fiddle.line(b, 106); second.line(under(b, scale, chorus), 98); s.move(8)
    s.move(0, 'Guitar'); band(verse); twang.line(tune('''~B4:.5 D5:.25 E5:.25 G5:.5 E5:.5 D5:.5 B4:.5 G4:1 | D4:.25 E4:.25 G4:.25 A4:.25 ~B4:.5 D5:.5 ~B4:.5 A4:.5 G4:1 | ~E5:.5 G5:.25 A5:.25 C6:.5 A5:.5 G5:.5 E5:.5 C5:1 | D5:.25 E5:.25 D5:.25 B4:.25 A4:.25 G4:.25 E4:.25 D4:.25 G4=:2 | ~B4+D5:.5 ~B4+D5:.5 G5:.5 ~B4+D5:.5 E5:.5 D5:.5 B4:1 | G4:.25 A4:.25 B4:.25 D5:.25 E5:.5 G5:.5 ~B5=:2 | ~C#5:.5 E5:.5 G5:.5 A5:.5 G5:.25 E5:.25 C#5:.25 A4:.25 G4:.5 E4:.5 | F#4:.25 A4:.25 C5:.25 D5:.25 F#5:.5 A5:.5 ~C6:.5 A5:.5 F#5:1'''), 106); tinkle(verse); s.move(8)
    s.move(0, 'Piano'); band(verse); piano.line(tune('''G5+B5:.5 G5+B5:.25 G5+B5:.25 A5+C6:.5 G5+B5:.5 D6:.5 B5:.5 G5:1 | D5:.25 E5:.25 G5:.25 A5:.25 B5:.25 A5:.25 G5:.25 E5:.25 D5:1 G5:1 | G5+C6:.5 G5+C6:.25 G5+C6:.25 A5+E6:.5 G5+C6:.5 E6:.5 C6:.5 G5:1 | D6:.25 B5:.25 G5:.25 D5:.25 E5:.25 G5:.25 A5:.25 A#5:.25 G5+B5:2 | B5+D6:.5 G6:.5 B5+D6:.5 G6:.5 E6:.5 D6:.5 B5:1 | E5:.25 G5:.25 B5:.25 E6:.25 D6:.5 B5:.5 G5+B5:2 | A5+C#6:.5 A5+C#6:.5 G5+A5:.5 E5:.5 C#6:.25 E6:.25 C#6:.25 A5:.25 G5:1 | F#5+A5:.5 C6:.5 D6:.25 C6:.25 A5:.25 F#5:.25 D5:1 D6:1'''), 110); s.move(8)
    s.move(0, 'Verse'); band(verse, full=False); fiddle.line(a, 102); banjo.line([(q + .5, n - 12, .4, m) for q, n, l, m in a if l > 1.5 for q in (q, q + .5, q + 1)], 84); s.move(8)
    s.move(0, 'Last chorus'); band(chorus); tinkle(chorus, 90); pick(chorus, 78); fiddle.line(b, 110); second.line(under(b, scale, chorus), 102); s.move(8)
    s.move(0, 'Ending'); band(progression('C|G|C D7|G'), 4); pick(progression('C|G|C D7'), 80); fiddle.line(tune('~E6:1.5 D6:.5 C6:1 G5:1 | ~B5:1.5 A5:.5 G5:1 D5:1 | C6:.5 B5:.5 A5:.5 G5:.5 F#5:.5 G5:.5 A5:1 | ~G5:.25 A5:.25 B5:.25 D6:.25 E6:.25 D6:.25 B5:.25 A5:.25 G5:1 -:1'), 108); s.move(4)
    s.at -= 1; [p.play(q, n, .3 if q < .8 else 1.6, 108) for q, d in ((0, 7), (1, 0)) for p, n in ((bass, 31 + d), (fiddle, 79 + d if d else 79), (piano, 67 + d), (piano, 71 + d))]; strum(guitar, (55, 59, 62, 67, 71), 1, 1.6, 104); kit.play(0, 38, .2, 96); kit.play(1, 36, .2, 110); kit.play(1, 49, .2, 96); s.move(1)
    return s

# ---- Bossa nova ----
def lane_nine_bossa():
    s = Song('Lane Nine Bossa', 132, seed=42, room='plate')
    kit = s.part(40, drums=True, level=.74, reverb=.12); shake = s.part(0, drums=True, level=.4, reverb=.1, pan=.35); bass = s.part(32, level=1.18, reverb=.02, squash=5, high=2400)
    guitar = s.part(24, level=.94, reverb=.16, pan=.28, low=110); flute = s.part(73, lead=True, level=.9, reverb=.34, echo=.08, tilt=1); vibes = s.part(11, lead=True, level=.72, reverb=.3, pan=-.3); piano = s.part(0, lead=True, level=.72, reverb=.2, pan=-.18); strings = s.part(48, level=.5, reverb=.4, width=1.4, low=200); sax = s.part(65, lead=True, level=.84, reverb=.3, tilt=1)
    verse = progression('Cmaj9|Cmaj9|Am9|Am9|Dm9|G13|Em7|A7b9|Dm9|Dm9|Bm7b5|E7b9|Am9|D9|Dm9|G13'); bridge = progression('Fmaj9|Fmaj9|Fm6|Fm6|Em7|Em7|A7b9|A7b9|Dm9|Dm9|Fm6|Fm6|Em7|A7b9|Dm9|G13')
    a = tune('''G5:1.5 E5:.5 D5:1 E5:1 | B4=:3 -:1 | C5:1.5 E5:.5 G5:1 B5:1 | A5=:3 -:1 | F5:1.5 A5:.5 C6:1 E6:1 | D6:1.5 B5:.5 A5=:2 | G5:1.5 B5:.5 D6:1 B5:1 | Bb5:1.5 G5:.5 E5=:2 |
      F5:1.5 E5:.5 D5:1 F5:1 | A5=:3 -:1 | D5:1.5 F5:.5 A5:1 D6:1 | B5:1.5 G#5:.5 E5=:2 | C6:1.5 B5:.5 A5:1 E5:1 | F#5=:3 -:1 | F5:1.5 E5:.5 D5:1 C5:1 | B4:1.5 D5:.5 E5=:2''')
    b = tune('''A5:3 G5:1 | E5:1.5 G5:.5 C6=:2 | Ab5:3 G5:1 | F5:1.5 Ab5:.5 D6=:2 | B5:3 A5:1 | G5:1.5 B5:.5 D6=:2 | C#6:3 Bb5:1 | A5:1.5 G5:.5 E5=:2 | F5:.5 A5:.5 C6:.5 E6:.5 D6:1 C6:1 | A5=:3 -:1 | F5:.5 Ab5:.5 C6:.5 D6:.5 C6:1 Ab5:1 | F5=:3 -:1 | G5:1.5 B5:.5 D6:1 B5:1 | Bb5:1.5 A5:.5 G5:1 E5:1 | F5:1.5 A5:.5 C6:1 A5:1 | B5=:3 -:1''')
    def low(chords, vel=94):
        for i, (at, l, c) in enumerate(chords):
            r = c.low(33) if c.low(33) < 43 else c.low(28); fifth = 6 if 'b5' in c.kind else 7; f = r + fifth if r < 38 else r + fifth - 12
            for q, n, long in ((0, r, 1.4), (1.5, f, .45), (2, f, 1.4), (3.5, r, .45)): bass.play(at + q, n, long, vel - (10 if q % 1 else 0))
    def comp(chords, vel=80):
        for i, (at, l, notes) in enumerate(voicings(chords, 52, 72, 4, True)):
            for q, long in (((0, .8), (1, .4), (2.5, .9)) if i % 2 == 0 else ((.5, .8), (1.5, .4), (3, .9))): strum(guitar, notes, at + q, long, vel + (4 if q % 1 else 0), spread=.008)
    def beat(bars, vel=1.): s.drum(kit, bars, dict(r='x.....x.....x.......x.....x.....', k='x..ox..ox..ox..o'), vel=vel); s.drum(shake, bars, dict(x='xoxoxoxoxoxoxoxo'), vel=vel); s.drum(kit, bars, dict(h='o.o.x.o.'), vel=vel * .8)
    def band(chords, bars=16, vel=1.): low(chords, 94 * vel); comp(chords, 80 * vel); beat(bars, vel)
    s.move(0, 'Opening'); comp(progression('Dm9|G13|Cmaj9|A7b9|Dm9|G13|Cmaj9|G13'), 84); s.drum(shake, 8, dict(x='xoxoxoxo')); s.at += 16; low(progression('Dm9|G13|Cmaj9|G13')); beat(4); vibes.line(tune('-:2 A5:.5 C6:.5 E6:1 | D6=:3 -:1 | -:2 G5:.5 B5:.5 D6:1 | B5=:3 -:1'), 84); s.at -= 16; s.move(8)
    s.move(0, 'Flute'); band(verse, vel=.95); flute.line(a, 94); s.move(16); s.move(0, 'Middle'); band(bridge); flute.line(b, 98); hold(strings, bridge, 60, 79, 70, 4, True); s.move(16)
    s.move(0, 'Vibraphone'); band(verse); vibes.line(tune('''E5:.5 G5:.5 B5:.5 D6:.5 -:.5 B5:.5 G5:1 | E5:.5 D5:.5 E5:.5 G5:.5 B5:2 | C6:.5 B5:.5 G5:.5 E5:.5 -:.5 G5:.5 A5:1 | B5:.5 C6:.5 E6:.5 G6:.5 E6:2 | F6:.5 E6:.5 C6:.5 A5:.5 -:.5 F5:.5 A5:1 | B5:.5 A5:.5 F5:.5 E5:.5 B5:2 | D6:.5 B5:.5 G5:.5 E5:.5 -:.5 G5:.5 B5:1 | C#6:.5 Bb5:.5 G5:.5 E5:.5 C#5:2 |
      D5:.5 F5:.5 A5:.5 C6:.5 E6:1 D6:.5 C6:.5 | A5:.5 F5:.5 D5:.5 F5:.5 A5:2 | F6:.5 D6:.5 B5:.5 A5:.5 -:.5 D6:.5 B5:1 | G#5:.5 B5:.5 D6:.5 F6:.5 E6:2 | C6:.5 E6:.5 B5:.5 E6:.5 A5:.5 E6:.5 G5:1 | F#5:.5 A5:.5 C6:.5 E6:.5 D6:2 | F5+A5:.5 F5+A5:.5 -:.5 F5+C6:1 A5+D6:1.5 | B5+E6:1.5 A5+D6:.5 F5+B5:2'''), 98); s.move(16)
    s.move(0, 'Saxophone'); band(bridge); sax.line(b, 98); hold(strings, bridge, 60, 79, 74, 4, True); s.move(16)
    s.move(0, 'Piano'); band(verse); piano.line(tune('''-:.5 G5+B5:1 G5+B5:.5 E5+G5:1 D5+G5:1 | -:.5 E5+B5:1.5 D6:1 B5:1 | -:.5 E5+C6:1 E5+C6:.5 G5+B5:1 E5+A5:1 | C6:.5 B5:.5 G5:.5 E5:.5 C5+G5:2 | -:.5 F5+A5:1 F5+A5:.5 A5+C6:1 C6+E6:1 | D6:.5 B5:.5 A5:.5 F5:.5 E5+B5:2 | B5:.5 D6:.5 G6:.5 D6:.5 B5:.5 G5:.5 E5:1 | G5:.5 Bb5:.5 C#6:.5 E6:.5 G5+Bb5:2 |
      -:.5 F5+C6:1 F5+C6:.5 E5+A5:1 D5+F5:1 | A5:.5 C6:.5 E6:.5 F6:.5 E6:1 C6:1 | D6:.5 F6:.5 D6:.5 B5:.5 A5:.5 F5:.5 D5:1 | E5:.5 G#5:.5 B5:.5 D6:.5 F6:1 E6:1 | C6+E6:1.5 B5+E6:.5 A5+E6:1 G5+E6:1 | F#5+D6:1.5 E5+C6:.5 F#5+A5:2 | F5+A5:.5 A5+C6:.5 C6+E6:.5 A5+C6:.5 F5+A5:2 | E5+B5:1.5 D5+A5:.5 B4+F5:2'''), 100); s.move(16)
    s.move(0, 'Flute again'); band(verse, vel=1.04); flute.line(a, 102); vibes.line([(q + 2, n, .9, '') for at, l, c in verse if at % 8 == 4 for q, n in ((at, c.up(5, 65)), (at + 1, c.up(4, 65)))], 72); hold(strings, verse, 60, 79, 64, 4, True); s.move(16)
    s.move(0, 'Ending'); band(progression('Dm9|G13|Em7|A7b9|Dm9|G13|Cmaj9|Cmaj9'), 8, .95); flute.line(tune('F5:1.5 E5:.5 D5:1 C5:1 | B4:1.5 D5:.5 E5=:2 | G5:1.5 B5:.5 D6:1 B5:1 | Bb5:1.5 G5:.5 E5=:2 | F5:1.5 A5:.5 C6:1 E6:1 | D6:1.5 B5:.5 A5=:2 | G5=:6'), 92); s.move(8)
    bass.play(0, 36, 3.5, 90); strum(guitar, (52, 55, 59, 62), 0, 3.5, 80, spread=.05); [vibes.play(.5 + k * .5, n, 2.5, 76) for k, n in enumerate((76, 79, 83, 86, 91))]; kit.play(0, 49, .2, 54); s.move(1.4)
    return s

# ---- Funk ----
def split_personality():
    s = Song('Split Personality', 103, swing=.5, seed=43, room='club')
    kit = s.part(8, drums=True, level=1.24, reverb=.08, squash=4); hands = s.part(0, drums=True, level=.44, reverb=.12, pan=-.35); bass = s.part(36, level=1.3, reverb=0, squash=6, high=4200)
    clav = s.part(7, level=.72, reverb=.08, pan=-.4, drive=1.4, low=200); scratch = s.part(28, level=.56, reverb=.08, pan=.42, low=320); organ = s.part(16, bank=8, lead=True, level=.6, reverb=.14, pan=-.1, width=1.3, drive=1.4)
    trumpet, tenor, bone = s.part(56, lead=True, level=.74, reverb=.16, pan=.18, squash=3), s.part(66, lead=True, level=.86, reverb=.16, tilt=1, pan=-.14, squash=3), s.part(57, level=.66, reverb=.16, pan=.3, squash=3); solo = s.part(29, lead=True, level=.84, reverb=.2, echo=.14, tilt=1, squash=3)
    T = .25
    def groove(root, bars, busy=False):
        one = ((0, 0, .4), (.75, 0, .15), (1.25, 10, .15), (1.5, 12, .2), (2.5, 0, .2), (2.75, 3, .2), (3.25, 5, .15), (3.5, 7, .2), (3.75, 10, .15)); two = ((0, 0, .4), (.75, 12, .15), (1.5, 10, .2), (1.75, 7, .15), (2.5, 5, .2), (3, 3, .2), (3.25, 5, .15), (3.5, 3, .2), (3.75, -2, .15))
        for bar in range(bars):
            for q, n, l in (two if bar % 2 else one): bass.play(bar * 4 + q, root + n, l, 112 if q == 0 else 96)
    def keys(notes, bars, vel=94):
        for bar in range(bars):
            for q, l, v in ((0, .2, 1), (.75, .12, .9), (1.5, .12, 1), (1.75, .12, .7), (2.25, .12, .8), (2.75, .2, 1), (3.5, .12, .9)): [clav.play(bar * 4 + q, n, l, vel * v) for n in notes]
    def chick(notes, bars): [strum(scratch, notes, bar * 4 + k * T, .09, 92 if k % 8 in (3, 6) else 54, down=k % 2 == 0, spread=.003) for bar in range(bars) for k in range(16) if k not in (0, 8)]
    def beat(bars, fill=True, ride=False): s.drum(kit, bars, {'k': 'X.x....x..xx..x.', 's': '....X..o.o..X..o', ('d' if ride else 'h'): 'x.x.x.x.x.x.x.' + ('x.' if ride else '..'), 'o': '................' if ride else '..............x.'}, skip=(bars - 1,) if fill else ()); fill and s.drum(kit, 1, dict(k='X.x....x........', s='....X..oX.XX.XXX', h='x.x.x.x.........'), at=(bars - 1) * 4); s.drum(kit, 1, dict(c='x...............')); s.drum(hands, bars, dict(z='x..x..x.x..x..x.', a='....x.......x...'), vel=.8)
    def vamp(bars=8, **k): groove(28, bars); keys((64, 67, 69, 74), bars); chick((67, 71, 74), bars); beat(bars, **k)
    def punch(line, vel=106, chords=None): trumpet.line(line, vel); tenor.line(under(line, major(2), chords) if chords else [(q, n - 5 if n % 12 in (2, 7, 9) else n - 3 if n % 12 in (11,) else n - 5, l, m) for q, n, l, m in line], vel - 6); bone.line([(q, n - 12, l, m) for q, n, l, m in line], vel - 6)
    head = tune("""E5':.5 G5':.25 E5':.25 -:.5 A5:.25 Bb5:.25 B5':.5 A5':.25 G5':.25 E5':1 | -:1.5 D5':.25 E5':.25 -:.5 G5':.5 E5':1 | E5':.5 G5':.25 E5':.25 -:.5 A5:.25 Bb5:.25 B5':.5 D6':.25 B5':.25 E6':1 | -:1.5 D6':.25 B5':.25 A5':.25 G5':.25 E5':.25 D5':.25 E5':1""")
    turn = progression('A7|A7|C9|B7#9|A7|A7|C9|B7#9')
    def middle():
        for at, l, c in turn: r = c.low(33) if c.low(33) < 40 else c.low(28); [bass.play(at + q, r + n, d, 108) for q, n, d in ((0, 0, .6), (.75, 0, .15), (1.5, 12, .2), (1.75, 10, .15), (2.5, 7, .3), (3, c.third, .2), (3.5, 0, .2))]
        rhythm(clav, turn, 60, 77, ((0, .3, 1), (.75, .12, .8), (1.5, .3, 1), (2.75, .12, .9), (3.5, .2, .9)), 94, 4, True); hold(organ, turn, 60, 77, 78, 4, True); beat(8, ride=True)
    lift = tune("""C#6:1.5 A5:.5 G5:1 E5:1 | G5:.5 A5:.5 C#6:1 E6=:2 | D6:1.5 C6:.5 Bb5:1 G5:1 | F#5':.5 A5':.5 B5':.5 D#6':.5 -:1 B5':1 | C#6:1.5 E6:.5 G6:1 E6:1 | C#6:.5 A5:.5 G5:1 A5=:2 | E6:1.5 D6:.5 C6:1 G5:1 | D6':.5 D6':.5 -:.5 D#6':.5 -:1 B5':1""")
    s.move(0, 'Opening'); s.drum(kit, 2, dict(k='X.x....x..xx..x.', s='....X..o.o..X..o', h='x.x.x.x.x.x.x.x.')); s.at += 8; groove(28, 4); beat(4); s.at += 8; keys((64, 67, 69, 74), 2); s.at -= 16; s.move(6)
    s.move(0, 'Horns'); vamp(); punch(head); punch(later(head, 16)); s.move(8)
    s.move(0, 'Middle'); middle(); punch(lift, 102, turn); s.move(8); s.move(0, 'Horns'); vamp(); punch(head, 108); punch(later(head, 16), 108); s.move(8)
    s.move(0, 'Organ'); vamp(ride=True); organ.line(tune('''E5:.25 G5:.25 A5:.25 B5:.25 D6:.5 B5:.5 A5:.25 G5:.25 E5:.5 -:1 | G5+B5:.25 G5+B5:.25 -:.25 G5+B5:.25 A5+D6:.5 G5+B5:.5 E5:2 | E6:.25 D6:.25 B5:.25 D6:.25 E6:.25 D6:.25 B5:.25 D6:.25 E6:.5 G6:.5 E6:1 | D6:.25 B5:.25 A5:.25 G5:.25 A5:.25 Bb5:.25 A5:.25 G5:.25 E5:1 -:1 |
      B5+E6:.75 B5+E6:.75 B5+E6:.5 A5+D6:.75 G5+B5:.75 E5:.5 | -:.5 G5:.25 A5:.25 Bb5:.25 B5:.25 D6:.25 E6:.25 G6:1 E6:1 | E6:4 | D6:.25 E6:.25 D6:.25 B5:.25 A5:.25 B5:.25 A5:.25 G5:.25 E5:.25 D5:.25 E5:.25 G5:.25 E5:1'''), 112); s.move(8)
    s.move(0, 'Breakdown'); groove(28, 8); s.drum(kit, 7, dict(k='X.x....x..xx..x.', s='....X..o.o..X..o', l='....x.......x...')); s.drum(kit, 1, dict(s='X.XXX.XXX.XXXXXX', k='X...X...X...X...'), at=28); s.at += 16; keys((64, 67, 69, 74), 4); chick((67, 71, 74), 4); s.at -= 16; punch(tune("-:14 E5':.25 G5':.25 -:.5 E5':1"), 100); s.move(8)
    s.move(0, 'Guitar'); vamp(ride=True); solo.line(tune('''~B4:.5 D5:.25 E5:.25 ~G5:1 E5:.25 D5:.25 B4:.5 ~A4:.5 G4:.5 | E4:.25 G4:.25 A4:.25 B4:.25 ~D5=:2 -:1 | ~A5:.5 G5:.25 E5:.25 ~A5:.5 G5:.25 E5:.25 D5:.25 E5:.25 G5:.5 E5:1 | ~B5!=:3 A5:.5 G5:.5 | E5:.25 G5:.25 A5:.25 ~Bb5:.25 A5:.25 G5:.25 E5:.5 D5:.25 E5:.25 D5:.25 B4:.25 A4:.5 G4:.5 | ~B4:.25 D5:.25 ~B4:.25 D5:.25 E5:.5 G5:.5 ~A5=:2 | ~D6:.75 ~D6:.75 ~D6:.5 B5:.5 A5:.5 G5:1 | E5:.25 G5:.25 E5:.25 D5:.25 B4:.25 A4:.25 G4:.25 A4:.25 E4=:2'''), 110); s.move(8)
    s.move(0, 'Middle'); middle(); punch(lift, 106, turn); s.move(8); s.move(0, 'All together'); vamp(ride=True); punch(head, 112); punch(later(head, 16), 112); solo.line(tune('-:6 ~B5:.5 A5:.25 G5:.25 E5:1 | -:4 | -:2 ~D6:.5 B5:.25 A5:.25 G5:1 | -:4 | -:2 ~E6:1 D6:.5 B5:.5'), 92); s.move(8)
    s.move(0, 'Ending'); vamp(4); punch(head, 112); s.move(4); [p.play(0, n, .5, 116) for p, n in ((bass, 28), (trumpet, 83), (tenor, 74), (bone, 67), (organ, 64), (organ, 67), (organ, 74), (clav, 64), (clav, 67))]; kit.play(0, 36, .2, 116); kit.play(0, 49, .2, 108); s.move(.7)
    return s

# ---- House, for after midnight ----
def half_past_closing():
    s = Song('Half Past Closing', 122, swing=.53, seed=44, room='plate')
    kit = s.part(drums=True, synth=drumbox(), level=1.4, reverb=.04, squash=3, loose=0); hands = s.part(0, drums=True, level=.36, reverb=.12, pan=.35)
    bass = s.part(synth=analog(.5, detune=(0,), cut=260, open=1900, sweep=.07, decay=.2, keep=.4, release=.05, sub=.8, spread=0), level=1.12, reverb=0, duck=.4, loose=0)
    piano = s.part(1, level=.86, reverb=.16, low=200, duck=.2); organ = s.part(17, level=.6, reverb=.14, pan=-.3, duck=.3); strings = s.part(48, level=.62, reverb=.34, width=1.4, low=200, duck=.45); pad = s.part(synth=analog(detune=(-12, -5, 0, 6, 11), cut=1900, open=900, sweep=1., attack=.4, keep=1, release=.7, spread=.95), level=.5, reverb=.34, duck=.5, low=180)
    lead = s.part(lead=True, synth=analog('saw', detune=(-5, 5), cut=2100, open=5600, sweep=.2, attack=.01, decay=.3, keep=.6, release=.16, vibrato=.22), level=.78, reverb=.24, echo=.34); sax = s.part(66, lead=True, level=.86, reverb=.3, echo=.24, tilt=1, squash=3)
    loop, lift = progression('Am9|Fmaj9|Dm9|Em7'), progression('Fmaj9|G|Em7|Am9|Fmaj9|G|Am9|Am9'); two = repeat(loop, 2)
    hook = tune('''-:.5 E5:.5 A5:.5 B5:.5 C6:1 B5:.5 A5:.5 | G5:.5 A5:.5 E5=:2 -:1 | -:.5 D5:.5 F5:.5 A5:.5 C6:1 A5:.5 F5:.5 | G5:.5 B5:.5 E5=:2 -:1 | -:.5 E5:.5 A5:.5 B5:.5 C6:1 D6:.5 E6:.5 | C6:.5 A5:.5 G5=:2 -:1 | F5:.5 A5:.5 C6:.5 E6:.5 D6:1 C6:1 | B5:.5 G5:.5 E5=:2 -:1''')
    air = tune('''C6:1.5 A5:.5 F5:1 A5:1 | B5:1.5 G5:.5 D6=:2 | B5:1 G5:.5 B5:.5 E6:1 D6:1 | C6=:3 -:1 | A5:.5 C6:.5 E6:1 D6:1 C6:1 | D6:1.5 B5:.5 G5=:2 | E5:.5 A5:.5 C6:.5 E6:.5 A6:1 G6:1 | E6=:3 -:1''')
    def low(chords):
        for i, (at, l, c) in enumerate(chords): r = c.low(33) if c.low(33) < 42 else c.low(28); [bass.play(at + q, r + n, d, v) for q, n, d, v in ((0, 0, .3, 104), (.5, 0, .3, 112), (1.25, 0, .2, 90), (1.5, 12, .3, 110), (2.5, 0, .3, 112), (2.75, 7, .2, 88), (3.5, 10 if c.third == 3 else 7, .3, 108))]
    def chords_(chords, vel=94): rhythm(piano, chords, 57, 76, ((0, .3, 1), (.75, .3, .95), (1.5, .4, 1), (2.5, .25, .9), (3.25, .3, 1)), vel, 4, True)
    def beat(bars, hats=True, clap=True, fill=True):
        s.drum(kit, bars, dict(k='X...X...X...X...', o='..x...x...x...x.' if hats else '................', h='xo.xxo.xxo.xxo.x' if hats else '................', l='....x.......x...' if clap else '................'), skip=(bars - 1,) if fill else ())
        if fill: s.drum(kit, 1, dict(k='X...X...X.......', o='..x...x.........', l='....x.......x.xx', s='........o.o.xxXX'), at=(bars - 1) * 4)
        if hats: s.drum(hands, bars, dict(a='xoxoxoxoxoxoxoxo', z='..x..x....x..x..'), vel=.8)
    s.move(0, 'Opening'); beat(8, clap=False); s.at += 16; low(loop); s.at -= 16; hold(pad, two, 57, 76, 80, 4, True); s.move(8)
    s.move(0, 'Piano'); beat(8); low(two); chords_(two); s.move(8); s.move(0, 'Hook'); beat(8); low(two); chords_(two); hold(pad, two, 57, 76, 80, 4, True); lead.line(hook, 100); s.move(8)
    s.move(0, 'Lift'); beat(8); low(lift); chords_(lift); hold(strings, lift, 62, 81, 86, 4); lead.line(air, 104); s.move(8)
    s.move(0, 'Breakdown'); hold(pad, two, 57, 76, 92, 4, True); chords_(loop, 80); sax.line(tune('''-:1 E5:.5 G5:.5 A5=:2 | C6:.5 B5:.5 G5:.5 E5:.5 G5=:2 | -:1 F5:.5 A5:.5 ~C6=:2 | B5:.5 A5:.5 G5:.5 D5:.5 E5=:2 | -:.5 A5:.5 C6:.5 E6:.5 ~D6=:2 | C6:.5 A5:.5 G5:.5 A5:.5 C6=:2 | A5:.5 C6:.5 D6:.5 F6:.5 E6:1 D6:1 | ~E6!=:3.5'''), 100); s.at += 16; s.drum(kit, 3, dict(k='X...X...X...X...', l='................')); s.drum(kit, 1, dict(s='x.x.x.x.xxxxXXXX'), at=12); s.at -= 16; s.move(8)
    s.move(0, 'Hook'); beat(8); low(two); chords_(two, 100); hold(strings, two, 62, 81, 78, 4); lead.line(hook, 106); s.move(8); s.move(0, 'Saxophone'); beat(8); low(two); chords_(two); sax.line(tune('''A5:.5 C6:.25 A5:.25 G5:.5 E5:.5 G5:.5 A5:.5 ~C6:1 | A5:.5 G5:.5 E5:.5 G5:.5 A5=:2 | D6:.5 C6:.25 A5:.25 F5:.5 A5:.5 C6:.5 D6:.5 ~F6:1 | E6:.5 D6:.5 B5:.5 G5:.5 E5=:2 | ~E6:.5 ~E6:.5 D6:.5 C6:.5 A5:.5 C6:.5 E6:1 | G6:.5 E6:.5 C6:.5 A5:.5 G5=:2 | F5:.25 A5:.25 C6:.5 E6:.5 D6:.5 C6:.5 A5:.5 F5:1 | G5:.5 B5:.5 D6:.5 G6:.5 ~E6=:2'''), 104); [organ.play(at + q, n, .2, 82) for at, l, notes in voicings(two, 60, 76, 3) for q in (.5, 1.5, 2.5, 3.5) for n in notes]; s.move(8)
    s.move(0, 'Lift'); beat(8); low(lift); chords_(lift, 100); hold(strings, lift, 62, 81, 92, 4); lead.line(air, 108); s.move(8)
    s.move(0, 'Half the lights'); beat(8, hats=False, fill=False); low(two); hold(pad, two, 57, 76, 90, 4, True); lead.line([x for x in hook if x[0] >= 16], 88, at=0); s.move(8)
    s.move(0, 'Last hook'); beat(8); low(two); chords_(two, 102); hold(strings, two, 62, 81, 86, 4); lead.line(hook, 108); sax.line([(q, n - 12, l, m) for q, n, l, m in hook if l >= 2], 84); s.move(8); s.move(0, 'Last lift'); beat(8); low(lift); chords_(lift, 104); hold(strings, lift, 62, 81, 96, 4); lead.line(air, 110); sax.line(under(air, major(0), lift), 88); s.move(8)
    s.move(0, 'Ending'); beat(8, clap=False, fill=False); low(loop); hold(pad, two, 57, 76, 84, 4, True); s.move(8); bass.play(0, 33, 3, 100); [(piano.play(0, n, 3.5, 90), pad.play(0, n, 3.5, 84)) for n in (57, 60, 64, 67, 71)]; kit.play(0, 36, .2, 112); kit.play(0, 49, .2, 90); s.move(1.2)
    return s

order = ['two_step_approach', 'lane_nine_bossa', 'split_personality', 'half_past_closing']
