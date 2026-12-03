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
def ndbc():
    raw=get("https://www.ndbc.noaa.gov/data/latest_obs/latest_obs.txt").decode("ascii",errors="replace")
    lines=raw.splitlines(); names=lines[0].lstrip("#").split()
    units=lines[1].lstrip("#").split()
    features=[]
    for line in lines[2:]:
        row=dict(zip(names,line.split()))
        try:
            lat,lon=float(row["LAT"]),float(row["LON"])
            t=dt.datetime(int(row["YYYY"]),int(row["MM"]),int(row["DD"]),int(row["hh"]),int(row["mm"]),tzinfo=dt.timezone.utc).isoformat()
            fields={k:(None if v=="MM" else v) for k,v in row.items()}
            features.append({"type":"Feature","geometry":{"type":"Point","coordinates":[lon,lat]},"properties":{"station":row["STN"],"observed_at":t,"measurements":fields,"units":dict(zip(names,units))}})
        except (ValueError,KeyError): continue
    if not features: raise ValueError("no valid NDBC records")
    return fc(features),max(x["properties"]["observed_at"] for x in features)
def metar():
    import gzip
    raw=gzip.decompress(get("https://aviationweather.gov/data/cache/metars.cache.csv.gz")).decode("utf-8-sig")
    lines=raw.splitlines()
    start=next(i for i,l in enumerate(lines) if l.startswith("raw_text,"))
    features=[]
    for r in csv.DictReader(lines[start:]):
        try:
            lon,lat=float(r["longitude"]),float(r["latitude"])
            # Restrict archive to contiguous US to keep snapshots small.
            if not (-125<=lon<=-66 and 24<=lat<=50): continue
            t=r["observation_time"]
            fields={k:r.get(k) for k in ("temp_c","dewpoint_c","wind_dir_degrees","wind_speed_kt","wind_gust_kt","visibility_statute_mi","altim_in_hg","sea_level_pressure_mb","wx_string","flight_category")}
            features.append({"type":"Feature","geometry":{"type":"Point","coordinates":[lon,lat]},"properties":{"station":r["station_id"],"observed_at":t,"measurements":fields,"raw_text":r["raw_text"]}})
        except (ValueError,KeyError,TypeError): continue
    if not features: raise ValueError("no METAR records")
    return fc(features),max(x["properties"]["observed_at"] for x in features)
def coops():
    features=[]
    for station in ("9414290","9410660","8724580","8518750","8771450","8443970","9447130"):
        try:
            d=obj(url("https://api.tidesandcurrents.noaa.gov/api/prod/datagetter",station=station,date="latest",product="water_level",datum="MLLW",time_zone="gmt",units="metric",application="GridRadar",format="json"))
            m=d["metadata"]; r=d["data"][-1]
            features.append({"type":"Feature","geometry":{"type":"Point","coordinates":[float(m["lon"]),float(m["lat"])]},"properties":{"station":station,"name":m["name"],"observed_at":r["t"].replace(" ","T")+"Z","water_level_m":float(r["v"]),"datum":"MLLW (station-specific)","quality":r.get("q"),"flags":r.get("f")}})
        except Exception: continue
    if not features: raise ValueError("no coastal observations")
    return fc(features),max(x["properties"]["observed_at"] for x in features)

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
    for name,fn in [("firms",firms),("smoke",smoke),("donki",donki),("water",water),("eia",eia),("goes",goes),("ndbc",ndbc),("metar",metar),("coops",coops)]: publish(name,fn)
