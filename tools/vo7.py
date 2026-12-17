import sys;sys.path.insert(0,'projects')
src=open('projects/vo6.py').read().split("\nA=[")[0]; exec(src)
import json
vo2.build('projects/hook-demo/',[("h","Space is only one hundred kilometers away.","Space is only 100~2 kilometers away.",.35),("b","So why can't you just drive there?","So why can't you just drive there?",1.2)],3,.95,6,True)
l=json.load(open('projects/hook-demo/work/lines.json'));print([(w['w'],w['s'],w['e']) for x in l for w in x['w']])
