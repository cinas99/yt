import base64
B='remotion-composer/node_modules/@fontsource/'
def mk(P,fam,ws,ext):
    o=[]
    for w in ws:
        for sub in (['latin','latin-ext'] if ext else ['latin']):
            o.append([fam,str(w),sub,base64.b64encode(open(f'{B}{fam}/files/{fam}-{sub}-{w}-normal.woff2','rb').read()).decode()])
    import json
    open(P+'fonts.ts','w').write('const F='+json.dumps(o)+''';
const R:Record<string,string>={"latin":"U+0000-00FF,U+2013-2026,U+20AC,U+2248,U+2212","latin-ext":"U+0100-02BA,U+1E00-1E9F"};
F.forEach(([,w,s,b])=>{const f=new FontFace("F",Uint8Array.from(atob(b),(c)=>c.charCodeAt(0)),{weight:w,unicodeRange:R[s]});(document as any).fonts.add(f);f.load();});
export const FONT="F";''')
mk('projects/time-travel-flight/','archivo',(600,800,900),False); mk('projects/closest-to-stars/','bricolage-grotesque',(600,800),False)
