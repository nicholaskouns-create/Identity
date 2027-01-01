"""Builds data/poetica/source.json: the poems exactly as printed. Usage: python3 build_source.py
Songs From The Ruins: from the four PDFs in source/, lines as printed, stanza breaks from line spacing (extract_pdf.py).
This Dream, My Urn: from source/urn-poems.json (Nick's transcription of its PDF, published on ars-vivendi/poetica).
Nothing here is edited. Where the printed page cannot show whether a stanza ends (a page turn), the join is listed as unknown."""
import json,hashlib,re,pathlib,csv,io
import extract_pdf as X
here=pathlib.Path(__file__).parent;src=here/"source"
sha=lambda b:hashlib.sha256(b).hexdigest()
books=X.build(str(src))
# The Psalm opens with an untitled-in-contents proem, "Archons", on pages 3-4.
L=X.lines_of(str(src/"part2.pdf"));st=[[]];started=False
for l in L:
    if l['page'] not in (3,4):continue
    if l['text']=="Archons":started=True;continue
    if not started:continue
    if l['gap'] and l['gap']>22 and st[-1]:st.append([])
    st[-1].append(l['text'])
ps=next(b for b in books if b['key']=="psalm")
pro={"book":"psalm","ordinal":0,"label":"0","title":"Archons","pages":[3,4],"epigraph":None,"stanzas":[s for s in st if s],"page_turn_joins":[],"role":"proem: its lines are the fifty titles, in order"}
pro["text"]="\n\n".join("\n".join(s) for s in pro["stanzas"]);pro["sha256"]=sha(pro["text"].encode());ps["poems"].insert(0,pro)
# Contents lists as printed, and where a contents title differs from the title over the poem.
for b in books:
    fm=[t for t in b.pop('front_matter')]
    b['contents']=[re.sub(r'^\d+\.\s*','',t) for t in fm if re.match(r'^\d+\.\s',t)]
    titles=[p['title'] for p in b['poems'] if p['ordinal']>0]
    b['contents_differences']=[{"ordinal":i+1,"contents":c,"over_poem":t} for i,(c,t) in enumerate(zip(b['contents'],titles)) if re.sub(r'^(Canticle|Benediction) [IVXL]+: ','',c)!=t]
    b['source_sha256']=sha((src/b['source_pdf']).read_bytes())
for b in books:
    for p in b['poems']:p['id']=f"sfr.{b['key']}.{p['ordinal']:02d}"
urn=json.loads((src/"urn-poems.json").read_text());U=[]
for p in urn["poems"]:
    stz=[];joins=[]
    for k,s in enumerate(p["segments"]):
        parts=[x.split("\n") for x in s["text"].split("\n\n") if x.strip()]
        if k>0 and parts:joins.append(len(stz))
        stz+=parts
    U.append({"id":p["id"].replace("urn-","urn."),"book":"urn","ordinal":p["number"],"label":str(p["number"]),"title":p["title"],"chapter":p["chapter"],"pages":p["source_pages"],"epigraph":None,"stanzas":stz,"page_turn_joins":joins,"text":p["text"],"sha256":sha(p["text"].encode())})
out={"schema":"POETICA-SOURCE-1","note":"Immutable source. Poems exactly as printed in Nick Kouns's PDFs; learned readings live in learned.json, never here.",
 "collections":[{"id":"sfr","title":"Songs From The Ruins","author":"Nick Kouns","preface":X.lines_of(str(src/"preface.pdf")) and "\n".join(l['text'] for l in X.lines_of(str(src/"preface.pdf"))),
   "preface_sha256":sha((src/"preface.pdf").read_bytes()),"books":books},
  {"id":"urn","title":urn["title"],"author":urn["author"],"copyright_year":urn["copyright_year"],"source_note":urn["editorial_note"],"source_sha256":urn["source_sha256"],"foreword":urn["foreword"],"chapters":urn["chapters"],"poems":U}]}
(here.parent/"data/poetica/source.json").write_text(json.dumps(out,ensure_ascii=False,separators=(',',':')))
for b in books:print(b['key'],len(b['poems']),b['contents_differences'])
print('urn',len(U),'poems',sum(len(p['stanzas']) for p in U),'stanzas; page-turn joins',sum(len(p['page_turn_joins']) for p in U))
