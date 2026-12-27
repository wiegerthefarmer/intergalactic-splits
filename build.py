from pathlib import Path
import base64
s=Path('game/template.html').read_text().replace('GAMEJS',Path('game/game.js').read_text())
for font,key in [('barlow-condensed','800-italic'),('barlow','700-normal')]:
 p=Path(f'node_modules/@fontsource/{font}/files/{font}-latin-{key}.woff2')
 s=s.replace(key+'FONT',base64.b64encode(p.read_bytes()).decode())
license_text=Path('node_modules/@fontsource/barlow/LICENSE').read_text()
Path('index.html').write_text(s+'\n<!-- Barlow and Barlow Condensed\n'+license_text+'\n-->')
