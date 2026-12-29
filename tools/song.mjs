// Render the intro song into game/audio/original.mp3: node tools/song.mjs
// Needs Playwright with Chromium, and ffmpeg with libmp3lame.
import {createRequire} from 'node:module'
import {execFileSync} from 'node:child_process'
import {readFileSync,writeFileSync} from 'node:fs'
const {chromium}=createRequire(import.meta.url)('playwright')
const browser=await chromium.launch(),page=await browser.newPage()
const source=readFileSync(new URL('song.js',import.meta.url),'utf8').replace('export async','async')
const samples=Buffer.from(await page.evaluate(source+`;renderSong().then(song=>{
 const [a,b]=[0,1].map(c=>song.getChannelData(c)),out=new Float32Array(a.length*2)
 a.forEach((v,i)=>{out[2*i]=v;out[2*i+1]=b[i]})
 const bytes=new Uint8Array(out.buffer);let text=''
 for(let i=0;i<bytes.length;i+=32768)text+=String.fromCharCode(...bytes.subarray(i,i+32768))
 return btoa(text)
})`),'base64')
await browser.close()
// MP3 decoders add a little silence at the ends, so carry the loop past both
// and let the game loop inside.
const frame=8,rate=44100,lead=Math.round(rate*.2)*frame
const around=Buffer.concat([samples.subarray(-lead),samples,samples.subarray(0,lead)])
const mp3=execFileSync('ffmpeg',['-v','error','-f','f32le','-ar',rate,'-ac','2','-i','-','-c:a','libmp3lame','-b:a','96k','-f','mp3','-'],{input:around,maxBuffer:1e8})
writeFileSync(new URL('../game/audio/original.mp3',import.meta.url),mp3)
writeFileSync(new URL('../game/theme.js',import.meta.url),`// The intro song is game/audio/original.mp3, rendered by tools/song.mjs. It loops from\n// \`lead\` for \`length\` seconds.\nexport const lead=.12,length=${samples.length/frame/rate}\n`)
