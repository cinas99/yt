import numpy as np, soundfile as sf, sys
from scipy.signal import butter,sosfilt,resample_poly
SR=44100
class M:
    def __init__(s,P,dur):
        s.P=P;s.N=int(dur*SR);s.L=np.zeros(s.N);s.R=np.zeros(s.N);s.rng=np.random.default_rng(5)
        v=resample_poly(np.load(P+'work/vo.npy'),2,1); s.v=np.pad(v,(0,max(0,s.N-len(v))))[:s.N]
    def add(s,at,x,g,p=0):
        i=int(at*SR); 
        if i>=s.N or i<0: return
        x=x[:s.N-i]; s.L[i:i+len(x)]+=x*g*(1-max(0,p)); s.R[i:i+len(x)]+=x*g*(1+min(0,p))
    def f(s,x,f,k): return sosfilt(butter(2,f,k,fs=SR,output='sos'),x)
    def pluck(s,at,f,g,d=.6,p=0,h=(1,.4,.18,.08)):
        x=np.arange(int(d*SR))/SR; y=sum(a*np.sin(2*np.pi*f*(i+1)*x)*np.exp(-x*(5+3*i)) for i,a in enumerate(h)); s.add(at,y*np.clip(x/.004,0,1),g,p)
    def mar(s,at,f,g,p=0):
        x=np.arange(int(.45*SR))/SR; s.add(at,(np.sin(2*np.pi*f*x)*np.exp(-x*9)+.35*np.sin(2*np.pi*f*3.98*x)*np.exp(-x*32))*np.clip(x/.002,0,1),g,p)
    def kick(s,at,g):
        x=np.arange(int(.22*SR))/SR; s.add(at,np.sin(2*np.pi*(48*x+9*(1-np.exp(-x*28))/1))*np.exp(-x*17),g)
    def hat(s,at,g,d=.05,p=0):
        x=np.arange(int(d*SR))/SR; s.add(at,s.f(s.rng.normal(size=len(x)),7000,'high')*np.exp(-x*75),g,p)
    def pad(s,at,fs,d,g):
        x=np.arange(int(d*SR))/SR; e=np.clip(x/.5,0,1)*np.clip((d-x)/.5,0,1)
        for j,f in enumerate(fs):
            for det,p in((-.5,-.5),(.5,.5)): s.add(at,sum(np.sin(2*np.pi*(f+det)*h*x+j)/h**2 for h in(1,2,3))*e,g,p)
    def whoosh(s,at,g=.16,d=.45):
        x=np.arange(int(d*SR))/(d*SR); s.add(at-d*.4,s.f(s.rng.normal(size=len(x)),[700,5000],'band')*np.sin(np.pi*x)**2,g)
    def slide(s,at,a,b,d,g):
        n=int(d*SR); x=np.arange(n)/n; s.add(at,np.sin(2*np.pi*np.cumsum(a*(b/a)**x)/SR)*np.sin(np.pi*x)**.6,g)
    def done(s):
        e=np.abs(s.v); k=int(.12*SR); c=np.cumsum(np.concatenate([np.zeros(k),e])); e=(c[k:]-c[:-k])/k; g=1-.5*np.clip(e/.08,0,1); v=s.f(s.v,80,'high')*.95
        m=np.tanh(np.stack([s.L*g+v,s.R*g+v],1)*1.05); sf.write(s.P+'work/mix_raw.wav',m*.89/np.abs(m).max(),SR)
n=lambda m:440*2**((m-69)/12)


def gut():
    D=44.6; m=M('projects/gut-food/',D); b=60/108; ch=[[48,60,64,67],[45,60,64,69],[41,60,65,69],[43,59,62,67]]
    for q in range(int(D/(4*b))+1):
        c=ch[q%4]; t0=q*4*b; dark=18.4<t0+.5<22.6; end=t0>35.5; soft=t0>40.2
        if dark: c=[45,57,60,64] if q%2 else [44,56,59,64]
        m.pad(t0,[n(x) for x in c[1:]],4*b+.5,.026 if end else .016)
        for j,s in enumerate((1,0,2,0,3,0,2,1)):
            a=t0+j*b/2
            if s and a<D-2.2: m.mar(a,n(c[s]+12),(.05 if soft else .075) if end else .095,(-.3,.3)[j%2])
        for j in range(4):
            a=t0+j*b
            if soft or a>D-3: continue
            if j%2==0: m.pluck(a,n(c[0]-12 if c[0]>44 else c[0]),.18,.5,0,(1,.5,.2)); (not end) and m.kick(a,.26)
            elif not end: m.hat(a,.12,.09)
            if not end and not dark: m.hat(a+b/2,.05)
    def chomp(at,g=.14,p=0):
        x=np.arange(int(.09*SR))/SR; m.add(at,m.f(m.rng.normal(size=len(x)),[500,2600],'band')*np.exp(-x*45),g,p); m.add(at,np.sin(2*np.pi*(260-900*x)*x)*np.exp(-x*40),g*.8,p)
    def bub(at,f,g=.07):
        m.slide(at,f,f*1.9,.11,g)
    for i in range(10): chomp(2.7+i*.35,.12,(-.3,.3)[i%2])
    for i in range(7): chomp(19.2+i*.5,.12,(-.3,.3)[i%2])
    for i in range(8): chomp(13.05+i*.2,.2)
    for i in range(16): bub(7.2+i*.27+m.rng.random()*.1,300+m.rng.random()*500,.04)
    for i in range(14): bub(14.9+i*.25,420+m.rng.random()*500,.05)
    for a in(7.05,11.65,14.05,18.5,22.9,27.15,33.1,35.95): m.whoosh(a,.17)
    m.slide(19.4,420,170,2.6,.05)
    for i,a in enumerate((24.25,24.6,25.15,25.65,26.35)): m.kick(a+.04,.6); m.mar(a+.05,n(72+[0,2,4,7,12][i]),.2)
    for i in range(3): m.kick(27.5+i*.16,.4)
    for i in range(6): bub(30.8+i*.2,500+i*70,.08); m.mar(30.85+i*.2,n(72+[0,2,4,7,9,12][i]),.12)
    for i in range(4): m.mar(33.5+i*.22,n(67+i*3),.16)
    x=np.arange(int(1.2*SR))/SR; m.add(34.6,m.f(m.rng.normal(size=len(x)),[600,2400],'band')*np.sin(np.pi*x/1.2)**.6*(1+.5*np.sin(2*np.pi*(8+6*x)*x)),.09)
    for i in range(6): bub(36.0+i*.1,380+i*60,.06)
    for i,f in enumerate((72,76,79,84)): m.pluck(40.7+i*.42,n(f),.09,2.6,(-.3,.3)[i%2])
    f=np.clip((D-np.arange(m.N)/SR)/2.6,0,1); m.L*=f; m.R*=f
    m.done()
gut()
