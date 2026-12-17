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
    for w,p in(("karman","K AA R M AA N"),("eustace","Y UW S T AH S"),("stratosphere","S T R AE T AH S F IH R")):
        try: x.add_word(w,p,True)
        except RuntimeError: pass
    return x
vo2.Decoder=Dec
R=[("q","How far away is space?","How far away is space?",1.3),
("road","It feels impossibly far. But if you could drive straight up, at highway speed, you'd be there in about an hour.","It feels impossibly far. But if you could drive straight up, at highway speed, you'd be there in about an hour.",.7),
("trip","So let's take that trip. Slowly. From the sea, all the way up.","So let's take that trip. Slowly. From the sea, all the way up.",1.3),
("beach","We start at zero. The beach. Here, the whole weight of the atmosphere is resting on your shoulders.","We start at zero. The beach. Here, the whole weight of the atmosphere is resting on your shoulders.",.6),
("push","You don't feel it, because your body pushes back just as hard.","You don't feel it, because your body pushes back just as hard.",1.0),
("cloud","A couple of kilometers up, we drift past the first clouds. Nearly all weather happens down here, in the lowest layer of the sky.","A couple of kilometers up, we drift past the first clouds. Nearly all weather happens down here, in the lowest layer of the sky.",.8),
("half","At five and a half kilometers, something surprising. Half of all the air is already below us.","At 5.5~4 kilometers, something surprising. Half of all the air is already below us.",1.2),
("ev","At almost nine kilometers, we pass the top of Everest.","At almost 9 kilometers, we pass the top of Everest.",.6),
("oxy","Up here, each breath holds about a third of the oxygen you'd get at the beach.","Up here, each breath holds about a third of the oxygen you'd get at the beach.",1.1),
("plane","A little higher, around eleven kilometers, planes go by. Outside the window, it's about minus fifty five degrees Celsius.","A little higher, around 11 kilometers, planes go by. Outside the window, it's about minus 55~2 degrees Celsius.",1.2),
("warm","Then, a strange thing happens. We keep climbing, and it starts getting warmer.","Then, a strange thing happens. We keep climbing, and it starts getting warmer.",.6),
("ozone","We've entered the stratosphere, home of the ozone layer. It soaks up ultraviolet light from the sun, and turns it into heat.","We've entered the stratosphere, home of the ozone layer. It soaks up ultraviolet light from the sun, and turns it into heat.",1.0),
("boil","At nineteen kilometers, the pressure is so low that water boils at body temperature. From here on, you need a pressure suit.","At 19 kilometers, the pressure is so low that water boils at body temperature. From here on, you need a pressure suit.",.9),
("jump","And yet, people have jumped from much higher. In twenty fourteen, Alan Eustace rode a balloon to forty one kilometers.","And yet, people have jumped from much higher. In 2014,~2 Alan Eustace rode a balloon to 41~2 kilometers.",.7),
("go","Then, he let go.","Then, he let go.",1.1),
("fall","He fell faster than the speed of sound, and landed safely.","He fell faster than the speed of sound, and landed safely.",1.2),
("black","By now, the sky above us is black, even in the middle of the day.","By now, the sky above us is black, even in the middle of the day.",.8),
("cold","And it's getting cold again. Near eighty five kilometers, it's around minus ninety. The coldest place in the whole atmosphere.","And it's getting cold again. Near 85~2 kilometers, it's around minus 90. The coldest place in the whole atmosphere.",.8),
("met","This is also where most shooting stars burn up. Many are no bigger than a grain of sand.","This is also where most shooting stars burn up. Many are no bigger than a grain of sand.",1.4),
("line","And then, at one hundred kilometers, we cross a line that nobody can see.","And then, at 100~2 kilometers, we cross a line that nobody can see.",.8),
("karman","The Karman line. By the most common definition, this is where space begins.","The Kármán line. By the most common definition, this is where space begins.",.7),
("wall","There's no wall, and no sign. The air simply fades away.","There's no wall, and no sign. The air simply fades away.",1.2),
("iss","Higher still, the northern lights glow. And at about four hundred kilometers, the space station flies by.","Higher still, the northern lights glow. And at about 400~2 kilometers, the space station flies by.",1.4),
("road2","If that were a road, it would be shorter than the drive from London to Edinburgh.","If that were a road, it would be shorter than the drive from London to Edinburgh.",1.4),
("turn","Now, turn around, and look back.","Now, turn around, and look back.",1.3),
("thin","If Earth were the size of a classroom globe, all the air up to the edge of space would be just over two millimeters thick.","If Earth were the size of a classroom globe, all the air up to the edge of space would be just over 2 millimeters thick.",1.2),
("every","Every cloud, every storm, every bird. Almost every breath that anyone has ever taken. All of it, inside that thin blue line.","Every cloud, every storm, every bird. Almost every breath that anyone has ever taken. All of it, inside that thin blue line.",1.3),
("not","So, space isn't far away at all.","So, space isn't far away at all.",.8),
("hour","It's just an hour, straight up.","It's just an hour, straight up.",6.5)]
R=[(a,b,c,g+(.62 if a!='hour' else 0)) for a,b,c,g in R]
vo2.build('projects/how-far-is-space/',R,3,.93,10,True)
