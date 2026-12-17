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
    for w,p in(("chimborazo","CH IH M B ER AA Z OW"),): x.add_word(w,p,True)
    return x
vo2.Decoder=Dec
A=[("hook","Stop eating fiber, and your gut bacteria might start eating you.","Stop eating fiber, and your gut bacteria might start eating you.",.35),
("mice","Well, the lining of your gut. That's what scientists saw in mice.","Well, the lining of your gut. That's what scientists saw in mice.",.4),
("tril","Trillions of bacteria live in your large intestine, and many of them love fiber.","Trillions of bacteria live in your large intestine, and many of them love fiber.",.3),
("dig","You can't digest it. But they can.","You can't digest it. But they can.",.35),
("scfa","They turn it into short chain fatty acids, which help feed the cells of your gut wall.","They turn it into short-chain~2 fatty acids, which help feed the cells of your gut wall.",.35),
("none","In mice with no fiber, the bacteria ate the protective mucus instead.","In mice with no fiber, the bacteria ate the protective mucus instead.",.45),
("food","So, what do they want? Beans, whole grains, vegetables, fruit, and nuts.","So, what do they want? Beans, whole grains, vegetables, fruit, and nuts.",.35),
("ferm","Fermented foods may help too. In a ten week Stanford study, they raised the variety of gut microbes.","Fermented foods may help too. In a 10-week~2 Stanford study, they raised the variety of gut microbes.",.4),
("slow","Just add fiber slowly, and drink enough water.","Just add fiber slowly, and drink enough water.",.6),
("end","Remember, you never eat alone.","Remember, you never eat alone.",.7),
("ask","So, what are you feeding them tonight?","So, what are you feeding them tonight?",4.2)]
vo2.build('projects/gut-food/',A,3,1.0,10,True)
