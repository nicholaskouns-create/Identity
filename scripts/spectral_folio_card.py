"""Spectral Folio link-share card renderer, shared by share_metadata.py and spectral_folio_surface.py.
1200 x 630 PNG: ivory field, deep-teal illustration field, AIMS masthead, serif title, description,
Mathematical City / Spectral Folio imprint. The right-hand geometry is decorative, never a measurement.
"""
import hashlib, math
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

DEJAVU = Path('/usr/share/fonts/truetype/dejavu')
# Glyphs the serif lacks (ℓ, 𝟏, 𝑿 …) are drawn from these faces on the same baseline.
FALLBACK_FACES = [DEJAVU/'DejaVuSans.ttf', DEJAVU/'DejaVuMathTeXGyre.ttf']
_cmaps = {}
def _cmap(path):
    """Code points of a face, or None when fontTools is unavailable (then nothing changes)."""
    if path not in _cmaps:
        try:
            from fontTools.ttLib import TTFont
            _cmaps[path] = set(TTFont(str(path), fontNumber=0).getBestCmap())
        except Exception:
            _cmaps[path] = None
    return _cmaps[path]
def _is_rtl(text):
    import unicodedata
    strong = [unicodedata.bidirectional(c) for c in text if unicodedata.bidirectional(c) in ('L', 'R', 'AL')]
    return bool(strong) and sum(b != 'L' for b in strong) > len(strong) / 2
def font(size):
    for f in ['/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf','/usr/share/fonts/truetype/liberation2/LiberationSans-Regular.ttf']:
        if Path(f).exists(): return ImageFont.truetype(f,size)
    return ImageFont.load_default()
def share_card(target,title,desc):
    if target.exists(): return
    paper,ink,teal,mint,apricot,rule='#f6f4ed','#152727','#103b3c','#99f4cc','#ffad68','#b5c0b7'
    im=Image.new('RGB',(1200,630),paper); d=ImageDraw.Draw(im)
    d.rectangle((35,35,1164,594),outline=rule,width=1)
    d.rectangle((790,36,1163,593),fill=teal)
    rtl=_is_rtl(title)
    def serif(size):
        f=Path('/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf')
        if rtl and (DEJAVU/'DejaVuSans.ttf').exists(): f=DEJAVU/'DejaVuSans.ttf'  # the serif has no Arabic or Hebrew
        return ImageFont.truetype(str(f),size) if f.exists() else font(size)
    def runs(txt,ft):
        """Split txt into (text, face) runs when ft lacks a glyph; None when ft covers it all."""
        have=_cmap(ft.path) if getattr(ft,'path',None) else None
        if rtl or have is None or all(ord(c) in have or c.isspace() for c in txt): return None
        out=[]
        for c in txt:
            face=ft
            if ord(c) not in have and not c.isspace():
                for fb in FALLBACK_FACES:
                    cm=_cmap(fb)
                    if fb.exists() and cm and ord(c) in cm: face=ImageFont.truetype(str(fb),ft.size); break
            if out and out[-1][1].path==face.path: out[-1][0]+=c
            else: out.append([c,face])
        return out
    def tlen(txt,ft):
        r=runs(txt,ft)
        if r is None: return d.textlength(txt,font=ft,direction='rtl') if rtl else d.textlength(txt,font=ft)
        return sum(d.textlength(t,font=f) for t,f in r)
    def draw(x,y,txt,ft,fill,width):
        r=runs(txt,ft)
        if rtl: d.text((x+width-tlen(txt,ft),y),txt,font=ft,fill=fill,direction='rtl'); return
        if r is None: d.text((x,y),txt,font=ft,fill=fill); return
        base=y+ft.getmetrics()[0]
        for t,f in r: d.text((x,base),t,font=f,fill=fill,anchor='ls'); x+=d.textlength(t,font=f)
    def wrap(txt,ft,width):
        lines=[]; line=''
        for word in txt.split():
            trial=(line+' '+word).strip()
            if tlen(trial,ft)<=width: line=trial
            else:
                if line: lines.append(line)
                line=word
        if line:lines.append(line)
        return lines
    d.text((68,67),'AIMS RESEARCH INSTITUTE',font=font(22),fill=teal)
    d.line((68,110,752,110),fill=rule,width=1)
    title=title.strip()
    for size in (59,53,47,41,35,30):
        ft=serif(size); lines=wrap(title,ft,677)
        if len(lines)<=3 and all(tlen(l,ft)<=677 for l in lines): break
    if len(lines)>3: lines=lines[:3]; lines[-1]=lines[-1].rstrip(' .')+'…'
    for j,line in enumerate(lines):
        if tlen(line,ft)>677:
            while line and tlen(line+'…',ft)>677: line=line[:-1]
            lines[j]=line.rstrip()+'…'
    y=145
    for line in lines:
        draw(68,y,line,ft,ink,677); y+=size+13
    words=desc.strip()
    if words and words!=title:
        df=ImageFont.truetype(str(DEJAVU/'DejaVuSans.ttf'),25) if rtl and (DEJAVU/'DejaVuSans.ttf').exists() else font(25); lines=wrap(words,df,670)
        for j,line in enumerate(lines[:3]):
            if j==2 and len(lines)>3:
                while tlen(line+'…',df)>670:line=line[:-1]
                line=line.rstrip(' .')+'…'
            draw(68,max(365,y+8)+j*34,line,df,teal,670)
    d.text((68,546),'MATHEMATICAL CITY  /  SPECTRAL FOLIO',font=font(20),fill=teal)
    subject=title.lower()
    cx,cy=977,310
    # These are deliberately schematic decorative marks, never plotted measurements.
    if 'electroweak' in subject:
        label='47 / 125'
        # Dimension census only: not an eigenvector plot or a measured particle spectrum.
        for j in range(125):
            x=cx-132+(j%11)*26
            y=cy-143+(j//11)*23
            color=mint if (j*47)%125<47 else '#49716c'
            d.ellipse((x-5,y-5,x+5,y+5),fill=color)
    elif any(k in subject for k in ('grid','power','forecast','demand','relay')):
        label='NETWORK'
        pts=[(cx+120*math.cos(i*math.tau/8),cy+105*math.sin(i*math.tau/8)) for i in range(8)]
        for i,(x,y) in enumerate(pts):
            for j in ((i+1)%8,(i+3)%8):d.line((x,y,*pts[j]),fill='#49716c',width=2)
            d.line((x,y,cx,cy),fill=mint,width=2)
        for x,y in pts+[(cx,cy)]: d.ellipse((x-5,y-5,x+5,y+5),fill=apricot)
    elif any(k in subject for k in ('time','clock','wave','radar','harmonic','signal')):
        label='CONTINUITY'
        for j in range(5):
            pts=[(cx-140+i,cy+(28+12*j)*math.sin(i/280*math.tau*(1+j*.25)+j*.6)) for i in range(281)]
            d.line(pts,fill=mint if j%2==0 else apricot,width=2)
    elif any(k in subject for k in ('proof','lean','coq','logic','theorem','latent')):
        label='FORMAL REASONING'
        for row,n in enumerate((1,2,4,3)):
            yy=cy-110+row*73
            xs=[cx+(i-(n-1)/2)*76 for i in range(n)]
            if row:
                for x in xs:
                    for xx in prev:d.line((xx,yy-73,x,yy),fill='#49716c',width=2)
            for x in xs:d.ellipse((x-6,yy-6,x+6,yy+6),fill=mint if row<3 else apricot)
            prev=xs
    elif any(k in subject for k in ('archive','kilian','manuscript','engraver','history')):
        label='ARCHIVE'
        for j in range(4):
            x,y=cx-95+j*11,cy-120+j*12
            d.rectangle((x,y,x+155,y+198),fill=teal,outline=mint,width=2)
            for k in range(6):d.line((x+20,y+32+k*21,x+130,y+32+k*21),fill=apricot if k==0 else '#49716c',width=2)
    else:
        label='SPECTRAL GEOMETRY'
        phase=int(hashlib.sha256(title.encode()).hexdigest()[:4],16)/65535*math.tau
        for j in range(13):
            pts=[]
            for i in range(241):
                t=i*math.tau/240
                a=t+j*math.pi/13
                pts.append((cx+133*math.cos(a)*math.cos(3*t+phase),cy+133*math.sin(a)*math.cos(3*t+phase)))
            d.line(pts,fill=mint if j%3 else apricot,width=2)
    lf=font(17);d.text((cx-d.textlength(label,font=lf)/2,514),label,font=lf,fill=paper)
    im.save(target,optimize=True)
