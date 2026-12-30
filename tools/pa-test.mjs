// Every announcement has a recording, and the words on the sign are the ones that were
// recorded with tools/pa/record.py.
import assert from 'node:assert/strict'
import {existsSync,readFileSync} from 'node:fs'
import {announcements,welcomes} from '../game/pa.js'
const root=new URL('../',import.meta.url),lines=readFileSync(new URL('tools/pa/lines.py',root),'utf8').split('CALLS=')[0]
const recorded=new Map([...lines.matchAll(/^ '(\w+)':(['"])(.*)\2,$/gm)].map(m=>[m[1],m[3].replace(/'/g,'’')]))
assert.equal(new Set(announcements.map(a=>a[0])).size,announcements.length)
let same=0
for(const [file,words] of [...welcomes,...announcements]){
 assert.ok(existsSync(new URL('game/audio/'+file+'.mp3',root)),file)
 assert.ok(words.length>9&&words.length<90&&!words.includes("'"),words)
 const line=recorded.get(file.split('/').at(-1));if(line){assert.equal(words,line);same++}
}
assert.equal(same,recorded.size,'every recorded line is on the list')
console.log('PA checks passed: '+announcements.length+' announcements, '+welcomes.length+' welcomes')
