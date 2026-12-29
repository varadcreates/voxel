"""Compare recorded world-space words with editorial timing. Also run package integrity checks."""
import json,sys,re,unicodedata
from pathlib import Path
from storyboard import check
def norm(s):
    return unicodedata.normalize("NFC",s)
def audit(board,bounds):
    data=json.loads(board.read_text(encoding='utf8'));check(data)
    fps=data['fps'];rows=json.loads(bounds.read_text(encoding='utf8'))
    observed={}
    for row in rows:
        observed.setdefault(round(row['t']*fps),[]).append(row)
    errors=[]
    for beat in data['beats']:
        if not beat['ids']:continue
        start,end=beat['read'];cues=[data['cues'][j] for j in beat['ids']]
        line=[norm(w) for t,w in cues]
        for time,word in cues:
            f=round(time*fps)
            if not any(norm(row['text'])==norm(word) for i in (f,f+1) for row in observed.get(i,[])):
                errors.append('Missing cue '+str((f,word)))
        for f in range(round(start*fps),round(end*fps)):
            words=observed.get(f,[])
            if [norm(x['text']) for x in words]!=line:errors.append('Mismatched read at '+str(f))
            if any(x['unsafe'] for x in words):errors.append('Unsafe read at '+str(f))
    if errors:raise ValueError(str(errors[:12]))
    print(len(rows),'projected word samples matched cue and read checks')
if __name__=='__main__':
    root=Path(__file__).resolve().parent.parent
    for f in (root/'SKILL.md',root/'references/production.md'):
        for ref in re.findall(r'\]\(([^)]+)\)',f.read_text(encoding='utf8')):
            if not (f.parent/ref).is_file():raise FileNotFoundError(ref)
    if len(sys.argv)==3:audit(*map(Path,sys.argv[1:]))
    else:check(json.loads((root/'assets/board.json').read_text(encoding='utf8')))
    print('Skill references and storyboard checked')
