"""Check the performed story against a locked lyric track and export a shot list and frame targets."""
import argparse, json, math, csv, unicodedata
from pathlib import Path
def require(test,message):
    if not test:raise ValueError(message)
def tokens(text):
    return unicodedata.normalize('NFC',text).split()
def check(d):
    length=d['duration'];fps=d['fps'];beats=d['beats'];cues=d['cues']
    require(fps in [24,25,30,50,60] and length>0 and math.isfinite(length),'Bad rate or length')
    require(all(d[k].strip() for k in ['title','premise','cast','payoff']) and beats,'Missing story')
    require(tokens(d['lyrics'])==tokens(' '.join(c[1] for c in cues)),'Cue spelling or order differs from locked lyrics')
    require(all(0<=a[0]<length and len(tokens(a[1]))==1 for a in cues),'One sung token per cue')
    require(all(b[0]>=a[0] for a,b in zip(cues,cues[1:])),'Unsorted cues')
    require([n for b in beats for n in b['ids']]==list(range(len(cues))),'Missing, repeated or reordered lyric cue')
    warning=[];targets=set([0,round(length*fps)-1]);rows=[];prev=0
    def mark(t):targets.add(max(0,min(round(t*fps),round(length*fps)-1)))
    for i,b in enumerate(beats):
        l,r=b['at'],b['until'];name='Beat '+str(i+1)
        require(abs(l-prev)<1e-5 and r>l and r<=length,name+' gap or overlap')
        prev=r
        for key in ['place','meaning','before','action','reaction','after','camera']:
            require(b.get(key,'').strip(),name+' missing '+key)
        if i:require(b['before']==beats[i-1]['after'],name+' lost continuity')
        if b['ids']:
            for key in ['anchor','surface','reveal']:
                require(b.get(key,'').strip(),name+' missing '+key)
            require(b['anchor'].lower() not in ('overlay','subtitle','screen','hud','center','caption'),name+' use a world anchor')
            a,z=b['read'];end=b['out'];first,last=(cues[j][0] for j in (b['ids'][0],b['ids'][-1]))
            require(l<=first<=last<=a<z<=end<=r,name+' check onset, read window and departure')
            if z-a<.23:warning.append(name+' very short full read — hold the line or regroup')
            for t in (a,(a+z)/2,z-1/fps):mark(t)
        else:mark((l+r)/2)
        for j in b['ids'] or [None]:
            t,text=cues[j] if j is not None else [l,'(instrumental)']
            mark(t);mark(t+.10)
            rows.append([i+1,j,round(t,4),round(fps*t),text]+[b.get(k,'') for k in ['place','meaning','action','reaction','anchor','surface','reveal','camera','after']])
        if i==len(beats)-1:continue
        tr=b['bridge'];s,p,e=(tr[k] for k in ['start','peak','end'])
        require(all(tr.get(k,'').strip() for k in ('object','to','axis')),name+' missing transition connection')
        require(l<=s<p<e<=beats[i+1]['until'] and abs(p-r)<=1/fps,name+' transition must straddle its boundary')
        require(i==0 or s>=beats[i-1]['bridge']['end'],name+' overlapping transitions')
        if b['ids']:require(s>=b['read'][1],name+' transition interrupts reading')
        if beats[i+1]['ids']:require(e<=beats[i+1]['read'][0],name+' lands during next read')
        for t in [s,(s+p)/2,p,(p+e)/2,e]:mark(t)
    require(abs(prev-length)<1e-5,'Unplanned ending')
    return rows,sorted(targets),warning
def main():
    parser=argparse.ArgumentParser();parser.add_argument('board',type=Path);parser.add_argument('out',type=Path)
    args=parser.parse_args();data=json.loads(args.board.read_text(encoding='utf-8'));rows,ids,warn=check(data)
    out=args.out;out.mkdir(parents=True,exist_ok=True)
    with (out/'shots.tsv').open('w',encoding='utf-8',newline='') as f:
        w=csv.writer(f,delimiter='\t');w.writerow('Beat Cue Second Frame Word Place Meaning Performance Response Anchor Surface Reveal Camera Result'.split());w.writerows(rows)
    (out/'inspect.txt').write_text(','.join(f"{i/data['fps']:.6f}" for i in ids))
    out.joinpath('story.md').write_text('\n\n'.join(['# '+data['title'],data['premise'],data['cast']]+[
      f"## {b['at']:.2f}–{b['until']:.2f} · {b['place']}\n\n"+' '.join(data['cues'][j][1] for j in b['ids'])+'\n\n'+
      '\n\n'.join(b.get(k,'') for k in ('meaning','action','reaction','anchor','camera'))+
      ('\n\n'+b['bridge']['object']+' → '+b['bridge']['to'] if b.get('bridge') else '') for b in data['beats']]+[data['payoff']]),encoding='utf-8')
    print(len(data['beats']),'beats,',len(data['cues']),'words,',len(ids),'review frames',*warn,sep=' ')
if __name__=='__main__':main()
