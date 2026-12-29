"""Write the steps of the dance machine, taken from the tunes: python3 tools/jukebox/steps.py
Each step is the time since the last one in hundredths of a second, times eight,
plus four when it is on the beat, plus the arrow (left, down, up, right), in base 36."""
from pathlib import Path
from book import order, write
def base36(n):
    out = ''
    while True:
        out = '0123456789abcdefghijklmnopqrstuvwxyz'[n % 36] + out; n //= 36
        if not n: return out
def steps(name):
    s = write(name); three = name in ('last_frame', 'gutterball_blues'); grid = 3 if three else 2
    # A dance is about a minute and a half and ends where a part of the song does.
    end = next(t for t, _ in s.marks if t > 80); top = {}
    for p in s.parts:
        if not p.lead: continue
        seen = -9, 0
        for at, note, long, vel, mark in sorted(p.notes, key=lambda n: n[0]):
            # Fast picking on one note is one step.
            if note == seen[1] and at - seen[0] < .3: seen = at, note; continue
            seen = at, note; b = round(at * grid) / grid
            if s.time(b) < end and abs(b - at) < .02: top[b] = max(note, top.get(b, 0))
    # Where nobody plays the tune, step on the beat.
    beat, last = 0, -1
    while s.time(beat) < end:
        near = [b for b in top if beat - 1.6 < b < beat + 2.6]
        if not near and s.time(beat) > 2: top[beat] = 0
        beat += 1
    # Nobody can dance to every note of a banjo roll.
    if len(top) > 290: top = {b: n for b, n in top.items() if b * 2 % 4 != 1}
    out, then, lane, before, fill, held = [], 0, 1, 0, 0, 0
    for b in sorted(top):
        t = round(s.time(b) * 100) + 1; note = top[b]
        if t < 200: continue
        if not note: lane = (0, 3, 1, 2)[fill % 4]; fill += 1
        elif not before: lane = 1
        elif note != before:
            step = 1 if abs(note - before) < 5 else 2; lane = (lane + (step if note > before else -step)) % 4
        else:
            held += 1
            if held % 2 == 0: lane = 3 - lane
        before = note or before
        out.append(base36((t - then) * 8 + (4 if abs(b - round(b)) < .01 else 0) + lane)); then = t
    return out, end
if __name__ == '__main__':
    lines = ['// The steps of the dance machine, written by tools/jukebox/steps.py.', 'export const charts={']
    for name in order:
        out, end = steps(name); print(name, len(out), 'steps in', round(end), 's'); lines.append(" '" + name.replace('_', '-') + "':'" + ' '.join(out) + "',")
    Path(__file__).resolve().parents[2].joinpath('game/steps.js').write_text('\n'.join(lines)[:-1] + '\n}\n')
