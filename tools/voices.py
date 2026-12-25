# Голоса. Синтез — Qwen3-TTS (Apache 2.0), голоса придуманные, ничей живой голос не копируем. Нужны torch, qwen-tts, transformers, soundfile, ffmpeg.
#   node clips.mjs > W/clips.json
#   python3 voices.py refs  W   образцы голосов по описанию (VOICES) → W/a/r_*.wav
#   python3 voices.py poems W   стихи целиком, несколько дублей     → W/a/p_*.wav
#   python3 voices.py chat  W   все реплики голосами образцов       → W/b/*.wav
#   python3 voices.py check W   распознать всё Whisper и сравнить с текстом → W/check.json; плохое повторить: SEED=23 IDS="c14 c60b" python3 voices.py chat W, в сборку пойдёт лучший дубль
#   python3 voices.py pack  W   лучшие дубли → game/assets/voice, время строк → poems.json
#   python3 voices.py mesto W repin   то же для своего места: список реплик даёт mesto_rechi.mjs, голоса ложатся в папку места (vo.mp3, vo.json)
import sys,os,json,re,glob,subprocess,difflib,time
import numpy as np
H=os.path.dirname(os.path.abspath(__file__));G=H+'/../game/assets';MODE,W=sys.argv[1:3];SEED=int(os.environ.get('SEED','11'));SR=24000;ONLY=os.environ.get('IDS','').split()
VD,VB,WH,WS=[os.environ.get(k,v) for k,v in(('VD','Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign'),('VB','Qwen/Qwen3-TTS-12Hz-1.7B-Base'),('WH','openai/whisper-large-v3-turbo'),('WS','openai/whisper-small'))]
VOICES=json.load(open(H+'/voices.json',encoding='utf8'));POEMS=json.load(open(G+'/poems.json',encoding='utf8'))
for d in('a','b'):os.makedirs(f'{W}/{d}',exist_ok=True)
def tts(p):
    import torch;from qwen_tts import Qwen3TTSModel
    torch.set_num_threads(int(os.environ.get("THREADS",os.cpu_count())));torch.manual_seed(SEED);return torch,Qwen3TTSModel.from_pretrained(p,device_map='cpu',dtype=torch.bfloat16,attn_implementation='sdpa')
def put(f,x,sr):
    import soundfile as sf
    sf.write(f+'.tmp',x,sr,format='WAV');os.rename(f+'.tmp',f)
def ptext(d):
    t='\n'.join(l[0] for l in d['l']);return t.replace('звезды','звёзды').replace('плевочки','плево́чки') if d['id']=='poslushayte' else t
def design(J):
    torch,m=tts(VD)
    for k,t,i in J:
        f=f'{W}/a/{k}_{SEED}.wav'
        if os.path.exists(f):continue
        torch.manual_seed(SEED);w,sr=m.generate_voice_design(text=t,language='Russian',instruct=i,max_new_tokens=int(len(t)*2.4)+80);put(f,w[0],sr);print(k,round(len(w[0])/sr,1),flush=True)
def pickref(v):
    f=sorted(glob.glob(f'{W}/a/r_{v}_*.wav'));C=json.load(open(W+'/check.json')) if os.path.exists(W+'/check.json') else {};return max(f,key=lambda q:C.get(os.path.basename(q)[:-4],[0])[0])
def chat(bs=6):
    torch,m=tts(VB);by={}
    for i,v,t in json.load(open(W+'/clips.json')):
        if (i in ONLY if ONLY else not glob.glob(f'{W}/b/{i}_*.wav')):by.setdefault(v,[]).append((i,t))
    for v in sorted(by):
        pr=m.create_voice_clone_prompt(ref_audio=pickref(v),ref_text=VOICES['people'][v][0]);L=sorted(by[v],key=lambda q:len(q[1]))
        for k in range(0,len(L),bs):
            g=L[k:k+bs];a=time.time();torch.manual_seed(SEED);w,sr=m.generate_voice_clone(text=[q[1] for q in g],language=['Russian']*len(g),voice_clone_prompt=list(pr)*len(g),max_new_tokens=int(max(len(q[1]) for q in g)*2.2)+50)
            for q,x in zip(g,w):put(f'{W}/b/{q[0]}_{SEED}.wav',x,sr)
            print(v,k+len(g),'/',len(L),round(sum(map(len,w))/sr,1),'с за',round(time.time()-a),flush=True)
nz=lambda t:re.sub(r'[^а-я0-9 ]+',' ',t.lower().replace('ё','е').replace('\u0301','')).split()
def check():
    import torch,soundfile as sf,librosa;from transformers import WhisperForConditionalGeneration,WhisperProcessor
    torch.set_num_threads(int(os.environ.get("THREADS",os.cpu_count())));F=W+'/check.json';R=json.load(open(F)) if os.path.exists(F) else {};T={i:t for i,_,t in json.load(open(W+'/clips.json'))};T.update({'r_'+k:v[0] for k,v in VOICES['people'].items()});P={'p_'+d['id']:d for d in POEMS}
    L=[(os.path.basename(f)[:-4],f) for f in sorted(glob.glob(W+'/a/*.wav')+glob.glob(W+'/b/*.wav'),key=os.path.getsize)];L=[q for q in L if q[0] not in R]
    def rd(f):
        x,sr=sf.read(f);return librosa.resample(np.asarray(x,np.float32),orig_sr=sr,target_sr=16000)
    sc=lambda a,b:round(difflib.SequenceMatcher(None,''.join(nz(a)),''.join(nz(b)),autojunk=False).ratio(),3)
    def load(n):return WhisperProcessor.from_pretrained(n),WhisperForConditionalGeneration.from_pretrained(n,dtype=torch.float32,attn_implementation='eager').eval()
    def gen(X,m,pr,**k):return m.generate(**dict(pr(X,sampling_rate=16000,return_tensors='pt',return_attention_mask=True)),language='ru',task='transcribe',**k)
    # реплики: быстрая модель, сомнительные переслушивает большая
    C=[q for q in L if q[0][:2]!='p_']
    for name,bs in((WS,8),(WH,2)):
        if not C:break
        pr,m=load(name);bad=[]
        for i in range(0,len(C),bs):
            g=C[i:i+bs];X=[rd(f) for _,f in g]
            with torch.no_grad():z=pr.batch_decode(gen(X,m,pr,max_new_tokens=160),skip_special_tokens=True)
            for q,t,x in zip(g,z,X):
                v=[sc(T[q[0].rsplit('_',1)[0]],t),round(len(x)/16000,2),t.strip()]
                if name==WS and v[0]<.93:bad.append(q);continue
                R[q[0]]=v;print(q[0],*v,flush=True)
            json.dump(R,open(F,'w'),ensure_ascii=False)
        C=bad;print('переслушать',len(C),flush=True)
    if any(q[0][:2]=='p_' for q in L):big=load(WH);pr,m=load(WS)
    # стихи: ещё и время каждого слова → начало и конец строк
    for k,f in[q for q in L if q[0][:2]=='p_']:
        x=rd(f);w=[];tx='';i=0;q=29*16000
        while i<len(x):
            e=len(x)
            if e-i>q:  # режем по самой тихой точке в последней трети
                r=np.convolve(np.abs(x[i+q*2//3:i+q]),np.ones(3200)/3200,'valid');e=i+q*2//3+int(r.argmin())+1600
            with torch.no_grad():tx+=' '+big[0].batch_decode(gen([x[i:e]],big[1],big[0],max_new_tokens=300),skip_special_tokens=True)[0];y=gen([x[i:e]],m,pr,return_token_timestamps=True,return_timestamps=True,max_new_tokens=300,return_dict_in_generate=True,num_beams=1)
            s=y['sequences'][0] if isinstance(y,dict) else y.sequences[0];ts=(y['token_timestamps'] if isinstance(y,dict) else y.token_timestamps)[0]
            for a,b in zip(s.tolist(),ts.tolist()):
                t=pr.tokenizer.decode([a],skip_special_tokens=False)
                if '<|' in t:continue
                if t.startswith(' ') or not w:w.append([t,b+i/16000,b+i/16000])
                else:w[-1][0]+=t;w[-1][2]=b+i/16000
            i=e
        d=P[k.rsplit('_',1)[0]];R[k]=[sc(' '.join(l[0] for l in d['l']),tx),round(len(x)/16000,2),tx.strip(),w];print(k,*R[k][:3],flush=True);json.dump(R,open(F,'w'),ensure_ascii=False)
def room(x):  # сквер у памятника: пара отражений от домов и короткий хвост
    r=np.random.default_rng(4);h=np.zeros(int(SR*.9));h[0]=1
    for d,g in((.019,.16),(.031,.12),(.047,.10),(.071,.07)):h[int(d*SR)]+=g
    n=np.arange(len(h))/SR;tail=r.normal(size=len(h))*np.exp(-n*7)*.008;tail[:int(.03*SR)]=0;k=np.exp(-np.arange(60)/9);h+=np.convolve(tail,k/k.sum(),'same')*2.2
    L=len(x)+len(h);N=1<<int(np.ceil(np.log2(L)));y=np.fft.irfft(np.fft.rfft(x,N)*np.fft.rfft(h,N),N)[:L];F=np.fft.rfftfreq(N,1/SR);S=np.fft.rfft(y,N);S*=1/(1+(60/np.maximum(F,1))**4);return np.fft.irfft(S,N)[:L]
def loud(x,t=.15):
    a=np.abs(x);r=np.sqrt((x[a>a.max()*.05]**2).mean());y=np.tanh(x/r*t*1.25)/1.25;return y/max(1,np.abs(y).max()/.93)
def trim(x,a=.03,b=.12):
    e=np.convolve(np.abs(x),np.ones(240)/240,'same');q=np.where(e>max(.004,e.max()*.018))[0];i=max(0,q[0]-int(a*SR));return x[i:q[-1]+int(b*SR)].copy(),i/SR
def rd24(f):
    import soundfile as sf
    x,sr=sf.read(f);x=np.asarray(x,np.float64);return x if sr==SR else np.interp(np.arange(0,len(x),sr/SR),np.arange(len(x)),x)
def mp3(x,br):return subprocess.run(['ffmpeg','-loglevel','error','-f','s16le','-ar',str(SR),'-ac','1','-i','-','-c:a','libmp3lame','-b:a',br,'-write_xing','0','-id3v2_version','0','-f','mp3','-'],input=(np.clip(x,-1,1)*32767).astype('<i2').tobytes(),stdout=subprocess.PIPE,check=True).stdout
def pack():
    R=json.load(open(W+'/check.json'));O=G+'/voice';best=lambda p:max((k for k in R if k.rsplit('_',1)[0]==p),key=lambda k:R[k][0],default=None);PICK=VOICES.get('take',{})
    for d in POEMS:
        k=PICK.get(d['id']) or best('p_'+d['id'])
        if not k:print('нет записи',d['id']);continue
        x,o=trim(rd24(f'{W}/a/{k}.wav'));D=len(x)/SR
        # буквы текста ↔ буквы распознанного: время каждой строки, потом сдвиг к ближайшей паузе
        A=[(c,j) for j,l in enumerate(d['l']) for c in ''.join(nz(l[0]))];B=[(c,z[1]+(z[2]-z[1])*(i+.5)/len(q)) for z in R[k][3] for q in[''.join(nz(z[0]))] if q for i,c in enumerate(q)]
        X=[];Y=[]
        for i,j,n in difflib.SequenceMatcher(None,[q[0] for q in A],[q[0] for q in B],autojunk=False).get_matching_blocks():
            if n>2:
                for z in range(n):X.append(i+z);Y.append(B[j+z][1]-o)
        Y=np.maximum.accumulate(Y);n=int(.02*SR);e=np.sqrt((x[:len(x)//n*n].reshape(-1,n)**2).mean(1));q=e<max(.004,e.max()*.035);G0=[];c0=0
        for i,v in enumerate(list(q)+[False]):
            if v:c0+=1
            else:
                if c0>=6:G0.append(((i-c0)*.02,i*.02))
                c0=0
        S=[0.];first=[next(i for i,q in enumerate(A) if q[1]==j) for j in range(len(d['l']))]
        for i in first[1:]:
            t=float(np.interp(i,X,Y));g=min(G0,key=lambda g:abs((g[0]+g[1])/2-t)-min(.3,(g[1]-g[0])/2),default=None);S.append(max(S[-1]+.3,g[1]-.04 if g and abs((g[0]+g[1])/2-t)<.75 else t))
        c=[]
        for j,t in enumerate(S):
            n1=S[j+1] if j+1<len(S) else D;g=[q for q in G0 if abs(q[1]-.04-n1)<.03];c.append([round(t,2),round(min(n1,g[0][0]+.12) if g else n1,2)])
        y=loud(room(x));open(f"{O}/{d['id']}.mp3",'wb').write(mp3(y,'80k'));d['c']=c;d['d']=round(len(y)/SR,2);d['l']=[[l[0]] for l in d['l']];print(d['id'],k,R[k][0],d['d'],c)
    json.dump(POEMS,open(G+'/poems.json','w',encoding='utf8'),ensure_ascii=False,separators=(',',':'))
    J,B=clips(best,R);open(O+'/chat.mp3','wb').write(B);json.dump(J,open(O+'/chat.json','w'),separators=(',',':'))
def clips(best,R,key=lambda i,t:i):
    J={};B=b'';low=[]
    for i,v,t in json.load(open(W+'/clips.json')):
        k=best(i)
        if not k:low.append(i);continue
        if R[k][0]<.8:low.append(k)
        x,_=trim(rd24(f'{W}/b/{k}.wav'));e=min(len(x)//3,int(.02*SR));x[-e:]*=np.linspace(1,0,e);m=mp3(loud(x,.13),'48k');J[key(i,t)]=[len(B),len(m),round(len(x)/SR,2)];B+=m
    print('реплик',len(J),'минут',round(sum(q[2] for q in J.values())/60,1),'МБ',round(len(B)/1e6,1),'проверить:',low);return J,B
def mesto():
    R=json.load(open(W+'/check.json'));O=G+'/../places/'+sys.argv[3];J,B=clips(lambda p:max((k for k in R if k.rsplit('_',1)[0]==p),key=lambda k:R[k][0],default=None),R,lambda i,t:t)
    open(O+'/vo.mp3','wb').write(B);json.dump(J,open(O+'/vo.json','w',encoding='utf8'),ensure_ascii=False,separators=(',',':'))
if MODE=='refs':design([('r_'+k,v[0],VOICES['base']+v[1]) for k,v in VOICES['people'].items()])
elif MODE=='poems':design([('p_'+d['id'],ptext(d),VOICES['base']+VOICES['poets'][d['v']]) for d in POEMS if not ONLY or d['id'] in ONLY])
else:{'chat':chat,'check':check,'pack':pack,'mesto':mesto}[MODE]()
