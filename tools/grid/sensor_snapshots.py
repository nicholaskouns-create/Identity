#!/usr/bin/env python3
"""Publish bounded public-source snapshots; never publish credentials or request URLs with keys."""
import csv, datetime as dt, io, json, os, pathlib, urllib.parse, urllib.request, zipfile, xml.etree.ElementTree as ET
OUT=pathlib.Path("grid/data/sensors")
OUT.mkdir(parents=True,exist_ok=True)
now=dt.datetime.now(dt.timezone.utc)
def get(url,limit=25_000_000):
    with urllib.request.urlopen(urllib.request.Request(url,headers={"User-Agent":"Grid-Radar-public-observatory/1.0"}),timeout=45) as r:
        data=r.read(limit+1)
    if len(data)>limit: raise ValueError("size limit exceeded")
    return data
def obj(url): return json.loads(get(url))
def url(base,**params): return base+"?"+urllib.parse.urlencode(params)
def key(name):
    v=os.environ.get(name)
    if not v: raise KeyError("repository secret "+name+" not configured")
    return v
def fc(features): return {"type":"FeatureCollection","features":features}
def firms():
    k=key("FIRMS_MAP_KEY")
    raw=get("https://firms.modaps.eosdis.nasa.gov/api/area/csv/"+urllib.parse.quote(k,safe="")+"/VIIRS_NOAA20_NRT/-125,24,-66,50/1").decode("utf-8-sig")
    rows=list(csv.DictReader(io.StringIO(raw)))
    if not {"longitude","latitude","acq_date","acq_time"}.issubset(csv.DictReader(io.StringIO(raw)).fieldnames or []): raise ValueError("unexpected FIRMS schema")
    features=[]
    for r in rows:
        t=r["acq_date"]+"T"+r["acq_time"].zfill(4)[:2]+":"+r["acq_time"].zfill(4)[2:]+"Z"
        features.append({"type":"Feature","geometry":{"type":"Point","coordinates":[float(r["longitude"]),float(r["latitude"])]},"properties":{"observed_at":t,"frp_mw":r.get("frp"),"confidence":r.get("confidence"),"source":"VIIRS NOAA-20 NRT thermal detection, not confirmed fire"}})
    return fc(features),max((f["properties"]["observed_at"] for f in features),default=None)
def smoke():
    import shapefile
    for ago in range(3):
        day=now-dt.timedelta(days=ago); d=day.strftime("%Y%m%d")
        u=f"https://satepsanone.nesdis.noaa.gov/pub/FIRE/web/HMS/Smoke_Polygons/Shapefile/{day:%Y}/{day:%m}/hms_smoke{d}.zip"
        try: b=get(u)
        except Exception: continue
        with zipfile.ZipFile(io.BytesIO(b)) as z:
            names=z.namelist()
            parts={ext:io.BytesIO(z.read(next(n for n in names if n.lower().endswith("."+ext)))) for ext in ("shp","shx","dbf")}
            reader=shapefile.Reader(**parts)
            features=[{"type":"Feature","geometry":s.shape.__geo_interface__,"properties":{k:str(v) for k,v in s.record.as_dict().items()}} for s in reader.iterShapeRecords()]
        return fc(features),day.date().isoformat()
    raise ValueError("No recent HMS archive retrieved")
def donki():
    d=obj(url("https://api.nasa.gov/DONKI/CMEAnalysis",startDate=(now-dt.timedelta(days=3)).date(),endDate=now.date(),mostAccurateOnly="true",api_key=key("NASA_API_KEY")))
    if not isinstance(d,list): raise ValueError("unexpected DONKI schema")
    return d,max((x.get("time21_5") or "" for x in d),default=None)
def water():
    # Explicit sample network, not national coverage. Includes streamflow and gage height.
    sites="09421500,09380000,09180500,01646500,07010000,11447650,14211720,08066500,02358000"
    d=obj(url("https://waterservices.usgs.gov/nwis/iv/",format="json",sites=sites,parameterCd="00060,00065",siteStatus="all"))
    features=[]
    for s in d["value"]["timeSeries"]:
        src=s["sourceInfo"];loc=src["geoLocation"]["geogLocation"];v=s["variable"]
        for group in s["values"]:
            if not group["value"]: continue
            a=group["value"][-1]
            features.append({"type":"Feature","geometry":{"type":"Point","coordinates":[float(loc["longitude"]),float(loc["latitude"])]},"properties":{"site":src["siteName"],"variable":v["variableDescription"],"units":v["unit"]["unitCode"],"value":a["value"],"observed_at":a["dateTime"],"qualifiers":a.get("qualifiers")}})
    return fc(features),max((x["properties"]["observed_at"] for x in features),default=None)
def eia():
    d=obj(url("https://api.eia.gov/v2/electricity/rto/region-data/data/",api_key=key("EIA_API_KEY"),frequency="hourly",**{"data[0]":"value","sort[0][column]":"period","sort[0][direction]":"desc","length":500}))
    rows=d["response"]["data"]
    return rows,max((r["period"] for r in rows),default=None)
def goes():
    products=[]
    for sat in ("19","18"):
        for product in ("ABI-L2-CMIPC","GLM-L2-LCFA"):
            for ago in (0,1):
                h=now-dt.timedelta(hours=ago)
                prefix=f"{product}/{h:%Y}/{h:%j}/{h:%H}/"
                root=ET.fromstring(get(url(f"https://noaa-goes{sat}.s3.amazonaws.com/",**{"list-type":"2","prefix":prefix,"max-keys":1000})))
                keys=[e.text for e in root.findall(".//{*}Key")]
                if keys:
                    products.append({"satellite":"GOES-"+sat,"product":product,"hour_utc":h.strftime("%Y-%m-%dT%H:00Z"),"objects":len(keys),"latest_lexical_key":sorted(keys)[-1]})
                    break
    if not products: raise ValueError("No product keys returned")
    return products,None
def publish(name,fn):
    p=OUT/(name+".json")
    try:
        data,observed=fn()
        payload={"status":"ok","fetched_at":now.isoformat(),"observed_at":observed,"data":data}
    except KeyError as e:
        payload={"status":"not_configured","fetched_at":now.isoformat(),"reason":str(e) if "repository secret " in str(e) else "unexpected upstream schema"}
    except Exception as e:
        # Exception text may include a URL containing secrets.
        payload={"status":"unavailable","fetched_at":now.isoformat(),"reason":type(e).__name__}
    p.write_text(json.dumps(payload,separators=(",",":"),allow_nan=False))
    print(name,payload["status"])
if __name__=="__main__":
    for name,fn in [("firms",firms),("smoke",smoke),("donki",donki),("water",water),("eia",eia),("goes",goes)]: publish(name,fn)
