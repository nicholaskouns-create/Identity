#!/usr/bin/env python3
"""Generate Spectral Folio cards and migrate dark legacy generated cards. No network.
Run: python scripts/share_metadata.py --root . --base https://.../ [--dry-run]
Generated assets stay within the published root. Existing light bespoke previews are preserved.
"""
import argparse, hashlib, html, math, os, re, subprocess, textwrap
from pathlib import Path
from urllib.parse import quote, unquote, urlsplit
from PIL import Image, ImageDraw, ImageFont
p=argparse.ArgumentParser()
p.add_argument('--root',default='.')
p.add_argument('--base',required=True)
p.add_argument('--dry-run',action='store_true')
a=p.parse_args()
root=Path(a.root).resolve()
base=a.base.rstrip('/')+'/'
assets=root/'assets'/'share'
icon=assets/'favicon.svg'
svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="12" fill="#172b40"/><circle cx="32" cy="32" r="23" fill="none" stroke="#d6b56d" stroke-width="2"/><circle cx="32" cy="32" r="14" fill="none" stroke="#d6b56d" stroke-width="2"/><circle cx="32" cy="32" r="5" fill="#d6b56d"/></svg>'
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
    def serif(size):
        f=Path('/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf')
        return ImageFont.truetype(str(f),size) if f.exists() else font(size)
    def wrap(txt,ft,width):
        lines=[]; line=''
        for word in txt.split():
            trial=(line+' '+word).strip()
            if d.textlength(trial,font=ft)<=width: line=trial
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
        if len(lines)<=3 and all(d.textlength(l,font=ft)<=677 for l in lines): break
    if len(lines)>3: lines=lines[:3]; lines[-1]=lines[-1].rstrip(' .')+'…'
    for j,line in enumerate(lines):
        if d.textlength(line,font=ft)>677:
            while line and d.textlength(line+'…',font=ft)>677: line=line[:-1]
            lines[j]=line.rstrip()+'…'
    y=145
    for line in lines:
        d.text((68,y),line,font=ft,fill=ink); y+=size+13
    words=desc.strip()
    if words and words!=title:
        df=font(25); lines=wrap(words,df,670)
        for j,line in enumerate(lines[:3]):
            if j==2 and len(lines)>3:
                while d.textlength(line+'…',font=df)>670:line=line[:-1]
                line=line.rstrip(' .')+'…'
            d.text((68,max(365,y+8)+j*34),line,font=df,fill=teal)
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
def meta_content(s,key):
    for tag in re.findall(r'<meta\b[^>]*>',s,re.I):
        attrs={m.group(1).lower():html.unescape(m.group(3)) for m in re.finditer(r'([\w:-]+)\s*=\s*(["\'])(.*?)\2',tag,re.S)}
        if (attrs.get('name') or attrs.get('property','')).lower()==key.lower():return attrs.get('content','')
    return ''
def set_meta(s,key,value):
    pattern=r'(<meta\b[^>]*\b(?:name|property)\s*=\s*["\']'+re.escape(key)+r'["\'][^>]*\bcontent\s*=\s*)(["\'])(.*?)\2'
    return re.sub(pattern,lambda m:m.group(1)+m.group(2)+safe(value)+m.group(2),s,count=1,flags=re.I|re.S)
def has(s,key):
    return bool(re.search(r'\b(?:name|property)\s*=\s*(["\'])'+re.escape(key)+r'\1',s,re.I))
def safe(s): return html.escape(s,quote=True)
files=subprocess.check_output(['git','ls-files','-z','--','*.html','*.htm']).decode().split('\0')
changed=[]; skipped=[]; scanned=0
for f in files:
    if not f: continue
    path=Path(f).resolve()
    if not path.is_relative_to(root): continue
    rel=path.relative_to(root)
    if any(v in {'.git','.github','node_modules','vendor','upstream','tests','test','fixtures','_site'} for v in rel.parts): continue
    try: old=path.read_bytes().decode('utf-8')
    except (OSError,UnicodeError): skipped.append(f); continue
    m=re.search(r'<title\b[^>]*>(.*?)</title\s*>',old,re.I|re.S)
    if not m or not re.search(r'<!doctype\s+html|<html\b|<head\b',old,re.I): skipped.append(f); continue
    scanned+=1
    title=html.unescape(re.sub(r'<[^>]+>','',m.group(1))).strip() or path.stem
    generic=title+' · AIMS Research Institute · Mathematical City'
    desc=meta_content(old,'description').strip() or (meta_content(old,'og:description').strip() if meta_content(old,'og:description').strip()!=generic else '')
    if rel.as_posix()=='scientific-apps/index.html': desc='Interactive scientific instruments for spectral, quantum and dynamical-system experiments.'
    desc=desc or generic
    url=base+quote(rel.as_posix().removesuffix('index.html'),safe='/')
    tags=[]
    legacy=hashlib.sha256(rel.as_posix().encode()).hexdigest()[:20]+'.png'
    # Detect darkness from the actual raster rather than infer it from a filename.
    # Only migrate known generated families automatically. Other dark artwork is
    # reported for individual review, preserving archival plates and native data.
    image=meta_content(old,'og:image')
    local=None
    if image.startswith(base):
        try:
            local=(root/unquote(urlsplit(image[len(base):]).path)).resolve()
            if not local.is_relative_to(root): local=None
        except (ValueError,OSError): pass
    dark=False
    if local and local.is_file():
        try:
            with Image.open(local) as im:
                sample=im.convert('RGB').resize((48,25))
                dark=sum(1 for r,g,b in sample.getdata() if .2126*r+.7152*g+.0722*b<110)>720
        except (OSError,ValueError): pass
    known_generated=bool(image.startswith(base+'assets/og/') or image==base+'assets/share/'+legacy)
    # Alias pages use the canonical instrument's same card, not a second design.
    electroweak=title=='E47 Electroweak Identities'
    if electroweak:
        desc='Three electroweak identities from a 47-dimensional kernel and the Fermi constant.'
    # Upgrade old generated families. Preserve bespoke and internal pages.
    internal=any(x in rel.as_posix().lower() for x in ('worker','latent-coq','fixture','/test','/vendor/','/upstream/'))
    if not internal and (electroweak or (dark and known_generated and desc!=generic)):
        name='sf-electroweak-v2.png' if electroweak else 'sf-v2-'+legacy
        if not a.dry_run:
            assets.mkdir(parents=True,exist_ok=True);share_card(assets/name,title,desc)
        new=set_meta(old,'og:image',base+'assets/share/'+name)
        if meta_content(new,'twitter:image'):new=set_meta(new,'twitter:image',base+'assets/share/'+name)
        if meta_content(new,'og:image:type'):new=set_meta(new,'og:image:type','image/png')
        for key in ('og:image:alt','twitter:image:alt'):
            if meta_content(new,key):new=set_meta(new,key,title+' · Spectral Folio schematic')
        for key,val in [('og:image:width','1200'),('og:image:height','630'),('og:image:type','image/png')]:
            if not has(new,key):tags.append('<meta property="'+key+'" content="'+val+'">')
        if meta_content(new,'og:description')==generic:new=set_meta(new,'og:description',desc)
        if not meta_content(new,'twitter:image'):tags.append('<meta name="twitter:image" content="'+safe(base+'assets/share/'+name)+'">')
        if not meta_content(new,'og:image:alt'):tags.append('<meta property="og:image:alt" content="'+safe(title+' · Spectral Folio schematic')+'">')
        if new!=old:
            if not a.dry_run:path.write_bytes(new.encode('utf-8'))
            changed.append(f);old=new
    if dark and not internal and not (electroweak or (known_generated and desc!=generic)):print('REVIEW dark bespoke or insufficient description:',f,image)
    if not re.search(r'<link\b[^>]*\brel\s*=\s*(["\'])(?:[^"\']*\b)?icon\b[^"\']*\1',old,re.I):
        tags.append('<link rel="icon" type="image/svg+xml" href="'+safe(os.path.relpath(icon,path.parent))+'">')
        if not a.dry_run:
            assets.mkdir(parents=True,exist_ok=True)
            if not icon.exists(): icon.write_text(svg,encoding='utf-8')
    for key,val in {'og:title':title,'og:description':desc,'og:type':'website','og:url':url}.items():
        if not has(old,key): tags.append('<meta property="'+key+'" content="'+safe(val)+'">')
    if not has(old,'og:image'):
        name='sf-'+legacy
        target=assets/name
        if not a.dry_run:
            assets.mkdir(parents=True,exist_ok=True); share_card(target,title,desc)
        tags.extend(['<meta property="og:image" content="'+safe(base+'assets/share/'+name)+'">','<meta property="og:image:width" content="1200">','<meta property="og:image:height" content="630">'])
    if not has(old,'twitter:card'): tags.append('<meta name="twitter:card" content="summary_large_image">')
    if tags:
        addition='\n<!-- AIMS local share metadata -->\n'+'\n'.join(tags)+'\n'
        match=re.search(r'</head\s*>',old,re.I)
        at=match.start() if match else m.end()
        if not a.dry_run: path.write_bytes((old[:at]+addition+old[at:]).encode('utf-8'))
        changed.append(f)
print('scanned:',scanned,'changed:',len(changed),'skipped fragments or undecodable:',len(skipped))
for f in changed: print('ADD',f)
for f in skipped: print('SKIP',f)
