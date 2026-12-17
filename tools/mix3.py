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

def tflight():
    m=M('projects/time-travel-flight/',33.0); bars=8; b=33.0/(bars*2*4); ch=[[45,57,60,64],[41,57,60,65],[48,60,64,67],[43,59,62,67]]
    for q in range(bars*2):
        c=ch[q%4]; t0=q*4*b; m.pad(t0,[n(x) for x in c[1:]],4*b+.35,.02)
        for j in range(8):
            m.pluck(t0+j*b/2,n(c[0]-12+(12 if j%2 else 0)),.085,.35,0,(1,.6,.3,.15)); m.hat(t0+j*b/2,.06 if j%2 else .03,.05,.3 if j%2 else -.3)
        for j in (0,2): m.kick(t0+j*b,.3)
        for j,s in enumerate((3,1,2,3)): m.pluck(t0+j*b+b*.5,n(c[s]+12),.05,.8,(-.5,.5)[j%2])
    def flap(at,d=.5,g=.16):
        for i in range(int(d/.034)): m.hat(at+i*.034+m.rng.random()*.008,g*(.6+.5*m.rng.random()),.03,m.rng.random()*.6-.3)
    for a,d in((.05,.45),(4.3,.85),(6.5,.5),(7.6,.5),(14.1,.2),(17.35,.65),(19.02,.6),(23.05,.5),(24.55,.55),(29.7,.9),(31.95,.45)): flap(a,d)
    for a in(5.5,14.1,26.0,29.4): m.whoosh(a,.2)
    m.slide(12.4,300,900,1.0,.04); m.pluck(13.35,n(81),.14,1.6); m.slide(17.35,900,220,.8,.08); m.kick(17.95,.7)
    for a in(20.9,): [m.pluck(a+i*.07,n(f),.11,1.2) for i,f in enumerate((69,72,76))]
    for at in(26.25,27.9):
        for i in range(9):
            x=np.arange(int(.5*SR))/SR; m.add(at+i*.16,m.f(m.rng.normal(size=len(x)),[300,4500],'band')*np.exp(-x*9),.11,m.rng.random()*1.2-.6)
    m.done()
def stars():
    m=M('projects/closest-to-stars/',31.2); bars=13; b=31.2/(bars*4); ch=[[50,62,66,69],[47,62,66,71],[43,62,67,71],[45,61,64,69]]
    for q in range(bars):
        c=ch[q%4]; t0=q*4*b; night=25.0<t0+.1<28.3; m.pad(t0,[n(x) for x in c[1:]],4*b+.4,.032 if night else .02)
        for j,s in enumerate((1,2,3,2,1,3,2,3)): m.mar(t0+j*b/2,n(c[s]+(24 if night else 12)),.06,(-.35,.35)[j%2])
        if not night:
            for j in range(4): (m.kick(t0+j*b,.28) if j%2==0 else m.hat(t0+j*b,.12,.08)); m.hat(t0+j*b+b/2,.05)
        for j in(0,2): m.pluck(t0+j*b,n(c[0]-12),.17,.7,0,(1,.5,.2))
    for a in(6.65,17.35,25.4,28.45): m.whoosh(a,.2)
    m.kick(2.6,.9); m.hat(2.6,.3,.1); m.slide(4.4,260,620,1.1,.05); m.mar(4.72,n(81),.18)
    m.slide(8.6,180,700,1.4,.05); m.slide(9.5,140,260,.5,.12); m.mar(11.07,n(81),.2); m.kick(14.95,.5); m.mar(16.27,n(86),.18)
    m.slide(18.1,520,300,.5,.06); x=np.arange(int(1.5*SR))/(1.5*SR); m.add(22.15,m.f(m.rng.normal(size=len(x)),160,'low')*np.sin(np.pi*x)**.5,1.0); m.slide(22.2,180,540,1.3,.07); [m.pluck(23.6+i*.06,n(f),.12,1.4) for i,f in enumerate((74,78,81))]
    for a in(26.0,27.0): m.slide(a,2400,1200,.55,.03)
    [m.pluck(25.9+i*.11,n(f),.08,2.2,(-.4,.4)[i%2]) for i,f in enumerate((86,90,93,98))]
    m.mar(28.5,n(74),.22); m.mar(28.85,n(78),.22); [m.pluck(30.25+i*.05,n(f),.1,1) for i,f in enumerate((74,78,81))]
    m.done()
tflight(); stars()
