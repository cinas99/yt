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
def flight():
    m=M('projects/shortest-flight/',56.5); b=60/104; ch=[[48,60,64,67],[45,57,60,64],[41,57,60,65],[43,59,62,67]]
    bars=int(53/(4*b))+1
    for q in range(bars):
        c=ch[q%4]; t0=q*4*b
        m.pad(t0,[n(x) for x in c[1:]],4*b+.4,.018)
        for j,s in enumerate((1,2,3,2,1,3,2,3)):
            if t0+j*b/2<52.4: m.pluck(t0+j*b/2,n(c[s]+12),.07,.5,(-.35 if j%2 else .35))
        for j in(0,2): 
            if t0+j*b<52.4: m.pluck(t0+j*b,n(c[0]-(0 if c[0]<46 else 12)+(0)),.2,.8,0,(1,.5,.2)); m.kick(t0+j*b,.22)
        for j in range(8):
            if q>1 and t0+j*b/2<52.4: m.hat(t0+j*b/2,.05 if j%2 else .025,.05,.3)
    # propeller bed
    x=np.arange(m.N)/SR; w=m.f(m.rng.normal(size=m.N),[90,420],'band')*(.6+.4*np.sin(2*np.pi*23*x)); e=np.zeros(m.N)
    for a,z in((0,6.1),(17.45,21.2),(29.6,33.9),(48.75,55)): e+=np.clip((x-a)/.3+(a==0),0,1)*np.clip((z-x)/.5,0,1)
    w*=np.clip(e,0,1)*np.where(x>53,np.exp(-(x-53)*1.6),1); m.L+=w*.16; m.R+=w*.16
    for a in(6.1,14.15,17.45,21.25,25.2,29.6,33.95,38.25,44.1,48.75): m.whoosh(a)
    for a,f in((8.7,76),(9.5,79),(12.2,84),(19.1,79),(31,79),(36.75,84),(42.6,84)): m.pluck(a,n(f),.12,.9)
    for i in range(9): m.mar(22.65+i*.12 if i<8 else 24.05,n(72+[0,2,4,5,7,9,11,12,16][i]),.1)
    for i in range(16): m.hat(35.2+i*.097,.1)
    for i in range(34): m.hat(39.2+i*.1,.07)
    for a in(45,45.6,46.2): m.pluck(a,n(91),.06,1.2,.3,(1,.6,.5,.3))
    for a in(53.0,53.12):
        x=np.arange(int(.3*SR))/SR; m.add(a,m.f(m.rng.normal(size=len(x)),[900,3500],'band')*np.exp(-x*16),.35)
    m.kick(53.02,.8); [m.pluck(53.05+i*.07,n(f),.13,2) for i,f in enumerate((60,64,67,72,76))]
    m.done()
def game():
    m=M('projects/czworki-promo/',29.34); b=60/116; ch=[[50,62,66,69],[55,62,67,71],[47,62,66,71],[45,61,64,69]]
    for q in range(int(29.3/(4*b))+1):
        c=ch[q%4]; t0=q*4*b
        for j,s in enumerate((1,0,2,3,0,2,3,0)):
            a=t0+j*b/2
            if s and not 15.6<a<18.6 and a<28.3: m.mar(a,n(c[s]+12),.1,(-.3 if j%2 else .3))
        for j in range(4):
            a=t0+j*b
            if not 15.6<a<18.6 and a<28.3:
                if j%2==0: m.kick(a,.32); m.pluck(a,n(c[0]-12),.2,.5,0,(1,.5,.2))
                else: m.hat(a,.16,.09)
                m.hat(a+b/2,.07)
    for i in range(3): m.mar(.28+i*.22,n(74+i*4),.16)
    for a,f in((2.55,74),(3.85,78),(5.4,81)): m.kick(a,.4); m.mar(a,n(f),.25); m.mar(a+.07,n(f+7),.18)
    m.slide(7.1,300,520,.6,.05)
    for i in range(16): m.mar(9.8+i*.045,n(62+[0,2,4,7,9,12,14,16,19,21,24,26,28,31,33,36][i]),.08)
    for a in(9.65,22.0,25.55): m.whoosh(a,.2)
    for i in range(12): m.mar(15.6+i*.25,n(69 if i%4==0 else 57),.2 if i%4==0 else .1)
    for i in range(4): m.mar(18.77+i*.12,n(69+i*2),.16)
    for a,f in((19.83,74),(21.08,76),(21.38,78),(21.68,81)): [m.mar(a+j*.05,n(f+o),.17) for j,o in enumerate((0,4,7))]
    m.kick(23.9,.5); m.hat(23.9,.3,.12); m.pluck(24.05,n(81),.14,1.6); m.mar(24.6,n(86),.2)
    for i in range(7): m.mar(25.68+i*.05,n(74+[0,2,4,7,9,12,16][i]),.13)
    m.kick(26.3,.5); m.mar(28.2,n(86),.25); [m.pluck(28.25+j*.04,n(f),.12,1) for j,f in enumerate((62,66,69,74))]
    m.done()
flight(); game()
