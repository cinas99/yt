import re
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



import json
def setup(slug):
    P=f'projects/{slug}/'; ln=json.load(open(P+'work/lines.json')); D=round(ln[-1]['e']+7.2,2); m=M(P,D); m.D=D; m.S={l['id']:l['s'] for l in ln}; m.E={l['id']:l['e'] for l in ln}
    m.T=np.arange(m.N)/SR
    def word(w,i): 
        for l in ln:
            if l['id']==i:
                for x in l['w']:
                    if re.sub('[^a-z0-9]','',x['w'].lower())==w: return x['s']
        raise KeyError(w)
    m.W=word
    m.env=lambda a,z,f=1.5: np.clip((m.T-a)/f,0,1)*np.clip((z-m.T)/f,0,1)
    def bed(band,env,g,mod=0.0,rate=.11):
        a=max(0,int(np.argmax(env>0))); z=m.N-int(np.argmax(env[::-1]>0))
        for side in (0,1):
            x=m.f(m.rng.normal(size=z-a),band,'band' if isinstance(band,list) else 'low')*env[a:z]*(1-mod+mod*np.sin(2*np.pi*rate*m.T[a:z]+side*1.3)); (m.L if side==0 else m.R)[a:z]+=x*g
    m.bed=bed
    def burst(at,band,d,g,dec=9,p=0): x=np.arange(int(d*SR))/SR; m.add(at,m.f(m.rng.normal(size=len(x)),band,'band')*np.exp(-x*dec)*np.clip(x/.003,0,1),g,p)
    m.burst=burst
    def sweep(at,g=.09,d=1.9): x=np.arange(int(d*SR))/(d*SR); m.add(at,m.f(m.rng.normal(size=len(x)),[250,2000],'band')*np.sin(np.pi*x)**2,g)
    m.sweep=sweep
    def crackle(a,z,g,rate=9):
        for _ in range(int((z-a)*rate)): m.burst(a+m.rng.random()*(z-a),[900,6500],.05,g*(.3+m.rng.random()),90,m.rng.random()*1.2-.6)
    m.crackle=crackle
    def bub(a,z,n,g,lo=260,hi=700):
        for _ in range(n): f=lo+m.rng.random()*(hi-lo); m.slide(a+m.rng.random()*(z-a),f,f*1.9,.07+m.rng.random()*.07,g*(.5+m.rng.random()*.7))
    m.bub=bub
    return m
def finish(m,out=4.6):
    e=np.clip(m.T/1.0,0,1)*np.clip((m.D-m.T)/out,0,1); m.L*=e; m.R*=e; m.done()
def harmony(m,ch,b,hi,quiet,bright=.056,octv=12,stop=12):
    for q in range(int(m.D/b)+1):
        c=ch[q%len(ch)]; t0=q*b; h=hi(t0); m.pad(t0,[n(x) for x in c[1:]],b+1.6,.028 if h else .021); m.pad(t0,[n(c[0])],b+1.4,.034)
        if h: m.pad(t0,[n(c[3]+12),n(c[4]+12)],b+1.6,.009)
        if 1.5<t0<m.D-stop and not quiet(t0):
            for j,s in enumerate((1,3,4,2) if q%2 else (2,4,3,1)): m.pluck(t0+j*b/4+.02,n(c[s]+octv),bright,2.4,(-.4,.4)[j%2],(1,.35,.12,.05))
def food():
    m=setup('one-bite'); S,E,Wd=m.S,m.E,m.W
    ch=[[43,55,59,62,69],[40,55,59,64,71],[48,55,60,64,67],[38,57,62,66,69],[43,55,62,67,71],[47,54,59,62,66],[48,55,60,64,71],[38,55,57,62,66]]
    harmony(m,ch,7.0,lambda t:S['small']-3<t<S['court']-4 or t>S['large']-4 and t<S['fiber'] or t>S['rem']-3,lambda t:False)
    for q in range(int((S['court']-S['small'])/.875)): m.pluck(S['small']-1+q*.875,n((79,83,86,88,86,83)[q%6]),.014,1.4,(-.6,.6)[q%2],(1,.2))
    for q in range(int((S['mice']-S['large']-2)/.875)): m.mar(S['large']+q*.875,n((67,71,74,79,76,71)[q%6]),.026,(-.5,.5)[q%2])
    for q in range(int((S['blue']-S['help']-1)/.875)): m.mar(S['help']-.5+q*.875,n((67,74,71,76,74,79)[q%6]),.03,(-.5,.5)[q%2])
    for a in (S['mouth'],S['swal'],S['stom'],S['coat'],S['soup'],S['small'],S['court'],S['large'],S['fiber'],S['scfa'],S['help'],S['ferm'],S['slow'],S['blue'],S['rem']): m.sweep(a-1.5,.075)
    for a in (Wd('teeth','mouth')+.35,Wd('break','mouth')+.2,Wd('apart','mouth')+.25):
        for i in range(9): m.burst(a+i*.012+m.rng.random()*.02,[700,5200],.09,.16*(1-i*.08),38)
    for a in (Wd('working','mouth'),Wd('starch','mouth')): m.burst(a,[300,1400],.12,.13,26)
    m.slide(S['swal']+.9,260,90,.35,.16); m.slide(S['up']+.6,250,95,.35,.13); m.slide(Wd('upside','up')-.7,180,420,1.5,.05)
    for a,z in((S['stom']-1,S['coat']-.2),(S['soup']-.8,S['small']-.4)): m.bed([70,340],m.env(a,z,1),.22,.4,.22); m.bub(a+.5,z,int((z-a)*5),.05,120,380)
    for i in range(26): m.slide(S['coat']-.5+i*.24+m.rng.random()*.1,1100+m.rng.random()*600,700,.09,.016)
    m.pluck(Wd('wears','coat'),n(79),.09,2.4); m.bed([200,900],m.env(S['court']-1,S['large']-.8,1.2),.02,.3)
    for i in range(16):
        a=S['court']+i*.78+m.rng.random()*.5
        for j in range(3): m.slide(a+j*.09,2600+m.rng.random()*900,3500,.06,.009)
    m.whoosh(Wd('cover','court')-.4,.16,1.5); m.whoosh(S['half']-.1,.16,1.3); m.pluck(S['half']+.5,n(79),.10,2.6)
    m.bed([90,480],m.env(S['large']-1,S['help']-1,1.5),.10,.35,.13); m.bub(S['large']-.5,S['help']-1.5,110,.022,300,900)
    a=Wd('together','tril'); [m.burst(a-.4+i*.03,[1500,6000],.03,.05,80) for i in range(50)]; m.pluck(Wd('apple','tril'),n(74),.11,2.6)
    for i in range(20): m.pluck(S['fiber']-.4+i*.24,n((86,91,95,98,90)[i%5]),.016,1.6,m.rng.random()*1.6-.8,(1,.1))
    for i in range(22): m.pluck(S['scfa']+.4+i*.24,n((83,86,90,95)[i%4]),.018,1.5,m.rng.random()*1.6-.8,(1,.1))
    m.pad(S['mice']-.2,[n(47),n(50),n(54)],S['help']-S['mice'],.03)
    for w,f in (('beans',74),('grains',76),('vegetables',79),('fruit',83),('nuts',86)): m.pluck(Wd(w,'help'),n(f),.085,2)
    m.bub(S['ferm']-.4,S['slow']-.6,60,.03,500,1300)
    for i in range(5): m.slide(S['slow']-.4+i*.75,300+i*70,620+i*110,.4,.035)
    t0=S['blue']-.6; i=0
    while t0<S['rem']-1: m.burst(t0,[1800,5200],.03,.055 if i%2 else .075,110,.3); t0+=.5 if not S['hrs']-1<t0<E['hrs'] else .25; i+=1
    for w in ('14','58'): m.pluck(Wd(w,'hrs'),n(79 if w=='14' else 74),.09,2.4)
    for i in range(26): m.pluck(S['rem']+i*.42,n((83,86,90,91,95)[i%5]),.014,1.8,m.rng.random()*1.6-.8,(1,.1))
    z=E['world']+.5
    for i,f in enumerate((55,62,67,71,74,79)): m.pluck(z+i*.22,n(f),.10,4.6,(-.3,.3)[i%2],(1,.35,.12))
    finish(m)
def inv():
    m=setup('first-inventions'); S,E,Wd=m.S,m.E,m.W
    ch=[[38,57,62,65,69],[36,55,60,64,67],[41,53,60,65,69],[43,55,58,62,67],[38,57,62,65,72],[46,53,58,62,65],[41,57,60,65,69],[45,55,57,62,64]]
    harmony(m,ch,8.0,lambda t:t>S['rest']-5 or S['day']-4<t<S['kenya']-4,lambda t:S['flute']-5<t<S['pot']-4,.05)
    def drum(at,g): 
        x=np.arange(int(.5*SR))/SR; m.add(at,np.sin(2*np.pi*(82*x+7*(1-np.exp(-x*22))))*np.exp(-x*10),g); m.burst(at,[300,1200],.05,g*.25,60)
    def drums(a,z,st,g):
        i=0
        while a<z: drum(a,g*(1,.45,.7,.45)[i%4]); a+=st; i+=1
    drums(S['kenya']-1,S['who']-1.2,1.0,.11); drums(S['slow']-.5,S['fire']-1,.5,.11); drums(S['wheel']-1,S['poland']-1,.5,.12); drums(S['rest']-.8,S['phone']-.2,.25,.10)
    for a in (S['think'],S['day'],S['kenya'],S['who'],S['slow'],S['fire'],S['spark'],S['needle'],Wd('sewn','eye'),S['flute'],S['pot'],S['wheel'],S['poland'],S['axle'],S['write'],S['rest'],S['phone'],S['kitchen'],S['first']): m.sweep(a-1.4,.07)
    for i in range(24): m.burst(Wd('midnight','day')-.3+i*(E['day']-Wd('midnight','day')+.4)/24,[1800,5200],.03,.07,110)
    def clack(a,g=1):
        m.burst(a,[900,7000],.09,.55*g,55); x=np.arange(int(.12*SR))/SR; m.add(a,(np.sin(2*np.pi*1900*x)+.6*np.sin(2*np.pi*3150*x))*np.exp(-x*60),.10*g)
    h=Wd('strikes','kenya'); [clack(a) for a in (h,h+1.15)]; b=Wd('breaks','edge'); clack(b,1.2); [m.burst(b+.12+i*.06,[1500,7000],.04,.12,70) for i in range(6)]
    m.pluck(Wd('sharp','edge'),n(86),.07,2.6,0,(1,.5,.3,.2))
    m.bed([250,1100],m.env(S['day']-1,S['fire']-1,2),.028,.5,.12)
    for a,f in ((Wd('tools','edge'),74),(Wd('fossils','who'),77),(Wd('half','who'),81)): m.pluck(a,n(f),.07,2.4)
    nt=m.env(S['fire']-1,S['needle']-1.2,1.5); x=np.sin(2*np.pi*4300*m.T)*np.clip(np.sin(2*np.pi*17*m.T),0,1)*(np.sin(2*np.pi*.9*m.T)>.1)*nt; m.L+=x*.007; m.R+=np.roll(x,9000)*.007
    m.crackle(Wd('fire','think')-.2,S['day']-.8,.16); m.crackle(S['fire']-.8,S['spark']-.9,.2); li=Wd('caught','spark')
    for a in (Wd('struck','spark'),Wd('pyrite','spark'),li-.1): clack(a,.8); [m.burst(a+.02+i*.03,[3000,9000],.03,.07,90) for i in range(9)]
    m.crackle(li+.8,S['needle']-1,.2); m.bed([90,500],m.env(li+.3,S['needle']-1,1.6),.13,.3,.7); m.bed([90,500],m.env(S['fire']-1,S['spark']-.8,1),.10,.3,.7)
    a=S['needle']+.3
    while a<Wd('sewn','eye')-.8: m.burst(a+.3,[1400,5000],.28,.045,9); m.slide(a+.62,500,900,.12,.012); a+=.95
    m.bed([300,1400],m.env(Wd('sewn','eye')-1.2,S['flute']-.6,1.4),.085,.5,.17)
    a=Wd('sewn','eye')-.6
    while a<S['flute']-1: m.burst(a,[500,2600],.13,.06,20); a+=.42
    m.crackle(S['flute']-.8,S['pot']-1,.10,6)
    def flute(at,f,d,g):
        x=np.arange(int(d*SR))/SR; e=np.clip(x/.09,0,1)*np.clip((d-x)/.22,0,1); v=1+.004*np.sin(2*np.pi*4.9*x)*np.clip(x/.4,0,1); ph=2*np.pi*np.cumsum(f*v)/SR
        y=(np.sin(ph)+.22*np.sin(2*ph)+.07*np.sin(3*ph))*e+.10*m.f(m.rng.normal(size=len(x)),[f*.8,f*2.4],'band')*e
        for dl,gg,p in((0,1,0),(.27,.34,-.5),(.55,.2,.5),(.9,.1,0)): m.add(at+dl,y,g*gg,p)
    a=Wd('music','flute')+.3
    for f,d in((74,.9),(77,.5),(79,1.3),(77,.5),(74,.6),(72,1.4),(69,.6),(72,.6),(74,1.7),(77,.5),(81,1.2),(79,.6),(77,.6),(74,1.9)):
        if a<S['pot']-1.2: flute(a,n(f),d,.085); a+=d+(.25 if d>1.2 else .02)
    m.bed([250,1200],m.env(S['pot']-1,S['wheel']-1,1.5),.022,.4); m.crackle(S['pot']-.5,S['wheel']-1,.07,6)
    for i in range(13): m.slide(S['pot']+.6+i*.4,170+i*14,200+i*16,.25,.05)
    m.bed([60,300],m.env(S['wheel']-1.1,S['wheel']+2.6,.8),.30,.35,2.2); m.bed([60,300],m.env(S['axle']-1,Wd('axle','axle')-.4,.8),.20,.35,2.2)
    for a in (Wd('poland','poland'),Wd('less','wheel')): m.pluck(a,n(81),.08,2.5)
    drum(Wd('axle','axle')+.1,.22); clack(Wd('smooth','axle')+.75,.5); drum(Wd('smooth','axle')+.78,.22)
    for i in range(10): m.burst(S['write']+.3+i*.62,[350,1900],.09,.20,30)
    m.pluck(Wd('beer','write'),n(77),.09,2.6)
    for w,f in (('pyramids',62),('cathedrals',65),('engines',69),('electric',74)):
        drum(Wd(w,'rest'),.34); m.whoosh(Wd(w,'rest')-.1,.14,.6)
        for j in (0,7,12): m.pluck(Wd(w,'rest'),n(f+j),.075,2.6)
    a=Wd('engines','rest')
    for i in range(7): m.burst(a+i*.19,[200,1600],.14,.17,22)
    c=Wd('smartphone','phone')+.25
    for f,g in((62,.10),(74,.08),(81,.05)): m.pluck(c,n(f),g,5,0,(1,.5,.3,.2))
    m.bed([500,3000],m.env(S['kitchen']-.8,S['first']-1,1),.016)
    for w,f in (('knife',74),('flame',77),('pot',81)): m.pluck(Wd(w,'kitchen'),n(f),.085,2.2)
    z=E['never']+.6
    for i,f in enumerate((50,57,62,66,69,74)): m.pluck(z+i*.24,n(f),.10,4.6,(-.3,.3)[i%2],(1,.35,.12))
    m.pad(z-.3,[n(50),n(57),n(62),n(66)],6.5,.03)
    finish(m)

m=setup('hook-demo');m.sweep(0,.10,1.0)
for a,f in((.02,50),(1.04,74),(3.72,50)): 
    x=np.arange(int(.5*SR))/SR; m.add(a,np.sin(2*np.pi*(70*x+9*(1-np.exp(-x*22))))*np.exp(-x*8),.20); m.pluck(a,n(f+12),.07,2)
m.pad(0,[n(50),n(57),n(62)],3.2,.03);m.pad(2.8,[n(53),n(57),n(64)],4,.035);m.whoosh(2.6,.2,.7)
finish(m)
