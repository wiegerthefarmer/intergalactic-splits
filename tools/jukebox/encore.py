"""Ten more from everywhere else: salsa, electro, drum and bass, Afrobeat, pop punk,
beat pop, bluegrass, lo-fi, tango and soul."""
from band import Song, progression, voicings, tune, analog, drumbox
from songs import strum, hold, rhythm, repeat
from reggae import under, major, later

# ---- Cha-cha ----
def cha_cha_strike():
    s = Song('Cha-Cha Strike', 122, seed=61, room='plate')
    kit = s.part(0, drums=True, level=.96, reverb=.14, squash=3); hands = s.part(0, drums=True, level=.84, reverb=.14, pan=.3); bass = s.part(32, level=1.3, reverb=.02, squash=5, high=2400); piano = s.part(1, level=.82, reverb=.14, pan=-.3, low=170)
    trumpet, second = s.part(56, lead=True, level=.84, reverb=.22, tilt=1, pan=.12, squash=3), s.part(56, level=.6, reverb=.22, tilt=1, pan=.35, squash=3); bone = s.part(57, level=.66, reverb=.22, pan=-.1); flute = s.part(73, lead=True, level=.84, reverb=.26, echo=.1, tilt=1); strings = s.part(48, level=.44, reverb=.36, width=1.4, low=200)
    verse, chorus, scale = progression('Dm|Gm|A7|Dm|Dm|Gm|A7|Dm'), progression('Gm|C7|Fmaj7|Bbmaj7|Gm|A7|Dm|A7'), major(5)
    a = tune('''A5':.5 A5':.5 -:.5 F5:.5 D5:1 -:1 | -:.5 Bb5:.5 A5:.5 G5:.5 D5:1 -:1 | G5':.5 G5':.5 -:.5 E5:.5 C#5:1 -:1 | -:.5 A5:.5 G5:.5 F5:.5 D5:1 -:1 | A5':.5 A5':.5 -:.5 D6:.5 A5:1 -:1 | -:.5 D6:.5 Bb5:.5 G5:.5 D5:1 -:1 | E5:.5 G5:.5 Bb5:.5 A5:.5 G5:.5 E5:.5 C#5:1 | D5:.5 F5:.5 D5:2 -:1''')
    b = tune('''Bb5:1.5 A5:.5 G5:1 D5:1 | E5:.5 G5:.5 Bb5=:2 -:1 | A5:1.5 G5:.5 F5:1 C5:1 | D5:.5 F5:.5 A5=:2 -:1 | Bb5:1 D6:.5 Bb5:.5 G5:1 Bb5:1 | A5:1 C#6:.5 A5:.5 E5:1 G5:1 | F5:.5 A5:.5 D6=:2 -:1 | C#6':.5 C#6':.5 -:.5 E6':.5 A5':1 -:1''')
    def tumbao(chords): [bass.play(at + q, n, d, 104) for i, (at, l, c) in enumerate(chords) for r, nxt in ((c.low(33), chords[(i + 1) % len(chords)][2].low(33)),) for q, n, d in ((0, r, 1.2), (1.5, r + 7 if r < 40 else r - 5, 1.2), (3, nxt, .9))]
    def montuno(chords, vel=92):
        for i, (at, l, notes) in enumerate(voicings(chords, 62, 79, 3)):
            top, mid = notes[-1], notes[:-1]
            for q in ((0, 1, 1.5, 2.5, 3.5) if i % 2 == 0 else (.5, 1.5, 2.5, 3.5)): piano.play(at + q, top - 12, .3, vel); piano.play(at + q, top, .3, vel)
            for q in ((.5, 2, 3) if i % 2 == 0 else (0, 1, 2, 3)): [piano.play(at + q, n, .3, vel - 12) for n in mid]
    def beat(bars, bell=True, fill=True): s.drum(kit, bars, dict(k='......x.......x.', t='............xx..', d='x...x...x...x...' if bell else '................', r='x.....x.........'), skip=(bars - 1,) if fill else ()); fill and s.drum(kit, 1, dict(t='x..xx.xxx.xxX.X.', m='..........x.....'), at=(bars - 1) * 4); s.drum(hands, bars, dict(w='X...x...X...x...' if bell else '................', x='x.xxx.xxx.xxx.xx', j='x.x.....x.x.....', v='............x.x.', u='......xx........'), vel=.85); s.drum(kit, 1, dict(c='x...............'), vel=.7)
    def band(chords, bars=8, **k): tumbao(chords); montuno(chords); beat(bars, **k)
    def horns(line, chords, vel=104): trumpet.line(line, vel); second.line(under(line, scale, chords), vel - 8); bone.line(line, vel - 10, up=-12)
    stabs = tune("D5':.5 F5':.5 A5':1 -:2 | -:2.5 D6':.5 Bb5':1 | C#6':.5 A5':.5 G5':1 -:2 | -:2.5 F5':.5 D5':1")
    s.move(0, 'Opening'); s.drum(hands, 2, dict(w='X...x...X...x...', x='x.xxx.xxx.xxx.xx', j='x.x.....x.x.....', v='............x.x.', u='......xx........')); s.at += 8; montuno(verse[:4]); beat(4, bell=False); s.at += 0; tumbao(verse[:4]); s.move(4)
    for vel in (100, 104): s.move(0, 'Horns'); band(verse); horns(a, verse, vel); s.move(8)
    s.move(0, 'Chorus'); band(chorus); flute.line(b, 104); hold(strings, chorus, 60, 79, 78, 4); s.move(8); s.move(0, 'Horns'); band(verse); horns(a, verse, 106); s.move(8)
    s.move(0, 'Flute'); band(verse); flute.line(tune('''D6:.5 F6:.25 D6:.25 A5:.5 D6:.5 F6:1 E6:.5 D6:.5 | Bb5:.5 D6:.5 G6:1 F6:.5 D6:.5 Bb5:1 | A5:.25 C#6:.25 E6:.5 G6:.5 E6:.5 C#6:1 A5:1 | D6:.5 A5:.5 F5:.5 A5:.5 D6=:2 | A6:.5 F6:.5 D6:.5 F6:.5 A6:1 G6:.5 F6:.5 | G6:.5 D6:.5 Bb5:.5 D6:.5 G6:1 D6:1 | E6:.25 F6:.25 E6:.25 C#6:.25 A5:.5 C#6:.5 E6:1 G6:1 | F6:.5 E6:.5 D6=:2 -:1'''), 104); s.move(8)
    s.move(0, 'Chorus'); band(chorus); horns(b, chorus, 106); hold(strings, chorus, 60, 79, 82, 4); s.move(8)
    s.move(0, 'Percussion'); s.drum(hands, 4, dict(w='X...x...X...x...', x='x.xxx.xxx.xxx.xx', j='x.x.xx..x.x.xx..', v='...x..xx...xx.xx', u='x.....x...x.....')); s.drum(kit, 4, dict(t='....x.xx....xx.x', m='..x.......x.....', k='......x.......x.')); tumbao(verse[:4]); s.move(4)
    s.move(0, 'Trumpet'); band(verse); trumpet.line(tune('''~A5=:2 D6:.5 F6:.5 E6:.5 D6:.5 | ~Bb5:1 A5:.5 G5:.5 D5=:2 | E5:.5 G5:.5 A5:.5 C#6:.5 ~E6=:2 | D6:.5 C#6:.5 D6:.5 A5:.5 F5=:2 | ~D6:.5 ~D6:.5 A5:.5 D6:.5 F6=:2 | G6:.5 F6:.5 D6:.5 Bb5:.5 G5=:2 | A5:.25 Bb5:.25 A5:.25 G5:.25 E5:.5 G5:.5 A5:.5 C#6:.5 E6:1 | ~D6=:3 -:1'''), 108); [bone.play(q + k, n, .25, 96) for k in (0, 16) for q in (4.5, 5, 12.5, 13) for n in ((55, 62) if q < 8 else (53, 57))]; s.move(8)
    s.move(0, 'Chorus'); band(chorus); horns(b, chorus, 110); flute.line(b, 88, up=12); hold(strings, chorus, 60, 79, 88, 4); s.move(8)
    for vel in (108, 112): s.move(0, 'Last time'); band(verse); horns(a, verse, vel); flute.line([(q + 2.5, n + 12, .4, '') for q, n, l, m in a if q % 4 == 0 and n < 84], 84); s.move(8)
    s.move(0, 'Ending'); band(verse[:4], 4); horns(stabs, verse[:4], 110); s.move(4); [p.play(q, n, .25, 112) for q in (0, .5, 1) for p, n in ((bass, 38), (trumpet, 81), (second, 77), (bone, 62), (piano, 74), (piano, 62))]; [kit.play(q, 38, .2, 108) for q in (0, .5, 1)]; kit.play(1, 49, .2, 100); s.move(1)
    return s

# ---- Electro funk ----
def electric_approach():
    s = Song('Electric Approach', 114, seed=62, room='plate')
    kit = s.part(drums=True, synth=drumbox(), level=1.36, reverb=.06, squash=4, loose=0); cow = s.part(25, drums=True, level=.46, reverb=.1, pan=.3)
    bass = s.part(synth=analog(detune=(-6, 6), cut=360, open=3400, sweep=.09, decay=.22, keep=.5, release=.04, sub=.5, spread=.1), level=1.14, reverb=0, duck=.3, loose=0); stab = s.part(synth=analog(detune=(-10, 0, 10), cut=2200, open=8000, sweep=.12, decay=.2, keep=.4, release=.1), level=.64, reverb=.2, pan=-.2, low=250)
    robot = s.part(lead=True, synth=analog(.3, detune=(-3, 3), cut=1700, open=5200, sweep=.3, attack=.012, keep=.9, release=.08, vibrato=.12), level=.86, reverb=.18, echo=.26); pad = s.part(synth=analog(detune=(-12, -5, 5, 12), cut=2100, open=1200, sweep=.9, attack=.3, keep=1, release=.5, spread=.95), level=.5, reverb=.3, duck=.3, low=200); arp = s.part(synth=analog(.5, detune=(0,), cut=1800, open=6800, sweep=.08, decay=.1, keep=.2, release=.05), level=.44, reverb=.16, echo=.5, pan=.35, low=300); clav = s.part(7, level=.5, reverb=.08, pan=.4, low=260)
    loop, lift, scale = progression('Bm7|Bm7|G|A'), progression('G|A|Bm|Bm|G|A|F#m|F#7'), major(2); two = repeat(loop, 2)
    hook = tune('''F#5:.75 F#5:.25 A5:.5 F#5:.5 E5:.5 D5:.5 B4:1 | -:1 D5:.5 E5:.5 F#5=:2 | G5:.75 G5:.25 B5:.5 G5:.5 D5:1 B4:1 | C#5:.5 E5:.5 A5=:2 -:1 | F#5:.75 F#5:.25 A5:.5 F#5:.5 B5:1 A5:.5 F#5:.5 | E5:.5 D5:.5 F#5=:2 -:1 | G5:.5 B5:.5 D6:1 B5:.5 G5:.5 D5:1 | E5:.5 A5:.5 C#6=:2 -:1''')
    air = tune('''B5:1.5 A5:.5 G5:1 D5:1 | C#6:1.5 B5:.5 A5:1 E5:1 | D6:1 C#6:.5 B5:.5 F#5=:2 | -:1 F#5:.5 A5:.5 B5=:2 | D6:1.5 B5:.5 G5:1 B5:1 | E6:1.5 C#6:.5 A5:1 C#6:1 | F#5:.5 A5:.5 C#6:1 A5:1 F#5:1 | A#5=:3 -:1''')
    def low(chords, busy=True): [bass.play(at + q, r + n, d, v) for i, (at, l, c) in enumerate(chords) for r in (c.low(30),) for q, n, d, v in (((0, 0, .4, 112), (.75, 0, .2, 96), (1, 12, .2, 104), (1.75, 0, .2, 96), (2.25, 10 if c.third == 3 else 9, .2, 100), (2.5, 12, .3, 108), (3.25, 7, .2, 96), (3.5, 10 if c.third == 3 else 9, .3, 104)) if busy else ((0, 0, 1.5, 108), (2.5, 7, .5, 100), (3, 12, .8, 104)))]
    def beat(bars, fill=True, full=True): s.drum(kit, bars, dict(k='X..x..x...x.....', s='....X.......X...', h='x.xxx.xxx.xxx.xx' if full else '................', o='..............x.' if full else '................', l='....x.......x...'), skip=(bars - 1,) if fill else ()); fill and s.drum(kit, 1, dict(k='X..x..x.........', s='....X...X.X.X.XX', t='........x.x.....', f='............x.x.'), at=(bars - 1) * 4); s.drum(kit, 1, dict(c='x...............')); s.drum(cow, bars, dict(w='x..x..x...x.x...'), vel=.8)
    def stabs(chords, vel=94): rhythm(stab, chords, 59, 77, ((.5, .15, 1), (.75, .15, .8), (2, .3, 1), (3.5, .2, .9)), vel, 4)
    def tick(chords): [arp.play(at + k / 4, c.up((0, 2, 1, 3, 2, 4, 3, 1)[k % 8], 66), .16, 84 - 12 * (k % 2)) for at, l, c in chords for k in range(int(l * 4))]
    def band(chords, bars=8, **k): low(chords); stabs(chords); beat(bars, **k); rhythm(clav, chords, 55, 71, ((.25, .1, .7), (1.25, .1, .8), (1.75, .1, .9), (2.75, .1, .8), (3.25, .1, .9)), 88, 3)
    s.move(0, 'Opening'); beat(4, full=False); tick(loop); s.move(4); s.move(0, 'Groove'); band(two); tick(two); s.move(8)
    for vel in (100, 104): s.move(0, 'Hook'); band(two); robot.line(hook, vel); s.move(8)
    s.move(0, 'Lift'); band(lift); robot.line(air, 104); hold(pad, lift, 59, 76, 88, 3); tick(lift); s.move(8); s.move(0, 'Hook'); band(two); robot.line(hook, 106); hold(pad, two, 59, 76, 76, 3); s.move(8)
    s.move(0, 'Breakdown'); hold(pad, two, 59, 76, 94, 3); tick(two); low(two, busy=False); s.drum(kit, 7, dict(k='X...............', l='....x.......x...')); s.drum(kit, 1, dict(s='x.x.x.x.xxxxXXXX', k='X...X...X...X...'), at=28); s.move(8)
    s.move(0, 'Solo'); band(two); robot.line(tune('''~B5:.5 D6:.25 B5:.25 A5:.5 F#5:.5 ~B5=:2 | F#5:.25 A5:.25 B5:.25 D6:.25 E6:.5 D6:.5 B5:1 A5:1 | ~D6:.5 B5:.5 G5:.5 B5:.5 ~G6=:2 | E6:.25 C#6:.25 A5:.25 C#6:.25 E6:.5 A6:.5 E6=:2 | F#6:.25 E6:.25 D6:.25 B5:.25 F#6:.25 E6:.25 D6:.25 B5:.25 A5:.5 B5:.5 D6:1 | ~B5:.75 ~B5:.75 A5:.5 F#5=:2 | G5:.25 B5:.25 D6:.25 G6:.25 F#6:.5 D6:.5 B5:1 G5:1 | A5:.25 C#6:.25 E6:.25 A6:.25 G6:.5 E6:.5 C#6=:2'''), 106); s.move(8)
    s.move(0, 'Lift'); band(lift); robot.line(air, 108); hold(pad, lift, 59, 76, 94, 3); tick(lift); s.move(8)
    for vel in (108, 110): s.move(0, 'Last hook'); band(two); robot.line(hook, vel); hold(pad, two, 59, 76, 84, 3); tick(two); s.move(8)
    s.move(0, 'Ending'); low(loop); beat(4, full=False, fill=False); tick(loop); robot.line([x for x in hook if x[0] < 7], 96); s.move(4); bass.play(0, 35, 2, 108); [stab.play(0, n, .4, 100) for n in (59, 62, 66, 69)]; [pad.play(0, n, 3, 84) for n in (59, 62, 66, 69)]; kit.play(0, 36, .2, 112); kit.play(0, 49, .2, 100); s.move(1)
    return s

# ---- Drum and bass ----
def fast_lane():
    s = Song('Fast Lane', 172, seed=63, room='hall')
    kit = s.part(16, drums=True, level=1.2, reverb=.08, squash=5, loose=.003); shake = s.part(0, drums=True, level=.36, reverb=.1, pan=.3)
    bass = s.part(synth=analog(detune=(-18, -6, 7, 16), cut=420, open=1500, sweep=.4, attack=.01, keep=.9, release=.08, sub=.9, spread=.3), level=1.2, reverb=0, duck=.4, loose=0); pad = s.part(synth=analog(detune=(-12, -5, 0, 6, 11), cut=2400, open=1000, sweep=1.4, attack=.5, keep=1, release=.9, spread=1.), level=.66, reverb=.4, duck=.2, low=180)
    keys = s.part(4, level=.72, reverb=.26, echo=.3, pan=-.2, low=200); lead = s.part(lead=True, synth=analog(.5, detune=(-5, 5), cut=2600, open=7000, sweep=.2, attack=.008, decay=.3, keep=.6, release=.2, vibrato=.2), level=.78, reverb=.28, echo=.36); bells = s.part(11, lead=True, level=.6, reverb=.4, echo=.4, pan=.25); strings = s.part(48, level=.54, reverb=.4, width=1.5, low=220)
    # Two bars to a chord, because the drums run at twice the speed of everything else.
    wide = lambda text: [(at * 2, l * 2, c) for at, l, c in progression(text)]
    loop, lift, scale = wide('Fm9|Dbmaj7|Abmaj7|Eb'), wide('Dbmaj7|Eb|Fm7|Cm7'), major(8)
    slow = lambda text: [(q * 2, n, l * 2, m) for q, n, l, m in tune(text)]
    hook = slow('''C6:1 Ab5:.5 F5:.5 G5:.5 Ab5:.5 C6:1 | Bb5:.5 Ab5:.5 F5=:2 -:1 | Eb5:.5 G5:.5 C6:1 Bb5:.5 Ab5:.5 G5:1 | Bb5:.5 G5:.5 Eb5=:2 -:1''')
    air = slow('''F6:1.5 Eb6:.5 C6:1 Ab5:1 | G5:.5 Bb5:.5 Eb6=:2 Bb5:1 | C6:1 Ab5:.5 C6:.5 F6:1 Eb6:1 | G5:.5 C6:.5 Eb6=:2 -:1''')
    def low(chords, vel=108): [bass.play(at + q, r + n, d, vel) for at, l, c in chords for r in (c.low(29),) for q, n, d in ((0, 0, 1.4), (1.5, 0, .4), (2.5, 7, 1.3), (4, 0, 1.4), (5.5, 12, .4), (6.5, 7, .4), (7, 3 if c.third == 3 else 2, .8))]
    def beat(bars, fill=True, full=True):
        s.drum(kit, bars, dict(k='X.........x.....X.....x...x.....' if full else 'X...............X...............', s='....X..o.o..X..o....X..o.o..X.oo' if full else '................................', h='x.x.x.x.x.x.x.x.x.x.x.x.x.x.x.xo', d='X...x...x...x...x...x...x...x...' if full else '................................'))
        if fill: s.drum(kit, 1, dict(s='x.xxX.xxXxXxXXXX', t='....x.......x...'), at=(bars - 1) * 4)
        s.drum(kit, 1, dict(c='X...............')); s.drum(shake, bars, dict(x='xoxoxoxoxoxoxoxo'))
    def comp(chords, vel=86): [keys.play(at + q, n, .5, vel) for at, l, notes in voicings(chords, 56, 75, 4, True) for q in (0, 1.5, 3, 5.5) for n in notes]
    def shine(chords): [bells.play(at + k, c.up((0, 2, 4, 3, 5, 4, 2, 3)[k % 8], 68), .8, 72) for at, l, c in chords for k in range(int(l))]
    s.move(0, 'Opening'); hold(pad, loop, 56, 75, 88, 4, True); shine(loop); s.move(8); hold(pad, loop, 56, 75, 90, 4, True); comp(loop); beat(8, full=False); shine(loop); s.move(8)
    for vel in (100, 104): s.move(0, 'Drop'); low(loop); beat(8); comp(loop); hold(pad, loop, 56, 75, 76, 4, True); lead.line(hook, vel); s.move(8)
    for vel in (102, 106): s.move(0, 'Lift'); low(lift); beat(8); hold(strings, lift, 60, 80, 90, 4); lead.line(air, vel); shine(lift); s.move(8)
    s.move(0, 'Hook'); low(loop); beat(8); comp(loop); lead.line(hook, 106); hold(strings, loop, 60, 80, 76, 4); s.move(8)
    s.move(0, 'Breather'); hold(pad, loop, 56, 75, 96, 4, True); comp(loop, 80); bells.line(slow('''C6:1 F6:1 Ab6:1 G6:1 | F6:.5 C6:.5 Ab5=:3 | Eb6:1 C6:1 G6:1 Eb6:1 | Bb5:.5 Eb6:.5 G6=:3'''), 94); s.move(8)
    hold(pad, lift, 56, 75, 98, 4, True); hold(strings, lift, 60, 80, 80, 4); s.drum(kit, 7, dict(h='x...x...x...x...', k='X...............')); s.drum(kit, 1, dict(s='x.x.x.x.xxxxXXXX'), at=28); bells.line(air, 84); s.move(8)
    s.move(0, 'Drop'); low(loop, 112); beat(8); comp(loop); lead.line(hook, 108); hold(strings, loop, 60, 80, 84, 4); s.move(8)
    s.move(0, 'Solo'); low(loop); beat(8); comp(loop); lead.line(slow('''F5:.25 Ab5:.25 C6:.25 Eb6:.25 F6:1 Eb6:.5 C6:.5 Ab5:1 | F6:.25 Eb6:.25 C6:.25 Ab5:.25 F5:1 Ab5:.5 C6:.5 F6:1 | G6:.5 Eb6:.5 C6:.5 Ab5:.5 Eb6:1 C6:1 | Bb5:.25 Eb6:.25 G6:.5 Eb6:.5 Bb5:.5 G6=:2'''), 108); s.move(8)
    for vel in (108, 110): s.move(0, 'Last lift'); low(lift); beat(8); hold(strings, lift, 60, 80, 96, 4); hold(pad, lift, 56, 75, 80, 4, True); lead.line(air, vel); shine(lift); s.move(8)
    s.move(0, 'Last drop'); low(loop, 112); beat(8); comp(loop); lead.line(hook, 110); bells.line(under(hook, scale, loop), 88); hold(strings, loop, 60, 80, 90, 4); s.move(8)
    s.move(0, 'Ending'); hold(pad, loop, 56, 75, 90, 4, True); shine(loop); beat(4, full=False, fill=False); s.move(8); bass.play(0, 29, 5, 100); [(pad.play(0, n, 6, 84), keys.play(0, n, 4, 84)) for n in (56, 60, 63, 67)]; bells.play(0, 84, 3, 84); s.move(2)
    return s

# ---- Afrobeat ----
def lagos_lanes():
    s = Song('Lagos Lanes', 112, seed=64, room='club')
    kit = s.part(8, drums=True, level=1.08, reverb=.1, squash=3); hands = s.part(0, drums=True, level=.7, reverb=.14, pan=.32); bass = s.part(33, level=1.32, reverb=0, squash=6, high=2200); one, two = s.part(27, level=.62, reverb=.1, pan=.45, low=250), s.part(28, level=.6, reverb=.1, pan=-.45, low=250)
    organ = s.part(16, bank=8, lead=True, level=.68, reverb=.16, pan=-.1, width=1.3, drive=1.4); trumpet, tenor, bari = s.part(56, lead=True, level=.74, reverb=.18, pan=.15, squash=3), s.part(66, lead=True, level=.88, reverb=.18, tilt=1, pan=-.12, squash=3), s.part(67, level=.7, reverb=.16, pan=.05, squash=3); piano = s.part(5, level=.54, reverb=.14, pan=.2, low=220)
    vamp, turn, scale = progression('Em7|A9|Em7|A9|Em7|A9|Em7|A9'), progression('Cmaj7|D|Em7|Em7|Cmaj7|D|Bm7|B7'), major(7)
    head = tune("""-:.5 B4:.5 D5:.5 E5':1 E5':.5 D5':.5 E5':.5 | G5':.5 E5':.5 -:.5 C#5:.5 E5=:2 | -:.5 B4:.5 D5:.5 E5':1 G5':.5 A5':.5 B5':.5 | A5':.5 G5':.5 -:.5 E5:.5 G5=:2 | -:.5 E5:.5 G5:.5 B5':1 B5':.5 A5':.5 B5':.5 | C#6':.5 B5':.5 -:.5 A5:.5 G5=:2 | -:.5 B5:.5 A5:.5 G5':1 E5':.5 D5':.5 B4':.5 | C#5':.5 E5':.5 -:1 E5':1 -:1""")
    air = tune('''G5:1.5 E5:.5 B5:1 G5:1 | A5:1.5 F#5:.5 D6=:2 | B5:1 G5:.5 B5:.5 E6=:2 | D6:.5 B5:.5 G5=:2 -:1 | E6:1.5 D6:.5 B5:1 G5:1 | F#5:.5 A5:.5 D6:1 A5=:2 | F#5:1 A5:.5 B5:.5 D6:1 B5:1 | D#6':.5 D#6':.5 -:.5 F#6':.5 B5':1 -:1''')
    def low(chords, vel=106): [bass.play(at + q, r + n, d, vel) for i, (at, l, c) in enumerate(chords) for r in (c.low(28),) for q, n, d in (((0, 0, .4), (.75, 7, .2), (1.5, 10 if c.third == 3 else 9, .4), (2, 12, .4), (3, 7, .3), (3.5, 5, .3)) if i % 2 == 0 else ((.5, 0, .3), (1, 0, .3), (1.5, c.third, .3), (2, 7, .5), (3, c.third, .3), (3.5, 2, .3)))]
    def guitars(bars): [(one.play(b * 4 + q, n, .12, v), None) for b in range(bars) for q, n, v in ((0, 67, 92), (.5, 71, 84), (.75, 74, 88), (1.5, 71, 90), (2, 69, 84), (2.5, 71, 92), (2.75, 67, 80), (3.5, 64, 88))]; [two.play(b * 4 + k / 4, n, .09, 84 if k % 3 == 0 else 58) for b in range(bars) for k in range(16) if k % 8 != 5 for n in ((64,) if k % 3 else (64, 71))]
    def chug(chords): [strum(one, notes, at + q, .1, 90, down=q % 1 == 0, spread=.004) for at, l, notes in voicings(chords, 62, 78, 3) for q in (.5, .75, 1.5, 2.5, 2.75, 3.5)]
    def beat(bars, fill=True, ride=False): s.drum(kit, bars, {'k': 'X.....x...x..x..', 's': '...o..X..o.o..X.', ('d' if ride else 'h'): 'x.xxx.xxx.xxx.xx', 'o': '................' if ride else '.......x........'}, skip=(bars - 1,) if fill else ()); fill and s.drum(kit, 1, dict(k='X.....x...x.....', s='...o..X..oxxX.XX', h='x.xxx.xx........'), at=(bars - 1) * 4); s.drum(hands, bars, dict(x='xoxoxoxoxoxoxoxo', v='..x..x....x..x..', u='x......x........', w='x..x..x...x.x...'), vel=.85); s.drum(kit, 1, dict(c='x...............'), vel=.7)
    def groove(bars=8, **k): low(vamp[:bars]); guitars(bars); beat(bars, **k); rhythm(piano, vamp[:bars], 59, 77, ((1.5, .2, 1), (2, .2, .8), (3.5, .2, 1)), 88, 4, True)
    def horns(line, chords, vel=106): trumpet.line(line, vel); tenor.line(under(line, scale | {1}, chords), vel - 6); bari.line(line, vel - 4, up=-24 if min(n for _, n, _, _ in line) > 70 else -12)
    s.move(0, 'Opening'); s.drum(hands, 2, dict(x='xoxoxoxoxoxoxoxo', w='x..x..x...x.x...')); s.at += 8; guitars(6); low(vamp[:4]); s.at += 8; beat(4); s.at -= 16; s.move(8)
    for vel in (100, 106): s.move(0, 'Horns'); groove(); horns(head, vamp, vel); s.move(8)
    s.move(0, 'Turn'); low(turn); chug(turn); beat(8, ride=True); horns(air, turn, 106); hold(organ, turn, 59, 76, 70, 4); s.move(8)
    s.move(0, 'Organ'); groove(ride=True); organ.line(tune('''E5:.25 G5:.25 A5:.25 B5:.25 D6:.5 B5:.5 A5:.5 G5:.5 E5:1 | C#5:.5 E5:.5 G5:.5 A5:.5 C#6=:2 | B5+E6:.5 B5+E6:.25 B5+E6:.25 -:.5 B5+E6:.5 D6:.5 B5:.5 G5:1 | A5:.25 B5:.25 A5:.25 G5:.25 E5:.5 G5:.5 E5=:2 | G6:.5 E6:.5 D6:.5 B5:.5 E6:.5 D6:.5 B5:1 | C#6:.25 E6:.25 G6:.5 E6:.5 C#6:.5 A5=:2 | E6:.25 D6:.25 B5:.25 D6:.25 E6:.25 D6:.25 B5:.25 D6:.25 E6:.5 G6:.5 E6:1 | C#6:.5 A5:.5 G5:.5 E5:.5 E5=:2'''), 110); s.move(8)
    s.move(0, 'Horns'); groove(); horns(head, vamp, 108); s.move(8); s.move(0, 'Percussion'); beat(8, fill=True); low(vamp[4:] and [(at - 0, l, c) for at, l, c in vamp[:4]], 112); s.at += 16; guitars(4); s.at -= 16; s.move(8)
    s.move(0, 'Saxophone'); groove(ride=True); tenor.line(tune('''~B4:1 D5:.5 E5:.5 ~G5=:2 | E5:.5 C#5:.5 A4:.5 C#5:.5 E5=:2 | G5:.5 A5:.5 B5:.5 G5:.5 ~D6=:2 | C#6:.5 B5:.5 A5:.5 G5:.5 E5=:2 | ~E6:.75 ~E6:.75 D6:.5 B5:.5 G5:.5 B5:1 | A5:.25 B5:.25 C#6:.5 E6:.5 C#6:.5 A5:1 G5:1 | ~B5:.5 D6:.25 B5:.25 A5:.5 G5:.5 E5:.5 G5:.5 B5:1 | ~C#6:.5 A5:.5 G5:.5 E5:.5 ~E5=:2'''), 108); s.move(8)
    s.move(0, 'Turn'); low(turn); chug(turn); beat(8, ride=True); horns(air, turn, 110); hold(organ, turn, 59, 76, 76, 4); s.move(8)
    for vel in (110, 112): s.move(0, 'Last horns'); groove(ride=vel > 110); horns(head, vamp, vel); s.move(8)
    s.move(0, 'Ending'); groove(4); horns([x for x in head if x[0] < 16], vamp, 112); s.move(4); [p.play(0, n, .4, 114) for p, n in ((bass, 28), (trumpet, 76), (tenor, 71), (bari, 52), (organ, 67), (organ, 71), (organ, 74))]; kit.play(0, 36, .2, 116); kit.play(0, 49, .2, 104); s.move(.7)
    return s

# ---- Pop punk ----
def gutter_punk():
    s = Song('Gutter Punk', 184, seed=65, room='club')
    kit = s.part(16, drums=True, level=1.2, reverb=.1, squash=5); bass = s.part(34, level=1.14, reverb=0, squash=6, drive=1.6, high=3200); left, right = s.part(30, level=.86, reverb=.08, cab=True, drive=4., pan=-.6, loose=.01), s.part(30, level=.86, reverb=.08, cab=True, drive=3.6, pan=.6, loose=.012)
    lead = s.part(30, lead=True, level=.98, reverb=.18, echo=.14, cab=True, drive=3.4, tilt=1, squash=3); octave = s.part(29, level=.6, reverb=.16, cab=True, drive=3., tilt=1, pan=.3); shout = s.part(52, level=.42, reverb=.24, width=1.4)
    verse, chorus, scale = progression('A|A|F#m|F#m|D|D|E|E'), progression('A|E|F#m|D|A|E|D|E'), major(9)
    a = tune('''C#5:1 E5:1 A5:1 E5:1 | C#5:1 E5:1 A5:2 | C#5:1 F#5:1 A5:1 F#5:1 | E5:1 C#5:3 | D5:1 F#5:1 A5:1 F#5:1 | D5:1 F#5:1 A5:2 | B5:1 A5:1 G#5:1 E5:1 | B4:4''')
    b = tune('''E6:2 C#6:1 A5:1 | B5:2 G#5:1 B5:1 | C#6:1.5 B5:.5 A5:1 F#5:1 | A5:3 F#5:1 | E6:2 C#6:1 E6:1 | G#6:1.5 F#6:.5 E6:1 B5:1 | A5:1 B5:1 C#6:1 D6:1 | B5:4''')
    def power(chords, mute=False, vel=108):
        for at, l, c in chords:
            r = c.low(40) if c.low(40) < 50 else c.low(38)
            for k in range(int(l * 2)):
                for g in (left, right): [g.play(at + k / 2, r + n, .16 if mute else .47, vel - (14 if k % 2 else 0)) for n in ((0, 7) if mute else (0, 7, 12))]
    def low(chords): [bass.play(at + k / 2, c.low(28) if c.low(28) < 38 else c.low(28) - 0, .46, 108 - 8 * (k % 2)) for at, l, c in chords for k in range(int(l * 2))]
    def beat(bars, style='punk', fill=True):
        lines = dict(punk=dict(k='X.....X.X.....X.', s='....X.......X...', h='X.x.X.x.X.x.X.x.'), open=dict(k='X.....X.X.X.....', s='....X.......X...', o='X...x...X...x...'), half=dict(k='X.........X.....', s='........X.......', d='X...x...X...x...'), toms=dict(k='X...X...X...X...', f='X.x.X.x.X.x.X.x.', F='..x...x...x...x.'))[style]
        s.drum(kit, bars, lines, skip=(bars - 1,) if fill else ()); fill and s.drum(kit, 1, dict(k='X...X...X...X...', s='X.XXX.XXXXXXXXXX', c='X...............'), at=(bars - 1) * 4); s.drum(kit, 1, dict(c='X...............', C='X...............'))
    def band(chords, bars=8, style='punk', mute=False): power(chords, mute); low(chords); beat(bars, style)
    s.move(0, 'Opening'); lead.line(tune('A5:.5 E5:.5 C#6:.5 E5:.5 B5:.5 E5:.5 A5:.5 E5:.5 | G#5:.5 E5:.5 B5:.5 E5:.5 A5:.5 E5:.5 G#5:.5 E5:.5 | F#5:.5 C#5:.5 A5:.5 C#5:.5 G#5:.5 C#5:.5 F#5:.5 C#5:.5 | F#5:.5 D5:.5 A5:.5 D5:.5 B5:.5 D5:.5 A5:.5 D5:.5'), 100); s.at += 12; s.drum(kit, 1, dict(s='X.X.X.X.XXXXXXXX')); s.at -= 12; s.move(4); band(chorus, style='open'); lead.line(repeat_line(tune('A5:.5 E5:.5 C#6:.5 E5:.5 B5:.5 E5:.5 A5:.5 E5:.5 | G#5:.5 E5:.5 B5:.5 E5:.5 A5:.5 E5:.5 G#5:.5 E5:.5 | F#5:.5 C#5:.5 A5:.5 C#5:.5 G#5:.5 C#5:.5 F#5:.5 C#5:.5 | F#5:.5 D5:.5 A5:.5 D5:.5 B5:.5 D5:.5 A5:.5 D5:.5'), 16), 104); s.move(8)
    s.move(0, 'Verse'); band(verse, mute=True); lead.line(a, 100); s.move(8); band(verse); lead.line(a, 104); s.move(8)
    for i in range(2): s.move(0, 'Chorus'); band(chorus, style='open'); lead.line(b, 108); octave.line(under(b, scale, chorus), 98); hold(shout, chorus, 57, 74, 90, 3); s.move(8)
    s.move(0, 'Verse'); band(verse, mute=True, style='toms'); lead.line(a, 102); s.move(8); band(verse); lead.line(a, 106); octave.line(under(a, scale, verse), 92); s.move(8)
    for i in range(2): s.move(0, 'Chorus'); band(chorus, style='open'); lead.line(b, 110); octave.line(under(b, scale, chorus), 100); hold(shout, chorus, 57, 74, 94, 3); s.move(8)
    half = progression('F#m|D|A|E|F#m|D|E|E'); s.move(0, 'Half time'); band(half, style='half'); lead.line(tune('C#6:3 A5:1 | F#5:2 A5:2 | E5:2 A5:1 C#6:1 | B5:4 | C#6:3 E6:1 | D6:2 A5:2 | G#5:1 B5:1 E6:2 | B5:4'), 104); s.move(8)
    s.move(0, 'Solo'); band(chorus); lead.line(tune('''~A5:.5 C#6:.5 E6:1 ~E6:.5 C#6:.5 A5:1 | G#5:.5 B5:.5 E6:1 ~B5:2 | ~F#6:.5 E6:.5 C#6:.5 A5:.5 C#6:2 | ~D6:.5 A5:.5 F#5:.5 A5:.5 D6:2 | E6:.5 E6:.5 C#6:.5 E6:.5 A6:2 | G#6:.5 E6:.5 B5:.5 E6:.5 G#6:2 | F#6:.5 D6:.5 A5:.5 D6:.5 F#6:.5 E6:.5 D6:.5 A5:.5 | B5:.5 C#6:.5 D6:.5 E6:.5 ~G#6:2'''), 110); s.move(8)
    s.move(0, 'Gang'); low(chorus); beat(8, 'toms'); hold(shout, chorus, 57, 74, 106, 3); lead.line(b, 96); s.move(8)
    for i in range(3): s.move(0, 'Last chorus'); band(chorus, style='open'); lead.line(b, 112); octave.line(under(b, scale, chorus), 104); hold(shout, chorus, 57, 74, 98, 3); s.move(8)
    s.move(0, 'Ending'); band(progression('D|E|D|E'), 4, 'open'); lead.line(tune('F#5:1 A5:1 D6:2 | E6:1 D6:1 B5:2 | F#5:1 A5:1 D6:2 | G#6:4'), 110); s.move(4)
    for g in (left, right): [g.play(0, n, 5, 112) for n in (45, 52, 57)]
    bass.play(0, 33, 5, 112); lead.play(0, 81, 4.5, 112, '='); [kit.play(0, n, .2, 116) for n in (36, 49, 57)]; s.move(2)
    return s
def repeat_line(line, long, times=2): return [x for i in range(times) for x in later(line, i * long)]

# ---- Beat pop with a jangling guitar ----
def rental_shoes():
    s = Song('Rental Shoes', 134, seed=66, room='plate')
    kit = s.part(0, drums=True, level=1.04, reverb=.14, squash=4); shake = s.part(0, drums=True, level=.5, reverb=.14, pan=.35); bass = s.part(33, level=1.24, reverb=.02, squash=5, high=2200); jangle, low12 = s.part(27, lead=True, level=.86, reverb=.18, pan=.25, squash=5, tone=((3200, 5, .8),)), s.part(25, level=.66, reverb=.14, pan=-.35, low=160); chime = s.part(27, level=.56, reverb=.2, pan=.3, squash=5, tone=((3200, 5, .8),))
    harp = s.part(22, lead=True, level=.86, reverb=.22, tilt=1); organ = s.part(17, level=.5, reverb=.16, pan=-.2); voice, second = s.part(53, lead=True, level=.94, reverb=.22, echo=.08), s.part(53, level=.66, reverb=.24, pan=.25)
    verse, chorus, bridge, scale = progression('D|A|G|D|D|A|G|A'), progression('G|A|D|Bm|G|A|D|A'), progression('Bm|F#m|G|D|Bm|F#m|Em|A7'), major(2)
    a = tune('''F#5:1 F#5:.5 E5:.5 D5:1 A4:1 | C#5:1 E5:1 A5:1.5 -:.5 | B5:1 A5:.5 G5:.5 D5:1 G5:1 | F#5=:3 -:1 | F#5:1 F#5:.5 E5:.5 D5:1 F#5:1 | A5:1 E5:1 C#5:1.5 -:.5 | D5:1 G5:.5 A5:.5 B5:1 G5:1 | A5=:3 -:1''')
    b = tune('''B5:1.5 B5:.5 D6:1 B5:1 | C#6:1.5 B5:.5 A5:1 E5:1 | F#5:1 A5:1 D6:1.5 A5:.5 | B5:1 F#5:1 D5=:2 | B5:1.5 B5:.5 D6:1 G5:1 | C#6:1.5 D6:.5 E6:1 C#6:1 | D6=:3 A5:1 | C#6=:3 -:1''')
    m = tune('''D6:1.5 C#6:.5 B5:1 F#5:1 | A5:1.5 F#5:.5 C#5=:2 | B5:1 D6:.5 B5:.5 G5:1 B5:1 | A5=:3 -:1 | D6:1.5 C#6:.5 B5:1 D6:1 | C#6:1 A5:1 F#5=:2 | G5:.5 B5:.5 E6:1 D6:1 B5:1 | C#6=:3 -:1''')
    riff = tune('D6:.5 A5:.5 F#5:.5 A5:.5 E6:.5 A5:.5 D6:.5 A5:.5 | C#6:.5 A5:.5 E5:.5 A5:.5 E6:.5 A5:.5 C#6:.5 A5:.5 | B5:.5 G5:.5 D5:.5 G5:.5 D6:.5 G5:.5 B5:.5 G5:.5 | A5:.5 F#5:.5 D5:.5 F#5:.5 D6:.5 A5:.5 F#5:.5 A5:.5')
    def low(chords): [bass.play(at + q, r + n, .9, 100) for i, (at, l, c) in enumerate(chords) for r in (c.low(31),) for q, n in ((0, 0), (1, c.third if i % 2 else 7), (2, 7 if i % 2 else 12 if r < 36 else 0), (3, 9 if c.third == 4 else 10)) if q < l]
    def strums(chords, vel=88): [strum(low12, notes, at + q, .4, vel * v, down=q % 1 == 0, spread=.012) for at, l, notes in voicings(chords, 55, 75, 4) for q, v in ((0, 1), (1, .8), (1.5, .8), (2, .95), (2.5, .7), (3, .85), (3.5, .85))]
    def ring(chords, vel=80): [chime.play(at + k / 2, c.up((3, 2, 1, 2, 4, 2, 3, 2)[k], 57), .8, vel) for at, l, c in chords for k in range(int(l * 2))]
    def beat(bars, ride=False): s.drum(kit, bars, {'k': 'X.....x.X.......', 's': '....X..x....X...', ('d' if ride else 'h'): 'x.x.x.x.x.x.x.x.'}, skip=(bars - 1,)); s.drum(kit, 1, dict(k='X.....x.X.......', s='....X.....X.XXXX', h='x.x.x.x.x.......', t='........x.......'), at=(bars - 1) * 4); s.drum(kit, 1, dict(c='x...............')); s.drum(shake, bars, dict(a='..x...x...x...x.' if not ride else 'x.x.X.x.x.x.X.x.'))
    def band(chords, bars=8, **k): low(chords); strums(chords); beat(bars, **k)
    s.move(0, 'Opening'); jangle.line(riff, 100); s.at += 12; s.drum(kit, 1, dict(s='........X.X.XXXX')); s.at -= 12; s.move(4); band(verse[:4], 4); jangle.line(riff, 104); harp.line(tune('-:4 | -:4 | ~B5:1 D6:1 B5:1 G5:1 | ~A5=:3 -:1'), 90); s.move(4)
    s.move(0, 'Verse'); band(verse); ring(verse, 74); voice.line(a, 98); s.move(8); band(verse); ring(verse, 78); voice.line(a, 102); second.line(under(a, scale, verse), 90); s.move(8)
    s.move(0, 'Chorus'); band(chorus, ride=True); hold(organ, chorus, 57, 76, 80, 3); voice.line(b, 108); second.line(under(b, scale, chorus), 100); ring(chorus, 78); s.move(8)
    s.move(0, 'Harmonica'); band(verse[:4], 4); jangle.line(riff, 100); harp.line(tune('~F#5:1 A5:1 D6=:2 | ~C#6:.5 A5:.5 E5=:3 | ~B5:1 D6:.5 B5:.5 G5=:2 | ~A5:.5 F#5:.5 D5=:3'), 102); s.move(4)
    s.move(0, 'Verse'); band(verse); ring(verse, 78); voice.line(a, 104); second.line(under(a, scale, verse), 92); s.move(8); s.move(0, 'Chorus'); band(chorus, ride=True); hold(organ, chorus, 57, 76, 84, 3); voice.line(b, 110); second.line(under(b, scale, chorus), 102); ring(chorus, 80); s.move(8)
    s.move(0, 'Middle'); band(bridge); hold(organ, bridge, 57, 76, 88, 3); voice.line(m, 104); second.line(under(m, scale, bridge), 92); s.move(8)
    s.move(0, 'Guitar'); band(verse, ride=True); jangle.line(tune('''D5:.5 F#5:.5 A5:.5 D6:.5 ~F#6:1 E6:.5 D6:.5 | C#6:.5 E6:.5 A5:.5 C#6:.5 ~E6:2 | D6:.5 B5:.5 G5:.5 B5:.5 ~G6:1 D6:1 | A5:.5 D6:.5 F#6:.5 D6:.5 A5:2 | ~A5+D6:1 ~A5+D6:.5 F#5+A5:.5 A5+D6:1 F#6:1 | E6:.5 C#6:.5 A5:.5 C#6:.5 E6:2 | ~G6:.5 F#6:.5 D6:.5 B5:.5 G5:.5 A5:.5 B5:.5 D6:.5 | ~C#6:.5 E6:.5 A6:3'''), 110); s.move(8)
    s.move(0, 'Verse'); band(verse); ring(verse, 80); voice.line(a, 106); second.line(under(a, scale, verse), 94); harp.line([(q + 2, 81, 1.5, '=') for q in (12, 28)], 78); s.move(8)
    for vel in (110, 112): s.move(0, 'Last chorus'); band(chorus, ride=True); hold(organ, chorus, 57, 76, 88, 3); voice.line(b, vel); second.line(under(b, scale, chorus), vel - 8); ring(chorus, 82); vel > 110 and harp.line([(q, n, l, m) for q, n, l, m in b if l >= 2 or l == 3], 86); s.move(8)
    s.move(0, 'Ending'); band(progression('G|A|G|A'), 4, ride=True); voice.line(tune('B5:1.5 B5:.5 D6:1 B5:1 | C#6=:4 | B5:1.5 B5:.5 D6:1 G5:1 | E6=:4'), 108); jangle.line(tune('B5:.5 G5:.5 D5:.5 G5:.5 D6:.5 G5:.5 B5:.5 G5:.5 | C#6:.5 A5:.5 E5:.5 A5:.5 E6:.5 A5:.5 C#6:.5 A5:.5') * 1, 96); s.move(4)
    strum(low12, (50, 57, 62, 66, 69, 74), 0, 4, 100, spread=.02); strum(jangle, (62, 66, 69, 74, 78), 0, 4, 100, spread=.03); bass.play(0, 38, 4, 100); kit.play(0, 36, .2, 108); kit.play(0, 49, .2, 96); [v.play(0, n, 3.5, 100) for v, n in ((voice, 78), (second, 74))]; s.move(1.5)
    return s

# ---- Bluegrass ----
def blue_lane_breakdown():
    s = Song('Blue Lane Breakdown', 140, seed=67, room='club')
    banjo, backup, mandolin = s.part(105, lead=True, level=.98, reverb=.12, pan=-.2), s.part(105, level=.6, reverb=.12, pan=-.25), s.part(25, level=.7, reverb=.1, pan=.45, low=350, tone=((2600, 5, .8),)); fiddle, second = s.part(40, lead=True, level=.88, reverb=.2, tilt=1, squash=3, pan=.12), s.part(40, level=.56, reverb=.22, tilt=1, pan=.35); guitar, bass = s.part(25, lead=True, level=.84, reverb=.12, pan=.15, low=100), s.part(32, level=1.36, reverb=.02, squash=5, high=2400)
    verse, chorus, scale = progression('A|A|D|A|A|F#m|E|A'), progression('D|D|A|A|E|E|A|A'), major(9)
    a = tune('''C#5:.25 D5:.25 E5:.5 A5:.5 E5:.5 C#6:1 A5:1 | B5:.5 A5:.5 F#5:.5 E5:.5 C#5:1 E5:1 | F#5:.25 G5:.25 F#5:.5 A5:.5 D6:.5 F#6:1 D6:1 | E6:.5 D6:.5 C#6:.5 B5:.5 A5=:2 | C#5:.25 D5:.25 E5:.5 A5:.5 E5:.5 C#6:1 E6:1 | F#6:.5 E6:.5 C#6:.5 A5:.5 F#5=:2 | G#5:.5 B5:.5 E6:.5 B5:.5 D6:.5 B5:.5 G#5:1 | A5:.5 B5:.5 A5=:2 -:1''')
    b = tune('''~F#6:1.5 E6:.5 D6:1 A5:1 | F#5:.5 A5:.5 D6=:2 -:1 | ~E6:1.5 C#6:.5 A5:1 E5:1 | C#5:.5 E5:.5 A5=:2 -:1 | ~G#6:1.5 E6:.5 B5:1 G#5:1 | B5:.5 D6:.5 E6=:2 -:1 | C#6:.5 E6:.5 A6:1 E6:.5 C#6:.5 B5:1 | A5=:3 -:1''')
    def low(chords, walk=True):
        for i, (at, l, c) in enumerate(chords):
            r = c.low(33) if c.low(33) < 42 else c.low(28); nxt = chords[(i + 1) % len(chords)][2]; n2 = nxt.low(33) if nxt.low(33) < 42 else nxt.low(28)
            [bass.play(at + q, n, .85, 106) for q, n in (((0, r), (2, r + 7 if r < 37 else r - 5)) if not (walk and i % 4 == 3 and n2 != r) else ((0, r), (1, r + 2), (2, r + c.third), (3, n2 + (1 if n2 < r else -1))))]
    def chop(chords): [strum(mandolin, notes, at + q, .07, 104, spread=.004) for at, l, notes in voicings(chords, 69, 86, 3) for q in (1, 3)]; [strum(guitar, notes, at + q, .3, 78 if q % 1 == 0 else 60, down=q % 1 == 0, spread=.01) for at, l, notes in voicings(chords, 55, 74, 4) for q in (1, 1.5, 3, 3.5)]
    rolls = (((0, 2, 5, 1, 2, 5, 1, 2), (1, 2, 5, 0, 2, 5, 1, 5)), ((2, 1, 5, 2, 0, 5, 2, 1), (0, 1, 2, 5, 1, 2, 5, 2)))
    def roll(chords, vel=88, seed=0): [backup.play(at + k / 4, 76 if j == 5 and 4 in c.tones else c.up(j if j < 5 else 4, 57), .3, vel + (14 if k % 8 in (0, 3, 6) else 0)) for i, (at, l, c) in enumerate(chords) for k in range(int(l * 4)) for j in (rolls[(i + seed) % 2][k // 8 % 2][k % 8],)]
    def band(chords, walk=True): low(chords, walk); chop(chords)
    solo = tune('''A4:.25 C#5:.25 E5:.25 A5:.25 C#5:.25 E5:.25 A5:.25 E5:.25 C#6:.25 A5:.25 E5:.25 C#5:.25 E5:.25 A5:.25 C#6:.25 E6:.25 | A5:.25 E5:.25 C#5:.25 E5:.25 F#5:.25 E5:.25 C#5:.25 B4:.25 A4:.25 C#5:.25 E5:.25 C#5:.25 A4:.5 E5:.5 | F#5:.25 A5:.25 D6:.25 F#5:.25 A5:.25 D6:.25 F#5:.25 A5:.25 F#6:.25 D6:.25 A5:.25 F#5:.25 A5:.25 D6:.25 F#6:.25 A6:.25 | E6:.25 C#6:.25 A5:.25 E5:.25 G5:.25 G#5:.25 A5:.25 C#6:.25 E6:.5 C#6:.5 A5:1 |
      E5:.25 A5:.25 C#6:.25 E6:.25 A5:.25 C#6:.25 E6:.25 C#6:.25 A6:.25 E6:.25 C#6:.25 A5:.25 C#6:.25 E6:.25 A6:.25 E6:.25 | F#6:.25 C#6:.25 A5:.25 F#5:.25 A5:.25 C#6:.25 F#6:.25 C#6:.25 E6:.25 C#6:.25 A5:.25 F#5:.25 A5:.5 F#5:.5 | G#5:.25 B5:.25 E6:.25 G#5:.25 B5:.25 E6:.25 G#6:.25 E6:.25 B5:.25 G#5:.25 E5:.25 G#5:.25 B5:.25 D6:.25 E6:.25 G#6:.25 | A6:.25 E6:.25 C#6:.25 A5:.25 G5:.25 G#5:.25 A5:.5 A5:1 -:1''')
    s.move(0, 'Opening'); roll(progression('A|A|E|A'), 96); s.at += 8; low(progression('E|A')); s.at -= 8; s.move(4)
    s.move(0, 'Banjo'); band(verse); banjo.line(solo, 108); s.move(8); s.move(0, 'Fiddle'); band(verse); roll(verse, 72); fiddle.line(a, 102); s.move(8)
    s.move(0, 'Chorus'); band(chorus); roll(chorus, 74, 1); fiddle.line(b, 106); second.line(under(b, scale, chorus), 96); s.move(8)
    s.move(0, 'Guitar'); low(verse); [strum(mandolin, notes, at + q, .07, 104, spread=.004) for at, l, notes in voicings(verse, 69, 86, 3) for q in (1, 3)]; guitar.line(tune('''A4:.5 C#5:.25 E5:.25 A5:.5 E5:.5 F#5:.25 E5:.25 C#5:.5 A4:1 | C#5:.25 D5:.25 E5:.25 F#5:.25 A5:.5 F#5:.5 E5:.25 C#5:.25 B4:.5 A4:1 | D5:.5 F#5:.25 A5:.25 D6:.5 A5:.5 B5:.25 A5:.25 F#5:.5 D5:1 | E5:.25 C#5:.25 A4:.25 C#5:.25 E5:.5 G5:.25 G#5:.25 A5:1 E5:1 |
      A5:.25 B5:.25 C#6:.5 A5:.5 E5:.5 A5:.25 F#5:.25 E5:.5 C#5:1 | F#5:.25 A5:.25 C#6:.5 A5:.5 F#5:.5 E5:.25 C#5:.25 A4:.5 F#4:1 | E4:.25 G#4:.25 B4:.25 D5:.25 E5:.5 G#5:.5 B5:.25 G#5:.25 E5:.5 D5:.5 B4:.5 | A4:.25 B4:.25 C#5:.25 E5:.25 F#5:.25 G#5:.25 A5:1.5 -:1'''), 112); s.move(8)
    s.move(0, 'Chorus'); band(chorus); roll(chorus, 78, 1); fiddle.line(b, 108); second.line(under(b, scale, chorus), 98); s.move(8); s.move(0, 'Banjo'); band(verse); banjo.line(solo, 112); s.move(8)
    s.move(0, 'Fiddle'); band(verse); roll(verse, 72); fiddle.line(tune('''E5+A5:.5 E5+A5:.25 E5+A5:.25 C#6:.25 B5:.25 A5:.25 F#5:.25 E5:.5 A5:.5 C#6:1 | E6:.25 C#6:.25 A5:.25 C#6:.25 E6:.25 F#6:.25 E6:.25 C#6:.25 B5:.5 A5:.5 E5:1 | A5+D6:.5 A5+D6:.25 A5+D6:.25 F#6:.25 E6:.25 D6:.25 B5:.25 A5:.5 D6:.5 F#6:1 | E6:.25 F#6:.25 E6:.25 C#6:.25 A5:.25 B5:.25 C#6:.25 E6:.25 ~C#6:.5 A5:.5 E5:1 |
      A6:.5 E6:.25 A6:.25 E6:.25 C#6:.25 A5:.25 C#6:.25 E6:.5 A6:.5 E6:1 | F#6:.25 E6:.25 C#6:.25 A5:.25 F#5:.25 A5:.25 C#6:.25 E6:.25 F#6=:2 | E6:.25 D6:.25 B5:.25 G#5:.25 E5:.25 G#5:.25 B5:.25 D6:.25 E6:.5 G#6:.5 B6:1 | A6:.25 E6:.25 C#6:.25 A5:.25 E5+A5:1 -:2'''), 108); s.move(8)
    s.move(0, 'Quiet'); low(verse, False); guitar.line(a, 88, up=-12); s.move(8); s.move(0, 'Chorus'); band(chorus); roll(chorus, 82, 1); fiddle.line(b, 110); second.line(under(b, scale, chorus), 100); s.move(8)
    s.move(0, 'All together'); band(verse); banjo.line(solo, 106); fiddle.line(a, 104); second.line(under(a, scale, verse), 86); s.move(8); band(chorus); roll(chorus, 86, 1); fiddle.line(b, 112); second.line(under(b, scale, chorus), 104); s.move(8); band(verse); banjo.line(solo, 110); fiddle.line(a, 110); second.line(under(a, scale, verse), 94); s.move(8)
    s.move(0, 'Ending'); band(progression('E|A')); roll(progression('E'), 100); fiddle.line(tune('G#6:.25 E6:.25 B5:.25 G#5:.25 B5:.25 D6:.25 E6:.25 G#6:.25 B6:.5 G#6:.5 E6:1 | A6:1 -:3'), 110); banjo.line(tune('-:5 E5:.25 F#5:.25 G5:.25 G#5:.25 A5:.5 C#6:.5 A5:.5'), 110); s.move(2)
    s.at -= .5; [p.play(q, n, .3 if q == 0 else 1.5, 110) for q, d in ((0, 7), (.5, 0)) for p, n in ((bass, 33 + d), (banjo, 69 + d), (fiddle, 81 + d))]; strum(guitar, (57, 61, 64, 69), .5, 1.5, 100); strum(mandolin, (69, 73, 76), .5, .8, 100); s.move(.7)
    return s

# ---- Lo-fi ----
def after_hours_oil():
    s = Song('After Hours Oil', 80, swing=.6, seed=68, room='plate')
    kit = s.part(8, drums=True, level=1.16, reverb=.08, squash=5, high=6500, drive=1.5); dust = s.part(0, drums=True, level=.26, reverb=.05, high=5000); bass = s.part(35, level=1.34, reverb=.01, squash=5, high=1200)
    keys = s.part(4, level=.98, reverb=.2, high=3800, tilt=1, drive=1.4); vibes, horn = s.part(11, lead=True, level=.78, reverb=.34, echo=.24, pan=.25, high=6000), s.part(59, lead=True, level=.8, reverb=.34, echo=.24, tilt=1, pan=-.15); guitar = s.part(26, lead=True, level=.92, reverb=.24, echo=.1, tilt=1, high=4500, pan=.1); pad = s.part(synth=analog(detune=(-13, -5, 6, 12), cut=800, open=500, sweep=1.5, attack=.8, keep=1, release=1., spread=1.), level=.4, reverb=.3, low=160)
    loop, turn, scale = progression('Ebmaj9|Cm9|Fm9|Bb13'), progression('Abmaj9|Gm7|Cm9|Cm9|Fm9|Gm7|Abmaj9|Bb13'), major(3); two = repeat(loop, 2)
    a = tune('''-:1 G5:.5 Bb5:.5 D6:1 Bb5:1 | G5:.5 F5:.5 Eb5=:2 -:1 | -:1 Ab5:.5 C6:.5 Eb6:1 C6:1 | D6:.5 C6:.5 Bb5=:2 -:1 | -:1 G5:.5 Bb5:.5 D6:1 F6:1 | Eb6:.5 D6:.5 Bb5:.5 G5:.5 Eb5=:2 | Ab5:.5 G5:.5 F5:1 C5:.5 Eb5:.5 Ab5:1 | G5:.5 F5:.5 D5=:2 -:1''')
    b = tune('''Eb6:1.5 C6:.5 Bb5:1 G5:1 | F5:.5 G5:.5 Bb5=:2 D6:1 | Eb6:1.5 D6:.5 Bb5:1 G5:1 | -:1 D5:.5 Eb5:.5 G5=:2 | C6:1.5 Ab5:.5 G5:1 Eb5:1 | D5:.5 F5:.5 Bb5=:2 F5:1 | G5:1 Bb5:.5 C6:.5 Eb6:1 C6:1 | D6=:3 -:1''')
    def low(chords): [bass.play(at + q, r + n, d, 98) for i, (at, l, c) in enumerate(chords) for r in (c.low(31) if c.low(31) < 40 else c.low(28),) for q, n, d in (((0, 0, 1.3), (1.5, 7, .4), (2.5, 12, .4), (3, 7, .8)) if i % 2 == 0 else ((0, 0, 1.3), (1.75, 0, .3), (2.5, 7, .4), (3.5, c.third, .4)))]
    def comp(chords, vel=80):
        for i, (at, l, notes) in enumerate(voicings(chords, 55, 74, 4, True)):
            for q, d, v in (((0, 1.4, 1), (2.5, 1.2, .85)) if i % 2 == 0 else ((0, 1.4, 1), (1.75, .5, .7), (2.75, 1.1, .9))): strum(keys, notes, at + q, d, vel * v, spread=.02)
    def beat(bars, fill=True, hats=True): s.drum(kit, bars, dict(k='X..x...x..x.....', s='....X.......X..o', h='x.xxx.xox.xxx.xo' if hats else '................'), skip=(bars - 1,) if fill else ()); fill and s.drum(kit, 1, dict(k='X..x...x........', s='....X.....o.X.xo', h='x.xxx.xx........'), at=(bars - 1) * 4); s.drum(dust, bars, dict(x='o,o,o,,oo,o,o,,o', p='......,.........'))
    def band(chords, bars=8, **k): low(chords); comp(chords); beat(bars, **k)
    s.move(0, 'Opening'); comp(loop, 76); hold(pad, loop, 55, 74, 76, 4); s.drum(dust, 4, dict(x='o,o,o,,oo,o,o,,o')); vibes.line(tune('-:2 D6:.5 Bb5:.5 G5:1 | -:4 | -:2 Eb6:.5 C6:.5 Ab5:1 | -:4'), 82); s.move(4)
    s.move(0, 'Vibraphone'); band(two); vibes.line(a, 92); s.move(8); s.move(0, 'Trumpet'); band(two); horn.line(a, 90); hold(pad, two, 55, 74, 66, 4); s.move(8)
    s.move(0, 'Turn'); band(turn); guitar.line(b, 96); hold(pad, turn, 55, 74, 74, 4); s.move(8)
    s.move(0, 'Guitar'); band(two); guitar.line(tune('''Bb5:.25 D6:.25 G6:.5 F6:.5 D6:.5 Bb5:1 G5:1 | Eb5:.5 G5:.5 Bb5:.25 C6:.25 D6:.5 Bb5=:2 | Ab5:.25 C6:.25 Eb6:.5 G6:.5 Eb6:.5 C6:1 Ab5:1 | D6:.5 C6:.5 G5:.5 F5:.5 D5=:2 | G5:.5 Bb5:.25 D6:.25 F6:1 D6:.5 Bb5:.5 G5:1 | Bb5:.5 G5:.5 Eb5:.5 D5:.5 G5=:2 | C6:.25 Eb6:.25 Ab6:.5 G6:.5 Eb6:.5 C6:.5 Ab5:.5 F5:1 | D5:.5 F5:.5 G5:.5 C6:.5 Bb5=:2'''), 100); s.move(8)
    s.move(0, 'Half asleep'); comp(two, 74); low(two); hold(pad, two, 55, 74, 84, 4); beat(8, hats=False, fill=False); horn.line([x for x in a if x[0] >= 16], 78, at=0); s.move(8)
    s.move(0, 'Turn'); band(turn); horn.line(b, 94); vibes.line(under(b, scale, turn), 76); hold(pad, turn, 55, 74, 78, 4); s.move(8)
    s.move(0, 'Last time'); band(two); vibes.line(a, 96); guitar.line(under(a, scale, two), 78); s.move(8)
    s.move(0, 'Ending'); comp(loop, 72); hold(pad, loop, 55, 74, 78, 4); low(loop); s.drum(dust, 4, dict(x='o,o,o,,oo,o,o,,o')); horn.line(tune('-:1 G5:.5 Bb5:.5 D6=:2 | -:4 | -:1 Ab5:.5 C6:.5 Eb6=:2 | -:4'), 76); s.move(4); strum(keys, (55, 58, 62, 65, 70), 0, 4, 74, spread=.07); bass.play(0, 39, 4, 84); vibes.play(1, 86, 2, 70); vibes.play(1.5, 91, 2, 64); s.move(1.4)
    return s

# ---- Tango ----
def last_tango():
    s = Song('Last Tango on Lane Six', 118, seed=69, room='hall')
    squeeze, second = s.part(23, lead=True, level=1., reverb=.22, tilt=1, pan=-.12, squash=3), s.part(23, level=.62, reverb=.22, pan=-.4); violin = s.part(40, lead=True, level=.9, reverb=.3, echo=.06, tilt=1, pan=.2, squash=3); piano = s.part(0, level=.94, reverb=.18, pan=.25); bass = s.part(32, level=1.24, reverb=.06, squash=4, high=2600); strings = s.part(48, level=.56, reverb=.36, width=1.4, low=190); pluck = s.part(45, level=.5, reverb=.26, pan=.4); knock = s.part(48, drums=True, level=.3, reverb=.3)
    verse, chorus, scale = progression('Gm|Gm|D7|D7|D7|D7|Gm|Gm'), progression('Bb|F7|F7|Bb|Eb|Cm|Gm|D7'), major(10)
    a = tune('''D5':.5 G5':.5 Bb5':.5 A5':.5 G5:1 -:1 | Bb5':.5 A5':.5 G5':.5 F#5':.5 G5=:2 | C6:1.5 Bb5:.5 A5:1 F#5:1 | D5:.5 Eb5:.5 D5=:2 -:1 | D5':.5 F#5':.5 A5':.5 C6':.5 Eb6:1 -:1 | D6':.5 C6':.5 A5':.5 F#5':.5 D5=:2 | A5:1 Bb5:.5 A5:.5 G5:1 D5:1 | G5=:3 -:1''')
    b = tune('''D6=:3 Bb5:1 | C6:1 A5:1 F5=:2 | Eb6=:3 C6:1 | D6:1 Bb5:1 F5=:2 | G6=:2.5 F6:.5 Eb6:1 | D6:.5 C6:.5 G5=:3 | Bb5:1.5 A5:.5 G5:1 D5:1 | F#5:1 A5:1 D6:1 C6:1''')
    def march(chords, vel=92, sync=False):
        for i, (at, l, c) in enumerate(chords):
            r = c.low(31) if c.low(31) < 42 else c.low(28); notes = voicings([(0, 4, c)], 55, 72, 3)[0][2]; f = r + 7 if r < 36 else r - 5
            hits = ((0, 1.1), (1.5, 1), (3, .9)) if sync or i % 4 == 3 else ((0, 1), (1, .82), (2, .95), (3, .82))
            for q, v in hits: [piano.play(at + q, n, .28, vel * v) for n in notes]; piano.play(at + q, r + 12, .28, vel * v); bass.play(at + q, r if q < 2 or q == 3 and sync else f, .55, 108 * v); knock.play(at + q, 36, .1, 70 * v)
    def slides(chords): [pluck.play(at + q, c.up(k, 60), .3, 92) for i, (at, l, c) in enumerate(chords) if i % 2 for q, k in ((2, 3), (2.5, 2), (3, 1), (3.5, 0))]
    def run(at, up, to): [piano.play(at + k / 4, n, .22, 92 + k * 2) for k, n in enumerate(up)]; piano.play(at + len(up) / 4, to, .5, 108)
    s.move(0, 'Opening'); [(piano.play(q, n, .3, 104), None) for q in (0, 1.5, 3) for n in (43, 55, 58, 62)]; [bass.play(q, 31, .6, 108) for q in (0, 1.5, 3)]; squeeze.line(tune('-:4 | D5:.5 Eb5:.5 E5:.5 F5:.5 F#5:1 A5:1 | -:4 | C6:.5 Bb5:.5 A5:.5 G5:.5 F#5:1 D5:1'), 96); [(piano.play(8 + q, n, .3, 100), None) for q in (0, 1.5, 3) for n in (50, 54, 60, 62)]; [bass.play(8 + q, 38, .6, 104) for q in (0, 1.5, 3)]; s.move(4)
    s.move(0, 'Bandoneon'); march(verse); squeeze.line(a, 100); s.move(8); march(verse); squeeze.line(a, 104); second.line(under(a, scale | {6}, verse), 92); slides(verse); run(28, (62, 65, 67, 70), 74); s.move(8)
    s.move(0, 'Violin'); march(chorus, 84); violin.line(b, 104); hold(strings, chorus, 58, 77, 76, 4); s.move(8); s.move(0, 'Bandoneon'); march(verse, 96, sync=True); squeeze.line(a, 106); violin.line([(q, n + 12, l, m) for q, n, l, m in a if l >= 2 and n < 84], 84); s.move(8)
    s.move(0, 'Slowly'); hold(strings, chorus, 58, 77, 84, 4); [bass.play(at, c.low(31) if c.low(31) < 42 else c.low(28), 2.5, 92) for at, l, c in chorus]; [piano.play(at + q, c.up(k, 55), .9, 78) for at, l, c in chorus for q, k in ((0, 0), (.5, 1), (1, 2), (1.5, 3), (2, 4), (2.5, 3), (3, 2), (3.5, 1))]; squeeze.line(b, 98, up=-12); s.move(8)
    s.move(0, 'Piano'); march(verse, 80); [piano.play(q, n, l * .9, 108) for q, n, l, m in tune('''G5:.25 A5:.25 Bb5:.25 D6:.25 G6:.5 F#6:.5 G6:1 D6:1 | Bb5:.5 D6:.5 G6:.25 F6:.25 Eb6:.25 D6:.25 Bb5=:2 | A5:.25 C6:.25 Eb6:.25 F#6:.25 A6:1 F#6:.5 Eb6:.5 C6:1 | D6:.5 C6:.5 A5:.5 F#5:.5 D5=:2 | F#5:.25 A5:.25 C6:.25 D6:.25 F#6:1 Eb6:.5 D6:.5 C6:1 | A5:.5 C6:.5 D6:.5 F#6:.5 A6=:2 | Bb6:.5 A6:.5 G6:.5 D6:.5 Bb5:.5 A5:.5 G5:1 | D5:.25 G5:.25 Bb5:.25 D6:.25 G6=:3''')]; hold(strings, verse, 58, 77, 66, 4); s.move(8)
    s.move(0, 'Violin'); march(chorus, 92); violin.line(b, 108); second.line(under(b, scale, chorus), 94, up=-12); hold(strings, chorus, 58, 77, 82, 4); slides(chorus); s.move(8)
    s.move(0, 'Dance'); march(verse, 100, sync=True); squeeze.line(a, 108); violin.line(under(a, scale | {6}, verse), 96); s.move(8); march(verse, 100); violin.line(tune('''~D6=:2 Bb5:.5 A5:.5 G5:1 | ~G6=:2 F#6:.5 G6:.5 D6:1 | ~Eb6=:2 D6:.5 C6:.5 A5:1 | F#5:.5 A5:.5 ~D6=:3 | ~F#6=:2 Eb6:.5 D6:.5 C6:1 | A5:.5 C6:.5 ~Eb6=:3 | ~D6:1 C6:.5 Bb5:.5 A5:.5 G5:.5 F#5:1 | ~G5=:3 -:1'''), 106); second.line(a, 88); s.move(8)
    s.move(0, 'Violin'); march(chorus, 98); violin.line(b, 112); squeeze.line(under(b, scale, chorus), 102); hold(strings, chorus, 58, 77, 92, 4); slides(chorus); s.move(8); s.move(0, 'Last dance'); march(verse, 104, sync=True); squeeze.line(a, 112); second.line(under(a, scale | {6}, verse), 102); violin.line([(q, n + 12, l, m) for q, n, l, m in a if n < 84], 94); hold(strings, verse, 58, 77, 84, 4); s.move(8)
    s.move(0, 'Ending'); march(progression('Cm|Gm|D7'), 104); squeeze.line(tune('G5:.5 Eb5:.5 C6:.5 G5:.5 Eb6:1 C6:1 | D6:.5 Bb5:.5 G5:.5 Bb5:.5 D6=:2 | C6:.5 A5:.5 F#5:.5 A5:.5 C6:1 F#5:1'), 110); violin.line(tune('Eb6=:4 | D6=:4 | C6=:3 A5:1'), 104); s.move(3)
    [p.play(q, n + d, .3 if q else .5, 112 if q == 0 else 84) for q, d in ((0, 7), (1, 0)) for p, n in ((bass, 31), (piano, 55), (squeeze, 67), (violin, 79))]; [piano.play(0, n, .4, 108) for n in (50, 57, 60, 66)]; [piano.play(1, n, .4, 84) for n in (43, 58, 62)]; s.move(1)
    return s

# ---- Southern soul ----
def walk_me_to_my_lane():
    s = Song('Walk Me to My Lane', 74, seed=70, room='plate')
    kit = s.part(8, drums=True, level=1.06, reverb=.12, squash=3); bass = s.part(33, level=1.3, reverb=.01, squash=5, high=1800); organ = s.part(16, bank=8, level=.66, reverb=.2, pan=-.3, width=1.4, drive=1.2); guitar = s.part(27, level=.72, reverb=.18, pan=.4, low=180); piano = s.part(0, level=.6, reverb=.18, pan=.15)
    tenor = s.part(66, lead=True, level=1., reverb=.28, echo=.08, tilt=1, squash=3); alto = s.part(65, lead=True, level=.86, reverb=.28, tilt=1, pan=.15, squash=3); brass = s.part(61, level=.62, reverb=.22, low=170, pan=.1); oohs = s.part(53, level=.6, reverb=.34, width=1.5); strings = s.part(48, level=.5, reverb=.36, width=1.4, low=200)
    verse, chorus, bridge, scale = progression('Bb|Dm7|Eb|F|Bb|Dm7|Eb F|Bb'), progression('Eb|F|Dm7|Gm7|Eb|F|Bb|Bb7'), progression('Gm7|Dm7|Eb|Bb|Gm7|C7|F|F7'), major(10)
    a = tune('''~D5:1 F5:.5 Bb5:1 A5:.5 F5:1 | ~A5:1 F5:.5 D5:.5 C5:1 -:1 | -:.5 Bb4:.5 Eb5:.5 G5:.5 ~Bb5:1 G5:1 | ~A5:.75 G5:.25 F5=:2 -:1 | ~D5:1 F5:.5 Bb5:1 C6:.5 D6:1 | ~C6:.5 A5:.5 F5:1 D5:1 -:1 | G5:.5 Bb5:.5 G5:.5 Eb5:.5 F5:.5 A5:.5 C6:1 | ~Bb5=:3 -:1''')
    b = tune('''~G6:1.5 Eb6:.5 Bb5:1 G5:1 | ~A5:.5 C6:.5 F6=:2 C6:1 | ~D6:1 C6:.5 A5:.5 F5:1 A5:1 | ~Bb5:.5 D6:.5 G5=:2 -:1 | ~Eb6:1.5 Bb5:.5 G5:1 Bb5:1 | C6:.5 D6:.5 F6:1 Eb6:.5 C6:.5 A5:1 | ~Bb5=:3 D6:1 | ~D6:.5 Bb5:.5 Ab5=:2 -:1''')
    def low(chords): [bass.play(at + q, r + n, d, 100) for at, l, c in chords for r in (c.low(31) if c.low(31) < 42 else c.low(28),) for q, n, d in ((0, 0, 1.3), (1.5, 0, .4), (2, 7 if r < 38 else -5, .9), (3, c.third if r < 38 else -5, .4), (3.5, 2, .4)) if q < l and not (l < 3 and q > 1.6)]
    def licks(chords, vel=78):
        for i, (at, l, notes) in enumerate(voicings(chords, 58, 76, 3)):
            strum(guitar, notes, at + 1, .3, vel, spread=.008); l > 2 and strum(guitar, notes, at + 3, .3, vel, spread=.008)
            if l > 2: [guitar.play(at + q, n, .4, vel - 6) for q, n in ((2, notes[0]), (2.25, notes[1]), (2.5, notes[2]))]
    def trips(chords, vel=70): [piano.play(at + q / 2, n, .4, vel + (8 if q % 2 == 0 else 0)) for at, l, notes in voicings(chords, 58, 77, 3) for q in range(int(l * 2)) for n in notes]
    def beat(bars, big=False): s.drum(kit, bars, {'k': 'X.....xxX.x.....' if big else 'X.....x.X.x.....', 's' if big else 'r': '....X.......X...', ('d' if big else 'h'): 'x.x.x.x.x.x.x.x.'}, skip=(bars - 1,)); s.drum(kit, 1, dict(k='X.....x.X.......', s='....X.....xxXxXX', h='x.x.x.x.x.......'), at=(bars - 1) * 4); s.drum(kit, 1, dict(c='x...............'), vel=.8)
    def band(chords, bars=8, big=False, vel=1.): low(chords); licks(chords, 78 * vel); hold(organ, chords, 56, 75, 72 * vel, 4); beat(bars, big)
    def swell(chords): [(brass.play(at + 2.5, n, .3, 96), brass.play(at + 3, n, .9, 100)) for i, (at, l, notes) in enumerate(voicings(chords, 58, 76, 3)) if i % 2 and l > 2 for n in notes]
    s.move(0, 'Opening'); band(progression('Eb|F|Bb|F'), 4, vel=.9); alto.line(tune('-:1 G5:.5 Bb5:.5 ~Eb6:1 D6:.5 Bb5:.5 | C6:.5 A5:.5 F5=:2 -:1 | -:1 D5:.5 F5:.5 ~Bb5=:2 | ~A5:.5 G5:.5 F5=:2 -:1'), 88); s.move(4)
    s.move(0, 'Verse'); band(verse, vel=.94); tenor.line(a, 94); s.move(8); band(verse); trips(verse); tenor.line(a, 100); hold(oohs, verse, 58, 76, 72, 3); swell(verse); s.move(8)
    s.move(0, 'Chorus'); band(chorus, big=True); trips(chorus, 76); tenor.line(b, 108); hold(oohs, chorus, 58, 76, 82, 3); hold(strings, chorus, 60, 79, 78, 4); swell(chorus); s.move(8)
    s.move(0, 'Bridge'); band(bridge); alto.line(tune('''~D6:1.5 Bb5:.5 G5:1 Bb5:1 | ~C6:.5 A5:.5 F5=:2 -:1 | ~G5:1 Bb5:.5 G5:.5 Eb5:1 G5:1 | ~F5:.5 D5:.5 Bb4=:2 -:1 | ~D6:1.5 F6:.5 D6:1 Bb5:1 | ~E6:1 C6:.5 Bb5:.5 G5=:2 | A5:.5 C6:.5 F6:1 C6:.5 A5:.5 F5:1 | ~Eb6=:3 -:1'''), 102); hold(strings, bridge, 60, 79, 76, 4); s.move(8)
    s.move(0, 'Verse'); band(verse); trips(verse, 72); alto.line(a, 98); tenor.line(under(a, scale, verse), 88); swell(verse); s.move(8)
    s.move(0, 'Last chorus'); band(chorus, big=True); trips(chorus, 80); tenor.line(b, 112); alto.line(under(b, scale, chorus), 98); hold(oohs, chorus, 58, 76, 88, 3); hold(strings, chorus, 60, 79, 86, 4); swell(chorus); s.move(8)
    s.move(0, 'Ending'); band(progression('Eb|F|Bb Eb|Bb'), 4, vel=.95); tenor.line(tune('~Eb6:1.5 Bb5:.5 G5:1 Bb5:1 | C6:.5 D6:.5 F6:1 C6:.5 A5:.5 F5:1 | ~D6:1 Bb5:1 ~G5:1 Bb5:1 | ~Bb5=:4'), 98); hold(strings, progression('Eb|F|Bb Eb|Bb'), 60, 79, 72, 4); s.move(4)
    bass.play(0, 34, 4, 90); strum(guitar, (58, 62, 65, 70), 0, 4, 78, spread=.04); [p.play(0, n, 4, 78) for p in (organ, strings, oohs) for n in (58, 62, 65, 70)]; kit.play(0, 49, .2, 66); kit.play(0, 36, .2, 88); s.move(1.4)
    return s

order = ['cha_cha_strike', 'electric_approach', 'fast_lane', 'lagos_lanes', 'gutter_punk', 'rental_shoes', 'blue_lane_breakdown', 'after_hours_oil', 'last_tango', 'walk_me_to_my_lane']
