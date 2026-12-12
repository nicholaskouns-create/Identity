#!/usr/bin/env python3
"""National annual energy balance and existing Grid/Radar archive inventory."""
import csv, datetime as dt, hashlib, io, json, math, pathlib, urllib.request
ROOT=pathlib.Path(__file__).resolve().parent
GRID=ROOT.parent.parent
CFG=json.loads((ROOT/"registry.json").read_text())
IDS={i for group in CFG["groups"].values() for i in group.split()}
URL="https://files.ember-energy.org/public-downloads/generation/outputs/release_generation_yearly_global.csv"
META="https://api.worldbank.org/v2/country?format=json&per_page=400"
FIELDS=("Generation (TWh)","Share of generation (%)","Capacity (GW)","Emissions (MtCO2e)","Emissions intensity (gCO2e/kWh)")
SOURCES={"total generation","demand","net imports","coal","gas","other fossil","nuclear","hydro","wind","solar","bioenergy","other renewables","renewables","fossil","clean"}
def now():return dt.datetime.now(dt.timezone.utc).isoformat()
def read(url):
    req=urllib.request.Request(url,headers={"User-Agent":"AIMS-GRID-global/1.0"})
    with urllib.request.urlopen(req,timeout=90) as r: b=r.read(100_000_001)
    if len(b)>100_000_000:raise ValueError("response too large")
    return b
def atomic(name,obj):
    p=ROOT/name;t=p.with_suffix(".tmp");t.write_text(json.dumps(obj,indent=2,allow_nan=False)+"\n");t.replace(p)
def number(s):
    try:
        x=float(s)
        return x if math.isfinite(x) else None
    except (ValueError,TypeError):return None
def aggregate(data,mapping):
    reader=csv.DictReader(io.StringIO(data.decode("utf-8-sig")))
    if not set(("ISO 3 code","Year","Electricity source",*FIELDS)).issubset(reader.fieldnames or []):raise ValueError("Ember column contract changed")
    rows={}
    for r in reader:
        c=mapping.get(r["ISO 3 code"]);src=r["Electricity source"].strip().lower()
        if c not in IDS or src not in SOURCES:continue
        try:y=int(r["Year"])
        except ValueError:continue
        if y<2000 or y>2026:continue
        v={f:number(r[f]) for f in FIELDS};v={k:x for k,x in v.items() if x is not None}
        if not v:continue
        key=(c,y,src)
        if key in rows:raise ValueError("duplicate country/year/source: "+str(key))
        rows[key]=v
    out={c:{"id":c,"annual":{}} for c in sorted(IDS)}
    for (c,y,s),v in sorted(rows.items()):
        out[c]["annual"].setdefault(str(y),{})[s]=v
    return out
def main():
    manifest=[]
    for folder in ("observations","earth-feeds","sensors","cameras","raster-analysis"):
        for p in sorted((GRID/"data"/folder).glob("*.json")):
            try:
                raw=p.read_bytes();j=json.loads(raw)
                if not isinstance(j,dict):continue
                count=j.get("records")
                manifest.append({"path":str(p.relative_to(GRID)),"sha256":hashlib.sha256(raw).hexdigest(),"status":j.get("status","archived"),"native_time":j.get("retrieved_at",j.get("generated_utc",j.get("as_of"))),"publisher_record_count":count if isinstance(count,int) else None,"scope":"source-native; see linked original"})
            except (OSError,ValueError):continue
    atomic("stream-inventory.json",{"schema":"GRID-GLOBAL-STREAM-INVENTORY-1","retrieved_utc":now(),"note":"Inventory of existing Grid/Radar JSON archives, not a fresh upstream fetch or country-level hazard association.","files":manifest})
    meta=read(META);mapping={r["id"]:r["iso2Code"] for r in json.loads(meta)[1] if r.get("iso2Code") in IDS}
    mapping["VAT"]="VA";mapping["PSE"]="PS"
    data=read(URL);records=aggregate(data,mapping)
    n=sum(bool(r["annual"]) for r in records.values())
    if n<100:raise ValueError("unexpectedly low country coverage")
    atomic("energy-snapshot.json",{"schema":"GRID-GLOBAL-EMBER-1","source":URL,"attribution":"Ember, Yearly Electricity Data, CC BY 4.0, https://ember-energy.org/data/yearly-electricity-data/","retrieved_utc":now(),"source_sha256":hashlib.sha256(data).hexdigest(),"mapping_sha256":hashlib.sha256(meta).hexdigest(),"countries_with_data":n,"note":"Source labels and calendar years preserved. Aggregates overlap components and must not be summed. Annual data may include publisher estimates.","records":list(records.values())})
    latest={}
    for c,r in records.items():
        years=r["annual"]
        if not years:continue
        selected={}
        for y,series in sorted(years.items(),reverse=True):
            for source,metrics in series.items():
                if source not in selected:selected[source]={"year":int(y),**metrics}
        latest[c]=selected
    atomic("energy-summary.json",{"schema":"GRID-GLOBAL-EMBER-SUMMARY-1","countries_with_data":n,"indexed_stream_files":len(manifest),"retrieved_utc":now(),"records":latest,"source":URL,"source_sha256":hashlib.sha256(data).hexdigest(),"attribution":"Ember, CC BY 4.0"})
    print(n,"national energy histories;",len(manifest),"local stream files indexed")
if __name__=="__main__":main()
