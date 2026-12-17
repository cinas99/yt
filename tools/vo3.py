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
A=[("hook","This plane took off in twenty twenty five, and landed in twenty twenty four.","This plane took off in 2025,~3 and landed in 2024.~3",.3),
("no","No, it's not a glitch.","No, it's not a glitch.",.3),
("hk","It left Hong Kong on January first, twenty one minutes after midnight.","It left Hong Kong on January 1st, 21~2 minutes after midnight.",.3),
("fly","It headed east, across the Pacific. And about halfway, it crossed an invisible line.","It headed east, across the Pacific. And about halfway, it crossed an invisible line.",.3),
("idl","The International Date Line. Cross it going east, and the calendar jumps back a whole day.","The International Date Line. Cross it going east, and the calendar jumps back a whole day.",.35),
("la","Twelve hours after takeoff, it landed in Los Angeles.","12 hours after takeoff, it landed in Los Angeles.",.25),
("time","The local time? Eight thirty three P M, on December thirty first.","The local time? 8:33~3 PM,~2 on December 31st.~2",.35),
("twice","So everyone on board could celebrate New Year's Eve twice.","So everyone on board could celebrate New Year's Eve twice.",.3),
("again","And some flights can do it again, this New Year.","And some flights can do it again, this New Year.",.35),
("loop","And that's how","And that's how...",.12)]
B=[("hook","Want to get as close to the stars as possible? Don't climb Everest.","Want to get as close to the stars as possible? Don't climb Everest.",.35),
("ev","Everest is the highest mountain above sea level.","Everest is the highest mountain above sea level.",.25),
("ball","But Earth isn't a perfect ball.","But Earth isn't a perfect ball.",.25),
("bulge","It spins, so it bulges at the equator, by about twenty one kilometers.","It spins, so it bulges at the equator, by about 21~2 km.",.35),
("chim","And almost on top of that bulge, in Ecuador, stands a volcano called Chimborazo.","And almost on top of that bulge, in Ecuador, stands a volcano called Chimborazo.",.3),
("short","From sea level, it's two and a half kilometers shorter than Everest.","From sea level, it's 2.5~4 km shorter than Everest.",.35),
("center","But measure from the center of the Earth, and its peak is two kilometers farther out.","But measure from the center of the Earth, and its peak is 2 km farther out.",.35),
("stars","That makes it the closest point on Earth to the stars.","That makes it the closest point on Earth to the stars.",.5),
("ask","So, which one is really the highest?","So, which one is really the highest?",1.0)]
vo2.build('projects/time-travel-flight/',A,2,1.04,10,True); vo2.build('projects/closest-to-stars/',B,3,1.03,10,True)
