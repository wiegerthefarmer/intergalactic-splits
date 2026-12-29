"""Ten more from the islands: one drop, steppers, rockers, lovers rock, early reggae,
two-tone ska, dub, digital reggae, soca and calypso."""
from band import Song, progression, voicings, tune, analog, drumbox
from songs import strum, hold, rhythm, repeat
from reggae import Riddim, under, major, later

# ---- One drop, in a good mood ----
def easy_rolling():
    s = Song('Easy Rolling', 82, seed=51, room='spring'); r = Riddim(s, floor=34, top=78, push=.05)
    trumpet, bone = s.part(56, lead=True, level=.8, reverb=.26, echo=.16, tilt=1, pan=-.1, squash=3), s.part(57, level=.72, reverb=.26, echo=.16, tilt=1, pan=.22, squash=3); kalimba = s.part(108, lead=True, level=.8, reverb=.26, echo=.26, pan=.15); oohs = s.part(53, level=.46, reverb=.4, width=1.5)
    verse, chorus, scale = progression('Eb|Eb|Ab|Bb|Eb|Cm|Ab Bb|Eb'), progression('Ab|Bb|Gm|Cm|Ab|Bb|Eb|Bb'), major(3)
    one, two = 'R@0:.7 3@1:.35 5@1.5:.4 6@2:.4 5@2.5:.7 3@3.5:.35', 'R@.5:.35 R@1:.35 3@1.5:.35 5@2:.7 R@3:.4 2@3.5:.35'
    a = tune('''-:1 G5:.5 F5:.5 Eb5:1 Bb4:1 | Eb5:.5 F5:.5 G5=:2 -:1 | -:1 Ab5:.5 G5:.5 F5:.5 Eb5:.5 C5:1 | D5:.5 Eb5:.5 F5=:2 -:1 | -:1 G5:.5 F5:.5 Eb5:1 Bb5:1 | G5:.5 F5:.5 Eb5=:2 -:1 | C5:.5 Eb5:.5 Ab5:1 G5:.5 F5:.5 D5:1 | Eb5=:3 -:1''')
    b = tune('''C6:1.5 Bb5:.5 Ab5:1 Eb5:1 | D5:.5 F5:.5 Bb5=:2 F5:1 | Bb5:1 G5:.5 Bb5:.5 D6:1 Bb5:1 | G5:.5 Eb5:.5 C5=:2 -:1 | C6:1 Eb6:.5 C6:.5 Ab5:1 C6:1 | Bb5:1 Ab5:.5 F5:.5 D5:1 F5:1 | G5:.5 Ab5:.5 Bb5:1 G5:.5 F5:.5 Eb5:1 | F5=:2 -:2''')
    def horns(line, chords, vel=98): r.sing(trumpet, line, vel); r.sing(bone, under(line, scale, chords), vel - 8, up=-12 if min(n for _, n, _, _ in line) > 80 else 0)
    s.move(0, 'Opening'); r.roll(); s.at += 4; r.band(verse[:4], one, two, bars=4); kalimba.line(tune('G5:.25 Bb5:.25 Eb6:.5 Bb5:.5 G5:.5 Eb5:1 -:1 | G5:.25 Bb5:.25 Eb6:.5 G6:.5 Eb6:.5 Bb5=:2 | Ab5:.25 C6:.25 Eb6:.5 C6:.5 Ab5:.5 Eb5:1 -:1 | F5:.25 Ab5:.25 Bb5:.5 D6:.5 F6:.5 D6=:2'), 92); s.move(4)
    s.move(0, 'Verse'); r.band(verse, one, two); r.sing(trumpet, a, 94); s.move(8); r.band(verse, one, two, twice=True); horns(a, verse); s.move(8)
    s.move(0, 'Chorus'); r.band(chorus, one, two, style='rockers'); horns(b, chorus, 104); hold(oohs, chorus, 60, 77, 70, 3); s.move(8)
    s.move(0, 'Thumb piano'); r.band(verse, one, two); kalimba.line(tune('''Eb6:.25 Bb5:.25 G5:.25 Bb5:.25 Eb6:.5 G6:.5 F6:.5 Eb6:.5 Bb5:1 | G5:.25 Bb5:.25 Eb6:.25 Bb5:.25 G6:1 Eb6:1 Bb5:1 | C6:.25 Eb6:.25 Ab6:.5 G6:.5 Eb6:.5 C6:.5 Eb6:.5 Ab5:1 | Bb5:.25 D6:.25 F6:.5 Ab6:.5 F6:.5 D6:1 Bb5:1 |
      G6:.5 Eb6:.25 G6:.25 Bb6:.5 G6:.5 Eb6:1 Bb5:1 | Eb6:.25 C6:.25 G5:.25 C6:.25 Eb6:.5 G6:.5 C6:1 G5:1 | Ab5:.25 C6:.25 Eb6:.5 Ab6:.5 G6:.5 F6:.25 D6:.25 Bb5:.5 D6:.5 F6:.5 | Eb6:.25 Bb5:.25 G5:.25 Bb5:.25 Eb6:1 -:2'''), 100); s.move(8)
    s.move(0, 'Chorus'); r.band(chorus, one, two, style='rockers', twice=True); horns(b, chorus, 106); hold(oohs, chorus, 60, 77, 74, 3); s.move(8)
    s.move(0, 'Drums and bass'); r.low(verse[:4], one, two, vel=112); r.beat(4); hold(oohs, verse[:4], 60, 77, 80, 3); kalimba.line(tune('-:2 Eb6:.5 G6:.5 Bb6:1 | -:4 | -:2 C6:.5 Eb6:.5 Ab6:1 | F6:.5 D6:.5 Bb5:1 -:2'), 92); s.move(4)
    s.move(0, 'Last verse'); r.band(verse, one, two, twice=True); horns(a, verse, 102); kalimba.line([(q, n + 12, .4, '') for q, n, l, m in a if q % 8 >= 4 and l < 2], 78); s.move(8)
    s.move(0, 'Last chorus'); r.band(chorus, one, two, style='steppers', twice=True); horns(b, chorus, 108); hold(oohs, chorus, 60, 77, 80, 3); s.move(8)
    s.move(0, 'Ending'); r.band(progression('Ab|Bb|Eb|Eb'), one, two, bars=4); horns(tune('C6:1 Eb6:.5 C6:.5 Ab5:1 C6:1 | Bb5:1 Ab5:.5 F5:.5 D5:1 F5:1 | Eb5=:3 -:1'), progression('Ab|Bb|Eb'), 100); s.move(4)
    r.bass.play(0, 39, 3, 100); strum(r.guitar, (63, 67, 70, 75), 0, 3, 90); [r.organ.play(0, n, 3, 84) for n in (63, 67, 70)]; r.kit.play(0, 36, .2, 104); r.kit.play(0, 49, .2, 88); kalimba.line(tune('Eb5:.25 G5:.25 Bb5:.25 Eb6:.25 G6:.25 Bb6:1.5'), 88); s.move(1)
    return s

# ---- Steppers: four on the floor and a marching bass ----
def steady_steppers():
    s = Song('Steady Steppers', 76, seed=52, room='hall'); r = Riddim(s, floor=33, top=77, push=.08, bass=1.5, skank=.7)
    r.guitar.echo, r.organ.reverb = .28, .24
    bone, tenor = s.part(57, lead=True, level=.9, reverb=.34, echo=.26, tilt=1, pan=.12, squash=3), s.part(66, level=.74, reverb=.34, echo=.26, tilt=1, pan=-.2, squash=3); reed = s.part(22, lead=True, level=.9, reverb=.4, echo=.46, tilt=1); choir = s.part(52, level=.46, reverb=.45, width=1.5)
    verse, chorus, scale = progression('Dm|Dm|Gm|Dm|Bb|C|Dm|Dm'), progression('Bb|C|Dm|Dm|Gm|Am|Bb C|Dm'), major(5)
    one, two = 'R@0:.35 R@.5:.35 3@1:.35 R@1.5:.35 5@2:.7 7@3:.35 5@3.5:.35', '8@0:.7 7@1:.35 5@1.5:.7 3@2.5:.35 2@3:.35 u@3.5:.35'
    a = tune('''D5:1.5 E5:.5 F5:1 D5:1 | A5:1 G5:.5 F5:.5 D5=:2 | Bb4:1 D5:.5 G5:.5 F5:1 E5:.5 D5:.5 | A4:.5 D5:.5 F5:.5 E5:.5 D5=:2 | F5:1.5 G5:.5 F5:1 D5:1 | E5:.5 G5:.5 C6:1 G5:.5 E5:.5 C5:1 | D5:.5 F5:.5 A5:1 G5:.5 F5:.5 E5:1 | D5=:3 -:1''')
    b = tune('''D6:1.5 C6:.5 Bb5:1 F5:1 | E5:.5 G5:.5 C6=:2 G5:1 | A5:1.5 G5:.5 F5:1 D5:1 | F5:.5 G5:.5 A5=:2 -:1 | Bb5:1 D6:.5 Bb5:.5 G5:1 Bb5:1 | A5:1 C6:.5 A5:.5 E5:1 C5:1 | D5:.5 F5:.5 Bb5:1 G5:.5 E5:.5 C5:1 | D5=:3 -:1''')
    def horns(line, chords, vel=100): r.sing(bone, line, vel, up=-12); r.sing(tenor, under(line, scale, chords), vel - 10)
    s.move(0, 'Opening'); r.low(verse[:4], one, two); r.beat(4, 'steppers', hands=False); r.chop(verse[2:4] and [(at + 0, l, c) for at, l, c in verse[2:4]], 84); reed.line(tune('-:8 D5:.5 F5:.5 G5:.5 A5:.5 Bb5=:2 | F5:.5 E5:.5 D5=:2 -:1'), 92); s.move(4)
    s.move(0, 'March'); r.band(verse, one, two, style='steppers'); horns(a, verse, 96); s.move(8); r.band(verse, one, two, style='steppers'); horns(a, verse, 102); hold(choir, verse, 57, 74, 64, 3); s.move(8)
    s.move(0, 'Chorus'); r.band(chorus, one, two, style='steppers'); horns(b, chorus, 106); hold(choir, chorus, 57, 74, 76, 3); s.move(8)
    s.move(0, 'Melodica'); r.band(verse, one, two, style='steppers'); reed.line(tune('''-:.5 A5:.5 D6:1 C6:.5 A5:.5 G5:.5 F5:.5 | ~A5=:2.5 G5:.5 F5:.5 D5:.5 | -:.5 G5:.5 Bb5:.5 D6:.5 ~F6:1 D6:.5 Bb5:.5 | A5:.5 F5:.5 D5=:2 -:1 | Bb5:.25 C6:.25 D6:.5 F6:1 D6:.5 Bb5:.5 F5:1 | C6:.25 D6:.25 E6:.5 G6:1 E6:.5 C6:.5 G5:1 | A5:.5 D6:.5 F6:.5 E6:.5 D6:.5 C6:.5 A5:.5 G5:.5 | ~F5:.5 E5:.5 D5=:2 -:1'''), 100); s.move(8)
    s.move(0, 'Dub'); r.low(verse[:4], one, two, vel=114); r.beat(4, 'steppers'); [strum(r.guitar, n, q, .1, 100, spread=.005) for q, n in ((.5, (69, 74, 77)), (5.5, (69, 74, 77)), (8.5, (70, 74, 79)), (13.5, (69, 74, 77)))]; r.sing(bone, tune("-:2 A4:.5 D5:.5 F5:1 | -:4 | -:2 Bb4:.5 D5:.5 G5:1 | F5:.5 E5:.5 D5:1 -:2"), 98, up=-12); s.move(4)
    s.move(0, 'Chorus'); r.band(chorus, one, two, style='steppers', twice=True); horns(b, chorus, 108); hold(choir, chorus, 57, 74, 82, 3); s.move(8)
    s.move(0, 'Last march'); r.band(verse, one, two, style='steppers', twice=True); horns(a, verse, 106); reed.line([(q, n + 12, l, m) for q, n, l, m in a if q % 8 >= 4 and n < 82], 76); s.move(8)
    s.move(0, 'Ending'); r.low(verse[:4], one, two); r.beat(4, 'steppers', hands=False); r.chop(verse[:2], 80); reed.line(tune('A5:1 G5:.5 F5:.5 D5=:2 | -:4 | Bb5:.5 A5:.5 G5:.5 F5:.5 D5=:2 | -:4'), 88); s.move(4)
    r.bass.play(0, 38, 3, 108); strum(r.guitar, (62, 65, 69, 74), 0, 2.5, 90); r.kit.play(0, 36, .2, 108); r.kit.play(0, 49, .2, 90); [choir.play(0, n, 3.5, 76) for n in (62, 65, 69)]; s.move(1)
    return s

# ---- Rockers, minor and a little worried ----
def trouble_in_the_tenth():
    s = Song('Trouble in the Tenth', 86, seed=53, room='plate'); r = Riddim(s, floor=31, top=79, push=.03, bass=1.38)
    guitar = s.part(27, lead=True, level=.96, reverb=.3, echo=.24, cab=True, drive=2., tilt=1, squash=3, pan=.08); keys = s.part(18, lead=True, level=.72, reverb=.22, pan=-.2, drive=1.3); alto = s.part(65, level=.66, reverb=.28, echo=.16, tilt=1, pan=.3)
    verse, chorus, scale = progression('Gm|Gm|Cm|Gm|Eb|F|Gm|D7'), progression('Eb|F|Gm|Gm|Cm|Cm|D7|D7'), major(10)
    one, two = 'R@0:.4 R@.75:.2 R@1.5:.4 5@2:.35 7@2.5:.35 8@3:.7', 'R@0:.7 3@1:.35 4@1.5:.35 5@2:.7 3@3:.35 u@3.5:.35'
    a = tune('''~D5:1.5 Bb4:.5 G4:1 Bb4:1 | D5:.5 F5:.5 ~G5=:2 -:1 | Eb5:1 D5:.5 C5:.5 G4:1 C5:1 | ~Bb4:.5 A4:.5 G4=:2 -:1 | G5:1.5 F5:.5 Eb5:1 Bb4:1 | A4:.5 C5:.5 F5=:2 -:1 | ~G5:.5 F5:.5 D5:.5 Bb4:.5 G4:1 Bb4:1 | A4:1 C5:.5 D5:.5 F#5:1 -:1''')
    b = tune('''Bb5:1.5 G5:.5 Eb5:1 G5:1 | A5:1.5 F5:.5 C5:1 F5:1 | G5:.5 A5:.5 Bb5=:2 D6:1 | ~Bb5:.5 A5:.5 G5=:2 -:1 | C6:1.5 G5:.5 Eb5:1 G5:1 | C6:.5 D6:.5 Eb6=:2 C6:1 | D6:1.5 C6:.5 A5:1 F#5:1 | A5:.5 C6:.5 D6=:2 -:1''')
    s.move(0, 'Opening'); r.roll(); s.at += 4; r.band(verse[:4], one, two, bars=4, style='rockers'); keys.line(tune('-:.5 G5:.5 Bb5:.5 D6:.5 C6:.5 Bb5:.5 G5:1 | -:4 | -:.5 G5:.5 C6:.5 Eb6:.5 D6:.5 C6:.5 G5:1 | Bb5:.5 A5:.5 G5=:2 -:1'), 92); s.move(4)
    s.move(0, 'Verse'); r.band(verse, one, two, style='rockers'); guitar.line(a, 98); s.move(8); r.band(verse, one, two, style='rockers', twice=True); guitar.line(a, 102); alto.line(under(a, scale, verse), 84); s.move(8)
    s.move(0, 'Chorus'); r.band(chorus, one, two, style='steppers'); keys.line(b, 106); alto.line(under(b, scale, chorus), 94); s.move(8)
    s.move(0, 'Organ'); r.band(verse, one, two, style='rockers'); keys.line(tune('''G5:.25 Bb5:.25 D6:.5 D6:.5 C6:.5 Bb5:.5 G5:.5 F5:.5 G5:.5 | Bb5+D6:.5 Bb5+D6:.5 -:.5 G5+Bb5:.5 D5+G5:2 | Eb6:.5 D6:.5 C6:.5 G5:.5 Eb5:.5 G5:.5 C6:1 | D6:.25 C6:.25 Bb5:.5 G5:.5 F5:.5 G5=:2 | G5+Bb5:.5 Bb5+Eb6:.5 -:.5 Bb5+Eb6:.5 G5+Bb5:1 Eb5+G5:1 | A5+C6:.5 C6+F6:.5 -:.5 C6+F6:.5 A5+C6:1 F5+A5:1 | D6:.25 F6:.25 G6:1 F6:.5 D6:.5 Bb5:.5 G5:1 | F#5:.5 A5:.5 C6:.5 Eb6:.5 D6=:2'''), 102); s.move(8)
    s.move(0, 'Chorus'); r.band(chorus, one, two, style='steppers', twice=True); keys.line(b, 108); alto.line(under(b, scale, chorus), 98); s.move(8)
    s.move(0, 'Guitar'); r.band(verse, one, two, style='rockers'); guitar.line(tune('''~D6:1 Bb5:.5 G5:.5 F5:.5 G5:.5 ~Bb5:1 | G5:.25 Bb5:.25 G5:.25 F5:.25 D5:.5 F5:.5 G5=:2 | ~Eb6:.5 ~Eb6:.5 C6:.5 G5:.5 Eb5:.5 G5:.5 C6:1 | ~Bb5:.5 G5:.5 F5:.5 D5:.5 ~G5=:2 | Bb5:.25 C6:.25 Eb6:.5 G6:1 Eb6:.5 Bb5:.5 G5:1 | C6:.25 Eb6:.25 F6:.5 A6:1 F6:.5 C6:.5 A5:1 | ~G6:1 F6:.5 D6:.5 Bb5:.5 G5:.5 F5:.5 G5:.5 | ~F#5:.5 A5:.5 C6:.5 D6:.5 F#6=:2'''), 108); s.move(8)
    s.move(0, 'Drums and bass'); r.low(verse[:4], one, two, vel=112); r.beat(4, 'rockers'); keys.line(tune("-:3 G5+Bb5':.5 G5+Bb5':.5 | -:4 | -:3 G5+C6':.5 G5+C6':.5 | -:4"), 92); s.move(4)
    s.move(0, 'Last chorus'); r.band(chorus, one, two, style='steppers', twice=True); keys.line(b, 110); alto.line(under(b, scale, chorus), 100); s.move(8); r.band(verse, one, two, style='rockers', twice=True); guitar.line(a, 108); keys.line(under(a, scale, verse, down=4), 82, up=12); s.move(8)
    s.move(0, 'Ending'); r.band(progression('Eb|F|Gm|Gm'), one, two, bars=4, style='rockers'); guitar.line(tune('G5:1.5 F5:.5 Eb5:1 Bb4:1 | A4:.5 C5:.5 F5=:2 -:1 | ~G5=:4'), 100); s.move(4)
    r.bass.play(0, 31, 3, 104); strum(r.guitar, (62, 67, 70, 74), 0, 3, 90); [r.organ.play(0, n, 3, 86) for n in (62, 67, 70)]; r.kit.play(0, 36, .2, 104); r.kit.play(0, 49, .2, 90); guitar.line(tune('-:.5 D5:.5 G5=:2'), 90); s.move(1)
    return s

# ---- Lovers rock on the beach ----
def boardwalk_breeze():
    s = Song('Boardwalk Breeze', 74, seed=54, room='plate'); r = Riddim(s, floor=29, top=77, push=.05, bass=1.24, skank=.5, organ=.42, keys=5); r.piano.level = .6
    flute, vibes = s.part(73, lead=True, level=.86, reverb=.38, echo=.16, tilt=1), s.part(11, level=.56, reverb=.34, echo=.24, pan=.3); nylon = s.part(24, lead=True, level=1., reverb=.24, echo=.12, pan=-.1); strings = s.part(48, level=.54, reverb=.4, width=1.4, low=200); marimba = s.part(12, level=.5, reverb=.2, pan=-.35)
    verse, chorus, scale = progression('Fmaj7|Dm7|Gm7|C7|Fmaj7|Dm7|Bbmaj7 C7|F6'), progression('Bbmaj7|C7|Am7|Dm7|Gm7|C7|Fmaj7|F7'), major(5)
    one, two = 'R@0:.9 5@1.5:.4 8@2:.8 5@3.5:.35', 'R@0:.7 2@1:.35 3@1.5:.4 5@2:.9 3@3.5:.35'
    a = tune('''A5:1.5 G5:.5 F5:1 C5:1 | D5:.5 F5:.5 A5=:2 -:1 | Bb5:1.5 A5:.5 G5:1 D5:1 | E5:.5 G5:.5 Bb5=:2 -:1 | A5:1.5 C6:.5 A5:1 F5:1 | A5:.5 F5:.5 D5=:2 -:1 | D5:.5 F5:.5 Bb5:1 A5:.5 G5:.5 E5:1 | F5=:3 -:1''')
    b = tune('''D6:1.5 C6:.5 A5:1 F5:1 | G5:.5 Bb5:.5 E6=:2 C6:1 | C6:1.5 A5:.5 G5:1 E5:1 | F5:.5 A5:.5 D6=:2 -:1 | Bb5:1 D6:.5 Bb5:.5 F5:1 G5:1 | E5:1 G5:.5 Bb5:.5 C6:1 Bb5:1 | A5:.5 G5:.5 F5:1 C5:.5 F5:.5 A5:1 | G5:1 F5:1 Eb5:1 -:1''')
    def ripple(chords): [marimba.play(at + q, c.up(k, 65), .2, 74) for at, l, c in chords for q, k in ((.5, 0), (.75, 1), (1, 2), (2.5, 3), (2.75, 2), (3, 1)) if q < l]
    s.move(0, 'Opening'); r.roll(); s.at += 4; r.band(verse[:4], one, two, bars=4, vel=.92); hold(strings, verse[:4], 60, 79, 62, 4); nylon.line(tune('C5:.5 F5:.5 A5:1 G5:.5 F5:.5 E5:1 | F5:.5 D5:.5 A4=:2 -:1 | D5:.5 G5:.5 Bb5:1 A5:.5 G5:.5 F5:1 | E5=:3 -:1'), 92); s.move(4)
    s.move(0, 'Verse'); r.band(verse, one, two, vel=.94); flute.line(a, 92); s.move(8); r.band(verse, one, two, vel=.96); flute.line(a, 96); hold(strings, verse, 60, 79, 66, 4); ripple(verse); s.move(8)
    s.move(0, 'Chorus'); r.band(chorus, one, two); flute.line(b, 100); vibes.line(under(b, scale, chorus), 82); hold(strings, chorus, 60, 79, 72, 4); s.move(8)
    s.move(0, 'Guitar'); r.band(verse, one, two, vel=.94); ripple(verse); nylon.line(tune('''F5:.25 A5:.25 C6:.5 E6:.5 C6:.5 A5:1 G5:.5 F5:.5 | A5:.25 C6:.25 D6:.5 C6:.5 A5:.5 F5=:2 | G5:.25 Bb5:.25 D6:.5 F6:.5 D6:.5 Bb5:1 A5:.5 G5:.5 | Bb5:.5 G5:.5 E5:.5 G5:.5 C6=:2 | C6:.25 D6:.25 E6:.5 C6:.5 A5:.5 E5:1 G5:.5 A5:.5 | F6:.5 D6:.5 A5:.5 F5:.5 D5=:2 | F5:.25 Bb5:.25 D6:.5 F6:1 E6:.5 C6:.5 G5:.5 E5:.5 | F5=:3 -:1'''), 100); s.move(8)
    s.move(0, 'Chorus'); r.band(chorus, one, two, style='rockers'); flute.line(b, 102); vibes.line(under(b, scale, chorus), 86); hold(strings, chorus, 60, 79, 76, 4); ripple(chorus); s.move(8)
    s.move(0, 'Shade'); r.low(verse, one, two); r.beat(8, hands=False); hold(r.piano, verse, 55, 73, 76, 4); nylon.line(a, 92); vibes.line([(q + 1, n + 12, .9, '') for q, n, l, m in a if l >= 2], 72); s.move(8)
    s.move(0, 'Last chorus'); r.band(chorus, one, two, style='rockers'); flute.line(b, 106); vibes.line(under(b, scale, chorus), 90); hold(strings, chorus, 60, 79, 82, 4); ripple(chorus); s.move(8)
    s.move(0, 'Ending'); r.band(progression('Gm7 C7|Fmaj7'), one, two, bars=2, vel=.9); flute.line(tune('Bb5:.5 D6:.5 F6:1 E6:.5 C6:.5 G5:1 | A5=:3 -:1'), 92); s.move(2)
    r.bass.play(0, 29, 3.5, 92); strum(nylon, (53, 57, 60, 64, 67), 0, 3.5, 86, spread=.06); [strings.play(0, n, 4, 68) for n in (60, 65, 69, 76)]; r.kit.play(0, 49, .2, 60); r.kit.play(0, 36, .2, 84); s.move(1.2)
    return s

# ---- Early reggae with a church piano ----
def count_your_strikes():
    s = Song('Count Your Strikes', 96, seed=55, room='plate'); r = Riddim(s, floor=33, top=78, push=.02, skank=.7, organ=.6, keys=0); r.piano.level = .7
    lead, choir = s.part(17, lead=True, level=.8, reverb=.2, pan=-.1, drive=1.3), s.part(52, level=.62, reverb=.36, width=1.5); piano = s.part(1, lead=True, level=.82, reverb=.18, pan=.2); tenor = s.part(66, lead=True, level=.9, reverb=.24, echo=.1, tilt=1, squash=3); clap = s.part(0, drums=True, level=.4, reverb=.24, pan=.2)
    verse, chorus, scale = progression('A|A|D|A|A|F#m|D E|A'), progression('D|A|E|A|D|C#m F#m|D E|A'), major(9)
    one, two = 'R@0:.35 R@.5:.35 3@1:.35 5@1.5:.7 6@2.5:.35 5@3:.35 3@3.5:.35', 'R@0:.7 5@1:.35 6@1.5:.35 8@2:.7 6@3:.35 5@3.5:.35'
    a = tune('''C#5:.5 E5:.5 A5:1 A5:.5 B5:.5 A5:1 | F#5:.5 E5:.5 C#5=:2 -:1 | D5:.5 F#5:.5 A5:1 B5:.5 A5:.5 F#5:1 | E5=:3 -:1 | C#5:.5 E5:.5 A5:1 A5:.5 B5:.5 C#6:1 | B5:.5 A5:.5 F#5=:2 -:1 | F#5:.5 A5:.5 F#5:1 E5:.5 D5:.5 B4:1 | A4=:3 -:1''')
    b = tune('''F#5:1 A5:.5 F#5:.5 D6:1 A5:1 | C#6:1.5 B5:.5 A5=:2 | B5:1 G#5:.5 B5:.5 E6:1 B5:1 | C#6=:3 -:1 | D6:1 C#6:.5 B5:.5 A5:1 F#5:1 | G#5:1 E5:1 A5:1 C#6:1 | B5:.5 A5:.5 F#5:1 G#5:.5 B5:.5 E5:1 | A5=:3 -:1''')
    def claps(bars): s.drum(clap, bars, dict(l='....X.......X...', a='x.x.x.x.x.x.x.x.'))
    s.move(0, 'Opening'); hold(piano, progression('D|A|D E|A'), 57, 74, 92, 4); piano.line(tune('-:2 F#5:.5 A5:.5 D6:1 | C#6:.5 B5:.5 A5=:2 -:1 | D6:.5 C#6:.5 B5:1 G#5:.5 B5:.5 E6:1 | A5=:2 -:2'), 100); s.at += 12; r.roll(); s.at -= 12; s.move(4)
    s.move(0, 'Verse'); r.band(verse, one, two, style='rockers'); lead.line(a, 98); s.move(8); r.band(verse, one, two, style='rockers', twice=True); lead.line(a, 102); tenor.line(under(a, scale, verse), 86); s.move(8)
    s.move(0, 'Chorus'); r.band(chorus, one, two, style='rockers', twice=True); claps(8); tenor.line(b, 104); hold(choir, chorus, 57, 76, 84, 4); s.move(8)
    s.move(0, 'Piano'); r.band(verse, one, two, style='rockers', piano=False); piano.line(tune('''E5+A5:.5 E5+A5:.25 E5+A5:.25 F#5+B5:.5 E5+A5:.5 C#6:.5 A5:.5 E5:1 | C#6:.25 E6:.25 C#6:.25 A5:.25 F#5:.25 A5:.25 F#5:.25 E5:.25 C#5:1 E5:1 | F#5+A5:.5 F#5+A5:.25 F#5+A5:.25 A5+D6:.5 F#5+A5:.5 B5:.5 A5:.5 F#5:1 | A5:.25 B5:.25 C#6:.25 E6:.25 A6:1 E6:1 C#6:1 |
      A5+C#6:.5 A5+C#6:.5 -:.5 A5+E6:.5 C#6:.5 B5:.5 A5:1 | F#5:.25 A5:.25 C#6:.25 F#6:.25 E6:.5 C#6:.5 A5:1 F#5:1 | D6:.5 F#6:.5 D6:.5 A5:.5 B5:.5 E6:.5 G#6:.5 E6:.5 | C#6+E6:.5 A5+C#6:.5 E5+A5:1 -:2'''), 108); claps(8); s.move(8)
    s.move(0, 'Chorus'); r.band(chorus, one, two, style='rockers', twice=True); claps(8); tenor.line(b, 106); hold(choir, chorus, 57, 76, 88, 4); s.move(8)
    s.move(0, 'Clap along'); r.low(verse, one, two, vel=108); claps(8); hold(choir, verse, 57, 76, 84, 4); lead.line(a, 94); r.beat(8, 'rockers', hands=False, vel=.7); s.move(8)
    s.move(0, 'Saxophone'); r.band(verse, one, two, style='rockers', twice=True); tenor.line(tune('''~C#6:1 A5:.5 E5:.5 F#5:.5 A5:.5 ~C#6:1 | B5:.5 A5:.5 F#5:.5 E5:.5 A5=:2 | ~D6:1 A5:.5 F#5:.5 A5:.5 D6:.5 ~F#6:1 | E6:.5 C#6:.5 B5:.5 A5:.5 C#6=:2 | ~E6:.5 ~E6:.5 C#6:.5 A5:.5 E6:.5 F#6:.5 E6:1 | C#6:.5 A5:.5 F#5:.5 A5:.5 C#6=:2 | D6:.5 F#6:.5 D6:.5 A5:.5 G#5:.5 B5:.5 E6:1 | ~C#6:.5 B5:.5 A5=:2 -:1'''), 108); claps(8); s.move(8)
    s.move(0, 'Last chorus'); r.band(chorus, one, two, style='steppers', twice=True); claps(8); tenor.line(b, 110); lead.line(under(b, scale, chorus), 94); hold(choir, chorus, 57, 76, 94, 4); s.move(8)
    r.band(chorus, one, two, style='steppers', twice=True); claps(8); tenor.line(b, 112); lead.line(under(b, scale, chorus), 98); hold(choir, chorus, 57, 76, 98, 4); s.move(8)
    s.move(0, 'Ending'); hold(piano, progression('D|A|D E|A'), 57, 76, 96, 4); hold(choir, progression('D|A|D E|A'), 57, 76, 90, 4); tenor.line(tune('D6:1 C#6:.5 B5:.5 A5:1 F#5:1 | A5:1.5 B5:.5 C#6=:2 | B5:.5 A5:.5 F#5:1 G#5:1 B5:1 | A5=:4'), 94); s.move(4)
    r.bass.play(0, 33, 3, 100); [(piano.play(0, n, 3, 96), choir.play(0, n, 3, 90)) for n in (57, 61, 64, 69, 73)]; r.kit.play(0, 49, .2, 90); r.kit.play(0, 36, .2, 100); s.move(1)
    return s

# ---- Two-tone: ska with punk manners ----
def two_tone_shoes():
    s = Song('Two-Tone Shoes', 156, seed=56, room='club')
    kit = s.part(16, drums=True, level=1.1, reverb=.12, squash=4); bass = s.part(34, level=1.34, reverb=.01, squash=6, high=3000)
    guitar = s.part(27, level=.8, reverb=.1, pan=.45, low=300, width=.3, tone=((900, 4, .8),)); organ = s.part(18, lead=True, level=.72, reverb=.12, pan=-.25, drive=1.4); chop = s.part(17, level=.5, reverb=.1, pan=-.4)
    bone, tenor = s.part(57, lead=True, level=.88, reverb=.18, tilt=1, pan=.15, squash=3), s.part(66, level=.8, reverb=.18, tilt=1, pan=-.15, squash=3); piano = s.part(3, level=.5, reverb=.12, pan=.2, low=260)
    verse, chorus, scale = progression('Am|Am|Dm|Am|F|G|Am|E7'), progression('F|G|Am|Am|F|G|E7|E7'), major(0)
    a = tune('''A4':.5 C5':.5 E5':1 -:.5 E5:.5 D5:.5 C5:.5 | D5:.5 C5:.5 A4:1 -:2 | A4':.5 D5':.5 F5':1 -:.5 F5:.5 E5:.5 D5:.5 | E5:.5 D5:.5 C5:1 -:2 | C5':.5 F5':.5 A5':1 -:.5 A5:.5 G5:.5 F5:.5 | G5:.5 F5:.5 D5:1 B4:1 -:1 | C5':1 E5':1 A5:.5 G5:.5 E5:1 | G#5':1 E5':1 B4':1 -:1''')
    b = tune('''A5:1.5 G5:.5 F5:1 C5:1 | B4:.5 D5:.5 G5:2 D5:1 | E5:1.5 D5:.5 C5:1 A4:1 | C5:.5 E5:.5 A5:2 -:1 | A5:1.5 G5:.5 F5:1 A5:1 | B5:1.5 A5:.5 G5:1 B5:1 | G#5':1 B5':1 D6':1 B5':1 | E6:2 -:2''')
    def low(chords):
        for i, (at, l, c) in enumerate(chords): r = c.low(33) if c.low(33) < 42 else c.low(28); [bass.play(at + q, r + n, .45, 106) for q, n in enumerate_half((0, 0, 7, 0, 12, 7, c.third, 7) if i % 2 == 0 else (0, 0, c.third, 5, 7, 7, 5, c.third)) if q < l]
    def chops(chords, vel=92):
        for at, l, notes in voicings(chords, 60, 77, 3):
            for q in range(int(l)): strum(guitar, notes, at + q + .5, .14, vel, down=False, spread=.004); [(chop.play(at + q + .5, n, .16, vel - 14), piano.play(at + q + .5, n + 12, .16, vel - 12)) for n in notes]
    def beat(bars, style='ska', fill=True):
        if style == 'ska': lines = dict(k='....X.......X...', s='....X.......X...', h='x.X.x.X.x.X.x.X.')
        elif style == 'punk': lines = dict(k='X.....X.X.X.....', s='....X.......X...', d='X.x.X.x.X.x.X.x.')
        else: lines = dict(k='X...X...X...X...', s='....X.......X...', o='..X...X...X...X.')
        s.drum(kit, bars, lines, skip=(bars - 1,) if fill else ()); fill and s.drum(kit, 1, dict(k='X...X...X...X...', s='....X.X.XXX.XXXX', c='x...............'), at=(bars - 1) * 4); s.drum(kit, 1, dict(c='X...............'), vel=.85)
    def band(chords, bars=8, **k): low(chords); chops(chords); beat(bars, **k)
    def horns(line, chords, vel=104): bone.line(line, vel, up=-12); tenor.line(under(line, scale, chords), vel - 6)
    riff = tune("A5':.5 A5':.5 -:.5 G5':.5 E5':1 -:1 | A5':.5 A5':.5 -:.5 C6':.5 A5':1 -:1 | D6':.5 D6':.5 -:.5 C6':.5 A5':1 -:1 | A5':.5 G5':.5 E5':.5 D5':.5 E5':1 -:1")
    s.move(0, 'Opening'); s.drum(kit, 2, dict(s='X.X.XXX.X.X.XXX.')); s.at += 8; band(verse[:4], 4); organ.line(riff, 104); s.move(6)
    for vel in (100, 104): s.move(0, 'Verse'); band(verse); horns(a, verse, vel); s.move(8)
    s.move(0, 'Chorus'); band(chorus, style='punk'); horns(b, chorus, 108); s.move(8); s.move(0, 'Organ riff'); band(verse[:4], 4); organ.line(riff, 108); s.move(4)
    s.move(0, 'Verse'); band(verse); horns(a, verse, 104); organ.line([(q, n + 12, l, m) for q, n, l, m in a if q % 8 >= 4], 84); s.move(8); s.move(0, 'Chorus'); band(chorus, style='punk'); horns(b, chorus, 110); s.move(8)
    s.move(0, 'Organ'); band(verse, style='floor'); organ.line(tune('''A5:.5 C6:.5 E6:.5 C6:.5 A5:.5 C6:.5 E6:1 | D6:.5 C6:.5 A5:.5 G5:.5 A5:2 | A5+D6:.5 A5+D6:.5 -:.5 A5+D6:.5 -:.5 C6:.5 A5:1 | E6:.5 D6:.5 C6:.5 A5:.5 C6:2 | F6:.5 C6:.5 A5:.5 C6:.5 F6:.5 G6:.5 F6:1 | D6:.5 B5:.5 G5:.5 B5:.5 D6:2 | A5+C6:.5 A5+C6:.5 -:.5 C6+E6:.5 -:.5 D6:.5 C6:1 | B5:.5 G#5:.5 E5:.5 G#5:.5 B5:1 E6:1'''), 108); s.move(8)
    s.move(0, 'Trombone'); band(verse); bone.line(tune('''~A4:1 C5:.5 D5:.5 ~E5:2 | G5:.5 E5:.5 D5:.5 C5:.5 A4:2 | ~D5:1 F5:.5 G5:.5 ~A5:2 | G5:.5 E5:.5 D5:.5 E5:.5 C5:2 | ~F5:.5 ~F5:.5 A5:.5 F5:.5 C5:1 F5:1 | ~G5:.5 ~G5:.5 B5:.5 G5:.5 D5:1 G5:1 | ~A5:1 G5:.5 E5:.5 D5:.5 C5:.5 A4:1 | B4:.5 D5:.5 E5:1 G#5:1 B5:1'''), 108, up=-12); s.move(8)
    s.move(0, 'Shout'); low(chorus); beat(8, 'floor', fill=True); organ.line([(q, n, l, m) for q, n, l, m in b], 100); s.move(8)
    for vel in (110, 112): s.move(0, 'Chorus'); band(chorus, style='punk'); horns(b, chorus, vel); organ.line(under(b, scale, chorus, down=4), 88, up=12); s.move(8)
    s.move(0, 'Last verse'); band(verse); horns(a, verse, 110); s.move(8); s.move(0, 'Organ riff'); band(verse[:4], 4); organ.line(riff, 110); bone.line(riff, 96, up=-12); s.move(4); band(verse[:4], 4, style='punk'); organ.line(riff, 112); bone.line(riff, 104, up=-12); tenor.line(riff, 96); s.move(4)
    s.move(0, 'Ending'); [p.play(q, n, .3 if q < 1.5 else 1.2, 114) for q in (0, .5, 1.5) for p, n in ((bass, 33), (organ, 69), (organ, 72), (organ, 76), (bone, 57), (tenor, 64), (piano, 81))]; [strum(guitar, (64, 69, 72, 76), q, .3 if q < 1.5 else 1.2, 104) for q in (0, .5, 1.5)]; [(kit.play(q, 36, .2, 116), kit.play(q, 49 if q == 1.5 else 38, .2, 112)) for q in (0, .5, 1.5)]; s.move(1)
    return s
def enumerate_half(notes): return [(i / 2, n) for i, n in enumerate(notes)]

# ---- More dub, slower and deeper ----
def echo_on_lane_ten():
    s = Song('Echo on Lane Ten', 66, seed=57, room='hall'); r = Riddim(s, floor=28, top=77, push=.1, bass=1.7, skank=.76, organ=.46, keys=4)
    r.guitar.echo, r.guitar.reverb, r.piano.echo, r.piano.level, r.kit.echo = .6, .44, .5, .6, .14
    horn, keys = s.part(59, lead=True, level=.86, reverb=.46, echo=.55, tilt=1, pan=.15), s.part(4, lead=True, level=.9, reverb=.4, echo=.5, pan=-.2, drive=1.3); pings = s.part(11, level=.5, reverb=.5, echo=.9, pan=.35); wind = s.part(synth=analog(detune=(-14, -5, 6, 13), cut=900, open=500, sweep=2., attack=1.2, keep=1, release=1.6, spread=1.), level=.5, reverb=.5, low=150)
    loop, lift = progression('Am|Am|Dm|Em'), progression('F|G|Am|Am')
    deep, answer = 'R@0:.6 R@.75:.2 5@1.5:.4 R@2.5:.4 3@3:.35 5@3.5:.35', '8@0:.4 7@.75:.4 5@1.5:.9 3@3:.35 2@3.5:.35'
    hook = tune('''-:1 E5:.5 A5:.5 ~C6=:2 | B5:.5 A5:.5 G5:.5 E5:.5 A5=:2 | -:1 D5:.5 F5:.5 ~A5=:2 | G5:.5 F#5:.5 E5=:3''')
    def throw(*at, notes=(69, 72, 76)): [strum(r.guitar, notes, q, .1, 104, spread=.005) for q in at]
    def drops(bars, seed): [pings.play(k * 4 + (1.5, 3.25, 2.5, .75)[(k + seed) % 4], (81, 88, 84, 93)[(k * 3 + seed) % 4], .3, 84) for k in range(0, bars, 1)]
    s.move(0, 'Opening'); hold(wind, loop, 52, 70, 80, 3); drops(4, 0); s.at += 8; r.low(loop[2:] and [(at - 8, l, c) for at, l, c in loop[2:]], deep, answer); s.at -= 8; s.at += 12; r.roll(); s.at -= 12; s.move(4)
    s.move(0, 'Riddim'); r.band(repeat(loop, 2), deep, answer); horn.line(hook, 94); horn.line(later(hook, 16), 98); s.move(8)
    s.move(0, 'Drop'); r.low(repeat(loop, 2), deep, answer, vel=116); r.beat(8, hands=False); throw(.5, 5.5, 16.5, 21.5); throw(8.5, 24.5, notes=(69, 74, 77)); throw(12.5, 28.5, notes=(67, 71, 76)); drops(8, 2); hold(wind, repeat(loop, 2), 52, 70, 70, 3); s.move(8)
    s.move(0, 'Electric piano'); r.band(repeat(lift, 2), deep, answer, style='steppers'); keys.line(tune('''A5:.5 C6:.5 F5:1 -:.5 A5:.5 C6:1 | B5:.5 D6:.5 G5:1 -:.5 B5:.5 D6:1 | E6:1 D6:.5 C6:.5 A5=:2 | -:2 E5:.5 G5:.5 A5:1 | C6:.5 A5:.5 F5:1 -:.5 C6:.5 F6:1 | D6:.5 B5:.5 G5:1 -:.5 D6:.5 G6:1 | E6:.5 G6:.5 E6:.5 D6:.5 C6=:2 | A5:.5 G5:.5 E5=:2 -:1'''), 100); s.move(8)
    s.move(0, 'Bass alone'); r.low(repeat(loop, 1), deep, answer, vel=120); s.drum(r.kit, 4, dict(r='....X.......X...', h='....x.......x...')); drops(4, 1); throw(.5); s.move(4)
    s.move(0, 'Horn'); r.band(repeat(loop, 2), deep, answer); horn.line(tune('''~E6=:2 D6:.5 C6:.5 A5:1 | C6:.5 B5:.5 A5=:2 -:1 | ~F6=:2 E6:.5 D6:.5 A5:1 | B5:.5 G5:.5 E5=:2 -:1 | -:.5 A5:.5 C6:.5 E6:.5 ~G6:1 E6:1 | D6:.5 C6:.5 A5=:2 -:1 | -:.5 D6:.5 F6:.5 D6:.5 A5:1 F5:1 | E5:.5 G5:.5 B5=:2 -:1'''), 100); s.move(8)
    s.move(0, 'Deep echo'); r.low(repeat(loop, 2), deep, answer, vel=116); r.beat(4, 'steppers', hands=False, fill=False); s.at += 28; r.roll(); s.at -= 28; s.drum(r.kit, 3, dict(k='....X.......X...', r='............X...'), at=16); throw(.5, 1.5, 17.5, 20.5); throw(9.5, notes=(69, 74, 77)); keys.line(tune('-:6 A5+C6:.5 G5+C6:.5 -:9 | -:8 D6+F6:.5 -:3.5 | B5+E6:1'), 90); drops(8, 3); hold(wind, repeat(loop, 2), 52, 70, 80, 3); s.move(8)
    s.move(0, 'Riddim'); r.band(repeat(loop, 2), deep, answer, twice=True); horn.line(hook, 98); keys.line(later(hook, 16), 94); horn.line(later(hook, 16), 90); s.move(8)
    s.move(0, 'Ending'); r.low(loop[:2], deep, answer, vel=104); r.beat(2, hands=False, fill=False); throw(.5, 5.5); hold(wind, loop[:2], 52, 70, 80, 3); s.move(2); r.bass.play(0, 33, 3.5, 112); throw(0); r.kit.play(0, 36, .2, 108); r.kit.play(0, 49, .2, 80); pings.play(1, 81, 1, 84); pings.play(2, 88, 1, 74); s.move(1.6)
    return s

# ---- Digital reggae: a drum machine and a toy keyboard ----
def sound_system_sunday():
    s = Song('Sound System Sunday', 90, seed=58, room='spring')
    kit = s.part(drums=True, synth=drumbox(), level=1.28, reverb=.08, echo=.06, squash=3, loose=0); bass = s.part(synth=analog(.5, detune=(0,), cut=240, open=1100, sweep=.12, decay=.4, keep=.7, release=.05, sub=.9, spread=0), level=1.42, reverb=0, loose=0)
    chop = s.part(synth=analog(.35, detune=(-5, 5), cut=2200, open=6000, sweep=.05, decay=.1, keep=.35, release=.05), level=.6, reverb=.22, echo=.16, low=300, pan=.35); bubble = s.part(17, level=.44, reverb=.14, pan=-.3)
    lead = s.part(lead=True, synth=analog(.25, detune=(-4, 4), cut=3000, open=7000, sweep=.15, decay=.25, keep=.6, release=.08, vibrato=.25), level=.76, reverb=.2, echo=.3); horns = s.part(61, level=.66, reverb=.2, echo=.14, low=180); reed = s.part(22, lead=True, level=.86, reverb=.3, echo=.36, tilt=1); wood = s.part(0, drums=True, level=.44, reverb=.3, echo=.4, pan=-.35)
    loop, lift, scale = progression('Dm|Dm|C|Dm'), progression('Bb|C|Dm|Dm|Gm|Dm|C|C'), major(5); two = repeat(loop, 2)
    hook = tune('''A5:.5 A5:.5 G5:.5 F5:.5 D5:1 F5:1 | A5:.5 A5:.5 G5:.5 F5:.5 D5=:2 | G5:.5 G5:.5 F5:.5 E5:.5 C5:1 E5:1 | F5:.5 E5:.5 D5=:2 -:1 | A5:.5 A5:.5 C6:.5 A5:.5 D6:1 A5:1 | F5:.5 G5:.5 A5=:2 -:1 | G5:.5 E5:.5 G5:.5 C6:.5 G5:1 E5:1 | F5:.5 E5:.5 D5=:2 -:1''')
    song = tune('''D6:1 Bb5:.5 F5:.5 Bb5:1 D6:1 | C6:1 G5:.5 E5:.5 G5:1 C6:1 | A5:.5 D6:.5 F6=:2 D6:1 | A5=:3 -:1 | G5:.5 Bb5:.5 D6:1 Bb5:1 G5:1 | F5:.5 A5:.5 D6:1 A5:1 F5:1 | E5:.5 G5:.5 C6=:2 G5:1 | E6=:2 -:2''')
    def low(chords, vel=108):
        for i, (at, l, c) in enumerate(chords): r = c.low(33); r -= 12 if r > 40 else 0; [bass.play(at + q, r + n, d, vel) for q, n, d in (((0, 0, .4), (.5, 0, .2), (1, 0, .4), (1.5, c.third, .4), (2, 5, .4), (2.5, 7, .9)) if i % 2 == 0 else ((0, 0, .4), (.5, 0, .2), (1, 0, .4), (1.5, 7, .4), (2, 5, .4), (2.5, c.third, .4), (3, 0, .8)))]
    def chops(chords, vel=94):
        for at, l, notes in voicings(chords, 60, 77, 3):
            for q in range(int(l)): [(chop.play(at + q + .5, n, .12, vel), bubble.play(at + q + .5, n - 12, .16, vel - 14), bubble.play(at + q + .75, n - 12, .1, vel - 30)) for n in notes]
    def beat(bars, full=True, fill=True): s.drum(kit, bars, dict(k='X.....X...X.....' if full else 'X...............', s='....X.......X...', h='x.x.x.x.x.x.x.x.' if full else '..x...x...x...x.'), skip=(bars - 1,) if fill else ()); fill and s.drum(kit, 1, dict(k='X.....X.........', s='....X...X.X.XXXX', t='........x.......', m='..........x.....'), at=(bars - 1) * 4); s.drum(kit, 1, dict(c='x...............')); s.drum(wood, bars, dict(w='...x..x.........', r='..........x..x..'), vel=.8)
    def band(chords, bars=8, **k): low(chords); chops(chords); beat(bars, **k)
    def stab(chords): [horns.play(at + q, n, .25, 100) for at, l, notes in voicings(chords, 58, 75, 3) for q in ((0, .75) if at % 8 == 0 else (2.5, 3)) for n in notes]
    s.move(0, 'Opening'); low(loop); s.drum(wood, 4, dict(w='...x..x.........', r='..........x..x..')); s.at += 8; beat(2); s.at -= 8; s.move(4)
    s.move(0, 'Hook'); band(two); lead.line(hook, 100); s.move(8); band(two); lead.line(hook, 104); stab(two); s.move(8)
    s.move(0, 'Tune'); band(lift); reed.line(song, 100); stab(lift); s.move(8); s.move(0, 'Riddim'); low(two, 116); beat(8, full=False); lead.line([x for x in hook if x[0] % 16 < 4], 88); s.move(8)
    s.move(0, 'Hook'); band(two); lead.line(hook, 106); stab(two); s.move(8)
    s.move(0, 'Melodica'); band(two); reed.line(tune('''-:.5 D6:.5 F6:.5 D6:.5 A5:1 G5:.5 F5:.5 | A5:.5 C6:.5 D6=:2 -:1 | -:.5 C6:.5 E6:.5 C6:.5 G5:1 E5:1 | F5:.5 G5:.5 A5=:2 -:1 | ~F6:1 E6:.5 D6:.5 A5:.5 D6:.5 F6:1 | ~A6:1 F6:.5 D6:.5 A5=:2 | ~G6:1 E6:.5 C6:.5 G5:1 C6:1 | D6:.5 C6:.5 A5:.5 F5:.5 D5=:2'''), 102); s.move(8)
    s.move(0, 'Tune'); band(lift); reed.line(song, 104); lead.line(under(song, scale, lift), 82); stab(lift); s.move(8)
    s.move(0, 'Last hook'); band(two); lead.line(hook, 108); reed.line(under(hook, scale, two), 88); stab(two); s.move(8); s.move(0, 'Ending'); low(loop, 110); beat(4, full=False, fill=False); lead.line([x for x in hook if x[0] < 16], 96); s.move(4)
    bass.play(0, 38, 2, 112); [chop.play(0, n, .3, 100) for n in (62, 65, 69)]; [horns.play(0, n, .6, 104) for n in (62, 65, 69)]; kit.play(0, 36, .2, 112); kit.play(0, 49, .2, 100); s.move(1)
    return s

# ---- Soca ----
def carnival_of_pins():
    s = Song('Carnival of Pins', 126, seed=59, room='club')
    kit = s.part(8, drums=True, level=1.2, reverb=.08, squash=4); hands = s.part(0, drums=True, level=.62, reverb=.12, pan=.3); bass = s.part(38, level=1.24, reverb=0, squash=5, high=2600, duck=.2)
    brass, tenor = s.part(61, lead=True, level=.92, reverb=.18, low=180), s.part(66, level=.62, reverb=.18, tilt=1, pan=-.25); steel, second = s.part(114, lead=True, level=.98, reverb=.22, echo=.1, pan=.1), s.part(114, level=.6, reverb=.24, pan=-.35); keys = s.part(5, level=.6, reverb=.12, pan=-.3, low=240); guitar = s.part(28, level=.5, reverb=.08, pan=.42, low=300)
    verse, chorus, scale = progression('C|F|G|C|C|F|G|C'), progression('F|G|C|Am|F|G|C|C'), major(0)
    a = tune('''G5:.5 G5:.25 E5:.25 G5:.5 A5:.5 G5:1 E5:1 | A5:.5 A5:.25 F5:.25 A5:.5 C6:.5 A5:2 | G5:.5 G5:.25 F5:.25 D5:.5 F5:.5 B5:1 G5:1 | E5:.5 D5:.5 C5:2 -:1 | G5:.5 G5:.25 E5:.25 G5:.5 A5:.5 C6:1 G5:1 | A5:.5 A5:.25 F5:.25 A5:.5 C6:.5 F6:2 | D6:.5 D6:.25 B5:.25 G5:.5 B5:.5 D6:1 B5:1 | C6:2 -:2''')
    b = tune('''A5:.75 A5:.75 C6:.5 A5:1 F5:1 | B5:.75 B5:.75 D6:.5 B5:1 G5:1 | E6:.75 D6:.75 C6:.5 G5:1 C6:1 | A5:.5 C6:.5 E6:2 -:1 | F6:.75 E6:.75 D6:.5 C6:1 A5:1 | D6:.75 C6:.75 B5:.5 G5:1 B5:1 | C6:.5 B5:.5 C6:.5 D6:.5 E6:1 G5:1 | C6:2 -:2''')
    def low(chords):
        for i, (at, l, c) in enumerate(chords): r = c.low(31) if c.low(31) < 40 else c.low(28); [bass.play(at + q, r + n, d, 108) for q, n, d in ((0, 0, .6), (.75, 0, .2), (1.5, 7, .4), (2, 0, .6), (2.75, 7, .2), (3.5, c.third, .4))]
    def beat(bars, fill=True, full=True): s.drum(kit, bars, dict(k='X...X...X...X...', s='...X..X....X..X.', h='..x...x...x...x.' if full else '................', o='......x.......x.' if full else '................'), skip=(bars - 1,) if fill else ()); fill and s.drum(kit, 1, dict(k='X...X...X...X...', s='...X..X.XX.XXXXX'), at=(bars - 1) * 4); s.drum(kit, 1, dict(c='X...............'), vel=.85); s.drum(hands, bars, dict(w='x.x.xx.x.xx.x.x.', v='..x..x..x..x..xx', u='x......x....x...', x='xxxxxxxxxxxxxxxx'), vel=.8)
    def comp(chords): rhythm(keys, chords, 57, 76, ((.5, .2, 1), (1.5, .2, 1), (2.5, .2, 1), (3.5, .2, 1)), 92, 3); [strum(guitar, notes, at + k / 4, .09, 88 if k % 4 == 2 else 58, down=k % 2 == 0, spread=.003) for at, l, notes in voicings(chords, 62, 79, 3) for k in range(int(l * 4)) if k % 8 not in (0, 5)]
    def band(chords, bars=8, **k): low(chords); comp(chords); beat(bars, **k)
    def horns(line, chords, vel=106): brass.line(line, vel); tenor.line(under(line, scale, chords), vel - 8)
    hits = lambda chords: [brass.play(at + q, n, .2, 100) for at, l, notes in voicings(chords, 60, 77, 3) if at % 8 == 4 for q in (2.5, 3, 3.5) for n in notes]
    s.move(0, 'Opening'); beat(4, full=False); s.at += 16; band(verse[:4], 4); steel.line(tune('C6:.25 E6:.25 G6:.5 E6:.5 C6:.5 G5:1 E5:1 | F5:.25 A5:.25 C6:.5 F6:.5 C6:.5 A5:2 | G5:.25 B5:.25 D6:.5 G6:.5 D6:.5 B5:1 G5:1 | C6:.5 G5:.5 C6:2 -:1'), 100); s.at -= 16; s.move(8)
    for vel in (100, 104): s.move(0, 'Verse'); band(verse); steel.line(a, vel); second.line(under(a, scale, verse), vel - 10); vel > 100 and hits(verse); s.move(8)
    s.move(0, 'Chorus'); band(chorus); horns(b, chorus); s.move(8); band(chorus); horns(b, chorus, 110); steel.line([(q, n, .4, '') for q, n, l, m in b if q % 8 >= 4], 84); s.move(8)
    s.move(0, 'Drums'); beat(8, full=False); s.at += 16; low([(at - 16, l, c) for at, l, c in verse[4:]]); s.at -= 16; steel.line(tune('-:14 G5:.5 A5:.5 G5:1'), 90); s.move(8)
    s.move(0, 'Verse'); band(verse); steel.line(a, 106); second.line(under(a, scale, verse), 94); hits(verse); s.move(8)
    s.move(0, 'Steel drums'); band(verse); steel.line(tune('''E6:.25 G6:.25 E6:.25 C6:.25 G5:.25 C6:.25 E6:.25 G6:.25 A6:.5 G6:.5 E6:1 | F6:.25 A6:.25 F6:.25 C6:.25 A5:.25 C6:.25 F6:.25 A6:.25 G6:.5 F6:.5 C6:1 | D6:.25 G6:.25 D6:.25 B5:.25 G5:.25 B5:.25 D6:.25 G6:.25 F6:.5 D6:.5 B5:1 | C6:.25 E6:.25 G6:.25 E6:.25 C6:1 G5:1 -:1 |
      G6:.5 G6:.25 E6:.25 G6:.5 A6:.5 G6:.25 E6:.25 C6:.5 E6:1 | A6:.5 A6:.25 F6:.25 A6:.5 G6:.5 F6:.25 C6:.25 A5:.5 C6:1 | B5:.25 C6:.25 D6:.25 F6:.25 G6:.5 D6:.5 B5:.25 D6:.25 G5:.5 B5:1 | C6:.25 G5:.25 E5:.25 G5:.25 C6:2 -:1'''), 108); s.move(8)
    for vel in (108, 110): s.move(0, 'Chorus'); band(chorus); horns(b, chorus, vel); steel.line(under(b, scale, chorus, down=4), 90, up=12); s.move(8)
    s.move(0, 'Down low'); low(verse); beat(8, full=False); second.line(a, 90); s.move(8); s.move(0, 'Verse'); band(verse); steel.line(a, 108); second.line(under(a, scale, verse), 96); hits(verse); s.move(8)
    s.move(0, 'Last chorus')
    for vel in (110, 112): band(chorus); horns(b, chorus, vel); steel.line(under(b, scale, chorus, down=4), 94, up=12); s.move(8)
    [p.play(0, n, .5, 114) for p, n in ((bass, 36), (brass, 60), (brass, 64), (brass, 67), (brass, 72), (steel, 84), (keys, 72))]; kit.play(0, 36, .2, 116); kit.play(0, 49, .2, 108); s.move(.7)
    return s

# ---- Calypso, with a steel band ----
def steel_pin_alley():
    s = Song('Steel Pin Alley', 104, seed=60, room='plate')
    kit = s.part(0, drums=True, level=.86, reverb=.12, squash=2); hands = s.part(0, drums=True, level=.7, reverb=.16, pan=.3); bass = s.part(32, level=1.26, reverb=.02, squash=5, high=2400); guitar = s.part(24, level=.8, reverb=.14, pan=.35, low=130)
    tenor, double, cello = s.part(114, lead=True, level=1., reverb=.24, pan=.05), s.part(114, level=.7, reverb=.26, pan=-.4), s.part(114, level=.5, reverb=.26, pan=.4); marimba = s.part(12, lead=True, level=.86, reverb=.18, pan=-.15); flute = s.part(72, lead=True, level=.7, reverb=.28, tilt=1, pan=.2)
    verse, chorus, scale = progression('G|G|C|D7|G|G|C D7|G'), progression('C|G|D7|G|C|G|A7|D7'), major(7)
    a = tune('''-:.5 D5:.5 G5:.5 B5:.75 A5:.25 G5:.5 D5:1 | -:.5 D5:.5 G5:.5 B5:.75 D6:.25 B5:1.5 | -:.5 E5:.5 G5:.5 C6:.75 B5:.25 G5:.5 E5:1 | F#5:.5 A5:.5 C6:.5 A5:.5 F#5:1 D5:1 | -:.5 D5:.5 G5:.5 B5:.75 A5:.25 G5:.5 D5:1 | -:.5 G5:.5 B5:.5 D6:.75 E6:.25 D6:1.5 | C6:.5 B5:.5 A5:.5 G5:.5 F#5:.5 A5:.5 C6:1 | B5:.5 A5:.5 G5:2 -:1''')
    b = tune('''E6:1 C6:.5 G5:.5 C6:.75 D6:.25 E6:1 | D6:1 B5:.5 G5:.5 D6=:2 | C6:1 A5:.5 F#5:.5 A5:.75 B5:.25 C6:1 | B5:1 G5:.5 D5:.5 B5=:2 | E6:1 C6:.5 G5:.5 C6:.75 D6:.25 E6:1 | D6:.5 E6:.5 D6:.5 B5:.5 G5=:2 | C#6:1 A5:.5 E5:.5 G5:1 A5:1 | F#5:.5 A5:.5 C6:.5 D6:.5 A5:1 -:1''')
    def low(chords): [bass.play(at + q, r + n, d, 102) for i, (at, l, c) in enumerate(chords) for r in (c.low(31),) for q, n, d in ((0, 0, 1.2), (1.5, 7 if r < 38 else -5, .45), (2, c.third if i % 2 else 7 if r < 38 else -5, .8), (3, 0, .8)) if q < l]
    def comp(chords, vel=82): [strum(guitar, notes, at + q, .3, vel * v, down=q % 1 == 0, spread=.01) for at, l, notes in voicings(chords, 55, 74, 4) for q, v in ((0, 1), (.75, .8), (1.5, 1), (2, .8), (2.75, .9), (3.5, 1)) if q < l]
    def pans(chords, vel=78): [(cello.play(at + q, n - 12, .3, vel - 6), double.play(at + q, n, .3, vel)) for at, l, notes in voicings(chords, 59, 76, 3) for q in (.5, 1.5, 2.5, 3.5) if q < l for n in notes]
    def beat(bars, fill=True): s.drum(kit, bars, dict(k='x.....x.x.....x.', r='..x..x....x..x..', h='x.xxx.xxx.xxx.xx'), skip=(bars - 1,) if fill else ()); fill and s.drum(kit, 1, dict(k='x.....x.x.......', s='..x..x..x.xxx.xx', h='x.xxx.xx........'), at=(bars - 1) * 4); s.drum(hands, bars, dict(w='x..x..x...x.x...', v='..x...xx..x...xx', u='x.......x.......', x='xoxoxoxoxoxoxoxo'), vel=.8)
    def band(chords, bars=8, **k): low(chords); comp(chords); pans(chords); beat(bars, **k)
    s.move(0, 'Opening'); s.drum(hands, 2, dict(w='x..x..x...x.x...', v='..x...xx..x...xx', u='x.......x.......')); s.at += 8; band(verse[:4], 4); tenor.line(tune('G5:.25 B5:.25 D6:.5 B5:.5 G5:.5 D6:1 G6:1 | F#6:.5 D6:.5 B5:1 G5:1 -:1 | C6:.25 E6:.25 G6:.5 E6:.5 C6:.5 G5:1 C6:1 | A5:.5 C6:.5 F#6:1 D6:1 -:1'), 96); s.move(6)
    for vel in (98, 102): s.move(0, 'Verse'); band(verse); tenor.line(a, vel); vel > 100 and double.line(under(a, scale, verse), 88); s.move(8)
    s.move(0, 'Chorus'); band(chorus); tenor.line(b, 106); double.line(under(b, scale, chorus), 94); s.move(8)
    s.move(0, 'Marimba'); band(verse); marimba.line(tune('''G5:.25 B5:.25 D6:.25 B5:.25 G5:.5 B5:.5 D6:.25 E6:.25 D6:.5 B5:1 | D6:.25 G6:.25 D6:.25 B5:.25 G5:.5 A5:.5 B5:1 G5:1 | E5:.25 G5:.25 C6:.25 G5:.25 E6:.5 C6:.5 G5:.25 A5:.25 C6:.5 E6:1 | D6:.25 C6:.25 A5:.25 F#5:.25 D5:.5 F#5:.5 A5:1 C6:1 | B5+D6:.5 B5+D6:.25 B5+D6:.25 -:.5 G5+B5:.5 A5:.5 B5:.5 D6:1 | G6:.25 F#6:.25 E6:.25 D6:.25 B5:.25 A5:.25 G5:.25 A5:.25 B5:1 D6:1 | E6:.5 C6:.5 G5:.5 C6:.5 A5:.5 F#5:.5 D5:.5 F#5:.5 | G5:.25 B5:.25 D6:.25 B5:.25 G5:1 -:2'''), 108); s.move(8)
    s.move(0, 'Chorus'); band(chorus); tenor.line(b, 108); flute.line(b, 84); double.line(under(b, scale, chorus), 96); s.move(8)
    s.move(0, 'Flute'); band(verse); flute.line(tune('''D6:1.5 B5:.5 G5:1 B5:1 | D6:.5 E6:.5 D6=:2 -:1 | E6:1.5 C6:.5 G5:1 C6:1 | D6:.5 C6:.5 A5=:2 -:1 | B5:.5 D6:.5 G6:1 D6:.5 B5:.5 G5:1 | A5:.5 B5:.5 D6=:2 -:1 | C6:.5 E6:.5 G6:.5 E6:.5 F#6:.5 D6:.5 A5:.5 C6:.5 | B5=:3 -:1'''), 98); s.move(8)
    s.move(0, 'Percussion'); s.drum(kit, 4, dict(k='x.....x.x.....x.', r='..x..x....x..x..')); s.drum(hands, 4, dict(w='x..x..x...x.x...', v='..x...xx..x...xx', u='x.......x.......', x='xoxoxoxoxoxoxoxo')); low(verse[:4]); s.move(4)
    s.move(0, 'Last verse'); band(verse); tenor.line(a, 106); double.line(under(a, scale, verse), 94); marimba.line([(q, n - 12, l, m) for q, n, l, m in a], 84); s.move(8); s.move(0, 'Last chorus'); band(chorus); tenor.line(b, 110); flute.line(b, 90); double.line(under(b, scale, chorus), 100); s.move(8)
    s.move(0, 'Ending'); band(progression('C D7|G|C D7|G'), 4); tenor.line(tune('C6:.5 B5:.5 A5:.5 G5:.5 F#5:.5 A5:.5 C6:1 | B5:.5 A5:.5 G5:2 -:1 | C6:.5 B5:.5 A5:.5 G5:.5 F#5:.5 A5:.5 D6:1 | G5:.25 B5:.25 D6:.25 G6:.25 B6:1 -:2'), 108); s.move(4)
    s.at -= 1; [p.play(q, n, .3 if q < .8 else 1.5, 106) for q in (0, 1) for p, n in ((bass, 43 if q else 38), (tenor, 91 if q else 86), (double, 74), (cello, 67), (marimba, 79))]; strum(guitar, (55, 59, 62, 67, 71), 1, 1.5, 96); kit.play(1, 49, .2, 90); kit.play(1, 36, .2, 104); s.move(1)
    return s

order = ['easy_rolling', 'steady_steppers', 'trouble_in_the_tenth', 'boardwalk_breeze', 'count_your_strikes', 'two_tone_shoes', 'echo_on_lane_ten', 'sound_system_sunday', 'carnival_of_pins', 'steel_pin_alley']
