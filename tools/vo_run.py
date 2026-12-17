import sys; sys.path.insert(0,'projects'); from vo2 import build
F=[("hook","This plane will land before this video ends.","This plane will land before this video ends.",.35),
("what","It's the shortest scheduled flight on Earth.","It's the shortest scheduled flight on Earth.",.3),
("map","It hops between two Scottish islands: Westray, and Papa Westray.","It hops between two Scottish islands: Westray, and Papa Westray.",.3),
("dist","The distance is just two point seven kilometers.","The distance is just 2.7~3 km.",.25),
("run","That's about as long as the runway at Edinburgh Airport.","That's about as long as the runway at Edinburgh Airport.",.35),
("since","The route has been running since nineteen sixty seven.","The route has been running since 1967.~3",.35),
("cabin","The plane is tiny. Eight passengers, and one pilot.","The plane is tiny. 8 passengers, and 1 pilot.",.35),
("snack","There's no snack service. There's barely time to look out the window.","There's no snack service. There's barely time to look out the window.",.4),
("sched","Normally, it takes around two minutes, including taxiing.","Normally, it takes around 2 minutes, including taxiing.",.3),
("rec","But the record, from takeoff to landing, is fifty three seconds.","But the record, from takeoff to landing, is 53~2 seconds.",.35),
("pilot","That pilot, Stuart Linklater, flew this route over twelve thousand times.","That pilot, Stuart Linklater, flew this route over 12,000~2 times.",.35),
("teach","And it isn't just for tourists. One teacher took it to get to school.","And it isn't just for tourists. One teacher took it to get to school.",.4),
("land","So, since this video started, the record flight has just landed.","So, since this video started, the record flight has just landed.",.5),
("ask","Would you fly it?","Would you fly it?",.5)]
G=[("hook","To jedno słowo pasuje do trzech grup.","To jedno słowo pasuje do 3 grup.",.25),
("a","Zamek to budowla.","Zamek to budowla.",.12),("b","Zamek jest w kurtce.","Zamek jest w kurtce.",.12),("c","I zamek też ma zęby!","I zamek też ma zęby!",.3),
("one","Ale dobra odpowiedź jest tylko jedna.","Ale dobra odpowiedź jest tylko jedna.",.3),
("rules","Masz szesnaście słów, cztery ukryte grupy i cztery szanse.","Masz 16 słów, 4 ukryte grupy i 4 szanse.",.25),
("try","Zatrzymaj film i spróbuj!","Zatrzymaj film i spróbuj!",3.1),
("rev","Zamek trafia do kurtki. Udało się?","Zamek trafia do kurtki. Udało się?",.9),
("daily","Nowa zagadka czeka codziennie o północy. Za darmo.","Nowa zagadka czeka codziennie o północy. Za darmo.",.3),
("cta","Zagraj na: czwórki, kropka, pe el.","Zagraj na: czworki.pl",1.2)]

import json
K=.0
for it in range(3):
    FF=[(a,b,c,g+(K if a not in('land','ask') else 0)+(.6 if a=='teach' else 0)+(.3 if a=='land' else 0)) for a,b,c,g in F]
    build('projects/shortest-flight/',FF,'en_US-ljspeech-high',.97,55,True)
    l=[x for x in json.load(open('projects/shortest-flight/work/lines.json')) if x['id']=='land'][0]
    err=53.0-l['w'][-1]['e']; print('ERR',err); K+=err/12
    if abs(err)<.06: break
build('projects/czworki-promo/',G,'pl_PL-gosia-medium',.95,20,False)
