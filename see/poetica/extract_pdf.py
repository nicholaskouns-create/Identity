"""Recover Songs From The Ruins from the author's PDFs: every line as printed, stanza breaks from line spacing.
A gap of about two line-heights (29 pt against 14.5 pt) between lines on a page is a stanza break."""
import pdfplumber,re,json,hashlib,sys
def lines_of(path):
    out=[]
    with pdfplumber.open(path) as pdf:
        for pn,p in enumerate(pdf.pages,1):
            rows={}
            for w in p.extract_words(keep_blank_chars=True,use_text_flow=True):
                rows.setdefault(round(w['top']),[]).append(w)
            prev=None
            for t in sorted(rows):
                ws=sorted(rows[t],key=lambda x:x['x0']);txt=' '.join(x['text'] for x in ws)
                out.append({'page':pn,'top':t,'gap':None if prev is None else t-prev,'text':txt,'size':round(ws[0].get('size',0) if 'size' in ws[0] else 0,1)});prev=t
    return out
BOOKS=[('lamentation','The Lamentation','This Dream, My Urn','part1.pdf',re.compile(r'^(\d+)\. (This .+)$'),4),
       ('psalm','The Psalm','March Of The Archons','part2.pdf',re.compile(r'^(\d+)\. (.+)$'),7),
       ('canticle','The Chronicle','The Canticle','part3.pdf',re.compile(r'^Canticle ([IVXL]+): (.+)$'),3),
       ('benediction','The Benediction','The Benediction','part4.pdf',re.compile(r'^Benediction ([IVXL]+): (.+)$'),3)]
def roman(s):
    v={'I':1,'V':5,'X':10,'L':50};n=0
    for a,b in zip(s,s[1:]+' '):n+=-v[a] if b!=' ' and v[b]>v[a] else v[a]
    return n
def build(src):
    res=[]
    for key,part,subtitle,f,pat,first in BOOKS:
        L=lines_of(src+'/'+f);poems=[];cur=None;front=[]
        for l in L:
            if l['page']<first:front.append(l);continue
            m=pat.match(l['text'])
            if m:
                cur={'book':key,'ordinal':int(m[1]) if m[1].isdigit() else roman(m[1]),'label':m[1],'title':m[2],'pages':[l['page']],'epigraph':None,'stanzas':[[]]};poems.append(cur);continue
            if cur is None:continue
            if l['page'] not in cur['pages']:
                cur['pages'].append(l['page']);cur.setdefault('page_breaks',[]).append(sum(map(len,cur['stanzas'])))
                if cur['stanzas'][-1]:cur['stanzas'][-1].append(None)  # page turn: break not knowable from spacing
            if not any(cur['stanzas']) and cur['epigraph'] is None and re.match(r'^\(.*\)$',l['text']):cur['epigraph']=l['text'];continue
            if l['gap'] and l['gap']>22 and cur['stanzas'][-1] and cur['stanzas'][-1][-1] is not None:cur['stanzas'].append([])
            cur['stanzas'][-1].append(l['text'])
        for p in poems:
            st=[];unsure=[]
            for s in p['stanzas']:
                if None in s:  # a page turn inside a stanza: split there, and mark the join as unknown
                    i=s.index(None);a,b=s[:i],s[i+1:]
                    if a:st.append(a)
                    if b:unsure.append(len(st));st.append(b)
                else:st.append(s)
            p['stanzas']=[s for s in st if s];p['page_turn_joins']=unsure
            p['text']='\n\n'.join('\n'.join(s) for s in p['stanzas'])
            p['sha256']=hashlib.sha256(p['text'].encode()).hexdigest()
        res.append({'key':key,'part':part,'subtitle':subtitle,'source_pdf':f,'front_matter':[l['text'] for l in front],'poems':poems})
    return res
if __name__=='__main__':
    R=build(sys.argv[1]);json.dump(R,open(sys.argv[2],'w'),ensure_ascii=False,indent=1)
    for b in R:print(b['key'],len(b['poems']),'poems',sum(len(p['stanzas']) for p in b['poems']),'stanzas',sum(len(s) for p in b['poems'] for s in p['stanzas']),'lines','page-turn joins:',[(p['ordinal'],p['page_turn_joins']) for p in b['poems'] if p['page_turn_joins']])
