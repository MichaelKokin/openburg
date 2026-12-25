#!/usr/bin/env python3
# Музыка баров и звуки города: всё сочинено и синтезировано здесь, без чужих записей.
import numpy as np,sys,subprocess,os
from multiprocessing import Pool
SR=44100;TAU=2*np.pi;OUT=sys.argv[1]
def hz(m):return 440*2**((m-69)/12)
NOTE={'C':0,'D':2,'E':4,'F':5,'G':7,'A':9,'B':11}
def n(s):
    a=NOTE[s[0]];i=1
    while s[i] in '#b':a+=1 if s[i]=='#' else -1;i+=1
    return a+12*(int(s[i:])+1)
def tt(d):return np.arange(int(d*SR))/SR
def env(t,a,d,s,r,L):
    e=np.minimum(t/max(a,1e-4),1);e=np.where(t>a,s+(1-s)*np.exp(-(t-a)/max(d,1e-4)),e);return e*np.clip((L-t)/max(r,1e-4),0,1)
class Song:
    def __init__(s,bpm,bars,swing=0,seed=1):
        s.b=60/bpm;s.bars=bars;s.N=int(round(bars*4*s.b*SR));s.sw=swing;s.bus={};s.r=np.random.default_rng(seed)
    def at(s,beat):
        k=beat*4;i=int(round(k));sw=s.sw*s.b/4 if abs(k-i)<.01 and i%2 else 0;return beat*s.b+sw
    def add(s,bus,beat,x,g=1,pan=0,h=.004):
        B=s.bus.setdefault(bus,np.zeros((s.N,2)));p=int((s.at(beat)+abs(s.r.normal(0,h)))*SR);x=np.asarray(x)*g
        if x.ndim==1:a=(pan+1)*np.pi/4;x=np.stack([x*np.cos(a),x*np.sin(a)],1)*1.2
        ix=(p+np.arange(len(x)))%s.N;np.add.at(B,ix,x) if len(x)>s.N else B.__setitem__(ix,B[ix]+x)
def harm(f,t,amps,dec,det=0,ph=None,vib=None):
    x=np.zeros_like(t);w=TAU*f*(t if vib is None else np.cumsum(1+vib)/SR)
    for k,a in enumerate(amps,1):
        if f*k>16000:break
        x+=a*np.sin(w*k*(1+det*k*k)+(0 if ph is None else ph[k%len(ph)]))*np.exp(-t*dec(k))
    return x
def rhodes(f,L,v=.7):
    t=tt(L+.5);m=np.sin(TAU*f*t)*(1.6*v)*np.exp(-t*3.2);x=np.sin(TAU*f*t+m)*np.exp(-t*1.1)+.12*v*np.sin(TAU*f*14*t)*np.exp(-t*22);tr=1+.16*np.sin(TAU*4.6*t);y=x*np.minimum(t/.003,1)*np.clip((L+.4-t)/.35,0,1);return np.stack([y*tr,y*(2-tr)],1)*v
def piano(f,L,v=.7,soft=1.):
    t=tt(L+.9);amps=[1/(k**(1.25+.5*soft))*(1 if k%7 else .3) for k in range(1,22)];x=harm(f,t,amps,lambda k:.55+.35*k*(f/260)**.5,4e-5)+.6*harm(f*1.0008,t,amps,lambda k:.9+.4*k,4e-5);th=np.random.default_rng(3).normal(0,1,len(t))*np.exp(-t*90)*.05;return (x+th)*np.minimum(t/.004,1)*np.clip((L+.8-t)/.6,0,1)*v*.7
def upright(f,L,v=.8):
    t=tt(L+.12);x=harm(f*(1+.012*np.exp(-t*30)).mean(),t,[1,.55,.32,.16,.1,.05],lambda k:1.2+1.6*k);c=np.random.default_rng(5).normal(0,1,len(t))*np.exp(-t*140)*.12;return np.tanh((x+c)*np.minimum(t/.006,1)*np.clip((L+.1-t)/.08,0,1)*1.3)*v
def ebass(f,L,v=.8,br=1.):
    t=tt(L+.03);x=harm(f,t,[1/k**(1.15) for k in range(1,16)],lambda k:.7+1.1*k/br);return np.tanh(x*np.minimum(t/.004,1)*np.clip((L+.03-t)/.03,0,1)*1.6)*v*.8
def pluck(f,L,v=.7,beta=.16,br=1.,dec=1.):
    t=tt(L+.4);amps=[np.sin(k*np.pi*beta)/k**(1.05/br) for k in range(1,28)];x=harm(f,t,amps,lambda k:dec*(.9+.28*k*(f/200)**.6),6e-5);return x*np.minimum(t/.002,1)*np.clip((L+.4-t)/.35,0,1)*v
def saws(f,L,v=.5,cut=1800,a=.02,r=.2,spread=.004,vc=5):
    t=tt(L+r);out=np.zeros((len(t),2));rg=np.random.default_rng(int(f*10));e=env(t,a,.6,.8,r,L+r)
    for i in range(vc):
        d=1+(i/(vc-1)-.5)*2*spread if vc>1 else 1;K=int(min(40,15000/f));ph=rg.uniform(0,TAU,K+2);x=np.zeros_like(t);
        for k in range(1,K+1):
            g=1/k/np.sqrt(1+(f*k/cut)**4);
            if g<2e-4:break
            x+=g*np.sin(TAU*f*d*k*t+ph[k])
        p=(i/(vc-1) if vc>1 else .5);out[:,0]+=x*np.cos(p*np.pi/2);out[:,1]+=x*np.sin(p*np.pi/2)
    return out*e[:,None]*v/np.sqrt(vc)
def lead(f,L,v=.5,breath=.05,cut=2600,vd=.006,a=.04):
    t=tt(L+.12);vib=vd*np.sin(TAU*5.2*t)*np.clip((t-.18)/.25,0,1)-.02*np.exp(-t*40);amps=[1/k/np.sqrt(1+(f*k/cut)**4) for k in range(1,24)];x=harm(f,t,amps,lambda k:0,0,None,vib);nz=filt(np.random.default_rng(int(f)).normal(0,1,len(t)),f*.9,f*4);return (x+nz*breath*3)*env(t,a,.4,.8,.1,L+.12)*v
def filt(x,lo=None,hi=None,o=2):
    X=np.fft.rfft(x,axis=0);f=np.fft.rfftfreq(len(x),1/SR);H=np.ones_like(f)
    if lo:H*=1/np.sqrt(1+(lo/np.maximum(f,1e-3))**(2*o))
    if hi:H*=1/np.sqrt(1+(f/hi)**(2*o))
    return np.fft.irfft(X*(H[:,None] if x.ndim>1 else H),len(x),axis=0)
RG=np.random.default_rng(11);nz=lambda L:RG.normal(0,1,int(L*SR))
def kick(v=1,f0=150,f1=48,d=.28,cl=.3):
    t=tt(d+.12);p=TAU*(f1*t+(f0-f1)*(1-np.exp(-t*32))/32);return np.tanh((np.sin(p)*np.exp(-t/d*2.6)+cl*filt(nz(d+.12),1500,7000)*np.exp(-t*260))*1.5)*v
def snare(v=1,tone=190,d=.16,br=1.):
    t=tt(d+.2);return np.tanh((.55*np.sin(TAU*tone*t)*np.exp(-t*26)+.3*np.sin(TAU*tone*1.62*t)*np.exp(-t*34)+.55*filt(nz(d+.2),900,8500*br)*np.exp(-t/d*2.4))*1.4)*v
def hat(v=1,d=.035,lo=7000):t=tt(d*4+.01);return filt(nz(d*4+.01),lo,15000)*np.exp(-t/d)*np.minimum(t/.0008,1)*v*.5
def clap(v=1):
    t=tt(.3);e=sum(np.exp(-np.clip(t-k*.011,0,9)*(140 if k<3 else 17))*(t>=k*.011) for k in range(4));return filt(nz(.3),900,6500)*e*v*.32
def rim(v=1):t=tt(.06);return (np.sin(TAU*1700*t)+.6*np.sin(TAU*460*t))*np.exp(-t*95)*v*.4
def conga(v=1,f=210):t=tt(.35);return np.sin(TAU*(f*t+f*.012*(1-np.exp(-t*50))))*np.exp(-t*13)*v*.6+filt(nz(.35),500,3500)*np.exp(-t*110)*v*.15
def ride(v=1):
    t=tt(1.2);x=sum(np.sin(TAU*f*t+i) for i,f in enumerate([3121,4373,5279,6871,8123,9311]))/6;return (x*np.exp(-t*3.6)*.4+filt(nz(1.2),6000,13000)*np.exp(-t*7)*.35)*v*.4
def tom(v=1,f=110):t=tt(.5);return np.sin(TAU*(f*t+f*.6*(1-np.exp(-t*18))/18))*np.exp(-t*7)*v
def verb(x,d=1.6,mix=.25,lo=250,hi=6000,pre=.015,seed=2):
    r=np.random.default_rng(seed);L=int(d*1.4*SR);t=np.arange(L)/SR;ir=r.normal(0,1,(L,2))*np.exp(-t*6.9/d)[:,None];ir[:int(pre*SR)]=0;ir=filt(ir,lo,hi,1);ir/=np.sqrt((ir**2).sum(0));N=len(x);y=np.zeros_like(x);H=np.zeros((N,2))
    for i in range(0,L,N):c=ir[i:i+N];H[:len(c)]+=c
    y=np.fft.irfft(np.fft.rfft(x,axis=0)*np.fft.rfft(H,axis=0),N,axis=0);return x*(1-mix*.4)+y*mix
def delay(x,s,fb=.4,mix=.3,hi=3500,pp=True):
    d=int(s*SR);y=np.zeros_like(x);w=filt(x,200,hi)
    for k in range(1,8):
        z=np.roll(w,d*k,axis=0)*fb**(k-1);y+=z[:,::-1] if pp and k%2 else z
    return x+y*mix
def duck(x,s,beats,dep=.6,rel=.22):
    g=np.ones(s.N)
    for b in beats:
        p=int(s.at(b)*SR);L=int(rel*SR);i=(p+np.arange(L))%s.N;g[i]=np.minimum(g[i],1-dep*(1-np.arange(L)/L)**1.6)
    return x*g[:,None]
def crackle(N,v=.02,seed=4):
    r=np.random.default_rng(seed);x=np.zeros(N);k=r.integers(0,N,int(N/SR*14));x[k]=r.exponential(1,len(k))*r.choice([-1,1],len(k));x=filt(x,900,7000,1)*7+filt(r.normal(0,1,N),400,5000,1)*.10;return np.stack([x,np.roll(x,37)],1)*v
def master(x,g=1.,sat=1.1,lo=32):
    x=filt(x,lo,17000);x=x/np.sqrt((x**2).mean())*.15*g;w=int(.05*SR);e=np.sqrt(np.maximum(np.convolve(np.r_[(x**2).mean(1)[-w:],(x**2).mean(1)],np.ones(w)/w)[w:w+len(x)],1e-9));c=(np.maximum(e,.13)/.13)**-.35;return np.tanh(x*c[:,None]*sat*1.35)/1.25
def save(name,x,br='128k'):
    pk=np.abs(x).max();x=x/max(pk,1e-6)*min(.92,pk*1.0 if pk<.92 else .92);p=f'{OUT}/{name}.wav';import wave
    # запас по краям для бесшовной петли: 60 мс хвоста с плавным переходом
    w=wave.open(p,'wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((np.clip(x,-1,1)*32767).astype('<i2').tobytes());w.close()
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i',p,'-c:a','libmp3lame','-b:a',br,f'{OUT}/{name}.mp3'],check=True);os.remove(p);return name,round(len(x)/SR,3),round(float(np.sqrt((x**2).mean())),3),round(float(np.abs(x).max()),3)
CH=lambda s:[n(q) for q in s.split()]
# ── Хроники: пыльный соул-джаз с винила ──
def hroniki():
    s=Song(92,24,.28,1);prog=['A3 C4 E4 G4 B4','D3 F#3 C4 E4 A4','G3 B3 D4 F#4 A4','C3 E4 G4 B4 D5','F#3 A3 C4 E4','B3 D#4 A4 C5','E3 G4 B4 D5 F#5','E3 G#4 B4 D5']
    bs=['A1','D2','G1','C2','F#1','B1','E2','E2'];nx=bs[1:]+bs[:1]
    for bar in range(24):
        c=CH(prog[bar%8]);b0=bar*4
        for h,L in ([(0,1.4),(1.75,.5),(2.5,1.2)] if bar%2 else [(0,.9),(1.5,1.6),(3.5,.4)]):
            for k,m in enumerate(c[1:]):s.add('ep',b0+h,rhodes(hz(m),L*s.b,.34+.08*s.r.random()),1,0,.006)
        r=n(bs[bar%8])
        for h,m,L in [(0,r,1.3),(1.5,r+7,.4),(2,r+12,.8),(2.75,r+10,.3),(3,r+7,.5),(3.5,n(nx[bar%8])-1,.4)]:
            if not(m==r+10 and bar%2):s.add('bs',b0+h,upright(hz(m),L*s.b,.8))
        if bar>=0:
            for k in range(8):s.add('dr',b0+k*.5,hat(.28 if k%2 else .18,.03+.02*(k%2)),1,.25)
            for h in (0,2.5) if bar%2 else (0,1.75,2.5):s.add('dr',b0+h,kick(.62,110,50,.2,.12))
            for h in (1,3):s.add('dr',b0+h,snare(.34,210,.12,.7),1,-.1)
            if bar%4==3:s.add('dr',b0+3.75,snare(.18,210,.08,.7))
            for h in (.75,1.5,2.75,3.5):s.add('pc',b0+h,conga(.3,230 if h%1 else 180),1,-.45)
    mel=[(0,'E5',1),(1,'D5',.5),(1.5,'B4',1.4),(4,'A4',.5),(4.5,'C5',.5),(5,'E5',1.5),(7,'F#5',.5),(8,'D5',2),(10.5,'B4',.5),(11,'A4',.75),(12,'G4',2.5),(16,'A4',.5),(16.5,'C5',.5),(17,'E5',.5),(17.5,'G5',1.3),(20,'F#5',.75),(21,'D#5',.5),(21.5,'B4',1),(24,'B4',1),(25,'D5',.5),(25.5,'F#5',1.5),(28,'E5',.5),(28.5,'D5',.5),(29,'B4',2)]
    for o in (32,64):
        for b,m,L in mel:s.add('ld',b+o,lead(hz(n(m)-(0 if o==32 else 12)),L*s.b,.3,.16,1500,.007,.05),1,.12,.012)
    x=verb(s.bus['ep'],1.3,.18)*.9+s.bus['bs']*.62+verb(s.bus['dr'],.7,.16)*.9+verb(s.bus['pc'],.9,.25)*.7+verb(delay(s.bus['ld'],s.b*.75,.35,.22),2.,.32)*.8
    return save('hroniki',master(filt(x,None,9500,1),.95)+crackle(s.N,.035))
# ── Redrum: ломаный бит ──
def redrum():
    s=Song(88,24,.34,2);prog=['C4 Eb4 G4 Bb4','Ab3 C4 Eb4 G4','F3 Ab3 C4 Eb4','G3 B3 D4 F4'];bs=['C2','Ab1','F1','G1']
    for bar in range(24):
        b0=bar*4;c=CH(prog[bar%4])
        for h,L in [(0,.7),(1.75,.35),(2.5,.6)]:
            for m in c:s.add('pn',b0+h,piano(hz(m+12),L*s.b,.4,1.2),1,-.15,.005)
        r=n(bs[bar%4])
        for h,m,L in [(0,r,.7),(.75,r,.2),(1.75,r+12,.2),(2.5,r+7,.4),(3.25,r+10,.3)]:s.add('bs',b0+h,ebass(hz(m),L*s.b,.95,.45))
        for h in ((0,1.75,2.25) if bar%2==0 else (0,.75,2.5)):s.add('dr',b0+h,kick(1,170,46,.3,.45))
        for h in (1,3):s.add('dr',b0+h,snare(.85,185,.19,.9))
        for k in range(8):s.add('dr',b0+k*.5,hat(.42 if k%2==0 else .27,.03),1,.2)
        if bar%2:s.add('dr',b0+3.5,hat(.4,.12),1,.2)
        if bar%4==3:s.add('dr',b0+3.75,snare(.4,185,.1))
        if bar%8==7:
            for k,h in enumerate((2,2.25,2.5,3,3.25)):
                t=tt(.16);sg=1 if k%2 else -1;x=filt(nz(.16),700,4500)*np.sin(np.pi*t/.16)*np.sin(TAU*np.cumsum(500+sg*2600*t/.16*1.)/SR);s.add('sc',b0+h,x*.8,1,.3)
        if 8<=bar<16 or bar>=20:
            for h,m,L in [(.5,c[2]+12,.4),(1,c[3]+12,.8),(2.25,c[1]+24,.3),(2.75,c[2]+12,.9)]:s.add('fl',b0+h,lead(hz(m),L*s.b,.22,.3,1100,.005,.03),1,.3,.01)
    x=verb(filt(s.bus['pn'],180,4200),1.1,.2)*.75+s.bus['bs']*.72+verb(s.bus['dr'],.5,.12)*1.05+s.bus['sc']*.35+verb(s.bus['fl'],1.8,.35)*.7
    return save('redrum',master(x,1.05,1.3)+crackle(s.N,.018,8))
# ── Do Immigration: глубокий хаус ──
def vino():
    s=Song(121,32,.12,5);prog=['F3 Ab3 C4 Eb4 G4','Db3 F3 Ab3 C4 Eb4','Bb2 Db4 F4 Ab4 C5','C3 E4 G4 Bb4 Db5'];bs=['F1','Db2','Bb1','C2']
    for bar in range(32):
        b0=bar*4;c=CH(prog[bar//2%4]);r=n(bs[bar//2%4])
        for h in ((.75,1.5,2.75) if bar%2==0 else (.75,2.25,3.5)):
            for m in c[1:]:s.add('st',b0+h,rhodes(hz(m+12),.28*s.b,.3)+saws(hz(m),.25*s.b+.0,.0,900,.005,.5)[:1].sum()*0,1)
            for m in c[1:]:s.add('st',b0+h,saws(hz(m+12),.22*s.b,.10,1100,.005,.12,.004,3),1)
        for h,m,L in [(.5,r+12,.4),(1.5,r+12,.3),(1.75,r+15,.2),(2.5,r+12,.4),(3.25,r+7,.2),(3.5,r+10,.4)]:s.add('bs',b0+h,ebass(hz(m),L*s.b,.9,.55))
        for k in range(4):s.add('kk',b0+k,kick(1,130,47,.3,.22),1,0,0)
        for k in (1,3):s.add('dr',b0+k,clap(.7),1,.0,.002)
        for k in range(4):s.add('dr',b0+k+.5,hat(.55,.08),1,.1,.001)
        for k in range(16):s.add('dr',b0+k*.25,hat(.12+.08*(k%4==2),.018,9000),1,-.4)
        for h in (.75,1.25,2.75,3.5):s.add('pc',b0+h,conga(.35,260 if h>2 else 190),1,.5)
        if bar>=8 and bar%4==0:
            for m in c:s.add('pd',b0,saws(hz(m+12),15.5*s.b,.1,800,1.2,1.5,.006),1)
        if bar%8==6:s.add('vx',b0+.5,lead(hz(n('C5')),1.2*s.b,.25,.35,900,.01,.08));s.add('vx',b0+2,lead(hz(n('Ab4')),2*s.b,.25,.35,900,.01,.08))
    bt=range(128);x=s.bus['kk']+duck(s.bus['bs']*.75+verb(delay(s.bus['st'],s.b*.75,.45,.4),1.8,.3)*.9+verb(s.bus['pd'],3,.5)*1.3,s,bt,.6)+verb(s.bus['dr'],.7,.14)*.75+verb(s.bus['pc'],1.2,.3)*.7+verb(delay(s.bus['vx'],s.b*.75,.5,.5),2.8,.5)*.9
    return save('vino',master(x,1.05))
# ── книжные: тихое пианино ──
def books():
    s=Song(66,16,0,7);prog=['F2 C3 A3 E4 G4','D2 A2 F3 C4 E4','Bb1 F2 D3 A3 C4','C2 G2 E3 Bb3 D4'];mel=['A4 . C5 E5 . . D5 .','C5 . . A4 . G4 . .','F4 . A4 D5 . . C5 .','E4 . G4 . Bb4 . A4 .']
    for bar in range(16):
        c=CH(prog[bar%4]);b0=bar*4
        for k,m in enumerate([c[0],c[2],c[3],c[4],c[3],c[2],c[4],c[3]]):s.add('pn',b0+k*.5,piano(hz(m),1.6*s.b,.34+.05*s.r.random()-(.05 if k%2 else 0),2.2),1,-.3+k*.08,.012)
        for k,m in enumerate(mel[(bar+(bar//4)%2)%4].split()):
            if m!='.' and bar%8!=7:s.add('pn',b0+k*.5,piano(hz(n(m)+(12 if bar>=8 else 0)),1.5*s.b,.42,1.6),1,.25,.015)
        for m in c[2:]:s.add('pd',b0,saws(hz(m+12),4.2*s.b,.045,700,1.6,1.8,.005),1)
    x=verb(filt(s.bus['pn'],None,4800,1),2.6,.4)+verb(s.bus['pd'],3.5,.6)*1.1
    return save('books',filt(master(x,.62,1.),None,9000)+crackle(s.N,.006,9))
# ── уличный гитарист ──
def guitar():
    s=Song(98,16,.08,8);prog=['A2 E3 A3 C4 E4','F2 C3 A3 C4 F4','C3 G3 C4 E4 G4','G2 D3 G3 B3 D4','A2 E3 A3 C4 E4','D3 A3 D4 F4 A4','E2 B2 G#3 B3 E4','A2 E3 A3 C4 E4']
    for bar in range(16):
        c=CH(prog[bar%8]);b0=bar*4
        for k,(i,v) in enumerate([(0,.8),(2,.45),(3,.5),(4,.55),(1,.6),(3,.45),(4,.55),(2,.45)]):s.add('gt',b0+k*.5,pluck(hz(c[i]),1.4*s.b,v,.21,1.1,.55),1,0,.008)
        if bar%2:
            for j in range(4):s.add('gt',b0+3,pluck(hz(c[j+1]),.8*s.b,.4,.18,1.2,.7),1,0,.012+.006*j)
    mel=[(0,'E5',1),(1,'D5',.5),(1.5,'C5',1.5),(4,'C5',.5),(4.5,'D5',.5),(5,'C5',.5),(5.5,'A4',2),(8,'G4',.5),(8.5,'C5',.5),(9,'E5',2),(12,'D5',1),(13,'B4',2),(16,'E5',.5),(16.5,'A5',1.5),(18,'E5',1),(20,'F5',1),(21,'E5',.5),(21.5,'D5',1.5),(24,'E5',1),(25,'D5',.5),(25.5,'B4',1),(27,'G#4',.75),(28,'A4',3)]
    for b,m,L in mel:s.add('gt',b+32,pluck(hz(n(m)),L*s.b+.3,.62,.14,1.4,.5),1,.1,.01)
    return save('guitar',master(verb(s.bus['gt'],1.4,.22),.8,1.),'96k')
# ── гул голосов: два десятка синтетических «собеседников» без слов ──
def crowd():
    N=SR*24;r=np.random.default_rng(12);out=np.zeros((N,2));F=np.fft.rfftfreq(N,1/SR)
    for v in range(22):
        fem=v%2;f0=r.uniform(170,235) if fem else r.uniform(92,140);x=np.zeros(N);p=int(r.uniform(0,2)*SR)
        while p<N:
            talk=r.uniform(1.2,4);q=p;end=min(N,p+int(talk*SR))
            while q<end:
                L=int(r.uniform(.09,.24)*SR);t=np.arange(L)/SR;f=f0*(1+.12*np.sin(q/SR*2.1+v)+r.normal(0,.05))*(1+.06*np.sin(TAU*t*3));F1,F2=[(700,1200),(400,2100),(320,900),(500,1700),(600,1000)][r.integers(5)];k=np.arange(1,28);H=1/(1+((f.mean()*k-F1)/110)**2)+.55/(1+((f.mean()*k-F2)/160)**2)+.15/(1+((f.mean()*k-2700)/300)**2);ph=np.cumsum(f)/SR*TAU;s=(np.sin(ph[None,:]*k[:,None])*H[:,None]).sum(0)*np.maximum(np.sin(np.pi*t/t[-1]),0)**.6
                if r.random()<.35:s+=filt(r.normal(0,1,L),2500,7000)*np.exp(-t*40)*.6
                a=np.arange(L)+q;a%=N;x[a]+=s*r.uniform(.5,1);q+=L+int(r.uniform(-.01,.06)*SR)
            p=end+int(r.uniform(.5,3.5)*SR)
        a=r.uniform(0,np.pi/2);out+=np.stack([x*np.cos(a),x*np.sin(a)],1)*r.uniform(.3,1)
    out=verb(out/20,1.1,.55,200,4500);clk=np.zeros((N,2))
    for i in range(16):
        p=r.integers(0,N);f=r.uniform(2300,4600);t=tt(.35);c=(np.sin(TAU*f*t)+.6*np.sin(TAU*f*1.51*t)+.4*np.sin(TAU*f*2.3*t))*np.exp(-t*17)*r.uniform(.04,.12);a=r.uniform(0,1.57);ix=(p+np.arange(len(t)))%N;clk[ix]+=np.stack([c*np.cos(a),c*np.sin(a)],1)
    x=out/np.sqrt((out**2).mean())*.12+verb(clk,1,.4)*.5;return save('crowd',np.tanh(x),'96k')
def city():
    N=SR*30;r=np.random.default_rng(13);t=np.arange(N)/SR;lf=lambda f,p:1+.4*np.sin(TAU*round(f*30)/30*t+p);x=filt(r.normal(0,1,(N,2)),35,240,1)*lf(.07,0)[:,None]*1.0+filt(r.normal(0,1,(N,2)),200,1200,1)*.12*lf(.1,2)[:,None]
    for p0,d in((4,1),(17,-1),(24,1)):
        u=(t-p0+15)%30-15;g=np.exp(-(u/1.5)**2);c=filt(r.normal(0,1,N),120,1700,1)*g*.7;pan=np.clip(.5+d*u*.25,0,1);x+=np.stack([c*np.sqrt(1-pan),c*np.sqrt(pan)],1)
    return save('city',np.tanh(x/np.sqrt((x**2).mean())*.09),'96k')
def rain():
    N=SR*16;r=np.random.default_rng(14);x=filt(r.normal(0,1,(N,2)),900,9000,1)*.5+filt(r.normal(0,1,(N,2)),200,900,1)*.35
    for i in range(1500):
        p=r.integers(0,N);L=int(.012*SR);tk=np.arange(L)/SR;f=r.uniform(900,4200);c=np.sin(TAU*f*tk*(1+tk*20))*np.exp(-tk*420)*r.exponential(1.4);a=r.uniform(0,1.57);x[(p+np.arange(L))%N]+=np.stack([c*np.cos(a),c*np.sin(a)],1)
    return save('rain',np.tanh(x/np.sqrt((x**2).mean())*.1),'96k')
if __name__=='__main__':
    J=[hroniki,redrum,vino,books,guitar,crowd,city,rain];J=[j for j in J if len(sys.argv)<3 or j.__name__ in sys.argv[2:]]
    with Pool(4) as p:
        for r in [p.apply_async(j) for j in J]:print(*r.get())
