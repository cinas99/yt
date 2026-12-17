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



def space():
    D=179.23; m=M('projects/how-far-is-space/',D); N=m.N; T=np.arange(N)/SR; rng=m.rng
    alt=lambda a,z,f=1.5: np.clip((T-a)/f,0,1)*np.clip((z-T)/f,0,1)
    def bed(band,env,g,mod=0.0,rate=.11):
        for side in (0,1):
            x=m.f(rng.normal(size=N),band,'band')*env*(1-mod+mod*np.sin(2*np.pi*rate*T+side*1.3)); (m.L if side==0 else m.R).__iadd__(x*g)
    # slow harmony, 8 s per chord
    ch=[[38,57,62,66,69],[35,54,62,66,71],[43,55,62,67,71],[45,57,61,64,69],[38,57,62,66,74],[42,54,61,66,69],[43,59,62,67,74],[45,57,62,64,69]]
    b=8.0
    for q in range(int(D/b)+1):
        c=ch[q%8]; t0=q*b; hi=t0>96; g=.030 if hi else .022
        m.pad(t0,[n(x) for x in c[1:]],b+1.6,g); m.pad(t0,[n(c[0])],b+1.4,.034)
        if hi: m.pad(t0,[n(c[3]+12),n(c[4]+12)],b+1.6,.010)
        if 2<t0<D-14:
            seq=(1,3,4,2) if q%2 else (2,4,3,1)
            for j,s in enumerate(seq): m.pluck(t0+j*2.0+.02,n(c[s]+12),.060 if not hi else .05,2.6,(-.4,.4)[j%2],(1,.35,.12,.05))
            if 26<t0<96 and q%2==0:
                for j in range(8): m.pluck(t0+j*1.0+.5,n(c[1+j%4]+24),.016,1.2,(-.6,.6)[j%2],(1,.2))
    # real-world sounds that thin out with height
    sea=alt(12.5,27,2.5); bed([250,1400],sea,.10,.45,.13)
    bed([180,900],alt(24.5,43,3),.085,.35,.09); bed([260,1100],alt(40,53,2),.14,.4,.17)
    plane=alt(50.2,61,2.2); bed([80,320],plane,.30,.12,.6)
    bed([200,700],alt(59,97,4)*np.clip(1-(T-60)/45,.25,1),.05,.3,.07)
    car=alt(3.8,10.2,.8); ph=np.cumsum(70+45*np.clip((T-4)/5,0,1))/SR; m.L+=.05*car*np.sin(2*np.pi*ph)*(1+.4*np.sin(4*np.pi*ph)); m.R+=.05*car*np.sin(2*np.pi*ph+.4); bed([300,1600],car,.05)
    fall=alt(91,95,.9); bed([350,2600],fall,.20,.2,.5)
    for a in (25.7,34.5,41.1,51.1,59.7,73.1,81.5,116.6):
        x=np.arange(int(1.9*SR))/(1.9*SR); m.add(a-.3,m.f(rng.normal(size=len(x)),[250,2200],'band')*np.sin(np.pi*x)**2,.10)
    for a in (30.25,32.65):
        x=np.arange(int(3.2*SR))/SR; m.add(a,m.f(rng.normal(size=len(x)),170,'low')*np.exp(-x*1.3)*np.clip(x/.03,0,1)*(1+.5*np.sin(2*np.pi*3.1*x)),.85)
    def ping(a,f,g=.10): m.pluck(a,n(f),g,2.4,0,(1,.3,.1))
    for a,f in((8.6,81),(18.7,74),(35.9,78),(44.3,81),(48.2,74),(56.8,78),(69.7,81),(77.8,74),(87.2,81),(106.3,71),(137.5,81),(156.1,83)): ping(a,f)
    for i in range(34): m.slide(77+i*.15+rng.random()*.05,380+rng.random()*500,900+rng.random()*500,.1,.03)
    m.kick(94.9,.7); x=np.arange(int(.5*SR))/SR; m.add(94.85,m.f(rng.normal(size=len(x)),[200,1500],'band')*np.exp(-x*8),.35)
    for i in range(15):
        a=110.6+i*.36+(i%3)*.14; x=np.arange(int(.9*SR))/SR; m.add(a,m.f(rng.normal(size=len(x)),[2200,6500],'band')*np.sin(np.pi*x/.9)**1.5,.028,rng.random()*1.4-.7)
    for f,g in((62,.10),(69,.08),(74,.07),(81,.04)): m.pluck(121.2,n(f),g,5,0,(1,.4,.15))
    for i in range(22): m.pluck(133+i*.38,n((86,90,93,95,98)[i%5]),.016,1.8,rng.random()*1.6-.8,(1,.1))
    for i,f in enumerate((62,66,69,74,78)): m.pluck(168+i*.32,n(f),.10,4.5,(-.3,.3)[i%2],(1,.35,.12))
    for i,f in enumerate((50,62,69,74)): m.pluck(172.9+i*.06,n(f),.11,6,0,(1,.3,.1))
    e=np.clip(T/1.2,0,1)*np.clip((D-T)/4.2,0,1); m.L*=e; m.R*=e
    m.done()
space()
