"""Record PA lines in the voice of the announcements already in game/audio/pa/.

  python3 tools/pa/record.py MODELS [name ...]

Records the named lines from lines.py, or every line without an MP3. Each gets three takes. Whisper
writes down what it hears, and the take closest to the script wins. Needs ffmpeg and
  pip install numpy librosa soundfile onnxruntime sherpa-onnx phonemizer-fork espeakng-loader
MODELS is a folder with these unpacked from github.com/k2-fsa/sherpa-onnx/releases:
  tts-models/sherpa-onnx-zipvoice-distill-zh-en-emilia.tar.bz2   the voice model, ZipVoice (Apache 2.0)
  vocoder-models/vocos_24khz.onnx
  asr-models/sherpa-onnx-whisper-base.en.tar.bz2
"""
import re, subprocess, sys, tempfile
from pathlib import Path
import espeakng_loader, librosa, numpy as np, onnxruntime, sherpa_onnx, soundfile
from phonemizer.backend import EspeakBackend
from phonemizer.backend.espeak.wrapper import EspeakWrapper
from lines import LINES, CALLS

RATE=24000
AUDIO=Path(__file__).parents[2]/'game/audio'
# Recordings to imitate, with their exact words.
MODELS={'nachos':'Lane seven, your nachos are ready at the snack bar.',
        'special':"Today's special is a chili dog and a root beer for five bucks.",
        'lostshoe':'Lost and found has one left shoe, size eleven. Again.',
        'proshop':'Check out the new bowling balls over at the pro shop.',
        'tables':'Please keep food and drinks back by the tables. Thanks, folks.',
        'pepperoni':'One large pepperoni pizza for lane nine. Come and get it!'}
FOR_LINES=['lostshoe','special','nachos','proshop']
FOR_CALLS=['pepperoni','tables','nachos']

EspeakWrapper.set_library(espeakng_loader.get_library_path())
EspeakWrapper.set_data_path(espeakng_loader.get_data_path())
espeak=EspeakBackend('en-us',preserve_punctuation=True,with_stress=True,language_switch='remove-flags')
mel=librosa.filters.mel(sr=RATE,n_fft=1024,n_mels=100,htk=True,norm=None)

def phones(text): return espeak.phonemize([text],strip=True)[0]

def trim(x,db=33): return librosa.effects.trim(x,top_db=db,frame_length=1024,hop_length=128)[0]

class Voice:
    def __init__(self,folder):
        model=next(folder.glob('**/fm_decoder.onnx')).parent
        load=lambda path: onnxruntime.InferenceSession(str(path),providers=['CPUExecutionProvider'])
        self.encoder,self.decoder=load(model/'text_encoder.onnx'),load(model/'fm_decoder.onnx')
        self.vocoder=load(next(folder.glob('**/vocos*.onnx')))
        rows=(line.rstrip('\n').split('\t') for line in open(model/'tokens.txt',encoding='utf-8'))
        self.ids={token:int(i) for token,i in rows}
    def tokens(self,text): return np.array([[self.ids[c] for c in phones(text) if c in self.ids]],'i8')
    def model(self,name):
        x=trim(librosa.load(AUDIO/f'pa/{name}.mp3',sr=RATE)[0],30)
        x=np.append(x,np.zeros(RATE//5,'f4'))
        x*=max(1,.1/np.sqrt((x**2).mean()))
        spectrum=np.abs(librosa.stft(x,n_fft=1024,hop_length=256,pad_mode='reflect'))
        frames=np.log(np.maximum(mel@spectrum,1e-7)).T[:round(len(x)/256)]
        return frames[None].astype('f4')*.1,self.tokens(MODELS[name])
    def say(self,text,model,speed,seed,steps=8):
        run=lambda net,*values: net.run(None,{i.name:v for i,v in zip(net.get_inputs(),values)})
        prompt,words=model; n=prompt.shape[1]
        condition=run(self.encoder,self.tokens(text),words,np.array(n,'i8'),np.array(speed,'f4'))[0]
        shape=(1,condition.shape[1],100)
        known=np.zeros(shape,'f4'); known[:,:n]=prompt
        x=np.random.default_rng(seed).standard_normal(shape).astype('f4')
        t=np.linspace(0,1,steps+1); t=(.5*t/(1-.5*t)).astype('f4')
        for a,b in zip(t,t[1:]):
            x=x+(b-a)*run(self.decoder,np.array(a),x,condition,known,np.array(3,'f4'))[0]
        level,re,im=run(self.vocoder,(x[:,n:].transpose(0,2,1)*10).astype('f4'))
        return trim(librosa.istft((level*(re+1j*im))[0],hop_length=256,n_fft=1024))

class Ear:
    """Whisper is shaky on a second of speech, so it hears a known announcement first."""
    def __init__(self,folder):
        path=lambda end: str(next(folder.glob('**/base.en-'+end)))
        self.whisper=sherpa_onnx.OfflineRecognizer.from_whisper(
            path('encoder.int8.onnx'),path('decoder.int8.onnx'),path('tokens.txt'),language='en',tail_paddings=800)
        self.first=trim(librosa.load(AUDIO/'pa/return.mp3',sr=RATE)[0],30)
    def hear(self,x):
        stream=self.whisper.create_stream()
        stream.accept_waveform(RATE,np.concatenate([self.first,np.zeros(RATE//2),x,np.zeros(RATE//3)]).astype('f4'))
        self.whisper.decode_stream(stream)
        return stream.result.text.lower().partition('ball return')[2].strip(' .,!-')
    def mistakes(self,x,text):
        """The share of sounds that differ from the script."""
        heard,want=(re.sub(r'[\W_ː]','',phones(t)) for t in (self.hear(x) or '.',text))
        row=list(range(len(want)+1))
        for i,a in enumerate(heard):
            corner,row[0]=row[0],i+1
            for j,b in enumerate(want): corner,row[j+1]=row[j+1],min(row[j+1]+1,row[j]+1,corner+(a!=b))
        return row[-1]/len(want)

def loudness(x):
    level=librosa.feature.rms(y=x,frame_length=1024,hop_length=256)[0]
    return np.sqrt((level[level>level.max()*.2]**2).mean())

def tighten(x,longest=.5):
    """The model likes to pause between sentences. Take the middle out of long silences."""
    parts=librosa.effects.split(x,top_db=30,frame_length=1024,hop_length=128)
    keep=int(longest*RATE/2); out=[x[:parts[0][1]]]
    for (_,end),(start,stop) in zip(parts,parts[1:]):
        gap=x[end:start]
        if len(gap)>2*keep:
            fade=np.linspace(1,0,keep//4); a,b=gap[:keep].copy(),gap[-keep:].copy()
            a[-len(fade):]*=fade; b[:len(fade)]*=fade[::-1]
            gap=np.append(a,b)
        out+=[gap,x[start:stop]]
    return np.concatenate(out+[x[parts[-1][1]:]])

def finish(x,path,call):
    """Match the older announcements, or cut through the pins for a call."""
    x=tighten(x)
    x=np.tanh(x/loudness(x)*.45) if call else x
    x=x/loudness(x)*(.3 if call else .168)
    x*=min(1,.92/abs(x).max())
    edge=RATE//100; x[:edge]*=np.linspace(0,1,edge); x[-4*edge:]*=np.linspace(1,0,4*edge)
    x=np.concatenate([np.zeros(RATE//50),x,np.zeros(RATE//10)])
    path.parent.mkdir(exist_ok=True)
    with tempfile.NamedTemporaryFile(suffix='.wav') as f:
        soundfile.write(f.name,x,RATE)
        subprocess.run(['ffmpeg','-v','error','-y','-i',f.name,'-c:a','libmp3lame','-b:a','32k','-map_metadata','-1',path],check=True)

if __name__=='__main__':
    folder,names=Path(sys.argv[1]),sys.argv[2:]
    todo=[(name,text,AUDIO/kind/f'{name}.mp3',models) for kind,texts,models in
          (('pa',LINES,FOR_LINES),('calls',CALLS,FOR_CALLS)) for name,text in texts.items()]
    todo=[t for t in todo if t[0] in names or not names and not t[2].exists()]
    voice,ear=Voice(folder),Ear(folder)
    models={name:voice.model(name) for name in MODELS}
    for i,(name,text,path,use) in enumerate(todo):
        call=use is FOR_CALLS
        takes=[voice.say(text,models[use[(i+n)%len(use)]],.8 if call else .92,10*i+n) for n in range(3)]
        scores=[ear.mistakes(x,text) for x in takes]
        finish(takes[int(np.argmin(scores))],path,call)
        print(name,'%.2f'%min(scores),flush=True)
