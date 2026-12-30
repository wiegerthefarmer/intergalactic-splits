from pathlib import Path
import base64, hashlib, subprocess
# The page asks for its sounds with this mark, so a changed sound is fetched again.
sounds=hashlib.sha256()
for p in sorted(Path('game/audio').rglob('*.*')):sounds.update(p.as_posix().encode()+p.read_bytes())
bundle=subprocess.check_output(['node_modules/.bin/esbuild','game/game.js','--bundle','--minify','--loader:.css=text','--loader:.html=text',f'--define:SOUNDS="{sounds.hexdigest()[:8]}"'], text=True)
# What shows while the game itself is still downloading.
doors=subprocess.check_output(['node_modules/.bin/esbuild','game/doors.js','--bundle','--minify',f'--define:CODE_SIZE={len(bundle)}'], text=True)
# The finish of the menus goes after the other styles. Bricks and bolts are used in a few places.
neon=Path('game/neon.css').read_text()
for name in ['BRICKS','BOLTS']:neon=neon.replace(name,Path(f'game/{name.lower()}.txt').read_text().strip())
s=Path('game/template.html').read_text().replace('</style>',neon+'</style>',1).replace('DOORSJS',doors).replace('GAMEJS',bundle)
for font,key in [('barlow-condensed','800-italic'),('barlow','700-normal'),('barlow-condensed','600-normal'),('yellowtail','400-normal')]:
 p=Path(f'node_modules/@fontsource/{font}/files/{font}-latin-{key}.woff2')
 s=s.replace(key+'FONT',base64.b64encode(p.read_bytes()).decode())
license_text=Path('node_modules/@fontsource/barlow/LICENSE').read_text()
license_text+='\nYellowtail\n'+Path('node_modules/@fontsource/yellowtail/LICENSE').read_text()
license_text+='\n'+Path('node_modules/cannon-es/LICENSE').read_text()
license_text+='\n'+Path('node_modules/three/LICENSE').read_text()
license_text+='\njsQR (Apache-2.0)\n'+Path('node_modules/jsqr/LICENSE').read_text()
license_text+='\nqrcode-generator: MIT License, Copyright (c) 2009 Kazuhiko Arase'
license_text+='\nMuseScore General soundfont, played in the jukebox songs\n'+Path('songs/SOUNDFONT.txt').read_text()
license_text+='\nSVOX Pico: Apache License 2.0, https://www.apache.org/licenses/LICENSE-2.0, Copyright (C) 2008-2009 SVOX AG'
license_text+='\nThe neon words use the Hershey Fonts, originally created by Dr. A. V. Hershey while working at the U. S. National Bureau of Standards. The format of the font data was originally created by James Hurt, Cognition, Inc., 900 Technology Park Drive, Billerica, MA 01821 (mit-eddie!ci-dandelion!hurt)'
build=hashlib.sha256(s.encode()).hexdigest()[:16]
Path('version.txt').write_text(build+'\n')
Path('index.html').write_text(s.replace('GAME_BUILD_ID',build)+'\n<!-- Barlow and Barlow Condensed\n'+license_text+'\n-->')
