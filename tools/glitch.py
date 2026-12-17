import sys,cv2,numpy as np
for p in sys.argv[1:]:
    c=cv2.VideoCapture(p); F=[]
    while True:
        ok,f=c.read()
        if not ok: break
        F.append(cv2.resize(f,(108,192),interpolation=cv2.INTER_AREA).astype(np.int16))
    d=lambda a,b: float(np.abs(a-b).mean()); bad=[]
    for i in range(1,len(F)-1):
        a,b,n=d(F[i],F[i-1]),d(F[i],F[i+1]),d(F[i-1],F[i+1])
        if min(a,b)>3 and min(a,b)>1.35*n: bad.append((i,round(min(a,b),1),round(n,1)))
    print(p.split('/')[-1] if 'final' not in p else p.split('/')[-3],len(F),'suspicious:',len(bad),bad[:25])
