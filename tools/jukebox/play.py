"""Record the jukebox songs into songs/: python3 tools/jukebox/play.py [name ...]
Needs FluidSynth, the MuseScore General soundfont (Debian: musescore-general-soundfont),
numpy, scipy and ffmpeg."""
import sys, time
from concurrent.futures import ProcessPoolExecutor, ThreadPoolExecutor
from pathlib import Path
import band
from book import order, write
out = Path(__file__).resolve().parents[2] / 'songs'
def record(name):
    begin = time.time(); song = write(name)
    with ThreadPoolExecutor(3) as pool: x, levels = band.mix(song, pool.map)
    band.save(x, out / (name.replace('_', '-') + '.mp3'), title=song.name, artist='The Intergalactic House Band')
    report = [f"{song.name}: {x.shape[1] / band.rate:.0f} s, {band.loudness(x):.1f} LUFS, peak {abs(x).max():.2f}, bpm {song.bpm}, took {time.time() - begin:.0f} s"]
    report.append('  parts ' + ', '.join(f"{'kit' if p.drums else p.program if not p.synth else 'synth'}:{len(p.notes)}@{l:.0f}" for p, l in levels))
    report.append('  sections ' + ', '.join(f"{n} {int(t // 60)}:{int(t % 60):02d}" for t, n in song.marks))
    return '\n'.join(report)
if __name__ == '__main__':
    out.mkdir(exist_ok=True); names = [n.replace('-', '_') for n in sys.argv[1:]] or order
    with ProcessPoolExecutor(2) as pool:
        for report in pool.map(record, names): print(report, flush=True)
