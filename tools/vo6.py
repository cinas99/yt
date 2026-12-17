import sys,glob,json,numpy as np; sys.path.insert(0,'projects'); sys.path.insert(0,'.')
import vo2, sherpa_onnx as so
from scipy.signal import resample_poly
d=glob.glob('/tmp/voice/kk/kokoro*')[0]
K=so.OfflineTts(so.OfflineTtsConfig(model=so.OfflineTtsModelConfig(kokoro=so.OfflineTtsKokoroModelConfig(model=d+'/model.onnx',voices=d+'/voices.bin',tokens=d+'/tokens.txt',data_dir=d+'/espeak-ng-data',lexicon='/tmp/voice/lex.txt,'+d+'/lexicon-zh.txt'),num_threads=2)))
def tts(txt,sid,path,speed):
    r=K.generate(txt,sid=sid,speed=speed); a=resample_poly(np.array(r.samples),147,160); e=np.where(np.abs(a)>.012)[0]; return a[max(0,e[0]-250):e[-1]+1300]
vo2.tts=tts
_D=vo2.Decoder
def Dec(**k):
    x=_D(**k)
    for w,p in(("karman","K AA R M AA N"),("eustace","Y UW S T AH S"),("stretchy","S T R EH CH IY"),("barnham","B AA R N AH M"),("villi","V IH L AY"),("pyrite","P AY R AY T"),("mucus","M Y UW K AH S"),("stratosphere","S T R AE T AH S F IH R")):
        try: x.add_word(w,p,True)
        except RuntimeError: pass
    return x
vo2.Decoder=Dec
import re
A=[("q","What happens after you swallow?",1.8),
("bite","You take a bite, and then you forget all about it. But that bite has just started a journey. It can take anywhere from half a day, to more than two days.",1.2),
("go","Let's go with it. Slowly.",1.8),
("mouth","It starts in your mouth. Teeth break the bread apart, and saliva is already working on the starch.",1.3),
("swal","Then you swallow, and muscles take over. They squeeze the food down in a wave, a bit like toothpaste in a tube.",.9),
("up","It isn't gravity doing the work. You could even swallow upside down.",1.7),
("stom","Next, the stomach. A stretchy bag of muscle, filled with acid that's strong enough to burn skin.",1.0),
("coat","So why doesn't it burn you? Because the wall wears a coat. A thick layer of mucus.",1.2),
("soup","For the next few hours, the stomach churns. And slowly, your bite turns into soup.",1.8),
("small","Then comes the longest stretch, the small intestine. This is where most of your food actually becomes you.",1.1),
("villi","The walls are covered in tiny fingers, called villi. Sugars, proteins and fats pass through them, and into your body.",1.4),
("court","Many textbooks say that your gut, spread out flat, would cover a tennis court. But in 2014, two scientists in Sweden measured it again.",.8),
("half","It's closer to half a badminton court.",1.8),
("large","About six hours in, what's left reaches the large intestine. And here, something else takes over.",1.1),
("tril","You carry around 38 trillion bacteria, and most of them live right here. Together, they weigh about as much as an apple.",1.5),
("fiber","What they want is the one thing you can't digest. Fiber.",1.0),
("scfa","They turn it into short chain fatty acids, which help feed the cells of your gut wall.",1.2),
("mice","And without fiber? In mice, the bacteria began eating the protective mucus instead.",1.7),
("help","So, what helps? Beans, whole grains, vegetables, fruit and nuts. Many different plants, not just one.",1.2),
("ferm","Fermented foods may help too. In a ten week study at Stanford, they increased the variety of gut microbes.",1.2),
("slow","And there's no rush. Add fiber a little at a time.",1.7),
("blue","So how long does the whole trip take? In one study, people ate bright blue muffins, and waited.",1.0),
("hrs","For some, it took less than fourteen hours. For others, more than fifty eight.",1.0),
("time","There's no single right answer. Every body keeps its own time.",1.9),
("rem","But the next time you take a bite, remember. You're not only feeding yourself.",1.0),
("world","You're feeding a whole world, that you'll never see.",7.0)]
B=[("q","What did we invent first?",1.8),
("think","It's easy to think of the wheel. Or fire. But by then, we'd already been inventing for a very long time.",1.2),
("day","So let's squeeze the whole story into a single day. From midnight, to midnight.",1.8),
("kenya","The day begins three point three million years ago, near a lake in Kenya. Someone picks up a stone, and strikes it against another.",1.0),
("edge","A piece breaks off, and the edge is sharp. These are the oldest stone tools ever found.",1.2),
("who","And whoever made them probably wasn't quite human. The oldest known fossils of our own genus are half a million years younger.",1.5),
("slow","Then, for most of the day, not much seems to change. The sun rises. The sun sets. And the stones get slowly better.",1.6),
("fire","By evening, people have known fire for a long time. But using a flame is one thing. Making one is another.",1.0),
("spark","The earliest evidence of that comes from Barnham, in England. Four hundred thousand years ago, someone seems to have struck flint against pyrite, and caught the spark.",1.0),
("nine","On our clock, it's already five past nine.",1.8),
("needle","At twenty two minutes to midnight, a needle. It was made from bird bone, in a cave in Siberia, about fifty thousand years ago.",1.0),
("eye","It even has an eye, for the thread. Sewn clothes keep out the cold. And that opens up new places to live.",1.6),
("flute","A few minutes later, music. A flute, made from the wing bone of a vulture, around forty thousand years old.",1.0),
("hear","It can't feed anyone. It can't keep anyone warm. Somebody just wanted to hear it.",2.0),
("pot","Nine minutes to midnight. Pots. In a cave in China, people were shaping clay around twenty thousand years ago. That's long before farming.",1.6),
("wheel","And the wheel? It arrives with less than two and a half minutes left.",1.1),
("poland","One of the oldest pictures of a wagon is scratched into a clay pot, found in Poland. It's about five and a half thousand years old.",1.1),
("axle","Why so late? The wheel wasn't the hard part. The axle was. Both had to be carved almost perfectly round, and smooth.",1.6),
("write","A few seconds later, writing. And some of the first texts aren't poems, or prayers. One of them counts beer, handed out to workers.",1.8),
("rest","Everything after that fits into about two minutes. Pyramids. Cathedrals. Engines. Electric light.",1.0),
("phone","The smartphone arrives half a second before midnight.",2.0),
("kitchen","But look around your kitchen. A sharp knife. A flame. A pot.",1.0),
("old","Some of our oldest ideas are the ones we still use every day.",1.8),
("first","So, what did we invent first? As far as we know, a sharp edge.",1.0),
("never","And after that, we never stopped.",7.0)]
NUM={'2014':'twenty fourteen','38':'thirty eight'}
CAP={'three point three million':'3.3~3 million','Four hundred thousand':'400,000~3','twenty two':'22~2','fifty thousand':'50,000~2','forty thousand':'40,000~2','twenty thousand':'20,000~2','fourteen hours':'14 hours','fifty eight':'58~2','short chain':'short-chain~2','ten week':'10-week~2'}
def prep(L,x=0):
    o=[]
    for i,t,g in L:
        say=t; cap=t
        for a,b in NUM.items():
            if a in say: say=say.replace(a,b); cap=cap.replace(a,f'{a}~{len(b.split())}')
        for a,b in CAP.items(): cap=cap.replace(a,b)
        cap=re.sub(r'~(\d+)([,.?!]+)',r'\2~\1',cap); o.append((i,say,cap,g+(x if g<6 else 0)))
    return o
lex={l.split(' ',1)[0] for l in open('/tmp/voice/lex.txt')}
miss=sorted({w for _,s,_,_ in prep(A)+prep(B) for w in re.findall(r"[a-z']+",s.lower()) if w not in lex})
print('missing',miss)
if not miss or '--go' in sys.argv:
    vo2.build('projects/one-bite/',prep(A,.45),3,.90,10,True); vo2.build('projects/first-inventions/',prep(B,.15),3,.90,10,True)

    for q in ('one-bite','first-inventions'):
        P='projects/'+q+'/'; ln=json.load(open(P+'work/lines.json')); D=round(ln[-1]['e']+7.2,2)
        open(P+'captions.ts','a').write('\nexport const L: Record<string,{s:number;e:number}> = '+json.dumps({l['id']:dict(s=l['s'],e=l['e']) for l in ln})+';\nexport const DUR='+str(D)+';\n'); print(q,D,' '.join(f"{l['id']}:{l['s']:.1f}-{l['e']:.1f}" for l in ln))
