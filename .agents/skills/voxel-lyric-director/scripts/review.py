"""Decode finished output once. Save timestamped word/transition sheets and report suspicious frames."""
from pathlib import Path
import argparse,subprocess,json
import numpy as np
from PIL import Image, ImageDraw
from storyboard import check
def audit(f,b,out,preview):
    out.mkdir(exist_ok=True,parents=True)
    meta=json.loads(subprocess.check_output(['ffprobe','-v','error','-show_streams','-of','json',str(f)]))['streams']
    v=next(x for x in meta if x['codec_type']=='video');a=next((x for x in meta if x['codec_type']=='audio'),None)
    rate=lambda key:float(v[key].split('/')[0])/float(v[key].split('/')[1])
    fps=b['fps'];n=round(b['duration']*fps);_,frames,warnings=check(b)
    problems=[]
    if not preview and (v['width'],v['height'])!=(1080,1920):problems.append('Wrong resolution')
    if v['width']*16!=9*v['height']:problems.append('Wrong aspect')
    if abs(rate('avg_frame_rate')-fps)>.001 or abs(rate('r_frame_rate')-fps)>.001:problems.append('Frame rate mismatch')
    if a is None and not preview:problems.append('Missing audio')
    if a and abs(float(a.get('duration',0))-float(v['duration']))>.05:problems.append('Track lengths differ')
    if a and abs(float(a.get('start_time',0))-float(v.get('start_time',0)))>1/fps:problems.append('Track start offset')
    samples=set(frames);w,h=144,256
    p=subprocess.Popen(['ffmpeg','-nostdin','-v','error','-i',str(f),'-an','-vf',f'scale={w}:{h}:flags=fast_bilinear','-fps_mode','passthrough','-pix_fmt','rgb24','-f','rawvideo','-'],stdout=subprocess.PIPE)
    diffs=[];j=0;dark=[];still=[];i=0;prev=None
    while True:
        raw=p.stdout.read(w*h*3)
        if not raw:break
        fr=np.frombuffer(raw,'uint8').reshape(h,w,3);small=fr[::3,::3].astype('int16')
        if i==0:first=small
        else:
            diff=float(abs(small-prev).mean());diffs.append(diff)
            if diff<.35:still.append(i)
        if small.mean()<4 or small.mean()>251:dark.append(i)
        prev=small
        if i in samples:
            if j%24==0:sheet=Image.new('RGB',(6*w,4*h),'#142028')
            im=Image.fromarray(fr);ImageDraw.Draw(im).text((2,1),f'{i/fps:.3f}',fill='white',stroke_width=1,stroke_fill='black')
            sheet.paste(im,(w*(j%6),h*(j%24//6)));j+=1
            if j%24==0 or j==len(samples):sheet.save(out/f'check-{(j-1)//24:03d}.jpg',quality=93)
        i+=1
    if p.wait() or i==0:raise RuntimeError('Invalid output')
    if i!=n:problems.append(f'{i} frames, expected {n}')
    diff=np.array(diffs)
    abrupt=[k+1 for k,x in enumerate(diff) if x>max(26,4*np.median(diff[max(0,k-5):k+6]))]
    report={'frames':i,'samples':j,'issues':problems,'shortReads':warnings,'possibleHolds':still,'possibleFlashes':dark,
            'abruptFrames':abrupt,'loopDifference':round(float(abs(prev-first).mean()),3)}
    (out/'report.json').write_text(json.dumps(report,indent=2))
    print(json.dumps(report,indent=2)[:1200])
    return len(problems)
if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('movie',type=Path);p.add_argument('board',type=Path);p.add_argument('out',type=Path);p.add_argument('--preview',action='store_true')
    a=p.parse_args();raise SystemExit(audit(a.movie,json.loads(a.board.read_text(encoding='utf-8')),a.out,a.preview))
