#!/usr/bin/env python3
"""Fetch national annual series, preserve publisher dates and raw response hashes."""
import argparse, concurrent.futures, datetime as dt, hashlib, json, pathlib, urllib.parse, urllib.request

ROOT=pathlib.Path(__file__).resolve().parent
CFG=json.loads((ROOT/"registry.json").read_text())
IDS={i for g in CFG["groups"].values() for i in g.split()}
def utc(): return dt.datetime.now(dt.timezone.utc).isoformat()
def get_json(url):
    req=urllib.request.Request(url,headers={"User-Agent":"AIMS-GRID-global/1.0","Accept":"application/json"})
    with urllib.request.urlopen(req,timeout=35) as r: raw=r.read()
    return json.loads(raw),hashlib.sha256(raw).hexdigest()
def latest(rows,code):
    out={}
    for row in rows:
        id=row.get("country",{}).get("id")
        val=row.get("value")
        if id not in IDS or isinstance(val,bool) or not isinstance(val,(int,float)): continue
        try: year=int(row["date"])
        except (ValueError,KeyError,TypeError): continue
        if id not in out or year>out[id]["year"]:
            out[id]={"value":val,"year":year,"indicator":code}
    return out
def acquire(key,defn):
    code=defn[0]
    url="https://api.worldbank.org/v2/country/all/indicator/"+code+"?format=json&date=2000:2026&per_page=10000"
    rows=[]; hashes=[]; page=1
    while True:
        j,h=get_json(url+"&page="+str(page))
        if not isinstance(j,list) or len(j)!=2 or not isinstance(j[1],list): raise ValueError("unexpected API schema")
        rows.extend(j[1]); hashes.append(h)
        if page>=int(j[0]["pages"]): break
        page+=1
    return key,latest(rows,code),{"status":"acquired","url":url,"page_sha256":hashes,"retrieved_utc":utc()}
def main():
    p=argparse.ArgumentParser();p.add_argument("--output",default=str(ROOT/"national-snapshot.json"));p.add_argument("--self-test",action="store_true");a=p.parse_args()
    if a.self_test:
        assert len(IDS)==195
        rows=[{"country":{"id":"SA"},"value":0,"date":"2023"},{"country":{"id":"SA"},"value":None,"date":"2024"},{"country":{"id":"SA"},"value":2,"date":"2022"},{"country":{"id":"XX"},"value":9,"date":"2025"}]
        assert latest(rows,"test")=={"SA":{"value":0,"year":2023,"indicator":"test"}}
        print("coverage and missing/zero/year tests passed");return
    records={i:{"id":i,"annual":{},"dynamic":"unavailable","environment":"unavailable"} for i in sorted(IDS)}
    receipts={}
    with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:
        jobs={pool.submit(acquire,k,v):k for k,v in CFG["indicators"].items()}
        for future in concurrent.futures.as_completed(jobs):
            k=jobs[future]
            try:
                _,data,receipt=future.result();receipts[k]=receipt
                for id,value in data.items(): records[id]["annual"][k]=value
            except Exception as e: receipts[k]={"status":"unavailable","error":str(e),"retrieved_utc":utc()}
    for rec in records.values():
        rec["structural_risk_indicators"]={}
        for k in ("access","rural"):
            if k in rec["annual"]:
                v=rec["annual"][k];rec["structural_risk_indicators"][k+"_gap_pp"]={"value":100-v["value"],"year":v["year"]}
        if "loss" in rec["annual"]: rec["structural_risk_indicators"]["reported_losses_pct"]=rec["annual"]["loss"]
    out={"schema":"GRID-GLOBAL-1","scope":CFG["scope"],"retrieved_utc":utc(),"series":receipts,"nations_with_data":sum(bool(v["annual"]) for v in records.values()),"populated_fields":sum(len(v["annual"]) for v in records.values()),"records":list(records.values()),"instrument_receipts":CFG["snapshots"]}
    if not out["populated_fields"]: raise SystemExit("No publisher observations acquired; existing archive left unchanged.")
    target=pathlib.Path(a.output);tmp=target.with_suffix(".tmp");tmp.write_text(json.dumps(out,indent=2,allow_nan=False)+"\n");tmp.replace(target)
    print(out["nations_with_data"],"nations;",out["populated_fields"],"fields")
if __name__=="__main__":main()
