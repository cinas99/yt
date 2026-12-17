import sys,json; sys.path.insert(0,'.')
from tools.video.video_compose import VideoCompose
from pathlib import Path
P=Path('projects/'+sys.argv[1]).resolve()
r=VideoCompose().execute(dict(operation='render',output_path=str(P/'renders/final.mp4'),remotion_browser_executable='/usr/bin/google-chrome',edit_decisions=dict(version='1.0',render_runtime='remotion',composition_mode='atelier',cuts=[],bespoke=dict(entry=str(P/'index.tsx'),composition_id=sys.argv[2],public_dir=str(P/'public'),crf=18,concurrency=1,art_direction=str(P/'art-direction.md')))))
print(r.success,r.error); print(json.dumps((r.data or {}).get('final_review'),indent=1,default=str)[:3500])
