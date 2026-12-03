#!/usr/bin/env python3
"""Independent public Earth telemetry snapshots. No credentials, no runtime server."""
import concurrent.futures, datetime as dt, io, json, pathlib, urllib.parse, urllib.request, xml.etree.ElementTree as ET
OUT=pathlib.Path("grid/data/earth-feeds")
OUT.mkdir(parents=True,exist_ok=True)
NOW=dt.datetime.now(dt.timezone.utc)
def get(url,limit=35_000_000):
    with urllib.request.urlopen(urllib.request.Request(url,headers={"User-Agent":"GridRadar/1.0"}),timeout=30) as r:
        b=r.read(limit+1)
    if len(b)>limit: raise ValueError("response limit")
    return b
def query(base,**kw):return base+"?"+urllib.parse.urlencode(kw)
def obj(url):return json.loads(get(url))
def fc(f):return {"type":"FeatureCollection","features":f}
def point(lon,lat,props):return {"type":"Feature","geometry":{"type":"Point","coordinates":[float(lon),float(lat)]},"properties":props}
def stac(collection,days=None):
    p={"collections":collection,"bbox":"-112.3,35.9,-111.9,36.2","limit":20}
    if days:p["datetime"]=(NOW-dt.timedelta(days=days)).isoformat().replace("+00:00","Z")+"/"+NOW.isoformat().replace("+00:00","Z")
    d=obj(query("https://earth-search.aws.element84.com/v1/search",**p))
    features=[]
    for x in d.get("features",[]):
        props=x.get("properties",{})
        assets={k:{"href":a.get("href"),"type":a.get("type"),"roles":a.get("roles"),"raster:bands":a.get("raster:bands")} for k,a in x.get("assets",{}).items()}
        features.append({"type":"Feature","geometry":x.get("geometry"),"properties":{"id":x["id"],"datetime":props.get("datetime"),"collection":collection,"assets":assets,"cloud_cover":props.get("eo:cloud_cover")}})
    return {"kind":"catalog footprints","data":fc(features),"observed_at":max((x["properties"]["datetime"] or "" for x in features),default=None),"scope":"Grand Canyon sample; not pixel measurements"}
def cmr(short,region=True):
    p={"short_name":short,"page_size":20,"sort_key[]":"-start_date"}
    if region:p["bounding_box"]="-125,24,-66,50"
    d=obj(query("https://cmr.earthdata.nasa.gov/search/granules.json",**p))
    entries=d.get("feed",{}).get("entry",[])
    return {"kind":"granule metadata","data":[{"id":a.get("id"),"title":a.get("title"),"time_start":a.get("time_start"),"time_end":a.get("time_end"),"boxes":a.get("boxes"),"polygons":a.get("polygons"),"links":[{"href":l.get("href"),"rel":l.get("rel"),"title":l.get("title")} for l in a.get("links",[]) if l.get("href")]} for a in entries],"observed_at":max((a.get("time_end") or "" for a in entries),default=None),"scope":"Recent published granules; data assets may require Earthdata login"}
def hrrr():
    # Independent NOAA archive fallback, byte ranges from the native GRIB index.
    import rasterio
    from rasterio.io import MemoryFile
    from rasterio.warp import transform
    for ago in (2,3,4,5):
        h=NOW-dt.timedelta(hours=ago)
        base=f"https://noaa-hrrr-bdp-pds.s3.amazonaws.com/hrrr.{h:%Y%m%d}/conus/hrrr.t{h:%H}z.wrfsfcf00.grib2"
        try:
            lines=get(base+".idx").decode().splitlines()
            indices=[i for i,l in enumerate(lines) if ":TMP:2 m above ground:" in l]
            if not indices:continue
            i=indices[0];start=int(lines[i].split(":")[1]);end=int(lines[i+1].split(":")[1])-1
            req=urllib.request.Request(base,headers={"Range":f"bytes={start}-{end}"})
            with urllib.request.urlopen(req,timeout=30) as r:
                if r.status!=206:raise ValueError("byte range not honored")
                b=r.read(20_000_001)
            if len(b)>20_000_000:raise ValueError("GRIB range too large")
            with MemoryFile(b) as mem,mem.open() as src:
                lon=[-112.14,-98.,-118.];lat=[36.06,39.,34.]
                x,y=transform("EPSG:4326",src.crs,lon,lat)
                vals=list(src.sample(zip(x,y)))
                tags=src.tags(1)
                features=[point(lo,la,{"temperature":float(v[0]),"units":tags.get("GRIB_UNIT"),"model":"NOAA HRRR native GRIB2 2m temperature","valid_time":h.strftime("%Y-%m-%dT%H:00Z")}) for lo,la,v in zip(lon,lat,vals)]
            return {"kind":"native HRRR model sample","data":fc(features),"observed_at":h.strftime("%Y-%m-%dT%H:00Z"),"scope":"Three model grid samples, 0h analysis, temperature only; not station measurements","source":base}
        except Exception:continue
    raise ValueError("No recent NOAA HRRR temperature range decoded")
def glm():
    import netCDF4
    features=[]; files=[]
    for sat in ("19","18"):
        bucket=f"https://noaa-goes{sat}.s3.amazonaws.com/"
        for ago in (0,1):
            h=NOW-dt.timedelta(hours=ago)
            root=ET.fromstring(get(query(bucket,**{"list-type":"2","prefix":f"GLM-L2-LCFA/{h:%Y}/{h:%j}/{h:%H}/","max-keys":1000})))
            keys=sorted(e.text for e in root.findall(".//{*}Key"))
            if keys:break
        for k in keys[-3:]:
            with netCDF4.Dataset("inmemory",memory=get(bucket+k)) as ds:
                time=getattr(ds,"time_coverage_start",None);files.append({"url":bucket+k,"start":time,"end":getattr(ds,"time_coverage_end",None)})
                for la,lo,en,ar in zip(ds["flash_lat"][:],ds["flash_lon"][:],ds["flash_energy"][:],ds["flash_area"][:]):
                    try:
                        import math
                        if not all(math.isfinite(float(x)) for x in (la,lo,en,ar)):continue
                        features.append(point(lo,la,{"satellite":"GOES-"+sat,"file_start":time,"flash_energy":float(en),"energy_units":ds["flash_energy"].units,"flash_area":float(ar),"area_units":ds["flash_area"].units}))
                    except (ValueError,TypeError):continue
    if not files:raise ValueError("no GLM files")
    return {"kind":"observed lightning flash centroids","data":fc(features),"observed_at":max((a["end"] or "" for a in files),default=None),"files":files,"scope":"Last three available 20-second files per satellite, not continuous coverage; overlap not deduplicated"}
def oisst():
    import math
    base="https://upwell.pfeg.noaa.gov/erddap/griddap/ncdcOisst21Agg.json"
    d=obj(base+"?sst%5B(last)%5D%5B(0.0)%5D%5B(20):8:(55)%5D%5B(230):8:(300)%5D")
    cols=d["table"]["columnNames"]; rows=d["table"]["rows"]; f=[]; times=[]
    for r in rows:
        a=dict(zip(cols,r));v=a.get("sst")
        if v is None or not math.isfinite(float(v)):continue
        lon=float(a["longitude"]); t=a["time"];times.append(t)
        f.append(point((lon+180)%360-180,a["latitude"],{"sst_c":v,"time":t}))
    return {"kind":"daily analyzed SST","data":fc(f),"observed_at":max(times,default=None),"scope":"2 degree sampled grid from 0.25 degree OISST, North American coastal region"}
def publish(id,fn):
    try:
        p={"status":"ok","fetched_at":NOW.isoformat(),**fn()}
    except Exception as e:
        p={"status":"unavailable","fetched_at":NOW.isoformat(),"reason":type(e).__name__+": "+str(e)[:180]}
    (OUT/(id+".json")).write_text(json.dumps(p,allow_nan=False,separators=(",",":")))
    print(id,p["status"],p.get("kind"),p.get("reason",""),flush=True)
FEEDS={"sar":lambda:stac("sentinel-1-grd",60),"dem":lambda:stac("cop-dem-glo-30"),"landsat":lambda:stac("landsat-c2-l2",90),"hrrr":hrrr,"smap":lambda:cmr("SPL3SMP_E"),"grace":lambda:cmr("TELLUS_GRAC-GRFO_MASCON_CRI_GRID_RL06.3_V4",False),"gedi":lambda:cmr("GEDI02_A"),"icesat":lambda:cmr("ATL06"),"glm":glm,"oisst":oisst}
if __name__=="__main__":
    with concurrent.futures.ThreadPoolExecutor(max_workers=5) as pool:
        list(pool.map(lambda kv:publish(*kv),FEEDS.items()))
