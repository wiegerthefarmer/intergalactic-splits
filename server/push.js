// Web push without a library: the message is encrypted for one browser
// (RFC 8291) and signed so its push service knows who sent it (RFC 8292).
const utf8=new TextEncoder()
export const encode=bytes=>btoa(String.fromCharCode(...new Uint8Array(bytes))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')
export const decode=text=>Uint8Array.from(atob(text.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0))
const join=(...parts)=>{
 const all=new Uint8Array(parts.reduce((n,p)=>n+p.length,0));let at=0
 for(const p of parts){all.set(p,at);at+=p.length}
 return all
}
const curve={name:'ECDH',namedCurve:'P-256'},signer={name:'ECDSA',namedCurve:'P-256'}
export async function makeKeys(){
 const pair=await crypto.subtle.generateKey(signer,true,['sign','verify'])
 return {open:encode(await crypto.subtle.exportKey('raw',pair.publicKey)),secret:await crypto.subtle.exportKey('jwk',pair.privateKey)}
}
async function stretch(secret,salt,info,length){
 const key=await crypto.subtle.importKey('raw',secret,'HKDF',false,['deriveBits'])
 return new Uint8Array(await crypto.subtle.deriveBits({name:'HKDF',hash:'SHA-256',salt,info},key,length*8))
}
export async function seal(message,{p256dh,auth}){
 const theirs=decode(p256dh),salt=crypto.getRandomValues(new Uint8Array(16))
 const pair=await crypto.subtle.generateKey(curve,true,['deriveBits'])
 const ours=new Uint8Array(await crypto.subtle.exportKey('raw',pair.publicKey))
 const shared=new Uint8Array(await crypto.subtle.deriveBits({name:'ECDH',public:await crypto.subtle.importKey('raw',theirs,curve,false,[])},pair.privateKey,256))
 const secret=await stretch(shared,decode(auth),join(utf8.encode('WebPush: info\0'),theirs,ours),32)
 const key=await stretch(secret,salt,utf8.encode('Content-Encoding: aes128gcm\0'),16)
 const iv=await stretch(secret,salt,utf8.encode('Content-Encoding: nonce\0'),12)
 const aes=await crypto.subtle.importKey('raw',key,'AES-GCM',false,['encrypt'])
 const body=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},aes,join(utf8.encode(message),new Uint8Array([2]))))
 return join(salt,new Uint8Array([0,0,16,0,ours.length]),ours,body)
}
export async function sign(origin,keys,home){
 const part=value=>encode(utf8.encode(JSON.stringify(value)))
 const claim=part({typ:'JWT',alg:'ES256'})+'.'+part({aud:origin,exp:Math.floor(Date.now()/1000)+12*3600,sub:home})
 const key=await crypto.subtle.importKey('jwk',keys.secret,signer,false,['sign'])
 return 'vapid t='+claim+'.'+encode(await crypto.subtle.sign({name:'ECDSA',hash:'SHA-256'},key,utf8.encode(claim)))+', k='+keys.open
}
// A newer message replaces an undelivered one with the same topic. Apple refuses
// a topic that isn't whole base64, so "game-" and an id won't do: 24 bytes make
// exactly the 32 characters allowed.
export const topic=async tag=>encode((await crypto.subtle.digest('SHA-256',utf8.encode(tag))).slice(0,24))
// Only real push services, so nobody can point the server at another address.
export function pushHost(endpoint,extra){
 try{
   const url=new URL(endpoint)
   return extra&&url.origin===extra||url.protocol==='https:'&&!url.port&&/^(fcm\.googleapis\.com|([\w-]+\.)*push\.services\.mozilla\.com|([\w-]+\.)*push\.apple\.com|([\w-]+\.)*notify\.windows\.com)$/.test(url.hostname)
 }catch{return false}
}
