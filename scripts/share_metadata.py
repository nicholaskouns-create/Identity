#!/usr/bin/env python3
"""Add only absent share/favicons to tracked, complete HTML pages. No network.
Run: python scripts/share_metadata.py --root . --base https://.../ [--dry-run]
Generated assets stay within the published root. Existing metadata is untouched.
"""
import argparse, hashlib, html, os, re, subprocess, textwrap
from pathlib import Path
from urllib.parse import quote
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
def share_card(target,title):
    if target.exists(): return
    im=Image.new('RGB',(1200,630),'#172b40'); d=ImageDraw.Draw(im)
    d.rectangle((45,45,1155,585),outline='#d6b56d',width=3)
    d.text((85,82),'AIMS RESEARCH INSTITUTE  /  MATHEMATICAL CITY',font=font(24),fill='#d6b56d')
    lines=textwrap.wrap(title,35,break_long_words=True)[:4]
    for i,line in enumerate(lines): d.text((85,168+i*65),line,font=font(46),fill='#f4f0df')
    for r in (52,32,12): d.ellipse((1060-r,515-r,1060+r,515+r),outline='#d6b56d',width=3)
    d.text((85,520),'Nicholas Shane Kouns, DO',font=font(25),fill='#d6b56d')
    im.save(target,optimize=True)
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
    desc=title+' · AIMS Research Institute · Mathematical City'
    url=base+quote(rel.as_posix().removesuffix('index.html'),safe='/')
    tags=[]
    if not re.search(r'<link\b[^>]*\brel\s*=\s*(["\'])(?:[^"\']*\b)?icon\b[^"\']*\1',old,re.I):
        tags.append('<link rel="icon" type="image/svg+xml" href="'+safe(os.path.relpath(icon,path.parent))+'">')
        if not a.dry_run:
            assets.mkdir(parents=True,exist_ok=True)
            if not icon.exists(): icon.write_text(svg,encoding='utf-8')
    for key,val in {'og:title':title,'og:description':desc,'og:type':'website','og:url':url}.items():
        if not has(old,key): tags.append('<meta property="'+key+'" content="'+safe(val)+'">')
    if not has(old,'og:image'):
        name=hashlib.sha256(rel.as_posix().encode()).hexdigest()[:20]+'.png'
        target=assets/name
        if not a.dry_run:
            assets.mkdir(parents=True,exist_ok=True); share_card(target,title)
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
