import sys,json,wave,re,numpy as np; sys.path.insert(0,'.')
from tools.audio.piper_tts import PiperTTS
from scipy.signal import resample_poly
from pocketsphinx import Decoder
SR=22050; t=PiperTTS()
def tts(txt,model,path,ls):
    r=t.execute(dict(text=txt,model=model,output_path=path,length_scale=ls,sentence_silence=.12)); assert r.success,r.error
    w=wave.open(path); a=np.frombuffer(w.readframes(w.getnframes()),np.int16)/32768
    e=np.where(np.abs(a)>.012)[0]; return a[max(0,e[0]-250):e[-1]+1100]
def build(P,L,model,ls,total,align):
    d=Decoder(samprate=16000,loglevel='FATAL') if align else None
    if d:
        for w,p in(("westray","W EH S T R EY"),("linklater","L IH NG K L EY T ER")): d.add_word(w,p,True)
    buf=[];cur=.1;lines=[]
    for i,say,cap,gap in L:
        a=tts(say,model,P+f'work/{i}.wav',ls); D=len(a)/SR; cw=cap.split()
        if align:
            al=re.sub(r"[^a-z' ]"," ",say.lower()).split(); n=[int(x.split('~')[1]) if '~' in x else 1 for x in cw]; cw=[x.split('~')[0].replace('_',' ') for x in cw]
            assert sum(n)==len(al),(i,sum(n),len(al),al)
            d.set_align_text(' '.join(al)); d.start_utt(); d.process_raw((resample_poly(a,320,441)*32767).astype(np.int16).tobytes(),full_utt=True); d.end_utt()
            s=[(x.start_frame/100,x.end_frame/100+.01) for x in d.seg() if x.word[0] not in '<[']; assert len(s)==len(al)
            k=0;W=[]
            for w,m in zip(cw,n): W.append(dict(w=w,s=round(cur+s[k][0],3),e=round(cur+s[k+m-1][1],3)));k+=m
        else:
            wt=[len(x)+1.5+(3 if x[-1] in '.,?!:' else 0) for x in cw]; c=np.concatenate([[0],np.cumsum(wt)])/sum(wt)*D
            W=[dict(w=w.replace('_',' '),s=round(cur+c[j],3),e=round(cur+c[j+1],3)) for j,w in enumerate(cw)]
        lines.append(dict(id=i,s=round(cur,3),e=round(cur+D,3),w=W)); buf.append((cur,a)); cur+=D+gap
    N=int(max(total,cur)*SR); v=np.zeros(N)
    for s,a in buf: i=int(s*SR); v[i:i+len(a)]+=a[:N-i]
    np.save(P+'work/vo.npy',(v/np.abs(v).max()*.9).astype(np.float32)); json.dump(lines,open(P+'work/lines.json','w'),ensure_ascii=False)
    caps=[]
    for l in lines:
        c=[];
        for j,w in enumerate(l['w']):
            c.append(w); nx=len(l['w'][j+1]['w']) if j+1<len(l['w']) else 0
            if w['w'][-1] in ',.?!:' or sum(len(x['w'])+1 for x in c)+nx>19 or j==len(l['w'])-1: caps.append(c);c=[]
    out=[dict(words=c,s=0 if i==0 else c[0]['s']-.04,e=caps[i+1][0]['s']-.04 if i+1<len(caps) and caps[i+1][0]['s']-c[-1]['e']<.5 else c[-1]['e']+.25) for i,c in enumerate(caps)]
    open(P+'captions.ts','w').write('export const CAPS='+json.dumps(out,ensure_ascii=False)+' as {words:{w:string,s:number,e:number}[],s:number,e:number}[];')
    for l in lines: print(l['id'],l['s'],l['e'],' '.join(f"{w['w']}@{w['s']:.1f}" for w in l['w']))
    print('END',cur)
