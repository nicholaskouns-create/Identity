#!/usr/bin/env python3
"""Prepare the existing Pages tree; repair local share assets and apply a restrained City style.
Does not modify source files, execute instruments, or fetch remote assets.
"""
import argparse
import hashlib
import html
from html.parser import HTMLParser
import json
import math
import os
from pathlib import Path
import re
import shutil
from urllib.parse import quote, unquote, urlsplit
from PIL import Image, ImageDraw, ImageFont

BASE = 'https://nicholaskouns-create.github.io/Identity/'
BRAND = 'The Mathematical City · AIMS Research Institute'
ICON = 'assets/share/favicon.svg'
TOUCH = 'assets/share/city-touch.png'
TAG = re.compile(r'<(?:meta|link)\b(?:[^>"\']|"[^"]*"|\'[^\']*\')*>', re.I)
MARK = re.compile(r'\n?<!-- city-publication:start -->.*?<!-- city-publication:end -->\n?', re.S)
TITLE = re.compile(r'<title\b[^>]*>(.*?)</title\s*>', re.I|re.S)
SPECIAL = {'murmuration/graph/index.html': ('Murmuration · Peer Clock', 'Independent states · spectral geometry · proof exchange'),
           'murmuration/graph/evolution/index.html': ('Murmuration · Cluster Evolution', 'Grid-trained predictors · quantum witnesses · recovery'),
           'murmuration/invariant-truth/index.html': ('Murmuration · Invariant Truth', 'Graph diffusion · conserved mean · local computation')}
SHARED = '''/* City visual vocabulary: keep instrument-specific palettes and geometry. */
:where(body){-webkit-font-smoothing:antialiased;text-rendering:optimizeLegibility}
:where(h1,h2,h3){text-wrap:balance;scroll-margin-top:1rem}
:where(a){text-underline-offset:.19em;text-decoration-thickness:.075em}
:where(a,button,input,select,textarea):focus-visible{outline:2px solid currentColor;outline-offset:3px}
:where(nav){line-height:1.65}
:where(nav a){display:inline-block;min-height:24px}
:where(pre){overflow-wrap:anywhere;max-width:100%}
:where(button,input,select,textarea){max-width:100%}
@media(prefers-reduced-motion:reduce){:where(html){scroll-behavior:auto}}
'''
MURMURATION = '''/* The navy/brass/teal research-instrument family. */
:root{color-scheme:dark;--bg:#101d2c;--panel:#172b40;--ink:#f1f0e8;--gold:#d6b56d;--teal:#76d9cb}
body{background:var(--bg);color:var(--ink);max-width:1100px;padding:clamp(16px,4vw,36px);margin:auto;box-sizing:border-box;font:16px/1.65 system-ui,sans-serif}
body h1{font:400 clamp(2rem,5vw,3.35rem)/1.12 Georgia,serif;color:var(--gold);letter-spacing:-.025em;margin:1.2rem 0 .7rem}
body h2{font:400 clamp(1.35rem,3vw,1.8rem)/1.25 Georgia,serif;color:var(--gold)}
body a{color:var(--gold)}nav{border-bottom:1px solid #465b6d;padding:0 0 1rem;margin:0 0 1.5rem}
main>section,.panel{background:var(--panel);border:1px solid #40586c;border-radius:12px;padding:clamp(14px,3vw,24px);margin:1.2rem 0;min-width:0}
main>section h2,.panel h2{margin-top:0}pre{background:#0e1a27;border:1px solid #334b60;border-radius:8px;padding:14px;white-space:pre-wrap;overflow-wrap:anywhere}
button,input,select,textarea{accent-color:var(--teal)}button{border-color:#668394}button:hover{border-color:var(--gold)}
.scroll{overflow-x:auto}table{font-variant-numeric:tabular-nums}th{color:var(--teal)}
@media(max-width:560px){body{padding:16px}main>section,.panel{padding:14px}.controls{gap:8px}table{font-size:.88rem}th,td{padding:5px}}
'''

class Attrs(HTMLParser):
    def __init__(self, tag):
        super().__init__(convert_charrefs=True); self.attrs = {}; self.feed(tag)
    def handle_starttag(self, tag, attrs): self.attrs = dict(attrs)
    def handle_startendtag(self, tag, attrs): self.attrs = dict(attrs)


def font(size, bold=False, serif=False):
    name = 'DejaVuSerif' if serif else 'DejaVuSans'
    return ImageFont.truetype('/usr/share/fonts/truetype/dejavu/'+name+('-Bold' if bold else '')+'.ttf', size)


def wrap(draw, text, f, width):
    lines=[]; line=''
    for word in text.split():
        candidate=(line+' '+word).strip()
        if line and draw.textlength(candidate,font=f)>width: lines.append(line); line=word
        else: line=candidate
    if line: lines.append(line)
    return lines


def card(path, title, subtitle):
    im=Image.new('RGB',(1200,630),'#101d2c'); d=ImageDraw.Draw(im)
    d.rounded_rectangle((32,32,1168,598),radius=22,outline='#526777',width=2)
    d.line((78,133,1122,133),fill='#526777',width=2)
    d.text((78,74),'AIMS RESEARCH INSTITUTE  /  MATHEMATICAL CITY',font=font(23,True),fill='#d6b56d')
    # A decorative graph emblem, not a quantitative figure.
    cx,cy=985,331
    nodes=[(cx+124*math.cos(2*math.pi*i/9),cy+124*math.sin(2*math.pi*i/9)) for i in range(9)]
    for i,p in enumerate(nodes):
        for j in ((i+1)%9,(i+3)%9): d.line((p,nodes[j]),fill='#356775',width=2)
    for x,y in nodes: d.ellipse((x-7,y-7,x+7,y+7),fill='#76d9cb',outline='#d6b56d',width=1)
    for r in (57,35,12): d.ellipse((cx-r,cy-r,cx+r,cy+r),outline='#d6b56d',width=2)
    for size in range(54,23,-2):
        f=font(size,serif=True); lines=wrap(d,title,f,735)
        if len(lines)<=3 and all(d.textlength(l,font=f)<=735 for l in lines): break
    y=175
    for line in lines[:3]: d.text((78,y),line,font=f,fill='#f1f0e8'); y+=size+12
    f=font(25); sub=wrap(d,subtitle,f,710)
    for line in sub[:2]: d.text((80,y+20),line,font=f,fill='#76d9cb'); y+=32
    d.line((78,516,1122,516),fill='#526777',width=2)
    d.text((78,548),'Nicholas Shane Kouns, DO',font=font(23),fill='#d6b56d')
    d.text((850,548),'INVARIANT GRAMMAR',font=font(18,True),fill='#a9bac9')
    path.parent.mkdir(parents=True,exist_ok=True); im.save(path,optimize=True)


def touch(path):
    im=Image.new('RGB',(180,180),'#172b40');d=ImageDraw.Draw(im)
    for r in (64,39): d.ellipse((90-r,90-r,90+r,90+r),outline='#d6b56d',width=5)
    d.ellipse((76,76,104,104),fill='#d6b56d'); im.save(path,optimize=True)


def local(root,page,uri):
    if not uri: return None
    u=urlsplit(uri)
    if uri.startswith(BASE): candidate=root/unquote(u.path.split('/Identity/',1)[1])
    elif not u.scheme and not u.netloc and not u.path.startswith('/'): candidate=page.parent/unquote(u.path)
    elif not u.scheme and not u.netloc and u.path.startswith('/Identity/'): candidate=root/unquote(u.path[len('/Identity/'):])
    else: return None
    p=candidate.resolve()
    return p if p.is_relative_to(root.resolve()) and p.is_file() else None


def raster(p):
    if p is None: return None
    try:
        with Image.open(p) as im:
            size=im.size; fmt=im.format; im.verify()
        return (size,fmt) if fmt in ('PNG','JPEG','WEBP') and min(size)>0 else None
    except (OSError,ValueError): return None


def canonical(rel): return BASE+quote(rel.removesuffix('index.html') if rel.endswith('/index.html') or rel=='index.html' else rel,safe='/')
def esc(x): return html.escape(str(x),quote=True)
def meta(k,v): return '<meta '+('property' if k.startswith('og:') else 'name')+'="'+k+'" content="'+esc(v)+'">'
def link(k,v,extra=''): return '<link rel="'+k+'" href="'+esc(v)+'"'+extra+'>'


def process(root,page):
    rel=page.relative_to(root).as_posix(); raw=page.read_text(encoding='utf-8')
    t=TITLE.search(raw)
    if not t: return None
    end=re.search(r'</head\s*>',raw,re.I)
    if not end:
        end=re.search(r'<(?:body|main|h1|section|article|script|div|p)\b',raw[t.end():],re.I)
        at=t.end()+end.start() if end else len(raw)
    else: at=end.start()
    head,tail=raw[:at],raw[at:]
    old={}; links={}
    for m in TAG.finditer(head):
        a=Attrs(m.group()).attrs; k=a.get('property') or a.get('name')
        if k and a.get('content') is not None: old[k.lower()]=a['content']
        if a.get('rel') and a.get('href'): links[a['rel'].lower()]=a['href']
    title=old.get('og:title') or html.unescape(t.group(1)).strip(); desc=old.get('og:description') or old.get('description') or title+' · '+BRAND
    image=local(root,page,old.get('og:image')); info=raster(image)
    if rel in SPECIAL:
        title,desc=SPECIAL[rel]; info=None
    if not info:
        image=root/'assets/share'/('city-'+hashlib.sha256(rel.encode()).hexdigest()[:16]+'.png')
        card(image,title,desc); info=raster(image); alt=title+' — Mathematical City share card'
    else: alt=old.get('og:image:alt') or title+' — Mathematical City share card'
    (w,h),fmt=info
    imageurl=BASE+quote(image.relative_to(root).as_posix(),safe='/')
    icon=local(root,page,links.get('icon')) or root/ICON
    touchpath=local(root,page,links.get('apple-touch-icon')) or root/TOUCH
    iconrel=os.path.relpath(icon,page.parent); touchrel=os.path.relpath(touchpath,page.parent)
    url=canonical(rel)
    vals={'og:title':title,'og:description':desc,'og:type':old.get('og:type','website'),'og:site_name':BRAND,'og:url':url,'og:image':imageurl,'og:image:secure_url':imageurl,'og:image:type':{'PNG':'image/png','JPEG':'image/jpeg','WEBP':'image/webp'}[fmt],'og:image:width':w,'og:image:height':h,'og:image:alt':alt,'twitter:card':'summary_large_image','twitter:title':title,'twitter:description':desc,'twitter:image':imageurl,'twitter:image:alt':alt}
    vals['description']=old.get('description') or desc
    # Preserve all other head content, including specialized metadata and scripts.
    head=MARK.sub('',head)
    def remove(m):
        a=Attrs(m.group()).attrs; k=(a.get('property') or a.get('name') or '').lower(); r=(a.get('rel') or '').lower()
        return '' if k in vals or r in ('icon','shortcut icon','apple-touch-icon','canonical','image_src') else m.group()
    head=TAG.sub(remove,head)
    t2=TITLE.search(head); assert t2,rel
    style=SHARED+(MURMURATION if rel in SPECIAL else '')
    block='\n<!-- city-publication:start -->\n'+'\n'.join([link('icon',iconrel),link('apple-touch-icon',touchrel),link('canonical',url),link('image_src',imageurl)]+[meta(k,v) for k,v in vals.items()])+ '\n<style id="city-publication-style">\n'+style+'</style>\n<!-- city-publication:end -->\n'
    # Place after the last existing stylesheet so instrument-family additions take precedence.
    new=head+block+tail
    page.write_text(new,encoding='utf-8')
    assert icon.is_file() and touchpath.is_file() and image.is_file() and w>0 and h>0
    return {'page':rel,'url':url,'image':imageurl,'size':[w,h],'favicon':iconrel,'touch_icon':touchrel,'family':'murmuration' if rel in SPECIAL else 'original'}


def prepare(source,out):
    source=source.resolve();out=out.resolve()
    if out==source or out.is_relative_to(source): raise ValueError('Output must be outside repository')
    if out.exists(): raise ValueError('Output must not already exist')
    shutil.copytree(source/'site',out)
    shutil.copytree(source/'grid',out/'grid',dirs_exist_ok=True)
    shutil.copytree(source/'assets/share',out/'assets/share',dirs_exist_ok=True)
    touch(out/TOUCH)
    rows=[]; skipped=[]
    for page in sorted(out.rglob('*.html')):
        if page.name=='latent-coq.html': skipped.append(page.relative_to(out).as_posix()); continue
        r=process(out,page)
        if r: rows.append(r)
        else: skipped.append(page.relative_to(out).as_posix())
    report={'schema':'city.pages.share-audit/1','pages':len(rows),'skipped_internal_or_untitled':skipped,'records':rows}
    (out/'assets/share/publication-audit.json').write_text(json.dumps(report,indent=2)+'\n',encoding='utf-8')
    print(json.dumps({'pages':len(rows),'skipped':skipped,'murmuration':sum(r['family']=='murmuration' for r in rows)},indent=2))
    return report


if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('--source',type=Path,default=Path('.'));p.add_argument('--output',type=Path,required=True);a=p.parse_args();prepare(a.source,a.output)
