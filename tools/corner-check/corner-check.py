# Controllo degli angoli arrotondati: vedi README.md in questa cartella.
import sys
from PIL import Image
im=Image.open(sys.argv[1]).convert('RGB'); W,H=im.size; R=int(sys.argv[2]) if len(sys.argv)>2 else 55; px=im.load()
bad=[]
for name,(cx,cy,sx,sy) in {'alto-sx':(R,R,0,0),'alto-dx':(W-1-R,R,W-1,0),'basso-sx':(R,H-1-R,0,H-1),'basso-dx':(W-1-R,H-1-R,W-1,H-1)}.items():
    ref=px[sx,sy]; n=0
    for y in range(min(cy,sy),max(cy,sy)+1):
        for x in range(min(cx,sx),max(cx,sx)+1):
            if (x-cx)**2+(y-cy)**2 > R*R:
                c=px[x,y]
                if sum(abs(c[i]-ref[i]) for i in range(3))>40: n+=1
    if n>3: bad.append(f'{name}:{n}')
print('ok' if not bad else 'TAGLIATO '+' '.join(bad))
